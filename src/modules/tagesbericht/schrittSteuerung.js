// ============================================================
//  ZWILLING · STEUERUNG EINES SCHRITTS (M10-A9, 04.12, lot t8 ; concept §A « La Steuerung » : lignes « Ablauf et étape »
//  — ordre, condition de fin, action automatique — et « Einstufung »). Fichier NEUF (schalter.js n'est pas touché).
//  Clé CLIENT ET SERVEUR `zwilling:schritt_steuerung_1204` (read_from), en plus de `tagesbericht:netz` et de la Steuerung
//  (`zwilling:steuerung_1201`, la carte vit DANS « Steuerung des Netzes », Leitung seule).
//  AUS : rien n'est monté, rien n'est lu ; la Steuerung est l'écran d'hier à l'octet (banc md5).
//
//  QUATRE CHANGEMENTS, chacun : brouillon + motif → « Simulieren » (le jumeau rejoue les 4 dernières semaines réelles de CET
//  Ablauf, deux fois : tel qu'il est, puis changé — rien n'est écrit) → « Übernehmen » (seul geste qui écrit, versionné) →
//  « Zurücksetzen » (nouvelle version qui rétablit l'avant) :
//   · Reihenfolge (deux pas échangent leur place) et Einstufung (classe d'un Ablauf / d'un pas) : RPC neuves
//     netz_schritt_steuerung_pruefen / _anwenden / _zurueck / _lesen (20261204201000) ; le serveur juge la liste blanche ;
//   · Endbedingung (werte.schritt_ende) et Automatik (niveau par geste du pas) : le chemin EXISTANT de la Steuerung
//     (netz_steuerung_simulation_melden + netz_steuerung_anwenden ; ses versions, son « Zurücksetzen »).
//  PUR (hors le dépôt) : ni React, ni horloge. Ids et nombres, aucun nom de personne, aucune donnée de paie.
//  Fiche : docs/schalter/zwilling-schritt-steuerung-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DEMO } from "../../lib/storage.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { fehlerAus } from "./repository.js";
import { rejoue, werteVon, elementSchutz, stufeVon, AKTIONEN, tagPlus } from "../../lib/zwilling/reglerSimulation.js";
import { verlaufAusschnitt, verlaufBasis } from "./rejeuReglage.js";
import { KATALOG } from "../../lib/zwilling/katalog.js"; import { nrMax } from "../../lib/zwilling/katalogTor.js"; import { nurAnsehen } from "../../lib/planspielRecht1223.js";   // ADAPT-JUMEAU-2 lot 5

/** La LISTE FERMÉE des conditions de fin (décision du 04.12) : les 21 du catalogue, chacune à son pas — { "ablauf#nr": quelle }.
 *  Le serveur en garde la copie (netz_schritt_steuerung_ende_katalog, 20261204201000 ; banc : égalité clé par clé). */
export const ENDE_KATALOG = Object.freeze(Object.fromEntries(KATALOG.flatMap((m) => (m.schritte || []).filter((s) => s && s.ende)
  .map((s) => [`${m.id}#${s.nr}`, s.ende])).sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0))));

