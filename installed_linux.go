//go:build linux

package main

import (
	"bufio"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
)

func detectInstalledPlatform(def appDefinition) installedApp {
	home, _ := os.UserHomeDir()
	dataHome := os.Getenv("XDG_DATA_HOME")
	if dataHome == "" {
		dataHome = filepath.Join(home, ".local", "share")
	}

	applicationsDirs := []string{
		filepath.Join(dataHome, "applications"),
		"/usr/local/share/applications",
		"/usr/share/applications",
	}

	for _, desktopName := range def.LinuxDesktopNames {
		for _, dir := range applicationsDirs {
			path := filepath.Join(dir, desktopName)
			data, err := os.ReadFile(path)
			if err != nil {
				continue
			}
			if command := desktopExecCommand(string(data)); command != "" {
				resolved := resolveLinuxExecutable(command)
				if resolved == "" {
					resolved = command
				}
				return installedApp{
					Found:   true,
					Path:    resolved,
					Version: versionFromFilename(resolved),
				}
			}
		}
	}

	var candidates []string
	for _, name := range def.LinuxBinaryNames {
		candidates = append(candidates,
			filepath.Join(home, ".local", "bin", name),
			filepath.Join("/usr/local/bin", name),
			filepath.Join("/usr/bin", name),
			filepath.Join("/opt", name, name),
			filepath.Join("/opt", def.Name, name),
		)
	}

	for _, pattern := range []string{
		filepath.Join(home, "Applications", "*.AppImage"),
		filepath.Join(home, "Applications", "*.appimage"),
		filepath.Join(home, "Downloads", "*.AppImage"),
		filepath.Join(home, "Downloads", "*.appimage"),
	} {
		matches, _ := filepath.Glob(pattern)
		for _, match := range matches {
			lower := strings.ToLower(filepath.Base(match))
			for _, name := range def.LinuxBinaryNames {
				if strings.Contains(lower, strings.ToLower(name)) {
					candidates = append(candidates, match)
					break
				}
			}
		}
	}

	for _, path := range candidates {
		info, err := os.Stat(path)
		if err != nil || info.IsDir() {
			continue
		}
		return installedApp{
			Found:   true,
			Path:    path,
			Version: versionFromFilename(path),
		}
	}

	for _, name := range def.LinuxBinaryNames {
		if path, err := exec.LookPath(name); err == nil {
			return installedApp{
				Found:   true,
				Path:    path,
				Version: versionFromFilename(path),
			}
		}
	}

	return installedApp{}
}

func desktopExecCommand(contents string) string {
	scanner := bufio.NewScanner(strings.NewReader(contents))
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if !strings.HasPrefix(line, "Exec=") {
			continue
		}
		fields := splitDesktopCommand(strings.TrimPrefix(line, "Exec="))
		for _, field := range fields {
			if field == "" || field == "env" || strings.Contains(field, "=") {
				continue
			}
			if strings.HasPrefix(field, "%") {
				continue
			}
			return field
		}
	}
	return ""
}

func resolveLinuxExecutable(command string) string {
	if command == "" {
		return ""
	}
	if filepath.IsAbs(command) {
		if info, err := os.Stat(command); err == nil && !info.IsDir() {
			return command
		}
		return ""
	}
	if path, err := exec.LookPath(command); err == nil {
		return path
	}
	return ""
}

func splitDesktopCommand(command string) []string {
	var fields []string
	var current strings.Builder
	var quote rune
	escaped := false

	flush := func() {
		if current.Len() > 0 {
			fields = append(fields, current.String())
			current.Reset()
		}
	}

	for _, r := range command {
		if escaped {
			current.WriteRune(r)
			escaped = false
			continue
		}
		if r == '\\' {
			escaped = true
			continue
		}
		if quote != 0 {
			if r == quote {
				quote = 0
			} else {
				current.WriteRune(r)
			}
			continue
		}
		switch r {
		case '\'', '"':
			quote = r
		case ' ', '\t':
			flush()
		default:
			current.WriteRune(r)
		}
	}
	flush()
	return fields
}
