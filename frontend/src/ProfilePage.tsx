import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import {
  RegisterAccount,
  SetDisplayName,
  SetProfilePicture,
  SignIn,
} from "../wailsjs/go/main/App";
import type { main } from "../wailsjs/go/models";
import {
  BadgeIcon,
  CameraIcon,
  CheckIcon,
  CloseIcon,
  DeleteIcon,
  EditIcon,
  ImageIcon,
  RefreshIcon,
  SignInIcon,
  UserIcon,
  UserPlusIcon,
} from "./TerraIcons";
import ActivityCalendar from "./ActivityCalendar";
import { EarthdataTokenCard } from "./EarthdataTokenCard";
import defaultCover from "./assets/profile-cerrado.webp";

type AccountInfo = main.AccountInfo;
type AccountAction = () => Promise<AccountInfo>;
type RunAccountAction = (action: AccountAction) => Promise<void>;

const rasterFormats = "image/png,image/jpeg,image/webp,image/gif";
const pictures = [
  { kind: "photo", label: "Profile photo", field: "avatarUri", accept: rasterFormats, maxBytes: 2_500_000, icon: CameraIcon },
  { kind: "cover", label: "Cover image", field: "coverUri", accept: rasterFormats, maxBytes: 4_000_000, icon: ImageIcon },
  { kind: "badge", label: "Institution badge", field: "badgeUri", accept: rasterFormats + ",image/svg+xml", maxBytes: 2_000_000, icon: BadgeIcon },
] as const;

type Picture = (typeof pictures)[number];

const CARD_RADIUS = 9;
const COS = 0.5;
const SIN = Math.sqrt(3) / 2;

function n(value: number): number {
  return Number(value.toFixed(2));
}

// The TERRA tab: the page ground rises into the picture's foot at the left,
// with a 60-degree side, a convex corner and a fillet at the foot.
function risingTab(width: number, rise: number): { d: string; total: number; height: number } {
  const radius = CARD_RADIUS;
  const fillet = 0.32 * rise;
  const corner = 0.28 * rise;
  const run = rise / Math.tan(Math.PI / 3);
  const foot = radius + rise;
  const root = width + run;
  const total = root + fillet;
  const d = [
    `M0 ${n(foot)} V0 A${radius} ${radius} 0 0 0 ${radius} ${radius} H${n(Math.max(radius, width - corner))}`,
    `Q${n(width)} ${radius} ${n(width + corner * COS)} ${n(radius + corner * SIN)}`,
    `L${n(root - fillet * COS)} ${n(foot - fillet * SIN)}`,
    `Q${n(root)} ${n(foot)} ${n(total)} ${n(foot)} Z`,
  ].join(" ");
  return { d, total: n(total), height: n(foot) };
}

function AvatarImage({ src, initials }: { src: string; initials: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? <span>{initials}</span> : <img src={src} alt="" onError={() => setFailed(true)} />;
}

function AccountAvatar({ account }: { account: AccountInfo | null }) {
  if (!account?.signedIn) {
    return <UserIcon />;
  }
  const initials = account.displayName.trim().split(/\s+/).slice(0, 2)
    .map((part) => Array.from(part)[0]?.toUpperCase()).join("") || "?";
  return account.avatarUri
    ? <AvatarImage key={account.avatarUri} src={account.avatarUri} initials={initials} />
    : <span>{initials}</span>;
}

function imageData(file: File, picture: Picture): Promise<string> {
  if (!picture.accept.split(",").includes(file.type)) {
    const formats = picture.kind === "badge" ? "PNG, JPEG, WebP, GIF or SVG" : "PNG, JPEG, WebP or GIF";
    throw new Error(`Choose a ${formats} image.`);
  }
  if (file.size > picture.maxBytes) {
    throw new Error(`Choose an image up to ${picture.maxBytes / 1_000_000} MB.`);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected file."));
    reader.onload = () => {
      const src = String(reader.result);
      const image = new Image();
      image.onerror = () => reject(new Error("Could not open the selected image."));
      image.onload = () => resolve(src);
      image.src = src;
    };
    reader.readAsDataURL(file);
  });
}

