// ============================================================
//  LN · les icônes du module (M13, 04.12, format LN — cahier M3 DESIGN-PROJEKTE-LN-1204, règle 9).
//  Les MÊMES dessins que le design system (App.jsx, `Ic` / `I` : grille 24, trait 1,8, bouts ronds, couleur du texte),
//  repris ici parce que le module ne monte pas App.jsx. Une seule taille dans tout le module (1,1em : suit le texte),
//  alignées sur la ligne du texte. Décoratives : aria-hidden, le texte à côté dit la chose.
// ============================================================
const WEGE = {
  kalender: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></>,
  uhr: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  person: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  team: <><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  senden: <><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4 20-7z" /></>,
  dokument: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M9 13h6M9 17h6" /></>,
  eingang: <><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5 5h14l3 7v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6l3-7z" /></>,
  baustelle: <><path d="M21 8 12 3 3 8v8l9 5 9-5V8z" /><path d="M3 8l9 5 9-5M12 13v8" /></>,
  anhang: <path d="m21 11-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8L13.2 3.2a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6L15 6.6" />,
  stift: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />,
  schloss: <><rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
  schlossOffen: <><rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V7a5 5 0 0 1 9.9-1" /></>,   // M13 tour 2 : « wieder öffnen » — le cadenas OUVERT
  schluessel: <><circle cx="7.5" cy="15.5" r="4.5" /><path d="m10.7 12.3 9.8-9.8M17 6l3 3" /></>,
  archiv: <><rect x="2" y="3" width="20" height="5" rx="1" /><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4" /></>,
  loeschen: <path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />,
  frage: <><circle cx="12" cy="12" r="9" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" /></>,
  chat: <><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z" /><path d="M9 11h.01M13 11h.01M17 11h.01" /></>,
  kette: <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />,
  telefon: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
  tank: <path d="M12 3.2C15.4 7.3 18 10.6 18 13.4a6 6 0 0 1-12 0C6 10.6 8.6 7.3 12 3.2z" />,
  auge: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
};

/** Une icône du module ; `name` : une clé de WEGE. Inconnue : rien. */
export default function LnIkon({ name }) {
  const d = WEGE[name];
  if (!d) return null;
  return (
    <svg className="ln-ikon" width="1.1em" height="1.1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{d}</svg>);
}

// M13 (04.12, format LN tour 2 — relecture M3 14:12Z) : les textes « Quelle: 🦺 Sakra » viennent de la logique
// (lnTafelStand.quelleText, inchangé). À l'AFFICHAGE seulement, l'emoji de la source devient l'icône du module.
const QUELLE_IKON = { "🦺": "person", "👷": "team", "🗂": "archiv", "✍": "stift" };
/** Le texte d'une source, l'emoji remplacé par l'icône du module (rien d'autre ne change). */
export function mitQuelleIkon(text) {
  const s = String(text == null ? "" : text);
  const m = s.match(/^(.*?)(🦺|👷|🗂|✍)️?\s*(.*)$/u);
  if (!m) return s;
  return <>{m[1]}<LnIkon name={QUELLE_IKON[m[2]]} />{m[3]}</>;
}
