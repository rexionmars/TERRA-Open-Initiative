# TERRA Open Initiative

<p align="center">
  <img src="docs/img/marks/terra-open-initiative.png" alt="TERRA Open Initiative logo" width="420">
</p>

**Earth Observation · Remote Sensing · Environmental Research · Open Science**

## Table of Contents

- [About the Initiative](#about-the-initiative)
- [Research Programs](#research-programs)
- [Computational Tools](#computational-tools)
- [Scientific Approach](#scientific-approach)
- [Research Standards and Reproducibility](#research-standards-and-reproducibility)
- [Open Science, Data, and Transparency](#open-science-data-and-transparency)
- [Relationship to the Sustainable Development Goals](#relationship-to-the-sustainable-development-goals)
- [Collaboration](#collaboration)
- [Licensing](#licensing)
- [Repository Organization](#repository-organization)
- [TERRA Launcher Development](#terra-launcher-development)

---

## About the Initiative

The **TERRA Open Initiative** is an independent, non-governmental initiative dedicated to developing scientific research and computational tools in Earth Observation, Remote Sensing, and geospatial analysis.

The initiative uses satellite data, geographic information, environmental modeling, and computational methods to investigate socio-environmental problems, with an emphasis on the Brazilian Amazon. Its work examines how environmental conditions and climate change affect children's access to education. It also covers the dynamics of illegal mining, environmental transformations, and the effectiveness of public interventions.

TERRA also develops its own computational tools for geospatial data analysis, satellite image processing, and building datasets for scientific research.

---

## Research Programs

TERRA's two research programs address children's access to school and illegal mining in the Brazilian Amazon.

### TERRA Children Climate Risk

<p align="center">
  <img src="docs/img/marks/terra-clima-risk.png" alt="TERRA Children Climate Risk program emblem" width="200">
</p>

**Access to education · climate change · infrastructure · territorial vulnerability**

The program investigates disruptions to school access in the Legal Amazon and examines how extreme weather events, seasonal variations, and infrastructure conditions affect children's travel to schools.

It examines how the condition of unpaved roads during the rainy season and river navigability during dry periods can compromise school transportation. It also investigates the spatial distribution of these disruptions, their duration, and the number of children potentially affected.

### TERRA Amazon Mining & Environmental Change

<p align="center">
  <img src="docs/img/marks/terra-illegal-mining.png" alt="TERRA Amazon Mining & Environmental Change program emblem" width="200">
</p>

**Illegal mining · environmental transformations · public policy · remote sensing**

The program investigates the dynamics of illegal mining and environmental transformations in the Brazilian Amazon through Earth Observation, geospatial analysis, and causal inference.

It assesses whether public interventions against illegal mining reduce activity, how long that reduction lasts, and whether mining shifts to neighboring areas. It also covers regulatory changes in gold trading, the environmental impacts of mining, and mercury contamination.

---

## Computational Tools

TERRA develops its own tools to support different stages of scientific research, from satellite image analysis to dataset construction and annotation.

| Tool | Purpose |
|---|---|
| [TERRA Launcher](#terra-launcher) | Desktop portal that brings together TERRA's programs and applications |
| [TERRA Earth Observation](#terra-earth-observation) | Analysis of satellite imagery and changes on the Earth's surface |
| [TERRA Ground Truth](#terra-ground-truth) | Geospatial annotation and dataset building for computer vision |

### TERRA Launcher

The desktop application and portal of the TERRA Open Initiative. It presents the research programs and brings the TERRA Earth Observation and TERRA Ground Truth applications together in a single window.

**What the launcher does:**

- Identifies installed copies of the applications.
- Compares installed versions against GitHub releases.
- Opens installed applications and release pages.
- Manages the shared TERRA account from Profile, including registration, sign-in, sign-out, and edits to the display name, photo, cover, and institution badge.

The launcher does not download or install updates; it opens the release page that matches the release shown in the interface, and the application card warns when that release has no binary files. The profile reflects changes made in either TERRA application when the launcher returns to the foreground.

<p align="center">
  <img src="docs/img/apps/terra-laucher.png" alt="TERRA Launcher interface showing the Applications and Research sections" width="800"><br>
  <em>The TERRA Open Initiative portal for accessing the applications and learning about the research programs.</em>
</p>

> Build and development instructions: see [TERRA Launcher Development](#terra-launcher-development).

### TERRA Earth Observation

<p align="center">
  <img src="docs/img/marks/terra-eo.png" alt="TERRA Earth Observation emblem" width="200">
</p>

A desktop application dedicated to satellite image analysis and the investigation of changes on the Earth's surface.

**Key features:**

- Application of different image analysis and classification methods.
- Comparison of model results and investigation of classification errors.
- Assessment of differences across regions and time periods.
- Analysis of vegetation, surface water, and radar.
- Agricultural field boundaries and overlay with public geospatial records.

<p align="center">
  <img src="docs/img/apps/terra-eo-model-trafegability-predict.png" alt="TERRA Earth Observation interface showing school layers, route segments, and CBERS-4A imagery" width="800"><br>
  <em>TERRA Earth Observation interface with geospatial layers and satellite imagery.</em>
</p>

### TERRA Ground Truth

<p align="center">
  <img src="docs/img/marks/terra-ground-truth.png" alt="TERRA Ground Truth emblem" width="200">
</p>

A geospatial annotation and dataset development tool for Computer Vision applications.

It allows annotation of satellite images and frames extracted from videos. Applications of interest include recording road conditions, mud traps, and other features of tropical environments, especially in hard-to-reach regions.

<p align="center">
  <img src="docs/img/apps/terra-gt-br230-note.png" alt="TERRA Ground Truth interface showing vehicle annotations on a stretch of the BR-230 highway with geographic context" width="800"><br>
  <em>Video frame logging, annotations, and geographic context in TERRA Ground Truth.</em>
</p>

---

## Scientific Approach

TERRA's research combines different methods and sources of information, according to the needs of each problem under investigation.

- **Earth Observation:** use of satellite data and other sources of environmental observation.
- **Remote Sensing:** analysis of optical imagery, radar, and spectral data.
- **Geospatial analysis:** integration of territorial, environmental, and socioeconomic data.
- **Environmental modeling:** development of models to represent physical and environmental processes.
- **Machine Learning:** application and evaluation of computational methods for classification, detection, and pattern analysis.
- **Causal inference:** investigation of the effects of interventions and public policies on environmental and territorial phenomena.

The choice of methods depends on the research question, data availability, and the limitations of each information source.

---

## Research Standards and Reproducibility

TERRA adopts standards of transparency, methodological rigor, and reproducibility in its projects. Whenever applicable, the initiative follows practices such as:

- Documenting protocols and methodological decisions.
- Pre-registering hypotheses and analysis plans.
- Separating model development and evaluation stages.
- Blind analyses, when appropriate to the study design.
- Independent validation and robustness tests.
- Assessing uncertainties and data limitations.
- Using placebo tests and sensitivity analyses, when relevant.
- Making code, data, and documentation available whenever possible.

Empirical results, estimates, hypotheses, and exploratory experiments are treated distinctly. Simulated scenarios are not presented as observations or empirical results.

---

## Open Science, Data, and Transparency

TERRA practices open science and makes its methods, documentation, tools, and research results public.

Whenever possible, it provides code, protocols, datasets, and supplementary materials so that other researchers can inspect, reproduce, and extend the work. In doing so, it respects third-party licenses, legal restrictions, privacy, and the ethical principles applicable to each study.

---

## Relationship to the Sustainable Development Goals

TERRA's research addresses topics related to several United Nations Sustainable Development Goals (SDGs):

| SDG | Theme | Relationship to the research |
|---|---|---|
| SDG 1 | No poverty | Socio-environmental vulnerability and territorial conditions of poverty. |
| SDG 3 | Good health and well-being | Environmental impacts and exposure to contaminants, including mercury. |
| SDG 4 | Quality education | School access and disruptions to school transportation. |
| SDG 10 | Reduced inequalities | Territorial inequalities and vulnerability of remote populations. |
| SDG 13 | Climate action | Climate risks and impacts of extreme events. |
| SDG 15 | Life on land | Deforestation, mining, and transformations in terrestrial ecosystems. |

> The association with the SDGs indicates the thematic alignment of the research. It does not, by itself, imply that the projects have produced measurable impacts on official targets or indicators.

---

## Collaboration

The TERRA Open Initiative is open to collaboration with researchers, developers, and institutions interested in Earth Observation, Remote Sensing, geospatial analysis, and socio-environmental research.

---

## Licensing

- **Institutional documentation in this repository:** [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/), unless otherwise noted.
- **Computational tools:** their own licenses, specified in the respective repositories.
- **Third-party materials, data, and resources:** remain subject to their respective licenses and terms of use.

---

## Repository Organization

This repository presents the TERRA Open Initiative and gathers institutional information, research programs, and the TERRA Launcher code. Other scientific projects and computational tools may have their own repositories, with technical documentation, code, protocols, and specific materials.

### Launcher Structure

| File or folder | Purpose |
|---|---|
| `main.go` | Wails window and bindings |
| `app.go` | State, installed applications, custom paths, and opening applications and release pages |
| `catalog.go` | Application names, repositories, colors, and release file patterns |
| `github.go` | GitHub API, token lookup, caching, and release selection |
| `installed_*.go` | Per-platform detection of installations |
| `open_*.go` | Per-platform opening of installed applications |
| `account.go` | Reading and updating the shared TERRA account |
| `types.go` | Types sent to the interface |
| `wails.json`, `go.mod` | Application configuration and dependencies |
| `frontend/` | React and TypeScript interface |
| `build/` | Per-platform assets and packaging settings |

---

## TERRA Launcher Development

All commands in this section must be run from the root of this repository.

### Requirements

- Go 1.26
- Node.js 20.19 or later
- Wails v2.13.0

```sh
go install github.com/wailsapp/wails/v2/cmd/wails@v2.13.0
```

### Private `TERRA-account` Module

The launcher imports the private module `github.com/rexionmars/TERRA-account v0.1.0`. You need read access to that repository and must configure Go accordingly:

```sh
go env -w GOPRIVATE=github.com/rexionmars/*
```

To develop the account package and the launcher together, create a `go.work` file at the root (ignored by Git) pointing to your `TERRA-account` checkout:

```go
go 1.26.0

use (
	.
	../TERRA-account
)
```

### Build and Run

```sh
wails build   # produces the packaged application
wails dev     # development with live reload
```

The output of `wails build` is saved to `build/bin`:

| System | Generated file |
|---|---|
| macOS | `TERRA Launcher.app` |
| Windows | `TERRA-Launcher.exe` |
| Linux | `TERRA-Launcher` |

### Checks

```sh
gofmt -l .
go vet ./...
cd frontend && npm run build
```

### GitHub Authentication

The Earth Observation repository is private; the Ground Truth repository is public. When available, the launcher sends a token, in this order of priority:

1. `GITHUB_TOKEN`
2. `GH_TOKEN`
3. The token returned by `gh auth token`, if the GitHub CLI is authenticated

Without a token, the private repository responds with a 404 and the card reports that the lookup failed.

### Data and Settings Consulted

- **Installed applications:** the platform's usual installation locations, followed by custom paths saved for each application. Custom paths allow portable or development versions outside `/Applications`.
- **Releases:** up to the 30 most recent releases of each repository, fetched through the GitHub API and cached in memory for 10 minutes. **Check releases** forces a new lookup.
- **Account:** the shared profile and session are stored in `TERRA-Account` in the user's configuration folder. The launcher uses `TERRA-account` for sign-in, sign-out and profile updates. The account package may remove expired sessions when opening the folder.
- **Activity:** the profile calendar reads each application's own local records: inference runs from `terra/geosense.db` for TERRA Earth Observation, and answer or frame saves from the `annotations.sqlite` of every Ground Truth project listed for the account. Launcher launches are not counted.

### Configuration File

The launcher configuration is stored at `terra-launcher/config.json` inside the user's configuration folder:

| System | Path |
|---|---|
| macOS | `~/Library/Application Support/terra-launcher/config.json` |
| Windows | `%AppData%\terra-launcher\config.json` |
| Linux | `$XDG_CONFIG_HOME/terra-launcher/config.json` or `~/.config/terra-launcher/config.json` |

---

**The TERRA Open Initiative investigates environmental transformations and their socio-environmental consequences. It publishes methods, data, and results in accordance with the principles of open science.**
