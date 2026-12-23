// ============================================================
//  NETZ · « ALLES AUF STUFE 3 AUSSER LOHN UND GELD » (lot T14, M10-A3 04.12) — la clé, le dépôt, la vue pure. Fichier NEUF.
//  Décision de la propriétaire (04.12) : « Tout doit se faire le plus automatique possible, au niveau 3. Sauf la paie. » ;
//  l'argent reste ≤ 1 ; la paie est classée PAR ÉTAPE (seules les étapes Lohn restent au niveau 1).
//  Clé SERVEUR ET CLIENT `netz:stufe3_vorschlag_1204` (read_from), en plus de `tagesbericht:netz` ; profil Leitung seulement
//  (le juge de la Steuerung ; au serveur : netz_steuerung_leitung → 42501).
//  AUS : rien n'est monté, rien n'est lu. AN : la carte ne lit RIEN avant le clic « Vorschlag laden ».
//  Le serveur fait foi (20261204200320) : la LISTE vient de netz_stufe3_vorschlag() ; « Übernehmen » la fait RECALCULER
//  par le serveur (le client n'envoie aucune ligne) et l'écrit par le chemin existant de la Steuerung (une version) ;
//  « Zurücksetzen » = netz_stufe3_vorschlag_zuruecksetzen (la descente exacte des lignes reprises, une version). Le jumeau (rejeu des 4 dernières semaines) n'écrit jamais.
//  Aucune donnée de paie : ids d'Ablauf / d'étape / de signal, niveaux et motifs seulement.
//  Fiche : docs/schalter/netz-stufe3-vorschlag-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { istProfil, istAdmin } from "../../lib/roles.js";
import { DEMO } from "../../lib/storage.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { fehlerAus } from "./repository.js";
import { GLOCKE_TEXT } from "./netzVorschlaege.js";   // M40-T14F (fusion, porte visuelle) : le nom lisible d'une Glocke, déjà montré par l'écran des propositions
import { lesbarerName } from "./netzCockpit.js";      import { nurAnsehen } from "../../lib/planspielRecht1223.js";   // M40-T14F : le repli lisible commun du jumeau (jamais l'id brut)

export const STUFE3_VORSCHLAG_SCHALTER = "netz:stufe3_vorschlag_1204";
export const PAIE_SCHRITT_SCHALTER = "netz:paie_schritt_1204";
export const GRUND_PRAEFIX = "Stufe-3-Vorschlag: ";
export const VORSCHLAG_GRUND_MIN = 3;
export const VORSCHLAG_GRUND_MAX = 280;
export const VORSCHLAG_LISTE = 12;   // lignes montrées par liste ; le reste : « und n weitere »

/** Vrai seulement si `tagesbericht:netz` ET `netz:stufe3_vorschlag_1204` disent « an » ; toute erreur = AUS. */
export function stufe3VorschlagAn() {
  try { return tagesberichtNetzAn() && schalterAn(STUFE3_VORSCHLAG_SCHALTER) === true; } catch { return false; }
}
/** La garde PAR RÔLE côté client (le serveur rejuge : 42501) : profil Leitung seulement. */
export function stufe3VorschlagDarf(drole) {
  try { return istProfil(drole) && istAdmin(drole) === true; } catch { return false; }
}

