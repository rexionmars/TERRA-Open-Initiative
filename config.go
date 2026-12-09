package main

import (
	"encoding/json"
	"os"
	"path/filepath"
)

type launcherConfig struct {
	CustomPaths map[string]string `json:"customPaths"`
}

func configFilePath() (string, error) {
	dir, err := os.UserConfigDir()
	if err != nil {
		home, homeErr := os.UserHomeDir()
		if homeErr != nil {
			return "", err
		}
		dir = filepath.Join(home, ".config")
	}
	return filepath.Join(dir, "terra-launcher", "config.json"), nil
}

func loadConfig() launcherConfig {
	cfg := launcherConfig{CustomPaths: map[string]string{}}

	path, err := configFilePath()
	if err != nil {
		return cfg
	}

	data, err := os.ReadFile(path)
	if err != nil {
		return cfg
	}

	if err := json.Unmarshal(data, &cfg); err != nil {
		return launcherConfig{CustomPaths: map[string]string{}}
	}
	if cfg.CustomPaths == nil {
		cfg.CustomPaths = map[string]string{}
	}
	return cfg
}

func saveConfig(cfg launcherConfig) error {
	path, err := configFilePath()
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(path), 0o700); err != nil {
		return err
	}
	data, err := json.MarshalIndent(cfg, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(path, append(data, '\n'), 0o600)
}
