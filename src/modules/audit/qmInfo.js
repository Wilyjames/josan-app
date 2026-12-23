// ============================================================
//  A2-TERRAIN · 23.12.2026 — INFO-STANDARD (ordre du Chef) : CE QUI COMPTE D'ABORD À LA QM.
//
//  Clé `qm:lage_zuerst_1223`, livrée AUS (fiche docs/schalter/qm-lage-zuerst-1223.md).
//  Les faits sont ceux des six espaces (`qmLage`) : rien n'est relu ni jugé ici, et ce qui va à un autre profil n'y est pas.
//  UNE RÈGLE = UNE LIGNE ; `anzahl` est la somme des faits, `eintraege` leur liste. Les conséquences et les gestes reprennent
//  les mots de la liste commune du Zwilling (zwillingNeu/kern/worte.js, Z0) : quand les deux branches sont réunies, les lire là.
//  Ce que le fait ne dit pas reste vide, et la ligne commune l'écrit (« Grund nicht eingetragen »).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { regelVon } from "../../lib/entscheidungen.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { isoDay } from "../../lib/dates.js";

export const QM_INFO_SCHALTER = "qm:lage_zuerst_1223";
export function qmInfoAn() { try { return schalterAn(QM_INFO_SCHALTER) === true; } catch { return false; } }

const LN = "aus den Leistungsnachweisen", NW = "aus den Nachweisen und dem Wochenplan", AB = "aus dem Abweichungsregister";
/** règle → [eine, mehrere, was passiert sonst, der Schritt, woher] */
export const QM_WORTE = Object.freeze({
  einweisung_fehlt: ["Schicht ohne unterschriebene Einweisung", "Schichten ohne unterschriebene Einweisung", "Die Schicht beginnt ohne unterschriebene Einweisung", "Schicht öffnen", "aus den Einweisungen und dem Wochenplan"],
  schicht_unbestaetigt: ["Schicht ohne Zusage", "Schichten ohne Zusage", "Bis zum Beginn ist unklar, ob die Person kommt", "Zusagen ansehen", "aus den Bestätigungen"],
  schicht_problem: ["Schicht mit gemeldeter Störung", "Schichten mit gemeldeter Störung", "Die Störung ist bei Schichtbeginn noch da", "Schicht öffnen", "aus dem Wochenplan"],
  material_nicht_bereit: ["Material für eine Schicht nicht bereit", "Materialien für Schichten nicht bereit", "Das Team fährt ohne dieses Material los", "Material öffnen", "aus Material und Wochenplan"],
  unterkunft_fehlt: ["Schicht ohne gebuchtes Bett", "Schichten ohne gebuchtes Bett", "Das Team hat vor Ort keinen Schlafplatz", "Unterkunft öffnen", "aus den Unterkünften"],
  kontrolle_offen: ["Baustellenkontrolle nicht fertig", "Baustellenkontrollen nicht fertig", "Der Nachweis gilt noch nicht als geprüft", "Kontrolle öffnen", "aus den Baustellenkontrollen"],
  nk_bewertung_offen: ["Abweichung noch nicht bewertet", "Abweichungen noch nicht bewertet", "Vorher beginnt keine Maßnahme", "Abweichung bewerten", AB],
  nk_wirksamkeit_offen: ["Maßnahme ohne Prüfung der Wirkung", "Maßnahmen ohne Prüfung der Wirkung", "Der Mangel kann wieder auftreten", "Wirkung prüfen", AB],
  nk_frist_ueberschritten: ["Maßnahme über ihrer Frist", "Maßnahmen über ihrer Frist", "Der Mangel besteht weiter", "Maßnahme öffnen", AB],
  ma_nicht_planbar: ["Person nicht planbar", "Personen nicht planbar", "Die Person darf nicht eingeplant werden", "Nachweise öffnen", NW],
  nachweis_laeuft_ab: ["Nachweis läuft vor einer Schicht ab", "Nachweise laufen vor einer Schicht ab", "Ab dann darf die Person nicht arbeiten", "Nachweis öffnen", NW],
  pflicht_vor_einsatz: ["Pflicht-Nachweis fehlt vor dem Einsatz", "Pflicht-Nachweise fehlen vor dem Einsatz", "Die Person darf die Schicht nicht beginnen", "Nachweis öffnen", NW],
  ln_fehlt: ["Leistungsnachweis fehlt", "Leistungsnachweise fehlen", "Ohne Nachweis gibt es keine Rechnung für diese Stunden", "Leistungsnachweise öffnen", LN],
  ln_abgelehnt: ["Leistungsnachweis mehrmals abgelehnt", "Leistungsnachweise mehrmals abgelehnt", "Ohne gültigen Nachweis gibt es keine Rechnung für diese Stunden", "Leistungsnachweis öffnen", LN],
  ln_unterschrift_fehlt: ["Leistungsnachweis ohne vollständige Unterschrift", "Leistungsnachweise ohne vollständige Unterschrift", "Der Nachweis ist so nicht gültig", "Leistungsnachweis öffnen", LN],
  ln_scan_ohne_zuordnung: ["Leistungsnachweis ohne Baustelle", "Leistungsnachweise ohne Baustelle", "Der Nachweis zählt nicht, bis er zugeordnet ist", "Zuordnen", LN],
  ln_freigabe_ohne_empfaenger: ["Freigegebener Leistungsnachweis nicht verschickt", "Freigegebene Leistungsnachweise nicht verschickt", "Niemand kann ihn unterschreiben", "Empfänger wählen", LN],
  ln_ruecklauf_zu_pruefen: ["Leistungsnachweis wartet auf die Prüfung", "Leistungsnachweise warten auf die Prüfung", "Die Rechnung für diese Stunden wartet", "Leistungsnachweis öffnen", LN],
  ln_korrektur_angefordert: ["Leistungsnachweis in Korrektur", "Leistungsnachweise in Korrektur", "Die Rechnung für diese Stunden wartet", "Korrektur öffnen", LN],
  ln_zuordnung_abweichung: ["Leistungsnachweis auf anderer Baustelle", "Leistungsnachweise auf anderer Baustelle", "Die Stunden zählen vielleicht auf der falschen Baustelle", "Zuordnung öffnen", LN],
  bericht_kritisch: ["Kritischer Bericht nicht bearbeitet", "Kritische Berichte nicht bearbeitet", "Eine mögliche Gefahr bleibt bestehen", "Bericht lesen", "aus den Berichten"],
});
const T = (x) => String(x ?? "").trim(), einzig = (l) => [...new Set(l.map(T).filter(Boolean))];
const iso = (x) => { const m = /^\d{4}-\d{2}-\d{2}/.exec(T(x)); return m ? m[0] : ""; };
const zahl = (e) => (Number.isFinite(e.anzahl) && e.anzahl > 0 ? e.anzahl : 1);
const plus = (tag, n) => { const d = new Date(`${tag}T12:00:00`); d.setDate(d.getDate() + n); return isoDay(d); };
const namen = (l, max = 3) => (l.length > max ? `${l.slice(0, max).join(", ")} und ${l.length - max} weitere` : l.join(", "));
const de = (x) => iso(x).split("-").reverse().join(".");
/** Deux cas qui se lisent pareil se numérotent : la liste garde autant de lignes que le nombre. */
const zaehlbar = (l) => { const mal = new Map(); return l.map((e) => { const n = (mal.get(e.text) || 0) + 1; mal.set(e.text, n); return n > 1 ? { ...e, text: `${e.text} · Nr. ${n}` } : e; }); };
/** Le sujet d'un fait (le titre d'une Abweichung, d'un Nachweis…), jamais la phrase de la règle répétée. */
const sache = (e) => { const o = Array.isArray(e.objekte) ? e.objekte[0] : null, n = typeof o === "string" ? o : T(o && (o.titel || o.title || o.name)); return n && n !== T(e.baustelle) && n !== T(e.person) ? n : ""; };