export const STUFE3_TEXT = Object.freeze({
  titel: "Alles auf Stufe 3 außer Lohn und Geld",
  was: "Das Netz soll so viel wie möglich allein erledigen. Lohn-Schritte und Geld bleiben auf Stufe 1: das Netz schlägt vor, ein Mensch entscheidet. Hier siehst du, was noch unter Stufe 3 steht — und kannst es nach einer Simulation übernehmen.",
  laden: "Vorschlag laden",
  neu_laden: "Neu laden",
  zu: "Schließen",
  nicht_gelesen: "nicht gelesen",
  gelesen_nicht: "Der Vorschlag konnte nicht gelesen werden — nichts wurde geändert.",
  demo: "Der Vorschlag ist in der Demo nicht verfügbar.",
  nichts: "Schon so eingestellt: außer Lohn und Geld steht keine Zeile unter Stufe 3.",
  grund: "Grund (Pflicht, 3–280 Zeichen)",
  grund_fehlt: "Bitte einen Grund angeben (mindestens 3 Zeichen).",
  simulieren: "Simulieren",
  abbrechen: "Abbrechen",
  rechnet: "Die letzten vier Wochen werden nachgespielt …",
  abgebrochen: "Abgebrochen — nichts wurde geändert.",
  simuliert: "Simuliert: vier Wochen nachgespielt. Prüfe den Unterschied, dann „Übernehmen“.",
  simuliert_titel: "Was sich in vier Wochen geändert hätte",
  sim_nicht: "Die Simulation konnte nicht gelesen werden — ohne Simulation keine Übernahme.",
  uebernehmen: "Übernehmen",
  erst_simulieren: "Erst simulieren.",
  uebernommen: "Übernommen — neue Version",
  zuruecksetzen: "Zurücksetzen",
  zurueck_ok: "Zurückgesetzt — neue Version",
  zurueck_frage: "Die Zeilen des Vorschlags auf den Stand davor zurücksetzen?",
  zurueck_nichts: "Nichts zurückzusetzen: seit der Übernahme wurde die Steuerung schon geändert.",
  kein_recht: "Nur die Leitung kann den Vorschlag sehen und übernehmen.",
  aus: "Der Vorschlag ist ausgeschaltet — nichts wurde geändert.",
  entscheidung_fehlt: "Erst muss die Entscheidung „Stufe 3 für alle Abläufe“ gelten — nichts wurde geändert.",
  konflikt: "Die Einstellungen wurden inzwischen geändert — der Vorschlag wurde neu geladen. Bitte erneut simulieren.",
  ohne_simulation: "Ohne aktuelle Simulation keine Übernahme — bitte erneut simulieren.",
  nicht_gespeichert: "Nicht gespeichert — bitte erneut versuchen.",
  jumeau: "Die Simulation schreibt nichts. Erst „Übernehmen“ schreibt — als neue Version, mit „Zurücksetzen“ in einem Klick.",
  grundeinstellung: "Die Grundeinstellung steht unter Stufe 3 oder der Testbetrieb läuft. Das ändert dieser Vorschlag nicht (Steuerung › Global).",
  paie_aus: "Lohn wird noch je Ablauf eingestuft (nicht je Schritt): ein Ablauf mit einem Lohn-Schritt bleibt ganz auf Stufe 1.",
});
export const GRUND_TEXT = Object.freeze({
  lohn: "Lohn — bleibt auf Stufe 1, ein Mensch entscheidet",
  geld: "Geld — bleibt auf Stufe 1, ein Mensch entscheidet",
  kunde: "Kunde / Rechnung — bleibt auf Stufe 1, ein Mensch entscheidet",
  neu: "Noch nicht eingestuft — bleibt auf Stufe 1, bis die Leitung einstuft",
  aus: "Von Hand ausgeschaltet (Stufe 0) — bleibt aus",
  kennung: "Zeile mit Kennung — nur in der Steuerung",
});
const AKTION = Object.freeze({ alle: "alle Gesten", starten: "Starten", schliessen: "Schließen", weitergeben: "Weitergeben", erinnern: "Erinnern" });
const ART = Object.freeze({ ablauf: "Ablauf", schritt: "Schritt", signal: "Signal" });

let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancStufe3ClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: STUFE3_TEXT.demo, code: null, sql: "" };
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) { return { ...fehlerAus(e, generisch), sql: "" }; }
  const { data, error } = res || {};
  if (error) return { ...fehlerAus(error, generisch), sql: String(error.code ?? ""), roh: String(error.message || "") };
  return data;
}

