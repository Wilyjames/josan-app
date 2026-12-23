// ============================================================
//  A1 (23.12.2026) — LE COÛT DU JOUR INCOMPLET NE SE MONTRE JAMAIS COMME UN TOTAL.
//  Une personne sans Stundensatz, une Unterkunft sans loyer, un trajet sans
//  distance entraient à 0 dans leur poste : le poste était faux et se disait
//  « berechnet », donc comparable. Ici : ce qui manque, compté et nommé. Pur.
// ============================================================
import { schichtKosten, KOSTEN_LABEL, KOSTEN_ART } from "./logic.js";
import { monatsKostenAm, vertragAktivAm } from "../unterkunft/logic.js";

export const neueLuecken = () => ({ satz: [], miete: [], weg: [], offen: [] });
const einmal = (l) => [...new Set((l || []).filter(Boolean))];
const zahlwort = (n, eins, viele) => `${n} ${n === 1 ? eins : viele} ${n === 1 ? "fehlt" : "fehlen"}`;

/** Le loyer de cette Unterkunft est-il SAISI ? Un 0 saisi est un vrai 0 ; un champ vide ne l'est pas. */
export function mieteBekannt(u, vertraege, datum) {
  if (monatsKostenAm(u, vertraege, datum) > 0) return true;
  const gesetzt = (x) => x != null && String(x).trim() !== "" && Number.isFinite(Number(x));
  const v = vertragAktivAm(vertraege || [], u && u.id, datum);
  return gesetzt(v ? v.betrag : u && u.kostenMonat);
}

/** Une lecture pas finie n'est pas une saisie qui manque : elle va dans `offen`. */
export const lueckeMerken = (l, art, name, gelesen) => { (gelesen ? l[art] : l.offen).push(gelesen ? name : art); };

/** Les postes dont une partie manque perdent leur montant et gagnent leur motif. */
export function mitLuecken(bricks, luecken) {
  const l = luecken || neueLuecken(), b = { ...bricks };
  if (l.satz.length && b.lohn && b.lohn.betrag != null) b.lohn = { betrag: null, grund: "Kein Stundensatz hinterlegt" };
  const nichtDa = (art) => l.offen.includes(art);
  if (l.miete.length || nichtDa("miete")) b.unterkunft = { betrag: null, grund: l.miete.length ? "Miete der Unterkunft fehlt" : "noch nicht gelesen" };
  if (l.weg.length || nichtDa("weg")) b.kraftstoff = { betrag: null, grund: l.weg.length ? "Entfernung nicht berechnet" : "noch nicht gelesen" };
  return schichtKosten(b);
}

/** « unvollständig: 1 Satz fehlt » et la suite ; `null` quand rien ne manque. */
export function unvollstaendig(kosten, luecken) {
  const l = luecken || neueLuecken(), teile = [], genannt = new Set();
  const nenne = (art, liste, eins, viele) => { const n = einmal(liste).length; if (n) { teile.push(zahlwort(n, eins, viele)); genannt.add(KOSTEN_LABEL[art]); } };
  nenne(KOSTEN_ART.LOHN, l.satz, "Satz", "Sätze");
  nenne(KOSTEN_ART.UNTERKUNFT, l.miete, "Miete", "Mieten");
  nenne(KOSTEN_ART.KRAFTSTOFF, l.weg, "Entfernung", "Entfernungen");
  for (const f of (kosten && kosten.fehlend) || []) if (!genannt.has(f.name)) teile.push(`${f.name} ${f.grund === "noch nicht gelesen" ? f.grund : "fehlt"}`);
  return teile.length ? { kurz: `unvollständig: ${teile[0]}`, rest: teile.slice(1).join(", ") } : null;
}

/** Les noms, pour l'infobulle. */
export const lueckenNamen = (l) => [["Kein Stundensatz hinterlegt", l && l.satz], ["Miete der Unterkunft fehlt", l && l.miete], ["Entfernung nicht berechnet", l && l.weg]]
  .filter(([, x]) => x && x.length).map(([t, x]) => `${t}: ${einmal(x).join(", ")}`);
