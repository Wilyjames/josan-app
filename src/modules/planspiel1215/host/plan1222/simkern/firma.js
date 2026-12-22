// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — « GEHT DIE GANZE WOCHE AUF ? » : l'entreprise entière en UN calcul (M.2 ; PUR, n'écrit rien).
//  Personnes, véhicules, lits, matériel ensemble, toutes les Baustellen à la fois. Rien de neuf dans le jugement : rechnen() sur la
//  semaine telle qu'elle est (événements facultatifs), avec toutes les Schichten ouvertes cherchées ENSEMBLE (`umfang: "alle"`).
//  Une personne qui pourrait aider deux Baustellen n'est donc comptée qu'une fois — par Baustelle (machbarkeit_1221), elle l'était deux.
//  FIRMA = { gelesen, grund, schreibt:false, antwort: "ja"|"ja_mit_plan"|"nein"|"unklar", satz, heute: LAGE, danach: LAGE, plan: OPTION|null,
//    toutes les heures ici : de maintenant à dimanche ; une Schicht finie n'y est plus.
//    baustellen: [{ baustelle, schichten, minuten, offenHeute, offenDanach, stunden{gesamt,offenHeute,offenDanach}, zustand:"gut"|"loesbar"|"offen", gruende[] }],
//    engpaesse: [{ art, text, minuten, schichten, profil }]   ce qui reste ouvert APRÈS le meilleur plan, le plus lourd d'abord,
//    doppelt: [{ personId, schichtIds }]   la même personne déjà inscrite deux fois au même moment dans le plan d'aujourd'hui,
//    nichtGelesen, suche, ergebnis }       ergebnis : le résultat complet de rechnen (contrat : _vertrag.js)
// ============================================================
import { rechnen } from "./index.js";
import { liste, istIsoTag, montagDes, weltLesen } from "./lesen.js";
import { ueberlappt } from "../../../../v2/kern/zeit.js";
import { lageVon } from "./lage.js";
import { stundenText, satzRein } from "./worte.js";

const ENGPASS = { person: ["Personen fehlen", "einsatzleiter"], nachweis: ["Nachweise gelten nicht", "verwaltung"], fahrzeug: ["Fahrzeuge oder Fahrer fehlen", "fuhrpark"], fahrt: ["Fahrten fehlen", "fahrgemeinschaft"],
  unterkunft: ["Betten fehlen", "unterkunft"], material: ["Material fehlt", "material"], spaeter: ["Ein späterer Beginn kostet", "einsatzleiter"], anderes: ["Anderer Grund", "einsatzleiter"] };
const artVon = (g) => (g.bedingung === "person_regel" ? "nachweis" : ENGPASS[g.bedingung] ? g.bedingung : ["POSTEN_OFFEN", "PERSON_FEHLT"].includes(g.code) ? "person" : "anderes");

/** Les personnes que le plan d'aujourd'hui inscrit deux fois au même moment (deux Baustellen différentes ou deux Schichten qui se recouvrent). */
export function doppeltImPlan(welt) {
  const je = new Map(), e0 = new Map(liste(welt.engagements).map((e) => [e.engagementId, e.segment]));
  for (const z of liste(welt.personal && welt.personal.zuteilungen)) if (e0.has(z.engagementId)) je.set(z.ressourceId, (je.get(z.ressourceId) || new Set()).add(z.engagementId));
  return [...je].map(([personId, s]) => { const l = [...s]; return { personId, schichtIds: l.filter((a) => l.some((b) => a !== b && ueberlappt(e0.get(a), e0.get(b)))).sort() }; }).filter((x) => x.schichtIds.length)
    .sort((a, b) => (a.personId < b.personId ? -1 : 1));
}

