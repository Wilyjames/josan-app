// ============================================================
//  24.12.2026 (ordre du Chef, les LN préparés des projets) — L'HEURE ÉCRITE À LA MAIN FERME LE MANQUE « ARBEITSZEIT ».
//  Le manque `zeit_<Schicht>` naît du plan (lnw.js) ; « Bearbeiten » écrit une CASE (`zelleSetzen`), et rien ne les reliait : l'heure était
//  dans la feuille, « Arbeitszeit fehlt » restait, et la signature restait fermée. Le manque nomme la personne et le jour : il se ferme
//  quand toutes les lignes de cette personne ce jour-là portent « von » et « bis ». Sans ligne reconnue, il reste. PUR.
// ============================================================
const txt = (v) => (v == null ? "" : String(v).trim());
const MANQUE = /^Arbeitszeit — (.+), (\d{2})\.(\d{2})\.(\d{4})$/;
/** « 14.12.2026 » (FWD, FSG) ou « 14. » (InfraGO : le jour seul). */
const gleicherTag = (z, [t, m, j]) => { const d = txt(z.datumLang); return d === `${t}.${m}.${j}` || d === `${t}.`; };

export function zeitManquesSchliessen(dok) {
  const zu = dok && Array.isArray(dok.zuErgaenzen) ? dok.zuErgaenzen : null;
  if (!zu || !zu.some((z) => /^zeit_/.test(txt(z && z.feld)))) return dok;
  const zeilen = Object.values((dok && dok.tabellen) || {}).filter(Array.isArray).flat().filter((z) => z && typeof z === "object" && z.leer !== true);
  const rest = zu.filter((z) => {
    const m = /^zeit_/.test(txt(z && z.feld)) ? MANQUE.exec(txt(z.label)) : null;
    if (!m) return true;
    const treffer = zeilen.filter((r) => txt(r.name) === m[1] && gleicherTag(r, m.slice(2)));
    return !(treffer.length && treffer.every((r) => txt(r.von) && txt(r.bis)));
  });
  return rest.length === zu.length ? dok : { ...dok, zuErgaenzen: rest };
}
