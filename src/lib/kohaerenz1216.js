// ============================================================
//  FIX-COHÉRENCE 16.12 (audit 4, docs/audit-1216/4-COHERENCE.md) — quatre clés client, toutes livrées AUS.
//  Fiches : docs/schalter/hotfix-wahre-worte-1216.md, hotfix-du-std-1216.md, hotfix-glossar-1216.md.
//   · hotfix:wahre_worte_1216   — les mots disent ce que le code fait (audit 5.1, 5.2, 5.3) ; la phrase du Cockpit sur la
//                                 Unterschrift dit la vérité de la Stufe 3 (audit 5.4 ; le comportement ne change pas) ;
//   · hotfix:du_std_1216        — le « du » partout (audit 3.2) ; « Std. », « Werktage », « Tage » écrits dans la source
//                                 (audit 3.3) ;
//   · hotfix:glossar_1216       — un seul mot par chose (audit 3.4) : les constantes GLOSSAR ci-dessous.
//  (C4, 17.12 : la 4e clé prévue, hotfix:menue_zwilling_1216 — audit 4.1, 4.2 —, n'a jamais été câblée ; retirée : pas de clé sans effet.)
//  AUS (absente, « aus », autre valeur, carte illisible) : chaque fonction rend son entrée telle quelle — l'app d'hier,
//  à l'octet. Pur : aucun React, aucun DOM, aucune écriture, aucune donnée de paie.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const WAHRE_WORTE_SCHALTER = "hotfix:wahre_worte_1216";
export const DU_STD_SCHALTER = "hotfix:du_std_1216";
export const GLOSSAR_SCHALTER = "hotfix:glossar_1216";

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const wahreWorteAn = () => an(WAHRE_WORTE_SCHALTER);
export const duStdAn = () => an(DU_STD_SCHALTER);
export const glossarAn = () => an(GLOSSAR_SCHALTER);

// ------------------------------------------------------------------------------------------------
//  1 · WAHRE WORTE (audit 5.1–5.4)
// ------------------------------------------------------------------------------------------------
/** Option d'une exception (Leitstand) : le texte d'hier → ce que le geste fait vraiment. */
export const WAHRE_OPTION = Object.freeze({
  // 5.1 : le geste ouvre Projekte ; rien n'y prévient le client.
  "Kunde informieren": "Projekt öffnen (Kunde selbst informieren)",
});
/** Phrases du Zwilling : morceau d'hier → morceau vrai. */
export const WAHRE_SAETZE = Object.freeze([
  // 5.2 : l'app LISTE les retours dus ; rien n'est déclenché (migration 20261130110000, l. 27-28).
  ["Rückgaben am Baustellenende ausgelöst", "Rückgaben am Baustellenende angezeigt"],
  // 5.3 : les trajets ressortent ouverts, un véhicule libre est PROPOSÉ.
  ["ein Schaden macht es unverfügbar und ordnet die Fahrten neu", "ein Schaden macht es unverfügbar; die Fahrten werden offen gemeldet, ein freies Fahrzeug vorgeschlagen"],
  ["Schaden: Fahrten neu", "Schaden: Fahrten offen"],
]);
/** 5.4 : la phrase du Cockpit. À la Stufe 3, la bande demande seule la Unterschrift manquante (bandHandlungLn.js). */
export const UNTERSCHRIFT_ALT = "Alles, was Menschen, Geld oder eine Unterschrift betrifft, fragt dich vorher.";
export const UNTERSCHRIFT_WAHR = "Alles, was Menschen oder Geld betrifft, fragt dich vorher. Eine fehlende Unterschrift fordert der Zwilling ab Stufe 3 selbst an – mit Rückgängig.";

