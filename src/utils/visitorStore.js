/* =========================================================================
   VISITOR COUNTER, PIXEL STAMP LIKES & WRITE/DOODLE GUESTBOOK STORE
   -------------------------------------------------------------------------
   - Runs 100% locally via localStorage/sessionStorage out of the box
     (zero backend required, works on localhost, GitHub Pages & static Netlify).
   - Supports attaching a compact Rookery scanline PNG avatar AND/OR
     a monochrome hand-drawn pixel doodle directly to guestbook footprints.
   - Includes a lightweight pub/sub listener so TopNav odometer, Floating
     Quick-Note Popover, Playground Guestbook Wall & Draggable Lab Bench
     stay live-synchronized without heavy state libraries.
   - Automatically upgrades to a live remote API when `VITE_GUESTBOOK_API`
     is configured (e.g., Netlify DB + Function / Node SQLite / Supabase).
   ========================================================================= */

const STORAGE_KEY = 'duringp_visitor_state_v1';
const SESSION_VISIT_KEY = 'duringp_visited_session_v1';
const MAX_STAMPS_PER_BADGE = 5;
const MAX_NOTE_LENGTH = 140;
const MAX_AUTHOR_LENGTH = 24;
const MAX_AVATAR_DATA_URL_LENGTH = 28000;
const MAX_DOODLE_DATA_URL_LENGTH = 48000;

export const PIXEL_STAMPS = [
  { id: 'peep', code: 'ST_01', zh: '投喂企鹅', en: 'FEED TUKI', icon: 'penguin' },
  { id: 'stm32', code: 'ST_02', zh: '硬核端侧', en: 'EDGE AI', icon: 'chip' },
  { id: 'scanline', code: 'ST_03', zh: '扫描线绝了', en: 'SCANLINE', icon: 'lines' },
  { id: 'contest', code: 'ST_04', zh: '竞赛加油', en: 'CONTEST+', icon: 'trophy' },
  { id: 'coffee', code: 'ST_05', zh: '递杯咖啡', en: 'COFFEE', icon: 'cup' },
  { id: 'star', code: 'ST_06', zh: '收藏本站', en: 'BOOKMARK', icon: 'star' }
];

export const SEED_NOTES = [
  {
    id: 'seed-01',
    author: 'Du (duringp)',
    stampId: 'peep',
    messageZh: '欢迎来到我的个人展馆！点右上角访客编号可随时写便签或画一张黑白像素涂鸦，互动工坊里还能玩扫描线相机和可拖拽实验台。',
    messageEn: 'Welcome to my portfolio! Click the visitor counter up top to leave a note or monochrome doodle from any page, or visit Playground for the scanline studio & draggable lab bench.',
    createdAt: '2026-12-28',
    isSeed: true
  },
  {
    id: 'seed-02',
    author: 'Tuki // 708 Lab',
    stampId: 'stm32',
    messageZh: '啾！STM32F469 64KB CCM-RAM 巡检全绿，祝每一次打板一次点亮、每一次竞赛稳拿国奖。',
    messageEn: 'Peep! STM32F469 64KB CCM-RAM green — wishing first-try PCB bringups and clean contest runs.',
    createdAt: '2026-12-28',
    isSeed: true
  }
];

const subscribers = new Set();
let cachedState = null;
let cachedMode = 'local';
let initPromise = null;

function notifySubscribers() {
  if (!cachedState) return;
  for (const fn of subscribers) {
    try {
      fn({ state: cachedState, mode: cachedMode });
    } catch {
      // Ignore subscriber errors
    }
  }
}

export function subscribeVisitorStore(fn) {
  subscribers.add(fn);
  if (cachedState) {
    fn({ state: cachedState, mode: cachedMode });
  }
  return () => {
    subscribers.delete(fn);
  };
}

export function createInitialVisitorState() {
  const counts = {};
  const myStamps = {};
  for (const s of PIXEL_STAMPS) {
    counts[s.id] = 0;
    myStamps[s.id] = 0;
  }
  return {
    visits: 0,
    stamps: counts,
    myStamps,
    notes: []
  };
}

