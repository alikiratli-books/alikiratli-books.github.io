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

module.exports = { t, localePath };
