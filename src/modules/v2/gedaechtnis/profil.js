// ============================================================
//  V2 · L6 GEDÄCHTNIS · profil.js (T-D, vague 2) — « WAS DU ENTSCHIEDEN HAST UND WAS DARAUS WURDE », PAR PROFIL.
//  Concept §15.1 (niveaux de preuve ; « un clic sans exécution ne reçoit aucun gain »), §14.5 (ce qui est parti seul,
//  par profil), §14.7 (tentatives ≠ cas). DONNÉES pour le futur « Mein Zwilling » : aucun écran ici.
//  Entrées : la sortie de lesen/register.js (registerLesen, spurLesen) — déjà assainie (aucun nom, aucun texte libre).
//  Règles :
//   · PAR PROFIL, jamais par personne : la clé est le profil (einsatzleiter, chefin…), jamais `verantwortlich` ;
//   · le registre dit ce qu'un HUMAIN a cliqué (« Umgesetzt » est une déclaration) : niveau « Ausführung gemeldet »,
//     jamais « Ausführung belegt » — aucun module ne l'a attesté. Un résultat saisi (erreicht) reste « gemeldet » et
//     n'est jamais un gain attribué ;
//   · la trace Autopilot (autopilot_planung_spur) est une exécution ATTESTÉE par le serveur, mais sans résultat mesuré :
//     comptée comme acte, jamais comme gain. « planungsfall_erinnert » compte des Glocken, pas des Fälle (14.7) ;
//   · rien de lu → « nicht gelesen » ; rien de mesuré → « nicht gemessen » ; jamais un faux 0.
//  PUR : importe seulement ./lesen/register.js (pur).
// ============================================================
import { GESCHLOSSEN } from "./lesen/register.js"; import { euroSatz } from "../../../lib/format.js";

export const TITEL = "Was du entschieden hast und was daraus wurde";
const OFFEN = ["Vorgeschlagen", "In Prüfung", "Entschieden"];
const GEMELDET = ["In Umsetzung", "Umgesetzt"];
const GEMESSEN = ["Wirkung bestätigt", "Ohne Wirkung"];
const SPUR_ART = Object.freeze({
  planungsfall_erinnert: { text: "Erinnerungen zu offenen Planungsfällen", einheit: "Glocken", faelleGemessen: false },
  tausch_umgesetzt: { text: "Schichttausch automatisch eingetragen", einheit: "Anträge", faelleGemessen: true },
});
const euro = (x) => euroSatz(x, Math.round(x).toLocaleString("de-DE"));

/** Le niveau de preuve d'UNE ligne du registre (assainie). */
export function registerStufe(e = {}) {
  const s = e.status || "";
  if (s === "Abgelehnt") return { stufe: "abgelehnt", ausfuehrung: "keine", ergebnis: "keins", gewinn: null };
  if (OFFEN.includes(s)) return { stufe: "vorschlag_offen", ausfuehrung: "keine", ergebnis: "keins", gewinn: null };
  if (GEMELDET.includes(s)) return { stufe: "ausfuehrung_gemeldet", ausfuehrung: "gemeldet", ergebnis: "keins", gewinn: null };
  if (GEMESSEN.includes(s)) {
    const erfasst = e.geld && e.geld.erreicht != null;
    return { stufe: erfasst ? "ergebnis_gemeldet" : "ausfuehrung_gemeldet", ausfuehrung: "gemeldet", ergebnis: erfasst ? "gemeldet" : "keins", urteil: s, gewinn: null };
  }
  return { stufe: "nicht_gelesen", ausfuehrung: "nicht gelesen", ergebnis: "nicht gelesen", gewinn: null };
}

const leer = (profil) => ({
  profil, titel: TITEL, entscheidungen: 0, offen: 0, abgelehnt: 0, gemeldetUmgesetzt: 0, ergebnisGemeldet: 0, geschlossen: 0, unbekannterStatus: 0,
  jeStufe: {}, geld: { geplant: 0, gemeldetErreicht: 0, mitGeplant: 0, mitErreicht: 0 }, automatisch: {}, zugeschriebenerGewinn: null,
});

/**
 * Tout le registre + la trace → { gelesen, profile: { [profil]: … }, lohnNichtGelesen, text }.
 * register : sortie de registerLesen ; spur : sortie de spurLesen ; zeitraum : { von, bis } en minutes (facultatif).
 */
