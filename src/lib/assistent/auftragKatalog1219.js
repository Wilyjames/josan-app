// ============================================================
//  c3/z1-josan-1219 — LES PHRASES-ORDRES DU CATALOGUE SMART (Z1, reste n°2).
//
//  Le catalogue SMART (`src/lib/smart/katalog.js`) propose 90 phrases-ordres
//  (ART.AUFTRAG). Mesure sur l'essai 2b0364e542 : 55 d'entre elles finissaient
//  en « Diesen Auftrag kennt Josan noch nicht », et une dizaine partaient vers
//  un ordre qui n'est pas le leur (« Bereite die Ausgabe für eine Schicht vor »
//  → « Aufgabe zuweisen », « Starte die Audit-Probe » → « Nachtrag anlegen »…).
//
//  Sous la clé NEUVE AUS read_from["josan:auftraege_katalog_1219"] === "an"
//  (fiche docs/schalter/josan-auftraege-katalog-1219.md), une phrase qui est
//  EXACTEMENT (à la casse et à la ponctuation près) une phrase-ordre du
//  catalogue reçoit :
//   ① l'ordre existant qui est le sien (une des 18 actions), si l'hôte offre
//     l'ajout qu'il demande (`zusatz`) ;
//   ② sinon « Öffnen und zeigen » sur l'écran que le catalogue lui donne
//     (`ansicht`) — rien de plus : Josan ouvre, la personne fait.
//  Paie : ouvrir l'écran, seulement. Projekte : rien ici (manuell, auf Wunsch
//  des Chefs) — leurs phrases gardent le chemin d'hier. Une phrase du
//  Mitarbeiter sans écran au catalogue garde le chemin d'hier (le « noch
//  nicht » honnête). Un profil sans la vue reçoit le refus habituel de la
//  navigation (`go`), pas un autre écran.
//
//  AUS : `katalogAuftrag` rend `null` sans rien lire d'autre que la clé ;
//  `auftragAusSatz` suit alors son chemin d'hier, à l'octet.
//  Pur : aucune lecture, aucune écriture, aucune porte appelée.
// ============================================================
import { fragenAn } from "./wissen/fragen/schalter.js";
import { schalterAn as katalogSchalterAn } from "../schalterKarte.js";
import { normalisieren } from "./lesehilfe.js";
import { zuAuftrag, TUER } from "./auftragKatalog.js";
import { STUFE } from "./auftraege.js";
import { SMART_KATALOG, ART } from "../smart/katalog.js";

export const AUFTRAEGE_KATALOG_SCHALTER = "josan:auftraege_katalog_1219";
export function auftraegeKatalogAn() {
  try { return katalogSchalterAn(AUFTRAEGE_KATALOG_SCHALTER) === true; } catch { return false; }
}

const O = (ansicht) => ({ oeffnen: ansicht });
const ALS = (verb, objekt, zusatz, sonst) => ({ als: { verb, objekt }, zusatz, sonst });

/**
 *  L'identifiant d'une phrase-ordre du catalogue → ce que Josan en fait.
 *  Absente : le chemin d'hier (la phrase y est déjà bien comprise, ou elle est
 *  hors de ce lot : Projekte, Mitarbeiter sans écran).
 */
export const KATALOG_AUFTRAG_1219 = Object.freeze({
  "plan-a3": O("plan"), "plan-a4": O("plan"), "plan-a9": O("abwesenheiten"), "plan-a11": O("plan"),
  "pers-a1": O("dokumente"), "pers-a2": O("stamm"), "pers-a3": O("schulungen"), "pers-a4": O("urlaubverw"), "pers-a5": O("schulungen"),
  "ln-a2": O("postfach"), "ln-a4": O("ln"), "ln-a6": O("datencenter"),
  "lohn-a1": O("lohnauto"), "lohn-a2": O("lohn"), "lohn-a3": O("lohnmonat"), "lohn-a4": O("lohnmonat"), "lohn-a5": O("loehne"), "lohn-a6": O("lohnmonat"),
  "mat-a1": O("material"), "mat-a3": O("material"), "mat-a4": O("material"),
  "fz-a2": O("fzprotokoll"), "fz-a3": O("fzwartung"), "fz-a4": O("fzfahrten"), "fz-a5": O("fzversicherung"),
  "fuel-a1": O("fuel"), "fuel-a2": O("fuel"), "fuel-a3": O("fuel"), "fuel-a4": O("fuel"),
  "unt-a3": O("unterkunft"), "unt-a4": O("unterkunft"),
  "fg-a1": ALS("bereite_vor", "fahrgemeinschaft", "buero", "fahrgemeinschaft"), "fg-a3": O("fahrgemeinschaft"), "fg-a4": O("fahrgemeinschaft"),
  "wi-a1": O("berichte"), "wi-a2": O("statzuord"), "wi-a3": O("rentab"), "wi-a4": O("berichte"), "wi-a5": O("rentab"),
  "qm-a1": O("abweichungen"), "qm-a2": O("abweichungen"), "qm-a3": O("qmcockpit"), "qm-a4": O("datencenter"), "qm-a5": O("qmcockpit"), "qm-a6": O("notation"),
  "koo-a2": O("todos"), "koo-a3": O("todos"), "koo-a4": O("koord"), "koo-a5": O("ziele"),
  "kom-a2": O("wa"), "kom-a3": O("msgs"),
  "dok-a1": O("datencenter"), "dok-a2": O("dokumentation"),
  "sys-a1": O("stamm"), "sys-a2": O("stamm"), "sys-a3": O("speicher"), "sys-a4": O("stamm"),
  "ma-a7": ALS("melde", "krank", "antrag", null),
});

