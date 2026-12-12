<p align="center">
  <img src="docs/img/marks/terra-open-initiative.png" alt="TERRA Open Initiative logo" width="420">
</p>

<h1 align="center">TERRA Open Initiative</h1>

<p align="center">
  <strong>Earth Observation · Remote Sensing · Environmental Research · Open Science</strong>
</p>

<p align="center">
  <a href="#about">About</a> ·
  <a href="#research-programs">Research</a> ·
  <a href="#computational-tools">Tools</a> ·
  <a href="#methods-and-standards">Methods</a> ·
  <a href="#sdgs">SDGs</a> ·
  <a href="#collaboration-and-licensing">Collaboration</a> ·
  <a href="#development">Development</a>
</p>

---

## About

The **TERRA Open Initiative** is an independent, non-governmental initiative dedicated to developing scientific research and computational tools in Earth Observation, Remote Sensing, and geospatial analysis.

It uses satellite data, geographic information, environmental modeling, and computational methods to investigate socio-environmental problems, with an emphasis on the **Brazilian Amazon**:

- How environmental conditions and climate change affect children's access to education.
- The dynamics of illegal mining and environmental transformations.
- The effectiveness of public interventions.

TERRA also develops its own tools for geospatial data analysis, satellite image processing, and building datasets for scientific research.

---

## Research Programs

<table>
  <tr>
    <td align="center" width="50%" valign="top">
      <img src="docs/img/marks/terra-clima-risk.png" alt="TERRA Children Climate Risk program emblem" width="160"><br>
      <h3>TERRA Children Climate Risk</h3>
      <sub><b>Access to education · climate change · infrastructure · territorial vulnerability</b></sub>
    </td>
    <td align="center" width="50%" valign="top">
      <img src="docs/img/marks/terra-illegal-mining.png" alt="TERRA Amazon Mining & Environmental Change program emblem" width="160"><br>
      <h3>TERRA Amazon Mining &amp; Environmental Change</h3>
      <sub><b>Illegal mining · environmental transformations · public policy · remote sensing</b></sub>
    </td>
  </tr>
  <tr>
    <td valign="top">
      Investigates disruptions to school access in the Legal Amazon and how extreme weather events, seasonal variations, and infrastructure conditions affect children's travel to schools.
      <br><br>
      <b>Focus areas</b>
      <ul>
        <li>Unpaved roads during the rainy season.</li>
        <li>River navigability during dry periods.</li>
        <li>Spatial distribution and duration of disruptions.</li>
        <li>Number of children potentially affected.</li>
      </ul>
    </td>
    <td valign="top">
      Investigates the dynamics of illegal mining and environmental transformations through Earth Observation, geospatial analysis, and causal inference.
      <br><br>
      <b>Focus areas</b>
      <ul>
        <li>Whether public interventions reduce mining activity, and for how long.</li>
        <li>Whether mining shifts to neighboring areas.</li>
        <li>Regulatory changes in gold trading.</li>
        <li>Environmental impacts and mercury contamination.</li>
      </ul>
    </td>
  </tr>
</table>

---

## Computational Tools

TERRA develops its own tools to support different stages of research, from satellite image analysis to dataset construction and annotation.

| Tool | Purpose |
|---|---|
| **TERRA Launcher** | Desktop portal that brings together TERRA's programs and applications |
| **TERRA Earth Observation** | Analysis of satellite imagery and changes on the Earth's surface |
| **TERRA Ground Truth** | Geospatial annotation and dataset building for computer vision |

### TERRA Launcher

The desktop application and portal of the initiative. It presents the research programs and brings TERRA Earth Observation and TERRA Ground Truth together in a single window.

- Identifies installed copies of the applications.
- Compares installed versions against GitHub releases.
- Opens installed applications and release pages.
- Manages the shared TERRA account from **Profile**: registration, sign-in, sign-out, and edits to display name, photo, cover, and institution badge.

> The launcher does not download or install updates. It opens the release page matching the release shown in the interface, and the application card warns when that release has no binary files. The profile reflects changes made in either TERRA application when the launcher returns to the foreground.

<p align="center">
  <img src="docs/img/apps/terra-laucher.png" alt="TERRA Launcher interface showing the Applications and Research sections" width="800"><br>
  <em>The portal for accessing the applications and learning about the research programs.</em>
