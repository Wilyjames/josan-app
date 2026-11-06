// ============================================================
//  06.11.2026 · Fenêtre DESIGN — « Profil wählen » : l'icône au trait d'un
//  rôle (l'émoji DROLE_IC en repli) et le titre au dernier mot doré.
//  Tracés et feuille : profilWahlStil.js.
// ============================================================
import { PW_STRICH, PW_ZUEGE } from "./profilWahlStil.js";

export function PwIcon({ rolle, ersatz = "👤" }) {
  const z = PW_ZUEGE[rolle];
  if (!z) return ersatz;
  return (<svg className="pw-zug" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" {...PW_STRICH}>
    {z.map(([tag, a], i) => { const T = tag; return <T key={i} {...a} />; })}
  </svg>);
}

// Le dernier mot de la phrase traduite, en or, quelle que soit la langue :
// la phrase reste UNE clé tt(), aucun mot nouveau. Un mot seul reste entier.
export function PwTitel({ satz }) {
  const s = String(satz || "").trim();
  const i = s.lastIndexOf(" ");
  if (i < 0) return <span className="pw-h1-gold">{s}</span>;
  return <>{s.slice(0, i + 1)}<span className="pw-h1-gold">{s.slice(i + 1)}</span></>;
}