export function sanitizeImageDataUrl(raw, maxLen = MAX_AVATAR_DATA_URL_LENGTH) {
  const str = String(raw || '').trim();
  if (!str || str.length > maxLen) return '';
  if (!/^data:image\/(?:png|webp);base64,[A-Za-z0-9+/=]+$/.test(str)) {
    return '';
  }
  return str;
}

export function sanitizeAvatarDataUrl(raw) {
  return sanitizeImageDataUrl(raw, MAX_AVATAR_DATA_URL_LENGTH);
}

export function sanitizeDoodleDataUrl(raw) {
  return sanitizeImageDataUrl(raw, MAX_DOODLE_DATA_URL_LENGTH);
}

export function sanitizeGuestbookInput({ author, message, stampId, avatar = '', doodle = '' }) {
  const cleanAuthor = String(author || '')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, MAX_AUTHOR_LENGTH);
  const cleanMessage = String(message || '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{2,}/g, ' ')
    .trim()
    .slice(0, MAX_NOTE_LENGTH);
  const validStamp = PIXEL_STAMPS.some((s) => s.id === stampId) ? stampId : 'peep';
  const cleanAvatar = sanitizeAvatarDataUrl(avatar);
  const cleanDoodle = sanitizeDoodleDataUrl(doodle);

  // Either at least 2 chars of text OR a drawn doodle image must be provided
  if (cleanMessage.length < 2 && !cleanDoodle) {
    return { ok: false, error: 'TOO_SHORT' };
  }
  return {
    ok: true,
    entry: {
      author: cleanAuthor || 'Guest',
      message: cleanMessage,
      stampId: validStamp,
      avatar: cleanAvatar,
      doodle: cleanDoodle
    }
  };
}

export function applyStampToState(state, stampId) {
  if (!PIXEL_STAMPS.some((s) => s.id === stampId)) {
    return { ok: false, reason: 'INVALID_STAMP', state };
  }
  const currentMine = Number(state.myStamps?.[stampId] || 0);
  if (currentMine >= MAX_STAMPS_PER_BADGE) {
    return { ok: false, reason: 'LIMIT_REACHED', state };
  }
  const next = {
    ...state,
    stamps: { ...state.stamps, [stampId]: Number(state.stamps?.[stampId] || 0) + 1 },
    myStamps: { ...state.myStamps, [stampId]: currentMine + 1 }
  };
  return { ok: true, state: next };
}

export function getApiEndpoint() {
  const raw =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_GUESTBOOK_API
      : '';
  return String(raw || '').trim().replace(/\/$/, '');
}

function hydrateNotes(rawNotes) {
  if (!Array.isArray(rawNotes)) return [];
  return rawNotes.slice(0, 30).map((n) => ({
    ...n,
    avatar: sanitizeAvatarDataUrl(n?.avatar),
    doodle: sanitizeDoodleDataUrl(n?.doodle)
  }));
}

function readLocalState() {
  const base = createInitialVisitorState();
  if (typeof window === 'undefined' || !window.localStorage) return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    return {
      visits: Number(parsed.visits || 0),
      stamps: { ...base.stamps, ...(parsed.stamps || {}) },
      myStamps: { ...base.myStamps, ...(parsed.myStamps || {}) },
      notes: hydrateNotes(parsed.notes)
    };
  } catch {
    return base;
  }
}

function writeLocalState(state) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted/private tabs
  }
}