/** Par Baustelle : l'état d'aujourd'hui (`woche`) et après le plan (`nach` : Map(schichtId → ligne)), la plus ouverte d'abord. */
export function baustellenVon(woche, nach) {
  const je = new Map();
  for (const s of woche) {
    const b = je.get(s.baustelle) || { baustelle: s.baustelle, schichten: 0, minuten: 0, offenHeute: 0, offenDanach: 0, gruende: new Set() }, d = nach.get(s.schichtId) || s;
    b.schichten += 1; b.minuten += s.minuten; b.offenHeute += s.minutenOffen; b.offenDanach += d.minutenOffen;
    for (const g of d.minutenOffen ? d.gruende : s.gruende) b.gruende.add(g.text);
    je.set(s.baustelle, b);
  }
  return [...je.values()].map((b) => ({ ...b, gruende: [...b.gruende], stunden: { gesamt: stundenText(b.minuten), offenHeute: stundenText(b.offenHeute), offenDanach: stundenText(b.offenDanach) }, zustand: b.offenDanach ? "offen" : b.offenHeute ? "loesbar" : "gut" }))
    .sort((a, b) => b.offenDanach - a.offenDanach || b.offenHeute - a.offenHeute || a.baustelle.localeCompare(b.baustelle, "de"));
}
/** Ce qui reste ouvert, par premier motif : la somme est le reste ouvert, à la minute. */
export function engpaesseVon(zeilen) {
  const eng = new Map();
  for (const s of zeilen) if (s.minutenOffen) { const a = s.gruende.length ? artVon(s.gruende[0]) : "spaeter", x = eng.get(a) || { art: a, minuten: 0, schichten: 0 }; x.minuten += s.minutenOffen; x.schichten += 1; eng.set(a, x); }
  return [...eng.values()].map((x) => ({ ...x, text: `${ENGPASS[x.art][0]}: ${stundenText(x.minuten)} in ${x.schichten} ${x.schichten === 1 ? "Schicht" : "Schichten"}.`, profil: ENGPASS[x.art][1] })).sort((a, b) => b.minuten - a.minuten);
}

export function firmaRechnen(eingang, { ereignisse = [], ...opt } = {}) {
  const r = rechnen(eingang, ereignisse, { ...opt, umfang: "alle" });
  if (!r.gelesen) return { gelesen: false, grund: r.grund, schreibt: false, antwort: "unklar", satz: r.grund, heute: null, danach: null, plan: null, baustellen: [], engpaesse: [], doppelt: [], nichtGelesen: r.nichtGelesen, suche: null, ergebnis: r };
  // une Schicht finie n'est plus à pourvoir : elle n'entre ni dans les heures ni dans ce qui manque
  const jetzt = r.gerechnetFuer.jetzt, woche = r.woche.filter((s) => s.segment.bis > jetzt), offenIds = new Set(woche.map((s) => s.schichtId));
  const plan = r.optionen[0] || null, nach = new Map((plan ? plan.woche : r.woche).filter((s) => offenIds.has(s.schichtId)).map((s) => [s.schichtId, s]));
  const heute = lageVon(woche), danach = lageVon([...nach.values()]);
  const baustellen = baustellenVon(woche, nach), engpaesse = engpaesseVon([...nach.values()]);
  const fertig = r.suche.vollstaendig, bed = plan ? plan.minutenGerettet - plan.minutenSicher : 0;
  const antwort = !heute.minutenOffen ? "ja" : !danach.minutenOffen ? "ja_mit_plan" : fertig ? "nein" : "unklar";
  const satz = !heute.schichten ? "In dieser Woche steht keine Schicht mehr an." : antwort === "ja" ? `Die Woche geht ab jetzt auf: ${heute.stunden.gefordert} sind besetzt.`
    : antwort === "ja_mit_plan" ? `Die Woche geht ab jetzt auf, wenn der Plan umgesetzt wird: ${plan.stunden.gerettet} sind dann neu besetzt${bed ? `, davon ${stundenText(bed)} noch zu bestätigen` : ""}.`
      : `${fertig ? "Die Woche geht ab jetzt nicht ganz auf" : "Suche unterbrochen"}: ${danach.stunden.offen} von ${danach.stunden.gefordert} bleiben${fertig ? "" : " bisher"} offen${plan ? `, ${plan.stunden.gerettet} sind lösbar` : ""}.`;
  const w = istIsoTag(eingang.heute) ? weltLesen(eingang.stand, [montagDes(eingang.heute)]) : null;
  return { gelesen: true, grund: null, schreibt: false, antwort, satz: satzRein(satz), heute, danach, plan, baustellen, engpaesse, doppelt: w && w.gelesen ? doppeltImPlan(w.welt).filter((d) => d.schichtIds.some((id) => offenIds.has(id))) : [], woche, nichtGelesen: r.nichtGelesen, suche: r.suche, ergebnis: r };
}