/** Le texte d'une option, vrai sous la clé ; AUS : tel quel. */
export function wahreOption(text) {
  if (!wahreWorteAn() || typeof text !== "string") return text;
  return WAHRE_OPTION[text] || text;
}
/** Une phrase, vraie sous la clé ; AUS : telle quelle. */
export function wahrerSatz(text) {
  if (!wahreWorteAn() || typeof text !== "string") return text;
  let t = text;
  for (const [alt, neu] of WAHRE_SAETZE) t = t.split(alt).join(neu);
  return t === UNTERSCHRIFT_ALT ? UNTERSCHRIFT_WAHR : t;
}

// ------------------------------------------------------------------------------------------------
//  2 · DU UND STD. (audit 3.2, 3.3) — C4, 17.12.2026 (jamais écrit par la session d'origine, coupée après le lot 1)
// ------------------------------------------------------------------------------------------------
/** 3.2 : phrase entière d'hier (« Sie / Ihr ») → la même au « du ». Clé : le texte exact. */
export const DU_SAETZE = Object.freeze({
  "Simuliert: vier Wochen nachgespielt. Prüfen Sie den Unterschied, dann „Übernehmen“.": "Simuliert: vier Wochen nachgespielt. Prüfe den Unterschied, dann „Übernehmen“.",
  "Zurücksetzen simuliert: vier Wochen nachgespielt. Prüfen Sie den Unterschied, dann „Zurücksetzen“.": "Zurücksetzen simuliert: vier Wochen nachgespielt. Prüfe den Unterschied, dann „Zurücksetzen“.",
  "Diese Verbindung darf dann Vorschläge machen. Nichts startet von allein: jeder Vorschlag wartet auf Ihr „Annehmen“.": "Diese Verbindung darf dann Vorschläge machen. Nichts startet von allein: jeder Vorschlag wartet auf dein „Annehmen“.",
  "Hier entscheiden Sie, welche Verbindung des Netzes Vorschläge machen darf. Höchstens „Vorschlagen“: nichts startet von allein.": "Hier entscheidest du, welche Verbindung des Netzes Vorschläge machen darf. Höchstens „Vorschlagen“: nichts startet von allein.",
  "Das Netz schlägt nur vor. Nichts startet von allein: ein Ablauf beginnt erst mit Ihrem „Annehmen“.": "Das Netz schlägt nur vor. Nichts startet von allein: ein Ablauf beginnt erst mit deinem „Annehmen“.",
  "Kein Ablauf läuft in Ihrem Teil des Netzes.": "Kein Ablauf läuft in deinem Teil des Netzes.",
  "Sie sehen das ganze Netz.": "Du siehst das ganze Netz.",
  "Sie sehen den Planungsteil: jeden Ablauf, in dem die Einsatzleitung einen Schritt hat.": "Du siehst den Planungsteil: jeden Ablauf, in dem die Einsatzleitung einen Schritt hat.",
  "Sie sehen die Schritte der Funktionen Ihrer Abteilung.": "Du siehst die Schritte der Funktionen deiner Abteilung.",
  "Der Motor schlägt nur vor. Jede Entscheidung gilt für genau eine Aktion und wird mit Ihrem Namen als „ich“ vermerkt.": "Der Motor schlägt nur vor. Jede Entscheidung gilt für genau eine Aktion und wird mit deinem Namen als „ich“ vermerkt.",
  "Die Kette, bevor Sie Ja sagen": "Die Kette, bevor du Ja sagst",
  // « Ihre » se lisait « vos » ; il s'agit des tâches du profil remplacé.
  "Ihre Aufgaben bleiben beim Profil, bis jemand gewählt ist.": "Die Aufgaben dieses Profils bleiben dort, bis jemand gewählt ist.",
  // 3.3 : l'unité écrite en toutes lettres dans la source.
  "h blockiert je Woche": "Std. blockiert je Woche",
});
/** Une phrase au « du » (et ses heures en « Std. ») sous la clé ; AUS : telle quelle. */
export function duSatz(text) {
  if (!duStdAn() || typeof text !== "string") return text;
  return Object.prototype.hasOwnProperty.call(DU_SAETZE, text) ? DU_SAETZE[text] : text;
}
/** 3.3 : « 3,5 h » → « 3,5 Std. » (après un chiffre ou une parenthèse, h seul) ; AUS : tel quel. */
const H_NACH_ZAHL = /([0-9)])([\u00a0 ])h(?![A-Za-zÄÖÜäöüß0-9_])/g;
export function stdSatz(text) {
  if (!duStdAn() || typeof text !== "string") return text;
  return text.replace(H_NACH_ZAHL, "$1$2Std.");
}
/** stdSatz sur toutes les chaînes d'un résultat (objets simples, tableaux) ; fonctions et autres valeurs gardées.
 *  AUS : l'objet reçu lui-même (même référence). */
