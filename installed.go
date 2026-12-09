package main

import (
	"os"
	"path/filepath"
	"regexp"
)

// versionInFilename matches versions embedded in portable file names, such as
// TERRA-macOS-arm64-v0.10.0.zip. It is only a fallback: bundle metadata is
// more reliable when available.
var versionInFilename = regexp.MustCompile(`(?i)(?:^|[^0-9])v?(\d+\.\d+(?:\.\d+)?)`)

func detectInstalled(def appDefinition, customPath string) installedApp {
	if customPath != "" {
		if app, ok := inspectCustomPath(customPath); ok {
			return app
		}
	}
	return detectInstalledPlatform(def)
}

func inspectCustomPath(path string) (installedApp, bool) {
	info, err := os.Stat(path)
	if err != nil {
		return installedApp{}, false
	}

	app := installedApp{Found: true, Path: path}
	if info.IsDir() {
		app.Version = versionFromBundle(path)
	} else {
		app.Version = versionFromFilename(path)
	}
	return app, true
}

func versionFromFilename(path string) string {
	base := filepath.Base(path)
	if match := versionInFilename.FindStringSubmatch(base); len(match) == 2 {
		return match[1]
	}
	return ""
}