export const stufe3Repository = Object.freeze({
  /** LECTURE de la proposition (liste blanche du serveur). → { version, stand, stufen, aenderungen, bleibt, zaehlung, … } | { fehler } */
  lesen() { return aufruf(STUFE3_TEXT.gelesen_nicht, (s) => s.rpc("netz_stufe3_vorschlag", {})); },
  /** « Übernehmen » : l'empreinte de la proposition vue, le motif, la version simulée, la simulation annoncée — AUCUNE ligne. */
  uebernehmen({ stand, grund, version, simulation } = {}) {
    if (!simulation) return Promise.resolve({ fehler: STUFE3_TEXT.ohne_simulation, code: "55000", sql: "55000", roh: "Simulation" });
    return aufruf(STUFE3_TEXT.nicht_gespeichert, (s) => s.rpc("netz_stufe3_vorschlag_uebernehmen",
      { p_stand: stand ?? null, p_grund: grund || null, p_version: version ?? null, p_simulation: simulation }));
  },
  /** « Zurücksetzen » : la descente exacte de la dernière proposition reprise (une version ; sans simulation, c'est une descente). */
  zuruecksetzen({ grund, version } = {}) {
    return aufruf(STUFE3_TEXT.nicht_gespeichert, (s) => s.rpc("netz_stufe3_vorschlag_zuruecksetzen", { p_grund: grund || null, p_version: version ?? null }));
  },
  /** LECTURE de la classe du juge par Ablauf et par étape (clé netz:paie_schritt_1204 ; ids, numéros, classes). */
  klassen() { return aufruf(STUFE3_TEXT.gelesen_nicht, (s) => s.rpc("netz_paie_schritt_klassen", {})); },
});

/** Une erreur du serveur, en mots. → { text, neuLaden, gesperrt } */
export function stufe3Fehler(r) {
  const sql = String((r && r.sql) || ""); const roh = String((r && r.roh) || "");
  if (sql === "42501") return { text: nurAnsehen(STUFE3_TEXT.kein_recht), neuLaden: false, gesperrt: true };
  if (sql === "PT409") return { text: STUFE3_TEXT.konflikt, neuLaden: true, gesperrt: false };
  if (sql === "55000" && /Simulation/.test(roh)) return { text: STUFE3_TEXT.ohne_simulation, neuLaden: false, gesperrt: false };
  if (sql === "55000" && /Entscheidung/.test(roh)) return { text: STUFE3_TEXT.entscheidung_fehlt, neuLaden: false, gesperrt: true };
  if (sql === "55000") return { text: STUFE3_TEXT.aus, neuLaden: false, gesperrt: true };
  if (sql === "22023" && /Grund/.test(roh)) return { text: STUFE3_TEXT.grund_fehlt, neuLaden: false, gesperrt: false };
  if (sql === "22023" && /Keine Änderung/.test(roh)) return { text: STUFE3_TEXT.nichts, neuLaden: true, gesperrt: false };
  if (sql === "22023" && /Nichts zurückzusetzen/.test(roh)) return { text: STUFE3_TEXT.zurueck_nichts, neuLaden: true, gesperrt: false };
  return { text: (r && typeof r.fehler === "string" && r.fehler) || STUFE3_TEXT.nicht_gespeichert, neuLaden: false, gesperrt: false };
}

const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : 0);
const ganz = (x) => (Number.isInteger(x) ? x : null);

/** La réponse du serveur est-elle lisible ? (sinon : « nicht gelesen », jamais « en ordre ») */
export function vorschlagLesbar(a) {
  return istObj(a) && a.an === true && Number.isInteger(a.version) && typeof a.stand === "string" && /^[0-9a-f]{32}$/.test(a.stand)
    && Array.isArray(a.stufen) && Array.isArray(a.aenderungen) && Array.isArray(a.bleibt) && istObj(a.zaehlung)
    && a.stufen.length === a.aenderungen.length
    && a.stufen.every((z) => istObj(z) && typeof z.art === "string" && typeof z.element === "string" && typeof z.aktion === "string" && z.stufe === 3);
}

/** Le nom lisible d'un élément (id seulement s'il n'y a pas de modèle). */
export function elementText(art, element, modelle = []) {
  if (element == null) return ART[art] || "";
  // M40-T14F (fusion T14, relecture-2 §14 : ids bruts à l'écran) : la Glocke par son nom (GLOCKE_TEXT) ; l'Ablauf par le nom de son
  // modèle (sinon lesbarerName) ; l'étape avec son TITRE lu dans le modèle quand il y est. Un signal sans nom connu : tel quel.
  if (art === "signal") {
    const typ = String(element).startsWith("glocke:") ? String(element).slice(7) : null;
    return typ && GLOCKE_TEXT[typ] ? `${ART.signal} „${GLOCKE_TEXT[typ].ereignis}“` : `${ART.signal} ${element}`;
  }
  const [aid, nr] = String(element).split("#");
  const m = (Array.isArray(modelle) ? modelle : []).find((x) => x && x.id === aid);
  const name = m && typeof m.name === "string" && m.name ? m.name : lesbarerName(aid);
  if (art !== "schritt") return name;
  const st = m && Array.isArray(m.schritte) ? m.schritte.find((x) => x && String(x.nr) === String(nr)) : null;
  const titel = st && typeof st.titel === "string" && st.titel.trim() ? st.titel.trim() : "";
  return `${name} · ${ART.schritt} ${nr}${titel ? `: ${titel}` : ""}`;
}

