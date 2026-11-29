// ============================================================
//  TAGESBERICHT · E4 · ZIELGESPRÄCH — LA PORTE CLIENT (25.11.2026 ; serveur 20261125300000_tagesbericht_zielgespraech.sql,
//  clé tagesbericht:zielgespraech EN PLUS de tagesbericht:modul et tagesbericht:ziele). Fichier à part de repository.js
//  (liste fermée des RPC de la Stufe A et de E au banc repository.test.js). Mêmes règles : la forme du serveur, ou
//  `{ fehler, code }` (jamais une exception). En démo : une petite démo en mémoire (données INVENTÉES, aucun nom réel),
//  qui suit les mêmes règles visibles (préparation privée jusqu'à « freigeben », protocole fermé, réponse en 14 jours).
//    · lesen({ profil })      → { heute, profil_id, darf_planen, gespraeche:[Gespraech] }   (soi, ou leitung)
//    · uebersicht()           → { heute, darf_planen, personen:[{ profil_id, letztes, naechstes, status }] }   (leitung)
//    · schreiben(op)          → Gespraech   (op : planen · verschieben · absagen · vorbereiten · freigeben · protokoll ·
//                                            abschliessen · bestaetigen · stellungnahme)
//  Conflit de version : le serveur lève PT409, rendu ici en KONFLIKT_CODE (fehlerAus ci-dessous).
//  Aucune note, aucun classement, aucun lien avec une rémunération ; aucun import d'un autre module métier.
// ============================================================
import { demoAktiv, fehlerAus as fehlerAusBasis, demoStoerungAntwort, KONFLIKT_CODE } from "./repository.js";
import { demoStoerung } from "./demo.js";
import { FRIST_TAGE, PROTOKOLL_SCHLUESSEL, plusTage, protokollFehler, protokollLeer } from "./zielgespraech.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { tagesberichtZielgespraechAn } from "./schalter.js"; import { heuteIso } from "../../lib/dates.js";

const NICHT = "Zielgespräche konnten nicht geladen werden.";
const GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";

/** Le serveur dit « version dépassée » par PT409 (HTTP 409, jamais rejoué — règle de la maison 20261021225500, FIX6) :
 *  pour les écrans, c'est le conflit habituel (KONFLIKT_CODE). Le reste suit la porte de la Stufe A. */
export function fehlerAus(error, generisch) {
  const e = error && String(error.code || "") === "PT409" ? { ...error, code: KONFLIKT_CODE, message: error.message } : error;
  return fehlerAusBasis(e, generisch);
}

let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison, chargé au premier appel). */
export function _bancZielgespraechClientSetzen(c) { bancClient = c || null; }
async function aufruf(generisch, rufen) {
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) {
    return fehlerAus(e, generisch);
  }
  const { data, error } = res || {};
  if (error) return fehlerAus(error, generisch);
  return data;
}

