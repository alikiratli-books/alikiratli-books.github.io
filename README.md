# Ali Kıratlı – Autorenwebsite

Statische Website mit [Eleventy](https://www.11ty.dev/), drei Sprachen (DE `/`, TR `/tr/`, EN `/en/`).
Adresse: https://alikiratli-books.github.io

## Lokal ansehen

```
npm install
npm run serve     # http://localhost:8080
npm test          # baut die Seite und prüft sie
```

## Neuen Roman eintragen

Alles steht in `src/_data/novels.json`. Einen neuen Eintrag anlegen (ein bestehender dient als Vorlage):

- `slug`: Adresse des Buchs, z. B. `mein-roman` → `/romane/mein-roman/`
- `title`, `genre`, `audience`, `blurb`, `badge`, `langsLine`: jeweils `{ "de": …, "en": …, "tr": … }` – **alle drei Sprachen sind Pflicht**, sonst bricht der Build mit „Eksik çeviri: …“ ab.
- `status`: `live` (erschienen), `soon` oder `edit` (im Lektorat)
- `age18`: `true` für Bücher ab 18
- `covers`: Cover je Sprache, Datei in `src/assets/img/books/` (WebP, ca. 600 px breit). Fehlt eine Sprache, wird das deutsche Cover gezeigt.
- `volumes`, `posters`: optional, je Sprache
- `buy`: Kauflinks je Ausgabe, z. B. `{ "de": "https://amzn.eu/…", "tr": null }`. `null` zeigt einen grauen „bald“-Button mit dem Text aus `soonLabel`.

## Lernbücher

`src/_data/learning.json`: Reihen (`series`) mit Klassenstufen (`grades`). `url: null` = „BALD“.
`preview` = Ordnername unter `src/assets/img/preview/` (6 Seiten `1.webp … 6.webp`) für „Blick ins Buch“.

## Texte der Seiten

`src/_data/i18n.json` (Menü, Über mich, Für Verlage, Startseite).

## Veröffentlichen

Push auf `main` → GitHub Actions baut, testet und veröffentlicht. Die Tests verhindern, dass der Wohnort,
die Telefonnummer oder das Geburtsdatum auf einer Seite erscheinen.

## Eigene Domain (später)

Datei `src/CNAME` mit der Domain anlegen und in `eleventy.config.js` als Passthrough kopieren, DNS-Einträge setzen,
in den Repository-Einstellungen unter Pages die Domain eintragen und HTTPS aktivieren.
