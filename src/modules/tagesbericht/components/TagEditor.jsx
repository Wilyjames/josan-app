// ============================================================
//  TAGESBERICHT · TagEditor — la saisie d'un jour (lot A4, 24.11.2026, SUIVI 1065n).
//
//  <TagEditor bericht={Bericht} datum="YYYY-MM-DD" nurLesen={bool} onGespeichert={(tag)=>…} />
//  (+ onNeuLaden facultatif : relire le Bericht après un conflit 40001, voir plus bas).
//  (+ B · Dialog, facultatifs, posés SEULEMENT par DialogTagRahmen sous la clé tagesbericht:dialog : zusatzBloecke —
//  les tâches reçues et acceptées ce jour-là, bloc tb-funktion--weitergabe ; themaZusatz(thema) — le fil et les gestes
//  sous chaque ThemaKarte. Absents : l'éditeur de la Stufe A au bit près.)
//
//  CE QU'IL MONTRE.
//   · L'en-tête du jour : date longue en allemand, KW (kwLabel), statut (liste STATUS + vide, par
//     JosanWahl : jamais de liste native, Wortlaut 459),
//     Von/Bis (ZeitWahl), les heures (tagStunden → stundenText), le badge « Nachgetragen ».
//   · Les blocs par fonction, tels que themenAmTag(bericht, datum) les rend (logic.js, A2) : un
//     bloc de remplacement porte tb-funktion--vertretung et la mention « Vertretung ».
//   · Une ThemaKarte par tâche (numéro dans le bloc, titre, les trois FELDER).
//   · La proposition d'heure (zeitVorschlag) dès qu'un texte est saisi et que Von/Bis sont vides :
//     une proposition, jamais une écriture — il faut la reprendre d'un geste.
//
//  CE QU'IL ÉCRIT. Rien pendant la frappe : après une pause de PAUSE_MS (1,5 s), ou sur
//  « Speichern » (ou Ctrl/Cmd+S), le jour part ENTIER par useTagSpeichern() (hooks.js, A3), avec
//  la version LUE : { datum, tag: p_tag, version }. p_tag = { status, von, bis, eintraege } où un
//  texte vide (ou de blancs) part en null — le serveur ramène lui aussi '' à null.
//   · 40001 : « Ein anderes Gerät war schneller » + « Neu laden ». Plus AUCUN envoi depuis cet
//     éditeur tant que le jour n'est pas relu : on n'écrase jamais l'autre appareil.
//   · 22023 : le message du serveur, tel quel, sous le champ concerné (heure, statut, ou le
//     dernier champ touché).
//   · Une heure incomplète (Von sans Bis, Bis avant Von) ne part pas d'elle-même : le champ le dit.
//
//  SÛRETÉ DE LA SAISIE (relecture TB.2) — rien de tapé ne se perd, rien n'est écrasé.
//   · Quitter : au démontage, à visibilitychange → hidden et à pagehide, la frappe en attente part
//     TOUT DE SUITE (même appel speichern, même version) au lieu d'attendre la pause.
//   · 40001 puis relecture : les champs touchés depuis le dernier envoi réussi sont gardés ; après la
//     relecture, le serveur fait foi dans les champs et la saisie est montrée sous chacun
//     (« Deine nicht gespeicherte Eingabe » + Übernehmen / Verwerfen) — jamais appliquée seule.
//   · Brouillons (N2, DSGVO, entwurfAblage.js) : tous effacés à la déconnexion ; celui d'un autre
//     profil jamais lu, effacé ; au plus 14 jours.
//   · Hors ligne : un brouillon par (profil, datum) dans localStorage (commodité locale seulement,
//     sous try/catch ; jamais lu ni écrit en lecture seule) ; « Offline — wird gesendet, sobald
//     Verbindung besteht » ; renvoi à l'événement online ; effacé après un envoi réussi. Au montage,
//     un brouillon de la MÊME version reprend la frappe (puis part) ; un brouillon plus vieux que le
//     serveur n'est que proposé, comme après un 40001.
//
//  nurLesen (la GF) : aucun champ éditable, aucun bouton, aucun envoi.
//  A+2 (fiche TB.2 FICHE 2, Art. 17) : `onSchwaerzen({ datum, thema_id, feld, version })` facultatif, lu SEULEMENT
//  en lecture voulue (nurLesen de l'appelant — jamais sur son propre éditeur, ni pour un jour futur) : un bouton
//  « Schwärzen » sous chaque champ non vide, une confirmation (frage), l'appel avec la version LUE ; le champ vidé
//  se lit « — geschwärzt — » ; un refus montre le message du serveur tel quel. Absent : le rendu d'hier.
//  Un jour FUTUR (datum > aujourd'hui, jour de Berlin : heuteIso de lib/dates.js) :
//   · jusqu'à J+VORAUS_TAGE (90) : une absence à l'avance, rien d'autre — seul le statut s'ouvre, limité à
//     VORAUS_STATUS (Urlaub, Frei) et vide ; ni heures, ni tâches ; p_tag part sans heures ni entrées
//     (le serveur n'accepte pas plus, relecture TB.2 / T-1) ;
//   · au-delà : lecture seule ; la planification s'écrit dans « Geplant » du jour même.
//  F1 (fiche TB.2 FICHE 3, clé tagesbericht:schnell — client seul) : `schnell = tagesberichtSchnellAn() && !nurLesen`.
//  Clé AUS : le rendu d'hier, mêmes octets. AN — PROPOSER ≠ ÉCRIRE : rien n'est posé sans un tap (ni statut, ni heure,
//  ni texte), aucun champ rempli n'est écrasé :
//   · le statut en puces (StatusPuecke ; le JosanWahl d'hier devient « Mehr … ») ; le statut du dernier rapport est
//     entouré, jamais choisi ;
//   · « Wie immer · {von}–{bis} » (zeitVorschlag) dès que Von et Bis sont vides, hors jour futur et hors statut sans
//     heure — un tap pose les deux, par le même chemin que la saisie (aendern(…, "zeit")) ;
//   · « Seit deinem letzten Bericht » (GeplantBlock) : le Geplant du dernier rapport, en Punkts à reprendre d'un tap ;
//   · au téléphone (< 640 px), les tâches se replient (jamais celle qui a le focus, une erreur 22023 ou une saisie
//     proposée après 40001) ; « Alle aufklappen » / « Zuklappen » ;
//   · la barre basse collante (SchnellLeiste) : le role="status" d'hier y passe, « Tag fertig » = speichern() tout de
//     suite, puis « Nächster offener Tag » (onTagOeffnen, facultatif) ; le 40001 y vit ;
//   · 40001 : la saisie proposée en deux colonnes (« Auf dem Server » | « Deine Eingabe (dieses Gerät) »).
//  Aucun envoi sans cet écran ouvert : seuls les envois d'hier (pause, quitter, online) ; aucun worker, aucune file.
//  C1 (clé tagesbericht:vorrat, Wochenvorrat) : `geplantZusatz = { datum, thema_id, zeile, id, n }` facultatif — le
//  geste « In Geplant übernehmen » du Wochenvorrat. Une fois par geste (id|n), si le jour est éditable (ni lecture, ni
//  futur) et la tâche du jour : la ligne s'AJOUTE à la fin du champ Geplant de la tâche (rien n'est enlevé, Erledigt
//  jamais touché), comme une frappe (même brouillon, même envoi après la pause, même version) ;
//  `onZusatzUebernommen()` prévient l'appelant, qui oublie le geste. Absent : le rendu et le comportement d'hier.
//
//  F2 (Vorschlag, clé tagesbericht:vorschlag EN PLUS du module — `tagesberichtVorschlagAn()`) : pour SON jour, de
//  aujourd'hui à J−7, jamais en lecture, jamais un jour futur ni un jour Urlaub / Krank / Frei, le panneau « Aus dem
//  Cockpit » (VorschlagPanel) au-dessus des tâches. Un geste « Übernehmen » / « Anhängen » / « Erledigt » / « Noch
//  offen » est une frappe comme une autre (même enregistrement, même conflit PT409 depuis FIX6) : jamais un champ rempli écrasé (on
//  ajoute une ligne), jamais un statut ni une heure. La marque « aus Vorschlag » s'affiche aussitôt et part au serveur
//  (tagesbericht_herkunft_setzen) APRÈS l'enregistrement réussi du champ ; une frappe sur un champ « vorschlag » le
//  marque « vorschlag_bearbeitet ». Clé AUS : aucun panneau, aucune marque, aucune requête — l'éditeur d'hier.
//  F3 (clé tagesbericht:josan, concept v7 §4 « F2+ », Q7) : son propre jour d'AUJOURD'HUI, à partir de 16 h (Berlin),
//  hors Urlaub/Krank/Frei : la carte du soir de Josan (JosanAbendKarte), repliée. Josan PROPOSE ; « In den Tagesbericht »
//  est le geste de la personne : la ligne s'AJOUTE au champ choisi (josan.vorschlagAnhaengen, jamais d'écrasement) et
//  part par la voie habituelle (pause, puis tagesbericht_tag_schreiben). Josan ne touche jamais statut, Von ni Bis.
//  F4 (clé tagesbericht:diktat) : en écriture, un micro sous chaque champ SEULEMENT si la reconnaissance tourne sur
//  l'appareil (diktat.lokalBereit, toujours en de-DE) ; le texte dicté final s'ajoute au champ comme une frappe ; un SEUL
//  « Zustimmung zurückziehen » pour tout l'écran (DiktatZustimmungLeiste). Clés AUS : le rendu d'hier.
//  F4b (clé tagesbericht:diktat_online, décision GF 27.11.2026) : sous la clé, le micro se montre dès que le navigateur a une
//  classe de reconnaissance (lecture, aucune sonde) ; au clic, le chemin local reste préféré, sinon la reconnaissance en
//  ligne du navigateur avec son accord distinct (DiktatOnlineZustimmungLeiste pour le retirer) ; le texte va au curseur.
//  ZUSTIMMUNG IM TEAM (Geschäftsleitung, 27.11.2026) : sous cette clé, teamZustimmung() — aucune Leiste de retrait.
//  KOMPAKT (clé tagesbericht:kompakt, 26.11.2026 — demande de la propriétaire) : `kompakt = tagesberichtKompaktAn()`, en
//  écriture seulement, jamais pour une absence à l'avance. AN :
//   · chaque Aufgabe n'a plus que « Erledigt » ; un Geplant ou un Zielbezug DÉJÀ écrit (serveur, brouillon ou saisie
//     proposée) reste montré et part tel quel (rien n'est jamais effacé ni réécrit) ; Bezug zu Ziel / Hindernis ne sont
//     plus proposés (ZielBezugWahl `nurGesetzt` : seulement un lien déjà posé) ;
//   · UN « Geplante Tätigkeiten » pour tout le jour, à la fin du Tagesbericht, après la dernière Aufgabe : `entwurf.geplant`
//     → p_tag.geplant (tagesbericht_tage.geplant, 20261126100000) ; même brouillon, même envoi, même conflit ;
//   · les gestes qui AJOUTENT au Geplant d'une Aufgabe (« Noch offen », Vorschlag, Josan, Wochenvorrat) ajoutent au
//     Geplant du jour quand celui de l'Aufgabe n'est pas montré.
//  En lecture, clé AN : un Geplant / Zielbezug vide d'une Aufgabe n'est plus montré. Le Geplant du jour se LIT dès qu'il
//  existe (clé AN ou AUS : la donnée n'existe que si elle a été écrite sous la clé). Clé AUS : l'éditeur d'hier.
//  Paie : aucun lien. Aucune couleur ici : seulement les classes tb-* du contrat (§4).
// ============================================================
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt, activeLocale } from "../../../i18n.js";
import { formatFuer, heuteIso, berlinTagPlus } from "../../../lib/dates.js";
import { STATUS, FELDER, statusLabel, STATUS_OHNE_BERICHT, STATUS_KEIN_ARBEITSTAG } from "../konstanten.js";
import { themenAmTag, tagStunden, zeitVorschlag, kwLabel, stundenText, tagErfasst } from "../logic.js";
import { useTagSpeichern, tagesberichtNeuLaden } from "../hooks.js";
import { tagesberichtVorschlagAn, tagesberichtDesignAn } from "../schalter.js";
import VorschlagPanel, { HerkunftQuelle } from "./VorschlagPanel.jsx";
import ThemaKarte, { EingabeRest } from "./ThemaKarte.jsx";
import ZeitWahl from "./ZeitWahl.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de liste native
import { istLeer } from "../textFormat.js";
import { frage } from "../../../lib/frage.js";
import { entwurfSchluessel, entwurfLesen, entwurfSchreiben, entwurfLoeschen, entwuerfeAufraeumen, entwurfWacheStarten, nachsendenAn, editorOffen } from "../entwurfAblage.js";
import { tagesberichtSchnellAn } from "../schalter.js";
import { zuletztStatus, themenStand, naechsterOffen, anhaengen, STATUS_OHNE_ZEIT } from "../schnell.js";
import { berlinTeile } from "../../../lib/dates.js";
import StatusPuecke from "./StatusPuecke.jsx";
import GeplantBlock from "./GeplantBlock.jsx";
import SchnellLeiste from "./SchnellLeiste.jsx";
import { tagesberichtJosanAn, tagesberichtDiktatAn } from "../schalter.js";
import { istAbend, msBisAbend, vorschlagAnhaengen, JOSAN_FELDER } from "../josan.js";
import { lokalBereitEinmal } from "../diktat.js";
import JosanAbendKarte from "./JosanAbendKarte.jsx";
import DiktatKnopf, { DiktatZustimmungLeiste, DiktatOnlineZustimmungLeiste, diktatOnlineSichtbar } from "./DiktatKnopf.jsx";
import { textEinsetzen, teamZustimmung } from "../diktatOnline.js";
import { geplantMitZeile } from "../vorrat.js";   // C1 : « In Geplant übernehmen » (clé tagesbericht:vorrat)
// E2 (25.11.2026) : « Bezug zu Ziel » et « Hindernis » sous chaque tâche, SEULEMENT sous la clé tagesbericht:ziele.
import { tagesberichtZieleAn } from "../schalter.js";
import ZielBezugWahl from "./ZielBezugWahl.jsx";
// Kompakt (26.11.2026) : un seul « Geplant » pour le jour, à la fin (clé tagesbericht:kompakt).
import { tagesberichtKompaktAn } from "../schalter.js";
import { TEXT_MAX } from "../konstanten.js";
import SchreibFeld from "./SchreibFeld.jsx";
import TextAnzeige from "./TextAnzeige.jsx";

