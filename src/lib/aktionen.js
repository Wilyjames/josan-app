// ============================================================
//  INFORMATIONS EN ACTIONS — Konzept Optimierung 08.08 §11, logique PURE.
//    11.1 Notifications : regroupement, priorité dynamique, action directe
//    11.2 Todo : priorité calculée, charge, dépendances
//
//  « 10 Tankbelege manquants sur 4 Baustellen » au lieu de dix cloches.
//  Une cloche par fait, c'est un compteur qui monte et que plus personne
//  ne regarde. Un fait par PROBLÈME, avec son montant et son bouton,
//  c'est une décision qu'on peut prendre.
//
//  Et la règle qui donne son sens au reste : la notification disparaît
//  quand le problème est RÉSOLU — pas quand elle a été lue.
// ============================================================
import { clean, euro, anzahlText } from "../lib/format.js"; import { berlinTag } from "./dates.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const norm = (s) => clean(s).toLowerCase();

// ============================================================
//  11.1 REGROUPEMENT
// ============================================================
/**
 * Regroupe par TYPE de problème. Le titre dit le nombre et l'étendue —
 * « 10 Tankbelege fehlen auf 4 Baustellen » — parce que ces deux
 * chiffres suffisent à décider si on s'en occupe maintenant.
 *  meldungen : [{ id, typ, titel?, baustelle?, maName?, betragCt?,
 *                 faelligAm?, createdAt?, schichtInStunden?, blockiert?,
 *                 ziel?, aktionen? }]
 */
// ============================================================
//  15.08 · DÉFAUT n°163 — ON COMPOSAIT LA PHRASE, PUIS ON DEMANDAIT SA
//  TRADUCTION.
//
//  Mesuré en production, cloche ouverte en français : « 2× Material-Übergabe
//  abgelehnt », « 2× Neue Kraftstoff-Anfrage », « Mindestbestand
//  unterschritten ». Le CADRE du panneau était traduit, les TITRES non.
//
//  Deux causes, la seconde plus profonde que la première :
//   ① seize titres sur vingt-deux n'avaient aucune traduction (corrigé dans
//     le bloc curé d'i18n.js) ;
//   ② et surtout, le titre d'un GROUPE était assemblé ICI en une phrase —
//     « 2× <titre> — 1 Baustelle(n) » — que l'écran passait ENSUITE à `tt`.
//     Cette clé-là n'existera jamais dans aucun dictionnaire : le nombre et
//     le lieu changent à chaque fois. On traduisait après avoir collé.
//
//  Le traducteur s'INJECTE donc : chaque morceau passe par lui AVANT le
//  collage, et l'assemblage reste à un seul endroit. Sans `t`, le
//  comportement est l'ancien (allemand) — aucun appelant ne casse.
// ============================================================
export function meldungenGruppieren(meldungen = [], { t = (s) => s } = {}) {
  const je = new Map();
  for (const m of meldungen || []) {
    if (!m || !clean(m.typ)) continue;
    const k = norm(m.typ) + "\u0000" + norm(clean(m.titel));   // revue 11.11 (P027-7) : un paquet « n× Titel » ne compte que les avis de CE titre
    if (!je.has(k)) je.set(k, { typ: m.typ, meldungen: [] });
    je.get(k).meldungen.push(m);
  }
  return [...je.values()].map((g) => {
    const orte = new Set(g.meldungen.map((m) => clean(m.baustelle)).filter(Boolean));
    const leute = new Set(g.meldungen.map((m) => clean(m.maName)).filter(Boolean));
    const betragCt = g.meldungen.reduce((s, m) => s + (+m.betragCt || 0), 0);
    const prio = g.meldungen.map(meldungPrioritaet);
    const spitze = prio.reduce((a, b) => (b.punkte > a.punkte ? b : a), prio[0]);
    const teile = [];
    if (orte.size) teile.push(`${orte.size} ${t("Baustelle(n)")}`);
    else if (leute.size) teile.push(`${leute.size} ${t("Mitarbeiter")}`);
    if (betragCt) teile.push(`${euro(R2(betragCt / 100))}`);
    // n°146 : le libellé HUMAIN est là, dans chaque meldung — et c'est
    // précisément quand il y en a PLUSIEURS qu'on le jetait pour la clé
    // machine (`material_uebergabe_abgelehnt`, `kraftstoff_anfrage`). Le
    // titre se dégradait à mesure que le problème grossissait : lisible à
    // une notification, illisible à dix. `typ` ne reste qu'en dernier
    // recours, pour les appelants qui n'envoient pas de titre.
    // n°163 : le NOYAU passe par le traducteur AVANT d'être collé au nombre.
    const nenner = t(clean(g.meldungen[0].titel) || clean(g.typ));
    return { typ: g.typ, anzahl: g.meldungen.length,
      baustellen: [...orte], mitarbeiter: [...leute], betragCt,
      punkte: spitze.punkte, stufe: spitze.stufe,
      gruende: spitze.gruende,
      meldungen: g.meldungen,
      // une seule ligne quand il y en a plusieurs, la ligne elle-même sinon
      titel: g.meldungen.length > 1
        ? `${g.meldungen.length}× ${nenner}` + (teile.length ? ` — ${teile.join(", ")}` : "")
        : nenner };
  }).sort((a, b) => b.punkte - a.punkte);
}

