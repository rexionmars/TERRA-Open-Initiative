package main

// appDefinition is everything the launcher knows about one application.
// It is deliberately data: adding a new TERRA app should only require a new
// entry here, an icon and, if needed, a new asset pattern.
type appDefinition struct {
	ID          string
	Name        string
	Tagline     string
	Description string
	Repo        string
	Icon        string
	Accent      string

	// macOS bundle name inside /Applications or ~/Applications.
	BundleName string
	// DisplayName used by the Windows uninstall registry keys.
	WindowsDisplayName string
	// Executable names used when the uninstall entry has no install path.
	WindowsExecutableNames []string
	// Desktop entry and binary names used on Linux.
	LinuxDesktopNames []string
	LinuxBinaryNames  []string

	// AssetPatterns maps GOOS to the release asset names accepted for that
	// platform, from most to least preferred. They are matched with
	// filepath.Match against the release asset name.
	AssetPatterns map[string][]string
}

var appCatalog = []appDefinition{
	{
		ID:                     "terra-eo",
		Name:                   "TERRA Earth Observation",
		Tagline:                "Land-cover classification and surface analysis from Sentinel-2 and Sentinel-1 time series",
		Description:            "Classifies land cover over an area of interest and reports where the classification differs from a reference. Also produces surface water, field boundaries, vegetation health, radar and register-overlap products.",
		Repo:                   "rexionmars/TERRA",
		Icon:                   "terra-eo",
		Accent:                 "#FC6F20",
		BundleName:             "TERRA.app",
		WindowsDisplayName:     "TERRA",
		WindowsExecutableNames: []string{"TERRA.exe", "Terra.exe", "terra.exe"},
		LinuxDesktopNames:      []string{"terra.desktop"},
		LinuxBinaryNames:       []string{"terra", "Terra", "TERRA"},
		AssetPatterns: map[string][]string{
			"darwin": {
				"*macOS*arm64*full*.zip",
				"*macOS*universal*lite*.zip",
				"*macOS*.dmg",
				"*macOS*.zip",
			},
			"windows": {
				"*Windows*amd64*full*.zip",
				"*Windows*amd64*lite*.zip",
				"*Windows*.exe",
				"*Windows*.msi",
				"*Windows*.zip",
			},
			"linux": {
				"*Linux*amd64*full*.zip",
				"*Linux*amd64*lite*.zip",
				"*Linux*.AppImage",
				"*Linux*.deb",
				"*Linux*.rpm",
				"*Linux*.zip",
			},
		},
	},
	{
		ID:                     "terra-ground-truth",
		Name:                   "TERRA Ground Truth",
		Tagline:                "Annotation of GeoPackage points against current satellite imagery",
		Description:            "Opens a GeoPackage read-only and records, for each point, a map capture, a reference screenshot and the observed category. Answers and screenshots are written to a project folder.",
		Repo:                   "rexionmars/TERRA-Ground-Truth",
		Icon:                   "terra-ground-truth",
		Accent:                 "#2196F3",
		BundleName:             "TERRA Ground Truth.app",
		WindowsDisplayName:     "TERRA Ground Truth",
		WindowsExecutableNames: []string{"TERRA-Ground-Truth.exe", "TERRA Ground Truth.exe", "terragroundtruth.exe"},
		LinuxDesktopNames:      []string{"terra-ground-truth.desktop"},
		LinuxBinaryNames:       []string{"terra-ground-truth", "TERRA-Ground-Truth", "terragroundtruth"},
		AssetPatterns: map[string][]string{
			"darwin": {
				"*macOS*.dmg",
				"*macOS*.zip",
			},
			"windows": {
				"*Windows*.exe",
				"*Windows*.msi",
				"*Windows*.zip",
			},
			"linux": {
				"*Linux*.AppImage",
				"*Linux*.deb",
				"*Linux*.rpm",
				"*Linux*.zip",
			},
		},
	},
}

func findApp(id string) (appDefinition, bool) {
	for _, def := range appCatalog {
		if def.ID == id {
			return def, true
		}
	}
	return appDefinition{}, false
}
