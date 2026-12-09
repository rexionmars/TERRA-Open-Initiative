//go:build !darwin

package main

func versionFromBundle(string) string {
	return ""
}
