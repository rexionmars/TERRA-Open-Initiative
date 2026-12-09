package main

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	releaseCacheTTL = 10 * time.Minute
	githubAPIBase   = "https://api.github.com"
)

type releaseCacheEntry struct {
	releases  []githubRelease
	fetchedAt time.Time
	err       error
}

var (
	releaseCache   = map[string]releaseCacheEntry{}
	releaseCacheMu sync.Mutex
)

var githubClient = &http.Client{Timeout: 15 * time.Second}

var (
	githubTokenOnce  sync.Once
	githubTokenValue string
)

// githubToken returns a token for the GitHub API. The environment is read
// first, so a caller can choose the account explicitly. When neither variable
// is set, an authenticated GitHub CLI is asked for its token: the launcher is
// often started from the desktop, where the shell environment is not present,
// and a private TERRA repository would otherwise answer 404.
func githubToken() string {
	if token := strings.TrimSpace(os.Getenv("GITHUB_TOKEN")); token != "" {
		return token
	}
	if token := strings.TrimSpace(os.Getenv("GH_TOKEN")); token != "" {
		return token
	}

	githubTokenOnce.Do(func() {
		candidates := []string{"gh", "/opt/homebrew/bin/gh", "/usr/local/bin/gh"}
		if programFiles := os.Getenv("ProgramFiles"); programFiles != "" {
			candidates = append(candidates, filepath.Join(programFiles, "GitHub CLI", "gh.exe"))
		}
		for _, candidate := range candidates {
			path, err := exec.LookPath(candidate)
			if err != nil {
				continue
			}
			ctx, cancel := context.WithTimeout(context.Background(), 4*time.Second)
			out, err := exec.CommandContext(ctx, path, "auth", "token").Output()
			cancel()
			if err != nil {
				continue
			}
			if token := strings.TrimSpace(string(out)); token != "" {
				githubTokenValue = token
				return
			}
		}
	})

	return githubTokenValue
}

func fetchReleases(repo string, force bool) ([]githubRelease, error) {
	releaseCacheMu.Lock()
	if entry, ok := releaseCache[repo]; ok && !force {
		age := time.Since(entry.fetchedAt)
		if age < releaseCacheTTL || entry.err != nil && age < time.Minute {
			releaseCacheMu.Unlock()
			return entry.releases, entry.err
		}
	}
	releaseCacheMu.Unlock()

	releases, err := requestReleases(repo)

	releaseCacheMu.Lock()
	releaseCache[repo] = releaseCacheEntry{
		releases:  releases,
		fetchedAt: time.Now(),
		err:       err,
	}
	releaseCacheMu.Unlock()

	return releases, err
}

func requestReleases(repo string) ([]githubRelease, error) {
	url := fmt.Sprintf("%s/repos/%s/releases?per_page=30", githubAPIBase, repo)
	req, err := http.NewRequest(http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}

	req.Header.Set("Accept", "application/vnd.github+json")
	req.Header.Set("X-GitHub-Api-Version", "2022-11-28")
	req.Header.Set("User-Agent", "terra-launcher/"+LauncherVersion)

	token := githubToken()
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}

	resp, err := githubClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("could not reach GitHub: %w", err)
	}
	defer resp.Body.Close()

	switch resp.StatusCode {
	case http.StatusOK:
		// Continue below.
	case http.StatusNotFound:
		return nil, fmt.Errorf("repository not found or not public: %s; set GITHUB_TOKEN or GH_TOKEN, or sign in with gh and restart the launcher", repo)
	case http.StatusForbidden, http.StatusTooManyRequests:
		return nil, fmt.Errorf("GitHub API rate limit reached; try again later")
	default:
		return nil, fmt.Errorf("GitHub responded with %s", resp.Status)
	}

	var releases []githubRelease
	decoder := json.NewDecoder(io.LimitReader(resp.Body, 8<<20))
	if err := decoder.Decode(&releases); err != nil {
		return nil, fmt.Errorf("invalid response from GitHub: %w", err)
	}
	return releases, nil
}

func pickLatestRelease(releases []githubRelease) *githubRelease {
	var firstAny *githubRelease
	for i := range releases {
		release := &releases[i]
		if release.Draft {
			continue
		}
		if firstAny == nil {
			firstAny = release
		}
		if !release.Prerelease {
			return release
		}
	}
	return firstAny
}

