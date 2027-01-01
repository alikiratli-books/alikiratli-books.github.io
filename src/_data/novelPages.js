const site = require('./site.json');
const i18n = require('./i18n.json');
const novels = require('./novels.json');
const { localePath } = require('../../lib/i18n');

// One entry per language × novel, for the detail pages: [{ lang, novel, permalink }]
module.exports = site.langs.flatMap((lang) =>
  novels.map((novel) => ({ lang, novel, permalink: `${localePath(lang, 'novels', i18n.slugs, site.defaultLang)}${novel.slug}/` }))
);
