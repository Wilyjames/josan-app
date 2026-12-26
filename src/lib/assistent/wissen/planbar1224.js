// ============================================================
//  JOSAN · WARUM IST JEMAND NICHT PLANBAR? (24.12.2026, deux défauts de C4-ABNAHME-3). PUR, sauf la lecture de la clé.
//  Clé `fix:josan_planbar_frage_1224` (fiche docs/schalter/fix-josan-planbar-frage-1224.md), AUS ; `josan:zwilling_eins_1223` allumée vaut aussi.
//   a) « Warum ist … nicht planbar? » était pris pour un ordre (Josan préparait une écriture dans le plan). Une phrase qui commence par un mot de question est une question.
//   b) « Wer ist nicht planbar? » donnait tous les papiers expirés et disait « deshalb nicht planbar ». Ici : seulement ce qui bloque, avec la règle du radar (verwaltung/logic.js#nichtPlanbar).
//  Pièce médicale : son nom pour qui a `dokumente.medizinisch.select` ; pour les autres « Pflichtnachweis », sans date.
// ============================================================
import { istFreieFrage } from "../freieSaetze1225.js"; import { fragtNur } from "../antwortZuerst1225.js";
import { schalterAn } from "../../schalterKarte.js";
import { gleicherName } from "../../format.js";
import { funktionsLabel, funktionsCode } from "../../funktionen.js";
import { nichtPlanbar, sperrGrundText } from "../../../modules/verwaltung/logic.js";
import { nachweiseOffenText, nurGeurteilt, MEDIZIN_NACHWEIS_TEXT } from "../../../modules/verwaltung/medizinUrteil.js";
import { darfMedizin, medizinTyp, geheim } from "../../../modules/zwillingNeu/kern/nachweisName.js";
import { normalisieren } from "../lesehilfe.js";
import { antwort, zahlWort } from "./vertrag.js";

export const PLANBAR_FRAGE_SCHALTER = "fix:josan_planbar_frage_1224";
export const planbarFrageAn = () => { try { return schalterAn(PLANBAR_FRAGE_SCHALTER) === true || schalterAn("josan:zwilling_eins_1223") === true; } catch { return false; } };

