// ============================================================
//  NETZ · « ALLES AUF STUFE 3 AUSSER LOHN UND GELD » (M10, 04.12, lot T14 ; clé CLIENT ET SERVEUR netz:stufe3_vorschlag_1204,
//  serveur : + netz:paie_schritt_1204 ; 20261204200300). Fichier NEUF (schalter.js n'est pas touché).
//  Décision de la propriétaire : « Tout doit se faire le plus automatique possible, au niveau 3. Sauf la paie. » — la paie
//  classée par étape, l'argent ≤ 1 ; restent ≤ 1 : Lohn, Geld, Unterschrift, nicht umkehrbar, extra (et tout élément « neu »).
//  UNE PROPOSITION, PAS UNE ÉCRITURE : le serveur la calcule (netz_stufe3_vorschlag, lecture, Leitung) ; l'écran la rejoue dans le
//  jumeau (4 semaines réelles) et l'annonce (netz_steuerung_simulation_melden : réglages {}, les lignes de la proposition) ;
//  « Übernehmen » (netz_stufe3_uebernehmen : Leitung, motif, version, simulation de CE changement, garde-fou de chaque étape —
//  au serveur) ; « Zurücksetzen » (netz_stufe3_zurueck : un clic, les niveaux d'avant reviennent à l'octet).
//  AUS : rien n'est monté, rien n'est lu, rien n'est appelé. Le serveur est la garde (55000 / 42501 / PT409 / 22023).
//  Ce fichier : la clé, les textes, les fonctions PURES de l'écran, le dépôt. Aucun nom de personne, aucune donnée de paie.
//  Fiche : docs/schalter/netz-paie-schritt-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DEMO } from "../../lib/storage.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { fehlerAus } from "./repository.js";

export const STUFE3_SCHALTER = "netz:stufe3_vorschlag_1204";
/** Vrai seulement si `tagesbericht:netz` ET `netz:stufe3_vorschlag_1204` disent « an » ; toute erreur = AUS. */
export function netzStufe3An() {
  try { return tagesberichtNetzAn() && schalterAn(STUFE3_SCHALTER) === true; } catch { return false; }
}

const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const ganz = (x) => (Number.isInteger(x) ? x : 0);

export const STUFE3_TEXT = Object.freeze({
  titel: "Alles auf Stufe 3 außer Lohn und Geld",
  was: "Ein Vorschlag des Servers: jeder Schritt läuft automatisch (Stufe 3) — außer Lohn, Geld, Unterschrift, nicht Umkehrbares und Sonderfälle. Diese bleiben auf Stufe 1: das Netz schlägt vor, ein Mensch entscheidet.",
  aus: "„Alles auf Stufe 3“ ist ausgeschaltet.",
  kein_recht: "Nur die Geschäftsführung übernimmt diesen Vorschlag.",
  nicht_gelesen: "Der Vorschlag konnte nicht gelesen werden.",
  nichts: "Kein Schritt kann auf Stufe 3 — nichts zu übernehmen.",
  aktiv: "Gilt seit Version",
  simuliert: "Simuliert: vier Wochen nachgespielt — nichts gespeichert. Prüfe den Unterschied, dann „Übernehmen“.",
  sim_fehlt: "Erst simulieren — Übernehmen braucht die Simulation genau dieses Vorschlags.",
  grund_fehlt: "Bitte gib einen Grund an (3–300 Zeichen).",
  konflikt: "Inzwischen geändert — neu geladen. Bitte erneut simulieren.",
  sim_alt: "Ohne aktuelle Simulation keine Übernahme — bitte erneut „Simulieren“.",
  uebernommen: "Übernommen — neue Version",
  zurueck: "Zurückgesetzt — die Stufen von vorher gelten wieder. Neue Version",
  nicht_gespeichert: "Nicht gespeichert — bitte erneut versuchen.",
  verlauf_fehlt: "Die letzten vier Wochen sind nicht geladen — keine Simulation möglich.",
  stufen_aus: "Stufen 2 und 3 sind am Server noch nicht freigeschaltet: übernommen gilt höchstens Stufe 1.",
});

/** Pourquoi une étape reste sur Stufe 1 (le grund du serveur) → le mot de l'écran. */
export const GRUND_TEXT = Object.freeze({
  lohn: "Lohn", geld: "Geld", unterschrift: "Unterschrift", irreversibel: "nicht umkehrbar", extra: "extra",
  neu: "noch nicht eingestuft", schutz: "Schutz", aus: "von der Leitung ausgeschaltet",
});
const GRUND_REIHE = ["lohn", "geld", "unterschrift", "irreversibel", "extra", "neu", "schutz", "aus"];

/** La réponse de netz_stufe3_vorschlag → l'état de l'écran ; null si illisible ; { aus: true } si la clé serveur est AUS. */
export function vorschlagLesen(antwort) {
  if (!istObj(antwort)) return null;
  if (antwort.aus === true) return { aus: true };
  if (antwort.an !== true || !istObj(antwort.anzahl) || !Array.isArray(antwort.zeilen) || !Array.isArray(antwort.bleiben)) return null;
  return antwort;
}