export const SCHRITT_STEUERUNG_SCHALTER = "zwilling:schritt_steuerung_1204";
/** Vrai seulement si `tagesbericht:netz` ET `zwilling:schritt_steuerung_1204` disent « an » ; toute erreur = AUS. */
export function schrittSteuerungAn() {
  try { return tagesberichtNetzAn() && schalterAn(SCHRITT_STEUERUNG_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x.filter(istObj) : []);
const TAG = /^\d{4}-\d{2}-\d{2}$/;
export const GRUND_MIN = 3;
export const GRUND_MAX = 300;
export const ARTEN = Object.freeze(["ordnung", "ende", "automatik", "einstufung"]);
export const KATEGORIEN = Object.freeze(["frei", "plan", "person", "signatur", "kunde", "geld", "unumkehrbar", "paie"]);
const RANG = (k) => (k === "paie" ? 3 : k === "geld" || k === "kunde" ? 2 : 0);

export const SCHRITT_TEXT = Object.freeze({
  titel: "Schritt steuern",
  was: "Reihenfolge, Endbedingung, Automatik und Einstufung eines Schritts. Jede Änderung wird zuerst mit den letzten vier echten Wochen dieses Ablaufs nachgespielt; erst „Übernehmen“ speichert sie — als neue Version, mit einem Klick zurücksetzbar.",
  art: { ordnung: "Reihenfolge", ende: "Endbedingung", automatik: "Automatik", einstufung: "Einstufung" },
  ungueltig: "Angabe ungültig.",
  gleich: "Das ist schon die geltende Einstellung.",
  unbekannt: "Dieser Schritt ist nicht (mehr) im Ablauf.",
  lohn: "Lohn bleibt Lohn: diese Einstufung senkt den Schutz nicht — darüber entscheidet ein Mensch.",
  geld: "Geld und Kunde bleiben geschützt: diese Einstufung senkt den Schutz nicht.",
  frei_bestaetigen: "„frei“ heißt: dieses Element läuft danach automatisch (Stufe 3), ohne Vorschlag und ohne Rückfrage. Bitte bestätigen.",
  automatik_schutz: "Geschützter Schritt: höchstens Stufe 1 (Lohn: 0).",
  nicht_gelesen: "Die letzten vier Wochen konnten nicht gelesen werden — keine Simulation möglich.",
  ende_kein_katalog: "Für diesen Schritt kennt der Katalog keine Endbedingung (nur die Bedingungen des Katalogs sind wählbar).",
  ende_nicht_nachgespielt: "Eine neue Endbedingung wird nicht nachgespielt (es gibt keine Geschichte dieser Fakten) — die Simulation zeigt nur, was sonst gleich bleibt.",
  ordnung_neu: "Die getauschten Schritte gelten danach als „geändert“: das Netz schlägt sie nur noch vor (höchstens Stufe 1), bis sie neu eingestuft sind.",
  ausschnitt: "Nachgespielt wird nur dieser Ablauf; Obergrenzen, die alle Abläufe teilen, werden hier nicht gerechnet.",
  zahlen_browser: "Berechnet vom Zwilling im Browser; die Stufen vorher → nachher sagt der Server (er prüft, schreibt aber nichts).",
  uebernommen: "Übernommen — neue Version",
  zurueck: "Zurückgesetzt — neue Version",
  kein_recht: "Nur die Geschäftsführung steuert das Netz.",
  aus: "Die Steuerung eines Schritts ist ausgeschaltet.",
  konflikt: "Inzwischen geändert — bitte neu laden und erneut simulieren.",
  ohne_simulation: "Ohne aktuelle Simulation keine Übernahme — bitte erneut „Simulieren“.",
  nicht_gespeichert: "Nicht gespeichert — bitte erneut versuchen.",
  gelesen_nicht: "Die Versionen konnten nicht geladen werden.",
  grund_fehlt: "Bitte einen Grund angeben (3–300 Zeichen).",
  demo: "Schritt steuern ist in der Demo nicht verfügbar.",
  verworfen: "Verworfen — nichts wurde geändert.",
});

/** La réponse d'erreur d'un dépôt ({ fehler, code }) en mots. */
export function schrittFehler(r) {
  const code = txt(r && r.code); const f = txt(r && r.fehler);
  if (code === "42501") return { text: nurAnsehen(SCHRITT_TEXT.kein_recht), gesperrt: true };
  if (code === "PT409") return { text: SCHRITT_TEXT.konflikt, neuLaden: true };
  if (code === "55000" && (r && r.simulation)) return { text: SCHRITT_TEXT.ohne_simulation };
  if (code === "55000") return { text: SCHRITT_TEXT.aus, gesperrt: true };
  if (code === "22023") return { text: f || SCHRITT_TEXT.ungueltig };
  return { text: f || SCHRITT_TEXT.nicht_gespeichert };
}

// ---- le dépôt (4 RPC de 20261204201000) ----
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancSchrittClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: SCHRITT_TEXT.demo, code: null };
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) { return fehlerAus(e, generisch); }
  const { data, error } = res || {};
  if (error) {
    const f = fehlerAus(error, generisch);
    const m = String(error.message || "");
    if (String(error.code) === "55000" && /Simulation/.test(m)) return { ...f, simulation: true };
    // 22023 : le refus du serveur EN MOTS (Schutz, Platz belegt …) — c'est la réponse que la Leitung doit lire
    return String(error.code) === "22023" && m ? { ...f, fehler: m } : f;
  }
  return data;
}
export const schrittRepository = Object.freeze({
  /** → { liste, ablaeufe: [{ id, version }], klassen: [{ art, element, kategorie, version, lebendig }] } */
  lesen() { return aufruf(SCHRITT_TEXT.gelesen_nicht, (s) => s.rpc("netz_schritt_steuerung_lesen", {})); },
  /** La simulation côté serveur : rien n'est écrit ; → { erlaubt, abgelehnt, grund, kennwort, stand, jetzt, dann, … } */
  pruefen({ entwurf } = {}) { return aufruf(SCHRITT_TEXT.nicht_gespeichert, (s) => s.rpc("netz_schritt_steuerung_pruefen", { p_entwurf: entwurf || {} })); },
  anwenden({ entwurf, grund, stand, ergebnis } = {}) {
    return aufruf(SCHRITT_TEXT.nicht_gespeichert, (s) => s.rpc("netz_schritt_steuerung_anwenden",
      { p_entwurf: entwurf || {}, p_grund: grund || null, p_stand: stand ?? null, p_ergebnis: ergebnis || null }));
  },
  /** Übernehmen d'une Endbedingung (liste fermée, au serveur) : écrit par la Steuerung existante avec la simulation annoncée. */
  ende({ ende, grund, version, simulation } = {}) {
    return aufruf(SCHRITT_TEXT.nicht_gespeichert, (s) => s.rpc("netz_schritt_steuerung_ende", { ...(ende || {}), p_grund: grund || null,
      p_version: version ?? null, p_simulation: simulation || null }));
  },
  zurueck({ version, grund } = {}) {
    return aufruf(SCHRITT_TEXT.nicht_gespeichert, (s) => s.rpc("netz_schritt_steuerung_zurueck", { p_version: version ?? null, p_grund: grund || null }));
  },
});