// ============================================================
//  11.1 PRIORITÉ DYNAMIQUE
// ============================================================
export const PRIO_STUFEN = ["niedrig", "normal", "hoch", "kritisch"];
export const PRIO_WORT = { niedrig: "kann warten", normal: "normal",
  hoch: "wichtig", kritisch: "kritisch" };

// ============================================================
//  n°313 — L'HABIT D'UNE PRIORITÉ. La feuille de style ne connaît que
//  TROIS mots (`.nc-item.p-kritisch/.p-wichtig/.p-info`) ; l'application
//  en écrit SEPT dans le champ `prioritaet` d'une notification. Mesuré à
//  l'écran le 21.08 sur `index-DXwvFUKv.js` : un `Dokument ABGELAUFEN`
//  (écrit `hoch`) rendait un bord `rgba(0,0,0,0)` — ENTIÈREMENT
//  TRANSPARENT — pendant que son cadet « Dokument läuft ab », écrit
//  `wichtig` par LA MÊME LIGNE DE CODE, recevait son ambre
//  `rgb(176,106,34)`. Le plus grave était le moins visible.
//
//  LA TABLE N'EST PAS INVENTÉE ICI — l'application se l'est déjà donnée
//  trois fois : `PRIO_WORT` dit `hoch → "wichtig"` ; l'en-tête de groupe
//  (`NotificationCenter` l.87-88) traduit DÉJÀ `stufe "hoch" → p-wichtig`
//  et tout le reste en `p-info` ; et `TODO_PRIO` (koordination) nomme
//  `info · wichtig · kritisch` comme le vocabulaire d'affichage, au point
//  de refuser tout autre mot (« Unbekannte Priorität »). On applique donc
//  à l'ITEM la table que le GROUPE applique déjà.
//
//  CE QUI N'EST PAS DÉCIDÉ ICI, ET QUI EST DIT : le rang d'un mot
//  qu'aucune des deux tables ne connaît (`warnung`, 4 sites d'écriture).
//  Il retombe sur `info` — exactement le défaut que la ligne 47 se donnait
//  DÉJÀ pour une priorité ABSENTE (`n.prioritaet || "info"`). Un habit par
//  défaut n'est pas un rang : c'est l'aveu qu'on ne sait pas classer le
//  mot, et il reste plus visible que le néant d'aujourd'hui.
//
//  NORMALISER À L'AFFICHAGE, PAS À LA SOURCE — et le motif est mesurable :
//  `notifications/logic.js#istOffen` lit le champ STOCKÉ et traite
//  `kritisch` (exige un accusé) autrement que `wichtig` (exige une
//  lecture). Réécrire les sites d'écriture `hoch → wichtig` changerait
//  donc EN SILENCE quelles notifications comptent comme ouvertes : ce
//  serait un changement de comportement, pas une correction d'habit.
export const PRIO_KLASSEN = ["kritisch", "wichtig", "info"];
/** Le mot écrit par un module → la classe que la feuille de style habille. */
export function prioKlasse(wort) {
  const w = norm(wort);
  if (w === "kritisch") return "kritisch";
  if (w === "wichtig" || w === "hoch") return "wichtig";
  return "info";
}
export const PRIO_REGELN_STANDARD = {
  proHundertEuro: 2, betragMax: 30,   // le montant pèse, mais ne domine pas
  schichtNahStunden: 24, schichtNahPunkte: 30,
  blockiertPunkte: 25,
  ueberfaelligPunkte: 20, faelligBaldPunkte: 10,
  proWocheAlter: 4, alterMax: 20,
  hochAb: 40, kritischAb: 70,
  // n°358 (Wortlaut 167) — le DÉCLARÉ pèse : les planchers atteignent seuls
  // leur étage (40 = hochAb, 70 = kritischAb). Un « wichtig » déclaré ne
  // pèse jamais comme un « info », et un « kritisch » déclaré rend son
  // groupe rouge même replié. Réglable comme le reste du barème.
  deklariertWichtigPunkte: 40, deklariertKritischPunkte: 70,
};
export const prioRegelnMitStandard = (r) => ({ ...PRIO_REGELN_STANDARD, ...(r || {}) });

