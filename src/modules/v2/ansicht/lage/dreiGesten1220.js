// ============================================================
//  V2 · LAGE · dreiGesten1220.js (C3 ordre n°70, L3, 20.12.2026) — concept 2.2 (l.147-153), la partie PURE des trois gestes.
//  Clé fix:v2_lage_drei_gesten_1220 (lue par DreiGesten.jsx ; ici rien n'est lu : `mitGesten(offen, einsaetze, { an })` complète le
//  résultat de modell.js `offeneSchichten`, sans toucher modell.js ; AUS → le MÊME objet).
//   · stornoSchichten : les Schichten du plan annulées (Wochenplan : wirk.label « Storniert », la même règle que la recherche
//     MA n°320 et ma/stornoSchalter.js). Elles sont déjà HORS du besoin net (maillon 2 « Geplant ») ; ici elles restent visibles,
//     avec la réconciliation « Plan ursprünglich = Nettobedarf + storniert ». Aucun autre libellé n'est lu : un Ausfall ou une
//     absence n'est jamais montré (aucun motif).
//   · anomalieVon : une Schicht marquée « durchgeführt » sans confirmation reste dans la chaîne des preuves, avec l'anomalie
//     explicite « gearbeitet ohne vorherige Bestätigung » (le même texte que zeit/lage.js bestaetigungsLuecke).
//  PUR : aucune horloge, aucune écriture, aucun nom, aucune paie.
// ============================================================
const R1 = (x) => Math.round(x * 10) / 10;
const de = (x) => R1(x).toLocaleString("de-DE", { maximumFractionDigits: 1 });

/** Une Schicht du plan annulée ? Seul le libellé « Storniert » compte. */
export const istStorno = (x) => !!(x && x.geplant === false && x.e && x.e.wirk && x.e.wirk.label === "Storniert");

/** Les Stornos de la semaine lue et la réconciliation avec le plan d'origine. `netto` = les heures planifiées qui comptent. */
export function stornoSchichten(einsaetze, netto) {
  const liste = (Array.isArray(einsaetze) ? einsaetze : []).filter((x) => istStorno(x) && Number.isFinite(Number(x.stunden)));
  const summe = liste.reduce((s, x) => s + Number(x.stunden), 0);
  const storniert = liste.map((x) => ({ id: String(x.sid || ""), iso: x.iso, baustelle: String(x.baustelle || "—"), stunden: `${de(Number(x.stunden))} Std.` }))
    .sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : a.baustelle < b.baustelle ? -1 : a.baustelle > b.baustelle ? 1 : 0));
  return { storniert, abgleich: { ursprung: `${de(netto + summe)} Std.`, storniert: `${de(summe)} Std.`, netto: `${de(netto)} Std.` } };
}

/** L'anomalie d'une Schicht ouverte : « durchgeführt » sans confirmation → la chaîne des preuves, sinon rien. */
export function anomalieVon(x) {
  const an = !!(x && x.e && x.e.durchgefuehrt === true && !(x.stufen && x.stufen[3]));
  return an ? { anomalie: true, kette: `Bestätigung: fehlt · Durchführung: gemeldet · Nachweis: ${x.stufen && x.stufen[5] ? "belegt" : "nicht belegt"}` } : { anomalie: false };
}

const reihe = (a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : a.baustelle < b.baustelle ? -1 : 1);   // le tri de modell.js offeneSchichten

/**
 * Le résultat de `offeneSchichten` complété (an === true seulement) : chaque Schicht ouverte reçoit `anomalie` (et `kette`),
 * plus `storniert` et `abgleich`. Les compteurs du besoin net ne changent pas. Non lu, ou an ≠ true → le MÊME objet.
 */
export function mitGesten(offen, einsaetze, { an = false } = {}) {
  if (an !== true || !offen || offen.gelesen !== true || !Array.isArray(einsaetze)) return offen;
  const geplant = einsaetze.filter((x) => x && x.geplant && Number.isFinite(Number(x.stunden)));
  const roh = geplant.filter((x) => !(x.stufen && x.stufen[3])).map((x) => ({ x, iso: x.iso, baustelle: String(x.baustelle || "—") })).sort(reihe);
  const passt = roh.length === offen.offen.length && roh.every((r, i) => r.iso === offen.offen[i].iso && r.baustelle === offen.offen[i].baustelle);
  const netto = geplant.reduce((s, x) => s + Number(x.stunden), 0);
  return { ...offen, offen: offen.offen.map((s, i) => ({ ...s, ...(passt ? anomalieVon(roh[i].x) : { anomalie: false }) })), ...stornoSchichten(einsaetze, netto) };
}