// ---- le brouillon ----
const modellVon = (modelle, id) => (Array.isArray(modelle) ? modelle : []).find((m) => m && m.id === id && !m.archiviert && !m.archiviert_am) || null;
const schrittVon = (m, nr) => (m && Array.isArray(m.schritte) ? m.schritte.find((s) => s && s.nr === nr) : null) || null;

/**
 * Le brouillon de l'écran → un changement jugé (comme le serveur le jugera ; le serveur reste la garde) :
 * { art, ablaufId, nr, …, server: le brouillon des RPC neuves | steuerung: { p_werte, p_stufen } } | { fehler }
 *  · ordnung   { ablaufId, nr, wert }            : les pas nr et wert échangent leur place
 *  · ende      { ablaufId, nr, quelle }          : la condition du catalogue de ce pas (ENDE_KATALOG) ou "" = aucune
 *  · automatik { ablaufId, nr, stufen: {aktion: 0–3 | ""} } : le niveau de chaque geste de ce pas (une ligne par geste)
 *  · einstufung { elementArt: ablauf|schritt, ablaufId, nr?, kategorie, bestaetigt }
 */
export function schrittAenderung(e, { verlauf = null, modelle = [] } = {}) {
  if (!istObj(e) || !ARTEN.includes(e.art)) return { fehler: SCHRITT_TEXT.ungueltig };
  const m = modellVon(modelle, e.ablaufId);
  if (!m) return { fehler: SCHRITT_TEXT.unbekannt };
  const nr = Number.isInteger(e.nr) ? e.nr : null;
  const element = `${m.id}#${nr}`;
  const werte = werteVon(verlauf && verlauf.einstellungen && verlauf.einstellungen.werte);
  if (e.art === "einstufung") {
    const art = e.elementArt === "schritt" ? "schritt" : "ablauf";
    if (art === "schritt" && !schrittVon(m, nr)) return { fehler: SCHRITT_TEXT.unbekannt };
    if (!KATEGORIEN.includes(e.kategorie)) return { fehler: SCHRITT_TEXT.ungueltig };
    const el = art === "schritt" ? element : m.id;
    const jetzt = verlauf ? elementSchutz(verlauf, werte, art, el) : null;
    if (RANG(e.kategorie) < RANG(jetzt)) return { fehler: RANG(jetzt) === 3 ? SCHRITT_TEXT.lohn : SCHRITT_TEXT.geld, abgelehnt: true };
    if (e.kategorie === "frei" && e.bestaetigt !== true) return { fehler: SCHRITT_TEXT.frei_bestaetigen, bestaetigen: true };
    return { art: "einstufung", ablaufId: m.id, nr: art === "schritt" ? nr : null, elementArt: art, element: el, kategorie: e.kategorie, alt: jetzt,
      server: { art: "einstufung", element_art: art, element: el, kategorie: e.kategorie, ...(e.kategorie === "frei" ? { bestaetigt: true } : {}) } };
  }
  const s = schrittVon(m, nr);
  if (!s) return { fehler: SCHRITT_TEXT.unbekannt };
  if (e.art === "ordnung") {
    const w = Number.isInteger(e.wert) ? e.wert : null;
    if (w === null || w < 1 || w > nrMax(m.id) || nr < 1 || nr > nrMax(m.id)) return { fehler: SCHRITT_TEXT.ungueltig };
    if (w === nr) return { fehler: SCHRITT_TEXT.gleich, gleich: true };
    if (!schrittVon(m, w)) return { fehler: SCHRITT_TEXT.unbekannt };
    return { art: "ordnung", ablaufId: m.id, nr, wert: w, server: { art: "ordnung", ablauf_id: m.id, nr, wert: w } };
  }
  if (e.art === "ende") {
    const quelle = txt(e.quelle); const wenn = "da";   // liste fermée : la condition du catalogue de CE pas (« da »), ou aucune
    if (quelle && quelle !== ENDE_KATALOG[element]) return { fehler: SCHRITT_TEXT.ende_kein_katalog, abgelehnt: true };
    const alt = istObj(werte.schritt_ende) ? werte.schritt_ende : {};
    const vorher = istObj(alt[element]) ? alt[element] : null;
    if ((!quelle && !vorher) || (vorher && quelle === txt(vorher.quelle) && wenn === (vorher.wenn === "weg" ? "weg" : "da"))) return { fehler: SCHRITT_TEXT.gleich, gleich: true };
    const neu = { ...alt };
    if (quelle) neu[element] = { quelle, wenn }; else delete neu[element];
    return { art: "ende", ablaufId: m.id, nr, element, alt: vorher, wert: quelle ? { quelle, wenn } : null, steuerung: { p_werte: { schritt_ende: neu }, p_stufen: [] },
      ende: { p_ablauf: m.id, p_nr: nr, p_quelle: quelle || null } };
  }
  // automatik : une ligne de niveau par geste changé (art schritt, l'élément « ablauf#nr »)
  const schutz = verlauf ? elementSchutz(verlauf, werte, "schritt", element) : null;
  const max = schutz === "paie" ? 0 : schutz ? 1 : 3;
  const zeilen = liste(verlauf && verlauf.stufen);
  const p = [];
  for (const aktion of AKTIONEN) {
    const v = istObj(e.stufen) ? e.stufen[aktion] : undefined;
    if (v === undefined || v === "" || v === null) continue;
    if (!Number.isInteger(v) || v < 0 || v > 3) return { fehler: SCHRITT_TEXT.ungueltig };
    if (v > max) return { fehler: SCHRITT_TEXT.automatik_schutz, abgelehnt: true };
    const ist = zeilen.find((z) => z.art === "schritt" && z.element === element && z.aktion === aktion);
    if (ist && ist.stufe === v) continue;
    p.push({ art: "schritt", element, aktion, stufe: v });
  }
  if (!p.length) return { fehler: SCHRITT_TEXT.gleich, gleich: true };
  return { art: "automatik", ablaufId: m.id, nr, element, schutz, wert: p, steuerung: { p_werte: {}, p_stufen: p } };
}

