// ============================================================
//  JOSAN VOLL · HANDELN (Z1, 13.12.2026) — clé `josan:voll_handeln_1213`.
//  Concept Zwilling 1213, ch. 7 : « Josan-Assistent … exécute 18 Aufträge après « Ja » … Ses Aufträge sont les
//  actions du catalogue » ; raccordement 5 : « Aufträge de Josan, Ketten, Daueraufträge et Netz exécutent les mêmes
//  actions du catalogue, avec une seule échelle d'autonomie ».
//
//  CE FICHIER EST PUR. Il n'ouvre aucune porte et n'écrit rien. Il fait trois choses :
//   ① il RATTACHE chacun des 18 Aufträge (auftragKatalog.js : ORDNUNG, ZUSATZ_ORDNUNG, BUERO_ORDNUNG) à sa ligne du
//     catalogue (`zwilling_katalog`, docs/ZWILLING-1213/KATALOG-1213.json) et au niveau d'autonomie de cette ligne
//     (`zwilling_autonomie_lesen`, lu une fois par la source `zwillingAutonomie`) ;
//   ② au-dessus du niveau permis (ch. 14 : niveau 3 = « exécute après accord » = le « Ja » de Josan), il transforme
//     l'Auftrag en PRÉPARATION : Josan ouvre l'écran où l'humain agit lui-même, et dit pourquoi ;
//   ③ depuis une réponse de domaine (Josan voll, `art: "wissen"`), il PROPOSE les Aufträge pertinents en gestes.
//     Un geste ne fait rien de lui-même : il pose l'Auftrag dans le fil, avec son aperçu, et attend « Ja ». Le « Ja »
//     passe par le livre des ordres (`auftragLauf.auftragAusfuehren`) et les portes EXISTANTES de l'hôte : trace,
//     compte rendu, retour possible. Aucune porte d'écriture neuve.
//  Droits : un geste n'est proposé qu'au profil qui a la vue de l'Auftrag (roles.ansichtenVon), et il se refuse
//  encore à l'exécution sans elle. Aucun montant, aucune donnée de santé : les gestes ne portent qu'un nom de
//  personne (pour la cloche) et une semaine.
//  AUS : chaque fonction rend son entrée telle quelle (ou []), donc Josan voll d'aujourd'hui au caractère près.
// ============================================================
import { NACHRICHT } from "./planbar1224.js";
import { schalterAn } from "../../schalterKarte.js";
import { ansichtenVon, DROLE_LABEL } from "../../roles.js";
import { STUFE } from "../auftraege.js";
import { zuAuftrag, TUER, bueroAuftraegeAn, BUERO_ZUSATZ } from "../auftragKatalog.js";
import { tuerNamen } from "../auftragAusSatz.js"; import { fragenAn } from "./fragen/schalter.js";
import { lesen as lesenGrammatik } from "../grammatik.js";
import { klarerKopf } from "../klarerKopf1225.js";
import { isoWeek } from "../../dates.js";
import { belegFehlt } from "../../../modules/kraftstoff/logic.js";