/**
 * « Montant, délai, impact, Schicht proche, processus bloqués,
 * ancienneté. » Six critères, chacun avec sa raison en clair — parce
 * qu'une priorité qu'on ne peut pas expliquer ne se conteste pas, et
 * qu'une priorité qu'on ne peut pas contester finit ignorée.
 */
export function meldungPrioritaet(meldung = {}, { heute = new Date() } = {}, regeln = null) {
  const R = prioRegelnMitStandard(regeln);
  const m = meldung || {};
  const gruende = [];
  let punkte = 0;

  const betrag = (+m.betragCt || 0) / 100;
  if (betrag > 0) {
    const p = Math.min(R.betragMax, (betrag / 100) * R.proHundertEuro);
    punkte += p; gruende.push(`${euro(R2(betrag))}`);
  }
  if (m.schichtInStunden != null && +m.schichtInStunden >= 0
    && +m.schichtInStunden <= R.schichtNahStunden) {
    punkte += R.schichtNahPunkte;
    gruende.push(`Schicht in ${Math.round(+m.schichtInStunden)} h`);
  }
  if (m.blockiert) { punkte += R.blockiertPunkte; gruende.push("blockiert einen Vorgang"); }

  const tag = (d) => String(d || "").slice(0, 10);
  // S032-2 — LE JOUR DE LA MAISON EST CELUI DE BERLIN. `toISOString()` rend le
  // jour UTC : de 00:00 a 01:00 (ou 02:00 en ete) heure de Berlin, c'est encore
  // HIER, et tout le classement « en retard / bientot du » glissait d'un jour
  // pour qui ouvre l'ecran tot. Le fuseau est NOMME, jamais celui de la
  // machine : un conteneur en UTC doit donner le meme rang qu'un poste a Erfurt.
  const h = tag(heute instanceof Date
    ? heute.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })
    : heute);
  if (tag(m.faelligAm)) {
    const tage = Math.round((new Date(tag(m.faelligAm) + "T12:00:00") - new Date(h + "T12:00:00")) / 86400000);
    if (tage < 0) { punkte += R.ueberfaelligPunkte; gruende.push(`${anzahlText(-tage, "Tag", "Tage")} überfällig`); }
    else if (tage <= 2) { punkte += R.faelligBaldPunkte; gruende.push(tage === 0 ? "heute fällig" : tage === 1 ? "morgen fällig" : `fällig in ${tage} Tagen`); }   // revue 11.11 (P027-8)
  }
  if (berlinTag(c3oxUtc(m.createdAt))) {   // M3 c3ox (29.11) : le JOUR DE BERLIN de la création (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00) ; `tag` reste pour faelligAm, un jour
    const tage = Math.round((new Date(h + "T12:00:00") - new Date(berlinTag(c3oxUtc(m.createdAt)) + "T12:00:00")) / 86400000);   // M3 c3ox (29.11) : idem
    if (tage >= 7) {
      punkte += Math.min(R.alterMax, (tage / 7) * R.proWocheAlter);
      gruende.push(`${tage} Tage alt`);
    }
  }

  // ------------------------------------------------------------
  //  n°358 — LE SCORE ENTEND LE DÉCLARÉ (Wortlaut 167, décision de
  //  Proprietaire du 26.08 : « q12) a) c) »).
  //
  //  MESURÉ le 21.08 (concordance 0/12) : les six critères dynamiques
  //  ignoraient le mot que l'ÉMETTEUR avait déclaré — un « kritisch »
  //  écrit par la règle métier pesait ZÉRO ici, et le groupe « LN 2×
  //  abgelehnt — Eskalation » se rendait replié comme une info.
  //
  //  Le mot passe par `prioKlasse` — la table de l'affichage (n°313),
  //  qui range `hoch` avec `wichtig` (Wortlaut 173 / n°344 : hoch porte
  //  le devoir d'un wichtig). Les planchers atteignent SEULS leur étage
  //  (40 = hochAb, 70 = kritischAb) : l'en-tête d'un groupe replié
  //  hérite ainsi du MAXIMUM déclaré de ses items par la mécanique
  //  existante (`spitze` prend le plus haut score) — Wortlaut 167 (a) —
  //  et le classement l'entend — (c). Les critères s'ADDITIONNENT : un
  //  wichtig déclaré qui vieillit peut devenir kritisch, jamais l'inverse.
  //  La raison est nommée : une priorité qu'on ne peut pas expliquer ne
  //  se conteste pas.
  // ------------------------------------------------------------
  const dekl = prioKlasse(m.prioritaet);
  if (dekl === "kritisch") { punkte += R.deklariertKritischPunkte; gruende.push("als kritisch gemeldet"); }
  else if (dekl === "wichtig") { punkte += R.deklariertWichtigPunkte; gruende.push("als wichtig gemeldet"); }

  punkte = R2(punkte);
  const stufe = punkte >= R.kritischAb ? "kritisch" : punkte >= R.hochAb ? "hoch"
    : punkte > 0 ? "normal" : "niedrig";
  return { punkte, stufe, wort: PRIO_WORT[stufe], gruende,
    text: gruende.join(" · ") || "nichts Dringendes" };
}