/** Kompakt : le champ du jour (même libellé et même aide que le Geplant d'une Aufgabe). */
const TAG_GEPLANT = FELDER.find((f) => f.key === "geplant");
/** Kompakt : les champs d'une Aufgabe autres qu'Erledigt, montrés seulement s'ils ont déjà un texte. */
const ALT_FELDER = Object.freeze(["geplant", "zielbezug"]);
// D5 (Fristen, 20261126120000) : « Frist: Mo 10.12. » sur la carte de SA tâche, SEULEMENT sous la clé tagesbericht:fristen.
import { tagesberichtFristenAn } from "../schalter.js";
import { tagesberichtAnhangAn } from "../schalter.js";   // Anhänge (27.11, clé tagesbericht:anhang)
import AnhaengeBlock from "./AnhaengeBlock.jsx";
import { FristMarke, FristenListe } from "./Fristen.jsx";
// Design TB.2 n° 15 / n° 16 (clé tagesbericht:design) : les cases de la colonne de contexte (null hors clé : rien ne bouge).
import { useKontextFach } from "../kontextFach.js";
import { tagesberichtDialogAn } from "../schalter.js";   // Design n° 17 : la Weitergabe (clé dialog) sous la clé design
import { tagesberichtStatusAlleinAn } from "../schalter.js";   // HOTFIX TB-28 (clé tagesbericht:status_allein_1128)
import { STATUS_ERFASST_OHNE_TEXT } from "../konstanten.js";

/** Design n° 15 / 16 : `inhalt` dans la case de contexte `fach` (un portail), sinon à sa place d'hier. */
const imFach = (fach, inhalt) => (fach && inhalt ? createPortal(inhalt, fach) : inhalt);

/** Intégration B+E : sous une tâche, « Bezug zu Ziel » (E, clé tagesbericht:ziele) PUIS le fil du dialogue
 *  (B, clé tagesbericht:dialog). Une seule clé allumée : son bloc tel quel ; aucune : undefined (la carte d'hier). */
function zusatzVereint(ziel, dialog) {
  if (ziel != null && dialog != null) return <>{ziel}{dialog}</>;
  if (ziel != null) return ziel;
  return dialog != null ? dialog : undefined;
}

/** La pause de frappe avant l'enregistrement automatique. */
const PAUSE_MS = 1500;
const FELD_KEYS = FELDER.map((f) => f.key);
const KONFLIKT = "40001";
/** Un jour futur jusqu'à J+90 n'accepte qu'une absence à l'avance (serveur, relecture TB.2). */
const VORAUS_TAGE = 90;
const VORAUS_STATUS = Object.freeze(["urlaub", "frei"]);
const UNGUELTIG = "22023";

/** Le brouillon local d'un jour, par profil et date : la seule porte est entwurfAblage.js (N2, DSGVO :
 *  purge à la déconnexion, jamais le brouillon d'un autre profil, 14 jours au plus). */
//  Sans profil_id : pas de clé (null), donc aucun brouillon écrit ni lu (fiche TB.2 FICHE 2 : plus de repli « ich »).
const entwurfSchluesselFuer = (bericht, datum) => entwurfSchluessel((bericht && bericht.profil_id) || null, datum);
const ablageLesen = (k) => entwurfLesen(k);
const ablageSchreiben = (k, wert) => entwurfSchreiben(k, wert);
const ablageLoeschen = (k) => entwurfLoeschen(k);
const offline = () => typeof navigator !== "undefined" && !!navigator && navigator.onLine === false;

const tagAusBericht = (bericht, datum) => ((bericht && bericht.tage) || []).find((t) => t && t.datum === datum) || null;

/** Le brouillon local d'un jour : les textes en chaînes (jamais null dans un champ). */
//  Kompakt : `geplant` (le Geplant du jour, chaîne) n'y est que si la clé est allumée (`mitTag`) — sinon le brouillon
//  d'hier, mêmes clés, et p_tag ne le porte pas (le serveur garde alors la valeur du jour).
function entwurfAus(tag, mitTag = false) {
  const eintraege = {};
  for (const e of (tag && tag.eintraege) || []) {
    if (!e || !e.thema_id) continue;
    const z = {};
    for (const k of FELD_KEYS) z[k] = e[k] == null ? "" : String(e[k]);
    eintraege[e.thema_id] = z;
  }
  const basis = { status: (tag && tag.status) || "", von: (tag && tag.von) || null, bis: (tag && tag.bis) || null, eintraege };
  return mitTag ? { ...basis, geplant: tag && tag.geplant != null ? String(tag.geplant) : "" } : basis;
}

/** Un brouillon relu du stockage, remis en forme (ou null s'il est illisible). */
function entwurfPruefen(x, mitTag = false) {
  if (!x || typeof x !== "object" || !x.eintraege || typeof x.eintraege !== "object") return null;
  const eintraege = {};
  for (const [id, e] of Object.entries(x.eintraege)) {
    if (!e || typeof e !== "object") continue;
    const z = {};
    for (const k of FELD_KEYS) z[k] = e[k] == null ? "" : String(e[k]);
    eintraege[id] = z;
  }
  const zeit = (v) => (typeof v === "string" && /^\d{2}:\d{2}$/.test(v) ? v : null);
  const basis = { status: typeof x.status === "string" ? x.status : "", von: zeit(x.von), bis: zeit(x.bis), eintraege };
  return mitTag && typeof x.geplant === "string" ? { ...basis, geplant: x.geplant } : basis;   // Kompakt : le Geplant du jour
}

/** Ce qui, des champs touchés en local, diffère du serveur : { status | zeit:{von,bis} | "<thema>:<feld>": text }. */
function restAus(lokal, beruehrt, server) {
  const r = {};
  for (const k of beruehrt || []) {
    if (k === "status") { if ((lokal.status || "") !== (server.status || "")) r.status = lokal.status || ""; continue; }
    if (k === "zeit") {
      if ((lokal.von || null) !== (server.von || null) || (lokal.bis || null) !== (server.bis || null)) r.zeit = { von: lokal.von || null, bis: lokal.bis || null };
      continue;
    }
    if (k === "geplant") {   // Kompakt : le Geplant du jour
      const a = String(lokal.geplant || ""), b = String(server.geplant || "");
      if (a.trim() && a.trim() !== b.trim()) r.geplant = a;
      continue;
    }
    const i = k.lastIndexOf(":");
    if (i <= 0) continue;
    const id = k.slice(0, i), f = k.slice(i + 1);
    if (!FELD_KEYS.includes(f)) continue;
    const a = String(((lokal.eintraege || {})[id] || {})[f] || ""), b = String(((server.eintraege || {})[id] || {})[f] || "");
    if (a.trim() && a.trim() !== b.trim()) r[k] = a;
  }
  return Object.keys(r).length ? r : null;
}

// Z3 24.12 — L'ENREGISTREMENT EST ARRIVÉ, SA RÉPONSE S'EST PERDUE. L'envoi suivant portait encore l'ancienne version : le serveur
// répondait « ein anderes Gerät », et le texte tapé depuis quittait le champ. Chaque envoi sans réponse reste noté (`unklar`,
// aussi dans le brouillon) : si le serveur porte exactement ce que cet appareil a envoyé, c'est sa propre écriture, on continue.
const UNKLAR_MAX = 6;
const feldWert = (e, k) => {
  if (k === "status") return e.status || "";
  if (k === "zeit") return `${e.von || ""}|${e.bis || ""}`;
  if (k === "geplant") return (leerZuNull(e.geplant) || "").trim();
  const i = k.lastIndexOf(":");
  return (leerZuNull(((e.eintraege || {})[k.slice(0, i)] || {})[k.slice(i + 1)]) || "").trim();
};
const eigenesEcho = (unklar, server) => (Array.isArray(unklar) ? unklar : []).some((u) => u && u.entwurf && Array.isArray(u.beruehrt) && u.beruehrt.length > 0
  && u.beruehrt.every((k) => feldWert(u.entwurf, k) === feldWert(server, k)));
/** Le serveur relu, plus les champs touchés ici ; `offen` : reste-t-il quelque chose à envoyer ? */
function aufEcho(lokal, beruehrt, server) {
  const neu = { ...server, eintraege: { ...server.eintraege } };
  for (const k of beruehrt) {
    if (k === "status") neu.status = lokal.status;
    else if (k === "zeit") { neu.von = lokal.von; neu.bis = lokal.bis; }
    else if (k === "geplant") neu.geplant = lokal.geplant;
    else { const i = k.lastIndexOf(":"), id = k.slice(0, i), f = k.slice(i + 1); neu.eintraege[id] = { ...Object.fromEntries(FELD_KEYS.map((x) => [x, ""])), ...neu.eintraege[id], [f]: ((lokal.eintraege || {})[id] || {})[f] || "" }; }
  }
  const offen = beruehrt.filter((k) => feldWert(lokal, k) !== feldWert(server, k));
  return { entwurf: neu, offen };
}

/** Design n° 13 · R1 k97p : les choix encore OUVERTS gardés dans le brouillon (`offen`, { ziel: wert }), relus tels quels
 *  (statut, heure, Geplant du jour (kompakt), champ d'une tâche du jour) ; toute autre forme : rien. */
function offenPruefen(o) {
  if (!o || typeof o !== "object" || Array.isArray(o)) return null;
  const r = {};
  for (const [k, v] of Object.entries(o)) {
    if (k === "status") { if (typeof v === "string") r.status = v; continue; }
    if (k === "geplant") { if (typeof v === "string") r.geplant = v; continue; }   // Kompakt : le Geplant du jour
    if (k === "zeit") {
      if (v && typeof v === "object" && [v.von, v.bis].every((x) => x == null || typeof x === "string")) r.zeit = { von: v.von || null, bis: v.bis || null };
      continue;
    }
    const i = k.lastIndexOf(":");
    if (i > 0 && FELD_KEYS.includes(k.slice(i + 1)) && typeof v === "string") r[k] = v;
  }
  return Object.keys(r).length ? r : null;
}
/** Les choix ouverts qui diffèrent ENCORE du serveur (même règle que restAus). */
function offenGegen(offen, server) {
  if (!offen) return null;
  const lokal = { ...server, eintraege: { ...(server.eintraege || {}) } };
  for (const [k, v] of Object.entries(offen)) {
    if (k === "status") lokal.status = v;
    else if (k === "geplant") lokal.geplant = v;
    else if (k === "zeit") { lokal.von = v.von; lokal.bis = v.bis; }
    else { const i = k.lastIndexOf(":"), id = k.slice(0, i); lokal.eintraege[id] = { ...(lokal.eintraege[id] || {}), [k.slice(i + 1)]: v }; }
  }
  return restAus(lokal, Object.keys(offen), server);
}
const restVereint = (a, b) => (a || b ? { ...(b || {}), ...(a || {}) } : null);

/** Le départ d'un jour : le serveur, ou le brouillon local de la MÊME version ; un brouillon plus vieux n'est que proposé.
 *  `mitOffen` (schnell ou design) : les choix encore ouverts du brouillon reviennent aussi, tant qu'ils diffèrent. */
function startAus(serverTag, serverVersion, schluessel, mitAblage, mitTag = false, mitOffen = false) {
  const server = entwurfAus(serverTag, mitTag);
  const nur = { entwurf: server, dirty: false, beruehrt: [], rest: null };
  if (!mitAblage) return nur;
  const roh = ablageLesen(schluessel);
  const offen = mitOffen && roh && typeof roh === "object" ? offenGegen(offenPruefen(roh.offen), server) : null;
  const lokal = roh && typeof roh === "object" ? entwurfPruefen(roh.entwurf, mitTag) : null;
  if (!lokal) return offen ? { ...nur, rest: offen } : nur;
  const beruehrt = Array.isArray(roh.beruehrt) ? roh.beruehrt.filter((k) => typeof k === "string") : [];
  if ((roh.version == null ? null : roh.version) === serverVersion) {
    if (mitOffen && roh.sauber === true) return { ...nur, rest: offen };      // enregistré ; seuls des choix restent ouverts
    return { entwurf: lokal, dirty: true, beruehrt, rest: offen };
  }
  if (eigenesEcho(roh.unklar, server)) {   // Z3 24.12 : la page rouverte retrouve sa propre écriture
    const e = aufEcho(lokal, beruehrt, server);
    return e.offen.length ? { entwurf: e.entwurf, dirty: true, beruehrt: e.offen, rest: offen } : { ...nur, rest: offen };
  }
  return { ...nur, rest: restVereint(restAus(lokal, beruehrt, server), offen) };
}

// Un champ vide, de blancs, ou fait seulement de marques (« **** », « - », « [ ] ») part en null :
// le serveur ne compte que ce qui a du contenu (textFormat.istLeer, A11).
const leerZuNull = (s) => { const t = s == null ? "" : String(s); return istLeer(t) ? null : t; };

