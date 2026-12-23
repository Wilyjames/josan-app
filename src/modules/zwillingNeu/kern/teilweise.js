// ZWILLING NEU — CE QU'UN PROFIL NE MESURE QU'EN PARTIE (COORD4 et C4-ABNAHME-3, 23.12.2026).
// Le serveur garde ce que n'importe quel poste a mesuré. Un profil sans l'écran des Leistungsnachweise ne compte que la semaine ouverte : il lisait « Fehlende
// Rechnungen: 6 », et 79 dès qu'un autre profil avait ouvert l'app avant lui. Son nombre ne dépend plus que de lui : sa propre mesure, et la carte dit « mindestens ».
// Aucun droit n'est élargi ; rien de plus n'est lu. PUR.
// « Pflichten vor dem Einsatz » n'en est pas : 2 au lieu de 56 venait d'une base neuve sans les Dokumenttypen de base, que la direction complète à sa première ouverture.
import { ansichtenVon } from "../../../lib/roles.js";

const OHNE_LN = (p) => { const a = ansichtenVon(p); return !(a.includes("ln") && a.includes("plan")); };   // la même porte que useC2Quellen (toutes les semaines)
const GRENZE = Object.freeze({ rechnung_fehlt: OHNE_LN });
const klein = (id) => String(id || "").toLowerCase().replace(/^kompass:/, "");

/**
 * @param faelle   la file du serveur pour ce profil (null : pas lue)
 * @param messung  { gemessen: [regel], fakten: [{ id, regel }] } de ce navigateur ; null : rien encore
 * @returns { faelle, teilweise: [regel], offen: [regel] } — `offen` : le serveur en connaît, mais ce navigateur ne les a pas encore mesurés
 */
export function eigeneSicht(profil, faelle, messung) {
  const regeln = Array.isArray(faelle) ? Object.keys(GRENZE).filter((r) => GRENZE[r](profil)) : [];
  if (!regeln.length) return { faelle, teilweise: [], offen: [] };
  const da = new Set(((messung && messung.fakten) || []).filter((f) => regeln.includes(f.regel)).map((f) => klein(f.id)));
  const von = (f) => (regeln.includes(f.regel) ? [f.regel, f.id] : f.quelle && regeln.includes(f.quelle.regel) ? [f.quelle.regel, f.quelle.id] : null);   // un préavis suit la chose qu'il annonce
  const bleibt = faelle.filter((f) => { const x = f && von(f); return !x || da.has(klein(x[1])); }), kennt = new Set((messung && messung.gemessen) || []);
  return { faelle: bleibt, teilweise: regeln.filter((r) => bleibt.some((f) => f && f.regel === r)), offen: regeln.filter((r) => !kennt.has(r) && faelle.some((f) => f && f.regel === r)) };
}
