//go:build darwin

package main

func versionFromBundle(path string) string {
	return macAppVersion(path)
}