// ---- la simulation (le jumeau, au clic ; rien n'est écrit, rien n'est appelé ici) ----
/** Le verlauf d'un côté : les classes du serveur pour cet Ablauf (pruefen : jetzt / dann), et pour « ordnung » côté après les
 *  pas du modèle échangés (fonction, Frist). Copie : l'original n'est pas touché. */
export function verlaufSeite(verlauf, a, lage, nachher) {
  const schutz = { ...(istObj(verlauf.schutz) ? verlauf.schutz : {}) };
  for (const [k, w] of Object.entries(istObj(lage) ? lage : {})) if (istObj(w) && "schutz" in w) schutz[k] = w.schutz;
  let ablaeufe = verlauf.ablaeufe;
  if (nachher && a.art === "ordnung") {
    ablaeufe = liste(verlauf.ablaeufe).map((x) => (x.id !== a.ablaufId ? x : { ...x, schritte: liste(x.schritte).map((s) => {
      if (s.nr !== a.nr && s.nr !== a.wert) return s;
      const o = liste(x.schritte).find((y) => y.nr === (s.nr === a.nr ? a.wert : a.nr));
      return o ? { ...o, nr: s.nr } : s;
    }) }));
  }
  return { ...verlauf, schutz, ablaeufe };
}

/** Le réglage { werte, stufen } d'un côté (après : avec le changement Endbedingung / Automatik). */
export function einstellungSeite(verlauf, a, nachher) {
  const werte = werteVon(verlauf && verlauf.einstellungen && verlauf.einstellungen.werte);
  const stufen = liste(verlauf && verlauf.stufen).map((z) => ({ ...z }));
  if (!nachher || !a.steuerung) return { werte, stufen };
  const neuWerte = { ...werte, ...a.steuerung.p_werte };
  const neu = stufen.filter((z) => !a.steuerung.p_stufen.some((p) => p.art === z.art && p.element === z.element && p.aktion === z.aktion));
  return { werte: neuWerte, stufen: [...neu, ...a.steuerung.p_stufen.map((z) => ({ ...z }))] };
}

