// SCHEINE, DIE BALD ENDEN (Z3, 24.12.2026). PUR. Mesuré en production : 68 Prüfungsscheine de 46 personnes finissent le 31.12., aucun écran ne le disait,
// parce que la Lage ne regarde que les Schichten déjà planifiées. Ici la date du papier suffit, plan ou pas. Lu par ScheineEnde.jsx (Lage, Tagesübersicht, Mein Überblick) et par Wily.
// La règle est celle de la Verwaltung (laeuftAbListe : un exemplaire plus long et geprüft couvre). Jamais un papier médical.
import { laeuftAbListe, dokumentPruefung } from "./logic.js";
import { nachweisTage } from "../../lib/warnFristen1225.js"; import { schonAngefordert } from "./anforderungSammeln.js";

export const SCHEIN_KATEGORIEN = Object.freeze(["schein", "pruefung"]);
export const VORLAUF_TAGE = 30, NACHLAUF_TAGE = 14;
const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => String(x == null ? "" : x).trim();
export const kurzTag = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
const scheine = (n) => `${n} ${n === 1 ? "Schein" : "Scheine"}`, personen = (n) => `${n} ${n === 1 ? "Person" : "Personen"}`;
const leuteZahl = (l) => new Set(l.map((x) => x.maId)).size;

/** Les Scheine de personnes actives dont la date tombe entre `von` et `bis` (AAAA-MM-JJ), sans exemplaire qui couvre plus loin. `wartet` : un plus récent est là, pas encore geprüft. */
export function scheineZwischen({ maDokumente, dokumentTypen, mitarbeiter, jetzt = new Date(), von, bis }) {
  const typen = L(dokumentTypen).filter((t) => t && SCHEIN_KATEGORIEN.includes(t.kategorie)).map((t) => ({ ...t, warnungTage: [400] })), ids = new Set(typen.map((t) => t.id));
  const neuer = (d) => L(maDokumente).some((x) => x && x.id !== d.id && !x.deletedAt && x.mitarbeiterId === d.mitarbeiterId && x.typId === d.typId && (!x.ablaufAm || x.ablaufAm > d.ablaufAm) && dokumentPruefung(x) !== "ungueltig");
  return laeuftAbListe(L(maDokumente).filter((d) => d && ids.has(d.typId)), typen, L(mitarbeiter).filter((m) => m && !m.deletedAt && !m.archiviert && !m.ausgetreten), jetzt)
    .filter((d) => !d.maFehlt && txt(d.ablaufAm).slice(0, 10) >= von && txt(d.ablaufAm).slice(0, 10) <= bis)
    .map((d) => ({ maId: txt(d.mitarbeiterId), name: txt(d.maName), typId: d.typId, typ: txt(d.typName), dokumentId: d.id, bis: txt(d.ablaufAm).slice(0, 10), tage: d.tage, wartet: neuer(d) }));
}
const jeTag = (l) => [...l.reduce((m, x) => m.set(x.bis, [...(m.get(x.bis) || []), x]), new Map())].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
/** Le jour qui en porte le plus fait la phrase : « 68 Scheine von 46 Personen enden am 31.12. » */
export function scheineSatz(l) {
  if (!l.length) return ""; const [tag, k] = jeTag(l)[0], eins = k.length === 1;
  return `${scheine(k.length)} von ${personen(leuteZahl(k))} ${k[0].tage < 0 ? (eins ? "ist" : "sind") : eins ? "endet" : "enden"} am ${kurzTag(tag)}${k[0].tage < 0 ? " abgelaufen." : ""}`;
}
/** Les autres jours : « Dazu ist 1 Schein schon abgelaufen, 4 enden bis 15.01. » ; "" quand tout tombe le même jour. */
export function scheineDazu(l) {
  if (!l.length) return ""; const rest = l.filter((x) => x.bis !== jeTag(l)[0][0]), weg = rest.filter((x) => x.tage < 0).length, bald = rest.filter((x) => x.tage >= 0), t = [...new Set(bald.map((x) => x.bis))].sort();
  const enden = bald.length ? `${scheine(bald.length)} ${t.length > 1 ? "bis" : "am"} ${kurzTag(t.at(-1))}` : "";
  return weg && enden ? `Dazu ${weg === 1 ? "ist" : "sind"} ${scheine(weg)} schon abgelaufen, und es ${bald.length === 1 ? "endet" : "enden"} ${enden}` : weg ? `Dazu ${weg === 1 ? "ist" : "sind"} ${scheine(weg)} schon abgelaufen.` : enden ? `Dazu ${bald.length === 1 ? "endet" : "enden"} ${enden}` : "";
}
export const nachSorte = (l) => [...l.reduce((m, x) => m.set(x.typ, [...(m.get(x.typ) || []), x]), new Map())].map(([name, k]) => ({ name, leute: [...k].sort((a, b) => a.bis.localeCompare(b.bis) || a.name.localeCompare(b.name)) })).sort((a, b) => b.leute.length - a.leute.length || a.name.localeCompare(b.name));

/** Ce que la ligne montre ; `null` : rien ne finit. `schichten` : [{ maId, name, datum }] ; `glocken` : les demandes ouvertes, ou null (pas lues). */
export function scheineEnde({ maDokumente, dokumentTypen, mitarbeiter, schichten = [], glocken = null, heute, plus, jetzt = new Date() }) {
  const l = scheineZwischen({ maDokumente, dokumentTypen, mitarbeiter, jetzt, von: plus(heute, -NACHLAUF_TAGE), bis: plus(heute, nachweisTage(VORLAUF_TAGE)) }); if (!l.length) return null;
  const ab = plus(heute, 7), ids = new Set(l.map((x) => x.maId)), namen = new Map(l.map((x) => [x.name, x.maId])), dran = new Set();
  for (const s of L(schichten)) { const id = s && (txt(s.maId) || namen.get(txt(s.name))); if (id && ids.has(id) && s.datum >= heute && s.datum < ab) dran.add(id); }
  const da = glocken ? schonAngefordert(glocken) : null, fehlt = l.filter((x) => !x.wartet), offen = da ? fehlt.filter((x) => !da.has(`${x.maId}:${x.typId}`)) : fehlt;
  return { liste: l, satz: scheineSatz(l), dazu: scheineDazu(l), personen: ids.size, imPlan: dran.size, sorten: nachSorte(l), gelesen: !!da, wartet: l.length - fehlt.length, offen, offenPersonen: leuteZahl(offen), gefragt: da ? new Set(l.filter((x) => da.has(`${x.maId}:${x.typId}`)).map((x) => x.maId)).size : null };
}
/** Une demande par personne, avec toutes ses pièces. */
export const jePerson = (l) => [...l.reduce((m, x) => m.set(x.maId, [...(m.get(x.maId) || []), { typId: x.typId, dokumentId: x.dokumentId }]), new Map())].map(([mitarbeiterId, stuecke]) => ({ mitarbeiterId, stuecke }));