const schluessel = (s) => normalisieren(String(s || "")).replace(/[^a-z0-9]+/g, " ").trim();
const ohneE = (k) => k.replace(/^([a-z]{3,}?)e /, "$1 ");

let _index = null;
function index() {
  if (_index) return _index;
  const m = new Map();
  for (const e of SMART_KATALOG) {
    if (e.art !== ART.AUFTRAG || !KATALOG_AUFTRAG_1219[e.id]) continue;
    m.set(schluessel(e.satz), e);
  }
  _index = m;
  return m;
}

/** L'entrée du catalogue dont la phrase est exactement `text`, ou `null`. */
export function katalogEintragFuer(text) {
  const k = schluessel(text);
  if (!k) return null; const da = index().get(k); if (da || !fragenAn()) return da || null;
  const kurz = ohneE(k); for (const [satz, e] of index()) if (ohneE(satz) === kurz) return e;   // « Suche » et « Such », « Schlage » et « Schlag » : le même ordre (S1-FRAGEN, josan:zwilling_eins_1223)
  return null;
}

function oeffnenAuftrag(ansicht, tueren) {
  const schritte = [S(ansicht)];
  if (!tueren.includes(TUER.GEH_ZU)) return { auftrag: null, fehlt: [`tuer:${TUER.GEH_ZU}`], titel: "Öffnen und zeigen", id: "oeffnen" };
  return {
    auftrag: {
      id: "oeffnen",
      titel: "Öffnen und zeigen",
      stufe: STUFE.ZEIGEN,
      schritte,
      vorschau: [...schritte.map((s) => s.text), "Den Vorgang im Verlauf eintragen"],
    },
    fehlt: [],
  };
}
function S(ansicht) {
  return { porte: TUER.GEH_ZU, args: { ziel: ansicht, view: ansicht }, text: "Den Schirm öffnen, der das zeigt" };
}

/**
 *  @param text   la phrase de la personne
 *  @param lesart la lecture de la grammaire (rendue telle quelle)
 *  @param opt.tueren  les NOMS des portes que l'hôte offre
 *  @param opt.zusatz  les ajouts que l'hôte demande (["antrag", "buero"])
 *  @returns `null` (clé AUS, ou phrase hors du catalogue de ce lot), ou
 *           `{ auftrag, fehlt, titel, lesart, katalog }`
 */
export function katalogAuftrag(text, lesart, { tueren = [], zusatz = null } = {}) {
  if (!auftraegeKatalogAn()) return null;
  const e = katalogEintragFuer(text);
  if (!e) return null;
  const regel = KATALOG_AUFTRAG_1219[e.id];
  const z = Array.isArray(zusatz) ? zusatz : [];
  let r = null;
  if (regel.als) {
    if (regel.zusatz && !z.includes(regel.zusatz)) {
      if (!regel.sonst) return null;
      r = oeffnenAuftrag(regel.sonst, tueren);
    } else {
      r = zuAuftrag({ ...(lesart || {}), verb: regel.als.verb, objekt: regel.als.objekt }, { tueren, zusatz: z });
      if (!r.auftrag && !r.titel) return null;
    }
  } else {
    r = oeffnenAuftrag(regel.oeffnen, tueren);
  }
  return { auftrag: r.auftrag, fehlt: r.fehlt || [], titel: r.auftrag ? r.auftrag.titel : r.titel, lesart: lesart || null, katalog: e.id };
}
