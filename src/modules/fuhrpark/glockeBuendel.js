// ============================================================
//  C2-EINSTELLEN G14b (23.12.2026) — UNE CAUSE, UNE LIGNE : une sentinelle qui découvre plusieurs cas d'un coup pose UNE cloche avec le nombre
//  et la liste ; ensuite, un cas neuf sonne seul. PUR : ni réseau, ni React.
//  La cloche groupée porte les cas qu'elle couvre (`ziel.faelle`) : on sait donc, à chaque tour et sur chaque appareil, ce qui est déjà dit.
//  Son id dépend des seuls cas couverts : deux appareils qui la posent ensemble posent la même. Elle reste tant qu'un de ses cas est ouvert.
// ============================================================
const kurz = (ids) => { let h = 5381; for (const c of [...ids].sort().join("|")) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
export const BUENDEL_ZEILEN = 8;

/** plan { lot, soll } + `posee` (les cloches de ce type déjà posées) → { lot, soll } à envoyer et à garder.
 *  `titel(n)` : le titre avec le nombre ; `name(meldung)` : le nom court d'un cas ; `praefix` : celui de la sentinelle (le retrait s'y fie). */
export function buendeln({ lot = [], soll = [] } = {}, posee = [], { praefix, titel, name }) {
  const offen = new Set(soll), da = (posee || []).filter((n) => n && n.id && !n.zurueckgezogen && !n.zurueckgezogenAm);
  const einzeln = new Set(da.map((n) => String(n.id)));
  const buendel = da.filter((n) => n.ziel && Array.isArray(n.ziel.faelle) && n.ziel.faelle.some((id) => offen.has(id)));
  const gedeckt = new Set(buendel.flatMap((n) => n.ziel.faelle));
  const aus = [], behalten = [...soll, ...buendel.map((n) => String(n.id))];
  for (const an of new Set(lot.map((n) => n.an))) {
    const meine = lot.filter((n) => n.an === an && !gedeckt.has(n.id)), neu = meine.filter((n) => !einzeln.has(n.id));
    if (neu.length < 2) { aus.push(...meine); continue; }   // rien de neuf, ou un seul cas neuf : comme avant
    aus.push(...meine.filter((n) => einzeln.has(n.id)));
    const faelle = neu.map((n) => n.id), namen = neu.map(name), id = `${praefix}sammel:${kurz(faelle)}:${an}`;
    behalten.push(id);
    aus.push({ id, an, typ: neu[0].typ, prioritaet: neu.some((n) => n.prioritaet === "hoch") ? "hoch" : neu[0].prioritaet, titel: titel(neu.length),
      text: `${namen.slice(0, BUENDEL_ZEILEN).join(", ")}${namen.length > BUENDEL_ZEILEN ? ` und ${namen.length - BUENDEL_ZEILEN} weitere` : ""}.`, ziel: { ...neu[0].ziel, faelle } });
  }
  return { lot: aus, soll: behalten };
}
