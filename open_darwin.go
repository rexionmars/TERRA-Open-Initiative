//go:build darwin

package main

import (
	"errors"
	"fmt"
	"os/exec"
	"strings"
)

func openAppPath(path string) error {
	path = strings.TrimSpace(path)
	if path == "" {
		return errors.New("empty path")
	}
	out, err := exec.Command("/usr/bin/open", path).CombinedOutput()
	if err != nil {
		message := strings.TrimSpace(string(out))
		if message == "" {
			message = err.Error()
		}
		return fmt.Errorf("could not open %s: %s", path, message)
	}
	return nil
}
