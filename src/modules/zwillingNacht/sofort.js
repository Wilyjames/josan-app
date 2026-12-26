// ============================================================
//  24.12.2026 · T3, lot 2 — LA PANNE ARRIVE : le plan de rechange, rejoué avec l'état de cette minute, proposé tout de suite (PUR).
//  Rien ici n'écrit ni n'envoie. « Übernehmen » passe par la feuille existante de l'app (zwillingNeu/entscheidung/anschluss.js) :
//  elle relit, montre sa liste, demande « Ja », garde « Rückgängig ». Aucun message à une personne avant ce « Ja ».
// ============================================================
import { besterPlanSicht, gesteAus } from "../einsatzsteuerung/besterPlan/sicht.js";
import { planSatz } from "./probe.js";
import { kurz, gleicherPlan } from "./merken.js";

const L = (v) => (Array.isArray(v) ? v : []), txt = (v) => (v == null ? "" : String(v)).trim();
const ISO = /^\d{4}-\d{2}-\d{2}$/;
export const AUSSER_BETRIEB = Object.freeze(["werkstatt", "stillgelegt"]);

/**
 * Une absence accordée → la panne à jouer : { art: "person", id, tag, bis } | null.
 * La personne : son id si l'Antrag le porte, sinon son nom s'il est porté par UNE seule fiche (jamais deviné entre deux).
 * La fenêtre commence au plus tôt aujourd'hui ; une absence déjà finie ne se joue pas.
 */
export function panneAusAbwesenheit(a, stand, heute) {
  if (!a || !ISO.test(txt(a.von)) || !ISO.test(txt(heute))) return null;
  const bis = ISO.test(txt(a.bis)) ? txt(a.bis) : txt(a.von);
  if (bis < heute) return null;
  const leute = L(stand && stand.sd && stand.sd.mitarbeiter), mitId = txt(a.maId) && leute.find((p) => p && String(p.id) === txt(a.maId));
  const gleich = mitId ? [mitId] : leute.filter((p) => p && txt(p.name) && txt(p.name) === txt(a.name));
  if (gleich.length !== 1) return null;
  return { art: "person", id: String(gleich[0].id), tag: txt(a.von) < heute ? heute : txt(a.von), bis };
}

/**
 * L'état SANS l'absence de cette personne dans la fenêtre de la panne. Quand l'absence est déjà dans l'état, le moteur compte ses heures
 * comme déjà ouvertes : la panne « n'ouvre plus rien » et aucun plan ne sort. Le plan se calcule donc sur l'état d'avant l'absence, exactement
 * celui que la nuit a joué. Rien d'autre n'est retiré.
 * Un véhicule : même constat (statut « werkstatt » ou « stillgelegt » déjà dans l'état) ; dans la copie il redevient « verfuegbar ». C'est une
 * hypothèse dite : le statut d'avant n'est pas gardé par l'app. Une maison rend l'état tel quel.
 */
export function standOhne(stand, panne) {
  if (!stand || !panne) return stand;
  if (panne.art === "fahrzeug") {
    const fz = L(stand.fuhrpark && stand.fuhrpark.fahrzeuge), i = fz.findIndex((f) => f && String(f.id) === panne.id && AUSSER_BETRIEB.includes(f.status));
    return i < 0 ? stand : { ...stand, fuhrpark: { ...stand.fuhrpark, fahrzeuge: fz.map((f, k) => (k === i ? { ...f, status: "verfuegbar" } : f)) } };
  }
  if (panne.art !== "person") return stand;
  const p = L(stand.sd && stand.sd.mitarbeiter).find((x) => x && String(x.id) === panne.id), name = p ? txt(p.name) : "", bis = panne.bis || panne.tag;
  const seine = (a) => txt(a.maId) === panne.id || txt(a.mitarbeiterId) === panne.id || (!txt(a.maId) && !txt(a.mitarbeiterId) && !!name && txt(a.name) === name);
  const trifft = (a) => { const v = txt(a.von), b = ISO.test(txt(a.bis)) ? txt(a.bis) : v; return ISO.test(v) && v <= bis && b >= panne.tag; };
  const alle = L(stand.antraege), antraege = alle.filter((a) => !(a && seine(a) && trifft(a)));
  return antraege.length === alle.length ? stand : { ...stand, antraege };
}

/** Un véhicule vient de tomber (panne signalée, atelier, stillgelegt) → la panne à jouer, à partir d'aujourd'hui, sans fin connue. */
export function panneAusFahrzeug(fahrzeugId, stand, heute) {
  const id = txt(fahrzeugId);
  if (!id || !ISO.test(txt(heute))) return null;
  const da = L(stand && stand.fuhrpark && stand.fuhrpark.fahrzeuge).some((f) => f && String(f.id) === id);
  return da ? { art: "fahrzeug", id, tag: heute, bis: null } : null;
}