type Feedback = { area: string; message: string; error?: boolean };

function FeedbackMessage({ feedback, area }: { feedback: Feedback | null; area: string }) {
  return (
    <span className="profile-feedback" aria-live="polite">
      {feedback?.area === area && (
        <span className={feedback.error ? "profile-feedback--error" : undefined}>
          {feedback.message}
        </span>
      )}
    </span>
  );
}

type ProfileAction = (area: string, action: AccountAction, success?: string) => Promise<boolean>;
type FormState = { busy: boolean; feedback: Feedback | null; perform: ProfileAction };

function AuthForm({ busy, feedback, perform }: FormState) {
  const [registering, setRegistering] = useState(false);
  const area = registering ? "register" : "sign-in";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    const name = String(data.get("displayName") ?? "").trim();
    void perform(area, () => {
      if (!registering) {
        return SignIn(email, password);
      }
      if (!name) {
        throw new Error("Enter your display name.");
      }
      if (new TextEncoder().encode(password).length > 72) {
        throw new Error("Use a password up to 72 bytes.");
      }
      return RegisterAccount(email, password, name);
    });
  }

  return (
    <section className="profile-auth" aria-labelledby="profile-auth-title">
      <header>
        <h3 id="profile-auth-title">{registering ? "Create your TERRA account" : "Sign in to TERRA"}</h3>
        <p>Use one account for TERRA Earth Observation and TERRA Ground Truth on this device.</p>
      </header>
      <form key={String(registering)} onSubmit={submit}>
        <fieldset disabled={busy} className="profile-fields">
          {registering && (
            <label className="profile-field">
              Display name
              <input name="displayName" autoComplete="name" required />
            </label>
          )}
          <label className="profile-field">
            Email
            <input
              name="email"
              type={registering ? "email" : "text"}
              inputMode="email"
              autoComplete={registering ? "email" : "username"}
              required
            />
          </label>
          <label className="profile-field">
            Password
            <input
              name="password"
              type="password"
              autoComplete={registering ? "new-password" : "current-password"}
              required
              minLength={registering ? 6 : undefined}
            />
            {registering && <small>Use at least 6 characters.</small>}
          </label>
          <button className="button button--primary" type="submit">
            {registering ? <UserPlusIcon /> : <SignInIcon />}
            {busy ? "Please wait…" : registering ? "Create account" : "Sign in"}
          </button>
        </fieldset>
      </form>
      <FeedbackMessage feedback={feedback} area={area} />
      <div className="profile-auth__switch">
        <span>{registering ? "Already have an account?" : "New to TERRA?"}</span>
        <button
          className="button button--quiet"
          type="button"
          disabled={busy}
          onClick={() => setRegistering(!registering)}
        >
          {registering ? <SignInIcon /> : <UserPlusIcon />}
          {registering ? "Sign in instead" : "Create an account"}
        </button>
      </div>
    </section>
  );
}

