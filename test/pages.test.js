const test = require('node:test');
const assert = require('node:assert/strict');
const { read } = require('./helpers');

test('her dilde ana sayfa var ve lang/hreflang doğru', () => {
  for (const [lang, file] of [['de', '_site/index.html'], ['tr', '_site/tr/index.html'], ['en', '_site/en/index.html']]) {
    const html = read(file);
    assert.match(html, new RegExp(`<html lang="${lang}"`));
    for (const l of ['de', 'tr', 'en']) assert.match(html, new RegExp(`hreflang="${l}"`));
  }
});

test('dil seçici aynı sayfanın karşılığına gider', () => {
  assert.match(read('_site/en/index.html'), /href="\/tr\/"/);
});
