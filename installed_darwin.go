//go:build darwin

package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"strings"
)

func detectInstalledPlatform(def appDefinition) installedApp {
	home, _ := os.UserHomeDir()
	candidates := []string{
		filepath.Join("/Applications", def.BundleName),
		filepath.Join(home, "Applications", def.BundleName),
	}

	for _, path := range candidates {
		info, err := os.Stat(path)
		if err != nil || !info.IsDir() {
			continue
		}
		return installedApp{
			Found:   true,
			Path:    path,
			Version: macAppVersion(path),
		}
	}
	return installedApp{}
}

func macAppVersion(appPath string) string {
	plist := filepath.Join(appPath, "Contents", "Info.plist")

	out, err := exec.Command("/usr/bin/plutil", "-extract", "CFBundleShortVersionString", "raw", "-o", "-", plist).Output()
	if err == nil {
		if version := strings.TrimSpace(string(out)); version != "" {
			return version
		}
	}

	out, err = exec.Command("/usr/bin/defaults", "read", plist, "CFBundleShortVersionString").Output()
	if err == nil {
		return strings.TrimSpace(string(out))
	}
	return ""
}
