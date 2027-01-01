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

const { exists, allHtml } = require('./helpers');
const novels = require('../src/_data/novels.json');
const langs = { de: '', tr: 'tr/', en: 'en/' };
const slugs = {
  de: ['romane', 'lernbuecher', 'ueber-mich', 'fuer-verlage'],
  tr: ['romanlar', 'egitim-kitaplari', 'hakkimda', 'yayinevleri'],
  en: ['novels', 'learning-books', 'about', 'publishers'],
};

test('tüm sayfalar her dilde var', () => {
  for (const l of Object.keys(langs)) for (const s of slugs[l]) assert.ok(exists(`_site/${langs[l]}${s}/index.html`), `${l}/${s}`);
  assert.ok(exists('_site/impressum.html'));
  assert.ok(exists('_site/datenschutz.html'));
});

test('her roman her dilde detay sayfasına sahip', () => {
  for (const n of novels) for (const l of Object.keys(langs)) {
    assert.ok(exists(`_site/${langs[l]}${slugs[l][0]}/${n.slug}/index.html`), `${l}/${n.slug}`);
  }
});

test('detay sayfasında dil seçici aynı romanın karşılığına gider', () => {
  assert.match(read('_site/en/novels/die-letzte-stunde/index.html'), /href="\/tr\/romanlar\/die-letzte-stunde\/"/);
});

test('boş veya null link yok', () => {
  for (const f of allHtml('_site')) assert.doesNotMatch(read(f), /(href|src)="(|null|undefined)"/, f);
});

test('undefined veya [object Object] metni yok', () => {
  for (const f of allHtml('_site')) assert.doesNotMatch(read(f), />[^<]*(undefined|\[object Object\])[^<]*</, f);
});

test('satın alma linki olmayan dilde devre dışı buton', () => {
  const html = read('_site/tr/romanlar/das-wildherz-rudel/index.html');
  assert.match(html, /btn-disabled/);
  assert.match(html, /href="https:\/\/amzn\.eu\/d\/0eJ7m1HS"/);
});

test('18+ roman yaş notu taşır, diğerleri taşımaz', () => {
  assert.match(read('_site/romane/der-teufelsbund/index.html'), /class="age-note"/);
  assert.doesNotMatch(read('_site/romane/das-wildherz-rudel/index.html'), /class="age-note"/);
});

test('Für Verlage: haklar cümlesi ve YZ notu', () => {
  const de = read('_site/fuer-verlage/index.html');
  assert.match(de, /Die Verlagsrechte für alle Sprachen sind verhandelbar\./);
  assert.match(de, /Hinweis zur Verwendung künstlicher Intelligenz/);
  assert.match(read('_site/en/publishers/index.html'), /Publishing rights for all languages are open for negotiation\./);
  assert.match(read('_site/tr/yayinevleri/index.html'), /Tüm diller için yayın hakları görüşmeye açıktır\./);
});

test('YZ notu roman kartlarında yok', () => {
  assert.doesNotMatch(read('_site/romane/index.html'), /künstlicher Intelligenz/);
});

test('Über mich: NRW, IT geçmişi linksiz', () => {
  const html = read('_site/ueber-mich/index.html');
  assert.match(html, /NRW|Nordrhein-Westfalen/);
  assert.doesNotMatch(html, /alikiratli\.github\.io|github\.com/);
});

test('Impressum Wuppertal adresini içerir', () => {
  assert.match(read('_site/impressum.html'), /42289 Wuppertal/);
});