</p>

Build and development instructions: [Development](#development).

### Analysis and Annotation Applications

<table>
  <tr>
    <th align="center" width="50%">TERRA Earth Observation</th>
    <th align="center" width="50%">TERRA Ground Truth</th>
  </tr>
  <tr>
    <td align="center" valign="top">
      <img src="docs/img/marks/terra-eo.png" alt="TERRA Earth Observation emblem" width="120">
    </td>
    <td align="center" valign="top">
      <img src="docs/img/marks/terra-ground-truth.png" alt="TERRA Ground Truth emblem" width="120">
    </td>
  </tr>
  <tr>
    <td valign="top">
      Desktop application for satellite image analysis and the investigation of changes on the Earth's surface.
      <ul>
        <li>Different image analysis and classification methods.</li>
        <li>Comparison of model results and investigation of classification errors.</li>
        <li>Assessment of differences across regions and time periods.</li>
        <li>Analysis of vegetation, surface water, and radar.</li>
        <li>Agricultural field boundaries and overlay with public geospatial records.</li>
      </ul>
    </td>
    <td valign="top">
      Geospatial annotation and dataset development tool for Computer Vision applications.
      <ul>
        <li>Annotation of satellite images and frames extracted from videos.</li>
        <li>Recording of road conditions, mud traps, and other features of tropical environments.</li>
        <li>Designed for hard-to-reach regions.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top">
      <img src="docs/img/apps/terra-eo-model-trafegability-predict.png" alt="TERRA Earth Observation interface showing school layers, route segments, and CBERS-4A imagery" width="100%"><br>
      <em>Geospatial layers and satellite imagery.</em>
    </td>
    <td align="center" valign="top">
      <img src="docs/img/apps/terra-gt-br230-note.png" alt="TERRA Ground Truth interface showing vehicle annotations on a stretch of the BR-230 highway with geographic context" width="100%"><br>
      <em>Frame logging, annotations, and geographic context.</em>
    </td>
  </tr>
</table>

---

## Methods and Standards

### Scientific Approach

The choice of methods depends on the research question, data availability, and the limitations of each information source.

| Method | Description |
|---|---|
| **Earth Observation** | Satellite data and other sources of environmental observation |
| **Remote Sensing** | Analysis of optical imagery, radar, and spectral data |
| **Geospatial analysis** | Integration of territorial, environmental, and socioeconomic data |
| **Environmental modeling** | Models representing physical and environmental processes |
| **Machine Learning** | Application and evaluation of methods for classification, detection, and pattern analysis |
| **Causal inference** | Effects of interventions and public policies on environmental and territorial phenomena |

### Research Standards and Reproducibility

Whenever applicable, TERRA follows these practices:

- Documenting protocols and methodological decisions.
- Pre-registering hypotheses and analysis plans.
- Separating model development and evaluation stages.
- Blind analyses, when appropriate to the study design.
- Independent validation and robustness tests.
- Assessing uncertainties and data limitations.
- Placebo tests and sensitivity analyses, when relevant.
- Making code, data, and documentation available whenever possible.

Empirical results, estimates, hypotheses, and exploratory experiments are treated distinctly. Simulated scenarios are not presented as observations or empirical results.

### Open Science and Transparency

TERRA makes its methods, documentation, tools, and results public. Whenever possible, it provides code, protocols, datasets, and supplementary materials so that other researchers can inspect, reproduce, and extend the work, while respecting third-party licenses, legal restrictions, privacy, and the ethical principles applicable to each study.

---

## SDGs

TERRA's research addresses topics related to several United Nations Sustainable Development Goals (SDGs):

| SDG | Theme | Relationship to the research |
|---|---|---|
| SDG 1 | No poverty | Socio-environmental vulnerability and territorial conditions of poverty. |
| SDG 3 | Good health and well-being | Environmental impacts and exposure to contaminants, including mercury. |
| SDG 4 | Quality education | School access and disruptions to school transportation. |
| SDG 10 | Reduced inequalities | Territorial inequalities and vulnerability of remote populations. |
| SDG 13 | Climate action | Climate risks and impacts of extreme events. |
| SDG 15 | Life on land | Deforestation, mining, and transformations in terrestrial ecosystems. |

> The association with the SDGs indicates thematic alignment. It does not, by itself, imply that the projects have produced measurable impacts on official targets or indicators.

---

## Collaboration and Licensing

### Collaboration

The initiative is open to collaboration with researchers, developers, and institutions interested in Earth Observation, Remote Sensing, geospatial analysis, and socio-environmental research.

### Licensing

| Material | License |
|---|---|
| Institutional documentation in this repository | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), unless otherwise noted |
| Computational tools | Their own licenses, specified in the respective repositories |
| Third-party materials, data, and resources | Remain subject to their respective licenses and terms of use |