// ============================================================
//  11.1 « la notification disparaît quand le problème est RÉSOLU »
// ============================================================
/**
 * Le test de survie. Une notification lue n'est pas une notification
 * traitée : seule la disparition du FAIT la ferme.
 *  meldung : { id, typ, refId }
 *  offeneFakten : Set|[] des clés `typ:refId` encore ouvertes
 */
export function meldungNochGueltig(meldung, offeneFakten) {
  const m = meldung || {};
  if (!clean(m.typ) || !clean(m.refId)) return true;   // sans référence, on ne juge pas
  const set = offeneFakten instanceof Set ? offeneFakten : new Set(offeneFakten || []);
  return set.has(`${norm(m.typ)}:${clean(m.refId)}`);
}
export function meldungenAufraeumen(meldungen = [], offeneFakten = []) {
  const set = offeneFakten instanceof Set ? offeneFakten : new Set(offeneFakten || []);
  const bleiben = [], erledigt = [];
  for (const m of meldungen || [])
    (meldungNochGueltig(m, set) ? bleiben : erledigt).push(m);
  return { bleiben, erledigt };
}

// ============================================================
//  11.2 TODO — priorité, dépendances, charge
// ============================================================
/**
 * « Rechnung erstellen bloquée jusqu'à : LN accepté, A-Nummer présente. »
 * Une tâche dont les conditions ne sont pas réunies n'est pas « en
 * retard » : elle attend. La confondre avec du retard fait grossir une
 * liste que plus personne ne croit.
 *  aufgabe : { id, titel, abhaengigkeiten: [{ text, erfuellt }] }
 */
export function aufgabeBereit(aufgabe = {}) {
  const offen = (aufgabe.abhaengigkeiten || []).filter((d) => d && !d.erfuellt);
  return { bereit: offen.length === 0, wartetAuf: offen.map((d) => clean(d.text)),
    text: offen.length ? `wartet auf: ${offen.map((d) => clean(d.text)).join(", ")}` : "kann starten" };
}

/** §11.2 — la priorité d'une tâche : le même barème que les
 *  notifications, plus ce qu'elle bloque en aval. Une tâche en attente
 *  perd sa priorité : elle ne dépend pas de celui à qui on la reproche. */