/** Le brouillon de la Steuerung qui correspond à la liste du serveur : { werte: {}, stufen: { "art|element|aktion": 3 } }. */
export function vorschlagEntwurf(a) {
  const stufen = {};
  for (const z of (a && Array.isArray(a.stufen) ? a.stufen : [])) stufen[`${z.art}|${z.element}|${z.aktion}`] = 3;
  return { werte: {}, stufen };
}

/** La liste simulée (brouillon évalué contre le verlauf) est-elle EXACTEMENT celle du serveur ? */
export function gleicheListe(pStufen, stufen) {
  const k = (l) => (Array.isArray(l) ? l : []).map((z) => `${z.art}|${z.element}|${z.aktion}|${z.stufe}`).sort().join("\n");
  return k(pStufen) === k(stufen);
}

/** La vue de la carte, pure : phrases et lignes. `a` = réponse lisible de netz_stufe3_vorschlag. */
export function vorschlagSicht(a, { modelle = [], max = VORSCHLAG_LISTE } = {}) {
  if (!vorschlagLesbar(a)) return null;
  const z = a.zaehlung;
  const zeile = (x) => ({
    key: `${x.art}|${x.element}|${x.aktion}`,
    text: `${elementText(x.art, x.element, modelle)} · ${AKTION[x.aktion] || x.aktion}`,
  });
  const hoch = a.aenderungen.map((x) => ({ ...zeile(x), von: ganz(x.von), auf: 3 }));
  const bleibt = a.bleibt.filter(istObj).map((x) => ({ ...zeile(x), stufe: ganz(x.stufe), grund: GRUND_TEXT[x.grund] || GRUND_TEXT.neu, art: x.grund }));
  const g = istObj(a.grundeinstellung) ? a.grundeinstellung : {};
  const std = istObj(g.stufen_standard) ? Object.values(g.stufen_standard) : [];
  const grundUnter3 = g.testmodus === true || (typeof g.stufe_max === "number" && g.stufe_max < 3) || std.some((v) => typeof v === "number" && v < 3);
  const sch = istObj(a.schalter) ? a.schalter : {};
  const letzte = istObj(a.letzte) && Number.isInteger(a.letzte.version) && Number.isInteger(a.letzte.vorher) ? a.letzte : null;
  return {
    anzahl: hoch.length,
    satz: hoch.length
      ? `${hoch.length} ${hoch.length === 1 ? "Zeile kann" : "Zeilen können"} auf Stufe 3 steigen.`
      : STUFE3_TEXT.nichts,
    zaehlung: `Schritte im Katalog: ${zahl(z.schritte)} · heute auf Stufe 3: ${zahl(z.jetzt_3)} · Lohn (Stufe 1): ${zahl(z.lohn)} · Geld (Stufe 1): ${zahl(z.geld) + zahl(z.kunde)} · noch nicht eingestuft: ${zahl(z.neu)} · frei, aber unter Stufe 3: ${zahl(z.frei_unter_3)}`,
    hoch: hoch.slice(0, max), hochWeitere: Math.max(0, hoch.length - max),
    bleibt: bleibt.slice(0, max), bleibtWeitere: Math.max(0, bleibt.length - max),
    grundUnter3, paieJeSchritt: sch.paie_schritt === true,
    zurueck: letzte && letzte.gilt === true ? { version: letzte.vorher, von: letzte.version } : null,
  };
}
export const weitere = (n) => (n > 0 ? `und ${n} weitere` : "");
export const grundGueltig = (g) => { const t = String(g || "").trim(); return t.length >= VORSCHLAG_GRUND_MIN && t.length <= VORSCHLAG_GRUND_MAX; };
