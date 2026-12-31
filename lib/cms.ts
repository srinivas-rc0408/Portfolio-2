/**
 * Client-side data adapter for the Neon-backed portfolio API.
 *
 * Public reads (getItems / loadSettings / currentUser) are synchronous and
 * served from an in-memory cache that `hydrate()` fills from /api/bootstrap.
 * Writes and auth are async and go through the secured API routes; on success
 * they refresh the cache and dispatch events so live components re-read.
 *
 * No secrets or privileged logic live here — the admin password and all
 * private-entry filtering happen server-side.
 */

export interface CmsItem {
  id: string;
  section?: string;
  title: string;
  description: string;
  link?: string;
  githubUrl?: string;
  date?: string;
  tech?: string[];
  imageUrl?: string;
  private: boolean;
  pinned?: boolean;
  starred?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const CMS_SECTIONS = [
  "resume",
  "cv",
  "projects",
  "certificates",
  "education",
  "experience",
  "achievements",
  "connect",
  "quotes",
] as const;

export type CmsSection = (typeof CMS_SECTIONS)[number];

export interface SessionUser {
  name: string;
  email: string;
  role: "admin" | "user";
}

export interface SiteSettings {
  displayName: string;
  title: string;
  profileImage: string | null;
  themeAccent: string;
  /** Professional summary shown in the terminal `about` section. */
  summary: string;
}

export const DEFAULT_SUMMARY =
  "AI/ML engineering student (B.Tech, REVA University, 2027), previously an AI Engineer Intern at IIT Ropar's VLED Lab (Aug-Nov 2026). I build LLM systems that run offline on small hardware: LangGraph agents, hybrid RAG, and local models through Ollama. Recent work includes AEGIS, an air-gapped agentic workbench built for Smart India Hackathon 2026, and an autonomous codebase-migration agent for my major project. Open to AI/ML and SDE internships and 2027 roles.";

export const DEFAULT_SETTINGS: SiteSettings = {
  displayName: "Srinivas RC",
  title: "AI / ML Engineer",
  profileImage: null,
  themeAccent: "#ffffff",
  summary: DEFAULT_SUMMARY,
};

export const CMS_UPDATED_EVENT = "cms:updated";
export const AUTH_UPDATED_EVENT = "auth:updated";
export const SETTINGS_UPDATED_EVENT = "settings:updated";

/** Sentinel URL returned by docUrl() when the document exists but is private. */
export const PRIVATE_RESOURCE = "__PRIVATE_RESOURCE__";

/**
 * Error code returned by API endpoints when a resource exists but is private.
 * UI consumers check for this code to render the "Access Denied" state.
 */
export const PRIVATE_RESOURCE_CODE = "PRIVATE_RESOURCE" as const;

// --- In-memory cache (per page load) ---
let cacheSettings: SiteSettings = DEFAULT_SETTINGS;
let cachePublic: CmsItem[] = [];
let cacheUser: SessionUser | null = null;

// Last-known settings survive reloads so the boot screen and theme accent
// paint with the chosen color immediately (no default-cyan flash while the
// server hydrate is in flight). profileImage is skipped — data URLs are too
// large for localStorage.
const SETTINGS_LS_KEY = "portfolio:settings";

function persistSettings(): void {
  if (typeof window === "undefined") return;
  try {
    const { displayName, title, themeAccent, summary } = cacheSettings;
    localStorage.setItem(
      SETTINGS_LS_KEY,
      JSON.stringify({ displayName, title, themeAccent, summary })
    );
  } catch {
    /* quota / private mode — in-memory cache still works */
  }
}

if (typeof window !== "undefined") {
  try {
    const raw = localStorage.getItem(SETTINGS_LS_KEY);
    if (raw) cacheSettings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    /* corrupted entry — fall back to defaults */
  }
}

interface ApiEntry {
  id: string;
  section: string;
  title: string;
  description: string;
  link: string | null;
  githubUrl: string | null;
  date: string | null;
  tech: string[];
  imageUrl: string | null;
  isPrivate: boolean;
  pinned?: boolean;
  starred?: boolean;
  createdAt?: string;
  updatedAt?: string | null;
}

function toItem(e: ApiEntry): CmsItem {
  return {
    id: e.id,
    section: e.section,
    title: e.title,
    description: e.description,
    link: e.link ?? undefined,
    githubUrl: e.githubUrl ?? undefined,
    date: e.date ?? undefined,
    tech: e.tech,
    imageUrl: e.imageUrl ?? undefined,
    private: e.isPrivate,
    pinned: !!e.pinned,
    starred: !!e.starred,
    createdAt: e.createdAt,
    updatedAt: e.updatedAt ?? e.createdAt ?? undefined,
  };
}

function fire(evt: string): void {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(evt));
}

// --- Instant cross-tab propagation ---
// An admin save reaches every OTHER open tab immediately (not on the ~30s poll)
// via BroadcastChannel: the mutating tab posts, the rest re-hydrate. Only the
// mutation helpers post — the listener just hydrates, so there is no echo loop
// (BroadcastChannel never delivers a message back to its own sender).
let cmsChannel: BroadcastChannel | null = null;
if (typeof window !== "undefined" && "BroadcastChannel" in window) {
  try {
    cmsChannel = new BroadcastChannel("portfolio:cms");
    let coalesce: number | undefined;
    cmsChannel.onmessage = () => {
      // A SaveBar commit fires several mutations in a row; collapse the burst
      // of broadcasts into a single refresh.
      window.clearTimeout(coalesce);
      coalesce = window.setTimeout(() => void hydrate(), 250);
    };
  } catch {
    cmsChannel = null;
  }
}