export function qmPunkte(lage, { jetzt = new Date() } = {}) {
  if (!lage) return null;
  const heute = isoDay(jetzt), je = new Map();
  for (const r of lage.raeume) for (const e of r.fakten) { if (!je.has(e.regel)) je.set(e.regel, []); je.get(e.regel).push(e); }
  return [...je].map(([regel, l]) => {
    const r = regelVon(regel) || {}, w = QM_WORTE[regel], n = l.reduce((a, e) => a + zahl(e), 0);
    const tage = einzig(l.map((e) => iso(e.tag))).sort(), fristen = einzig(l.map((e) => iso(e.frist))).sort(), frist = fristen[0] || "";
    const wer = einzig(l.map((e) => e.person || sache(e))), wo = einzig(l.map((e) => e.baustelle));
    const gruppe = (frist && frist <= heute) || tage.includes(heute) ? "heute" : (frist && frist <= plus(heute, 7)) || l.some((e) => e.schwere === "rot") || r.besitzer === "qm" ? "woche" : "spaeter";
    // un jour passé dit depuis quand ; un jour à venir est la Schicht qui attend ; une Frist passée ne se lit pas « bis »
    const vorbei = tage.find((t) => t < heute), kommt = tage.find((t) => t >= heute), schicht = w && ![LN, AB].includes(w[4]);
    const gruende = einzig(l.map((e) => e.grund)), besitzer = r.besitzer || "";
    return {
      id: regel, gruppe, anzahl: n, einheit: n === 1 ? "Fall" : "Fälle",
      was: w ? `${n} ${w[n === 1 ? 0 : 1]}` : T(l[0].text), wen: [namen(wer), wo.length > 3 ? `${wo.length} Baustellen` : wo.join(", ")].filter(Boolean).join(" · "),
      seit: vorbei || (kommt && frist && frist < heute ? frist : ""), bis: kommt ? `${schicht ? "zur Schicht am " : ""}${kommt}` : frist && frist < heute ? (frist === vorbei ? "überfällig" : `überfällig seit ${frist}`) : frist, bisZeit: frist,
      warum: gruende.length && gruende.length <= 2 ? gruende.join(" ; ") : l.every((e) => e.zusammen) ? T((regelVon(l[0].zusammen[0].regel) || r).ursache) : T(r.ursache), folge: w ? w[2] : "",
      tun: { text: w ? w[3] : "Öffnen", dran: DROLE_LABEL[besitzer] || "", ziel: { e: l[0] } }, woher: w ? w[4] : "",
      eintraege: l.length === n ? zaehlbar(l.map((e) => ({ id: e.id, text: [T(e.person), sache(e), T(e.baustelle), de(e.tag)].filter(Boolean).join(" · ") || T(e.text), ziel: { e } }))) : [],
    };
  });
}
export function qmSatz(lage) {
  const andere = lage.raeume.reduce((n, r) => n + r.beiAnderen, 0), n = lage.offen, still = lage.stumm;
  return [n ? `${n} ${n === 1 ? "Fall wartet" : "Fälle warten"} in deinen sechs Räumen.` : still ? "In dem, was gelesen ist, wartet nichts auf dich." : "In deinen sechs Räumen wartet nichts.",
    andere ? `${andere} ${andere === 1 ? "weiterer liegt" : "weitere liegen"} bei anderen Profilen.` : "", still ? `${still} ${still === 1 ? "Quelle hat" : "Quellen haben"} nicht geantwortet.` : ""].filter(Boolean).join(" ");
}
