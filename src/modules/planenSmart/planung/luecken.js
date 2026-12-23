// ============================================================
//  S6-PLANEN (V5 §7.4.3) — CHAQUE CHIFFRE A UN RESPONSABLE ET UN GESTE. PUR.
//  Les comptes viennent des mêmes lignes que les bandeaux du Wochenplan : ici on les RANGE, on ne les recompte pas.
// ============================================================
import { clean, namensSchluessel } from "../../../lib/format.js";
import { isoDay, dayDate } from "../../../lib/dates.js";
import { niemandVorOrt } from "../../../lib/woche.js";
import { schichtVorbei } from "../gemeinsam/bitte.js";
import { istStand } from "../../zeitbefund/logic.js";

/** « nicht beurteilbar » : faelle = [{ maId, name, start, baustelle, addr }] (une ligne par personne et Schicht).
 *  → [{ key, was, wer, geste, namen, orte, faelle }] : ce qui manque, à qui de le saisir, pour qui. */
export function unklarGruppen(faelle = []) {
  const arten = [
    { key: "wohnort", was: "Startadresse der Person fehlt", wer: "Verwaltung", geste: "adressen", passt: (f) => !clean(f.start) },
    { key: "baustelle", was: "Adresse der Baustelle fehlt", wer: "Einsatzleitung", geste: "adressen", passt: (f) => !clean(f.addr) },
    { key: "entfernung", was: "Beide Adressen sind da, der Ort ist nicht erkannt", wer: "Einsatzleitung", geste: "adressen", passt: (f) => !!clean(f.start) && !!clean(f.addr) },
  ];
  return arten.map(({ passt, ...a }) => {
    const l = faelle.filter((f) => f && passt(f));
    return { ...a, faelle: l.length, namen: [...new Set(l.map((f) => clean(f.name)).filter(Boolean))].sort((x, y) => x.localeCompare(y)), orte: [...new Set(l.map((f) => clean(f.baustelle)).filter(Boolean))].sort((x, y) => x.localeCompare(y)) };
  }).filter((g) => g.faelle);
}

/** Plan / Ist : à qui est le vide. einsaetze = weekEinsaetze(week), qui ne porte pas de date : `montag` la donne ; befund = la carte des Zeitbefunde
 *  (une personne malade, absente ou « nicht durchgeführt » ne doit pas d'heures ; sans la carte, on ne le sait pas) ; ist = { [einsatzId]: { von, bis } } | null (non lu).
 *  → { gelesen, gemessen, kommt, ohneUhr, fehlt, personen: [{ maId, name, schichten }] } */
export function istLuecken({ einsaetze = [], ist = null, maIdVon = () => null, jetztMs, montag = null, befund = null }) {
  if (!ist || typeof ist !== "object") return { gelesen: false, gemessen: 0, kommt: 0, ohneUhr: 0, fehlt: 0, personen: [] };
  const r = { gelesen: true, gemessen: 0, kommt: 0, ohneUhr: 0, fehlt: 0, personen: [] }, je = new Map();
  for (const roh of einsaetze) {
    const e = roh && !roh.date && montag ? { ...roh, date: dayDate(montag, roh.tag) } : roh;
    if (!e || !clean(e.name) || niemandVorOrt(e.status)) continue;   // storniert ou Ausfall : personne sur place, aucune heure à demander (A6, 23.12 ; même règle que Josan et le Lohn-Monat)
    const i = ist[e.id];
    if (i && clean(i.von) && clean(i.bis)) { r.gemessen += 1; continue; }
    if (befund && istStand(befund.fuerEinsatz(e)) !== "fehlt") continue;
    const datum = e.date ? isoDay(e.date) : "", vorbei = schichtVorbei(datum, e.von, e.bis, jetztMs);
    if (vorbei === null) { r.ohneUhr += 1; continue; }
    if (!vorbei) { r.kommt += 1; continue; }
    r.fehlt += 1;
    const k = namensSchluessel(e.name);
    if (!je.has(k)) je.set(k, { maId: clean(e.maId) || maIdVon(e.name) || null, name: clean(e.name), schichten: [] });
    je.get(k).schichten.push({ datum, baustelle: clean(e.baustelle) || clean(e.kunde) });
  }
  r.personen = [...je.values()].sort((a, b) => b.schichten.length - a.schichten.length || a.name.localeCompare(b.name));
  return r;
}