/** Une maison va être quittée → la panne à jouer, à partir d'aujourd'hui. `stand` : l'état AVANT l'écriture (après, le moteur ne connaît plus la maison). */
export function panneAusHaus(hausId, stand, heute) {
  const id = txt(hausId);
  if (!id || !ISO.test(txt(heute))) return null;
  const da = L(stand && stand.unterkuenfte).some((u) => u && String(u.id) === id);
  return da ? { art: "haus", id, tag: heute, bis: null } : null;
}

/** L'empreinte que l'appareil a gardée pour cette panne (merken.js), ou null. Vaut seulement pour le jour répété, seul. */
export function gemerktFuer(merk, panne) {
  if (!merk || !panne || merk.tag !== panne.tag || (panne.bis && panne.bis !== panne.tag)) return null;
  return L(merk.plaene).find((p) => p.art === panne.art && p.id === kurz(panne.id)) || null;
}

/** Le moteur dit toujours « Zuerst die Abwesenheit eintragen » avec un Ersatz : il joue une panne supposée. Ici l'absence vient d'être
 *  accordée et enregistrée (c'est elle qui appelle) : la consigne n'a plus d'objet, ni comme ligne ni comme Aufgabe pour la Verwaltung. */
const EINTRAGEN = /^Zuerst die Abwesenheit eintragen/;
export function ohneEintragen(pr) {
  if (!pr || !pr.ergebnis || !L(pr.ergebnis.optionen).length) return pr;
  const o = pr.ergebnis.optionen[0], handarbeit = L(o.handarbeit).filter((h) => !EINTRAGEN.test(txt(h && h.text)));
  return handarbeit.length === L(o.handarbeit).length ? pr : { ...pr, ergebnis: { ...pr.ergebnis, optionen: [{ ...o, handarbeit }, ...pr.ergebnis.optionen.slice(1)] } };
}

/** Les personnes dont le plan ne dit que « Bett suchen » → [{ name, tage: [« Fr 25.12. »], ort: [« Ort »] }], ou null (le plan a autre chose à faire). */
export function ohneBett(karte) {
  const z = L(karte && karte.zeilen); if (!z.length || !z.every((x) => L(x.tut).length && x.tut.every((t) => t === "Bett suchen"))) return null;
  const m = new Map();
  for (const x of z) { const n = txt(x.wer) || "Eine Person"; if (!m.has(n)) m.set(n, { name: n, tage: [], ort: [] }); const e = m.get(n); if (txt(x.tag) && !e.tage.includes(x.tag)) e.tage.push(x.tag); if (txt(x.ort) && !e.ort.includes(x.ort)) e.ort.push(x.ort); }
  return [...m.values()];
}
export const bettSatz = (n) => (n === 1 ? "Für 1 Person ist noch kein Bett gefunden." : `Für ${n} Personen ist noch kein Bett gefunden.`);
/** L'Aufgabe pour l'Unterkunft : le geste existant (hand, « aufgabe.zuweisen »), avec les noms, les jours et le lieu ; à faire d'ici le premier jour touché. */
export function bettAufgabe(sicht, heute) {
  const p = sicht && sicht.pr && sicht.pr.plan; if (!sicht || !sicht.betten || !p) return null;
  return { id: "bett", art: "aufgabe.zuweisen", objekt: { typ: "unterkunft", id: p.id }, werte: { besitzerRolle: "unterkunft", titel: `Bett suchen: ${sicht.titel.replace(/: kein freies Bett$/, "")}`.slice(0, 120),
    beschreibung: sicht.betten.map((b) => `${b.name}: ${[b.tage.join(", "), b.ort.join(", ")].filter(Boolean).join(" · ")}`).join("\n"), deadline: txt(p.tag) > txt(heute) ? txt(p.tag) : txt(heute), prioritaet: "wichtig" } };
}

/**
 * Ce que la feuille dit. `abwesenheitDa` : l'absence est déjà enregistrée (la porte d'une absence accordée). `pr` : planPruefenMitErgebnis(…) ; `gemerkt` : gemerktFuer(…).
 * @returns null (rien à proposer : pas lu, ou la panne n'ouvre aucune heure)
 *        | { zustand, vergleich, titel, satz, karte (besterPlanSicht | null), kannNehmen }
 */
