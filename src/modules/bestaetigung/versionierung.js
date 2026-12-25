// ============================================================
//  BESTÄTIGUNG VERSIONNÉE + RELANCES — Konzept Optimierung 08.08 §3.4.
//  Logique PURE.
//
//  « Nouvelle confirmation exigée quand change date/heure/Baustelle/
//    fonction/durée/départ/condition importante ; une correction
//    administrative sans impact n'annule pas. »
//
//  Les deux moitiés de cette phrase comptent autant. Redemander une
//  confirmation pour un espace en trop dans « 07:00 - 15:00 » apprend au
//  Mitarbeiter à cliquer sans lire — et le jour où l'horaire change
//  vraiment, il clique sans lire.
// ============================================================
import { clean } from "../../lib/format.js"; import { vorAbfahrt } from "../../lib/betriebswerte1225.js";
import { dayDate } from "../../lib/dates.js";
// La normalisation et la comparaison d'empreintes vivent DANS lib/woche.js,
// à côté de `schnappschuss`/`fingerprint` : la porte de confirmation (« sans
// confirmation, rien ne remonte ») doit juger une empreinte au même endroit
// que l'écran qui l'affiche, sinon les deux divergent. Ré-exportées ici :
// l'API de ce module ne bouge pas.
export { normZeit, normOrt, normFeld, gleicherFingerprint } from "../../lib/schichtNorm.js";   // L9b (21.12) : le module neutre (lib/woche.js réexporte les mêmes) ; C2-ROUGES p10 (22.12) : la feuille schichtNorm.js, sans cycle
import { normFeld } from "../../lib/schichtNorm.js";

export const FELD_WORT = { d: "Datum", u: "Uhrzeit", b: "Baustelle", t: "Treffpunkt",
  f: "Funktion", bed: "wichtige Bedingung" };

/**
 * §3.4 — FAUT-IL REDEMANDER UNE CONFIRMATION ?
 *  alt / neu : { d, u, b, t, f?, bed? } — l'instantané confirmé et l'actuel.
 *  Rend { noetig, gruende: [{feld, wort, alt, neu}], unwesentlich: [wort] }.
 *  `unwesentlich` sert à l'expliquer : « oui, ça a bougé — non, ça ne
 *  change rien pour toi ».
 */
export function bestaetigungErneutNoetig({ alt, neu } = {}) {
  if (!alt || !neu) return { noetig: false, gruende: [], unwesentlich: [] };
  const gruende = [], unwesentlich = [];
  for (const feld of ["d", "u", "b", "t", "f", "bed"]) {
    const a = alt[feld], n = neu[feld];
    // Ce que la confirmation n'a JAMAIS enregistré ne peut pas avoir changé.
    // Sans cette ligne, le jour où un champ entre dans l'empreinte (la
    // fonction, le 08.08), toutes les confirmations du parc passeraient en
    // « geändert » — pour un champ que personne n'avait jamais confirmé.
    if (a === undefined) continue;
    if (String(a ?? "") === String(n ?? "")) continue;
    if (feld === "u" || normFeld(feld, a) === normFeld(feld, n)) { unwesentlich.push(FELD_WORT[feld]); continue; } // 22.10.2026, ordre de Proprietaire (15 h 12) : l'Uhrzeit qui change se DIT, mais ne se re-signe pas (famille clause 553).
    gruende.push({ feld, wort: FELD_WORT[feld], alt: a ?? "", neu: n ?? "" });
  }
  return { noetig: gruende.length > 0, gruende, unwesentlich };
}

// ============================================================
//  UN REFUS SANS MOTIF N'EST PAS UN REFUS EXPLOITABLE
//
//  Test final du 09.08, §4 : MA-03 refuse en saisissant « Privater
//  Termin. ». Le motif était codé « optional » — et pendant ce temps le
//  refus d'une Fahrgemeinschaft, lui, l'exige déjà, avec sa raison écrite
//  noir sur blanc : « sonst wird derselbe Vorschlag morgen wieder
//  gemacht ».
//
//  Pour une Schicht l'enjeu est plus lourd qu'un doublon de proposition :
//  `relanceStufe` fait passer un refus DIRECTEMENT au niveau `ersatz`
//  (plus haut du barème, ci-dessous l. 81). L'Einsatzleitung doit donc
//  remplacer quelqu'un immédiatement — et sans motif elle ne sait pas
//  quoi chercher : un malade se remplace autrement qu'un rendez-vous
//  privé, et une voiture en panne autrement qu'un refus de nuit.
//
//  La règle vit ICI, en logique pure, parce qu'il y a TROIS portes vers
//  un refus — le tri-état du Plan, la cloche du Mitarbeiter, et la saisie
//  de l'Einsatzleitung. Une règle écrite dans un seul JSX n'est pas une
//  règle : c'est une habitude de l'un des trois écrans.
// ============================================================
/**
 * Rend null si le refus est recevable, sinon le refus du refus.
 *  { status: 'bestaetigt'|'abgelehnt'|'pendeln', grund }
 * Seul `abgelehnt` est concerné : confirmer et « noch unsicher » n'ont
 * rien à justifier.
 */
