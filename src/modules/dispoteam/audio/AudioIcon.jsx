// 06.11.2026 · Sprachnachrichten — Ikonen im Strich von DtIcon (24er-Raster, currentColor).
const PFADE = {
  mikro: <><rect x="9" y="3.5" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" /><path d="M12 18v2.5" /></>,
  play: <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />,
  pause: <><path d="M9 5.5v13" /><path d="M15 5.5v13" /></>,
  stopp: <rect x="6.5" y="6.5" width="11" height="11" rx="2" />,
  muell: <><path d="M5 7h14" /><path d="M9.5 7V5h5v2" /><path d="M7 7l1 12.5h8L17 7" /></>,
  senden: <><path d="M4.5 12 20 4.5 15.5 20l-3.25-6.75L4.5 12Z" /><path d="m12.25 13.25 3.5-3.5" /></>,
  warn: <><path d="M12 4 21 19.5H3L12 4Z" /><path d="M12 10v4.5" /><path d="M12 17v.01" /></>,
};
export default function AudioIcon({ name, groesse = 18 }) {
  return (
    <svg className="dta-ic" width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {PFADE[name] || null}
    </svg>
  );
}