/** Les niveaux des gestes de cet Ablauf (pas concernés), avant → après, selon le jumeau (stufeVon, comme le moteur). */
function stufenWechsel(vA, eA, vN, eN, a) {
  const nrs = a.art === "ordnung" ? [a.nr, a.wert] : a.nr ? [a.nr] : liste((liste(vA.ablaeufe).find((x) => x.id === a.ablaufId) || {}).schritte).map((s) => s.nr);
  const out = [];
  for (const nr of nrs) {
    for (const aktion of AKTIONEN) {
      const x = stufeVon(vA, eA, { aktion, ablauf: a.ablaufId, nr }).stufe;
      const y = stufeVon(vN, eN, { aktion, ablauf: a.ablaufId, nr }).stufe;
      if (x !== y) out.push({ nr, aktion, alt: x, neu: y });
    }
  }
  return out;
}

/**
 * LE PLAN du rejeu (fil principal, léger) : les deux côtés de CET Ablauf (verlauf + réglage), prêts pour le jumeau — l'écran les
 * passe au Worker du lot R (src/modules/zwillingRechner : hors du fil principal, tué à la fin / à « Verwerfen » / au démontage).
 * → { stichtag, von, a, vA, eA, vN, eN, jobs: [avant, après] } | { fehler }
 */
export function schrittPlan(verlauf, a, pruefung = null, { takt = 15 } = {}) {
  if (!istObj(verlauf) || !TAG.test(txt(verlauf.stichtag))) return { fehler: SCHRITT_TEXT.nicht_gelesen, nichtGelesen: true };
  if (!a || a.fehler) return { fehler: (a && a.fehler) || SCHRITT_TEXT.ungueltig };
  const stichtag = verlauf.stichtag;
  const von = TAG.test(txt(verlauf.von)) ? verlauf.von : tagPlus(stichtag, -28);
  const basis = verlaufBasis(verlauf, a.ablaufId);
  const vA = verlaufSeite(basis, a, pruefung && pruefung.jetzt, false);
  const vN = verlaufSeite(basis, a, pruefung && pruefung.dann, true);
  const eA = einstellungSeite(verlauf, a, false);
  const eN = einstellungSeite(verlauf, a, true);
  const cut = (v) => verlaufAusschnitt(v, { art: "frist", ablaufId: a.ablaufId }).verlauf;
  return { stichtag, von, a, vA, eA, vN, eN,
    jobs: [{ verlauf: cut(vA), einstellung: eA, stichtag, takt }, { verlauf: cut(vN), einstellung: eN, stichtag, takt }] };
}