export function ablehnungGrundFehler({ status = "", grund = "" } = {}) {
  if (status !== "abgelehnt") return null;
  if (!clean(grund))
    return "Ablehnungsgrund ist Pflicht — ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen";
  return null;
}

// ============================================================
//  §3.4 LES RELANCES : simple → prioritaire → alerte EL → remplacement
// ============================================================
export const RELANCE_STUFEN = ["keine", "einfach", "prioritaer", "el_alarm", "ersatz"];
export const RELANCE_WORT = {
  keine: "keine Erinnerung nötig",
  einfach: "Erinnerung",
  prioritaer: "dringende Erinnerung",
  el_alarm: "Einsatzleiter alarmieren",
  ersatz: "Ersatz vorschlagen",
};
export const RELANCE_REGELN_STANDARD = {
  einfachAb: 96,     // h avant le départ : première relance
  prioritaerAb: 48,
  elAlarmAb: 24,
  ersatzAb: 8,       // imminente : on ne relance plus, on remplace
};
export const relanceRegelnMitStandard = (r) => ({ ...RELANCE_REGELN_STANDARD, ...vorAbfahrt(), ...(r || {}) });

// §3.4 (Konzept Optimierung 08.08) — L'ESCALADE SUIT LE TEMPS QUI RESTE,
// pas le nombre de rappels déjà envoyés. À six heures du départ, un premier
// silence est plus grave que trois silences à deux semaines. On cherche donc
// la Schicht non confirmée la PLUS PROCHE, et c'est elle qui commande.
// 16.10.2026 · BUGS-947 (apres-train) — L'INSTANT ARRIVE PAR LA PORTE.
// Cette fonction lisait `new Date()` elle-meme, et le rendu l'appelle : deux
// rendus de la MEME semaine rendaient deux bareme d'escalade, et rien ne la
// rappelait quand l'heure passait. Elle recoit maintenant son instant, comme
// `auMahnungen` et les autres regles de la maison (`jetzt = new Date()`), et
// l'ecran lui en donne UN SEUL par passe. Exportee pour etre mesurable sans
// monter l'ecran.
export const stundenBisNaechste = (z, monday, jetzt = new Date()) => {
  if (!monday) return null;
  const alle = [...(z.offen || []), ...(z.pendeln || []), ...(z.geaendert || [])];
  let min = null, vorbei = null;   // audit 11.11 (M1) : `vorbei` = la Schicht passée la plus récente — elle ne commande que s'il ne reste rien devant
  for (const e of alle) {
    const d = dayDate(monday, e.tag);
    if (!d) continue;
    const m = String(e.uhrzeit || "").match(/^\s*(\d{1,2})[:.](\d{2})/);
    const start = new Date(d);
    start.setHours(m ? +m[1] : 0, m ? +m[2] : 0, 0, 0);
    const h = (start - jetzt) / 3600000;
    // « Une durée illisible (NaN) fait dire "noch früh genug" à l'escalade »
    // (02.09.2026, agents) — la SOURCE du NaN est ici : une date de jour
    // illisible et le calcul n'aboutit pas, sans que rien ne le vérifie. Une
    // durée qu'on n'a pas su calculer ne commande pas le barème : on l'écarte
    // du minimum (le garde-fou de `relanceStufe` la lit désormais comme
    // « durée inconnue », pas comme « encore le temps »).
    if (!Number.isFinite(h)) continue;
    if (h < 0) { if (vorbei == null || h > vorbei) vorbei = h; } else if (min == null || h < min) min = h;   // M1 : un lundi fini ne masque plus le départ de jeudi
  }
  if (min == null) min = vorbei; return min == null ? null : Math.round(min * 10) / 10;
};

/**
 * §3.4 — l'escalade. Elle ne dépend PAS du nombre de rappels déjà
 * envoyés mais du temps qui reste : à 6 h du départ, un premier silence
 * est plus grave que trois silences à deux semaines.
 *  { stundenBisStart, bestaetigt, abgelehnt?, ersatzKandidaten? }
 */
