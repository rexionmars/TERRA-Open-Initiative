//go:build linux

package main

import (
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
)

func openAppPath(path string) error {
	path = strings.TrimSpace(path)
	if path == "" {
		return errors.New("empty path")
	}

	if strings.HasSuffix(strings.ToLower(path), ".desktop") {
		name := strings.TrimSuffix(filepath.Base(path), ".desktop")
		if err := exec.Command("gtk-launch", name).Start(); err == nil {
			return nil
		}
	}

	if info, err := os.Stat(path); err == nil && !info.IsDir() && info.Mode()&0o111 != 0 {
		if err := exec.Command(path).Start(); err == nil {
			return nil
		}
	}

	if err := exec.Command("xdg-open", path).Start(); err != nil {
		return fmt.Errorf("could not open %s: %w", path, err)
	}
	return nil
}