function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export async function loadAndRecordVisit() {
  if (cachedState) {
    return { mode: cachedMode, state: cachedState };
  }
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const apiBase = getApiEndpoint();
    const alreadyCounted =
      typeof window !== 'undefined' &&
      window.sessionStorage &&
      window.sessionStorage.getItem(SESSION_VISIT_KEY) === '1';

    if (apiBase) {
      try {
        const method = alreadyCounted ? 'GET' : 'POST';
        const url = alreadyCounted ? `${apiBase}/state` : `${apiBase}/visit`;
        const res = await fetch(url, { method });
        if (res.ok) {
          const remote = await res.json();
          if (typeof window !== 'undefined' && window.sessionStorage) {
            window.sessionStorage.setItem(SESSION_VISIT_KEY, '1');
          }
          const local = readLocalState();
          cachedMode = 'cloud';
          cachedState = {
            visits: Number(remote.visits || 1),
            stamps: { ...createInitialVisitorState().stamps, ...(remote.stamps || {}) },
            myStamps: local.myStamps,
            notes: hydrateNotes(remote.notes)
          };
          notifySubscribers();
          return { mode: cachedMode, state: cachedState };
        }
      } catch {
        // Fall back gracefully to local mode when remote endpoint is unreachable
      }
    }

    const state = readLocalState();
    if (!alreadyCounted) {
      state.visits += 1;
      writeLocalState(state);
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.setItem(SESSION_VISIT_KEY, '1');
      }
    }
    cachedMode = 'local';
    cachedState = state;
    notifySubscribers();
    return { mode: cachedMode, state: cachedState };
  })();

  return initPromise;
}

export async function recordPixelStamp(currentState, stampId) {
  const baseState = cachedState || currentState;
  const applied = applyStampToState(baseState, stampId);
  if (!applied.ok) return applied;

  const apiBase = getApiEndpoint();
  if (apiBase) {
    try {
      const res = await fetch(`${apiBase}/stamp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stampId })
      });
      if (res.ok) {
        const remote = await res.json();
        const merged = {
          ...applied.state,
          stamps: { ...applied.state.stamps, ...(remote.stamps || {}) }
        };
        writeLocalState(merged);
        cachedMode = 'cloud';
        cachedState = merged;
        notifySubscribers();
        return { ok: true, state: merged, mode: 'cloud' };
      }
    } catch {
      // Fallback to local persistence
    }
  }

  writeLocalState(applied.state);
  cachedMode = 'local';
  cachedState = applied.state;
  notifySubscribers();
  return { ok: true, state: applied.state, mode: 'local' };
}

export async function submitGuestbookNote(currentState, payload) {
  const checked = sanitizeGuestbookInput(payload);
  if (!checked.ok) return checked;

  const baseState = cachedState || currentState;
  const newNote = {
    id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    author: checked.entry.author,
    stampId: checked.entry.stampId,
    message: checked.entry.message,
    avatar: checked.entry.avatar || '',
    doodle: checked.entry.doodle || '',
    createdAt: todayIso(),
    isLocalOwn: true
  };

  const apiBase = getApiEndpoint();
  if (apiBase) {
    try {
      const res = await fetch(`${apiBase}/note`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(checked.entry)
      });
      if (res.ok) {
        const remote = await res.json();
        const next = {
          ...baseState,
          notes: Array.isArray(remote.notes) ? hydrateNotes(remote.notes) : [newNote, ...baseState.notes]
        };
        cachedMode = 'cloud';
        cachedState = next;
        notifySubscribers();
        return { ok: true, state: next, note: newNote, mode: 'cloud' };
      }
    } catch {
      // Fallback to local persistence
    }
  }

  const next = {
    ...baseState,
    notes: [newNote, ...baseState.notes].slice(0, 30)
  };
  writeLocalState(next);
  cachedMode = 'local';
  cachedState = next;
  notifySubscribers();
  return { ok: true, state: next, note: newNote, mode: 'local' };
}

export function removeLocalNote(currentState, noteId) {
  const baseState = cachedState || currentState;
  const next = {
    ...baseState,
    notes: baseState.notes.filter((n) => n.id !== noteId)
  };
  writeLocalState(next);
  cachedState = next;
  notifySubscribers();
  return next;
}

export {
  MAX_STAMPS_PER_BADGE,
  MAX_NOTE_LENGTH,
  MAX_AVATAR_DATA_URL_LENGTH,
  MAX_DOODLE_DATA_URL_LENGTH
};