export function relanceStufe({ stundenBisStart = null, bestaetigt = false,
  abgelehnt = false, ersatzKandidaten = [] } = {}, regeln = null) {
  const R = relanceRegelnMitStandard(regeln);
  if (bestaetigt) return { stufe: "keine", wort: RELANCE_WORT.keine, text: "bestätigt", aktion: null };
  const h = stundenBisStart;
  // un refus explicite ne se relance pas : il se remplace
  if (abgelehnt) return { stufe: "ersatz", wort: RELANCE_WORT.ersatz,
    text: "abgelehnt — Ersatz nötig",
    aktion: ersatzKandidaten.length ? `verfügbar: ${ersatzKandidaten.slice(0, 3).join(", ")}` : null };
  // « Une durée illisible (NaN) fait dire "noch früh genug" à l'escalade, et
  // la puce de relance disparaît » (02.09.2026, agents). NaN échouait aux
  // quatre comparaisons `h <=` comme au `h < 0`, et retombait sur le dernier
  // `return` du barème — le plus rassurant : l'écran masquait alors la puce
  // (UnbestaetigtBoard.jsx : `if (rel.stufe === "keine" && …) return null;`)
  // pour un salarié qui n'avait rien confirmé. C'est le n°191 sous une autre
  // forme : pas un bouton qui ne fait rien, une alerte qui ne s'allume pas.
  // Une durée qu'on n'a pas su calculer n'est pas une durée longue : c'est une
  // durée INCONNUE, et le cas « durée inconnue » est déjà écrit juste ici.
  if (h == null || !Number.isFinite(h)) return { stufe: "einfach", wort: RELANCE_WORT.einfach,
    text: "noch nicht bestätigt", aktion: null };
  if (h < 0) return { stufe: "keine", wort: RELANCE_WORT.keine,
    text: "Schicht liegt in der Vergangenheit — nur der Einsatzleiter kann noch nachtragen",
    aktion: null };
  if (h <= R.ersatzAb) return { stufe: "ersatz", wort: RELANCE_WORT.ersatz,
    text: `noch ${Math.round(h)} h bis zum Start — ohne Bestätigung`,
    aktion: ersatzKandidaten.length ? `verfügbar: ${ersatzKandidaten.slice(0, 3).join(", ")}`
      : "kein Ersatz bekannt — Einsatzleiter entscheiden lassen" };
  if (h <= R.elAlarmAb) return { stufe: "el_alarm", wort: RELANCE_WORT.el_alarm,
    text: `noch ${Math.round(h)} h — Einsatzleiter muss es wissen, sonst fehlt die Person im Team`, aktion: null };
  if (h <= R.prioritaerAb) return { stufe: "prioritaer", wort: RELANCE_WORT.prioritaer,
    text: `noch ${Math.round(h)} h bis zum Start`, aktion: null };
  if (h <= R.einfachAb) return { stufe: "einfach", wort: RELANCE_WORT.einfach,
    text: "bitte kurz bestätigen", aktion: null };
  return { stufe: "keine", wort: RELANCE_WORT.keine, text: "noch früh genug", aktion: null };
}

/** L'ordre de gravité, pour trier un tableau de relances. */
export const relanceRang = (stufe) => RELANCE_STUFEN.indexOf(stufe);

// ============================================================
//  §3.4 CONFIRMATION GROUPÉE : elle ne couvre QUE ce qui existait
// ============================================================
/**
 * « Ne couvre que les Schichten présentes au moment de la confirmation. »
 * Une Schicht ajoutée après coup n'est pas confirmée par un clic
 * antérieur — sinon « toute la semaine » signerait un blanc-seing pour
 * ce que la Disposition ajoutera demain.
 *  bestaetigung : { am: iso, schluessel?: [sKey] }
 *  schichten    : [{ sKey, angelegtAm?: iso }]
 */
export function bestaetigungDeckt(bestaetigung, schichten = []) {
  const b = bestaetigung || {};
  const bekannt = b.schluessel ? new Set(b.schluessel) : null;
  const am = String(b.am || "");
  const gedeckt = [], offen = [];
  for (const s of schichten || []) {
    if (!s) continue;
    // la liste explicite prime ; sinon la date de création fait foi
    const drin = bekannt ? bekannt.has(s.sKey)
      : !!(am && s.angelegtAm && String(s.angelegtAm) <= am);
    (drin ? gedeckt : offen).push(s.sKey);
  }
  return { gedeckt, offen, vollstaendig: offen.length === 0 };
}

// ============================================================
//  §3.4 APRÈS LA SCHICHT : plus le Mitarbeiter, mais l'Einsatzleiter
// ============================================================
// n°70 (11.08) — « tausch » rejoint les sources. Ce n'est pas une commodité :
// quand l'Einsatzleitung inscrit un Schichttausch au plan, le nouveau porteur
// a DÉJÀ dit oui — sa Zusage est horodatée dans l'Antrag. Sans source pour ce
// cas, cette confirmation-là devait ou bien se déguiser en « manuell » (et le
// Verlauf perdait d'où elle vient), ou bien ne pas exister — et c'est ce
// dernier qui se produisait : l'heure ne comptait chez personne.
export const BESTAETIGUNG_QUELLEN = ["app", "whatsapp", "telefon", "manuell", "tausch"];
export const QUELLE_WORT = { app: "App", whatsapp: "WhatsApp", telefon: "Telefon",
  manuell: "manuell erfasst", tausch: "Zusage beim Schichttausch" };

/**
 * §3.4 — « MA ne confirme plus lui-même ; EL rétroactivement avec motif ;
 * source enregistrée. » Rend null si c'est recevable, sinon le refus.
 */
export function rueckwirkendFehler({ istEinsatzleiter = false, grund = "", quelle = "" } = {}) {
  if (!istEinsatzleiter)
    return "nach Schichtende kann nur der Einsatzleiter nachtragen";
  if (!clean(grund)) return "Grund ist Pflicht — eine nachträgliche Bestätigung ohne Grund ist nicht nachvollziehbar";
  if (!BESTAETIGUNG_QUELLEN.includes(quelle))
    return "Quelle fehlt (App, WhatsApp, Telefon oder manuell)";
  return null;
}