// ---- démo en mémoire (inventée) ------------------------------------------------------------------------------
const DEMO_ICH = "demo-person";
let demoWelt = null;
const heuteDemo = heuteIso;   // M3 c3ox (29.11) : le JOUR DE BERLIN (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
function welt() {
  if (!demoWelt) demoWelt = { gespraeche: [] };
  return demoWelt;
}
/** Bancs : remettre la démo à zéro. */
export function _demoZielgespraechZuruecksetzen() { demoWelt = null; }
const fehler = (text, code = "22023") => ({ fehler: text, code });
function demoJson(g, ich) {
  const heute = heuteDemo();
  return {
    id: g.id, profil_id: g.profil_id, datum: g.datum, termin_ref: g.termin_ref || null, status: g.status, version: g.version,
    vorbereitet: !!g.freigegeben_am, freigegeben_am: g.freigegeben_am || null,
    vorbereitung: g.profil_id === ich || g.freigegeben_am ? g.vorbereitung : null,
    protokoll: g.profil_id !== ich || ["gefuehrt", "bestaetigt", "stellungnahme"].includes(g.status) ? g.protokoll : null,
    gefuehrt_am: g.gefuehrt_am || null, frist_bis: g.gefuehrt_am ? plusTage(g.gefuehrt_am, FRIST_TAGE) : null,
    nicht_bestaetigt: g.status === "gefuehrt" && heute > plusTage(g.gefuehrt_am, FRIST_TAGE),
    bestaetigt_am: g.bestaetigt_am || null, stellungnahme: g.stellungnahme || null, stellungnahme_am: g.stellungnahme_am || null,
    eigen_gf: g.profil_id !== ich, eigen_person: g.profil_id === ich, ziele: [],
  };
}
const OPS = Object.freeze({
  planen: ["art", "id", "profil_id", "datum", "termin_ref"],
  verschieben: ["art", "id", "version", "datum", "termin_ref"],
  absagen: ["art", "id", "version"],
  vorbereiten: ["art", "id", "version", "markiert", "punkte"],
  freigeben: ["art", "id", "version"],
  protokoll: ["art", "id", "version", ...PROTOKOLL_SCHLUESSEL],
  abschliessen: ["art", "id", "version"],
  bestaetigen: ["art", "id", "version"],
  stellungnahme: ["art", "id", "version", "text"],
});
function demoSchreiben(op) {
  const w = welt();
  const heute = heuteDemo();
  if (!op || typeof op !== "object" || !OPS[op.art]) return fehler("Eingabe ungültig — Art unbekannt");
  for (const k of Object.keys(op)) if (!OPS[op.art].includes(k)) return fehler("Eingabe ungültig — Feld nicht vorgesehen: " + k);
  if (op.art === "planen") {
    if (w.gespraeche.some((x) => x.profil_id === op.profil_id && x.status === "geplant")) return fehler("Eingabe ungültig — für diese Person ist schon ein Zielgespräch geplant");
    const g = { id: op.id, profil_id: op.profil_id, datum: op.datum, termin_ref: op.termin_ref || null, status: "geplant", version: 1,
      vorbereitung: {}, protokoll: {} };
    w.gespraeche.push(g);
    return demoJson(g, "demo-gf");
  }
  const g = w.gespraeche.find((x) => x.id === op.id);
  if (!g) return fehler("Zielgespräch unbekannt");
  if (op.version !== g.version) return fehler("Ein anderes Gerät war schneller — bitte neu laden", KONFLIKT_CODE);
  const offen = g.status === "geplant";
  const ich = ["vorbereiten", "freigeben", "bestaetigen", "stellungnahme"].includes(op.art) ? g.profil_id : "demo-gf";
  if (["verschieben", "absagen", "protokoll", "abschliessen", "vorbereiten", "freigeben"].includes(op.art) && !offen) return fehler("Eingabe ungültig — das Zielgespräch ist nicht mehr offen");
  if (op.art === "verschieben") { g.datum = op.datum || g.datum; if ("termin_ref" in op) g.termin_ref = op.termin_ref || null; }
  else if (op.art === "absagen") { g.status = "abgesagt"; g.archiviert = true; }
  else if (op.art === "vorbereiten" || op.art === "freigeben") {
    if (g.freigegeben_am) return fehler("Eingabe ungültig — die Vorbereitung ist schon freigegeben");
    if (op.art === "freigeben") g.freigegeben_am = heute;
    else g.vorbereitung = { ...g.vorbereitung, ...("punkte" in op ? { punkte: op.punkte || null } : {}), ...("markiert" in op ? { markiert: [...new Set(op.markiert || [])] } : {}) };
  } else if (op.art === "protokoll") {
    const neu = { rueckblick: [], unterstuetzung: [], entwicklungsziele: [], vereinbarungen: null, ...g.protokoll };
    for (const k of PROTOKOLL_SCHLUESSEL) if (k in op) neu[k] = op[k];
    const f = protokollFehler(neu, heute);
    if (f) return fehler("Protokoll ungültig — " + f);
    g.protokoll = neu;
  } else if (op.art === "abschliessen") {
    if (g.datum > heute) return fehler("Eingabe ungültig — ein Zielgespräch in der Zukunft wird nicht abgeschlossen");
    if (protokollLeer(g.protokoll)) return fehler("Eingabe ungültig — das Protokoll ist leer");
    g.status = "gefuehrt"; g.gefuehrt_am = heute;
  } else {
    if (g.status !== "gefuehrt") return fehler("Eingabe ungültig — das Protokoll wartet nicht auf eine Antwort");
    if (heute > plusTage(g.gefuehrt_am, FRIST_TAGE)) return fehler("Eingabe ungültig — die Frist von 14 Tagen ist vorbei (nicht bestätigt)");
    if (op.art === "bestaetigen") { g.status = "bestaetigt"; g.bestaetigt_am = heute; }
    else {
      if (typeof op.text !== "string" || !op.text.trim() || op.text.trim().length > 2000) return fehler("Eingabe ungültig — Stellungnahme: Text (1 bis 2000 Zeichen)");
      g.status = "stellungnahme"; g.stellungnahme = op.text.trim(); g.stellungnahme_am = heute;
    }
  }
  g.version += 1;
  return demoJson(g, ich);
}
const demo = (fn, art = {}) => Promise.resolve().then(() => demoStoerungAntwort(demoStoerung(), art) || fn());

