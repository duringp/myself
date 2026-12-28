/* =========================================================================
   AUTOMATIC DROP-IN MEDIA REGISTRY (Zero 404s + Extension-Agnostic Lookup)
   -------------------------------------------------------------------------
   Drop any .jpg/.jpeg/.png/.webp/.avif photo into `src/assets/media/<folder>/`
   and Vite immediately resolves and displays it without touching code.
   ========================================================================= */

const rawModules =
  typeof import.meta !== 'undefined' && typeof import.meta.glob === 'function'
    ? import.meta.glob('../assets/media/**/*.{png,jpg,jpeg,webp,avif,gif,PNG,JPG,JPEG,WEBP}', {
        eager: true,
        import: 'default'
      })
    : {};

const byStem = new Map();
const byFolder = new Map();

for (const [fullPath, assetUrl] of Object.entries(rawModules)) {
  const match = fullPath.match(/assets\/media\/([^/]+)\/(.+)\.[^.]+$/);
  if (!match) continue;
  const folder = match[1].toLowerCase();
  const stem = match[2].toLowerCase();
  const key = `${folder}/${stem}`;
  byStem.set(key, assetUrl);
  if (!byFolder.has(folder)) byFolder.set(folder, []);
  byFolder.get(folder).push({ key, url: assetUrl });
}

/**
 * Resolves a logical slot key like 'avatar/portrait', 'certs/cert-01',
 * 'journey/comp-01', or 'projects/sys-01' to its bundled URL if present,
 * or null when not yet supplied.
 */
export function resolveMediaSlot(slotKey, { fallbackFirstInFolder = false } = {}) {
  if (!slotKey) return null;
  const normalized = String(slotKey).toLowerCase().replace(/\.[^.]+$/, '');
  if (byStem.has(normalized)) {
    return byStem.get(normalized);
  }
  if (fallbackFirstInFolder) {
    const folder = normalized.split('/')[0];
    const list = byFolder.get(folder);
    if (list && list.length > 0) {
      return list[0].url;
    }
  }
  return null;
}

export function listLoadedMediaSlots() {
  return Array.from(byStem.keys()).sort();
}
