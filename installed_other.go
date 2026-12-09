//go:build !darwin && !windows && !linux

package main

func detectInstalledPlatform(appDefinition) installedApp {
	return installedApp{}
}
