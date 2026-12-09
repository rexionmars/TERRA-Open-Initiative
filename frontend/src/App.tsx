import { useCallback, useEffect, useState } from "react";
import type { CSSProperties } from "react";
import {
  ClearCustomPath,
  GetAccount,
  GetState,
  OpenApp,
  OpenRelease,
  OpenRepo,
  SetCustomPath,
} from "../wailsjs/go/main/App";
import type { main } from "../wailsjs/go/models";
import terraLogo from "./assets/terra-open-iniciative-banner.png";
import terraMark from "./assets/terra-eo.png";
import terraGroundTruth from "./assets/terra-ground-truth.png";
import climateRiskMark from "./assets/terra-clima-risk.png";
import illegalMiningMark from "./assets/terra-illegal-mining.png";
import "./App.css";

type AccountInfo = main.AccountInfo;
type AppInfo = main.AppInfo;
type LauncherState = main.LauncherState;

type ResearchProgram = {
  id: string;
  name: string;
  topics: string;
  description: string;
  icon: string;
};

const icons: Record<string, string> = {
  "terra-eo": terraMark,
  "terra-ground-truth": terraGroundTruth,
};

const researchPrograms: ResearchProgram[] = [
  {
    id: "children-climate-risk",
    name: "TERRA Children Climate Risk",
    topics: "Education access · Climate change · Infrastructure · Territorial vulnerability",
    description:
      "Investigates disruptions to school access across the Legal Amazon and how extreme weather, seasonal changes, road conditions, and river navigability affect children's journeys to school.",
    icon: climateRiskMark,
  },
  {
    id: "amazon-mining-environmental-change",
    name: "TERRA Amazon Mining & Environmental Change",
    topics: "Illegal mining · Environmental change · Public policy · Remote sensing",
    description:
      "Investigates illegal mining and environmental change in the Brazilian Amazon through Earth observation, geospatial analysis, and causal inference. It also examines the effects and lasting impact of public interventions.",
    icon: illegalMiningMark,
  },
];

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  return "Unexpected error.";
}

