const test = require('node:test');
const assert = require('node:assert/strict');
const { validateLocalized } = require('../lib/i18n');

const L = ['de', 'en', 'tr'];

test('eksik çeviri yolu raporlanır', () => {
  const errs = validateLocalized([{ blurb: { de: 'x', en: 'y' } }], L, 'novels');
  assert.deepEqual(errs, ['novels[0].blurb.tr']);
});

test('boş string eksik sayılır', () => {
  assert.deepEqual(validateLocalized({ a: { de: '', en: 'y', tr: 'z' } }, L), ['a.de']);
});

test('dile göre isteğe bağlı alanlar muaf', () => {
  assert.deepEqual(validateLocalized({ buy: { de: null, en: { url: 'u', label: { de: 'a', en: 'b', tr: 'c' } } }, covers: { de: 'x' } }, L), []);
});

test('gerçek veri eksiksiz', () => {
  assert.deepEqual(validateLocalized(require('../src/_data/novels.json'), L, 'novels'), []);
  assert.deepEqual(validateLocalized(require('../src/_data/learning.json'), L, 'learning'), []);
  assert.deepEqual(validateLocalized(require('../src/_data/i18n.json'), L, 'i18n'), []);
});

test('8 roman, beklenen slug sırası', () => {
  assert.deepEqual(require('../src/_data/novels.json').map((n) => n.slug), [
    'klutert-schweigt', 'galaxienkriege', 'die-letzte-stunde', 'das-wildherz-rudel',
    'gold-des-rheins', 'der-teufelsbund', 'unter-dem-rauschen', 'perchtennacht',
  ]);
});

test('her romanın gerekli alanları var', () => {
  for (const n of require('../src/_data/novels.json')) {
    for (const k of ['title', 'genre', 'audience', 'blurb', 'badge', 'langsLine']) assert.ok(n[k], `${n.slug}.${k}`);
    assert.ok(['live', 'soon', 'edit'].includes(n.status), `${n.slug}.status`);
    assert.equal(typeof n.age18, 'boolean', `${n.slug}.age18`);
    assert.ok(n.covers && n.covers.de, `${n.slug}.covers.de`);
  }
});

test('tamamen eksik zorunlu alan yoluyla raporlanır', () => {
  const { validateRequired, NOVEL_REQUIRED } = require('../lib/i18n');
  const novels = [{ slug: 'a', title: 'x' }, { slug: 'b', title: 'y', blurb: '' }];
  assert.deepEqual(validateRequired(novels, ['title', 'blurb'], 'novels'), ['novels[0].blurb (a)', 'novels[1].blurb (b)']);
  assert.deepEqual(validateRequired(require('../src/_data/novels.json'), NOVEL_REQUIRED, 'novels'), []);
});