/** Les chiffres de l'écran : [{ key, text }] — combien montent, combien restent et pourquoi, les Abläufe. */
export function vorschlagZeilen(v) {
  if (!v || v.aus) return [];
  const n = v.anzahl;
  const z = [];
  z.push({ key: "auf3", text: `${ganz(n.auf_3)} von ${ganz(n.schritte)} Schritten laufen auf Stufe 3 (davon neu: ${ganz(n.steigen)}, schon auf 3: ${ganz(n.schon_3)})` });
  const gr = GRUND_REIHE.filter((g) => ganz(n[g]) > 0).map((g) => `${GRUND_TEXT[g]} ${ganz(n[g])}`);
  z.push({ key: "bleiben", text: `${ganz(n.bleiben)} Schritte bleiben auf Stufe 1${gr.length ? ` — ${gr.join(", ")}` : ""}` });
  z.push({ key: "ablaeufe", text: `Abläufe: ${ganz(n.ablaeufe_ganz_3)} ganz auf 3, ${ganz(n.ablaeufe_teil_3)} gemischt, ${ganz(n.ablaeufe_ohne_3)} ohne Stufe 3` });
  return z;
}

/** Les étapes qui restent, groupées par raison (l'ordre de l'écran) : [{ grund, text, schritte: ["Ablauf · n"] }]. */
export function bleibenGruppen(v, modelle = []) {
  if (!v || v.aus) return [];
  const name = new Map((Array.isArray(modelle) ? modelle : []).filter(istObj).map((m) => [m.id, m.name]));
  const g = new Map();
  for (const b of v.bleiben) {
    if (!istObj(b)) continue;
    if (!g.has(b.grund)) g.set(b.grund, []);
    g.get(b.grund).push(`${name.get(b.ablauf_id) || b.ablauf_id} · ${b.nr}`);
  }
  return GRUND_REIHE.filter((x) => g.has(x)).map((x) => ({ grund: x, text: GRUND_TEXT[x], schritte: g.get(x) }));
}

/** Le changement à rejouer dans le jumeau : les réglages en vigueur + les lignes de la proposition (le même effet que la décision :
 *  une étape à 3, après les plafonds ; un 0 et une ligne de signal gardent la main). → { alt, neu, p_werte, p_stufen } */
export function vorschlagEntwurf(verlauf, v) {
  const werte = istObj(verlauf && verlauf.einstellungen) && istObj(verlauf.einstellungen.werte) ? verlauf.einstellungen.werte : {};
  const altStufen = Array.isArray(verlauf && verlauf.stufen) ? verlauf.stufen : [];
  const stufen = altStufen.map((z) => ({ ...z }));
  for (const p of v.zeilen) {
    const i = stufen.findIndex((z) => z.art === p.art && z.element === p.element && z.aktion === p.aktion);
    if (i >= 0) stufen[i] = { ...stufen[i], stufe: p.stufe }; else stufen.push({ ...p });
  }
  return { alt: { werte, stufen: altStufen }, neu: { werte, stufen }, p_werte: {}, p_stufen: v.zeilen };
}

/** Une erreur du dépôt → { text, gesperrt, neuLaden }. PT409 arrive en 40001 (fehlerAus). */
export function stufe3Fehler(r) {
  const code = String((r && r.code) || ""); const f = String((r && r.fehler) || "");
  if (code === "42501") return { text: STUFE3_TEXT.kein_recht, gesperrt: true, neuLaden: false };
  if (code === "PT409" || code === "40001") return { text: STUFE3_TEXT.konflikt, gesperrt: false, neuLaden: true };
  if (code === "55000" && (r.simulation === true || /Simulation/.test(f))) return { text: STUFE3_TEXT.sim_alt, gesperrt: false, neuLaden: false };
  if (code === "55000") return { text: f && /geld_stufe1/.test(f) ? f : STUFE3_TEXT.aus, gesperrt: !/geld_stufe1/.test(f), neuLaden: false };
  if (code === "22023") return { text: f || STUFE3_TEXT.nicht_gespeichert, gesperrt: false, neuLaden: true };
  return { text: f || STUFE3_TEXT.nicht_gespeichert, gesperrt: false, neuLaden: false };
}

// ---- le dépôt ----
const LESEN_NICHT = "Der Vorschlag konnte nicht gelesen werden.";
export const STUFE3_DEMO_TEXT = "„Alles auf Stufe 3“ ist in der Demo nicht verfügbar.";
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancStufe3ClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: STUFE3_DEMO_TEXT, code: null };
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) { return fehlerAus(e, generisch); }
  const { data, error } = res || {};
  if (error) {
    const f = fehlerAus(error, generisch);
    return String(error.code) === "55000" && /Simulation/.test(String(error.message || "")) ? { ...f, simulation: true } : f;
  }
  return data;
}

export const stufe3Repository = Object.freeze({
  /** → la proposition (netz_stufe3_vorschlag) | { aus: true } | { fehler, code } */
  vorschlag() { return aufruf(LESEN_NICHT, (s) => s.rpc("netz_stufe3_vorschlag", {})); },
  /** Übernehmen : motif, version des réglages lue avec la proposition, simulation annoncée de CE changement. */
  uebernehmen({ grund, version, simulation } = {}) {
    if (!simulation) return Promise.resolve({ fehler: STUFE3_TEXT.sim_fehlt, code: "55000", simulation: true });
    return aufruf(STUFE3_TEXT.nicht_gespeichert, (s) => s.rpc("netz_stufe3_uebernehmen", { p_grund: grund || null, p_version: version ?? null, p_simulation: simulation }));
  },
  /** Zurücksetzen : un clic (motif, version) — les niveaux d'avant reviennent. */
  zurueck({ grund, version } = {}) {
    return aufruf(STUFE3_TEXT.nicht_gespeichert, (s) => s.rpc("netz_stufe3_zurueck", { p_grund: grund || null, p_version: version ?? null }));
  },
  /** La classe par étape du juge du serveur (netz_paie_schritt_klassen, lot T10/T14) → la réponse brute ({ aus } sous AUS). */
  klassen() { return aufruf(LESEN_NICHT, (s) => s.rpc("netz_paie_schritt_klassen", {})); },
});
