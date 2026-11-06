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
  suche: <><circle cx="10.75" cy="10.75" r="5.75" /><path d="m15 15 4.5 4.5" /></>,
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
