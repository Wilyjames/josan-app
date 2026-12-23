// ============================================================
//  A2-TERRAIN · 23.12.2026 — INFO-STANDARD (ordre du Chef) : CE QUI COMPTE D'ABORD À LA ZEITERFASSUNG.
//
//  Clé `zeiterfassung:lage_zuerst_1223`, livrée AUS (fiche docs/schalter/zeiterfassung-lage-zuerst-1223.md).
//  Les lignes sont celles de la grille (`zeilenAus`), les manques ceux de la clôture (`wasFehlt`) : rien n'est jugé ici.
//  UNE CAUSE = UNE LIGNE ; chaque journée n'est que dans la première cause qui l'arrête, et `eintraege` est sa liste exacte.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { endeVon, zeitText, namenText, postenText } from "../durchfuehrung/lageZuerst.js";

export const ZEIT_LAGE_SCHALTER = "zeiterfassung:lage_zuerst_1223";
export function zeitLageAn() { try { return schalterAn(ZEIT_LAGE_SCHALTER) === true; } catch { return false; } }

const PLANZEIT = "Der Lohn rechnet mit der Planzeit, und der Monat lässt sich nicht abschließen";
const ZU = "Der Monat lässt sich nicht abschließen";
/** Dans l'ordre : la première cause qui s'applique garde la journée. */
const URSACHEN = [
  { id: "klaerung", gilt: (z) => !!(z.klaerung && z.klaerung.offen > 0), was: (n) => `${n} mit einer offenen Rückfrage`,
    warum: "Es gibt eine Frage zu dieser Schicht, noch ohne Antwort", folge: "Wer gefragt hat, wartet weiter", tun: "Öffnen und Frage klären", woher: "aus den Klärungen" },
  { id: "abwesenheitsgrund", was: (n) => `${n} abwesend ohne Grund`,
    warum: "Als abwesend eingetragen, der Grund fehlt", folge: ZU, tun: "Öffnen und Grund wählen", woher: "aus der Präsenz" },
  { id: "ist_entscheidung", was: (n) => `${n} mit gemeldeten Stunden, noch nicht freigegeben`,
    warum: "Gemeldete Zeiten warten auf eine Entscheidung oder weichen vom Plan ab", folge: PLANZEIT, tun: "Öffnen und Zeiten freigeben", dran: "Lohnbuchhaltung oder LN-Management", ohneRecht: "Öffnen und ansehen", woher: "aus den gemeldeten Ist-Zeiten" },
  { id: "ist", was: (n) => `${n} anwesend, aber ohne Ist-Zeit`,
    warum: "Beginn und Ende wurden nicht eingetragen", folge: PLANZEIT, tun: "Öffnen und Zeiten eintragen", woher: "aus Präsenz und Ist-Zeiten" },
  { id: "durchfuehrung", was: (n) => `${n} ohne Feststellung der Durchführung`,
    warum: "Die Schicht ist beendet, niemand hat sie festgestellt", folge: ZU, tun: "Öffnen und feststellen", woher: "aus der Durchführung" },
  { id: "praesenz", was: (n) => `${n} ohne Eintrag, wer da war`,
    warum: "Die Schicht ist festgestellt, die Anwesenheit fehlt", folge: ZU, tun: "Öffnen und Anwesenheit eintragen", woher: "aus der Präsenz" },
];
const fehltHat = (z, id) => Array.isArray(z.fehlt) && z.fehlt.includes(id);

/** @param zeilen `zeilenAus(...)` ; null = pas lu → null (jamais « tout va bien »).
 *  darfFreigeben : ce profil libère-t-il une Ist-Zeit (`istFreigabeRolleFehler`) ? Sinon la ligne n'offre que de regarder. */
export function zeitLage(zeilen, { jetzt = new Date(), darfFreigeben = true } = {}) {
  if (!Array.isArray(zeilen)) return null;
  const flach = zeilen.map((z) => { const t = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(z.tag || ""));
    return { z, id: z.id, name: (z.person && z.person.name) || "", baustelle: z.baustelle || "", von: z.plan && z.plan.von, bis: z.plan && z.plan.bis, datum: t ? new Date(+t[1], +t[2] - 1, +t[3]) : null }; });
  const fertigeZeit = flach.filter((x) => { if (x.z.zukunft) return false; const e = endeVon(x); return !e || e <= jetzt; });
  const topf = new Map(URSACHEN.map((u) => [u.id, []]));
  let offen = 0;
  for (const x of fertigeZeit) {
    const u = URSACHEN.find((k) => (k.gilt ? k.gilt(x.z) : fehltHat(x.z, k.id)));
    if (u) { topf.get(u.id).push(x); offen += 1; }
  }
  const faelle = URSACHEN.filter((u) => topf.get(u.id).length).map((u) => {
    const l = topf.get(u.id), enden = l.map(endeVon).filter(Boolean).sort((a, b) => a - b), n = l.length;
    const orte = [...new Set(l.map((x) => x.baustelle).filter(Boolean))];
    return { id: u.id, gruppe: "woche", anzahl: n, einheit: n === 1 ? "Personentag" : "Personentage", eintraege: l.map((x) => x.id), posten: l.map((x) => ({ id: x.id, text: postenText(x) })), bis: "zum Monatsabschluss",
      was: u.was(`${n} ${n === 1 ? "Personentag" : "Personentage"}`),
      wen: `${namenText(l)}${orte.length === 1 ? ` · ${orte[0]}` : orte.length ? ` · ${orte.length} Baustellen` : ""}`,
      seit: enden.length ? zeitText(enden[0]) : "",
      warum: u.warum, folge: u.folge, tun: { art: "liste", text: !darfFreigeben && u.ohneRecht ? u.ohneRecht : u.tun, dran: u.dran || "Einsatzleitung" }, woher: u.woher };
  });   // l'ordre des causes est déjà le bon : d'abord ce qui attend quelqu'un, puis ce qui change le Lohn, puis la clôture
  const laufend = flach.filter((x) => !x.z.zukunft).length - fertigeZeit.length;
  const n = fertigeZeit.length;
  const satz = !n ? "Noch keine Schicht in dieser Ansicht ist beendet."
    : !offen ? `Alle ${n} beendeten Personentage in dieser Ansicht sind vollständig erfasst.`
      : `${n - offen} von ${n} beendeten Personentagen in dieser Ansicht ${n - offen === 1 ? "ist" : "sind"} vollständig erfasst, bei ${offen} fehlt noch etwas.`;
  return { satz: laufend ? `${satz} ${laufend === 1 ? "1 läuft" : `${laufend} laufen`} heute noch.` : satz, faelle, offen, gesamt: n };
}