function formatVersion(version: string): string {
  return version ? `v${version}` : "—";
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  if (parts.length === 0) {
    return "?";
  }
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

function accountTitle(account?: AccountInfo | null): string {
  if (!account) {
    return "Reading the TERRA account…";
  }
  if (account.signedIn) {
    return account.email
      ? `Signed in as ${account.displayName} (${account.email})`
      : `Signed in as ${account.displayName}`;
  }
  if (account.error) {
    return `The TERRA account could not be read: ${account.error}`;
  }
  return "No TERRA account is signed in. Sign in from TERRA Earth Observation or TERRA Ground Truth.";
}

function UserGlyph() {
  return (
    <svg className="rail__account-glyph" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="5.5" r="2.5" />
      <path d="M3.5 13c0-2.2 2-4 4.5-4s4.5 1.8 4.5 4" />
    </svg>
  );
}

function formatDate(value: string): string {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function platformLabel(platform?: string): string {
  switch (platform) {
    case "darwin":
      return "macOS";
    case "windows":
      return "Windows";
    case "linux":
      return "Linux";
    default:
      return platform ?? "";
  }
}

function pathPlaceholder(platform?: string): string {
  switch (platform) {
    case "darwin":
      return "/Applications/TERRA.app";
    case "windows":
      return "C:\\Program Files\\TERRA\\TERRA.exe";
    case "linux":
      return "/opt/terra/terra";
    default:
      return "Application path";
  }
}

function statusLabel(app: AppInfo): string {
  switch (app.status) {
    case "installed":
      return "Installed";
    case "update":
      return app.releaseHasAssets ? "Update available" : "Newer release";
    case "not-installed":
      return "Not installed";
    case "no-release":
      return "No releases";
    case "error":
      return "Check failed";
    default:
      return app.status;
  }
}

function statusTone(app: AppInfo): string {
  switch (app.status) {
    case "installed":
      return "installed";
    case "update":
      return "update";
    case "error":
      return "error";
    default:
      return "muted";
  }
}

function installedLabel(app: AppInfo): string {
  if (!app.installed) {
    return "—";
  }
  return app.installedVersion ? formatVersion(app.installedVersion) : "Unknown";
}

function latestLabel(app: AppInfo): string {
  if (app.latestVersion) {
    return formatVersion(app.latestVersion);
  }
  if (app.status === "no-release") {
    return "None";
  }
  return "—";
}

type StateTone = "neutral" | "accent" | "warning" | "danger";

type StateBlock = {
  tone: StateTone;
  title: string;
  detail: string;
};

function stateBlock(app: AppInfo): StateBlock {
  if (app.error) {
    return {
      tone: "danger",
      title: "Check failed",
      detail: app.error,
    };
  }

  const installed = app.installedVersion ? formatVersion(app.installedVersion) : "Unknown";
  const latest = app.latestVersion ? formatVersion(app.latestVersion) : "None";

  if (app.updateAvailable) {
    return {
      tone: app.releaseHasAssets ? "accent" : "warning",
      title: app.releaseHasAssets ? "Update available" : "Newer release",
      detail: app.releaseHasAssets
        ? `Installed ${installed} · latest ${latest}.`
        : `Installed ${installed} · latest ${latest}. No binary assets are published for this release.`,
    };
  }

  if (app.installed) {
    if (!app.latestVersion) {
      return {
        tone: "neutral",
        title: "Installed",
        detail: `Installed ${installed}. The release check did not return a release for this repository.`,
      };
    }
    const versions = `Installed ${installed}. The latest release is ${latest}.`;
    return {
      tone: "neutral",
      title: app.latestVersion === app.installedVersion ? "Up to date" : "Installed",
      detail: app.releaseHasAssets
        ? versions
        : `${versions} That release has no published binary assets.`,
    };
  }

  if (!app.latestVersion) {
    return {
      tone: "neutral",
      title: "No releases",
      detail: "No release has been published for this repository.",
    };
  }

  const versions = `Not installed on this machine. The latest release is ${latest}.`;
  return {
    tone: "neutral",
    title: "Not installed",
    detail: app.releaseHasAssets
      ? versions
      : `${versions} That release has no published binary assets.`,
  };
}

function StatePanel({ app }: { app: AppInfo }) {
  const block = stateBlock(app);
  return (
    <div className={`state-panel state-panel--${block.tone}`}>
      <span className="state-panel__title">{block.title}</span>
      <span className="state-panel__detail">{block.detail}</span>
    </div>
  );
}

function releaseNotesLabel(app: AppInfo): string {
  return app.latestVersion
    ? `Release notes · ${formatVersion(app.latestVersion)}`
    : "Release notes";
}

function releaseNotesText(app: AppInfo): string {
  if (app.releaseNotes) {
    return app.releaseNotes;
  }
  return app.latestVersion
    ? "This release has no notes."
    : "No release has been published.";
}

function ProfilePage({
  account,
  onBack,
}: {
  account: AccountInfo | null;
  onBack: () => void;
}) {
  return (
    <main className="profile-page" aria-labelledby="profile-title">
      <div className="profile-page__heading">
        <h2 className="section-title" id="profile-title">
          Profile
        </h2>
        <button className="button button--ghost" type="button" onClick={onBack}>
          Back to applications
        </button>
      </div>

      <section className="profile-card" aria-label="TERRA account">
        <div className="profile-card__avatar" aria-hidden="true">
          {account?.signedIn ? (
            account.avatarUri ? (
              <img src={account.avatarUri} alt="" />
            ) : (
              <span>{initials(account.displayName)}</span>
            )
          ) : (
            <UserGlyph />
          )}
        </div>

        <div className="profile-card__details">
          {account === null ? (
            <>
              <span className="profile-card__status">Loading</span>
              <h3>Reading TERRA account…</h3>
            </>
          ) : account.error ? (
            <>
              <span className="profile-card__status profile-card__status--error">
                Unavailable
              </span>
              <h3>Could not read TERRA account</h3>
              <p>{account.error}</p>
            </>
          ) : account.signedIn ? (
            <>
              <span className="profile-card__status profile-card__status--signed-in">
                Signed in
              </span>
              <h3>{account.displayName || "TERRA user"}</h3>
              {account.email && <p className="profile-card__email">{account.email}</p>}
              <p>
                This account is shared with TERRA Earth Observation and TERRA Ground
                Truth. Sign-in and sign-out are managed in those applications.
              </p>
            </>
          ) : (
            <>
              <span className="profile-card__status">Not signed in</span>
              <h3>No TERRA account is signed in</h3>
              <p>
                Sign in from TERRA Earth Observation or TERRA Ground Truth. The launcher
                displays the shared account but does not manage sign-in.
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

function App() {
  const [state, setState] = useState<LauncherState | null>(null);
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [activePage, setActivePage] = useState<"applications" | "profile">("applications");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingApp, setEditingApp] = useState<AppInfo | null>(null);
  const [pathDraft, setPathDraft] = useState("");
  const [pathError, setPathError] = useState<string | null>(null);

  const load = useCallback(async (force: boolean) => {
    setError(null);
    if (force) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const nextState = await GetState(force);
      setState(nextState);
      setAccount(nextState.account);
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const refreshAccount = useCallback(async () => {
    try {
      setAccount(await GetAccount());
    } catch {
      // The account is supplementary; a failed read leaves the last known state.
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  useEffect(() => {
    const onFocus = () => void refreshAccount();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refreshAccount]);

  useEffect(() => {
    if (!editingApp) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setEditingApp(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editingApp]);

  const handleOpen = async (app: AppInfo) => {
    setError(null);
    try {
      await OpenApp(app.id);
    } catch (openError) {
      setError(errorMessage(openError));
    }
  };

  const handleRelease = async (app: AppInfo) => {
    setError(null);
    try {
      await OpenRelease(app.id);
    } catch (releaseError) {
      setError(errorMessage(releaseError));
    }
  };

  const handleRepo = async (app: AppInfo) => {
    setError(null);
    try {
      await OpenRepo(app.id);
    } catch (repoError) {
      setError(errorMessage(repoError));
    }
  };

  const beginEditing = (app: AppInfo) => {
    setEditingApp(app);
    setPathDraft(app.customPath || app.installPath || "");
    setPathError(null);
  };

  const savePath = async () => {
    if (!editingApp) {
      return;
    }
    setError(null);
    setPathError(null);
    try {
      if (pathDraft.trim() === "") {
        await ClearCustomPath(editingApp.id);
      } else {
        await SetCustomPath(editingApp.id, pathDraft.trim());
      }
      setEditingApp(null);
      await load(false);
    } catch (pathError) {
      setPathError(errorMessage(pathError));
    }
  };

  const clearPath = async () => {
    if (!editingApp) {
      return;
    }
    setError(null);
    setPathError(null);
    try {
      await ClearCustomPath(editingApp.id);
      setEditingApp(null);
      await load(false);
    } catch (pathError) {
      setPathError(errorMessage(pathError));
    }
  };

  const apps = state?.apps ?? [];

  return (
    <div className="app-shell">
      <aside className="rail" aria-label="TERRA Launcher">
        <span className="rail__rule" />
        <span className="rail__label">Launcher</span>
        <span className="rail__spacer" />
        <button
          className={[
            "rail__account",
            account?.signedIn ? "" : "rail__account--empty",
            account?.error ? "rail__account--error" : "",
            activePage === "profile" ? "rail__account--active" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          title={accountTitle(account)}
          aria-label={`Open account profile. ${accountTitle(account)}`}
          aria-current={activePage === "profile" ? "page" : undefined}
          type="button"
          onClick={() => setActivePage("profile")}
        >
          {account?.signedIn ? (
            account.avatarUri ? (
              <img src={account.avatarUri} alt="" />
            ) : (
              <span>{initials(account.displayName)}</span>
            )
          ) : (
            <UserGlyph />
          )}
        </button>
        <span className="rail__version">{formatVersion(state?.version ?? "")}</span>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="topbar__brand">
            <img className="topbar__logo" src={terraLogo} alt="" />
            <div className="topbar__title">
              <h1>TERRA Open Initiative</h1>
              <p className="topbar__description">
                An independent, nongovernmental initiative dedicated to the development
                of scientific research and tools for Earth Observation and Remote Sensing.
              </p>
            </div>
          </div>
          <div className="topbar__actions">
            <span className="platform">{platformLabel(state?.platform)}</span>
            <button
              className="button button--ghost"
              type="button"
              onClick={() => void load(true)}
              disabled={loading || refreshing}
            >
              {refreshing ? "Checking…" : "Check releases"}
            </button>
          </div>
        </header>

        {activePage === "profile" ? (
          <ProfilePage
            account={account}
            onBack={() => setActivePage("applications")}
          />
        ) : (
          <>
            {error && (
              <div className="alert" role="alert">
                <span className="alert__text">{error}</span>
                <button
                  className="button button--quiet button--small"
                  type="button"
                  onClick={() => setError(null)}
                >
                  Dismiss
                </button>
              </div>
            )}

            <h2 className="section-title">Applications</h2>

            {loading && !state ? (
              <div className="loading">
                <span className="spinner" />
                <span>Reading application state…</span>
              </div>
            ) : (
              <main className="app-grid" aria-busy={loading || refreshing}>
                {apps.map((app, index) => (
                  <article
                    className={`app-card app-card--${app.status}`}
                    key={app.id}
                    style={
                      {
                        "--app-accent": app.accent,
                        animationDelay: `${index * 40}ms`,
                      } as CSSProperties
                    }
                  >
                    <header className="app-card__head">
                      <img className="app-card__icon" src={icons[app.id]} alt="" />
                      <div className="app-card__identity">
                        <div className="app-card__title-row">
                          <h2>{app.name}</h2>
                          <span className={`status status--${statusTone(app)}`}>
                            <span className="status__dot" />
                            {statusLabel(app)}
                          </span>
                        </div>
                        <p className="app-card__tagline">{app.tagline}</p>
                      </div>
                    </header>

                    <div className="app-card__body">
                      <p className="app-card__description">{app.description}</p>

                      <dl className="facts">
                        <div>
                          <dt>Installed</dt>
                          <dd title={installedLabel(app)}>{installedLabel(app)}</dd>
                        </div>
                        <div>
                          <dt>Latest release</dt>
                          <dd title={latestLabel(app)}>{latestLabel(app)}</dd>
                        </div>
                        <div>
                          <dt>Published</dt>
                          <dd title={formatDate(app.publishedAt)}>{formatDate(app.publishedAt)}</dd>
                        </div>
                      </dl>

                      <StatePanel app={app} />

                      {app.customPath && (
                        <p className="custom-path" title={app.customPath}>
                          <strong>Custom path</strong> {app.customPath}
                        </p>
                      )}

                      <details className="release-notes">
                        <summary>{releaseNotesLabel(app)}</summary>
                        <pre>{releaseNotesText(app)}</pre>
                      </details>
                    </div>

                    <footer className="app-card__actions">
                      <button
                        className="button button--quiet"
                        type="button"
                        onClick={() => beginEditing(app)}
                      >
                        Set path
                      </button>
                      <span className="spacer" />
                      <button
                        className="button button--ghost"
                        type="button"
                        onClick={() => {
                          if (app.latestVersion) {
                            void handleRelease(app);
                          } else {
                            void handleRepo(app);
                          }
                        }}
                      >
                        {app.latestVersion ? "Release page" : "Repository"}
                      </button>
                      <button
                        className="button button--primary"
                        type="button"
                        onClick={() => void handleOpen(app)}
                        disabled={!app.installed || !app.installPath}
                      >
                        Open
                      </button>
                    </footer>
                  </article>
                ))}
              </main>
            )}

            <section className="research-section" aria-labelledby="research-title">
              <h2 className="section-title" id="research-title">
                Research
              </h2>
              <div className="research-grid">
                {researchPrograms.map((program, index) => (
                  <article
                    className="research-card"
                    key={program.id}
                    style={{ animationDelay: `${index * 40}ms` }}
                  >
                    <img className="research-card__icon" src={program.icon} alt="" />
                    <div className="research-card__content">
                      <h3>{program.name}</h3>
                      <p className="research-card__topics">{program.topics}</p>
                      <p className="research-card__description">{program.description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}

        <footer className="footer">
          <span>TERRA Launcher {formatVersion(state?.version ?? "")}</span>
          <span>Releases from the GitHub API</span>
        </footer>
      </div>

      {editingApp && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={() => setEditingApp(null)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="path-title"
            style={{ "--app-accent": editingApp.accent } as CSSProperties}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal__head">
              <img src={icons[editingApp.id]} alt="" />
              <h2 id="path-title">Set application path</h2>
              <button
                className="icon-button"
                type="button"
                aria-label="Close"
                onClick={() => setEditingApp(null)}
              >
                ×
              </button>
            </div>
            <div className="modal__body">
              <p id="path-help">
                TERRA Launcher uses this path to open {editingApp.name}. On macOS, select
                the <code>.app</code> bundle; on Windows, the executable; on Linux, the
                executable or AppImage.
              </p>
              <label className="modal__label" htmlFor="app-path">
                Application path
              </label>
              <input
                autoFocus
                id="app-path"
                type="text"
                value={pathDraft}
                onChange={(event) => setPathDraft(event.target.value)}
                placeholder={pathPlaceholder(state?.platform)}
                aria-describedby={pathError ? "path-help path-error" : "path-help"}
                aria-invalid={Boolean(pathError)}
                spellCheck={false}
              />
              {pathError && (
                <p className="modal__error" id="path-error" role="alert">
                  {pathError}
                </p>
              )}
            </div>
            <div className="modal__actions">
              {editingApp.customPath && (
                <button
                  className="button button--danger-quiet"
                  type="button"
                  onClick={() => void clearPath()}
                >
                  Remove path
                </button>
              )}
              <span className="spacer" />
              <button
                className="button button--ghost"
                type="button"
                onClick={() => setEditingApp(null)}
              >
                Cancel
              </button>
              <button
                className="button button--primary"
                type="button"
                onClick={() => void savePath()}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