/** Notify every other open tab that CMS/settings data changed. */
function broadcastChange(): void {
  try {
    cmsChannel?.postMessage(Date.now());
  } catch {
    /* channel closed during teardown — safe to ignore */
  }
}

/** Hydrate the public cache + session from the server. Call once on mount. */
export async function hydrate(): Promise<void> {
  try {
    const res = await fetch("/api/bootstrap", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    cacheSettings = { ...DEFAULT_SETTINGS, ...data.settings };
    persistSettings();
    cachePublic = (data.entries as ApiEntry[]).map(toItem);
    cacheUser = data.user ?? null;
    fire(SETTINGS_UPDATED_EVENT);
    fire(CMS_UPDATED_EVENT);
    fire(AUTH_UPDATED_EVENT);
  } catch {
    /* offline / server error — keep defaults */
  }
}

// --- Sync reads (cache-backed) ---

export function getItems(
  section: CmsSection | string,
  opts: { includePrivate?: boolean } = {}
): CmsItem[] {
  const list = cachePublic.filter((i) => i.section === section);
  return opts.includePrivate ? list : list.filter((i) => !i.private);
}

/**
 * Check if a section has items that exist but are all private.
 * Returns true only when the admin has marked every entry in the section as
 * private — the bootstrap cache holds all entries (including private ones for
 * admin sessions), so we check against the full cache.
 */
export function isItemPrivate(section: CmsSection | string): boolean {
  const all = cachePublic.filter((i) => i.section === section);
  if (all.length === 0) return false; // no entries at all — not "private"
  return all.every((i) => i.private);
}

/** Static fallback shipped in /public — always exists even if the CMS is down. */
export const STATIC_RESUME_URL = "/srinivas-rc-resume.pdf";

/**
 * Single source of truth for the resume/CV URL — admin uploads write the CMS
 * entry's `link` (a data URL), and every viewer resolves through here.
 *
 * If the entry exists but is marked private, returns the PRIVATE_RESOURCE
 * sentinel so callers can show the "Access Denied" state instead of
 * silently falling back to the static PDF (which would defeat the purpose
 * of marking it private).
 */
export function docUrl(section: "resume" | "cv"): string {
  const publicItems = getItems(section);
  const linked = publicItems.find((i) => i.link && i.link !== "#");
  if (linked) return linked.link!;
  // If there are no public items but the section HAS items (all private),
  // signal the lock state.
  if (isItemPrivate(section)) return PRIVATE_RESOURCE;
  return STATIC_RESUME_URL;
}

export function loadSettings(): SiteSettings {
  return cacheSettings;
}

export function currentUser(): SessionUser | null {
  return cacheUser;
}

export function isAdmin(): boolean {
  return cacheUser?.role === "admin";
}

// --- Auth (async, server-verified) ---

export async function login(email: string, password: string): Promise<boolean> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) return false;
  const { user } = await res.json();
  cacheUser = user;
  fire(AUTH_UPDATED_EVENT);
  return true;
}

export async function register(
  name: string,
  email: string,
  password: string
): Promise<string | null> {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return data.error ?? "Registration failed.";
  cacheUser = data.user;
  fire(AUTH_UPDATED_EVENT);
  return null;
}

export async function logout(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
  cacheUser = null;
  fire(AUTH_UPDATED_EVENT);
}

// --- Settings (async writes, optimistic) ---

export async function saveSettings(patch: Partial<SiteSettings>): Promise<void> {
  cacheSettings = { ...cacheSettings, ...patch };
  persistSettings();
  fire(SETTINGS_UPDATED_EVENT); // optimistic → live UI updates instantly
  await fetch("/api/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  }).catch(() => {});
  broadcastChange(); // push to any other open tab immediately
}

// --- CMS entries (admin writes) ---

/** Full list incl. private — admin only (server enforces via cookie). */
export async function apiGetAllEntries(): Promise<CmsItem[]> {
  const res = await fetch("/api/cms", { cache: "no-store" });
  if (!res.ok) return [];
  const { entries } = await res.json();
  return (entries as ApiEntry[]).map(toItem);
}

/** Throw a helpful Error if a CMS write failed, so the UI can surface it. */
async function ensureOk(res: Response): Promise<void> {
  if (res.ok) return;
  let msg = `Request failed (HTTP ${res.status})`;
  try {
    const body = await res.json();
    if (body?.error) msg = body.error;
  } catch {
    /* non-JSON error body */
  }
  if (res.status === 413) msg = "File is too large to save. Try a smaller file.";
  if (res.status === 401) msg = "Your admin session expired — please log in again.";
  throw new Error(msg);
}

export async function addItem(
  section: CmsSection,
  item: Omit<CmsItem, "id">
): Promise<void> {
  const res = await fetch("/api/cms", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...item, section, isPrivate: item.private }),
  }).catch(() => {
    throw new Error("Network error — could not reach the server.");
  });
  await ensureOk(res);
  await hydrate();
  broadcastChange(); // push to any other open tab immediately
}

export async function updateItem(
  section: CmsSection,
  item: CmsItem
): Promise<void> {
  const res = await fetch("/api/cms", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...item, section, isPrivate: item.private }),
  }).catch(() => {
    throw new Error("Network error — could not reach the server.");
  });
  await ensureOk(res);
  await hydrate();
  broadcastChange(); // push to any other open tab immediately
}

export async function deleteItem(
  _section: CmsSection,
  id: string
): Promise<void> {
  const res = await fetch(`/api/cms?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
  }).catch(() => {
    throw new Error("Network error — could not reach the server.");
  });
  await ensureOk(res);
  await hydrate();
  broadcastChange(); // push to any other open tab immediately
}
