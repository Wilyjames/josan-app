// ============================================================
//  V2 · ANSCHLUSS · juges/richter.js (plan 1217, V2-RACCORD LOT 4b ; ex-index.js, C 19.12) — LES JUGES SANS PAIE.
//  Les juges de la maison (lib/planungsAssistent.js `qualifikationFuer`, einsatzsteuerung/logic.js `abwesenheitAm`)
//  chargent la paie par leurs modules : la V2 ne les importe pas. Ici, la MÊME règle, écrite à partir des seules DONNÉES
//  que l'app passe déjà au relais (state:qualis, state:antraege), avec les briques PURES de la maison :
//  `funktionsCode` (lib/funktionen.js), `scheinTitelPasst` (lib/pflichten/scheinTitel.js), `voraussetzungAuchVon`
//  (verwaltung/sipo425.js), `abwesenheitInKraft` (abwesenheit/regeln.js), `slug`/`clean` (lib/format.js) — toutes
//  sans paie, même transitivement (banc keine-paie). La table des titres exigés est recopiée (FUNKTION_SCHEIN) ; un banc
//  la compare au TEXTE de lib/planungsAssistent.js (lu, jamais importé) : une divergence fait rougir.
//  · qualifikationAm → "ja" | "unbekannt" (fonction sans titre exigé) | "abgelaufen" | "fehlt" | "nicht gelesen".
//  · abwesendAm → true | false | "nicht gelesen". JAMAIS le motif (Urlaub, Krank…) : seulement oui / non.
//  · inSchulungAm → true | false | "nicht gelesen" (règle de einsatzsteuerung/logic.js `schulungAm`, groupe compris).
//  · Donnée manquante (registre non lu = pas une liste) → « nicht gelesen », jamais « ja » ni « verfügbar ».
//  · Jours en « AAAA-MM-JJ » (Berlin, déjà calculés par l'appelant) : aucune Date, aucun fuseau ici.
//  `RICHTER_OHNE_LOHN` : les deux juges à la forme injectée de personal/lesen (personenLesen), pour anschlussLesen.
// ============================================================
import { funktionsCode, mitStandardFunktion } from "../../../../lib/funktionen.js";
import { scheinTitelPasst } from "../../../../lib/pflichten/scheinTitel.js";
import { voraussetzungAuchVon } from "../../../verwaltung/sipo425.js";
import { abwesenheitInKraft } from "../../../abwesenheit/regeln.js";
import { slug, clean } from "../../../../lib/format.js";
import { isoDay } from "../../../../lib/dates.js";
import { maPlanbarOhneLohn } from "./dokumente.js";
import { readFromKarte } from "../../../../lib/schalterKarte.js";
export { maPlanbarOhneLohn, maPlanbarLokal } from "./dokumente.js";
import * as ABDECKUNG from "./abdeckung.js";   // cycle sûr : utilisé à l'appel seulement
export { scheinLage, nurNichtGeprueft, pruefungDeckt, hfAbdeckungAn, HF_ABDECKUNG_SCHALTER } from "./abdeckung.js";

export const NICHT_GELESEN = "nicht gelesen";

/** Copie de lib/planungsAssistent.js FUNKTION_SCHEIN (banc : égalité avec le texte de la source). */
export const FUNKTION_SCHEIN = Object.freeze({
  "100": ["SIPO", "SICHERUNGSPOSTEN"],
  "150": ["SAKRA", "SA-"],
  "175": ["SAKRA", "SA-"],
  "200": ["ARB", "ARBEITER", "HELFER"],
  "225": ["ARB", "ARBEITER", "HELFER"],
  "250": ["BAHNERDER", "BEDIENER"],
  "275": ["MO", "LF", "LOKFÜHRER", "LOKFUEHRER", "MONTEUR"],
  "300": ["SAS", "SELBSTSICHERUNG", "SCHALTANTRAGSTELLER"],
  "325": ["BÜP", "BUEP", "BUP"],
  "350": ["HBÜP", "HBUEP", "BÜP"],
  "375": ["HIB", "HILFSBEDIENER"],
  "400": ["ATWS"],
  "425": ["HFE", "WEICHENSCH"],
});

const isoTag = (t) => (typeof t === "string" ? t.slice(0, 10) : t instanceof Date ? isoDay(t) : "");
const norm = (x) => clean(x).toLowerCase();

/**
 * La qualification d'une personne pour une fonction, un jour.
 * @param person { id, name }
 * @param qualis  state:qualis (liste) ; tout autre chose = non lu
 * @param funktion code ou libellé (« 100 », « 100 SI », « SIPO »…)
 * @param tag « AAAA-MM-JJ » (ou Date : son jour local)
 */
export function qualifikationAm(person, qualis, funktion, tag) {
  const code = funktionsCode(funktion);
  const auch = voraussetzungAuchVon(funktion);
  const noetig = auch ? [...(FUNKTION_SCHEIN[code] || []), ...(FUNKTION_SCHEIN[auch] || [])] : FUNKTION_SCHEIN[code];
  if (!noetig || !noetig.length) return "unbekannt";
  if (!Array.isArray(qualis)) return NICHT_GELESEN;
  const p = person || {};
  const id = slug(p.name), mid = String(p.id || "");
  const meine = qualis.filter((q) => q && ((mid && q.maId === mid) || q.maId === id));
  const passt = meine.filter((q) => noetig.some((n) => scheinTitelPasst(q.name, n))
    || (Array.isArray(q.fuerFunktionen) && (q.fuerFunktionen.includes(code) || (auch && q.fuerFunktionen.includes(auch)))));
  if (!passt.length) return "fehlt";
  const heute = isoTag(tag) || null;
  return passt.some((q) => !q.ablauf || !heute || String(q.ablauf) >= heute) ? "ja" : "abgelaufen";
}

