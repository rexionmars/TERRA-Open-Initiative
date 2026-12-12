package main

import (
	"errors"
	"fmt"
	"io/fs"
	"os"

	"github.com/rexionmars/TERRA-account"
)

// readAccount reads the shared session without creating an account folder on
// a machine where none of the TERRA applications has created one yet.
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
	defer store.Close()

	user, err := store.Current()
	if errors.Is(err, account.ErrNotSignedIn) {
		return AccountInfo{}
	}
	if err != nil {
		return AccountInfo{Error: err.Error()}
	}
	return accountInfo(user)
}

func accountInfo(user *account.User) AccountInfo {
	if user == nil {
		return AccountInfo{}
	}
	return AccountInfo{
		ID:          user.ID,
		SignedIn:    true,
		DisplayName: user.DisplayName,
		Email:       user.Email,
		AvatarURI:   user.AvatarURI,
		CoverURI:    user.CoverURI,
		BadgeURI:    user.BadgeURI,
	}
}

// SignIn signs in to the account shared by the TERRA desktop applications.
func (a *App) SignIn(email, password string) (AccountInfo, error) {
	return a.withAccountStore(func(store *account.Store) (*account.User, error) {
		return store.SignIn(email, password)
	})
}

// RegisterAccount creates a shared account and signs in.
func (a *App) RegisterAccount(email, password, displayName string) (AccountInfo, error) {
	return a.withAccountStore(func(store *account.Store) (*account.User, error) {
		return store.Register(email, password, displayName)
	})
}

// SetDisplayName changes the name on the signed-in profile.
func (a *App) SetDisplayName(id, name string) (AccountInfo, error) {
	return a.updateAccount(id, func(store *account.Store, user *account.User) (*account.User, error) {
		return store.SetDisplayName(user.ID, name)
	})
}

// SetProfilePicture replaces a photo, cover or badge. An empty URI removes it.
func (a *App) SetProfilePicture(id, kind, dataURI string) (AccountInfo, error) {
	return a.updateAccount(id, func(store *account.Store, user *account.User) (*account.User, error) {
		picture := account.Picture(kind)
		if dataURI == "" {
			return store.ClearPicture(user.ID, picture)
		}
		return store.SetPicture(user.ID, picture, dataURI)
	})
}

// EarthdataTokenConfigured reports whether the active profile has a NASA token.
func (a *App) EarthdataTokenConfigured(id string) (bool, error) {
	var configured bool
	err := a.withCurrentAccount(id, func(store *account.Store) error {
		var err error
		configured, err = store.EarthdataTokenConfigured()
		return err
	})
	return configured, err
}

// SetEarthdataToken stores a NASA token for the active profile on this computer.
func (a *App) SetEarthdataToken(id, token string) error {
	return a.withCurrentAccount(id, func(store *account.Store) error {
		return store.SetEarthdataToken(token)
	})
}

// ClearEarthdataToken removes the active profile's NASA token.
func (a *App) ClearEarthdataToken(id string) error {
	return a.withCurrentAccount(id, func(store *account.Store) error {
		return store.ClearEarthdataToken()
	})
}

func (a *App) withCurrentAccount(id string, action func(*account.Store) error) error {
	a.accountMu.Lock()
	defer a.accountMu.Unlock()
	dir, err := account.Dir()
	if err != nil {
		return err
	}
	store, err := account.Open(dir)
	if err != nil {
		return err
	}
	defer store.Close()
	user, err := store.Current()
	if err != nil {
		return err
	}
	if user.ID != id {
		return fmt.Errorf("the active account has changed; review the profile and try again")
	}
	return action(store)
}

// SignOut ends the active session across the TERRA desktop applications.
func (a *App) SignOut(id string) (AccountInfo, error) {
	return a.updateAccount(id, func(store *account.Store, _ *account.User) (*account.User, error) {
		return nil, store.SignOut()
	})
}

func (a *App) updateAccount(id string, update func(*account.Store, *account.User) (*account.User, error)) (AccountInfo, error) {
	return a.withAccountStore(func(store *account.Store) (*account.User, error) {
		user, err := store.Current()
		if err != nil {
			return nil, err
		}
		// The account can change in another application while this page is open.
		if user.ID != id {
			return nil, fmt.Errorf("the active account has changed. Review the profile and try again")
		}
		return update(store, user)
	})
}

func (a *App) withAccountStore(action func(*account.Store) (*account.User, error)) (AccountInfo, error) {
	a.accountMu.Lock()
	defer a.accountMu.Unlock()

	dir, err := account.Dir()
	if err != nil {
		return AccountInfo{}, err
	}
	store, err := account.Open(dir)
	if err != nil {
		return AccountInfo{}, err
	}
	defer store.Close()

	user, err := action(store)
	if err != nil {
		return AccountInfo{}, err
	}
	return accountInfo(user), nil
}
