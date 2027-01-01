// Shared i18n helpers for Eleventy templates and data validation.

function t(value, lang) {
  if (value == null) throw new Error(`missing value for ${lang}`);
  if (typeof value === 'string') return value;
  const v = value[lang];
  if (v == null || v === '') throw new Error(`missing ${lang}`);
  return v;
}

// localePath("en", "novels", slugs) -> "/en/novels/"; localePath("de", undefined, slugs) -> "/"
function localePath(lang, key, slugs, defaultLang = 'de') {
  const prefix = lang === defaultLang ? '/' : `/${lang}/`;
  if (!key || key === 'home') return prefix;
  const slug = slugs && slugs[key] && slugs[key][lang];
  if (!slug) throw new Error(`no slug for ${key}/${lang}`);
  return `${prefix}${slug}/`;
}

// Fields whose per-language entries may be absent (no cover/poster/buy link in that language).
const OPTIONAL_PER_LANG = new Set(['covers', 'posters', 'buy', 'play', 'volumes', 'previews']);

// Returns paths of missing translations, e.g. ["novels[2].blurb.tr"].
function validateLocalized(data, langs, path = '') {
  const errs = [];
  const walk = (node, p, key) => {
    if (Array.isArray(node)) return node.forEach((v, i) => walk(v, `${p}[${i}]`));
    if (node === null || typeof node !== 'object') return;
    const keys = Object.keys(node);
    const localized = keys.some((k) => langs.includes(k));
    if (localized) {
      const optional = OPTIONAL_PER_LANG.has(key);
      for (const l of langs) {
        const v = node[l];
        if (v == null || v === '') {
          if (!optional) errs.push(`${p}.${l}`);
        } else if (typeof v === 'object') walk(v, `${p}.${l}`);
      }
      return;
    }
    for (const k of keys) walk(node[k], p ? `${p}.${k}` : k, k);
  };
  walk(data, path);
  return errs;
}

// Fields every novel must have; a missing key is reported as "novels[2].blurb (slug)".
const NOVEL_REQUIRED = ['slug', 'title', 'genre', 'audience', 'blurb', 'status', 'badge', 'covers', 'langsLine'];

// Returns paths of required fields that are absent or empty in a list of records.
function validateRequired(items, fields, path = '') {
  const errs = [];
  items.forEach((item, i) => {
    for (const f of fields) {
      const v = item[f];
      if (v == null || v === '' || (typeof v === 'object' && !Object.keys(v).length)) {
        errs.push(`${path}[${i}].${f}${item.slug ? ` (${item.slug})` : ''}`);
      }
    }
  });
  return errs;
}

module.exports = { t, localePath, validateLocalized, validateRequired, NOVEL_REQUIRED };
