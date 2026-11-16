// 03.11.2026 · Dispo-Team — die Linien-Ikonen (ein Strich, currentColor,
// 24er-Raster). Keine Emojis im Fenster : überall dieselbe Linie.
const PFADE = {
  team: <><circle cx="9" cy="8" r="3.25" /><path d="M3.5 19.25c.6-3.1 2.8-5 5.5-5s4.9 1.9 5.5 5" /><circle cx="17" cy="9.5" r="2.5" /><path d="M16 14.4c2.3.1 4 1.7 4.5 4.6" /></>,
  klammer: <path d="M20.5 11.6 12.4 19.7a5.25 5.25 0 0 1-7.4-7.4l8.5-8.5a3.5 3.5 0 0 1 4.95 4.95l-8.5 8.5a1.75 1.75 0 0 1-2.47-2.47l7.8-7.8" />,
  senden: <><path d="M4.5 12 20 4.5 15.5 20l-3.25-6.75L4.5 12Z" /><path d="m12.25 13.25 3.5-3.5" /></>,
  empfehlung: <path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1-5.1-1.9 5.1-1.9L12 3.5Z" />,
  nachricht: <path d="M4.5 6.75A2.25 2.25 0 0 1 6.75 4.5h10.5a2.25 2.25 0 0 1 2.25 2.25v7.5a2.25 2.25 0 0 1-2.25 2.25H10l-4 3.25v-3.25h0a1.5 1.5 0 0 1-1.5-1.5v-8.25Z" />,
  pfeil: <><path d="M8 16 16 8" /><path d="M9.5 8H16v6.5" /></>,
  plus: <><path d="M12 6v12" /><path d="M6 12h12" /></>,
  haken: <path d="m5.5 12.5 4 4 9-9" />,
  zurueck: <path d="M14.5 6 8.5 12l6 6" />,
  weiter: <path d="m9.5 6 6 6-6 6" />,
  schloss: <><rect x="5.5" y="10.5" width="13" height="9" rx="2.25" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></>,
  // 06.11.2026 · die sechs Arten und die Verweise
  frage: <><path d="M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z" /><path d="M9.6 9.4a2.5 2.5 0 0 1 4.85.85c0 1.65-2.45 2.1-2.45 3.5" /><path d="M12 16.75v.01" /></>,
  aufgabe: <><rect x="4.5" y="4.5" width="15" height="15" rx="3" /><path d="m8.5 12.25 2.5 2.5 4.75-5" /></>,
  verweis: <><path d="M10 14a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1" /><path d="M14 10a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1" /></>,
  uhr: <><circle cx="12" cy="12" r="8.25" /><path d="M12 7.5V12l3 2" /></>,
  glocke: <><path d="M6.75 15.75V11a5.25 5.25 0 0 1 10.5 0v4.75l1.5 1.5H5.25z" /><path d="M10 19.5a2 2 0 0 0 4 0" /></>,   // 07.11 · Team : bandeau des notifications
  "v-baustelle": <><path d="M4 19.5h16" /><path d="m6 19.5 4.5-13h3l4.5 13" /><path d="M8 14h8" /></>,
  "v-schicht": <><rect x="4.5" y="5.5" width="15" height="14" rx="2" /><path d="M4.5 9.5h15" /><path d="M8.5 3.5v4M15.5 3.5v4" /></>,
  "v-mitarbeiter": <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 19.5c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></>,
  "v-fahrzeug": <><path d="M4 15.5V12l2-4.5h12l2 4.5v3.5H4Z" /><circle cx="7.5" cy="16.5" r="1.75" /><circle cx="16.5" cy="16.5" r="1.75" /></>,
  "v-dokument": <><path d="M7 3.5h6.5L18 8v11.25a1.25 1.25 0 0 1-1.25 1.25H7.25A1.25 1.25 0 0 1 6 19.25V4.75" /><path d="M9 13h6M9 16.5h4" /></>,
  suche: <><circle cx="10.75" cy="10.75" r="5.75" /><path d="m15 15 4.5 4.5" /></>,
  // 06.11.2026 · Teil 4 : Haken, Smiley, Antworten, Mikro, Warnung
  haken2: <><path d="m2.5 12.5 4 4 9-9" /><path d="m11 16.5 9-9" /></>,
  smiley: <><circle cx="12" cy="12" r="8.25" /><path d="M8.75 14.25a4 4 0 0 0 6.5 0" /><path d="M9.25 9.75v.01M14.75 9.75v.01" /></>,
  antworten: <><path d="M9.5 7 4.5 12l5 5" /><path d="M4.5 12h9a6 6 0 0 1 6 6v.5" /></>,
  mikro: <><rect x="9" y="3.5" width="6" height="11" rx="3" /><path d="M5.75 11.5a6.25 6.25 0 0 0 12.5 0" /><path d="M12 17.75v2.75" /></>,
  warn: <><circle cx="12" cy="12" r="8.25" /><path d="M12 7.75v5" /><path d="M12 16.25v.01" /></>,
  runter: <><path d="M12 5v14" /><path d="m6 13 6 6 6-6" /></>,
  datei: <><path d="M7 3.5h6.5L18 8v11.25a1.25 1.25 0 0 1-1.25 1.25H7.25A1.25 1.25 0 0 1 6 19.25V4.75" /><path d="M13.5 3.5V8H18" /></>,
};

export default function DtIcon({ name, groesse = 18, className = "" }) {
  return (
    <svg className={"dt-ic " + className} width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {PFADE[name] || null}
    </svg>
  );
}
