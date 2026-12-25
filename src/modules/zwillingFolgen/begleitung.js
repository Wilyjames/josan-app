// ============================================================
//  25.12.2026 · ZWILLING-SMART-2 — « MIT DEN FOLGEN » (ordre du Chef, 23:08) : ce qui accompagne la personne qui entre, dans le MÊME appui. Le moteur a déjà choisi le lit libre et la place
//  en voiture (simkern/optionen.js : `aktionen`) ; la feuille « Übernehmen » n'en parle pas, donc rien n'était réservé ni dit. Ici on les relie à la personne, on les dit avant l'appui, et ce que
//  l'app ne peut pas faire (droit, séjour qui commence aujourd'hui et ne se défait plus, porte qui refuse) devient l'Aufgabe du service, jamais un silence. PUR, sauf `rechte`.
// ============================================================
import { ART } from "../planspiel1215/host/plan1222/hand/_vertrag.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim();
export const DIENST = { unterkunft: "Bett", fahrgemeinschaft: "Fahrt", fuhrpark: "Fahrzeug" };
const NAECHTE = (von, bis) => Math.max(1, Math.round((Date.parse(`${bis}T12:00:00Z`) - Date.parse(`${von}T12:00:00Z`)) / 864e5));
const tag = (iso) => iso.split("-").reverse().slice(0, 2).join(".") + ".";

/**
 * @param o option du moteur (`aktionen`) ; g : le geste entier ; teil : ce que CE bouton prend ; faelltAus : qui part
 * @returns [{ profil, aktion, ids, nurAufgabe, wort, auftrag }]  ids : les Schichten qui doivent avoir réussi avant
 */
export function begleitungVon(o, { g, teil, faelltAus = [], haeuser = null, heute = "", darf = () => true }) {
  const schichtenMit = (x, maId, name) => L(x.schichten).filter((s) => L(s.personen).some((p) => (p.id ? p.id === maId : p.name === name))).map((s) => s.id), alle = L(teil.schichten).map((s) => s.id), ganz = alle.length === L(g.schichten).length, aus = [];
  const dazu = (profil, aktion, ids, wort, auftrag, geht = true) => aus.push({ profil, aktion, ids, nurAufgabe: !geht || !darf(profil), wort, auftrag });
  for (const { art, objekt, werte: w } of L(o && o.aktionen)) {
    const a = { art, objekt, werte: w, basis: {} }, maId = txt(w && w.maId);
    if (art === ART.belegen || art === ART.mitfahren) {
      const ids = schichtenMit(teil, maId, w.name); if (!ids.length || ids.length !== schichtenMit(g, maId, w.name).length) continue;   // seulement ce qui vaut pour les Schichten de ce bouton
      const echt = !!maId && !maId.startsWith("name:");
      if (art === ART.mitfahren) dazu("fahrgemeinschaft", a, ids, `${w.name} fährt mit`, `${w.name} in die Fahrt aufnehmen`, echt);
      else { const h = txt((L(haeuser).find((x) => x && String(x.id) === String(w.unterkunftId)) || {}).name) || "einer Unterkunft", n = NAECHTE(w.von, w.bis);
        dazu("unterkunft", a, ids, `Bett für ${w.name} in ${h}, ${n === 1 ? "1 Nacht" : `${n} Nächte`}`, `Bett für ${w.name} in ${h} eintragen, ${tag(w.von)} bis ${tag(w.bis)}`, echt && txt(w.von) > heute); }
    } else if (ganz && art === ART.aussteigen && L(faelltAus).some((x) => (x.id ? txt(x.id) === maId : x.name === w.name))) dazu("fahrgemeinschaft", a, alle, "", `${w.name} aus der Fahrt nehmen`);
    else if (ganz && art === ART.fahrer) dazu("fahrgemeinschaft", a, alle, `${w.fahrerName} fährt die Fahrgemeinschaft`, `${w.fahrerName} als neuen Fahrer eintragen`);
  }
  return aus;
}
/** Les mots avant l'appui : ce que l'appui réserve ; et, une fois par service, ce qui part en Aufgabe. */
export const begleitWorte = (l) => l.filter((x) => !x.nurAufgabe && x.wort).map((x) => x.wort);
export const begleitDienste = (l) => l.filter((x) => x.nurAufgabe).map((x) => DIENST[x.profil]);
/** « Schon da » n'est pas un échec : la personne est déjà dans la voiture, ou n'y est plus. */
export const schonSo = (grund) => /fährt schon|fährt hier nicht mit/.test(txt(grund));
/** Une Aufgabe par service, pour ce que l'appui n'a pas pu réserver. */
export function begleitAufgaben(l, wo) {
  return [...new Set(l.map((x) => x.profil))].map((profil) => { const t = [...new Set(l.filter((x) => x.profil === profil).map((x) => (x.grund ? `${x.auftrag} (${x.grund.replace(/\.$/, "")})` : x.auftrag)))];
    return { art: ART.aufgabe, objekt: { typ: "aufgabe", id: profil }, werte: { besitzerRolle: profil, titel: `${wo} · ${t.length === 1 ? l.find((x) => x.profil === profil).auftrag : `${DIENST[profil]}: ${t.length} Punkte klären`}`.slice(0, 160), beschreibung: `Aus dem Digitalen Zwilling.\n${t.map((x) => `- ${x}`).join("\n")}`, prioritaet: "wichtig" }, basis: {} }; });
}
/** Les droits du profil connecté, avec la règle de la main elle-même. */
export async function rechte() { const P = await import("../planspiel1215/host/plan1222/hand/porten.js"), p = P.echtePorten(), { drole } = p.wer(); return (bereich) => p.darf(bereich, drole); }