---

## Repository

This repository presents the TERRA Open Initiative and gathers institutional information, research programs, and the **TERRA Launcher** code. Other scientific projects and tools may have their own repositories with technical documentation, code, protocols, and specific materials.

<details>
<summary><b>Launcher structure</b></summary>

<br>

| File or folder | Purpose |
|---|---|
| `main.go` | Wails window and bindings |
| `app.go` | State, installed applications, custom paths, opening applications and release pages |
| `catalog.go` | Application names, repositories, colors, and release file patterns |
| `github.go` | GitHub API, token lookup, caching, and release selection |
| `installed_*.go` | Per-platform detection of installations |
| `open_*.go` | Per-platform opening of installed applications |
| `account.go` | Reading and updating the shared TERRA account |
| `types.go` | Types sent to the interface |
| `wails.json`, `go.mod` | Application configuration and dependencies |
| `frontend/` | React and TypeScript interface |
| `build/` | Per-platform assets and packaging settings |

</details>

---

## Development

All commands in this section must be run from the root of this repository.

### 1. Requirements

- Go 1.26
- Node.js 20.19 or later
- Wails v2.13.0

```sh
go install github.com/wailsapp/wails/v2/cmd/wails@v2.13.0
```

### 2. Private `TERRA-account` module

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

### 3. Build and run

```sh
wails dev     # development with live reload
wails build   # produces the packaged application
```

The output of `wails build` is saved to `build/bin`:

| System | Generated file |
|---|---|
| macOS | `TERRA Launcher.app` |
| Windows | `TERRA-Launcher.exe` |
| Linux | `TERRA-Launcher` |

### 4. Checks

```sh
gofmt -l .
go vet ./...
cd frontend && npm run build
```

### Reference

<details>
<summary><b>GitHub authentication</b></summary>

<br>

The Earth Observation repository is private; the Ground Truth repository is public. When available, the launcher sends a token, in this order of priority:

1. `GITHUB_TOKEN`
2. `GH_TOKEN`
3. The token returned by `gh auth token`, if the GitHub CLI is authenticated

Without a token, the private repository responds with a 404 and the card reports that the lookup failed.

</details>

<details>
<summary><b>Data and settings consulted</b></summary>

<br>

- **Installed applications:** the platform's usual installation locations, followed by custom paths saved for each application. Custom paths allow portable or development versions outside `/Applications`.
- **Releases:** up to the 30 most recent releases of each repository, fetched through the GitHub API and cached in memory for 10 minutes. **Check releases** forces a new lookup.
- **Account:** the shared profile and session are stored in `TERRA-Account` in the user's configuration folder. The launcher uses `TERRA-account` for sign-in, sign-out, and profile updates. The account package may remove expired sessions when opening the folder.
- **Activity:** the profile calendar reads each application's own local records: inference runs from `terra/geosense.db` for TERRA Earth Observation, and answer or frame saves from the `annotations.sqlite` of every Ground Truth project listed for the account. Launcher launches are not counted.

</details>

<details>
<summary><b>Configuration file</b></summary>

<br>

The launcher configuration is stored at `terra-launcher/config.json` inside the user's configuration folder:

| System | Path |
|---|---|
| macOS | `~/Library/Application Support/terra-launcher/config.json` |
| Windows | `%AppData%\terra-launcher\config.json` |
| Linux | `$XDG_CONFIG_HOME/terra-launcher/config.json` or `~/.config/terra-launcher/config.json` |

</details>

---

<p align="center">
  <strong>The TERRA Open Initiative investigates environmental transformations and their socio-environmental consequences.<br>
  It publishes methods, data, and results in accordance with the principles of open science.</strong>
</p>