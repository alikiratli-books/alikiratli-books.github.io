const { t, localePath, validateLocalized, validateRequired, NOVEL_REQUIRED } = require('./lib/i18n');
const site = require('./src/_data/site.json');
const i18n = require('./src/_data/i18n.json');

module.exports = function (eleventyConfig) {
  eleventyConfig.on('eleventy.before', () => {
    const fresh = (f) => { delete require.cache[require.resolve(f)]; return require(f); };
    const errs = ['i18n', 'novels', 'learning'].flatMap((name) =>
      validateLocalized(fresh(`./src/_data/${name}.json`), site.langs, name));
    const missing = validateRequired(fresh('./src/_data/novels.json'), NOVEL_REQUIRED, 'novels');
    if (missing.length) throw new Error('Eksik alan: ' + missing.join(', '));
    if (errs.length) throw new Error('Eksik çeviri: ' + errs.join(', '));
  });

  eleventyConfig.addPassthroughCopy({ 'src/assets': 'assets' });

  eleventyConfig.addFilter('t', (value, lang) => t(value, lang));
  eleventyConfig.addFilter('localePath', (lang, key) => localePath(lang, key, i18n.slugs, site.defaultLang));
  // [[edition, url], ...] for editions that have a buy link
  eleventyConfig.addFilter('availableEditions', (buy) => Object.entries(buy || {}).filter(([, url]) => url));
  eleventyConfig.addGlobalData('year', () => new Date().getFullYear());

  return {
    dir: { input: 'src', includes: '_includes', data: '_data', output: '_site' },
    templateFormats: ['njk'],
    htmlTemplateEngine: 'njk',
  };
};