/** LE RÉSULTAT : le plan + les deux rejeux ({ summe, aktionen }) → ce que l'écran montre et ce qui part avec « Übernehmen ». */
export function schrittErgebnis(plan, ra, rn) {
  const { a, von, stichtag } = plan;
  const pro = Object.fromEntries(AKTIONEN.map((k) => [k, { alt: 0, neu: 0 }]));
  const altMap = new Map(ra.aktionen.map((x) => [x.schluessel, x]));
  let geaendert = 0;
  for (const x of ra.aktionen) if (pro[x.aktion]) pro[x.aktion].alt += 1;
  for (const x of rn.aktionen) {
    if (pro[x.aktion]) pro[x.aktion].neu += 1;
    const y = altMap.get(x.schluessel);
    if (!y || y.zustand !== x.zustand || y.stufe !== x.stufe) geaendert += 1;
    altMap.delete(x.schluessel);
  }
  geaendert += altMap.size;
  const stufen = stufenWechsel(plan.vA, plan.eA, plan.vN, plan.eN, a);
  const hinweise = [SCHRITT_TEXT.ausschnitt];
  if (a.art === "ende") hinweise.push(SCHRITT_TEXT.ende_nicht_nachgespielt);
  if (a.art === "ordnung") hinweise.push(SCHRITT_TEXT.ordnung_neu);
  const glocken = { alt: ra.summe.glocken.gesamt, neu: rn.summe.glocken.gesamt };
  const ueberfaellig = { alt: ra.summe.schritte.ueberfaellig_am_ende, neu: rn.summe.schritte.ueberfaellig_am_ende };
  const ergebnis = { von, stichtag, art: a.art, gesten_geaendert: geaendert, glocken_alt: glocken.alt, glocken_neu: glocken.neu,
    ueberfaellig_alt: ueberfaellig.alt, ueberfaellig_neu: ueberfaellig.neu, stufen_geaendert: stufen.length };
  return { von, stichtag, art: a.art, gesten: { geaendert, pro_aktion: pro }, glocken, ueberfaellig, stufen, hinweise, ergebnis };
}

/** LE REJEU d'un tenant (bancs) : plan → deux rejeux → résultat. L'écran passe par le Worker (zwillingRechnen). */
export function schrittRejeu(verlauf, a, pruefung = null, opts = {}) {
  const plan = schrittPlan(verlauf, a, pruefung, opts);
  if (plan.fehler) return plan;
  let ra; let rn;
  try { [ra, rn] = plan.jobs.map((j) => rejoue(j.verlauf, j.einstellung, { stichtag: j.stichtag, takt: j.takt })); }
  catch { return { fehler: SCHRITT_TEXT.nicht_gelesen, nichtGelesen: true }; }
  return schrittErgebnis(plan, ra, rn);
}

/** Le résumé qui part avec netz_steuerung_simulation_melden (Endbedingung / Automatik) : + l'empreinte du verlauf simulé. */
export const steuerungErgebnis = (r, verlauf) => ({ ...r.ergebnis, verlauf_stand: verlauf && verlauf.stand, verlauf_tage: (verlauf && verlauf.tage) ?? 28 });

/** Ce que change le brouillon, en une ligne. */
export function aenderungText(a, { modelle = [] } = {}) {
  if (!a || a.fehler) return "";
  const m = modellVon(modelle, a.ablaufId);
  const wo = `${m && m.name ? txt(m.name) : a.ablaufId}${a.nr ? ` · Schritt ${a.nr}` : ""}`;
  if (a.art === "ordnung") return `Reihenfolge · ${wo} ↔ Schritt ${a.wert}`;
  if (a.art === "ende") return `Endbedingung · ${wo}: ${a.alt ? `${a.alt.quelle} (${a.alt.wenn || "da"})` : "keine"} → ${a.wert ? `${a.wert.quelle} (${a.wert.wenn})` : "keine"}`;
  if (a.art === "automatik") return `Automatik · ${wo}: ${a.wert.map((z) => `${z.aktion} ${z.stufe}`).join(", ")}`;
  return `Einstufung · ${wo}: ${a.alt || "nicht eingestuft"} → ${a.kategorie}`;
}

/** L'historique des versions (netz_schritt_steuerung_lesen), en mots ; « Zurücksetzen » là où la version « gilt ». */
export function schrittVersionZeilen(antwort) {
  const r = istObj(antwort) ? antwort : {};
  return liste(r.liste).map((v) => ({
    version: v.version, feld: SCHRITT_TEXT.art[v.feld] || v.feld, art: v.art === "zurueck" ? "Zurückgesetzt" : "Übernommen",
    element: txt(v.element), zurueckAuf: v.zurueck_auf ?? null, grund: txt(v.grund), am: txt(v.geaendert_am),
    von: v.von_ich ? "ich" : "Leitung", kannZurueck: v.gilt === true,
  }));
}