export function sofortSicht(pr0, { gemerkt = null, name = () => "", fahrzeug = () => "", haus = () => "", wochenTag = "", abwesenheitDa = false } = {}) {
  const pr = abwesenheitDa ? ohneEintragen(pr0) : pr0;
  if (!pr || !pr.gelesen || !pr.plan || pr.plan.zustand === "ruhig") return null;
  const p = pr.plan, vergleich = !gemerkt || gemerkt.zustand === "ruhig" ? "neu" :   // « ruhig » gardé : aucun plan de la nuit à comparer
    gemerkt.zustand === p.zustand && gleicherPlan(gemerkt.plan, p) ? "gleich" : "anders";
  const karte = p.option && pr.ergebnis ? besterPlanSicht(pr.ergebnis, { name, fahrzeug, wochenTag }) : null, besser = karte && karte.art === "besser" ? karte : null;
  const wer = p.art === "person" ? name(p.id) : p.art === "fahrzeug" ? (fahrzeug(p.id) ? `Fahrzeug ${fahrzeug(p.id)}` : "") : haus(p.id) ? `Unterkunft ${haus(p.id)}` : "";
  // 24.12. (MA-TELEFON, COORD) : « Übernehmen » seulement si l'app a quelque chose à inscrire. Que des lits à trouver : la feuille le dit, et propose ce qui aide.
  const kann = !!besser && besser.zeilen.length > 0 && !!gesteAus(pr.ergebnis, besser, { ruf: "pruefen" }), betten = !kann && besser ? ohneBett(besser) : null;
  if (betten) return { zustand: p.zustand, vergleich, titel: `${wer || "Unterkunft"}: kein freies Bett`, pr, satz: `Gerade mit dem Stand dieser Minute gerechnet. ${bettSatz(betten.length)}`, weg: "", karte: null, betten, kannNehmen: false };
  return { zustand: p.zustand, vergleich, titel: p.zustand === "ohne" ? `Ausfall${wer ? ` ${wer}` : ""}: noch keine Lösung` : `Ersatzplan${wer ? ` für ${wer}` : ""}`,
    pr, satz: planSatz(p, vergleich), weg: p.option ? p.option.titel : txt(p.ohneOption && p.ohneOption.text), karte: besser, kannNehmen: kann, ...(kann && p.andere && p.andere.length ? { andere: andereNamen(p, { name, fahrzeug }) } : {}) };
}
/** Le plan ne fait qu'inscrire UNE personne (un lit déjà libre et « Plan senden » ne s'inscrivent pas ici) → { nr: 0, art, name } : le bouton la nomme et l'inscrit. Un véhicule, deux personnes : null, la feuille « Übernehmen » de l'app garde la main. */
export function direktWeg(p, { name = () => "" } = {}) {
  if (!p || p.art !== "person" || !p.option || !L(p.option.aktionen).every((a) => a && ["plan.ersatz", "unterkunft.belegen", "plan.senden"].includes(a.art))) return null;
  const n = [...new Set(L(p.option.aktionen).filter((a) => a.art === "plan.ersatz").map((a) => txt(name((a.werte || {}).ersatzMaId))))]; return n.length === 1 && n[0] ? { nr: 0, art: "person", name: n[0] } : null;
}
/** Les autres chemins (probe.js, andereWege), nommés : [{ nr, art, name }] ; plusieurs noms dans un même chemin : tous dits. Un nom inconnu : pas proposé. */
export function andereNamen(p, { name = () => "", fahrzeug = () => "" } = {}) {
  const person = p.art === "person";
  return L(p.andere).map((o) => { const n = [...new Set(L(o.aktionen).filter((a) => a && a.werte && a.art === (person ? "plan.ersatz" : "fahrzeug.zuordnen")).map((a) => (person ? name(a.werte.ersatzMaId) : fahrzeug(a.werte.fahrzeugId))))];
    return n.length && n.every((x) => txt(x)) ? { nr: o.nr, art: p.art, name: n.join(" und ") } : null; }).filter(Boolean);
}
/** Le même résultat, avec le chemin `nr` en tête : la feuille « Übernehmen » de l'app le lit comme le premier. */
export function mitWeg(pr, nr, { fahrzeug = () => "", name = () => "", wochenTag = "" } = {}) {
  const o = L(pr && pr.ergebnis && pr.ergebnis.optionen)[nr]; if (!o) return null;
  const p2 = { ...pr, ergebnis: { ...pr.ergebnis, optionen: [o] } }, karte = besterPlanSicht(p2.ergebnis, { name, fahrzeug, wochenTag });
  return karte && karte.art === "besser" ? { pr: p2, karte } : null;
}

/** Le message pour la feuille « Übernehmen » de l'app, ou null. */
export function sofortGeste(pr, sicht, { ruf }) {
  if (!sicht || !sicht.kannNehmen) return null;
  const g = gesteAus((sicht.pr || pr).ergebnis, sicht.karte, { ruf });
  return g ? { ...g, titel: `${sicht.titel}: ${sicht.karte.titel}`.slice(0, 120) } : null;
}
