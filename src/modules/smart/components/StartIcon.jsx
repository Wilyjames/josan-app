// ============================================================
//  03.11.2026 — DIE ZEICHEN DER STARTSEITE (design/lage-real).
//  Ein Satz Strich-Icons (24er Raster, 1,75 Strich, runde Enden) statt der
//  bunten Emojis, die der Inhaber « grossier » nannte. Farbe = currentColor :
//  das Icon trägt die Farbe seines Textes, hell wie dunkel.
// ============================================================
const PFADE = {
  kalender: "M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  uhr: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
  leute: "M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 19v-1a4 4 0 0 0-3-3.85M15.5 4.2a3.5 3.5 0 0 1 0 6.6",
  ort: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  haken: "M20 6 9 17l-5-5",
  kreishaken: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 12.5l2.5 2.5 4.5-5",
  dokument: "M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7l-4-4zM14 3v4h4M9 13h6M9 17h4",
  nachricht: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",
  pfeil: "M5 12h14M13 6l6 6-6 6",
  rechts: "M9 6l6 6-6 6",
  helm: "M4 15a8 8 0 0 1 16 0M2 15h20v2a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-2zM10 7V5h4v2",
  blitz: "M13 3 5 13h6l-1 8 8-10h-6l1-8z",
  liste: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  sonne: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1.5v2M12 20.5v2M3.5 12h-2M22.5 12h-2M5.3 5.3 4 4M20 20l-1.3-1.3M5.3 18.7 4 20M20 4l-1.3 1.3",
  ziel: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01",
  mond: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
};

export default function StartIcon({ name, className = "", groesse = 20 }) {
  const d = PFADE[name] || PFADE.rechts;
  return (
    <svg className={"sx-ic" + (className ? " " + className : "")} viewBox="0 0 24 24" width={groesse} height={groesse}
      fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}
