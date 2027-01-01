const test = require('node:test');
const assert = require('node:assert/strict');
const { read, allHtml } = require('./helpers');

const forbidden = [/Ennepetal/i, /13\.0?2\.1981/, /\b1981\b/, /\+?49\s?176/, /17641871634/];
const itTerms = [/ShopInvTel/, /KFZ-Kalkulator/, /SystemWächter/, /CertPilot/, /SchiriFit/, /PrüfPilot/, /Denkwerk/, /Prüfungsbücher/];

test('yasak kişisel bilgi yok', () => {
  for (const f of allHtml('_site')) for (const re of forbidden) assert.doesNotMatch(read(f), re, `${f}: ${re}`);
});

test('ev/yasal adres yalnız Impressum sayfasında', () => {
  for (const f of allHtml('_site')) {
    if (f.endsWith('impressum.html')) continue;
    assert.doesNotMatch(read(f), /Heckinghauser/, f);
  }
});

test('IT projeleri yazar sitesinde yok', () => {
  for (const f of allHtml('_site')) for (const re of itTerms) assert.doesNotMatch(read(f), re, `${f}: ${re}`);
});

test('IT kitap kapakları yazar sitesinin dosyalarında yok', () => {
  const fs = require('node:fs');
  const files = fs.readdirSync(require('node:path').join(__dirname, '..', '_site', 'assets', 'img', 'books'));
  assert.deepEqual(files.filter((f) => /^(pp-|denkwerk)/.test(f)), []);
});