function ProfileBanner({ account, busy, feedback, perform }: FormState & { account: AccountInfo }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPoint, setMenuPoint] = useState<{ x: number; y: number } | null>(null);
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const nameButton = useRef<HTMLButtonElement>(null);
  const banner = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const identity = useRef<HTMLDivElement>(null);
  const inputs = useRef<Partial<Record<Picture["kind"], HTMLInputElement>>>({});
  const menuId = useId();
  const [tab, setTab] = useState<{ d: string; total: number; height: number; width: number; rise: number } | null>(null);

  useLayoutEffect(() => {
    const element = identity.current;
    if (!element) return;
    const measure = () => {
      const width = element.offsetWidth;
      const rise = element.offsetHeight;
      setTab((previous) => (
        previous && previous.width === width && previous.rise === rise
          ? previous
          : { ...risingTab(width, rise), width, rise }
      ));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!menuOpen) return;
    const position = () => {
      const panel = menu.current;
      if (!panel) return;
      const edge = 6;
      const width = panel.offsetWidth;
      const height = panel.offsetHeight;
      let left: number;
      let top: number;
      if (menuPoint) {
        // A context menu opens at the pointer, not at a fixed corner of the
        // banner, then stays inside the window.
        left = menuPoint.x;
        top = menuPoint.y;
      } else {
        // Keyboard opening has no pointer; it hangs from the banner's corner.
        const anchor = banner.current?.getBoundingClientRect();
        if (!anchor) return;
        left = anchor.right - width - 12;
        top = anchor.bottom + 3;
        const above = anchor.top - height - 3;
        if (top + height > window.innerHeight - edge && above >= edge) top = above;
      }
      panel.style.left = `${Math.min(Math.max(edge, left), window.innerWidth - width - edge)}px`;
      panel.style.top = `${Math.max(edge, Math.min(top, window.innerHeight - height - edge))}px`;
    };
    position();
    menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true });
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [menuOpen, menuPoint]);

  useEffect(() => {
    if (!menuOpen) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !banner.current?.contains(event.target) && !menu.current?.contains(event.target)) {
        setMenuOpen(false);
        setMenuPoint(null);
      }
    };
    window.addEventListener("pointerdown", dismiss, true);
    return () => window.removeEventListener("pointerdown", dismiss, true);
  }, [menuOpen]);

  function openMenu(point: { x: number; y: number } | null) {
    if (busy) return;
    setMenuPoint(point);
    setMenuOpen(true);
  }

  function closeMenu(restoreFocus: boolean) {
    setMenuOpen(false);
    setMenuPoint(null);
    if (restoreFocus) banner.current?.focus({ preventScroll: true });
  }

  function closeNameEditor() {
    setNameDraft(null);
    requestAnimationFrame(() => nameButton.current?.focus({ preventScroll: true }));
  }

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = nameDraft?.trim();
    if (!name || busy) return;
    if (name === account.displayName || await perform("details", () => SetDisplayName(account.id, name), "Display name saved.")) {
      closeNameEditor();
    }
  }

  function navigateMenu(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
      }
      closeMenu(true);
      return;
    }
    if (!["Home", "End", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (current + step + items.length) % items.length;
    event.preventDefault();
    items[next]?.focus({ preventScroll: true });
  }

  return (
    <section className="profile-identity" aria-label="TERRA account">
      <div className="profile-banner">
        <button
          ref={banner}
          className="profile-banner__trigger"
          type="button"
          aria-label="Edit profile images"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? menuId : undefined}
          aria-disabled={busy || undefined}
          onContextMenu={(event) => {
            event.preventDefault();
            openMenu({ x: event.clientX, y: event.clientY });
          }}
          onKeyDown={(event) => {
            if (busy) return;
            if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openMenu(null);
            }
          }}
        >
          <img src={account.coverUri || defaultCover} alt="" draggable={false} />
        </button>
        {!account.coverUri && (
          <span className="profile-banner__credit" title="Serra de Caldas, Goiás · Landsat 9 · NASA and USGS">
            Serra de Caldas · NASA / USGS
          </span>
        )}
        {tab && (
          <svg className="profile-banner__tab" width={tab.total} height={tab.height}
            viewBox={`0 0 ${tab.total} ${tab.height}`} aria-hidden="true">
            <path d={tab.d} />
          </svg>
        )}
        <div ref={identity} className="profile-identity__body">
          <div className="profile-identity__avatar" aria-hidden="true">
            <AccountAvatar account={account} />
          </div>
          <div className="profile-identity__details">
            {account.badgeUri && <img className="profile-identity__badge" src={account.badgeUri} alt="Institution badge" />}
            {nameDraft === null ? (
              <h2 className="profile-identity__name">
                <button
                  ref={nameButton}
                  className="profile-name"
                  type="button"
                  disabled={busy}
                  title="Edit display name"
                  onClick={() => setNameDraft(account.displayName)}
                >
                  <span>{account.displayName || "TERRA user"}</span>
                  <EditIcon />
                </button>
              </h2>
            ) : (
              <form className="profile-name-editor" onSubmit={saveName} onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  event.stopPropagation();
                  if (!busy) closeNameEditor();
                }
              }}>
                <input
                  aria-label="Display name"
                  autoFocus
                  value={nameDraft}
                  disabled={busy}
                  required
                  onChange={(event) => setNameDraft(event.target.value)}
                />
                <button type="submit" className="toolbar-icon" title="Save name" aria-label="Save name"
                  disabled={busy || !nameDraft.trim()}>
                  <CheckIcon />
                </button>
                <button type="button" className="toolbar-icon" title="Cancel name edit" aria-label="Cancel name edit"
                  disabled={busy} onClick={closeNameEditor}>
                  <CloseIcon />
                </button>
              </form>
            )}
            <p>{account.email}</p>
          </div>
        </div>
      </div>
      <div className="profile-banner__status">
        <FeedbackMessage feedback={feedback} area="pictures" />
        <FeedbackMessage feedback={feedback} area="details" />
      </div>

      {pictures.map((picture) => (
        <input
          key={picture.kind}
          ref={(element) => { inputs.current[picture.kind] = element ?? undefined; }}
          type="file"
          accept={picture.accept}
          aria-label={picture.label}
          hidden
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) {
              void perform("pictures", async () => SetProfilePicture(account.id, picture.kind, await imageData(file, picture)),
                `${picture.label} updated.`);
            }
          }}
        />
      ))}

      {menuOpen && createPortal(
        <div ref={menu} id={menuId} className="profile-image-menu" role="menu" aria-label="Profile images"
          onKeyDown={navigateMenu} onBlur={(event) => {
            if (event.relatedTarget !== banner.current && !event.currentTarget.contains(event.relatedTarget)) {
              setMenuOpen(false);
              setMenuPoint(null);
            }
          }}>
          {pictures.map((picture) => {
            const hasPicture = Boolean(account[picture.field]);
            const label = picture.label.toLowerCase();
            const PictureIcon = picture.icon;
            return (
              <div key={picture.kind} className="profile-image-menu__group" role="group" aria-label={picture.label}>
                <button
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  onClick={() => {
                    closeMenu(true);
                    inputs.current[picture.kind]?.click();
                  }}
                >
                  <PictureIcon /> {hasPicture ? "Change" : "Add"} {label}…
                </button>
                {hasPicture && (
                  <button
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    onClick={() => {
                      closeMenu(true);
                      void perform("pictures", () => SetProfilePicture(account.id, picture.kind, ""),
                        `${picture.label} removed.`);
                    }}
                  >
                    <DeleteIcon /> Remove {label}
                  </button>
                )}
              </div>
            );
          })}
        </div>,
        document.body,
      )}
    </section>
  );
}

