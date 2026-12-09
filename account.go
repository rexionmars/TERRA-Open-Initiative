package main

import (
	"errors"
	"io/fs"
	"os"

	"github.com/rexionmars/TERRA-account"
)

// readAccount returns the TERRA account signed in on this machine, if any.
// The account is shared with TERRA Earth Observation and TERRA Ground Truth;
// those applications register, sign in and sign out, and the launcher reads the
// session they leave. A missing account folder means nobody has signed in yet,
// so the launcher does not create one.
func readAccount() AccountInfo {
	dir, err := account.Dir()
	if err != nil {
		return AccountInfo{Error: err.Error()}
	}
	if _, err := os.Stat(dir); errors.Is(err, fs.ErrNotExist) {
		return AccountInfo{}
	} else if err != nil {
		return AccountInfo{Error: err.Error()}
	}

	store, err := account.Open(dir)
	if err != nil {
		return AccountInfo{Error: err.Error()}
	}
	defer func() { _ = store.Close() }()

	user, err := store.Current()
	if errors.Is(err, account.ErrNotSignedIn) {
		return AccountInfo{}
	}
	if err != nil {
		return AccountInfo{Error: err.Error()}
	}

	return AccountInfo{
		SignedIn:    true,
		DisplayName: user.DisplayName,
		Email:       user.Email,
		AvatarURI:   user.AvatarURI,
	}
}
