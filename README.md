# Portalen – Härsjösand

Ett webbspel om portalen på scoutgården Härsjösand. Öppna portalen när **sugbilen** kommer, annars svämmar trekammarbrunnen över. Håll den stängd när **sopbilen** kommer, annars kör den in och gör hjulspår på gräsmattan.

Samtidigt ska flaggan hissas, dasset tömmas, gräset klippas, veden huggas och bastun eldas till kvällsdoppet. Du har tre liv.

**Spela:** https://martin-green.github.io/portalen2/

Originalet gjordes av Martin Green 1997. Den här versionen är en helt ny 3D-version med Three.js (WebGL).

## Köra lokalt

Kräver [Node.js](https://nodejs.org/) 18 eller senare.

```sh
npm start
```

Öppna sedan http://localhost:21046 (Härsjösands telefonnummer). Annan port: `PORT=1234 npm start` (PowerShell: `$env:PORT=1234; npm start`).

Spelet behöver ingen installation och inget byggsteg. Det går inte att öppna `index.html` direkt från disk (`file://`), eftersom webbläsare blockerar ES-moduler där. Vilken statisk webbserver som helst fungerar, `server.mjs` är bara en enkel variant utan beroenden.

## Så spelar du

### Sysslor
- **Portalen** – öppna för sugbilen, stäng för sopbilen. Sugbilen vill ut igen när den pumpat klart.
- **Trekammarbrunnen** – fylls på hela dagen. Sugbilen kommer själv när brunnen är över 75 %, men du kan ringa den tidigare.
- **Utedasset** – en funktionär bär tunnan till brunnen.
- **Flaggan** – hissas kl 08:00 och halas senast 21:00.
- **Vedboden** – någon måste hugga ved.
- **Bastun** – kör ved med skottkärra och elda så att bastun är minst 65° till kvällsdoppet kl 21. Annars blir scouterna blåa.
- **Gräsmattan** – den röda åkgräsklipparen startar bara ibland. I för långt gräs fastnar skottkärran, och då blir det ingen ved till bastun.

En speldag tar cirka 5 minuter. Det blir mer trafik för varje dag.

### Kontroller
| Mus / pekskärm | Tangentbord |
|---|---|
| Klicka på portalen, flaggstången, brunnen, huggkubben eller klipparen | **Mellanslag** eller **↑/↓** – portalen |
| Klicka på ett hus för information (pausar spelet) | **1–6** – flagga, dass, ved, bastu, klipp, ring sugbil |
| Dra – flytta kartan | **WASD** – flytta, **Q/E** – rotera, **R/F** – luta |
| Högerdrag – rotera och luta | **+/−** eller hjulet – zooma |
| Hjul eller nyp – zooma | **C** – visa portalen, **P**/**Esc** – paus, **M** – ljud, **H** – hjälp |

Topplistan sparas lokalt i webbläsaren.

## Teknik

- Ren JavaScript med ES-moduler och en import map. Inget ramverk och inget byggsteg.
- [Three.js](https://threejs.org/) r187 ligger incheckad i `vendor/three/` (MIT-licens, se `vendor/three/LICENSE`).
- All grafik ritas i kod och alla ljud syntetiseras med WebAudio. Spelet använder inga bild- eller ljudfiler.
- Kartan bygger på en satellitbild av Härsjösand (10 px = 1 m).

| Fil | Innehåll |
|---|---|
| `index.html`, `css/style.css` | Sida, HUD och menyer |
| `js/main.js` | Start och spelloop |
| `js/game.js` | Spelregler, schema och händelser |
| `js/world.js` | Karta, hus, vägar, träd och vägsökning (A*) |
| `js/ground.js` | Marktexturer, gräs och hjulspår |
| `js/mesh.js`, `js/gfx.js` | Geometri, ljus, kamera och Three.js-scenen |
| `js/objects.js` | Byggnader, portalen, flaggan, bastun med mera |
| `js/actors.js` | Funktionärer, scouter, fordon och gräsklipparen |
| `js/audio.js` | Syntljud |
| `js/ui.js` | Kort, knappar, inmatning och topplista |
| `server.mjs` | Lokal webbserver för utveckling |
| `PLAN.md` | Plan, kartdata och öppna frågor |

### Uppdatera three.js

```sh
npm install three@latest
npm run vendor
```

## Publicering

Spelet publiceras med GitHub Pages direkt från grenen `master` (root). Varje push till `master` publicerar om spelet.
