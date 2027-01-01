const { t, localePath } = require('./lib/i18n');
const site = require('./src/_data/site.json');
const i18n = require('./src/_data/i18n.json');

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ 'src/assets': 'assets' });

  eleventyConfig.addFilter('t', (value, lang) => t(value, lang));
  eleventyConfig.addFilter('localePath', (lang, key) => localePath(lang, key, i18n.slugs, site.defaultLang));
  eleventyConfig.addGlobalData('year', () => new Date().getFullYear());

  return {
    dir: { input: 'src', includes: '_includes', data: '_data', output: '_site' },
    templateFormats: ['njk'],
    htmlTemplateEngine: 'njk',
  };
};
