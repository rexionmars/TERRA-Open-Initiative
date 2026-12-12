package main

import (
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"log"
	"net/url"
	"os"
	"path/filepath"
	"strconv"

	_ "modernc.org/sqlite"
)

const (
	earthObservationID = "terra-eo"
	groundTruthID      = "terra-ground-truth"

	earthObservationDB = "geosense.db"
	groundTruthDB      = "annotations.sqlite"
	groundTruthSchema  = 6
)

// GetActivity returns the signed-in account's real activity, indexed by the
// local day and then by application: inference runs in TERRA Earth Observation
// and saves in TERRA Ground Truth. Launcher launches are not activity.
func (a *App) GetActivity(accountID string) (map[string]map[string]int, error) {
	account := a.GetAccount()
	if !account.SignedIn || account.ID != accountID {
		return nil, fmt.Errorf("the active account has changed")
	}

	days := make(map[string]map[string]int)
	add := func(appID string, counts map[string]int) {
		for day, count := range counts {
			if count <= 0 {
				continue
			}
			apps := days[day]
			if apps == nil {
				apps = make(map[string]int)
				days[day] = apps
			}
			apps[appID] += count
		}
	}

	if counts, err := earthObservationActivity(accountID); err != nil {
		log.Printf("read TERRA Earth Observation activity: %v", err)
	} else {
		add(earthObservationID, counts)
	}
	if counts, err := groundTruthActivity(accountID); err != nil {
		log.Printf("read TERRA Ground Truth activity: %v", err)
	} else {
		add(groundTruthID, counts)
	}
	return days, nil
}

// earthObservationActivity counts the account's inference runs per local day.
func earthObservationActivity(accountID string) (map[string]int, error) {
	dir, err := os.UserConfigDir()
	if err != nil {
		return nil, err
	}
	database, err := openReadOnly(filepath.Join(dir, "terra", earthObservationDB))
	if err != nil {
		return nil, err
	}
	if database == nil {
		return map[string]int{}, nil
	}
	defer database.Close()

	rows, err := database.Query(`
		SELECT date(created_at, 'localtime') AS day, COUNT(*)
		FROM inference_runs
		WHERE user_id = ?
		GROUP BY day`, accountID)
	if err != nil {
		return nil, fmt.Errorf("count runs: %w", err)
	}
	defer rows.Close()
	return scanDays(rows)
}

// groundTruthActivity counts the account's answer and frame saves across the
// projects TERRA Ground Truth lists for it.
func groundTruthActivity(accountID string) (map[string]int, error) {
	projects, err := groundTruthProjects(accountID)
	if err != nil {
		return nil, err
	}
	counts := make(map[string]int)
	seen := make(map[string]bool)
	for _, dir := range projects {
		if seen[dir] {
			continue
		}
		seen[dir] = true
		days, err := groundTruthProjectActivity(dir, accountID)
		if err != nil {
			log.Printf("read TERRA Ground Truth project %s: %v", dir, err)
			continue
		}
		for day, count := range days {
			counts[day] += count
		}
	}
	return counts, nil
}

type groundTruthRecent struct {
	Dir     string `json:"dir"`
	Account string `json:"account"`
}

// groundTruthProjects reads the projects the Ground Truth profile counts. The
// application keeps every project of an account; a project opened before
// accounts were recorded has no account and is not included.
func groundTruthProjects(accountID string) ([]string, error) {
	dir, err := os.UserConfigDir()
	if err != nil {
		return nil, err
	}
	var entries []groundTruthRecent
	for _, folder := range []string{"TERRA-Ground-Truth", "TERRA-Notation"} {
		data, err := os.ReadFile(filepath.Join(dir, folder, "recent.json"))
		if errors.Is(err, fs.ErrNotExist) {
			continue
		}
		if err != nil {
			return nil, err
		}
		if json.Unmarshal(data, &entries) == nil {
			break
		}
		entries = nil
	}
	var projects []string
	for _, entry := range entries {
		if entry.Account == accountID && entry.Dir != "" {
			projects = append(projects, entry.Dir)
		}
	}
	return projects, nil
}

// groundTruthProjectActivity counts the saves of one project. A project
// written before accounts were recorded holds no saves by one, so it is
// skipped rather than counted as empty.
func groundTruthProjectActivity(dir, accountID string) (map[string]int, error) {
	database, err := openReadOnly(filepath.Join(dir, groundTruthDB))
	if err != nil {
		return nil, err
	}
	if database == nil {
		return map[string]int{}, nil
	}
	defer database.Close()

	var version string
	if err := database.QueryRow(`SELECT value FROM project WHERE key = 'schema_version'`).Scan(&version); err != nil {
		return nil, fmt.Errorf("read schema version: %w", err)
	}
	number, err := strconv.Atoi(version)
	if err != nil || number < groundTruthSchema {
		return map[string]int{}, nil
	}

	rows, err := database.Query(`
		SELECT date(saved_at, 'localtime') AS day, COUNT(*)
		FROM (
			SELECT saved_at FROM annotation_history WHERE annotator_account = ?
			UNION ALL
			SELECT saved_at FROM frame_history WHERE annotator_account = ?
		)
		GROUP BY day`, accountID, accountID)
	if err != nil {
		return nil, fmt.Errorf("count saves: %w", err)
	}
	defer rows.Close()
	return scanDays(rows)
}

// openReadOnly opens a database without creating it or upgrading it, and
// returns nil when the application has not written one on this machine.
func openReadOnly(path string) (*sql.DB, error) {
	if _, err := os.Stat(path); errors.Is(err, fs.ErrNotExist) {
		return nil, nil
	} else if err != nil {
		return nil, err
	}
	dsn := (&url.URL{
		Scheme:   "file",
		Path:     path,
		RawQuery: "mode=ro&_pragma=busy_timeout(5000)",
	}).String()
	database, err := sql.Open("sqlite", dsn)
	if err != nil {
		return nil, err
	}
	if err := database.Ping(); err != nil {
		_ = database.Close()
		return nil, err
	}
	return database, nil
}

func scanDays(rows *sql.Rows) (map[string]int, error) {
	counts := make(map[string]int)
	for rows.Next() {
		var day string
		var count int
		if err := rows.Scan(&day, &count); err != nil {
			return nil, err
		}
		if day != "" {
			counts[day] += count
		}
	}
	return counts, rows.Err()
}