export function stdTief(wert) {
  if (!duStdAn()) return wert;
  const gehen = (x) => {
    if (typeof x === "string") return stdSatz(x);
    if (Array.isArray(x)) return x.map(gehen);
    if (x && typeof x === "object" && Object.getPrototypeOf(x) === Object.prototype) {
      const o = {}; for (const k of Object.keys(x)) o[k] = gehen(x[k]); return o;
    }
    return x;
  };
  return gehen(wert);
}
/** 3.3 : l'unité courte d'une Stellschraube (« h », « WT », « T ») en toutes lettres sous la clé ; AUS : telle quelle. */
const EINHEIT_LANG = Object.freeze({ h: "Std.", WT: "Werktage", T: "Tage" });
export function einheitWort(kurz) {
  if (!duStdAn() || typeof kurz !== "string") return kurz;
  return EINHEIT_LANG[kurz] || kurz;
}

// ------------------------------------------------------------------------------------------------
//  3 · GLOSSAR (audit 3.4) — un seul mot par chose. C4, 17.12.2026.
// ------------------------------------------------------------------------------------------------
/** Le glossaire : la chose → son seul mot. */
export const GLOSSAR = Object.freeze({
  zielwert: "Ziel",                       // pas « Soll »
  glied: "Schritt",                       // maillon de la chaîne des heures (≠ « Ablauf-Schritt »)
  ablaufSchritt: "Ablauf-Schritt",
  wartezeit: "Wartezeit",                 // pas « Totzeit »
  steuerung: "Zwilling-Steuerung",        // l'écran de réglage
  leitstand: "Leitstand",                 // la vue de pilotage des heures ; « Cockpit » pour l'équipe
  durchspielen: "Durchspielen",           // essai sans effet
  wer: "der Zwilling",                    // qui propose
});
/** Phrases et titres d'hier → les mots du glossaire. Clé : le texte exact. */
export const GLOSSAR_SAETZE = Object.freeze({
  "Totzeit je Regelkreis": "Wartezeit je Regelkreis",
  "nichts mehr in der Totzeit · Stunden mit Leistungsnachweis sind abgeleitet, nicht festgestellt": "nichts mehr in der Wartezeit · Stunden mit Leistungsnachweis sind abgeleitet, nicht festgestellt",
  "nichts mehr in der Totzeit — hier ist nichts zu schätzen": "nichts mehr in der Wartezeit — hier ist nichts zu schätzen",
  "Regler & Simulation": "Zwilling-Steuerung",
  "Steuerung des Netzes": "Zwilling-Steuerung",
  "Regler · Glieder": "Regler · Schritte",
  "Jedes Glied, jede Stellschraube": "Jeder Schritt, jede Stellschraube",
  "Soll je Regelkreis": "Ziel je Regelkreis",
  "Das Soll der Profilziele konnte nicht gelesen werden — es gilt der Startwert.": "Die Ziele der Profile konnten nicht gelesen werden — es gilt der Startwert.",
});
/** Un texte dans les mots du glossaire sous la clé ; AUS : tel quel. */
export function glossarWort(text) {
  if (!glossarAn() || typeof text !== "string") return text;
  return Object.prototype.hasOwnProperty.call(GLOSSAR_SAETZE, text) ? GLOSSAR_SAETZE[text] : text;
}
