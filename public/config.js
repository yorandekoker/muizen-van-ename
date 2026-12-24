/* Instellingen */
const CONFIG = {
  ANIMALS: [
    { id: 'egel', name: 'Egel' },
    { id: 'uil', name: 'Uil' },
    { id: 'vos', name: 'Vos' },
    { id: 'kikker', name: 'Kikker' },
    { id: 'eekhoorn', name: 'Eekhoorn' },
    { id: 'konijn', name: 'Konijn' }
  ],
  ITEMS: [
    { id: 'lampje', name: 'Lampje', token: '9V3HG4BW', reserveCode: 'Q5X4', pin: null },
    { id: 'boek', name: 'Receptboekje', token: '7E5PV56E', reserveCode: 'BN3V', pin: null },
    { id: 'doos', name: 'Muziekdoosje', token: '6MA4XFN5', reserveCode: '4FGK', pin: null },
    { id: 'kompas', name: 'Kompas', token: 'CP5KAHNU', reserveCode: 'EG2N', pin: null },
    { id: 'sleutel', name: 'Sleutel', token: 'ELA45YVY', reserveCode: 'KFVG', pin: null }
  ],
  ORDER_START: [1, 2, 3, 4, 5],
  KIOSK_IDLE_MS: 15000,
  KIOSK_IDLE_INFO_MS: 45000,   /* langer op het scherm met uitleg en kaart */
  SESSION_IDLE_MS: 30 * 60 * 1000,

  /* Codes die na post 4 en 5 verschijnen, per voorwerp. */
  CODES: { 4: ['4', '1', '7'], 5: ['8', '2', '6'] },

  /* Post 4: locatie van het voorwerp (graden). */
POST4: { lat: 50.8598296, lng: 3.6361799, foundM: 4, rangeM: 40, maxAcc: 12, maxAccFind: 25 },

  /* Post 5: eindpunt van het pad. */
POST5: { endLat: null, endLng: null, endM: 6, noiseMax: 1.5, micMax: 0.012, secondsIfNoEnd: 60 }
};

if (typeof module !== 'undefined' && module.exports) module.exports = CONFIG;
if (typeof window !== 'undefined') window.CONFIG = CONFIG;