export function aufgabePrioritaet(aufgabe = {}, ctx = {}, regeln = null) {
  const bereit = aufgabeBereit(aufgabe);
  const basis = meldungPrioritaet({
    betragCt: aufgabe.betragCt, faelligAm: aufgabe.deadline,
    createdAt: aufgabe.createdAt, blockiert: aufgabe.blockiertSchicht,
    schichtInStunden: aufgabe.schichtInStunden,
  }, ctx, regeln);
  const gruende = [...basis.gruende];
  let punkte = basis.punkte;
  const blockiert = +aufgabe.blockiertAufgaben || 0;
  if (blockiert > 0) { punkte = R2(punkte + Math.min(20, blockiert * 5));
    gruende.push(`blockiert ${blockiert} weitere ${blockiert === 1 ? "Aufgabe" : "Aufgaben"}`); }
  if (!bereit.bereit) {
    punkte = 0;   // elle attend : ce n'est pas à elle de porter l'urgence
    gruende.length = 0;
    gruende.push(bereit.text);
  }
  const R = prioRegelnMitStandard(regeln);
  const stufe = !bereit.bereit ? "niedrig"
    : punkte >= R.kritischAb ? "kritisch" : punkte >= R.hochAb ? "hoch"
      : punkte > 0 ? "normal" : "niedrig";
  return { ...aufgabe, bereit: bereit.bereit, wartetAuf: bereit.wartetAuf,
    punkte, stufe, wort: PRIO_WORT[stufe], gruende,
    text: gruende.join(" · ") || "nichts Dringendes" };
}

/**
 * §11.2 — LA CHARGE par personne : « 12 tâches, 5 urgentes, 3 bloquent
 * une Schicht ». Le troisième chiffre est le seul qui dise s'il faut
 * aider quelqu'un aujourd'hui.
 */
export function auslastung(aufgaben = [], ctx = {}, regeln = null) {
  const je = new Map();
  for (const a of aufgaben || []) {
    if (!a) continue;
    const wer = clean(a.besitzer) || "—";
    const p = aufgabePrioritaet(a, ctx, regeln);
    const g = je.get(wer) || { besitzer: wer, gesamt: 0, dringend: 0,
      blockierenSchicht: 0, wartend: 0, betragCt: 0 };
    g.gesamt += 1;
    if (p.stufe === "hoch" || p.stufe === "kritisch") g.dringend += 1;
    if (a.blockiertSchicht) g.blockierenSchicht += 1;
    if (!p.bereit) g.wartend += 1;
    g.betragCt += +a.betragCt || 0;
    je.set(wer, g);
  }
  return [...je.values()].map((g) => ({ ...g,
    text: `${g.gesamt} Aufgaben, ${g.dringend} dringend`
      + (g.blockierenSchicht ? `, ${g.blockierenSchicht} blockieren eine Schicht` : "")
      + (g.wartend ? `, ${g.wartend} warten auf andere` : "") }))
    .sort((a, b) => b.blockierenSchicht - a.blockierenSchicht || b.dringend - a.dringend);
}

/**
 * §11.1 — LA PROCHAINE CHOSE À FAIRE. Un seul élément : celui dont le
 * traitement change le plus de choses. Une liste triée reste une liste ;
 * une phrase se lit.
 */
export function naechsteAktion(meldungen = [], aufgaben = [], ctx = {}, regeln = null) {
  // n°163 : le traducteur voyage dans le contexte, comme `heute`. Et le
  // candidat porte désormais l'ID de sa première meldung : apparier par
  // LIBELLÉ cassait dès que le libellé changeait de langue.
  const t = typeof ctx.t === "function" ? ctx.t : (s) => s;
  const kandidaten = [
    ...meldungenGruppieren(meldungen, { t }).map((g) => ({
      art: "meldung", punkte: g.punkte, titel: g.titel, gruende: g.gruende,
      id: (g.meldungen[0] || {}).id || null,
      ziel: (g.meldungen[0] || {}).ziel || null })),
    ...(aufgaben || []).map((a) => aufgabePrioritaet(a, ctx, regeln))
      .filter((a) => a.bereit)
      .map((a) => ({ art: "aufgabe", punkte: a.punkte, titel: t(clean(a.titel)),
        id: a.id || null, gruende: a.gruende, ziel: a.ziel || null })),
  ].sort((a, b) => b.punkte - a.punkte);
  const beste = kandidaten[0];
  if (!beste || beste.punkte <= 0) return null;
  return { ...beste, wort: "Als Nächstes",
    text: `${beste.titel}${beste.gruende.length ? " — " + beste.gruende.join(" · ") : ""}` };
}

// M3 c3ox (29.11) : un instant SANS fuseau se lit en UTC (on ajoute « Z »), comme `instantTag` (kraftstoff/belegStellvertretend.js) ; un jour seul, une Date et un illisible passent tels quels.
function c3oxUtc(x) { if (x instanceof Date) return x; const s = String(x == null ? "" : x).trim(); return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s) ? s + "Z" : s; }