test('Lernbücher: 10 önizleme butonu ve AK Books başlığı', () => {
  const html = read('_site/lernbuecher/index.html');
  assert.equal((html.match(/class="peek"/g) || []).length, 10);
  assert.match(html, /class="ak-head/);
});

test('yayımlanan baskılar listesinde sonda virgül yok', () => {
  for (const f of ['_site/fuer-verlage/index.html', '_site/en/publishers/index.html', '_site/tr/yayinevleri/index.html']) {
    assert.doesNotMatch(read(f), /,\s*<\/li>/, f);
  }
});

test('Google Play linkleri sayfanın dilinde açılır (hl=sayfa dili)', () => {
  const ids = { de: 'oVIzEgAAQBAJ', en: 'GVMzEgAAQBAJ', tr: '51EzEgAAQBAJ' };
  const pages = { de: '_site/romane/die-letzte-stunde/index.html', en: '_site/en/novels/die-letzte-stunde/index.html', tr: '_site/tr/romanlar/die-letzte-stunde/index.html' };
  for (const [lang, f] of Object.entries(pages)) {
    const html = read(f);
    for (const id of Object.values(ids)) {
      assert.match(html, new RegExp(`href="https://play\\.google\\.com/store/books/details\\?id=${id}&(amp;)?hl=${lang}"`), `${lang} ${id}`);
    }
    assert.doesNotMatch(html, /btn-disabled/, f);
  }
});

test('yayınevleri sayfası Türkçe baskıyı Google Play ile listeler', () => {
  assert.match(read('_site/fuer-verlage/index.html'), /id=51EzEgAAQBAJ&(amp;)?hl=de"[^>]*>Türkisch/);
});

test('Teufelsbund 2. cilt (Die Lüge des Teufels) Amazon linki üç dilde ve yayınevleri sayfasında', () => {
  for (const f of ['_site/romane/der-teufelsbund/index.html', '_site/en/novels/der-teufelsbund/index.html', '_site/tr/romanlar/der-teufelsbund/index.html', '_site/fuer-verlage/index.html']) {
    assert.match(read(f), /href="https:\/\/amzn\.eu\/d\/076SJWUW"[^>]*>[^<]*Die Lüge des Teufels/, f);
  }
});

test('İngilizce baskı Amazon linkleri: Perchtennacht, Gold des Rheins, Unter dem Rauschen', () => {
  const links = { perchtennacht: '09pH8knp', 'gold-des-rheins': '05p2GCF6', 'unter-dem-rauschen': '02sncOLr' };
  for (const [slug, code] of Object.entries(links)) {
    for (const f of [`_site/romane/${slug}/index.html`, `_site/en/novels/${slug}/index.html`, `_site/tr/romanlar/${slug}/index.html`]) {
      assert.match(read(f), new RegExp(`href="https://amzn\\.eu/d/${code}"`), f);
    }
  }
});

test('English mit Ole 5 ve 6 Amazon linkleri Lernbücher sayfasında', () => {
  for (const f of ['_site/lernbuecher/index.html', '_site/en/learning-books/index.html', '_site/tr/egitim-kitaplari/index.html']) {
    const h = read(f);
    assert.match(h, /href="https:\/\/amzn\.eu\/d\/0ezgNViU"[^>]*><img src="\/assets\/img\/books\/english-5\.webp"/, f);
    assert.match(h, /href="https:\/\/amzn\.eu\/d\/02aJF2bF"[^>]*><img src="\/assets\/img\/books\/english-6\.webp"/, f);
  }
});

test('roman kartlarında "Mehr zum Buch" yok, yerine sayfa dilinde 15 sayfalık "Blick ins Buch" var', () => {
  const fs = require('node:fs');
  const pages = { de: '_site/romane/index.html', en: '_site/en/novels/index.html', tr: '_site/tr/romanlar/index.html' };
  const withPreview = ['galaxienkriege', 'die-letzte-stunde', 'das-wildherz-rudel', 'gold-des-rheins', 'der-teufelsbund', 'unter-dem-rauschen', 'perchtennacht'];
  for (const [lang, f] of Object.entries(pages)) {
    const h = read(f);
    assert.doesNotMatch(h, /Mehr zum Buch|More about the book|Kitap hakkında ›/, f);
    for (const slug of withPreview) {
      assert.match(h, new RegExp(`class="peek[^"]*"[^>]*data-book="${slug}-${lang}"[^>]*data-pages="15"`), `${lang} ${slug}`);
      for (let i = 1; i <= 15; i++) assert.ok(fs.existsSync(`_site/assets/img/preview/${slug}-${lang}/${i}.webp`), `${slug}-${lang}/${i}`);
    }
    assert.match(h, new RegExp(`data-book="klutert-schweigt-${lang === 'tr' ? 'de' : lang}"[^>]*data-pages="15"`), `${lang} klutert`);
    for (let i = 1; i <= 15; i++) assert.ok(fs.existsSync(`_site/assets/img/preview/klutert-schweigt-${lang === 'tr' ? 'de' : lang}/${i}.webp`));
  }
});

test('Lernbücher: AK Books ana başlık (h1), altında Lernen mit Ole, sonra Almanca dil kitapları', () => {
  const pages = { de: ['_site/lernbuecher/index.html', 'Lernen mit Ole', 'Deutsch lernen'], en: ['_site/en/learning-books/index.html', 'Learning with Ole', 'Learning German'], tr: ['_site/tr/egitim-kitaplari/index.html', 'Ole ile öğren', 'Almanca öğren'] };
  for (const [lang, [f, ole, sprach]] of Object.entries(pages)) {
    const h = read(f);
    assert.match(h, /<h1[^>]*>AK Books<\/h1>/, f);
    const iOle = h.indexOf(`<h2>${ole}</h2>`), iSprach = h.search(new RegExp(`<h2>${sprach}[^<]*</h2>`));
    assert.ok(h.indexOf('<h1') < iOle && iOle > 0 && iOle < iSprach, `${lang} sıralama ${iOle} ${iSprach}`);
    const sec = h.slice(iSprach);
    assert.match(sec, /<img src="\/assets\/img\/books\/deutsch-c1\.webp"/);
    assert.match(sec, /Deutsch C1 – Prüfungstraining/);
    assert.match(sec, /Satz für Satz/);
    assert.doesNotMatch(sec, /amzn|amazon\.de\/dp/, `${lang}: henüz link yok`);
  }
});

test('Lernbücher: tek AK Books başlığı; logo solda, "tüm kitaplarım" butonu başlığın yanında', () => {
  for (const f of ['_site/lernbuecher/index.html', '_site/en/learning-books/index.html', '_site/tr/egitim-kitaplari/index.html']) {
    const h = read(f);
    assert.doesNotMatch(h, /publisher-card/, f);
    assert.doesNotMatch(h, /<strong>AK Books<\/strong>/, f);
    const head = h.match(/<div class="ak-head[\s\S]*?<\/div>\s*<\/div>|<header class="ak-head[\s\S]*?<\/header>/);
    assert.ok(head, f);
    assert.match(head[0], /<img src="\/assets\/img\/books\/ak-books-logo\.webp"[\s\S]*<h1>AK Books<\/h1>[\s\S]*href="https:\/\/www\.amazon\.de\/stores\/author\/B0HNXRCQNM\/allbooks"/, f);
  }
});

test('Impressum/Datenschutz hreflang alternatifi yok; ana sayfada x-default var', () => {
  for (const f of ['_site/impressum.html', '_site/datenschutz.html']) assert.doesNotMatch(read(f), /hreflang=/, f);
  assert.match(read('_site/index.html'), /hreflang="x-default" href="https:\/\/alikiratli-books\.github\.io\/"/);
});

test('og:image her sayfada JPG ve dosya mevcut', () => {
  const fs = require('node:fs');
  for (const f of allHtml('_site')) {
    const m = read(f).match(/<meta property="og:image" content="https:\/\/alikiratli-books\.github\.io([^"]+)">/);
    assert.ok(m, f);
    assert.match(m[1], /\.jpg$/, f);
    assert.ok(fs.existsSync('_site' + m[1]), m[1]);
  }
});

test('Satz für Satz kapağı ve "yakında Amazon" rozeti, henüz link yok', () => {
  const badges = { de: 'Bald bei Amazon', en: 'Coming soon to Amazon', tr: "Yakında Amazon'da" };
  const pages = { de: '_site/lernbuecher/index.html', en: '_site/en/learning-books/index.html', tr: '_site/tr/egitim-kitaplari/index.html' };
  for (const [lang, f] of Object.entries(pages)) {
    const h = read(f);
    const start = h.lastIndexOf('<article', h.indexOf('satz-fuer-satz.webp'));
    const card = h.slice(start, h.indexOf('</article>', start)).replace(/&#39;/g, "'");
    assert.match(h, /<img src="\/assets\/img\/books\/satz-fuer-satz\.webp" alt="Satz für Satz – Cover"/, f);
    assert.ok(card.includes(badges[lang]), `${lang} rozet`);
    assert.match(card, /109/, `${lang} tablo sayısı`);
    assert.doesNotMatch(card, /lang-book-ph/, f);
  }
});