// ---- termin_ref (concept v7 §4 B/E ; audit TB.2 n° 4, R5 du verdict C2C4T) -------------------------------------------
//  Quand « Termin vorschlagen » (clé tagesbericht:zielgespraech_termin, ZielgespraechTermin.jsx de c2c4) a posé le
//  Termin dans le fil à deux, l'entretien doit en garder la RÉFÉRENCE opaque (colonne termin_ref, 20261125300000 :
//  ^[A-Za-z0-9_:.-]{1,80}$, op « verschieben » qui l'accepte). La ligne d'appel : docs/tagesbericht/TERMINREF-PATCH.md.
const TERMIN_REF_RE = /^[A-Za-z0-9_:.-]{1,80}$/;

/** PURE : l'op qui pose `terminId` comme termin_ref de l'entretien `g`, ou null (entretien absent, pas « geplant »,
 *  sans version, id hors du format du serveur, ou déjà posée). « verschieben » SANS `datum` : le serveur garde la date
 *  (aucune cloche — elle ne sonne que si la date change). Jamais d'autre champ. */
export function terminRefSetzen(g, terminId) {
  const ref = String(terminId == null ? "" : terminId).trim();
  if (!g || typeof g !== "object" || !g.id || !Number.isInteger(g.version) || g.status !== "geplant") return null;
  if (!TERMIN_REF_RE.test(ref) || g.termin_ref === ref) return null;
  return { art: "verschieben", id: g.id, version: g.version, termin_ref: ref };
}

/** La clé du Termin (`tagesbericht:zielgespraech_termin`, posée par c2c4 ; écrite EN LITTÉRAL ici, comme la clé de D1 dans
 *  tagesberichtUebergabeAn) EN PLUS de la chaîne du Zielgespräch. Sans elle : rien n'est écrit. */
function terminRefAn() {
  try { return tagesberichtZielgespraechAn() === true && schalterAn("tagesbericht:zielgespraech_termin") === true; } catch { return false; }
}

export const zielgespraechRepository = Object.freeze({
  /** Les entretiens d'une personne : les siens (`profil` null), ou ceux d'une personne (leitung). */
  lesen({ profil = null } = {}) {
    if (demoAktiv()) {
      return demo(() => {
        const ich = profil || DEMO_ICH;
        return { heute: heuteDemo(), profil_id: ich, darf_planen: !!profil,
          gespraeche: welt().gespraeche.filter((g) => g.profil_id === ich && !g.archiviert).map((g) => demoJson(g, profil ? "demo-gf" : ich)) };
      });
    }
    return aufruf(NICHT, (supabase) => supabase.rpc("tagesbericht_zielgespraech_lesen", { p_profil: profil || null }));
  },
  /** La vue d'ensemble de la leitung : des dates et un statut par personne. */
  uebersicht() {
    if (demoAktiv()) return demo(() => ({ heute: heuteDemo(), darf_planen: true, personen: [] }));
    return aufruf(NICHT, (supabase) => supabase.rpc("tagesbericht_zielgespraeche_uebersicht"));
  },
  /** Une op (liste blanche du serveur). */
  schreiben(op) {
    if (demoAktiv()) return demo(() => demoSchreiben(op), { schreibt: true });
    return aufruf(GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_zielgespraech_schreiben", { p_op: op }));
  },
  /** Le branchement de terminRefSetzen : après un Termin envoyé (`terminId` = l'id rendue par terminVorschlagen), la
   *  référence entre dans l'entretien `g` par l'op « verschieben ». Clé du Termin AUS, ou rien à poser : null, AUCUN appel.
   *  Sinon : l'entretien rendu par le serveur, ou { fehler, code } (jamais une exception). */
  terminRefSchreiben(g, terminId) {
    if (!terminRefAn()) return Promise.resolve(null);
    const op = terminRefSetzen(g, terminId);
    return op ? this.schreiben(op) : Promise.resolve(null);
  },
});