/** p_tag tel que tagesbericht_tag_schreiben l'attend (contrat §2). */
//  Banc visuel TB.2 (B1) : une entrée ne part que si elle a un contenu, OU si le serveur en a déjà une
//  (pour pouvoir la vider). Jamais une entrée vide jamais écrite : la tâche d'une fonction archivée
//  depuis ferait tomber CHAQUE enregistrement du jour en 42501.
function pTagAus(entwurf, themaIds, geschrieben) {
  const ids = [...new Set([...themaIds, ...Object.keys(entwurf.eintraege)])];
  return {
    // Kompakt : le Geplant du jour, seulement s'il est dans le brouillon (clé AN) ; sinon p_tag d'hier
    ...(typeof entwurf.geplant === "string" ? { geplant: leerZuNull(entwurf.geplant) } : {}),
    status: entwurf.status || null,
    von: entwurf.von || null,
    bis: entwurf.bis || null,
    eintraege: ids.map((id) => {
      const e = entwurf.eintraege[id] || {};
      return { thema_id: id, erledigt: leerZuNull(e.erledigt), geplant: leerZuNull(e.geplant), zielbezug: leerZuNull(e.zielbezug) };
    }).filter((x) => x.erledigt !== null || x.geplant !== null || x.zielbezug !== null || (geschrieben && geschrieben.has(x.thema_id))),
  };
}

/** Les tâches qui ont une entrée au serveur ce jour-là (rendue par lesen ou par l'écriture). */
const geschriebenAus = (tag) => new Set(((tag && tag.eintraege) || []).map((e) => e && e.thema_id).filter(Boolean));

const hatText = (entwurf) => Object.values(entwurf.eintraege).some((e) => FELD_KEYS.some((k) => leerZuNull(e && e[k]) !== null))
  || (typeof entwurf.geplant === "string" && leerZuNull(entwurf.geplant) !== null);

function zeitProblem(von, bis) {
  if (!von !== !bis) return tt("Von und Bis gehören zusammen");
  if (von && bis && bis <= von) return tt("Bis muss nach Von liegen");
  return "";
}

/** Où montrer un 22023 : l'heure, le statut, sinon le dernier champ touché. */
function fehlerZiel(meldung, letztes) {
  const m = String(meldung || "");
  if (/^(Von|Bis)\b|Uhrzeit/.test(m)) return "zeit";
  if (/^Status\b/.test(m)) return "status";
  return letztes || "";
}

const meldungVon = (x) => (typeof x === "string" ? x : (x && (x.message || x.fehler)) || "");
const codeVon = (x) => (x && typeof x === "object" && x.code != null ? String(x.code) : "");

/** Le rendu d'écriture, quelle que soit sa forme : Tag, { tag }, { fehler, code } ou une exception. */
function ergebnisLesen(res, err) {
  if (err) return { fehler: meldungVon(err), code: codeVon(err) };
  if (res && typeof res === "object" && (res.fehler || res.error)) {
    const f = res.fehler || res.error;
    return { fehler: meldungVon(f), code: res.code != null ? String(res.code) : codeVon(f), ohneNetz: !!res.ohneNetz };
  }
  const tag = res && typeof res === "object" ? (res.datum ? res : res.tag || res.data || null) : null;
  return tag ? { tag } : { fehler: "", code: "" };
}

/** La fonction d'écriture de useTagSpeichern() : { speichern, laeuft, fehler, zuruecksetzen } (A3) ; les autres
 *  formes (une fonction, tagSchreiben, mutateAsync) restent lues par tolérance. */
function schreiberAus(sp) {
  if (typeof sp === "function") return sp;
  if (!sp || typeof sp !== "object") return null;
  const f = sp.speichern || sp.tagSchreiben || sp.schreiben || sp.mutateAsync;
  return typeof f === "function" ? f : null;
}

function langesDatum(datum) {
  const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(datum || ""));
  if (!t) return String(datum || "");
  const d = new Date(+t[1], +t[2] - 1, +t[3], 12);
  return formatFuer(activeLocale(), { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d);
}

const sicher = (f, ersatz) => { try { const v = f(); return v == null ? ersatz : v; } catch { return ersatz; } };

/** F1 : « hh:mm » (heure de Berlin) d'un instant, ou null. */
const uhrzeit = (x) => { const t = x ? sicher(() => berlinTeile(x), null) : null; return t ? String(t.stunde).padStart(2, "0") + ":" + String(t.minute).padStart(2, "0") : null; };
/** F1 : le repli des tâches vaut sous 640 px (règle 5). */
const SCHMAL = "(max-width: 639.98px)";
const schmalJetzt = () => { try { return typeof window !== "undefined" && !!window && typeof window.matchMedia === "function" && !!window.matchMedia(SCHMAL).matches; } catch { return false; } };


/** B (Dialog) : les blocs du jour + les blocs reçus (sans doublon de tâche). Sans zusatz : le tableau REÇU, le même. */
function mitZusatz(bloecke, zusatz) {
  if (!Array.isArray(zusatz) || zusatz.length === 0) return bloecke;
  const da = new Set(bloecke.flatMap((b) => ((b && b.themen) || []).map((t) => t && t.id)));
  const neu = zusatz.map((b) => ({ ...b, themen: ((b && b.themen) || []).filter((t) => t && !da.has(t.id)) })).filter((b) => b.themen.length);
  return neu.length ? [...bloecke, ...neu] : bloecke;
}

/** train11 : le jour tel qu'il est saisi (le brouillon), à la forme d'un Tag du serveur — pour « Diese Woche ». */
const lokalAus = (datum, e) => {
  const tag = { datum, status: e.status || null, von: e.von || null, bis: e.bis || null, geplant: e.geplant,
    eintraege: Object.entries(e.eintraege || {}).map(([thema_id, x]) => ({ thema_id, ...(x || {}) })) };
  return { datum, status: tag.status, von: tag.von, bis: tag.bis, erfasst: sicher(() => tagErfasst(tag), false) === true };
};
/** train11 : la ligne d'un jour sans travail (clé design) — « Urlaub — kein Arbeitstag, kein Bericht nötig ». */
const RUHE_TEXT = Object.freeze({ schulung: "Schulung — kein Bürotag, kein Bericht nötig" });