export function profilGedaechtnis({ register = null, spur = null, zeitraum = null } = {}) {
  const imZeitraum = (m) => !zeitraum || (m != null && m >= zeitraum.von && m < zeitraum.bis);
  const profile = {};
  const p = (k) => (profile[k] ||= leer(k));
  if (register && register.gelesen) for (const e of register.entscheidungen) {
    if (!imZeitraum(e.seit)) continue;
    const x = p(e.profil); const st = registerStufe(e);
    x.entscheidungen += 1;
    x.jeStufe[st.stufe] = (x.jeStufe[st.stufe] || 0) + 1;
    if (st.stufe === "vorschlag_offen") x.offen += 1;
    if (st.stufe === "abgelehnt") x.abgelehnt += 1;
    if (st.ausfuehrung === "gemeldet") x.gemeldetUmgesetzt += 1;
    if (st.ergebnis === "gemeldet") x.ergebnisGemeldet += 1;
    if (st.stufe === "nicht_gelesen") x.unbekannterStatus += 1;
    if (GESCHLOSSEN.includes(e.status)) x.geschlossen += 1;
    if (e.geld && e.geld.geplant != null) { x.geld.geplant += e.geld.geplant; x.geld.mitGeplant += 1; }
    if (st.ergebnis === "gemeldet") { x.geld.gemeldetErreicht += e.geld.erreicht; x.geld.mitErreicht += 1; }
  }
  if (spur && spur.gelesen) for (const s of spur.eintraege) {
    if (!imZeitraum(s.am)) continue;
    const a = (p(s.profil).automatisch[s.art] ||= { anzahl: 0, eintraege: 0, objekte: new Set(), ...(SPUR_ART[s.art] || { text: s.art, einheit: "Einträge", faelleGemessen: false }) });
    a.anzahl += s.anzahl; a.eintraege += 1; if (s.objekt) a.objekte.add(s.objekt);
  }
  for (const x of Object.values(profile)) {
    for (const a of Object.values(x.automatisch)) { a.faelle = a.faelleGemessen ? a.objekte.size : "nicht gemessen"; delete a.objekte; }
    if (!x.geld.mitGeplant) x.geld.geplant = "nicht gemessen";
    if (!x.geld.mitErreicht) x.geld.gemeldetErreicht = "nicht gemessen";
    x.saetze = saetze(x, register, spur);
  }
  const lohn = register && register.gelesen ? register.lohnNichtGelesen : 0;
  const teile = [register && register.gelesen ? register.text : "Entscheidungsregister nicht gelesen", spur && spur.gelesen ? spur.text : "Autopilot-Spur nicht gelesen"];
  return { gelesen: !!(register && register.gelesen) || !!(spur && spur.gelesen), titel: TITEL, profile, lohnNichtGelesen: lohn, text: teile.join(" · ") };
}

function saetze(x, register, spur) {
  const s = [];
  if (!register || !register.gelesen) s.push("Deine Entscheidungen: nicht gelesen.");
  else if (!x.entscheidungen) s.push("Du hast in diesem Zeitraum nichts im Register entschieden.");
  else {
    s.push(`Du hattest ${x.entscheidungen} ${x.entscheidungen === 1 ? "Entscheidung" : "Entscheidungen"} im Register: ${x.offen} offen, ${x.abgelehnt} abgelehnt, ${x.gemeldetUmgesetzt} als umgesetzt gemeldet.`);
    if (x.gemeldetUmgesetzt) s.push("Umgesetzt hast du gemeldet — kein Modul hat die Ausführung bestätigt.");
    if (x.ergebnisGemeldet) s.push(`Für ${x.ergebnisGemeldet} hast du ein Ergebnis erfasst${typeof x.geld.gemeldetErreicht === "number" ? ` (zusammen ${euro(x.geld.gemeldetErreicht)}, nur mit Geldsicht sichtbar)` : ""}.`);
  }
  if (!spur || !spur.gelesen) s.push("Was von allein lief: nicht gelesen.");
  else for (const a of Object.values(x.automatisch)) s.push(`Von allein: ${a.text} · ${a.anzahl} ${a.einheit}${a.faelleGemessen ? ` · ${a.faelle} ${a.faelle === 1 ? "Fall" : "Fälle"}` : " · Fälle nicht gemessen"}.`);
  s.push("Kein Gewinn zugeschrieben: dafür fehlt eine belegte Ausführung mit gemessener Wirkung.");
  return s;
}
