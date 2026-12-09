//go:build windows

package main

import (
	"os"
	"path/filepath"
	"strconv"
	"strings"

	"golang.org/x/sys/windows/registry"
)

func detectInstalledPlatform(def appDefinition) installedApp {
	if app := detectFromUninstallRegistry(def); app.Found {
		return app
	}
	return detectFromCommonWindowsPaths(def)
}

func detectFromUninstallRegistry(def appDefinition) installedApp {
	roots := []registry.Key{registry.LOCAL_MACHINE, registry.CURRENT_USER}
	subkeys := []string{
		`SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall`,
		`SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall`,
	}

	var looseMatch *installedApp

	for _, root := range roots {
		for _, subkey := range subkeys {
			key, err := registry.OpenKey(root, subkey, registry.READ)
			if err != nil {
				continue
			}
			names, err := key.ReadSubKeyNames(-1)
			key.Close()
			if err != nil {
				continue
			}

			for _, name := range names {
				entryKey, err := registry.OpenKey(root, subkey+`\`+name, registry.READ)
				if err != nil {
					continue
				}

				displayName, _, _ := entryKey.GetStringValue("DisplayName")
				if !matchesWindowsDisplayName(displayName, def) {
					entryKey.Close()
					continue
				}

				version, _, _ := entryKey.GetStringValue("DisplayVersion")
				installLocation, _, _ := entryKey.GetStringValue("InstallLocation")
				displayIcon, _, _ := entryKey.GetStringValue("DisplayIcon")
				entryKey.Close()

				app := installedApp{Found: true, Version: version}
				app.Path = resolveWindowsExecutable(def, cleanWindowsPath(installLocation), cleanWindowsPath(displayIcon))

				if isExactWindowsDisplayName(displayName, def) {
					return app
				}
				if looseMatch == nil {
					copy := app
					looseMatch = &copy
				}
			}
		}
	}

	if looseMatch != nil {
		return *looseMatch
	}
	return installedApp{}
}

func detectFromCommonWindowsPaths(def appDefinition) installedApp {
	baseDirs := []string{
		os.Getenv("LOCALAPPDATA"),
		os.Getenv("PROGRAMFILES"),
		os.Getenv("PROGRAMFILES(X86)"),
	}

	for _, base := range baseDirs {
		if base == "" {
			continue
		}
		for _, name := range []string{def.WindowsDisplayName, def.Name} {
			candidates := []string{
				filepath.Join(base, name),
				filepath.Join(base, "Programs", name),
			}
			for _, candidate := range candidates {
				if path := findWindowsExecutable(def, candidate); path != "" {
					return installedApp{
						Found:   true,
						Path:    path,
						Version: versionFromFilename(path),
					}
				}
			}
		}
	}
	return installedApp{}
}

func resolveWindowsExecutable(def appDefinition, installLocation, displayIcon string) string {
	if displayIcon != "" {
		if info, err := os.Stat(displayIcon); err == nil {
			if !info.IsDir() && strings.HasSuffix(strings.ToLower(displayIcon), ".exe") {
				return displayIcon
			}
		}
	}
	if installLocation != "" {
		if info, err := os.Stat(installLocation); err == nil {
			if !info.IsDir() {
				return installLocation
			}
			if path := findWindowsExecutable(def, installLocation); path != "" {
				return path
			}
			return installLocation
		}
	}
	return ""
}

func findWindowsExecutable(def appDefinition, dir string) string {
	info, err := os.Stat(dir)
	if err != nil || !info.IsDir() {
		return ""
	}

	for _, name := range def.WindowsExecutableNames {
		path := filepath.Join(dir, name)
		if fileInfo, err := os.Stat(path); err == nil && !fileInfo.IsDir() {
			return path
		}
	}

	entries, err := os.ReadDir(dir)
	if err != nil {
		return ""
	}

	// Wails installers sometimes put the executable in a versioned or
	// architecture-named subdirectory.
	for _, entry := range entries {
		if !entry.IsDir() {
			continue
		}
		subdir := filepath.Join(dir, entry.Name())
		for _, name := range def.WindowsExecutableNames {
			path := filepath.Join(subdir, name)
			if fileInfo, err := os.Stat(path); err == nil && !fileInfo.IsDir() {
				return path
			}
		}
	}

	for _, entry := range entries {
		if entry.IsDir() {
			continue
		}
		lower := strings.ToLower(entry.Name())
		if strings.HasSuffix(lower, ".exe") && !strings.Contains(lower, "uninstall") {
			return filepath.Join(dir, entry.Name())
		}
	}
	return ""
}

func matchesWindowsDisplayName(displayName string, def appDefinition) bool {
	normalized := strings.ToLower(strings.TrimSpace(displayName))
	for _, name := range []string{def.WindowsDisplayName, def.Name} {
		if normalized == strings.ToLower(name) {
			return true
		}
	}
	for _, name := range []string{def.WindowsDisplayName, def.Name} {
		if name != "" && strings.Contains(normalized, strings.ToLower(name)) {
			return true
		}
	}
	return false
}

func isExactWindowsDisplayName(displayName string, def appDefinition) bool {
	normalized := strings.ToLower(strings.TrimSpace(displayName))
	for _, name := range []string{def.WindowsDisplayName, def.Name} {
		if normalized == strings.ToLower(name) {
			return true
		}
	}
	return false
}

func cleanWindowsPath(value string) string {
	value = strings.TrimSpace(value)
	if value == "" {
		return ""
	}

	if strings.HasPrefix(value, `"`) {
		if end := strings.Index(value[1:], `"`); end >= 0 {
			value = value[1 : 1+end]
		} else {
			value = strings.Trim(value, `"`)
		}
	} else if i := strings.LastIndex(value, ","); i > 0 {
		if _, err := strconv.Atoi(strings.TrimSpace(value[i+1:])); err == nil {
			value = value[:i]
		}
	}

	return strings.TrimSpace(os.ExpandEnv(value))
}
