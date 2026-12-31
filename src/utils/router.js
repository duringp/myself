/* =========================================================================
   5-PAGE MODULAR HASH ROUTER
   -------------------------------------------------------------------------
   Channels:
   - '#/' or '#/home'                -> { page: 'home', section: null }
   - '#/about' | '#/about/journey'   -> { page: 'about', section: null | 'journey' }
   - '#/projects' | '#/projects/notes' -> { page: 'projects', section: null | 'notes' }
   - '#/honors'                      -> { page: 'honors', section: null }
   - '#/playground' | '#/playground/lab' | '#/playground/guestbook'
                                     -> { page: 'playground', section: null | 'lab' | 'guestbook' }

   Backward-compatible aliases for legacy '#/portfolio/*' links are also supported.
   Works natively across Vite dev, Vite preview, GitHub Pages, Netlify & Vercel.
   ========================================================================= */

export const PAGE_ORDER = ['about', 'projects', 'honors', 'playground'];
export const VALID_PAGES = new Set(['home', ...PAGE_ORDER]);

export const PAGE_SECTIONS = {
  about: new Set(['about', 'journey', 'contact']),
  projects: new Set(['projects', 'notes', 'contact']),
  honors: new Set(['honors', 'contact']),
  playground: new Set(['bench', 'lab', 'guestbook', 'contact'])
};

const LEGACY_SECTION_TO_PAGE = {
  about: { page: 'about', section: null },
  journey: { page: 'about', section: 'journey' },
  projects: { page: 'projects', section: null },
  notes: { page: 'projects', section: 'notes' },
  honors: { page: 'honors', section: null },
  lab: { page: 'playground', section: 'lab' },
  guestbook: { page: 'playground', section: 'guestbook' },
  contact: { page: 'about', section: 'contact' }
};

export function parseRouteHash(rawHash = '') {
  const cleaned = String(rawHash || '').replace(/^#\/?/, '').trim().toLowerCase();
  if (!cleaned || cleaned === 'home') {
    return { page: 'home', section: null };
  }

  const parts = cleaned.split('/').filter(Boolean);
  const head = parts[0];
  const sub = parts[1] || null;

  // Direct 5-page channels
  if (PAGE_ORDER.includes(head)) {
    const validSubs = PAGE_SECTIONS[head];
    const section = sub && validSubs.has(sub) ? sub : null;
    return { page: head, section };
  }

  // Legacy '#/portfolio' and '#/portfolio/<section>' compatibility
  if (head === 'portfolio') {
    if (sub && LEGACY_SECTION_TO_PAGE[sub]) {
      return { ...LEGACY_SECTION_TO_PAGE[sub] };
    }
    return { page: 'about', section: null };
  }

  // Direct section shortcuts (e.g. '#/journey', '#/notes', '#/lab', '#/guestbook')
  if (LEGACY_SECTION_TO_PAGE[head]) {
    return { ...LEGACY_SECTION_TO_PAGE[head] };
  }

  return { page: 'home', section: null };
}

export function formatRouteHash(page, section = null) {
  if (!PAGE_ORDER.includes(page)) return '#/';
  const validSubs = PAGE_SECTIONS[page];
  if (section && section !== page && validSubs.has(section)) {
    return `#/${page}/${section}`;
  }
  return `#/${page}`;
}

export function getAdjacentPages(page) {
  const idx = PAGE_ORDER.indexOf(page);
  if (idx === -1) {
    return { prev: null, next: 'about' };
  }
  const prev = idx > 0 ? PAGE_ORDER[idx - 1] : 'home';
  const next = idx < PAGE_ORDER.length - 1 ? PAGE_ORDER[idx + 1] : 'home';
  return { prev, next };
}