export default function TagEditor({ bericht, datum, nurLesen: nurLesenProp = false, onGespeichert, onNeuLaden, onSchwaerzen, onTagOeffnen, lesebereich = null, zusatzBloecke = null, themaZusatz = null, geplantZusatz, onZusatzUebernommen, onLokal, vorschlagErlaubt = true }) {
  const heute = heuteIso();
  const zukunft = /^\d{4}-\d{2}-\d{2}$/.test(String(datum || "")) && String(datum) > heute;
  const imVoraus = zukunft && !nurLesenProp && String(datum) <= berlinTagPlus(heute, VORAUS_TAGE);   // absence à l'avance
  const nurLesen = !!nurLesenProp || (zukunft && !imVoraus);
  // F1 : la saisie éclair, jamais en lecture (la GF, un lecteur, un jour au-delà de J+90)
  const schnell = !nurLesen && sicher(() => tagesberichtSchnellAn(), false) === true;
  // Kompakt : la clé (lue aussi en lecture : un champ vide d'Aufgabe n'est plus montré) ; la saisie compacte, jamais
  // en lecture ni pour une absence à l'avance
  const kompaktKarte = sicher(() => tagesberichtKompaktAn(), false) === true;
  const kompakt = !nurLesen && !imVoraus && kompaktKarte;
  // ORDRE DE LA PROPRIÉTAIRE (27.11.2026) : « il n'y a plus de Zielbezug et Hindernisse ». L'audit 1.4 de design3, qui les
  //  remettait sous la clé design, est retiré : kompakt garde « Erledigt » seul (un Zielbezug DÉJÀ écrit reste montré, rien effacé).
  const kompaktZiel = false;
  // D5 : SES échéances (le serveur ne rend que celles des jours où elle porte la fonction) ; jamais en lecture.
  //  Clé AUS : aucun composant D5 monté (donc aucun hook, aucune requête), aucune prop neuve, la carte d'hier.
  const fristenAn = !nurLesen && sicher(() => tagesberichtFristenAn(), false) === true;
  // Anhänge (27.11.2026, demande de la propriétaire ; clé tagesbericht:anhang, migration 20261127120000) : la zone
  //  « Anhänge » en bas du jour — SON jour (pas futur, pas une absence à l'avance) : joindre, ouvrir, retirer ; en lecture
  //  (Team › Lesen, la leitung) : ouvrir. Clé AUS : rien n'est monté, la dernière case de l'éditeur est celle d'hier.
  const anhangAn = !imVoraus && !zukunft && sicher(() => tagesberichtAnhangAn(), false) === true;
  const eigen = useId();
  const fach = useKontextFach();   // Design n° 15 / 16 : { seit, josan } sous la clé (vue Tag, sa saisie) ; sinon null
  const basis = "tb-tag-" + String(eigen).replace(/[^a-zA-Z0-9_-]/g, "") + "-" + String(datum || "");
  const speicher = useTagSpeichern();
  const serverTag = tagAusBericht(bericht, datum);
  const serverVersion = serverTag && serverTag.version != null ? serverTag.version : null;
  // B (Dialog) : `zusatzBloecke` = les tâches REÇUES et acceptées ce jour-là (DialogTagRahmen) ; absent : la Stufe A telle quelle.
  const bloecke = useMemo(() => sicher(() => mitZusatz(themenAmTag(bericht, datum), zusatzBloecke), []), [bericht, datum, zusatzBloecke]);
  const themaIds = useMemo(() => bloecke.flatMap((b) => ((b && b.themen) || []).map((t) => t && t.id).filter(Boolean)), [bloecke]);
  const vorschlag = useMemo(() => sicher(() => zeitVorschlag(bericht), null), [bericht]);

  // Design n° 13 (clé design, sans schnell) : le conflit en deux colonnes (voir plus bas). R1 k97p : sous schnell OU
  //  design, un choix encore ouvert reste dans le brouillon local (`offen`) jusqu'à ce qu'il soit tranché, champ par
  //  champ — recharger la page ne le perd plus. Clés AUS : le brouillon d'hier, les mêmes champs.
  const designKonflikt = !schnell && !nurLesen && sicher(() => tagesberichtDesignAn() === true, false);
  const offenMerken = schnell || designKonflikt;
  const schluessel = entwurfSchluesselFuer(bericht, datum);
  const [start] = useState(() => startAus(serverTag, serverVersion, schluessel, !nurLesen, kompakt, offenMerken));
  const [entwurf, setEntwurf] = useState(start.entwurf);
  const [rest, setRest] = useState(start.rest);        // la saisie non enregistrée, proposée sous ses champs
  // train11 (demande de la propriétaire, clé design : sa saisie, vue Tag — fach.navi) : un jour Urlaub, Krank, Schulung
  //  ou Feiertag REPLIE les zones de saisie des Aufgaben et du Geplant ; une ligne claire à la couleur du statut le dit,
  //  un lien les rouvre (« datum|statut » rouvert). C'est un état d'écran : le brouillon garde chaque texte, rien n'est
  //  effacé ni envoyé de plus. Un statut de travail (Büro …) les rouvre. Clé AUS : fach est null, ruhe toujours faux.
  const [ruheAuf, setRuheAuf] = useState("");
  const ruheStatus = !!(fach && fach.navi) && !nurLesen && !imVoraus && STATUS_KEIN_ARBEITSTAG.includes(entwurf.status) ? entwurf.status : "";
  //  Une saisie proposée (40001, brouillon plus vieux) garde les zones ouvertes : rien ne se cache à trancher.
  const ruhe = !!ruheStatus && ruheAuf !== datum + "|" + ruheStatus && !rest;
  const [stand, setStand] = useState(start.dirty ? "ungespeichert" : "gespeichert");   // + speichert · konflikt · offline
  const [fehler, setFehler] = useState(null);          // { ziel, text }
  const [nachgetragen, setNachgetragen] = useState(!!(serverTag && serverTag.nachgetragen));
  // A+2 : Schwärzen (leitung, lecture seule) — les champs vidés à l'instant (« datum|thema|feld ») et le dernier refus.
  const schwaerzenAn = !!nurLesenProp && typeof onSchwaerzen === "function";
  const [geschwaerzt, setGeschwaerzt] = useState(() => new Set());
  const [schwaerzFehler, setSchwaerzFehler] = useState(null);   // { datum, text }
  // F1 : le téléphone (repli), les tâches dépliées à la main, celle qui a le focus, l'heure du dernier enregistrement,
  // le prochain jour ouvert proposé après « Tag fertig » ({ fuer: datum, ziel }).
  const [schmal, setSchmal] = useState(() => schnell && schmalJetzt());
  const [offenThemen, setOffenThemen] = useState(() => new Set());
  const [fokusThema, setFokusThema] = useState(null);
  // M8 design3, 2e passe (audit n° 8) : au bureau, la première tâche reste ouverte tant qu'on ne la replie pas
  const [ersteZu, setErsteZu] = useState(false);
  const [gespeichertUm, setGespeichertUm] = useState(() => uhrzeit(serverTag && serverTag.geaendert_am));
  const [naechster, setNaechster] = useState(null);
  // F2 : le Vorschlag, pour SON jour de J−7 à aujourd'hui seulement ; la marque « aus Vorschlag » (posée à l'instant,
  // en attente d'envoi : { "thema:feld": wert }) par-dessus celle que le serveur a rendue.
  // M3 h403 : `vorschlagErlaubt` faux (MeinTagesbericht : vorschlagFuerProfil(drole) — la Leitung, un compte sans profil du
  //  bureau) → ni HerkunftQuelle ni panneau, AUCUN appel ; absent : vrai, l'éditeur d'hier.
  const vorschlagAn = vorschlagErlaubt !== false && !nurLesen && !zukunft && /^\d{4}-\d{2}-\d{2}$/.test(String(datum || ""))
    && String(datum) >= berlinTagPlus(heute, -7) && sicher(() => tagesberichtVorschlagAn(), false) === true;
  // la provenance lue au serveur et la porte d'écriture de la marque : tenues par <HerkunftQuelle> (montée seulement
  // clé AN : aucun hook ni requête de plus quand la clé est AUS — l'éditeur d'hier)
  const [herkunftQ, setHerkunftQ] = useState(() => ({ herkunft: null, setzen: null }));
  const [marken, setMarken] = useState(() => ({}));
  // F4 : le micro n'existe que si la clé est allumée ET la reconnaissance SUR L'APPAREIL répond « available ».
  const diktatSchalter = !nurLesen && !imVoraus && tagesberichtDiktatAn();
  const [diktatLokal, setDiktatLokal] = useState(false);
  // F3 : écran ouvert avant 16 h — une seule minuterie jusqu'au soir, pour que la carte paraisse sans attendre une frappe.
  const josanSoll = !nurLesen && !imVoraus && datum === heute && tagesberichtJosanAn();
  // Design n° 16 (clé design, sa saisie, vue Tag) : UN seul bloc « Seit deinem letzten Bericht » en tête du contexte —
  //  le Geplant du dernier jour (GeplantBlock) puis, sous la clé vorschlag, « Aus dem Cockpit » sans sa section doublon
  const seitKontext = !!fach && !nurLesen;
  // M8 heute (HOTFIX 27.11, demande de la propriétaire, clé tagesbericht:design : sa saisie, vue Tag — fach.navi) : le
  //  jour d'AUJOURD'HUI s'ouvre le curseur dans « Erledigt » de la première Aufgabe encore vide (sinon la première),
  //  dépliée. Une fois par jour monté ; jamais si la personne a déjà posé le focus ailleurs, jamais en lecture, pour un
  //  jour futur, ni avec une saisie proposée (40001 / brouillon plus vieux). C'est un état d'écran : aucune donnée ne
  //  change, rien ne part. Clé AUS : fach est null, aucun effet (l'éditeur d'hier).
  const heuteFokus = !!(fach && fach.navi) && !nurLesen && !imVoraus && !zukunft && datum === heute && !ruhe;
  const heuteFokusGetan = useRef("");
  const [heuteZiel, setHeuteZiel] = useState(null);
  // Design n° 13 (clé design, sans schnell qui le fait déjà) : après un 40001, la relecture part d'elle-même et la
  //  saisie qui diffère se montre en DEUX colonnes « Auf dem Server » | « Deine Eingabe (dieses Gerät) » — la personne
  //  choisit ; rien ne s'applique seul, rien de tapé ne se perd. Sans saisie qui diffère : le bandeau « Neu laden ».
  // Design n° 17 (clés design ET dialog) : une tâche reçue dit « Angeboten von {Funktion} · angenommen » — la FONCTION qui
  //  propose, jamais le nom, le texte ni le statut de la personne ; bordure en pointillé (feuille, bloc M9).
  const weitergabeDesign = sicher(() => tagesberichtDesignAn() === true && tagesberichtDialogAn() === true, false);
  //  (designKonflikt et offenMerken : plus haut, avant le départ du jour)
  const [, setAbendDa] = useState(0);

  // L'état qui vit entre deux rendus sans en provoquer : le brouillon courant, la version LUE,
  // la minuterie, l'écriture en cours. Lu et écrit dans les gestes et les effets seulement.
  const box = useRef(null);
  if (box.current === null) {
    box.current = { entwurf: start.entwurf, version: serverVersion, serverVersion, datum, schluessel, dirty: start.dirty, beruehrt: new Set(start.beruehrt),
      offen: start.rest,
      geschrieben: geschriebenAus(serverTag), serverTag,
      laeuft: false, nochmal: false, konflikt: false, unklar: [], timer: null, letztes: "", speichern: null, planen: null, aufsetzen: null, fertig: false,
      markenOffen: {}, markenSenden: null };
  }

  const speichern = async () => {
    const z = box.current;
    if (nurLesen || z.konflikt) return;
    if (z.timer) { clearTimeout(z.timer); z.timer = null; }
    const schreib = schreiberAus(speicher);
    if (!schreib) { setStand("ungespeichert"); setFehler({ ziel: "", text: tt("Nicht gespeichert") }); return; }
    // SRV1 (23.12) : ce que le serveur refuserait à coup sûr (400) ne part pas ; l'écran le dit sous le champ.
    // Le jour jugé est CELUI QUI PART (z.datum) : au changement de jour, `imVoraus` est déjà celui du jour neuf — la frappe
    // d'aujourd'hui partait alors sans heures ni textes (von / bis vidés au serveur).
    const voraus = String(z.datum) > String(heute);
    const zeitFalsch = voraus ? "" : zeitProblem(z.entwurf.von, z.entwurf.bis);
    if (zeitFalsch) { z.fertig = false; setFehler({ ziel: "zeit", text: zeitFalsch }); setStand("ungespeichert"); return; }
    if (voraus && !z.entwurf.status && z.version == null) {   // jour futur jamais enregistré, choix défait : rien à enregistrer
      z.dirty = false; z.beruehrt.clear(); z.fertig = false;
      if (offenMerken && z.offen) ablegen({ sauber: true }); else ablageLoeschen(z.schluessel);
      setFehler(null); setStand("gespeichert"); return;
    }
    if (offline()) { setStand("offline"); return; }             // le brouillon local attend l'événement online
    if (z.laeuft) { z.nochmal = true; return; }
    const gesendet = z.entwurf, tagDatum = z.datum;
    const tag = voraus ? { status: gesendet.status || null, von: null, bis: null, eintraege: [] } : pTagAus(gesendet, themaIds, z.geschrieben);
    z.laeuft = true;
    const versuch = { entwurf: gesendet, beruehrt: [...z.beruehrt] };
    z.unklar = [...(z.unklar || []), versuch].slice(-UNKLAR_MAX); ablegen();   // la page peut se fermer avant la réponse
    setStand("speichert");
    let res, err;
    try { res = await schreib({ datum: tagDatum, tag, version: z.version }); } catch (e) { err = e; }
    z.laeuft = false;
    if (z.datum !== tagDatum) return;                           // le jour a changé entre-temps
    const out = ergebnisLesen(res, err);
    if (out.tag) z.unklar = [];
    else if (out.code && !out.ohneNetz && !err) z.unklar = z.unklar.filter((u) => u !== versuch);   // refusé : pas écrit
    if (!out.tag) {
      z.nochmal = false;
      if (out.code === KONFLIKT) {
        z.konflikt = true;
        // B2 (b) : la version de l'autre appareil est DÉJÀ relue (pendant la frappe) — la relecture de
        // hooks.js ne changera rien aux props ; on repart d'elle tout de suite, la saisie proposée.
        z.fertig = false;
        if (z.serverVersion !== z.version && z.aufsetzen) { z.aufsetzen(); return; }
        if (z.timer) { clearTimeout(z.timer); z.timer = null; }
        setFehler(null);
        setStand("konflikt");
        if (designKonflikt && z.neuLaden) z.neuLaden();          // n° 13 : relire tout de suite, puis proposer
        return;
      }
      if (out.ohneNetz || (!out.code && offline())) { setStand("offline"); if (!offline() && !z.timer) z.timer = setTimeout(() => { z.timer = null; if (z.dirty && !z.konflikt && z.speichern) z.speichern(); }, 30000); return; }   // MA-3 24.12 : serveur en panne, « online » ne viendra pas : on repasse après 30 s
      z.fertig = false;
      const text = out.fehler || tt("Nicht gespeichert");
      setFehler({ ziel: out.code === UNGUELTIG ? fehlerZiel(text, z.letztes) : "", text });
      setStand("ungespeichert");
      return;
    }
    if (out.tag.version != null) z.version = out.tag.version;
    for (const id of geschriebenAus(out.tag)) z.geschrieben.add(id);
    setNachgetragen(!!out.tag.nachgetragen);
    setFehler(null);
    // Kompakt · garde d'ordre (réserve R1 k97p) : un Geplant du jour envoyé que le serveur ne rend pas (serveur sans
    // 20261126100000, qui ignore p_tag.geplant) n'est PAS perdu en silence — le brouillon reste, l'erreur se dit.
    const verloren = typeof gesendet.geplant === "string" && leerZuNull(gesendet.geplant) !== null && out.tag.geplant == null;
    if (verloren) {
      z.dirty = true; ablegen(); setStand("ungespeichert");
      setFehler({ ziel: "geplant", text: tt("Geplant für den Tag nicht gespeichert — der Server kennt dieses Feld noch nicht. Der Text bleibt auf diesem Gerät.") });
    } else if (z.entwurf === gesendet) {
      z.dirty = false; z.beruehrt.clear();
      // R1 k97p : des choix encore ouverts restent dans le brouillon (enregistré, `sauber`) ; sinon il part, comme hier
      if (offenMerken && z.offen) ablegen({ sauber: true });
      else ablageLoeschen(z.schluessel);
      setStand("gespeichert");
    }
    else { ablegen(); setStand("ungespeichert"); }              // frappe pendant l'envoi : le brouillon passe sur la version neuve
    if (schnell) {
      setGespeichertUm(uhrzeit(out.tag.geaendert_am) || uhrzeit(new Date()));
      // « Tag fertig » réussi : le plus ancien autre jour du Soll des 14 derniers jours encore offen (proposé, jamais ouvert seul)
      if (z.fertig && typeof onTagOeffnen === "function") {
        z.fertig = false;
        setNaechster({ fuer: tagDatum, ziel: sicher(() => naechsterOffen(bericht, tagDatum, heute, lesebereich || {}), null) });
      }
    }
    if (typeof onGespeichert === "function") onGespeichert(out.tag);
    if (z.markenSenden) z.markenSenden(tagDatum, out.tag);      // F2 : la marque part APRÈS le champ enregistré
    if (z.nochmal) { z.nochmal = false; z.speichern(); }
  };

  /** Ce que `speichern` enverrait de ce jour, ou null (heure incomplète, conflit, jour futur sans choix). */
  const paketVon = (z) => {
    const voraus = String(z.datum) > String(heute);
    if (!z.dirty || z.konflikt || (voraus ? !z.entwurf.status : zeitProblem(z.entwurf.von, z.entwurf.bis))) return null;
    return { datum: z.datum, tag: voraus ? { status: z.entwurf.status, von: null, bis: null, eintraege: [] } : pTagAus(z.entwurf, themaIds, z.geschrieben) };
  };

  /** Le brouillon local, sur la version LUE (jamais en lecture seule). */
  const ablegen = (sauber = null) => {
    const z = box.current;
    if (nurLesen) return;
    const senden = !sauber && nachsendenAn() ? paketVon(z) : null;   // Z3 26.12 : fermé avant l'envoi, il part à la réouverture, sans attendre qu'on rouvre CE jour
    ablageSchreiben(z.schluessel, { version: z.version, entwurf: z.entwurf, beruehrt: [...z.beruehrt], am: Date.now(),
      ...(senden ? { senden } : {}), ...(z.unklar && z.unklar.length ? { unklar: z.unklar } : {}),
      ...(offenMerken && z.offen ? { offen: z.offen, ...(sauber || {}) } : {}) });
  };

  /** L'envoi automatique après la pause de frappe (jamais après un conflit, jamais avec une heure incomplète). */
  const planen = () => {
    const z = box.current;
    if (z.timer) { clearTimeout(z.timer); z.timer = null; }
    if (z.konflikt || zeitProblem(z.entwurf.von, z.entwurf.bis)) return;
    z.timer = setTimeout(() => { z.timer = null; if (z.speichern) z.speichern(); }, PAUSE_MS);
  };

  /** Repartir du serveur relu (z.serverTag) : il fait foi dans les champs ; ce qui avait été tapé et
   *  diffère est PROPOSÉ sous ses champs (rest), jamais appliqué seul. Sort du conflit. */
  const aufsetzen = () => {
    const z = box.current;
    const st = z.serverTag;
    const server = entwurfAus(st, kompakt);
    if (z.timer) { clearTimeout(z.timer); z.timer = null; }
    if (eigenesEcho(z.unklar, server)) {   // Z3 24.12 : notre propre écriture, dont la réponse s'était perdue
      const e = aufEcho(z.entwurf, [...z.beruehrt], server), offen = e.offen.length > 0;
      Object.assign(z, { version: z.serverVersion, dirty: offen, beruehrt: new Set(e.offen), konflikt: false, nochmal: false, unklar: [],
        entwurf: e.entwurf, geschrieben: geschriebenAus(st) });
      setEntwurf(e.entwurf); setFehler(null); setNachgetragen(!!(st && st.nachgetragen)); setGespeichertUm(uhrzeit(st && st.geaendert_am));
      if (offen) { ablegen(); setStand("ungespeichert"); planen(); }
      else { if (offenMerken && z.offen) ablegen({ sauber: true }); else ablageLoeschen(z.schluessel); setStand("gespeichert"); }
      return;
    }
    const neuRest = restAus(z.entwurf, [...z.beruehrt], server);
    Object.assign(z, { version: z.serverVersion, dirty: false, beruehrt: new Set(), konflikt: false, nochmal: false, letztes: "", unklar: [],
      entwurf: server, geschrieben: geschriebenAus(st) });
    setEntwurf(server);
    if (neuRest) z.offen = { ...(z.offen || {}), ...neuRest };
    setRest(z.offen);
    setStand("gespeichert");
    setFehler(null);
    setNachgetragen(!!(st && st.nachgetragen));
  };

  /** F2 : envoyer les marques en attente dont le champ est enregistré et non vide (un refus les garde pour le prochain
   *  enregistrement ; jamais avant le texte, jamais pour un autre jour). */
  const markenSenden = (tagDatum, tag) => {
    const z = box.current;
    if (!vorschlagAn || tagDatum !== datum) return;
    const gespeichert = {};
    for (const e of (tag && tag.eintraege) || []) if (e && e.thema_id) gespeichert[e.thema_id] = e;
    for (const [k, wert] of Object.entries(z.markenOffen)) {
      if (!k.startsWith(tagDatum + "|")) continue;              // la marque d'un autre jour ne part jamais ici
      const i = k.lastIndexOf(":");
      const themaId = k.slice(tagDatum.length + 1, i), feld = k.slice(i + 1);
      const e = gespeichert[themaId];
      if (!e || e[feld] == null || String(e[feld]).trim() === "") continue;
      if (typeof herkunftQ.setzen !== "function") continue;
      Promise.resolve(herkunftQ.setzen({ thema_id: themaId, feld, wert })).then((r) => {
        if (r && !r.fehler && z.markenOffen[k] === wert) delete z.markenOffen[k];
      }, () => {});
    }
  };

  useEffect(() => { Object.assign(box.current, { speichern, planen, aufsetzen, serverTag, markenSenden }); });

  // Un autre jour, ou une version neuve relue du serveur (après « Neu laden », ou d'un autre
  // appareil) : le brouillon repart du serveur — sauf pendant une frappe, et sauf notre propre écho.
  useEffect(() => {
    const z = box.current;
    const tagWechsel = z.datum !== datum;
    if (!tagWechsel && serverVersion === z.serverVersion) return;
    if (tagWechsel && z.timer) {                              // la frappe en attente du jour quitté part d'abord
      clearTimeout(z.timer); z.timer = null;
      if (z.dirty && !z.konflikt && z.speichern) z.speichern();
    }
    z.serverVersion = serverVersion;
    if (!tagWechsel && !z.konflikt && (z.dirty || serverVersion === z.version)) return;
    // Relecture du serveur : il fait foi dans les champs. Après un conflit, ce qui avait été tapé
    // n'est pas jeté : il est PROPOSÉ sous ses champs (rest), jamais appliqué seul.
    if (!tagWechsel) { aufsetzen(); return; }                  // B2 (a) : la relecture n'efface jamais la frappe
    const neu = startAus(serverTag, serverVersion, schluessel, !nurLesen, kompakt, offenMerken);
    Object.assign(z, { datum, schluessel, version: serverVersion, dirty: neu.dirty, beruehrt: new Set(neu.beruehrt),
      konflikt: false, nochmal: false, letztes: "", unklar: [], entwurf: neu.entwurf, geschrieben: geschriebenAus(serverTag) });
    z.offen = neu.rest;
    setEntwurf(z.entwurf);
    setRest(neu.rest);
    setStand(neu.dirty ? "ungespeichert" : "gespeichert");
    setFehler(null);
    setNachgetragen(!!(serverTag && serverTag.nachgetragen));
    setOffenThemen(new Set()); setErsteZu(false); setFokusThema(null); setNaechster(null); z.fertig = false;
    setGespeichertUm(uhrzeit(serverTag && serverTag.geaendert_am));
    if (neu.dirty && z.planen) z.planen();
  }, [datum, serverVersion]);   // eslint-disable-line react-hooks/exhaustive-deps

  // train11 (clé design, « Diese Woche ») : le jour tel qu'il est saisi part vers la carte de la semaine dès que son
  //  statut, ses heures ou son état « saisi » changent — sans attendre l'enregistrement ni la relecture. Lu dans le
  //  brouillon de box (déjà passé au jour neuf par l'effet d'au-dessus). Sans onLokal (clé AUS) : rien.
  const lokalSchluessel = typeof onLokal === "function" ? (() => { const l = lokalAus(datum, entwurf); return [l.datum, l.status, l.von, l.bis, l.erfasst].join("|"); })() : "";
  useEffect(() => {
    if (typeof onLokal !== "function") return;
    const z = box.current;
    if (z.datum !== datum) return;
    onLokal(lokalAus(datum, z.entwurf));
  }, [lokalSchluessel]);   // eslint-disable-line react-hooks/exhaustive-deps

  // Quitter la vue (démontage, onglet caché, page fermée) : la frappe en attente part TOUT DE SUITE,
  // même appel, même version. Le retour du réseau renvoie ce qui attend. Un brouillon repris au
  // montage (même version) part après la pause.
  useEffect(() => {
    const z = box.current;
    // N2 : au montage, les brouillons d'un autre profil et ceux de plus de 14 jours partent ; la garde
    // « autre compte connecté » est branchée, une fois par onglet. Une session expirée GARDE les
    // brouillons (TB.2) : seul le départ voulu (« Abmelden », AuthGate) les efface tous.
    if (!nurLesen) {
      entwuerfeAufraeumen({ profil: (bericht && bericht.profil_id) || null });
      entwurfWacheStarten();
    }
    const zu = nurLesen ? () => {} : editorOffen();
    const jetzt = () => { if (z.timer) { clearTimeout(z.timer); z.timer = null; if (z.dirty && !z.konflikt && z.speichern) z.speichern(); } };
    const sicht = () => { if (typeof document !== "undefined" && document.visibilityState === "hidden") jetzt(); };
    const wieder = () => { if (z.dirty && !z.konflikt && !z.laeuft && z.speichern && !zeitProblem(z.entwurf.von, z.entwurf.bis)) z.speichern(); };
    const w = typeof window !== "undefined" && window && typeof window.addEventListener === "function" ? window : null;
    const d = typeof document !== "undefined" && document && typeof document.addEventListener === "function" ? document : null;
    if (w) { w.addEventListener("pagehide", jetzt); w.addEventListener("online", wieder); }
    if (d) d.addEventListener("visibilitychange", sicht);
    if (z.dirty && z.planen) z.planen();
    return () => {
      if (w) { w.removeEventListener("pagehide", jetzt); w.removeEventListener("online", wieder); }
      if (d) d.removeEventListener("visibilitychange", sicht);
      jetzt(); zu();
    };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- une fois au montage : le profil et la lecture seule du premier rendu

  // F1 : le repli des tâches suit la largeur (< 640 px), seulement sous la clé.
  useEffect(() => {
    if (!schnell) return undefined;
    let mq = null;
    try { mq = typeof window !== "undefined" && window && typeof window.matchMedia === "function" ? window.matchMedia(SCHMAL) : null; } catch { mq = null; }
    if (!mq) return undefined;
    const folgen = () => setSchmal(!!mq.matches);
    folgen();
    if (typeof mq.addEventListener === "function") mq.addEventListener("change", folgen);
    else if (typeof mq.addListener === "function") mq.addListener(folgen);
    return () => {
      if (typeof mq.removeEventListener === "function") mq.removeEventListener("change", folgen);
      else if (typeof mq.removeListener === "function") mq.removeListener(folgen);
    };
  }, [schnell]);
  // F4 : la reconnaissance sur l'appareil répond-elle « available » ? (seulement sous la clé) — JAMAIS au montage
  // (r3 : la sonde fait tomber l'onglet dans chrome-headless) ; seulement au premier geste, le focus d'un champ
  // dictable. Une seule sonde par écran (diktat.lokalBereitEinmal la garde aussi pour la page) ; avant elle,
  // l'écran reste celui de l'état « pas encore connu » : aucun micro.
  const diktatLebt = useRef(true);
  const diktatGesondet = useRef(false);
  // M8 27.11 : le focus posé PAR L'ÉCRAN (ouverture sur aujourd'hui) n'est pas un geste de la personne : il ne sonde
  //  jamais (la sonde fait tomber l'onglet dans chrome-headless, cf. r3). La sonde attend un vrai focus de la personne.
  const autoFokus = useRef(false);
  useEffect(() => { diktatLebt.current = true; return () => { diktatLebt.current = false; }; }, []);
  const diktatSondieren = () => {
    if (autoFokus.current) return;
    if (!diktatSchalter || diktatGesondet.current) return;
    diktatGesondet.current = true;
    Promise.resolve().then(() => lokalBereitEinmal()).then((ok) => { if (diktatLebt.current) setDiktatLokal(ok === true); }, () => {});
  };
  useEffect(() => {
    if (!josanSoll) return undefined;
    const ms = msBisAbend(new Date());
    if (ms == null || ms <= 0) return undefined;
    const t = setTimeout(() => setAbendDa((n) => n + 1), ms + 1000);
    return () => clearTimeout(t);
  }, [josanSoll]);

  const aendern = (wie, ziel) => {
    if (nurLesen) return;
    const z = box.current;
    const neu = wie(z.entwurf);
    z.entwurf = neu; z.dirty = true; z.letztes = ziel; z.beruehrt.add(ziel);
    setEntwurf(neu);
    ablegen();
    if (fehler && (fehler.ziel === ziel || !fehler.ziel)) setFehler(null);
    if (z.konflikt) return;                                    // plus aucun envoi avant relecture
    setStand("ungespeichert");
    planen();                                                  // (une heure incomplète ne part pas seule)
  };

  // Kompakt · N6 : les champs d'Aufgabe qui avaient un texte au serveur à l'ouverture du jour (« thema|feld »)
  const anfangsFelder = useMemo(() => new Set(((serverTag && serverTag.eintraege) || []).flatMap((e) => (e && e.thema_id
    ? ALT_FELDER.filter((f) => e[f] != null && !istLeer(String(e[f]))).map((f) => e.thema_id + "|" + f) : []))), [datum]);   // eslint-disable-line react-hooks/exhaustive-deps -- l'ouverture du jour seulement
  // Kompakt : un champ d'Aufgabe autre qu'Erledigt est montré s'il a DÉJÀ un texte (serveur, brouillon, saisie proposée,
  // ou noirci à l'instant en lecture) ; le Geplant d'une Aufgabe qui n'en montre pas reçoit les ajouts au Geplant du JOUR.
  const altGesetzt = (themaId, f) => {
    // N6 (k97p) : un champ qui avait un texte à l'ouverture du jour reste montré (le vider ne le fait pas disparaître)
    if (anfangsFelder.has(themaId + "|" + f)) return true;
    return altGesetztRoh(themaId, f);
  };
  const altGesetztRoh = (themaId, f) => {
    const e = ((serverTag && serverTag.eintraege) || []).find((x) => x && x.thema_id === themaId);
    if (e && e[f] != null && !istLeer(String(e[f]))) return true;
    const w = ((entwurf.eintraege || {})[themaId] || {})[f];
    if (w != null && !istLeer(String(w))) return true;
    return !!(rest && rest[themaId + ":" + f] != null) || geschwaerzt.has(datum + "|" + themaId + "|" + f);
  };
  // DESIGN3 (audit 1.4, clé design) : kompakt ne retire plus « Zielbezug & Hindernisse » (ni « Bezug zu Ziel » / Hindernis) ;
  //  client seulement — le serveur prend zielbezug par Aufgabe avec ou sans kompakt (20261126100000). AUS : la liste d'hier.
  const felderFuer = (themaId) => ["erledigt", ...(kompaktZiel ? ["zielbezug"] : []),
    ...ALT_FELDER.filter((f) => altGesetzt(themaId, f) && !(kompaktZiel && f === "zielbezug"))];
  const geplantZumTag = (themaId) => kompakt && (themaId == null || !altGesetzt(themaId, "geplant"));
  /** Kompakt : le Geplant du jour devient `wie(alt)` — par le même chemin qu'une frappe (brouillon, pause, envoi). */
  const tagGeplantSetzen = (wie) => {
    if (!kompakt) return;
    const alt = String(box.current.entwurf.geplant || "");
    const neu = wie(alt);
    if (neu == null || neu === alt) return;
    aendern((a) => ({ ...a, geplant: neu }), "geplant");
  };

  // C1 : « In Geplant übernehmen » — une fois par geste, seulement sur un jour éditable et une tâche du jour.
  const zusatzGemacht = useRef("");
  useEffect(() => {
    const g = geplantZusatz;
    if (!g || typeof g !== "object" || nurLesen || imVoraus || g.datum !== datum || !themaIds.includes(g.thema_id)) return;
    const schluessel = `${g.id}|${g.n}`;
    if (zusatzGemacht.current === schluessel) return;
    zusatzGemacht.current = schluessel;
    if (geplantZumTag(g.thema_id)) tagGeplantSetzen((alt) => geplantMitZeile(alt, g.zeile));   // Kompakt : au Geplant du jour
    else aendern((alt) => {
      const e = { erledigt: "", geplant: "", zielbezug: "", ...(alt.eintraege[g.thema_id] || {}) };
      return { ...alt, eintraege: { ...alt.eintraege, [g.thema_id]: { ...e, geplant: geplantMitZeile(e.geplant, g.zeile) } } };
    }, g.thema_id + ":geplant");
    if (typeof onZusatzUebernommen === "function") onZusatzUebernommen(g);
  }, [geplantZusatz, datum, themaIds]);   // eslint-disable-line react-hooks/exhaustive-deps

  const textAendern = (themaId, feld, wert) => aendern((alt) => ({
    ...alt,
    eintraege: { ...alt.eintraege, [themaId]: { erledigt: "", geplant: "", zielbezug: "", ...(alt.eintraege[themaId] || {}), [feld]: wert } },
  }), themaId + ":" + feld);

  /** F1 : ajouter un Punkt du dernier rapport à un champ d'aujourd'hui — JAMAIS d'écrasement (schnell.anhaengen). */
  const punktUebernehmen = (themaId, feld, zeile) => {
    if (!(schnell || seitKontext) || !FELD_KEYS.includes(feld)) return;
    if (feld === "geplant" && geplantZumTag(themaId)) { tagGeplantSetzen((alt) => anhaengen(alt, zeile)); return; }   // Kompakt
    if (!themaId) return;
    const alt = (box.current.entwurf.eintraege[themaId] || {})[feld];
    textAendern(themaId, feld, anhaengen(alt, zeile));
  };
  /** F2 : la marque d'un champ — celle posée à l'instant (clé « datum|thema:feld »), sinon celle du serveur. */
  const markeVon = (themaId, feld) => {
    const k = datum + "|" + themaId + ":" + feld;
    if (Object.prototype.hasOwnProperty.call(marken, k)) return marken[k];
    const h = herkunftQ.herkunft && herkunftQ.herkunft[themaId];
    return (h && h[feld]) || null;
  };
  const markeSetzen = (themaId, feld, wert) => {
    const k = datum + "|" + themaId + ":" + feld;
    box.current.markenOffen[k] = wert;
    setMarken((alt) => ({ ...alt, [k]: wert }));
  };
  /** F2 : une frappe de la personne ; sur un champ « vorschlag », la marque devient « vorschlag_bearbeitet ». */
  const tippen = (themaId, feld, wert) => {
    if (vorschlagAn && markeVon(themaId, feld) === "vorschlag") markeSetzen(themaId, feld, "vorschlag_bearbeitet");
    textAendern(themaId, feld, wert);
  };
  /** F2 · « Übernehmen » / « Anhängen » : le texte proposé entre dans le brouillon (jamais un champ rempli écrasé :
   *  une ligne de plus), puis part comme une frappe ; la marque suit après l'enregistrement. */
  const uebernehmen = (themaId, feld, text, art) => {
    if (vorschlagAn && !nurLesen && feld === "geplant" && geplantZumTag(themaId)) {   // Kompakt : au Geplant du jour, sans marque
      const neu = String(text == null ? "" : text).trim();
      if (neu) tagGeplantSetzen((alt) => (alt.trim() ? alt.replace(/\s+$/, "") + "\n" + neu : neu));
      return;
    }
    if (!vorschlagAn || nurLesen || !themaId || !["erledigt", "geplant", "zielbezug"].includes(feld)) return;
    const neu = String(text == null ? "" : text).trim();
    if (!neu) return;
    const alt = String(((box.current.entwurf.eintraege || {})[themaId] || {})[feld] || "");
    textAendern(themaId, feld, alt.trim() ? alt.replace(/\s+$/, "") + "\n" + neu : neu);
    markeSetzen(themaId, feld, art === "geplant_uebernommen" ? "geplant_uebernommen" : "vorschlag");
  };

  /** F3 : la personne a dit « In den Tagesbericht » pour une ligne de Josan — elle s'AJOUTE au champ (jamais
   *  d'écrasement), ni statut ni heure ; seulement une tâche du jour, seulement Erledigt ou Geplant. */
  const josanNehmen = ({ themaId, feld, text }) => {
    if (!themaIds.includes(themaId) || !JOSAN_FELDER.includes(feld)) return;
    if (feld === "geplant" && geplantZumTag(themaId)) { tagGeplantSetzen((alt) => vorschlagAnhaengen(alt, text)); return; }   // Kompakt
    const alt = ((box.current.entwurf.eintraege || {})[themaId] || {})[feld] || "";
    const neu = vorschlagAnhaengen(alt, text);
    if (neu !== alt) textAendern(themaId, feld, neu);
  };
  /** F4 : un texte dicté (final) s'ajoute à la fin du champ, comme une frappe de la personne. */
  const diktatNehmen = (themaId, feld, text, stelle) => {
    const alt = String(((box.current.entwurf.eintraege || {})[themaId] || {})[feld] || "");
    const t = String(text || "").trim();
    if (!t) return;
    if (Array.isArray(stelle)) { textAendern(themaId, feld, textEinsetzen(alt, t, stelle)); return; }   // F4b : au curseur
    textAendern(themaId, feld, alt.trim() ? alt.replace(/\s+$/, "") + " " + t : t);
  };

  /** Kompakt : un texte dicté s'ajoute au Geplant du jour, comme une frappe. */
  const tagDiktatNehmen = (text, stelle) => {
    const neu = String(text || "").trim();
    if (neu && Array.isArray(stelle)) { tagGeplantSetzen((alt) => textEinsetzen(alt, neu, stelle)); return; }   // F4b : au curseur
    if (neu) tagGeplantSetzen((alt) => (alt.trim() ? alt.replace(/\s+$/, "") + " " + neu : neu));
  };

  /** Reprendre (ou écarter) une saisie non enregistrée proposée sous son champ. */
  const restNehmen = (ziel, nehmen) => {
    const r = rest || {};
    { const u = { ...r }; delete u[ziel]; box.current.offen = Object.keys(u).length ? u : null; }   // avant le brouillon (ablegen)
    if (nehmen && Object.prototype.hasOwnProperty.call(r, ziel)) {
      const v = r[ziel];
      if (ziel === "status") aendern((alt) => ({ ...alt, status: v }), "status");
      else if (ziel === "zeit") aendern((alt) => ({ ...alt, von: v.von, bis: v.bis }), "zeit");
      else if (ziel === "geplant") aendern((alt) => ({ ...alt, geplant: v }), "geplant");   // Kompakt : le Geplant du jour
      else { const i = ziel.lastIndexOf(":"); textAendern(ziel.slice(0, i), ziel.slice(i + 1), v); }
    }
    const uebrig = { ...r }; delete uebrig[ziel];
    const leer = Object.keys(uebrig).length === 0;
    setRest(leer ? null : uebrig);
    if (!nehmen) {
      const z = box.current;
      if (z.dirty) ablegen();
      else if (leer) ablageLoeschen(z.schluessel);
      else if (schnell || designKonflikt) {
        // F1 (et Design n° 13) · « Server behalten » : la saisie écartée quitte aussi le brouillon local (elle ne reviendra pas au montage)
        const roh = ablageLesen(z.schluessel);
        if (roh && typeof roh === "object" && Array.isArray(roh.beruehrt)) {
          const neu = { ...roh, beruehrt: roh.beruehrt.filter((k) => k !== ziel) };
          if (z.offen) neu.offen = z.offen; else delete neu.offen;
          ablageSchreiben(z.schluessel, neu);
        }
      }
    }
  };

  // « Neu laden » relit (prop, sinon tagesberichtNeuLaden du module) et SORT du conflit : tout de suite si
  // une version plus neuve est déjà là ; sinon quand la relecture a rendu (même si elle ne change rien).
  const neuLaden = () => {
    const z = box.current;
    let p = null;
    try {
      if (typeof onNeuLaden === "function") p = onNeuLaden(datum);
      else if (typeof tagesberichtNeuLaden === "function") p = tagesberichtNeuLaden();   // relecture du module (hooks.js, A3)
    } catch { p = null; }
    if (speicher && typeof speicher.zuruecksetzen === "function") speicher.zuruecksetzen();
    if (z.konflikt && z.serverVersion !== z.version) { aufsetzen(); return; }
    Promise.resolve(p).then(() => setTimeout(() => { const y = box.current; if (y.konflikt && y.aufsetzen) y.aufsetzen(); }, 0), () => {});
  };
  useEffect(() => { box.current.neuLaden = neuLaden; });   // n° 13 : la relecture du conflit, pour planen

  /** A+2 : confirmer, puis schwärzen le champ `feld` de la tâche `themaId`, avec la version LUE. */
  const schwaerzenFragen = async (themaId, feld) => {
    const z = box.current;
    if (!schwaerzenAn || z.schwaerzt) return;
    const ja = await frage({
      titel: tt("Diesen Text endgültig schwärzen?"),
      text: tt("Er wird gelöscht und kann nicht wiederhergestellt werden. Die Person sieht unter „Meine Daten“, dass die Geschäftsführung geschwärzt hat."),
      okLabel: tt("Schwärzen"), abbrechenLabel: tt("Abbrechen"), gefahr: true,
    });
    if (!ja) return;
    const tagDatum = z.datum;
    z.schwaerzt = true;
    let r;
    try { r = await onSchwaerzen({ datum: tagDatum, thema_id: themaId, feld, version: z.serverVersion }); }
    catch (e) { r = { fehler: meldungVon(e), code: codeVon(e) }; }
    z.schwaerzt = false;
    if (!r || typeof r !== "object" || r.fehler != null || r.error) {
      const text = (r && (r.fehler || meldungVon(r.error))) || tt("Nicht geschwärzt — bitte erneut versuchen.");
      setSchwaerzFehler({ datum: tagDatum, text });
      return;
    }
    setSchwaerzFehler(null);
    setGeschwaerzt((alt) => new Set([...alt, tagDatum + "|" + themaId + "|" + feld]));
    // le champ se vide tout de suite ; la relecture (hooks.js) apporte la version neuve
    if (z.datum === tagDatum && themaId == null) {   // Kompakt : le Geplant du jour (lu du serveur ; `geschwaerzt` le tait)
      if (typeof z.entwurf.geplant === "string") { z.entwurf = { ...z.entwurf, geplant: "" }; setEntwurf(z.entwurf); }
    } else if (z.datum === tagDatum) {
      const alt = z.entwurf;
      const e = alt.eintraege[themaId];
      if (e) { z.entwurf = { ...alt, eintraege: { ...alt.eintraege, [themaId]: { ...e, [feld]: "" } } }; setEntwurf(z.entwurf); }
    }
  };
  const geschwaerztFuer = (themaId) => {
    const r = {};
    for (const f of FELD_KEYS) if (geschwaerzt.has(datum + "|" + themaId + "|" + f)) r[f] = true;
    return r;
  };

  const mitZielen = !nurLesen && !imVoraus && sicher(() => tagesberichtZieleAn() === true, false);   // E2 : clé AUS → rien de neuf
  const stunden = sicher(() => tagStunden({ datum, von: entwurf.von, bis: entwurf.bis }), null);
  const zeitHinweis = nurLesen || imVoraus ? "" : zeitProblem(entwurf.von, entwurf.bis);
  // HOTFIX TB-28 : SON jour (ni lecture, ni futur), un statut de travail (hors STATUS_ERFASST_OHNE_TEXT et Feiertag), aucune
  //  case remplie (ni texte d'Aufgabe, ni Geplant du jour) — la même règle que logic.tagErfasst / tagesbericht_tag_erfasst.
  const statusAllein = !nurLesen && !zukunft && !!entwurf.status && !STATUS_ERFASST_OHNE_TEXT.includes(entwurf.status)
    && entwurf.status !== "feiertag" && !hatText(entwurf) && sicher(() => tagesberichtStatusAlleinAn(), false) === true;
  const zeitFehler = fehler && fehler.ziel === "zeit" ? fehler.text : "";
  const statusFehler = fehler && fehler.ziel === "status" ? fehler.text : "";
  const josanAn = josanSoll && !STATUS_OHNE_BERICHT.includes(entwurf.status) && istAbend(new Date());
  const diktatOnline = diktatSchalter && diktatOnlineSichtbar();
  const diktatBereit = diktatSchalter && (diktatLokal === true || diktatOnline);
  const diktatLeiste = diktatBereit && !teamZustimmung();   // Zustimmung im Team : aucune Leiste (clé AUS : comme hier)
  const restFuer = (themaId) => {
    if (!rest) return null;
    const r = {};
    for (const f of FELD_KEYS) if (rest[themaId + ":" + f] != null) r[f] = rest[themaId + ":" + f];
    return Object.keys(r).length ? r : null;
  };
  const zeigeVorschlag = !schnell && !nurLesen && !imVoraus && vorschlag && vorschlag.von && vorschlag.bis && !entwurf.von && !entwurf.bis && hatText(entwurf);
  // F1 · règle 2 : « Wie immer » sans condition de texte — Von et Bis vides, jour non futur, statut avec heure
  const zeigeWieImmer = schnell && !zukunft && vorschlag && vorschlag.von && vorschlag.bis && !entwurf.von && !entwurf.bis
    && !STATUS_OHNE_ZEIT.includes(entwurf.status);
  const zuletzt = schnell ? sicher(() => zuletztStatus(bericht, datum), "") : "";
  // M8 heute : l'habitude du statut (celui du dernier rapport, s'il a une heure), proposée avec l'heure dans « Wie immer »
  const wieImmerStatus = !!(fach && fach.navi) && zeigeWieImmer && !entwurf.status && zuletzt && !STATUS_OHNE_ZEIT.includes(zuletzt) ? zuletzt : "";
  const themaStand = schnell ? themenStand(entwurf, imVoraus ? [] : themaIds) : { x: 0, n: 0 };
  // F1 · règle 5 : repliée au téléphone, sauf la tâche qui a le focus, une erreur 22023 ou une saisie proposée
  // M8 design3, 2e passe (audit n° 8) : sous l'en-tête du jour de la clé design (sa saisie, vue Tag), les Aufgaben se
  //  replient AUSSI au bureau — même repli que F1 (aperçu « {titre} · {Erledigt …} », un clic déplie), la première
  //  ouverte d'office. Aucune donnée ne change : c'est un état d'écran. Clé AUS ou lecture : le rendu d'hier.
  const klappBuero = !!(fach && fach.navi) && !nurLesen && !imVoraus;
  const klappbar = (schnell && schmal && !imVoraus) || klappBuero;
  const zuFuer = (themaId) => klappbar && !offenThemen.has(themaId) && fokusThema !== themaId
    && !(klappBuero && !(schnell && schmal) && themaId === themaIds[0] && !ersteZu)
    && !(fehler && typeof fehler.ziel === "string" && fehler.ziel.startsWith(themaId + ":")) && !restFuer(themaId);
  const irgendZu = schnell && schmal && !imVoraus && themaIds.some((id) => zuFuer(id));
  const zuSetzen = (themaId, zu) => {
    if (themaId === themaIds[0]) setErsteZu(!!zu);
    setOffenThemen((alt) => { const n = new Set(alt); if (zu) n.delete(themaId); else n.add(themaId); return n; });
  };
  // M8 heute : la cible du curseur (voir heuteFokus) — choisie une fois, puis posée quand son champ est rendu
  useEffect(() => {
    if (!heuteFokus || heuteFokusGetan.current === datum || rest || !themaIds.length) return;
    heuteFokusGetan.current = datum;
    const e = (entwurf && entwurf.eintraege) || {};
    const ziel = themaIds.find((id) => istLeer(String((e[id] && e[id].erledigt) || ""))) || themaIds[0];
    setOffenThemen((alt) => (alt.has(ziel) ? alt : new Set([...alt, ziel])));
    setHeuteZiel(ziel);
  }, [heuteFokus, datum, themaIds, rest]);   // eslint-disable-line react-hooks/exhaustive-deps -- le brouillon lu au choix seulement
  useEffect(() => {
    if (!heuteZiel) return;
    try {
      const doc = globalThis.document;
      const el = doc && doc.getElementById(basis + "-" + heuteZiel + "-erledigt");
      if (!el) return;   // pas encore rendu (dépliage en cours) : au prochain rendu
      setHeuteZiel(null);
      const aktiv = doc.activeElement;
      if (aktiv && aktiv !== doc.body && aktiv !== doc.documentElement) return;   // la personne a déjà choisi
      if (typeof el.focus === "function") {
        autoFokus.current = true;
        try { el.focus(); } finally { autoFokus.current = false; }
      }
    } catch { autoFokus.current = false; setHeuteZiel(null); }
  });
  const fokusSetzen = (themaId, dedans) => {
    if (dedans) { setFokusThema(themaId); setOffenThemen((alt) => (alt.has(themaId) ? alt : new Set([...alt, themaId]))); }
    else setFokusThema((alt) => (alt === themaId ? null : alt));
  };
  // Kompakt : le Geplant du jour — éditable sous la clé (le brouillon) ; sinon (lecture, ou clé AUS) LU du serveur,
  // montré seulement s'il a un texte ou vient d'être noirci, jamais renvoyé. Jamais pour une absence à l'avance.
  const tagGeplantWeg = !kompakt && geschwaerzt.has(datum + "|null|geplant");
  const tagGeplantWert = kompakt ? String(entwurf.geplant || "")
    : tagGeplantWeg ? "" : String((serverTag && serverTag.geplant != null && serverTag.geplant) || "");
  const tagGeplantZeigen = !imVoraus && (kompakt || !istLeer(tagGeplantWert) || tagGeplantWeg);
  const tagGeplantFehler = fehler && fehler.ziel === "geplant" ? fehler.text : "";
  const tagGeplantId = basis + "-tag-geplant";
  const vorschlagZeigen = vorschlagAn && !imVoraus && !ruhe && bloecke.length > 0 && !["urlaub", "krank", "frei"].includes(entwurf.status);
  const vorschlagPanel = vorschlagZeigen
    ? <VorschlagPanel datum={datum} bericht={bericht} bloecke={bloecke} entwurf={entwurf} onUebernehmen={uebernehmen} ohneLetzten={schnell || seitKontext}
      {...(kompakt ? { kompakt: true } : {})} />
    : null;
  const titelId = basis + "-titel";
  const statusId = basis + "-status";
  const zeitHinweisId = basis + "-zeit-hinweis";
  const kw = sicher(() => kwLabel(datum), "");

  const standText = {
    gespeichert: tt("Gespeichert"),
    ungespeichert: tt("Nicht gespeichert"),
    speichert: tt("Wird gespeichert …"),
    konflikt: tt("Nicht gespeichert"),
    offline: tt("Offline — wird gesendet, sobald Verbindung besteht"),
  }[stand];
  // « Vorschlag » / « Wie immer » de l'heure (un fragment : hier en fin d'en-tête ; DESIGN3 : dans la colonne Arbeitszeit)
  const zeitZusatz = <>
        {zeigeVorschlag ? (
          <span className="tb-hinweis" data-anker="tagesbericht.zeitvorschlag">
            {/* Design TB.2 n° 9 (clé tagesbericht:design) : l'heure dit « Wie immer » ; AUS : « Vorschlag » d'hier */}
            {tt(tagesberichtDesignAn() ? "Wie immer" : "Vorschlag")}: {vorschlag.von}–{vorschlag.bis}{" "}
            <button type="button" className="tb-knopf"
              onClick={() => aendern((alt) => ({ ...alt, von: vorschlag.von, bis: vorschlag.bis }), "zeit")}>
              {tt("Übernehmen")}
            </button>
          </span>
        ) : null}
        {zeigeWieImmer && wieImmerStatus ? (
          // M8 heute (clé design, sa saisie, vue Tag) : statut vide et habitude connue (le statut du dernier rapport, avec
          //  heure) — UN geste pose le statut ET l'heure ; proposé, jamais écrit sans ce tap
          <button type="button" className="tb-knopf tb-zeit-wieimmer" data-anker="tagesbericht.wieimmer" data-heute="ja"
            onClick={() => aendern((alt) => ({ ...alt, status: alt.status || wieImmerStatus, von: vorschlag.von, bis: vorschlag.bis }), "zeit")}>
            {tt("Wie immer")} · {tt(statusLabel(wieImmerStatus))} · {vorschlag.von}–{vorschlag.bis}
          </button>
        ) : zeigeWieImmer ? (
          <button type="button" className="tb-knopf tb-zeit-wieimmer" data-anker="tagesbericht.wieimmer"
            onClick={() => aendern((alt) => ({ ...alt, von: vorschlag.von, bis: vorschlag.bis }), "zeit")}>
            {tt("Wie immer")} · {vorschlag.von}–{vorschlag.bis}
          </button>
        ) : null}
  </>;
  // DESIGN3 n° 3 : sous le contexte de la colonne (clé design, sa propre saisie, vue Tag) seulement ; sinon l'en-tête d'hier
  const kopfD3 = !!(fach && fach.navi) && !nurLesen;
  const zeitFelder = kopfD3 && !imVoraus ? <>
    <ZeitWahl id={basis + "-von"} label={tt("Von")} wert={entwurf.von} nurLesen={nurLesen}
      beschrieben={zeitHinweis ? zeitHinweisId : ""}
      onChange={(v) => aendern((alt) => ({ ...alt, von: v }), "zeit")} />
    <ZeitWahl id={basis + "-bis"} label={tt("Bis")} wert={entwurf.bis} nurLesen={nurLesen}
      beschrieben={zeitHinweis ? zeitHinweisId : ""} fehler={zeitFehler}
      onChange={(v) => aendern((alt) => ({ ...alt, bis: v }), "zeit")} />
    <span className="tb-tag-stunden" data-leer={stunden == null ? "ja" : undefined}>{stunden == null ? "—" : sicher(() => stundenText(stunden), String(stunden))}</span>
    {zeitHinweis ? <span id={zeitHinweisId} className="tb-hinweis">{zeitHinweis}</span> : null}
    {rest && rest.zeit ? (
      <EingabeRest ziel="zeit" wert={(rest.zeit.von || "—") + "–" + (rest.zeit.bis || "—")} onRest={(n) => restNehmen("zeit", n)}
        server={(entwurf.von || "—") + "–" + (entwurf.bis || "—")} />
    ) : null}
  </> : null;

  return (
    <section
      className="tb-tag"
      aria-labelledby={titelId}
      onKeyDown={nurLesen ? undefined : (e) => {
        if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "s") { e.preventDefault(); speichern(); }
      }}
    >
      <header className="tb-tag-kopf" data-d3={kopfD3 ? "ja" : undefined}>
        {kopfD3 ? (
          // DESIGN3 n° 3 (clé design, sa saisie, vue Tag) : la grande date entre ‹ › (maquette Main), la KW dessous, et à
          // droite la pastille « Gespeichert · hh:mm » (visuelle : la barre basse garde l'annonce role=status)
          <div className="tb-d3-datum">
            <button type="button" className="tb-navi-pfeil" aria-label={tt("Vorheriger Tag")} onClick={fach.navi.zurueck}><span aria-hidden="true">‹</span></button>
            <div className="tb-d3-datum-text">
              <h2 id={titelId} className="tb-kopf-titel">{langesDatum(datum)}</h2>
              {kw ? <span className="tb-kopf-unter">{kw}</span> : null}
            </div>
            <button type="button" className="tb-navi-pfeil" aria-label={tt("Nächster Tag")} onClick={fach.navi.vor}><span aria-hidden="true">›</span></button>
            {fach.navi.heute ? <button type="button" className="tb-knopf tb-knopf--leise" onClick={fach.navi.heute}>{tt("Heute")}</button> : null}
            {nachgetragen ? <span className="tb-nachgetragen">{tt("Nachgetragen")}</span> : null}
            <span className="tb-d3-pastille tb-d3-gespeichert" aria-hidden="true" data-ton={stand === "gespeichert" && gespeichertUm ? "ok" : undefined}>
              {stand === "gespeichert" && gespeichertUm ? <>{"✓ "}{tt("Gespeichert")} · {gespeichertUm}</> : stand === "gespeichert" ? tt("Noch nichts gespeichert") : standText}
            </span>
          </div>
        ) : <>
        <h2 id={titelId} className="tb-kopf-titel">{langesDatum(datum)}</h2>
        {kw ? <span className="tb-kopf-unter">{kw}</span> : null}
        {nachgetragen ? <span className="tb-nachgetragen">{tt("Nachgetragen")}</span> : null}
        </>}

        {nurLesen ? (
          <span className={"tb-tag-status" + (entwurf.status ? " tb-status-" + entwurf.status : "")}>
            {entwurf.status ? statusLabel(entwurf.status) : tt("Kein Status")}
          </span>
        ) : schnell ? (
          <div className="tb-tag-status" data-anker="tagesbericht.status">
            <span className="tb-feld-label" id={statusId + "-label"}>{tt("Status")}</span>
            <StatusPuecke id={statusId} labelId={statusId + "-label"} wert={entwurf.status} zuletzt={zuletzt} imVoraus={imVoraus}
              describedBy={statusFehler ? statusId + "-fehler" : undefined}
              onWahl={(v) => aendern((alt) => ({ ...alt, status: v }), "status")} />
            {statusFehler ? <span id={statusId + "-fehler"} className="tb-fehler" role="alert">{statusFehler}</span> : null}
            {rest && rest.status != null ? (
              <EingabeRest ziel="status" wert={rest.status ? statusLabel(rest.status) : tt("Kein Status")}
                server={entwurf.status ? statusLabel(entwurf.status) : tt("Kein Status")} onRest={(n) => restNehmen("status", n)} />
            ) : null}
          </div>
        ) : (
          <span className="tb-tag-status">
            <label className="tb-feld-label" htmlFor={statusId}>{tt("Status")}</label>{" "}
            <JosanWahl
              id={statusId}
              value={entwurf.status}
              aria-invalid={statusFehler ? "true" : undefined}
              aria-describedby={statusFehler ? statusId + "-fehler" : undefined}
              onChange={(e) => { const v = e.target.value; aendern((alt) => ({ ...alt, status: v }), "status"); }}
            >
              <option value="">{tt("— kein Status —")}</option>
              {STATUS.filter((s) => !imVoraus || VORAUS_STATUS.includes(s.key) || s.key === entwurf.status)
                .map((s) => <option key={s.key} value={s.key}>{tt(s.label)}</option>)}
            </JosanWahl>
            {statusFehler ? <span id={statusId + "-fehler"} className="tb-fehler" role="alert">{statusFehler}</span> : null}
            {rest && rest.status != null ? (
              <EingabeRest ziel="status" wert={rest.status ? statusLabel(rest.status) : tt("Kein Status")} onRest={(n) => restNehmen("status", n)}
                {...(designKonflikt ? { server: entwurf.status ? statusLabel(entwurf.status) : tt("Kein Status") } : {})} />
            ) : null}
          </span>
        )}

        {imVoraus ? null : kopfD3 ? (
          // DESIGN3 n° 3 : « Arbeitszeit » en colonne (Von, Bis, la case Std.) et la phrase fixe sur la paie
          <div className="tb-d3-zeit" role="group" aria-labelledby={basis + "-arbeitszeit"}>
            <span className="tb-d3-ueber" id={basis + "-arbeitszeit"}>{tt("Arbeitszeit")}</span>
            <div className="tb-d3-zeit-felder">{zeitFelder}</div>
            {zeitZusatz}
            <p className="tb-hinweis tb-d3-lohn">{tt("Die Stunden gehen in keine Lohnabrechnung.")}</p>
          </div>
        ) : (<>
        <ZeitWahl id={basis + "-von"} label={tt("Von")} wert={entwurf.von} nurLesen={nurLesen}
          beschrieben={zeitHinweis ? zeitHinweisId : ""}
          onChange={(v) => aendern((alt) => ({ ...alt, von: v }), "zeit")} />
        <ZeitWahl id={basis + "-bis"} label={tt("Bis")} wert={entwurf.bis} nurLesen={nurLesen}
          beschrieben={zeitHinweis ? zeitHinweisId : ""} fehler={zeitFehler}
          onChange={(v) => aendern((alt) => ({ ...alt, bis: v }), "zeit")} />
        <span className="tb-tag-stunden">{stunden == null ? "—" : sicher(() => stundenText(stunden), String(stunden))}</span>
        {zeitHinweis ? <span id={zeitHinweisId} className="tb-hinweis">{zeitHinweis}</span> : null}
        {!nurLesen && rest && rest.zeit ? (
          <EingabeRest ziel="zeit" wert={(rest.zeit.von || "—") + "–" + (rest.zeit.bis || "—")} onRest={(n) => restNehmen("zeit", n)}
            {...(schnell || designKonflikt ? { server: (entwurf.von || "—") + "–" + (entwurf.bis || "—") } : {})} />
        ) : null}
        </>)}

        {kopfD3 ? null : zeitZusatz}
      </header>

      {!nurLesen && rest ? <p className="tb-hinweis" role="status">{tt("Nicht gespeicherte Eingaben — bitte unter den Feldern prüfen und übernehmen.")}</p> : null}

      {imVoraus ? <p className="tb-hinweis tb-hinweis--zukunft" data-anker="tagesbericht.voraus">{tt("Abwesenheit im Voraus eintragen — Aufgaben erst am Tag selbst")}</p> : null}
      {zukunft && !imVoraus ? <p className="tb-hinweis tb-hinweis--zukunft" data-anker="tagesbericht.zukunft">{tt("Zukünftiger Tag — Planung bitte unter „Geplant“ am heutigen Tag")}</p> : null}

      {/* train11 : la ligne du jour sans travail prend la case du hinweis « keine Aufgaben » (aucune case d'enfant de plus :
          clé AUS, les mêmes useId et les mêmes octets), à la couleur du statut (tb-status-*), avec le lien qui rouvre */}
      {ruheStatus ? (
        <div className={"tb-ruhe tb-status-" + ruheStatus} data-status={ruheStatus} data-offen={ruhe ? undefined : "ja"} data-anker="tagesbericht.ruhe">
          <p className="tb-ruhe-text">{tt(RUHE_TEXT[ruheStatus] || (statusLabel(ruheStatus) + " — kein Arbeitstag, kein Bericht nötig"))}</p>
          {ruhe && (hatText(entwurf) || !istLeer(String(entwurf.geplant || ""))) ? <p className="tb-ruhe-hinweis">{tt("Bereits Geschriebenes bleibt gespeichert.")}</p> : null}
          <button type="button" className="tb-ruhe-auf" aria-expanded={ruhe ? "false" : "true"}
            onClick={() => setRuheAuf(ruhe ? datum + "|" + ruheStatus : "")}>
            {ruhe ? tt("Trotzdem Bericht schreiben") : tt("Felder wieder einklappen")}
          </button>
          {!ruhe && bloecke.length === 0 ? <p className="tb-hinweis">{tt("In deinem Tagesbericht gibt es für diesen Tag keine eigenen Aufgabenfelder.")}</p> : null}
        </div>
      ) : !imVoraus && bloecke.length === 0 ? <p className="tb-hinweis">{tt("In deinem Tagesbericht gibt es für diesen Tag keine eigenen Aufgabenfelder.")}</p> : null}

      {(() => {
        if (ruhe) return null;   // train11 : le jour sans travail n'a ni Geplant d'hier ni Cockpit à reprendre
        const geplant = (schnell || seitKontext) && !zukunft ? (
          <GeplantBlock key={datum} bericht={bericht} datum={datum} bloecke={bloecke} entwurf={entwurf} idPraefix={basis}
            onUebernehmen={punktUebernehmen} />
        ) : null;
        if (!seitKontext) return geplant;
        // Design n° 16 : le bloc unique, dans la case tb-zwei-seit (portail) ; avant qu'elle existe : ici
        const cockpit = vorschlagZeigen ? vorschlagPanel : null;
        return geplant || cockpit ? imFach(fach.seit, <>{geplant}{cockpit}</>) : null;
      })()}

      {schnell && schmal && !imVoraus && !ruhe && themaIds.length ? (
        <div className="tb-werkzeug" data-anker="tagesbericht.aufklappen">
          {irgendZu
            ? <button type="button" className="tb-knopf" onClick={() => setOffenThemen(new Set(themaIds))}>{tt("Alle aufklappen")}</button>
            : <button type="button" className="tb-knopf" onClick={() => setOffenThemen(new Set())}>{tt("Zuklappen")}</button>}
        </div>
      ) : null}

      {vorschlagAn ? <HerkunftQuelle datum={datum} onStand={setHerkunftQ} /> : null}
      {vorschlagZeigen && !seitKontext ? vorschlagPanel : null}

      {(imVoraus || ruhe ? [] : bloecke).map((b, bi) => {
        const f = (b && b.funktion) || {};
        const kopfId = basis + "-f-" + String(f.id || bi);
        return (
          <section key={String(f.id || bi) + (b.vertretung ? ":v" : "") + (b.weitergabe ? ":w" : "")}
            className={"tb-funktion" + (b.vertretung ? " tb-funktion--vertretung" : "") + (b.weitergabe ? " tb-funktion--weitergabe" : "")} aria-labelledby={kopfId}>
            <header className="tb-funktion-kopf">
              <h3 id={kopfId}>{f.name}</h3>
              {b.vertretung ? <span className="tb-hinweis">{tt("Vertretung")}</span> : null}
              {b.weitergabe ? (weitergabeDesign
                ? <span className="tb-hinweis tb-weitergabe-marke" data-anker="tagesbericht.weitergabe.marke">{tt("Angeboten von {Funktion} · angenommen").replace("{Funktion}", f.name || "")}</span>
                : <span className="tb-hinweis">{tt("Übernommen")}{b.von_name ? " · " + tt("von") + " " + b.von_name : ""}</span>) : null}
            </header>
            {((b && b.themen) || []).map((t, ti) => {
              const fm = fehler && typeof fehler.ziel === "string" && fehler.ziel.startsWith(t.id + ":")
                ? { [fehler.ziel.slice(t.id.length + 1)]: fehler.text } : null;
              return (
                <ThemaKarte key={t.id} thema={t} nr={ti + 1} idPraefix={basis} nurLesen={nurLesen}
                  eintrag={entwurf.eintraege[t.id] || null} fehler={fm}
                  rest={nurLesen ? null : restFuer(t.id)} onRest={(feld, n) => restNehmen(t.id + ":" + feld, n)}
                  onAendern={(feld, wert) => (vorschlagAn ? tippen(t.id, feld, wert) : textAendern(t.id, feld, wert))}
                  {...(vorschlagAn ? { herkunft: { erledigt: markeVon(t.id, "erledigt"), geplant: markeVon(t.id, "geplant"), zielbezug: markeVon(t.id, "zielbezug") } } : {})}
                  {...(diktatBereit ? { feldZusatz: (feld, _wert, feldId) => <DiktatKnopf feldLabel={tt((FELDER.find((x) => x.key === feld) || {}).label || "")}
                    {...(diktatOnline ? { online: true, feldId } : {})}
                    onText={(text, stelle) => diktatNehmen(t.id, feld, text, stelle)} /> } : {})}
                  {...(schwaerzenAn ? { onSchwaerzen: (feld) => schwaerzenFragen(t.id, feld), geschwaerzt: geschwaerztFuer(t.id) } : {})}
                  {...(schnell || designKonflikt ? { zweiSpalten: true } : {})}
                  {...(schnell || diktatSchalter ? { onFokus: (dedans) => { if (dedans) diktatSondieren(); if (schnell) fokusSetzen(t.id, dedans); } } : {})}
                  {...((schnell && schmal) || klappBuero ? { zu: zuFuer(t.id), onZu: (zu) => zuSetzen(t.id, zu) } : {})}
                  {...(kompaktKarte ? { felder: felderFuer(t.id) } : {})}
                  {...(fristenAn ? { frist: <FristMarke themaId={t.id} heute={heute} /> } : {})}
                  zusatz={zusatzVereint(
                    mitZielen ? <ZielBezugWahl datum={datum} themaId={t.id} funktionId={f.id || t.funktion_id} profilId={(bericht && bericht.profil_id) || null}
                      {...(kompakt && !kompaktZiel ? { nurGesetzt: true } : {})} /> : null,
                    typeof themaZusatz === "function" ? themaZusatz(t, { weitergabe: !!b.weitergabe }) : null)} />
              );
            })}
          </section>
        );
      })}

      {tagGeplantZeigen && !ruhe ? (
        <section className="tb-funktion" aria-labelledby={tagGeplantId + "-label"} data-anker="tagesbericht.tag-geplant"
          onFocus={diktatSchalter ? () => diktatSondieren() : undefined}>
          <div className="tb-feld">
            {!kompakt ? (<>
              <span className="tb-feld-label" id={tagGeplantId + "-label"}>{tt(TAG_GEPLANT.label)}</span>
              {tagGeplantWeg
                ? <span className="tb-geschwaerzt" role="group" aria-labelledby={tagGeplantId + "-label"}>{tt("— geschwärzt —")}</span>
                : <TextAnzeige text={tagGeplantWert} role="group" aria-labelledby={tagGeplantId + "-label"} />}
              {schwaerzenAn && tagGeplantWert !== "" ? (
                <button type="button" className="tb-schwaerzen" data-anker="tagesbericht.schwaerzen.tag-geplant"
                  aria-label={tt("Schwärzen") + ": " + tt(TAG_GEPLANT.label)} onClick={() => schwaerzenFragen(null, "geplant")}>
                  {tt("Schwärzen")}
                </button>
              ) : null}
            </>) : (<>
              <label className="tb-feld-label" id={tagGeplantId + "-label"} htmlFor={tagGeplantId}>{tt(TAG_GEPLANT.label)}</label>
              <span id={tagGeplantId + "-hinweis"} className="tb-hinweis">{tt(TAG_GEPLANT.hinweis)}</span>
              <SchreibFeld id={tagGeplantId} titel={tt(TAG_GEPLANT.label)} max={TEXT_MAX} value={tagGeplantWert} zaehlerId={tagGeplantId + "-zaehler"}
                aria-invalid={tagGeplantFehler ? "true" : undefined}
                aria-describedby={[tagGeplantId + "-hinweis", tagGeplantId + "-zaehler", tagGeplantFehler ? tagGeplantId + "-fehler" : ""].filter(Boolean).join(" ")}
                onChange={(text) => aendern((alt) => ({ ...alt, geplant: text }), "geplant")} />
              {diktatBereit ? <DiktatKnopf feldLabel={tt(TAG_GEPLANT.label)} onText={tagDiktatNehmen} {...(diktatOnline ? { online: true, feldId: tagGeplantId } : {})} /> : null}
              {tagGeplantFehler ? <span id={tagGeplantId + "-fehler"} className="tb-fehler" role="alert">{tagGeplantFehler}</span> : null}
              {rest && rest.geplant != null ? (
                <EingabeRest ziel="geplant" wert={rest.geplant} formatiert {...(schnell ? { server: tagGeplantWert } : {})}
                  onRest={(n) => restNehmen("geplant", n)} />
              ) : null}
            </>)}
          </div>
        </section>
      ) : null}

      {/* D5 : les échéances des tâches sans carte ce jour-là — dans le MÊME emplacement d'enfant que la Leiste de la dictée
          (clé AUS : l'arbre d'hier, à l'octet) */}
      {fristenAn
        ? <><FristenListe ausser={themaIds} heute={heute} />{diktatLeiste ? <DiktatZustimmungLeiste /> : null}{diktatLeiste && diktatOnline ? <DiktatOnlineZustimmungLeiste /> : null}</>
        : diktatLeiste ? (diktatOnline ? <><DiktatZustimmungLeiste /><DiktatOnlineZustimmungLeiste /></> : <DiktatZustimmungLeiste />) : null}

      {/* Design n° 15 : sous la clé, la carte du soir va dans la colonne de contexte (case tb-zwei-josan, au téléphone
          sous le jour) — même composant, mêmes props, mêmes gestes ; AUS : ici, comme hier */}
      {josanAn ? imFach(fach && fach.josan, <JosanAbendKarte heute={heute} onNehmen={josanNehmen}
        themen={bloecke.flatMap((b) => ((b && b.themen) || []).filter((t) => t && t.id).map((t) => ({ id: t.id, titel: t.titel })))} />) : null}

      {/* HOTFIX TB-28 (clé tagesbericht:status_allein_1128, ordre de la propriétaire 28.11) : un statut de TRAVAIL sans
          aucune case remplie n'est pas « abgegeben » — l'écran le demande ; le statut est enregistré quand même. AUS : rien. */}
      {statusAllein ? <p className="tb-hinweis" role="alert" data-anker="tagesbericht.status-allein">
        {tt("Bitte füll deinen Tagesbericht aus — ein Status allein gilt nicht als abgegeben.")}</p> : null}
      {fehler && !fehler.ziel ? <p className="tb-fehler" role="alert">{fehler.text}</p> : null}
      {schwaerzenAn && schwaerzFehler && schwaerzFehler.datum === datum
        ? <p className="tb-fehler" role="alert" data-anker="tagesbericht.schwaerzen.fehler">{schwaerzFehler.text}</p> : null}

      {stand === "konflikt" && !schnell ? (
        <div className="tb-fehler" role="alert">
          {tt("Ein anderes Gerät war schneller — bitte neu laden.")}{" "}
          <button type="button" className="tb-knopf" onClick={neuLaden}>{tt("Neu laden")}</button>
        </div>
      ) : null}

      {(() => {
        const leiste = schnell ? (
        <SchnellLeiste stand={stand} standText={standText} um={gespeichertUm} x={themaStand.x} n={themaStand.n} nie={!serverTag && !gespeichertUm}
          {...(fach && fach.navi ? { auto: true } : {})}
          konflikt={stand === "konflikt"} onNeuLaden={neuLaden}
          onFertig={() => { box.current.fertig = true; speichern(); }}
          naechster={naechster && naechster.fuer === datum ? naechster.ziel : null} bleibtOffen={!!naechster && naechster.fuer === datum && !!serverTag && !tagErfasst(serverTag)}
          onNaechster={typeof onTagOeffnen === "function" ? (d) => onTagOeffnen(d) : undefined} />
      ) : nurLesen ? null : (
        <div className="tb-werkzeug">
          <button type="button" className="tb-knopf tb-knopf-prim" onClick={() => speichern()}
            disabled={stand === "konflikt" || stand === "speichert"}
            title={stand === "konflikt" ? tt("Ein anderes Gerät war schneller — bitte neu laden.") : stand === "speichert" ? tt("Wird gespeichert …") : undefined}>
            {tt("Speichern")}
          </button>{" "}
          <span className="tb-gespeichert" role="status" aria-live="polite" data-stand={stand}>{standText}</span>
        </div>
      );
        // Anhänge : clé AN, la zone se pose AVANT la barre d'enregistrement, dans la même case ; AUS : la barre d'hier.
        if (!anhangAn) return leiste;
        const zone = nurLesenProp
          ? <AnhaengeBlock key={"l|" + datum} datum={datum} profilId={(bericht && bericht.profil_id) || null} nurLesen />
          : nurLesen ? null : <AnhaengeBlock key={"s|" + datum} datum={datum} gespeichert={serverVersion != null || !!gespeichertUm} />;
        return zone ? <>{zone}{leiste}</> : leiste;
      })()}
    </section>
  );
}