export const VOLL_HANDELN_SCHALTER = "josan:voll_handeln_1213";
export function vollHandelnAn() {
  try { return schalterAn(VOLL_HANDELN_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);

// ============================================================
//  J2 · 13.12.2026 — TABLEAU C, LIGNE 350 (concept 14.2, Q5 : « le Ja des Aufträge MANQUE ») — clé `josan:eine_skala_1213`.
//  Le Regler montre UNE échelle (`zwilling_autonomie_einheitlich`, onglet Selbstständigkeit) : le niveau fixé par la
//  Leitung, sinon celui du Netz 0-3 repris en 1-4 (0 → 1, 1 → 2, 2 et 3 → 4), sinon le départ — sous le plafond de la
//  ligne. Le « Ja » de Josan lisait une autre valeur (`zwilling_autonomie_stufe` : Leitung ou départ, sans le Netz) :
//  le même geste pouvait être « Auto » dans le Netz et « vorbereiten » chez Josan. Clé allumée : Josan lit la ligne de
//  l'échelle unique (source `zwillingEineSkala`) et dit d'où vient le niveau. Pas lue : la lecture d'hier.
// ============================================================
export const EINE_SKALA_SCHALTER = "josan:eine_skala_1213";
export function eineSkalaAn() {
  try { return schalterAn(EINE_SKALA_SCHALTER) === true; } catch { return false; }
}
export const EINE_SKALA_QUELLE = Object.freeze({ leitung: "von der Leitung", netz: "aus dem Netz", start: "Startwert" });
const NETZ_NAME = Object.freeze({ 0: "(Aus)", 1: "(Vorschlagen)", 2: "(Auto mit Einspruch)", 3: "(Auto)" });
/** La ligne de l'échelle unique : { stufe, quelle, netz } ou null (pas lue, ligne absente, niveau illisible). */
export function eineSkalaZeile(katalogId, welt) {
  const q = welt && welt.wissen ? welt.wissen.zwillingEineSkala : undefined;
  const r = q && Array.isArray(q.zeilen) ? q.zeilen.find((x) => x && x.id === katalogId) : null;
  const n = r ? Number(r.stufe) : NaN;
  if (!r || !Number.isInteger(n) || n < 1 || n > 5) return null;
  const netz = r.netz == null ? null : Number(r.netz);
  return { stufe: n, quelle: txt(r.quelle) || null, netz: Number.isInteger(netz) ? netz : null };
}

/** Le niveau qu'un Auftrag demande (ch. 14) : ouvrir = informer (1), préparer = proposer (2), exécuter = « Ja » (3). */
export const STUFE_NOETIG = Object.freeze({ [STUFE.ZEIGEN]: 1, [STUFE.VORBEREITEN]: 2, [STUFE.AUSFUEHREN]: 3 });
/** Les noms des niveaux, comme le Regler (etape7/stand.js STUFEN), recopiés pour garder ce fichier pur. */
export const STUFE_NAME = Object.freeze({ 1: "Informieren", 2: "Vorschlagen", 3: "Nach Ja ausführen", 4: "Selbst in Grenzen", 5: "Lernt selbst" });

/**
 *  ① LES 18 AUFTRÄGE ET LEUR LIGNE DU CATALOGUE.
 *  `zeile` : l'identifiant de la ligne (KATALOG-1213.json), son libellé `e`, sa sorte `art`, son module `m` (pour le
 *  niveau de départ quand le serveur n'est pas lu : `aktion` → 2, sinon 1 ; module `lohn` → plafond 1, comme
 *  `zwilling_autonomie_stufe`). `recht` : la vue du menu qu'il faut pour le lancer (`null` = tout profil connecté ;
 *  `"mitarbeiter"` = le Mitarbeiter lui-même). `schirm` : l'écran où l'humain agit quand Josan prépare seulement.
 */
export const AUFTRAG_ZEILEN = Object.freeze({
  "tankbeleg-hochladen": { zeile: "9c0a071882", e: "Tankbeleg einreichen", art: "aktion", m: "ma-einreichen", recht: "mitarbeiter", schirm: null },
  "urlaub-beantragen": { zeile: "9b376beb9c", e: "Antrag vorbereiten: Urlaub / Krankmeldung / Material", art: "aktion", m: "assistent", recht: "mitarbeiter", schirm: null },
  "ersatz-suchen": { zeile: "599fa6d9fc", e: "Ersatz suchen (Ersatz-Kette öffnen)", art: "aktion", m: "assistent", recht: "abwesenheiten", schirm: "abwesenheiten" },
  "veille-setzen": { zeile: "756b7f7980", e: "Wache notieren („sag mir, wenn …“)", art: "aktion", m: "assistent", recht: null, schirm: null },
  "erinnern": { zeile: "8636d4653c", e: "Erinnern / Nachricht senden", art: "aktion", m: "assistent", recht: null, schirm: "msgs" },
  "nachricht-senden": { zeile: "8636d4653c", e: "Erinnern / Nachricht senden", art: "aktion", m: "assistent", recht: null, schirm: "msgs" },
  "verfuegbarkeit-fragen": { zeile: "5cea2bb215", e: "Nach der Verfügbarkeit fragen", art: "aktion", m: "assistent", recht: "plan", schirm: "plan" },
  "ln-vorbereiten": { zeile: "eeff4c629a", e: "LN · Vorbereitung anlegen", art: "aktion", m: "ln", recht: "ln", schirm: "ln" },
  "monat-pruefen": { zeile: "0b90588354", e: "Prüfassistent: schwere Punkte offen / abschlussbereit", art: "meldung", m: "lohn", recht: "lohnmonat", schirm: "lohnmonat" },
  "plan-schreiben": { zeile: "7b889101aa", e: "Im Plan schreiben (Person in freie Zeile der Schicht)", art: "aktion", m: "assistent", recht: "plan", schirm: "plan" },
  "unterkunft-buchen": { zeile: "b1feaac1e1", e: "Unterkunft entscheiden (vorbereiten)", art: "aktion", m: "assistent", recht: "unterkunft", schirm: "unterkunft" },
  "oeffnen": { zeile: "95d0a1f080", e: "Auftrag: „Ja, ausführen“ / „Nein“", art: "entscheidung", m: "assistent", recht: null, schirm: null },
  "krank-melden": { zeile: "9b376beb9c", e: "Antrag vorbereiten: Urlaub / Krankmeldung / Material", art: "aktion", m: "assistent", recht: "mitarbeiter", schirm: null },
  "material-anfragen": { zeile: "9b376beb9c", e: "Antrag vorbereiten: Urlaub / Krankmeldung / Material", art: "aktion", m: "assistent", recht: "mitarbeiter", schirm: null },
  "nachtrag-anlegen": { zeile: "e73f5c47b3", e: "Neues Projekt anlegen", art: "aktion", m: "projekte", recht: "projekte", schirm: "projekte" },
  "aufgabe-zuweisen": { zeile: "9963932999", e: "Aufgabe zuweisen (Abteilung, Titel, Priorität, Frist)", art: "entscheidung", m: "koordination", recht: "todos", schirm: "todos" },
  "fahrzeug-zuweisen": { zeile: "0cbe5a38d1", e: "Fahrzeug einem Mitarbeiter zuordnen / entziehen", art: "entscheidung", m: "fuhrpark", recht: "fzliste", schirm: "fzliste" },
  "fahrgemeinschaft-zusammenstellen": { zeile: "bdca9bbecc", e: "Fahrt anlegen aus erkanntem Vorschlag", art: "entscheidung", m: "fahrgemeinschaft", recht: "fahrgemeinschaft", schirm: "fahrgemeinschaft" },
});
export const AUFTRAG_ANZAHL = Object.keys(AUFTRAG_ZEILEN).length;

/** La ligne du catalogue d'un Auftrag (identifiant brut, ou forme « …:vorbereitet »). */
export const auftragZeile = (id) => AUFTRAG_ZEILEN[txt(id).replace(/:vorbereitet$/, "")] || null;

/** Le niveau d'une ligne quand le serveur n'est pas lu. 25.12. : 3 = « nach deinem Ja ». Avant, une lecture tombée valait 1 ou 2 : Wily disait « ich bereite das nur vor »
 *  pour « Fahrt anlegen », alors que la Geschäftsführung l'a réglée à 4. Le Ja reste une personne, et le serveur juge son droit. Paie : 1. */
const startStufe = (z) => (z.m === "lohn" ? 1 : 3);

/**
 *  Le niveau d'autonomie de la ligne d'un Auftrag. Lu dans `welt.wissen.zwillingAutonomie.zeilen` (stufe déjà bornée
 *  par la grenze côté serveur) ; non lu : le niveau de départ, et `gelesen: false` (Josan le dit).
 */
export function autonomieVon(auftragId, welt) {
  const z = auftragZeile(auftragId);
  if (!z) return null;
  const q = welt && welt.wissen ? welt.wissen.zwillingAutonomie : undefined;
  const r = q && Array.isArray(q.zeilen) ? q.zeilen.find((x) => x && x.id === z.zeile) : null;
  const eine = eineSkalaAn() ? eineSkalaZeile(z.zeile, welt) : null;   // J2 13.12 (tableau C l. 350) : l'échelle unique d'abord
  if (eine) return { zeile: z.zeile, e: z.e, stufe: eine.stufe, grenze: r && Number(r.grenze) ? Number(r.grenze) : null, gelesen: true, quelle: eine.quelle, netz: eine.netz };
  if (r && Number.isFinite(Number(r.stufe))) {
    return { zeile: z.zeile, e: z.e, stufe: Number(r.stufe), grenze: Number(r.grenze) || null, gelesen: true };
  }
  return { zeile: z.zeile, e: z.e, stufe: startStufe(z), grenze: null, gelesen: false };
}

/** Le droit : la vue de l'Auftrag (et celle du domaine qui l'a proposé) dans le menu vivant du profil. */
export function darfAuftrag(auftragId, kontext, ansicht = null) {
  const z = auftragZeile(auftragId);
  if (!z) return false;
  const drole = kontext && kontext.drole;
  if (z.recht === "mitarbeiter") return !drole && !!(kontext && kontext.person && txt(kontext.person.name));
  if (!drole) return false;
  let menu = [];
  try { menu = ansichtenVon(drole) || []; } catch { menu = []; }
  if (z.recht && !menu.includes(z.recht)) return false;
  if (ansicht && !menu.includes(ansicht)) return false;
  return true;
}

export const REFUS_RECHT = Object.freeze({ code: "kein_recht", text: "Dieser Auftrag gehört nicht zu deinem Bereich." });
export const REFUS_UNBEKANNT = Object.freeze({ code: "unbekannt", text: "Diesen Auftrag kennt Wily noch nicht." });

/**
 *  ② L'ÉCHELLE. Un befehl (auftragAusSatz, ou un geste) dont l'Auftrag demande plus que sa ligne ne permet devient
 *  une préparation : un seul pas, ouvrir l'écran où l'humain agit ; l'aperçu dit pourquoi. Un befehl permis reçoit
 *  la ligne et le niveau en clair (sans rien changer à ses pas). AUS : le befehl lui-même.
 */
export function autonomieAnwenden(befehl, { welt = null, schirm = null } = {}) {
  if (!befehl || !befehl.auftrag || !vollHandelnAn()) return befehl;
  const a = befehl.auftrag;
  const au = autonomieVon(a.id, welt);
  if (!au) return befehl;
  const noetig = STUFE_NOETIG[a.stufe] || 3;
  const stufeText = `Stufe ${au.stufe} · ${STUFE_NAME[au.stufe] || ""}`.trim();
  const herkunft = au.gelesen ? (au.quelle ? ` (${EINE_SKALA_QUELLE[au.quelle] || au.quelle}${au.netz != null ? ` · Netz ${au.netz} ${NETZ_NAME[au.netz] || ""}`.trimEnd() : ""})` : "") : " (nicht gelesen — es gilt der Startwert)";
  const klar = fragenAn(); const zeilen = klar ? [] : [["Aktion im Katalog", au.e], ["Selbstständigkeit", `${stufeText}${herkunft}`]];   // 24.12 : les mots de la machine (niveau, ligne) ne se lisent plus sur la carte
  if (au.stufe >= noetig) {
    return { ...befehl, autonomie: { ...au, noetig, erlaubt: true }, wartetAufJa: true,
      entwurf: befehl.entwurf || { art: "autonomie", zeilen },
      pruefungen: [...liste(befehl.pruefungen), { art: "autonomie", stand: "ok", text: klar ? "Wily führt das erst nach deinem Ja aus." : `Selbstständigkeit: ${stufeText}${au.quelle ? herkunft : ""} — genug für diesen Auftrag (er braucht Stufe ${noetig}); Wily führt ihn nach deinem Ja aus.` }] };
  }
  const z = auftragZeile(a.id);
  const ziel = txt(schirm) || (z && z.schirm) || null;
  const grund = klar ? "Wily bereitet das nur vor, ausführen tust du selbst. Die Geschäftsführung kann das in der Zwilling-Steuerung ändern." : `Diese Aktion steht auf ${stufeText}${herkunft}. „Nach Ja ausführen“ braucht Stufe ${noetig}: Wily bereitet nur vor, ausführen tust du selbst. Die Stufe stellt die Geschäftsführung im Regler ein.`;
  const geplant = liste(a.schritte).map((s) => txt(s && s.text)).filter(Boolean);
  const vorbereitet = ziel ? {
    id: `${a.id}:vorbereitet`, titel: `${a.titel} (vorbereitet)`, stufe: STUFE.ZEIGEN,
    schritte: [{ porte: TUER.GEH_ZU, args: { ziel, view: ziel }, text: "Den Schirm öffnen, auf dem du es selbst ausführst" }],
    vorschau: ["Den Schirm öffnen, auf dem du es selbst ausführst", "Den Vorgang im Verlauf eintragen"],
  } : null;
  return { ...befehl, titel: `${befehl.titel || a.titel} (vorbereitet)`, auftrag: vorbereitet, fehlt: vorbereitet ? [] : ["auftrag"],
    autonomie: { ...au, noetig, erlaubt: false, grund }, wartetAufJa: true,
    entwurf: { art: "autonomie", zeilen: [...zeilen, ...geplant.map((g) => ["Vorbereitet", g])] },
    pruefungen: [{ art: "autonomie", stand: "offen", text: grund }] };
}

/** Le befehl d'une phrase tapée, sous la clé : l'échelle appliquée. AUS (ou `null`) : l'entrée elle-même. */
export function vollBefehl(befehl, opt = {}) {
  if (!befehl || !vollHandelnAn()) return befehl;
  return autonomieAnwenden(befehl, opt);
}

// ------------------------------------------------------------
//  ③ DES RÉPONSES DE DOMAINE AUX GESTES.
// ------------------------------------------------------------
const kwJetzt = (welt) => { try { const k = isoWeek(welt && welt.jetzt ? new Date(welt.jetzt) : new Date()); return Number.isFinite(k) ? k : null; } catch { return null; } };
const mitarbeiter = (welt) => { const s = welt && welt.data && welt.data.stammdaten; return s && Array.isArray(s.mitarbeiter) ? s.mitarbeiter.filter(Boolean) : []; };
const nameVon = (welt, a) => txt(a && (a.name || a.maName)) || txt((mitarbeiter(welt).find((m) => txt(m.id) && txt(m.id) === txt(a && a.maId)) || {}).name);

/** Les personnes dont un Tankbeleg manque (la source du domaine Tankbelege), noms seulement, sans montant. */
function belegLuecken(welt) {
  const s = welt && welt.wissen ? welt.wissen.r_kraftstoff : null;
  if (!s || !Array.isArray(s.anfragen)) return [];
  const jetzt = welt && welt.jetzt ? new Date(welt.jetzt) : new Date();
  const namen = [];
  for (const a of s.anfragen) {
    let fehlt = false;
    try { fehlt = belegFehlt(a, jetzt); } catch { fehlt = false; }
    const n = fehlt ? nameVon(welt, a) : "";
    if (n && !namen.includes(n)) namen.push(n);
  }
  return namen;
}

/** Un geste : l'Auftrag à préparer, sa lecture (les cases que `zuAuftrag` attend), son libellé allemand. */
const geste = (auftrag, label, lesart, { werte = null, ansicht = null } = {}) => ({ auftrag, label, lesart, ...(werte ? { werte } : {}), ...(ansicht ? { ansicht } : {}) });

/**
 *  Les règles : quel domaine, quand il montre quelque chose d'ouvert, propose quels Aufträge.
 *  Chacune rend une liste de gestes (au plus trois au total par réponse).
 */
const REGELN = Object.freeze({
  kf_ln: (a, welt) => [geste("ln-vorbereiten", "LN vorbereiten", { verb: "bereite_vor", objekt: "ln", zeit: kwJetzt(welt) != null ? { kw: kwJetzt(welt) } : null, roh: "Leistungsnachweise vorbereiten" }, { ansicht: "ln" })],
  kf_ln_postfach: (a, welt) => [geste("ln-vorbereiten", "LN vorbereiten", { verb: "bereite_vor", objekt: "ln", zeit: kwJetzt(welt) != null ? { kw: kwJetzt(welt) } : null, roh: "Leistungsnachweise vorbereiten" }, { ansicht: "ln" })],
  schichten_unbesetzt: () => [geste("ersatz-suchen", "Ersatz suchen", { verb: "such", objekt: "kette", roh: "Ersatz suchen" }, { ansicht: "plan" })],
  schichten_problem: () => [geste("ersatz-suchen", "Ersatz suchen", { verb: "such", objekt: "kette", roh: "Ersatz suchen" }, { ansicht: "plan" })],
  kraftstoff_belege: (a, welt) => belegLuecken(welt).slice(0, 2).map((name) => geste("erinnern", "Erinnern: {name}",
    { verb: "erinnere", person: name, roh: `Erinnerung: Bitte den fehlenden Tankbeleg einreichen (${name})` }, { werte: { name }, ansicht: "fuel" })),
  unterkunft_fehlt: () => [geste("unterkunft-buchen", "Unterkunft entscheiden", { verb: "bereite_vor", objekt: "unterkunft", roh: "Unterkunft entscheiden" }, { ansicht: "unterkunft" })],
  kf_monatsabschluss: () => [geste("monat-pruefen", "Monat prüfen", { verb: "pruefe", objekt: "monat", roh: "Den Monat prüfen" }, { ansicht: "lohnmonat" })],
  kf_lohn_pruefung: () => [geste("monat-pruefen", "Monat prüfen", { verb: "pruefe", objekt: "monat", roh: "Den Monat prüfen" }, { ansicht: "lohnmonat" })],
  kf_projekte: () => [geste("nachtrag-anlegen", "Projekt oder Nachtrag anlegen", { verb: "bereite_vor", objekt: "auftrag", roh: "Projekt oder Nachtrag anlegen" }, { ansicht: "projekte" })],
  kf_nachtraege: () => [geste("nachtrag-anlegen", "Projekt oder Nachtrag anlegen", { verb: "bereite_vor", objekt: "auftrag", roh: "Projekt oder Nachtrag anlegen" }, { ansicht: "projekte" })],
  fuhrpark_zuordnung: () => [geste("fahrzeug-zuweisen", "Fahrzeug zuweisen", { verb: "ordne_zu", objekt: "fahrzeug", roh: "Fahrzeug zuweisen" }, { ansicht: "fzzuord" })],
  fuhrpark_anfragen: () => [geste("fahrzeug-zuweisen", "Fahrzeug zuweisen", { verb: "ordne_zu", objekt: "fahrzeug", roh: "Fahrzeug zuweisen" }, { ansicht: "fzpostfach" })],
  fahrgemeinschaft: () => [geste("fahrgemeinschaft-zusammenstellen", "Fahrgemeinschaft zusammenstellen", { verb: "bereite_vor", objekt: "fahrgemeinschaft", roh: "Fahrgemeinschaft zusammenstellen" }, { ansicht: "fahrgemeinschaft" })],
  zwilling_mein_offen: () => [geste("aufgabe-zuweisen", "Aufgabe zuweisen", { verb: "ordne_zu", objekt: "aufgabe", roh: "Aufgabe zuweisen" }, { ansicht: "lage" })],
  zwilling_vorausblick: (a) => [geste("veille-setzen", "Bescheid geben, wenn sich das ändert", { verb: "sag_mir_wenn", objekt: "frage", roh: `Sag mir, wenn sich ${a.titel || "das"} ändert` }, { ansicht: "lage" })],
});
const BUERO_IDS = new Set(["nachtrag-anlegen", "aufgabe-zuweisen", "fahrzeug-zuweisen", "fahrgemeinschaft-zusammenstellen"]);
export const GESTEN_MAX = 3;

/** Les Aufträge qu'une réponse de domaine propose à CE profil (droit vérifié). `[]` si rien. */
export function auftragVorschlaege(antwort, { kontext = null, welt = null } = {}) {
  const a = antwort && typeof antwort === "object" ? antwort : null;
  if (!a || a.art !== "wissen" || !a.gemessen || !liste(a.zeilen).length) return [];
  const regel = REGELN[a.domain];
  if (!regel) return [];
  let roh = [];
  try { roh = liste(regel(a, welt || {})); } catch { roh = []; }
  return roh.filter((g) => g && auftragZeile(g.auftrag) && (!BUERO_IDS.has(g.auftrag) || bueroAuftraegeAn()) && darfAuftrag(g.auftrag, kontext, g.ansicht))
    .slice(0, GESTEN_MAX);
}

/** Le résultat du Faktenraum, avec les Aufträge proposés posés sur la réponse de domaine. AUS : `e` lui-même. */
export function mitAuftragGesten(e, opt = {}) {
  if (!e || !e.antwort || e.antwort.art !== "wissen" || !vollHandelnAn()) return e;
  const auftraege = auftragVorschlaege(e.antwort, opt);
  return auftraege.length ? { ...e, antwort: { ...e.antwort, auftraege } } : e;
}

/** Pour `formulierung.js` : les gestes « auftrag » d'une réponse. Sans `a.auftraege` (AUS) : []. */
export function auftragGesten(a) {
  const l = a && Array.isArray(a.auftraege) ? a.auftraege : [];
  return l.map((g, i) => ({ id: `auftrag_${g.auftrag}${i ? `_${i}` : ""}`, art: "auftrag", label: g.label, ...(g.werte ? { werte: g.werte } : {}),
    auftrag: g.auftrag, lesart: g.lesart, ...(g.ansicht ? { ansicht: g.ansicht } : {}), ...(g.szenario ? { szenario: g.szenario } : {}) }));
}

/**
 *  LE GESTE CLIQUÉ → LE BEFEHL qui attend « Ja ». Rien n'est exécuté ici : le befehl entre dans le fil, son aperçu se
 *  lit, et seul le « Ja » appelle le livre des ordres. Le droit est vérifié une seconde fois.
 *  @returns `{ befehl, satz }` ou `{ refus }`.
 */
export function gesteBefehl(g, { tueren = null, kontext = null, welt = null, szenarioBefehl = null } = {}) {
  if (!g || g.art !== "auftrag") return { refus: REFUS_UNBEKANNT };
  if (g.szenario) {
    if (typeof szenarioBefehl !== "function") return { refus: REFUS_UNBEKANNT };
    return szenarioBefehl(g, { tueren, kontext });
  }
  if (!auftragZeile(g.auftrag)) return { refus: REFUS_UNBEKANNT };
  if (!darfAuftrag(g.auftrag, kontext, g.ansicht)) return { refus: REFUS_RECHT };
  const lesart = g.lesart && typeof g.lesart === "object" ? g.lesart : {};
  const zusatz = BUERO_IDS.has(g.auftrag) ? [BUERO_ZUSATZ] : [];
  const r = zuAuftrag(lesart, { tueren: tuerNamen(tueren), zusatz });
  const id = r.auftrag ? r.auftrag.id : r.id;
  if (id && id !== g.auftrag) return { refus: REFUS_UNBEKANNT };
  const satz = txt(lesart.roh) || txt(g.label);
  const befehl = { auftrag: r.auftrag || null, fehlt: r.fehlt || [], titel: r.auftrag ? r.auftrag.titel : (r.titel || g.label), lesart, ausWissen: true };
  return { befehl: autonomieAnwenden(befehl, { welt, schirm: g.ansicht && auftragZeile(g.auftrag).schirm === "msgs" ? g.ansicht : null }), satz };
}

/** Pour le banc et la fiche : l'état des 18 (ligne, niveau demandé, droit). */
export function auftragUebersicht(welt = null) {
  return Object.entries(AUFTRAG_ZEILEN).map(([id, z]) => ({ id, zeile: z.zeile, recht: z.recht, autonomie: autonomieVon(id, welt) }));
}

/** Le libellé d'un profil (pour les scénarios). */
export const profilLabel = (p) => DROLE_LABEL[p] || txt(p);

// ------------------------------------------------------------
//  ④ UN ORDRE N'EST PAS UNE QUESTION. Mesuré le 13.12 : sous `josan:wissen_voll_1213`, les domaines avalaient les
//  phrases d'ordre (« Ich bin krank », « Erinnere … an den Tankbeleg », « Bereite die Unterkunft … vor », « Ordne das
//  Fahrzeug zu ») : le Faktenraum les reconnaissait comme questions de domaine, et l'Auftrag n'était jamais proposé.
//  Sous cette clé, une réponse de DOMAINE (frage « wissen:… », hors scénario) cède la place à l'Auftrag que la
//  grammaire lit — sauf « zeig / erklär », qui sont des questions (la réponse de domaine porte déjà « öffnen »).
//  AUS : false, toujours (le chemin d'aujourd'hui).
// ------------------------------------------------------------
const FRAGE_VERBEN = new Set(["zeig", "erklaere"]);
export function auftragVorWissen(e, text, { zusatz = ["antrag", BUERO_ZUSATZ] } = {}) {
  if (vollHandelnAn() && e && (e.auftragOffen || (e.antwort && e.antwort.auftragOffen)) && NACHRICHT.test(txt(text))) return true;   // A5 25.12 : « Sag Alba: morgen ist frei » : « noch nichts geändert » ist keine Auskunft, die der Nachricht vorgeht
  if (!vollHandelnAn() || !e || !e.erkannt || !/^wissen:/.test(txt(e.frage)) || /szenario|^wissen:frage_/.test(txt(e.frage))) return false;
  let r = null;
  try { r = auftragAusSatzLesen(text, zusatz); } catch { r = null; }
  return !!(r && r.lesart && r.lesart.verb && !FRAGE_VERBEN.has(r.lesart.verb) && (r.auftrag || r.titel));
}
function auftragAusSatzLesen(text, zusatz) {
  const l = klarerKopf(text, lesenGrammatik(String(text || ""), { zusatz }));
  if (!l || !l.verb) return null;
  const r = zuAuftrag(l, { tueren: Object.values(TUER), zusatz });
  return r.auftrag || r.titel ? { ...r, lesart: l } : null;
}