const imZeitraum = (iso, von, bis) => !!iso && !!von && iso >= String(von).slice(0, 10) && iso <= String(bis || von).slice(0, 10);
const ABWESEND_TYPEN = new Set(["urlaub", "krank", "abwesend"]);

/** La personne est-elle absente ce jour ? true / false / « nicht gelesen ». Aucun motif rendu. */
export function abwesendAm(person, antraege, tag) {
  if (!Array.isArray(antraege)) return NICHT_GELESEN;
  const p = person || {};
  const iso = isoTag(tag);
  if (!iso || (!p.id && !p.name)) return false;
  const n = norm(p.name);
  return antraege.some((a) => {
    if (!a || !ABWESEND_TYPEN.has(a.typ) || !abwesenheitInKraft(a) || !imZeitraum(iso, a.von, a.bis)) return false;
    const aid = clean(a.mitarbeiterId || a.maId);
    return aid ? aid === p.id : norm(a.name) === n;
  });
}

/** La personne est-elle en formation ce jour (la sienne, ou une formation de groupe sans personne) ? true / false / « nicht gelesen ». */
export function inSchulungAm(person, schulungen, tag) {
  if (!Array.isArray(schulungen)) return NICHT_GELESEN;
  const p = person || {};
  const iso = isoTag(tag);
  if (!iso) return false;
  const deckt = (s) => !!s && imZeitraum(iso, s.von || s.datum, s.bis || s.bisDatum || s.von || s.datum);
  return schulungen.some((s) => s && deckt(s) && (clean(s.mitarbeiterId) ? clean(s.mitarbeiterId) === p.id : true));
}

// LOT 4g — la Plansperre côté serveur (planung.js : read_from["plan.sperre_serveur"] = "ein") : le serveur refuse
// l'écriture d'une personne dont `mitarbeiter.gesperrte_funktionen` (trg_60_planbar, réglages de l'app) porte la fonction.
export const SERVER_SPERRE_SCHALTER = "plan.sperre_serveur";
const karte = () => { try { return readFromKarte() || {}; } catch { return {}; } };
export const serverSperreAn = () => karte()[SERVER_SPERRE_SCHALTER] === "ein";
/** Les clés qui changent le verdict « gesperrt » (pour la clé du calcul mémorisé). */
// (clés lues par la règle du dossier : streng, Prüfung nach Änderung, AV-02 Bestandsschutz, Sipo⇒425)
const SPERR_SCHALTER = [SERVER_SPERRE_SCHALTER, "plansperre.je_funktion", "verwaltung:pruefung_nach_aenderung", "verwaltung:av02_bestandsschutz_erneuerung", "funktion.sipo_425", "josan:zwilling_eins_1223"];
export const sperrSchalterStand = () => { const k = karte(); return SPERR_SCHALTER.map((n) => String(k[n] ?? "")).join("|"); };
/** S2 (23.12, ABNAHME-2 rouge 4, sous josan:zwilling_eins_1223) : rien au registre ET aucune pièce au dossier pour cette fonction — il n'y a rien à
 *  contrôler, donc « kein Nachweis erfasst » et non « noch nicht geprüft ». La personne reste proposable (LOT 4g), après celles qui ont leur titre. */
const nichtsErfasst = (docs, typen, code) => karte()["josan:zwilling_eins_1223"] === "an" && !ABDECKUNG.stueckDa(docs, typen, code);
/** La fonction est-elle dans la liste « gesperrt » que le serveur tient pour cette personne ? (liste absente = rien) */
export function serverGesperrt(ma, funktion) {
  const l = ma && Array.isArray(ma.gesperrteFunktionen) ? ma.gesperrteFunktionen : null;
  if (!l || !l.length) return false;
  const c = funktionsCode(funktion) || clean(funktion).toUpperCase();
  return !!c && l.some((x) => (funktionsCode(x) || clean(x).toUpperCase()) === c);
}

/** Les juges à la forme injectée de personal/lesen/personenLesen.js (`richter`). */
export const RICHTER_OHNE_LOHN = Object.freeze({
  qualifikationFuer: (qualis, name, code, datum, maId = "") => {
    const q = qualifikationAm({ id: maId, name }, qualis, code, datum);
    return q === NICHT_GELESEN ? "ungelesen" : q;
  },
  abwesenheitAm: (quelle, ma, iso) => {
    const antraege = Array.isArray(quelle) ? quelle : quelle && quelle.antraege;
    return abwesendAm(ma, antraege, iso) === true ? Object.freeze({ abwesend: true }) : null;   // l'objet ne porte pas le motif
  },
  traegtFunktion: (ma, code) => { const c = funktionsCode(code); return !!c && mitStandardFunktion((ma && ma.funktionen) || []).some((f) => funktionsCode(f) === c); },   // 23.12. : inscrite sur la fiche (pas de papier ici)
  nichtsErfasst, serverGesperrt,   // LOT 4g : lu seulement sous plan.sperre_serveur
  maPlanbar: maPlanbarOhneLohn,   // LOT 4c : le dossier personnel (juges/dokumente.js)
  // LOT 4d : hotfix:abdeckung_1214 — utilisés par personal/lesen SEULEMENT quand abdeckungAn (clé lue par echt.js)
  scheinLage: (...a) => ABDECKUNG.scheinLage(...a),
  nurNichtGeprueft: (u) => ABDECKUNG.nurNichtGeprueft(u),
  schulungAm: (quelle, ma, iso) => {
    const schulungen = Array.isArray(quelle) ? quelle : quelle && quelle.schulungen;
    return inSchulungAm(ma, schulungen, iso) === true ? Object.freeze({ schulung: true }) : null;
  },
});
