const site = require('./site.json');
const i18n = require('./i18n.json');
const { localePath } = require('../../lib/i18n');

const keys = ['home', 'novels', 'learning', 'about', 'publishers'];

// pages.home, pages.novels, ... -> [{ lang, key, permalink }] (one entry per language)
module.exports = Object.fromEntries(
  keys.map((key) => [key, site.langs.map((lang) => ({ lang, key, permalink: localePath(lang, key, i18n.slugs, site.defaultLang) }))])
);
