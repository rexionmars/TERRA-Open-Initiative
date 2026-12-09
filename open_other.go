//go:build !darwin && !windows && !linux

package main

import (
	"fmt"
	"os/exec"
)

func openAppPath(path string) error {
	if err := exec.Command(path).Start(); err != nil {
		return fmt.Errorf("could not open %s: %w", path, err)
	}
	return nil
}