const klar = (t) => normalisieren(String(t == null ? "" : t).replace(/ß/g, "ss")).replace(/['’]/g, " ").replace(/\s+/g, " ").trim();
/** Un mot de question en tête, dans les six langues. « quand », « when », « kiedy » disent aussi « dès que » (« Quand le LN est là, dis-le-moi ») : seulement avec un point d'interrogation. */
const FRAGEWORT = /^(?:(?:hallo|hey|hi|josan|w[iy]l+(?:[iy]e?|ey)|sag mal|und|also|bitte)[ ,!]+)*(?:warum|wieso|weshalb|wer|wen|wem|wessen|wann(?! immer)|wie ?viele?|wie lange|wie oft|pourquoi|combien|why|who|whose|how many|how much|how long|neden|nicin|kac|dlaczego|czemu|kto|ile|de ce|cine|cati|cate)\b/;
const NUR_MIT_ZEICHEN = /^(?:quand|qui|when|kiedy|cand|kim|ne zaman)\b.*\?\s*$/;
/** Cette phrase est une question : elle ne prépare jamais un ordre. */
export const istFrageSatz = (text) => { const t = klar(text); return FRAGEWORT.test(t) || NUR_MIT_ZEICHEN.test(t); };

/** « (nicht) planbar », « einplanbar », « gesperrt » (une personne) : la question du radar. */
export const fragtPlanbar = (text) => /\b(?:nicht |un)?(?:ein)?planbar\b|\bwarum\b.*\bgesperrt\b/.test(klar(text)) && !/\b(plane|einplanen|trage|setze)\b/.test(klar(text));

/** « Ist Max planbar? » aussi. Clé éteinte : jamais (l'écran d'hier). */
/** `drole` null : die App des Mitarbeiters (MA-3, 25.12.). Die freien Sätze sind die des Büros ; bei ihm wurde « Der Sakra ist nicht da » eine Frage und seine Karte verschwand. */
/** Z1 25.12 : « Schaden eintragen an Kombi 4: Blinker kaputt » ist die feste Form einer Karte (fuhrWortKarten1225.js), nie eine Frage. */
const FESTE_FORM = /^Frag (?:die|den|das) [\p{L}-]+: \S|^(?:Panne eintragen für|Schaden eintragen an|Wartung eintragen bei) [^:]{3,60}: \S|^(?:Halt eine Lektion fest|Schreib eine Lektion): \S|^Bußgeld\s[^?]*\s(?:erfassen|eintragen)(?!\p{L})[^?]*$|^Begründe (?:die Woche )?KW \d{1,2}: \S/u;
/** A5 25.12 : « Sag Alba: morgen ist frei » ist eine Nachricht. Was nach dem Doppelpunkt steht, ist ihr Text, keine Frage an Wily. */
export const NACHRICHT = /^\s*(?:bitte\s+)?(?:sag|sage|schreib|schreibe|schick|schicke|informiere?|benachrichtige?|teile?|richte?|frage?)\s+(?!(?:mir|mich|uns)(?![\p{L}]))[^:?]{2,80}:\s*\S/iu;
/** « ⇢g:<Karte> … » nennt einen Auftrag, « ⇢<Frage> … » eine Frage (S5 25.12 : in der App ging keine Karte des Büros auf, die der trainierte Leser nannte). */
export const nurFrage = (text, drole) => planbarFrageAn() && !/^\s*⇢g:/u.test(String(text)) && !FESTE_FORM.test(String(text)) && (/^\s*⇢/u.test(String(text)) || istFrageSatz(text) || (drole !== null && !NACHRICHT.test(String(text)) && (fragtNur(text) || istFreieFrage(text))) || (fragtPlanbar(text) && /\?\s*$/.test(String(text))));

const s = (v) => String(v == null ? "" : v).trim();
const eins = (l) => [...new Set(l.filter(Boolean))];
/** Les personnes bloquées et leurs motifs, avec la règle du radar. */
export const gesperrte = (vw, leute, jetzt, einstellungen = null) => nurGeurteilt(nichtPlanbar(leute, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, jetzt, einstellungen));
/** Les motifs tels que CE profil peut les lire. */
export function gruendeFuer(profil, vw, gruende) {
  const darf = darfMedizin(profil);
  return eins((gruende || []).map((g) => { const med = medizinTyp(vw.dokumentTypen, g.typId, g.typName) || geheim(s(g.typName), false); return sperrGrundText({ ...g, funktionen: [], ...(med && !darf ? { typName: MEDIZIN_NACHWEIS_TEXT, ablaufAm: null } : {}) }); }));
}
/** « , nicht als 375 HIB » ; rien quand toutes SES fonctions sont fermées : alors la personne n'est pas planbar du tout. */
export const nurAls = (p) => { const zu = (p.gesperrteFunktionen || []).map(funktionsCode), alle = (p.funktionen || []).map(funktionsCode).filter(Boolean); return p.alleFunktionen || !zu.length || (alle.length > 0 && alle.every((c) => zu.includes(c))) ? "" : `, nicht als ${p.gesperrteFunktionen.map((c) => funktionsLabel(c)).join(", ")}`; };

/** La réponse de l'ancien chemin (domaine « Qualifikationen ») : une personne, ou toutes. */
export function planbarAntwort({ vw, leute, person, profil, jetzt, einstellungen, ziel }) {
  const { liste, offen } = gesperrte(vw, leute.filter((m) => m && m.aktiv !== false && !m.archiviert && !m.ausgetreten), jetzt, einstellungen), rest = { ziel, ...(offen ? { grenze: `${nachweiseOffenText()}.` } : {}) };
  if (person) {
    const p = liste.find((y) => gleicherName(y.name, person.name)); if (!p) return antwort(offen ? `Bei ${s(person.name)} kann ich nicht alles prüfen.` : `${s(person.name)} ist planbar, es fehlt kein Pflichtnachweis.`, [], rest);
    return antwort(`${s(p.name)} ist ${nurAls(p) ? `nur teilweise planbar${nurAls(p)}` : "nicht planbar"}: ${gruendeFuer(profil, vw, p.gruende).join(", ")}.`, [], rest);
  }
  if (!liste.length) return antwort(offen ? "Ob alle planbar sind, kann ich nicht sagen." : "Alle aktiven Mitarbeiter sind planbar.", [], rest);
  return antwort(`${zahlWort(liste.length, "Person ist", "Personen sind")} nicht oder nur teilweise planbar.`, liste.map((p) => ({ text: `${s(p.name)}${nurAls(p)}: ${gruendeFuer(profil, vw, p.gruende).join(", ")}`, ziel })), rest);
}