export default function ProfilePage({
  account, busy, appNames, onRetry, runAccountAction,
}: {
  account: AccountInfo | null;
  busy: boolean;
  appNames: Record<string, string>;
  onRetry: () => void;
  runAccountAction: RunAccountAction;
}) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const perform: ProfileAction = async (area, action, success) => {
    setFeedback({ area, message: "Working…" });
    try {
      await runAccountAction(action);
      setFeedback(success ? { area, message: success } : null);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : typeof error === "string" ? error : "Could not update your account.";
      setFeedback({ area, message, error: true });
      return false;
    }
  };

  return (
    <main className="profile-page" aria-label="Profile">
      {account === null ? (
        <div className="loading" role="status"><span className="spinner" /> Reading your TERRA account…</div>
      ) : account.error ? (
        <div className="alert" role="alert">
          <span className="alert__text">Could not read your TERRA account. {account.error}</span>
          <button className="button button--ghost" type="button" onClick={onRetry}><RefreshIcon /> Try again</button>
        </div>
      ) : account.signedIn ? (
        <div key={account.id}>
          <ProfileBanner {...{ account, busy, feedback, perform }} />
          <ActivityCalendar accountId={account.id} appNames={appNames} />
          <EarthdataTokenCard accountId={account.id} />
        </div>
      ) : (
        <AuthForm {...{ busy, feedback, perform }} />
      )}
    </main>
  );
}
