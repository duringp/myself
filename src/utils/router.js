/* =========================================================================
   LIGHTWEIGHT HASH ROUTER (Two-Page Split: Home Penguin Stage <-> Portfolio)
   - '#/' or ''              -> { page: 'home', section: null }
   - '#/portfolio'           -> { page: 'portfolio', section: null }
   - '#/portfolio/<section>' -> { page: 'portfolio', section: '<section>' }
   Works natively across Vite dev, Vite preview, GitHub Pages, Netlify & Vercel.
   ========================================================================= */

export const VALID_SECTIONS = new Set([
  'about',
  'journey',
  'projects',
  'honors',
  'notes',
  'contact'
]);

export function parseRouteHash(rawHash = '') {
  const cleaned = String(rawHash || '').replace(/^#\/?/, '').trim().toLowerCase();
  if (!cleaned || cleaned === 'home') {
    return { page: 'home', section: null };
  }
  const parts = cleaned.split('/').filter(Boolean);
  if (parts[0] === 'portfolio') {
    const sec = parts[1] && VALID_SECTIONS.has(parts[1]) ? parts[1] : null;
    return { page: 'portfolio', section: sec };
  }
  if (VALID_SECTIONS.has(parts[0])) {
    return { page: 'portfolio', section: parts[0] };
  }
  return { page: 'home', section: null };
}

export function formatRouteHash(page, section = null) {
  if (page !== 'portfolio') return '#/';
  if (section && VALID_SECTIONS.has(section)) {
    return `#/portfolio/${section}`;
  }
  return '#/portfolio';
}
