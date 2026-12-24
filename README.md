# De muizen van Ename — app

Een Node-server (Node 18 of nieuwer) die de website dient en maximaal zes gelijktijdige spelsessies bijhoudt. De kiosk toont de sessie van het gekozen diertje; elke gsm blijft gekoppeld aan het eigen gezin.

## Starten
    node server.js                 # http://localhost:3000
    PORT=8080 HW_KEY=geheim node server.js

Pagina's
- `/` of `/phone.html`: de gsm, waar een gezin een vrij diertje kiest
- `/kiosk.html`: het scherm in het muizenhol, volledig scherm (bijvoorbeeld `chromium --kiosk http://…/kiosk.html`)
- `/demo.html`: beide schermen naast elkaar zonder server, met tijdelijke navigatie
- `/phone.html?test=1`: testpaneel onderaan voor post 4 (afstand) en post 5 (beweging); testtabs bewaren hun sessie apart
- `/test.html?test=1`: ontwikkeloverzicht met actieve gezinnen, scanlinks, reservecodes en reset/verloopknoppen

## Hoe het spel loopt
1. Een gezin scant de QR-code op de kiosk en kiest op de gsm een vrij diertje. Maximaal zes diertjes kunnen tegelijk op pad.
2. Het gezin tikt op het gekozen diertje op de kiosk. Na het verhaal kiezen kiosk en gsm samen een voorwerp; de volgorde verschilt per gezin.
3. Post 1 tot 3 melden zelf "gelukt" via de server, post 4 en 5 meldt de gsm zelf (locatie en beweging).
4. Na de opdracht scant het gezin de NFC-link op het voorwerp met de gsm. De kiosk toont "gevonden" en de voortgang vult de eerste vrije plek.
5. Zijn alle vijf gevonden, dan volgt het einde.
Voorwerp n hoort bij post n.

## Instellen (`public/config.js`)
- `ANIMALS`: de zes diertjes.
- `ITEMS`: namen, scan-token, reservecode en optionele pinpositie (`pin: { x, y }` in procenten; `null` zolang onbekend).
- `KIOSK_IDLE_MS`: tijd zonder aanraking waarna de kiosk teruggaat naar de startpagina (15 seconden; `KIOSK_IDLE_INFO_MS` = 45 seconden bij uitleg en kaart).
- `SESSION_IDLE_MS`: tijd zonder activiteit waarna een gezinssessie verloopt (30 minuten).
- `CODES`: de code die na post 4 en 5 getoond wordt.
- `POST4`: coördinaten van het voorwerp (lat, lng). Zolang die leeg zijn werkt post 4 alleen in testmodus.
- `POST5`: eindpunt van het pad en hoe streng "stil" is (`noiseMax`). Zonder eindpunt is de opdracht gelukt na `secondsIfNoEnd` (60) seconden stil lopen.

## Hardware (voorbeelden in `hardware/`, nog niet op echte onderdelen getest)
- Een post meldt: `POST /api/post/<1-5>/solved?key=<HW_KEY>` (of `failed`). De melding geldt voor het geselecteerde gezin op de kiosk.
Zet `HW_KEY` op een geheim woord zodra de server online staat.

## Online zetten
Kies een host die Node draait en https geeft (bijvoorbeeld Render, Railway of Fly.io), met `node server.js` als startopdracht. https is nodig voor locatie en beweging op de gsm. De sessies staan in het geheugen: herstart de server en een lopend spel begint opnieuw.

## Tunnels
Een gratis Cloudflare-tunnel laat de live verbinding (SSE) niet door. De app haalt daarom ook elke 1,5 seconde de toestand op, dus het werkt ook via zo’n tunnel (met een kleine vertraging).

## Bekende beperkingen
- iPhone ondersteunt trillen niet; het scherm toont de balk wel.
- De diertjes en kaart zijn placeholders; pinposities en teksten moeten nog worden ingevuld.
- Alle teksten bij voorwerpen en opdrachten zijn placeholders; de namen en iconen van de voorwerpen zijn voorlopig.
