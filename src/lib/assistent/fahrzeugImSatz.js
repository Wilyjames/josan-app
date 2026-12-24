// ============================================================
//  JOSAN · QUEL VÉHICULE EST DIT (A4, 24.12.2026). PUR.
//  Hier les gestes ne lisaient que le Kennzeichen entier ; au bureau on dit « den Kleinwagen 8 », « den 103er ».
//  Le Kennzeichen d'abord, puis le nom entier, puis le numéro. Deux véhicules possibles : les deux sont rendus, on demande, on ne choisit pas.
// ============================================================
const txt = (v) => String(v == null ? "" : v).trim();
const eng = (v) => txt(v).toLowerCase().replace(/[^a-z0-9äöüß]+/g, "");
const weit = (v) => ` ${txt(v).toLowerCase().replace(/[^a-z0-9äöüß]+/g, " ").trim()} `;
const ohneKlammer = (v) => txt(v).replace(/\s*\([^)]*\)/g, "");
/** « Kleinwagen 8 (Übung) » se dit « Kleinwagen 8 » ; sans nom : la marque et le modèle. */
export const fahrzeugRufname = (f) => ohneKlammer(f && f.name) || [f && f.marke, f && f.modell].map(txt).filter(Boolean).join(" ");
export const fahrzeugWort = (f) => [txt(f && f.kennzeichen), fahrzeugRufname(f)].filter(Boolean).join(", ") || "Fahrzeug ohne Kennzeichen";

/** Les véhicules que dit la phrase : `[]`, un seul, ou plusieurs du même nom. */
export function fahrzeugeImSatz(satz, fahrzeuge) {
  const l = (Array.isArray(fahrzeuge) ? fahrzeuge : []).filter((f) => f && !f.deletedAt), e = eng(satz), w = weit(satz);
  const kenn = l.filter((f) => eng(f.kennzeichen).length >= 4 && e.includes(eng(f.kennzeichen))); if (kenn.length) return kenn;
  const namen = (f) => [fahrzeugRufname(f), [f.marke, f.modell].map(txt).filter(Boolean).join(" "), txt(f.modell)].map(weit).filter((n) => n.trim().length >= 3 && /[a-zäöü]{3}/.test(n));
  const treffer = l.map((f) => ({ f, n: Math.max(0, ...namen(f).filter((n) => w.includes(n)).map((n) => n.length)) })).filter((x) => x.n);
  if (treffer.length) { const max = Math.max(...treffer.map((x) => x.n)); return treffer.filter((x) => x.n === max).map((x) => x.f); }
  const nr = /(?:^|\s)(\d{2,4})er(?=\s|$)/.exec(w); return nr ? l.filter((f) => (/(\d+)\D*$/.exec(txt(f.kennzeichen)) || [])[1] === nr[1]) : [];
}