func pickPlatformAsset(assets []githubAsset, goos, goarch string, def appDefinition) (string, string) {
	for _, pattern := range def.AssetPatterns[goos] {
		for _, asset := range assets {
			if matched, _ := filepath.Match(pattern, asset.Name); matched {
				if !assetRunsOnArch(asset.Name, goos, goarch) {
					continue
				}
				return asset.Name, asset.BrowserDownloadURL
			}
		}
	}

	// Fallback for releases whose asset names do not follow the catalog
	// patterns exactly. Still limited to the current platform's keywords.
	for _, asset := range assets {
		if !assetRunsOnArch(asset.Name, goos, goarch) {
			continue
		}
		name := strings.ToLower(asset.Name)
		switch goos {
		case "darwin":
			if strings.Contains(name, "macos") || strings.Contains(name, "darwin") || strings.HasSuffix(name, ".dmg") {
				return asset.Name, asset.BrowserDownloadURL
			}
		case "windows":
			if strings.Contains(name, "windows") || strings.HasSuffix(name, ".exe") || strings.HasSuffix(name, ".msi") {
				return asset.Name, asset.BrowserDownloadURL
			}
		case "linux":
			if strings.Contains(name, "linux") || strings.HasSuffix(name, ".appimage") || strings.HasSuffix(name, ".deb") || strings.HasSuffix(name, ".rpm") {
				return asset.Name, asset.BrowserDownloadURL
			}
		}
	}
	return "", ""
}

func assetRunsOnArch(name, goos, goarch string) bool {
	lower := strings.ToLower(name)

	switch goos {
	case "darwin":
		if strings.Contains(lower, "arm64") && goarch != "arm64" {
			return false
		}
		if (strings.Contains(lower, "x86_64") || strings.Contains(lower, "amd64") || strings.Contains(lower, "intel")) && goarch != "amd64" {
			return false
		}
	case "windows":
		if strings.Contains(lower, "arm64") && goarch != "arm64" {
			return false
		}
		if strings.Contains(lower, "amd64") && goarch != "amd64" {
			return false
		}
	case "linux":
		if strings.Contains(lower, "arm64") && goarch != "arm64" {
			return false
		}
		if strings.Contains(lower, "amd64") && goarch != "amd64" {
			return false
		}
	}
	return true
}

func normalizeVersion(version string) string {
	version = strings.TrimSpace(version)
	version = strings.TrimPrefix(version, "v")
	version = strings.TrimPrefix(version, "V")
	return version
}

func parseVersion(version string) ([]int, string, bool) {
	version = normalizeVersion(version)
	if version == "" {
		return nil, "", false
	}

	core := version
	prerelease := ""
	if i := strings.IndexAny(core, "-+"); i >= 0 {
		prerelease = core[i+1:]
		core = core[:i]
	}

	parts := strings.Split(core, ".")
	numbers := make([]int, 0, len(parts))
	for _, part := range parts {
		if part == "" {
			return nil, "", false
		}
		number, err := strconv.Atoi(part)
		if err != nil {
			return nil, "", false
		}
		numbers = append(numbers, number)
	}
	if len(numbers) == 0 {
		return nil, "", false
	}
	return numbers, prerelease, true
}

func compareVersions(a, b string) int {
	aNumbers, aPre, aOK := parseVersion(a)
	bNumbers, bPre, bOK := parseVersion(b)
	if !aOK || !bOK {
		return strings.Compare(normalizeVersion(a), normalizeVersion(b))
	}

	length := len(aNumbers)
	if len(bNumbers) > length {
		length = len(bNumbers)
	}
	for i := 0; i < length; i++ {
		var aNumber, bNumber int
		if i < len(aNumbers) {
			aNumber = aNumbers[i]
		}
		if i < len(bNumbers) {
			bNumber = bNumbers[i]
		}
		if aNumber < bNumber {
			return -1
		}
		if aNumber > bNumber {
			return 1
		}
	}

	if aPre == bPre {
		return 0
	}
	if aPre == "" {
		return 1
	}
	if bPre == "" {
		return -1
	}
	return strings.Compare(aPre, bPre)
}

func truncateText(text string, maxRunes int) string {
	if maxRunes <= 0 {
		return ""
	}
	runes := []rune(text)
	if len(runes) <= maxRunes {
		return text
	}
	return string(runes[:maxRunes]) + "…"
}
