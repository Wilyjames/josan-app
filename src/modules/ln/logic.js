// ============================================================
//  Leistungsnachweis — logique pure côté Sakra (PLAN-V2 §2.4, P4 ;
//  cahier §12/§13/§14). Fonctions testables sans React.
//
//  Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md) :
//    « dans le konto mitarbeiter il ya un nouveau bereich leistungsnachweis.
//      a chaque schicht le Leistungsnachweis sera demander au Sakra dans son
//      profil.. et lorsquil est envoyer le LN bearbeiter le prüfen et peut
//      rejetter en ecrivant une note specifiant pourquoi il rejette et la le
//      meme mitarbeter sera sommé de corriger et re-envoyer le LN. »
//    « c est lorsqu il accepte le LN associer a un schicht precis que le Ln se
//      coche sur le dit chantier. »
//
//  RÉTROCOMPATIBILITÉ (state:ln v1, INCHANGÉ) : la source reste la même map
//    keyée `${tag}|${bi}|${d}` avec le rec v1 :
//      { st:''|'hochgeladen'|'digital'|'whatsapp'|'geprueft'|'abgelehnt'|'excel',
//        wer, ts, fileId?, fname?, motiv?, pruefer?, pruefTs? }
//    Le cycle v2 (angefordert/eingereicht/abgelehnt/akzeptiert) est un simple
//    MAPPING de lecture au-dessus de ce rec + du haken plan (schicht.ln='X').
//    Aucun champ v1 n'est renommé : le LNView v1 et la vue MA v1 continuent de
//    lire/écrire state:ln exactement comme avant.
// ============================================================
import { buildAbsences, isAbsent } from "../../lib/woche.js"; import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js";   // MA-TELEFON 25.12 : la semaine dépliée une fois (weekEinsaetzeCache.js) ; à l'ouverture l'app du Mitarbeiter la dépliait quinze fois
import { isSakraFn } from "../../lib/lohn.js";
import { dayDate, isoDay, montagVonWeekTag } from "../../lib/dates.js";
import { isX, clean, gleicherName, splitUhrzeit } from "../../lib/format.js";
import { istStorniert } from "../../lib/istStorniert.js"; import { lnDigitalHinweisAn } from "../../lib/dokument/lnL1Schalter.js"; import { meineZelleImTeam, lnZustaendigPerson } from "../../lib/sakraMaIdRein.js"; import { lnRecZaehltNicht } from "./digitalOhneDokument.js";   /* M3 08.12 : « digital » sans document (ln:digital_ohne_dokument_zaehlt_nicht_1208) */   /* P75 · QCM D6 */   // 13.11 · A3-lib-09 : « storniert » se lit plié, comme la paie

/** Clé stable d'un LN dans state:ln (identique au legacy lnKey). */
export const lnKey = (tag, bi, d) => `${tag}|${bi}|${d}`;

// ------------------------------------------------------------
//  16.10.2026 · BUGS-947 S161-1 / S161-4 / S159-1 — LE MOIS D'UNE CLÉ LN,
//  CALCULÉ UNE SEULE FOIS ET JUSTE.
//
//  Trois portes du LN lisaient le mois à la main, avec la même regex :
//    /^(\d{2})\.(\d{2})-\d{2}\.\d{2}\.(\d{2})/
//  puis `20${jahr} + "-" + ${monatDesMontags}`. Deux fautes dedans.
//
//  ① L'ANNÉE EST CELLE DU DIMANCHE. Un weekTag s'écrit « jour.mois du LUNDI –
//  jour.mois.ANNÉE du DIMANCHE ». Sur « 29.12-04.01.27 », cette lecture
//  rendait « 2027-12 » : le verrou interrogeait un mois qui n'existe pas
//  encore, répondait « ouvert », et un refus de LN passait dans un décembre
//  2026 déjà clôturé. Une semaine par an — celle qui porte le Nouvel An.
//
//  ② LE MOIS EST CELUI DU JOUR, PAS DU LUNDI. La clé porte l'INDEX du jour
//  (`${tag}|${bi}|${d}`) : dans une semaine à cheval sur deux mois, le
//  contrôle se posait toujours sur le mois du lundi, quel que soit le jour
//  déposé ou jugé.
//
//  `montagVonWeekTag` (lib/dates.js, n°191) porte déjà la règle de l'année —
//  « si le mois du lundi est APRÈS celui du dimanche, le lundi appartient à
//  l'année précédente ». On l'emploie, au lieu d'une troisième copie.
//
//  Un mois illisible rend `null` : le doute ne refuse jamais (c'est la règle
//  déjà écrite à `lnMonatVerriegelt` et à `einreichen`).
// ------------------------------------------------------------
/** « AAAA-MM » du JOUR que désigne une clé LN `${tag}|${bi}|${d}`.
 *  Pour une clé de box (`…|box`), le mois du lundi — la box porte sa période,
 *  et ses portes reçoivent le mois exact par leur paramètre `monat`. */
export function lnMonatAusKey(key) {
  const teile = String(key || "").split("|");
  if (teile.length < 3) return null;
  const d = teile.pop(); teile.pop();           // index du jour, puis bi
  const montag = montagVonWeekTag(teile.join("|"));
  if (!montag) return null;
  const i = Number(d);
  const tagDatum = Number.isFinite(i) ? dayDate(montag, i) : montag;
  const iso = tagDatum ? isoDay(tagDatum) : "";
  return iso ? iso.slice(0, 7) : null;
}

/** Tous les mois « AAAA-MM » touchés par une période de jours ISO, bornes
 *  comprises. Une période illisible rend `[]` — aucun verdict. */
export function monateImZeitraum(von, bis) {
  const a = String(von || "").slice(0, 10), b = String(bis || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a) || !/^\d{4}-\d{2}-\d{2}$/.test(b)) return [];
  const [von0, bis0] = a <= b ? [a, b] : [b, a];
  const out = [];
  let j = Number(von0.slice(0, 4)), m = Number(von0.slice(5, 7));
  const jEnde = Number(bis0.slice(0, 4)), mEnde = Number(bis0.slice(5, 7));
  // Borne de sûreté : 1200 mois (100 ans) — une période absurde ne boucle pas.
  for (let n = 0; n < 1200 && (j < jEnde || (j === jEnde && m <= mEnde)); n++) {
    out.push(`${j}-${String(m).padStart(2, "0")}`);
    m += 1;
    if (m > 12) { m = 1; j += 1; }
  }
  return out;
}

// ============================================================
//  n°110 — LE GROS WARNUNG : LN inexistant, tant que pas bearbeitet.
//  Règle n°55 : seul STORNIERT est dispensé de LN — les Ausfallschichten
//  warnen aussi. « Bearbeitet » = le haken LN du plan (D.ln = X).
// ============================================================
/** Le BÜP porte le LN comme le Sakra (codes 325 BÜP / 350 HBÜP). */
export const traegtLn = (funktion) => {
  const code = String(funktion || "").trim().split(/\s+/)[0];
  return isSakraFn(funktion) || code === "325" || code === "350";
};

/** Les Schichten PASSÉES de CE Mitarbeiter (Sakra/BÜP) sans LN — sa bannière. */
export function lnFehltFuerMa({ weeks = [], name, heute = new Date(), antraege = null } = {}) {
  const heuteIso = isoDay(heute);
  const out = [];
  const abs = Array.isArray(antraege) ? buildAbsences(antraege) : null;   // AUD-D08-418 (04.11.2026) : un jour d'absence approuvée ne « manque » pas
  for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
    if (!gleicherName(e.name, name) || !traegtLn(e.funktion)) continue;   // n°320
    if (abs && isAbsent(abs, e.name, dayDate(w.monday, e.tag))) continue;
    if (istStorniert(e.status)) continue;   // n°55
    if (e.ln) continue;                              // haken = bearbeitet
    const d = dayDate(w.monday, e.tag); const iso = d ? isoDay(d) : null;
    if (!iso || iso >= heuteIso) continue;           // seul le passé warnt
    out.push({ weekTag: w.tag, tag: e.tag, datum: iso, baustelle: e.baustelle, funktion: e.funktion });
  }
  return out.sort((a, b) => a.datum.localeCompare(b.datum));
}

/** Toutes les Schichten passées sans LN — la bannière du LN-Managers. */
export function lnFehltGesamt({ weeks = [], heute = new Date() } = {}) {
  const heuteIso = isoDay(heute);
  const je = new Map(); // weekTag|bi|d -> {baustelle, datum, sakras[]}
  for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
    if (istStorniert(e.status) || e.ln) continue;
    const d = dayDate(w.monday, e.tag); const iso = d ? isoDay(d) : null;
    if (!iso || iso >= heuteIso) continue;
    const k = `${w.tag}|${e.block}|${e.tag}`;
    if (!je.has(k)) je.set(k, { key: k, weekTag: w.tag, datum: iso, baustelle: e.baustelle, verantwortlich: [] });
    if (traegtLn(e.funktion)) je.get(k).verantwortlich.push(e.name);
  }
  return [...je.values()].sort((a, b) => a.datum.localeCompare(b.datum));
}

// ============================================================
//  07.11.2026 · LOT « ln-nur-bestaetigt » — DÉCISION DE PROPRIETAIRE (via B.design
//  8hnv / 1bq3 / eii0, B w1zj) : un Leistungsnachweis n'est demandé QUE pour
//  une Schicht GEARBEITET ET BESTÄTIGT. Remplace, pour le LN seulement :
//    · Wortlaut 55 (04.08) « seul Storniert sort du circuit LN » — l'Ausfall
//      (bezahlt, unbezahlt, offen) en sort aussi : elle n'a pas été
//      travaillée (règle de Proprietaire ; À CONFIRMER par lui, RENDU) ;
//    · la CORRECTION 08.08 « unbestaetigt reste dedans » — une Schicht non
//      confirmée n'est plus demandée : elle se liste « nicht möglich » avec
//      sa raison, et revient d'elle-même dès qu'elle est confirmée.
//  Fenêtre de temps : un jour passé, ou le jour même APRÈS la fin de la
//  Schicht (Schichtende ; une Nachtschicht finit le lendemain). Rien d'autre
//  ne change : statusWirkung (paie) reste intact, le Verlauf aussi.
//
//  `lnGrund(e, { datum, jetzt })` rend null (LN dû) ou la RAISON du refus —
//  une seule règle, lue par lnRelevant, sakraSchichten, maSchichten,
//  istLnPflichtig et la liste « nicht möglich ».
// ============================================================
export const LN_GRUND = Object.freeze({
  storniert: "Storniert",
  ausfall: "Ausfallschicht — nicht gearbeitet",
  zaehlt_nicht: "Schicht zählt nicht",
  nicht_bestaetigt: "Schicht nicht bestätigt",
  zukunft: "Schicht liegt in der Zukunft",
  vor_schichtende: "Schicht noch nicht beendet",
});

/** L'instant de fin d'une Schicht (le jour `datum`, à son heure de fin ; une
 *  fin avant le début = le lendemain). Sans horaire lisible : la fin du jour. */
export function lnSchichtEnde(e, datum) {
  if (!datum) return null;
  const d = new Date(datum.getFullYear(), datum.getMonth(), datum.getDate());
  const [von, bis] = splitUhrzeit((e && e.uhrzeit) || "");
  if (!bis) { d.setDate(d.getDate() + 1); return d; }
  const [bh, bm] = bis.split(":").map(Number);
  const ende = new Date(d); ende.setHours(bh, bm, 0, 0);
  if (von) {
    const [vh, vm] = von.split(":").map(Number);
    if (bh * 60 + bm <= vh * 60 + vm) ende.setDate(ende.getDate() + 1);   // Nachtschicht
  }
  return ende;
}

// ============================================================
//  07.11.2026 · m-L1, OPTION (i) — DEUX LISTES, VOLONTAIREMENT DIFFÉRENTES.
//
//  `lnGrund` est la règle du SAKRA (ce qu'on DEMANDE au Mitarbeiter) :
//  pas de LN pour une Ausfallschicht (payée ou non : elle n'est pas
//  « gearbeitet » — décision (1) de C.rel-dt, u468), ni pour une Schicht
//  future / pas encore finie, ni pour une Schicht non confirmée.
//
//  Le LN-MANAGER et la FACTURATION (management.js : `nachweisPflichtig` de
//  lnManagementListe, `zaehlendTage` de lnBaustellenboxen) suivent une AUTRE
//  règle, celle du Wortlaut 55 (04.08.2026) et 42 : « dans les
//  ausfallschicht l entreprise recoit les sous » — l'Ausfall (bezahlt ET
//  unbezahlt) reste dans le circuit LN/RE ; SEUL Storniert en sort. Ils
//  n'appliquent ni la fenêtre de temps ni « nicht bestätigt ».
//
//  NE PAS ALIGNER l'une sur l'autre sans décision du propriétaire : aligner
//  management.js sur lnGrund sortirait des Ausfallschichten de la facture
//  (argent reçu, plus facturé) ; aligner lnGrund sur management.js
//  redemanderait un LN au Mitarbeiter pour une Schicht non travaillée.
//  Le banc ml1-zwei-listen.test.js tient les deux côtés.
// ============================================================
export function lnGrund(e, { datum = null, jetzt = null } = {}) {
  if (!e) return "zaehlt_nicht";
  const st = clean(e.status);
  if (/^Storniert/i.test(st)) return "storniert";
  if (/^Ausfallschicht/i.test(st)) return "ausfall";
  // La raison la plus parlante d'abord : le temps (pas encore faite), puis la confirmation.
  if (datum && jetzt) {
    const tag = isoDay(datum), heute = isoDay(jetzt);
    if (tag > heute) return "zukunft";
    const ende = lnSchichtEnde(e, datum);
    if (ende && jetzt < ende) return "vor_schichtende";
  }
  if (e.unbestaetigt) return "nicht_bestaetigt";
  if (!(e.wirk && e.wirk.zaehlt)) return "zaehlt_nicht";
  return null;
}

/** LN dû pour CET Einsatz (avec la fenêtre de temps quand `datum` et `jetzt`
 *  sont donnés — tous les appelants de ce module les donnent). */
export const lnRelevant = (e, ctx = {}) => !!e && lnGrund(e, ctx) === null;

// ------------------------------------------------------------
//  Cycle v2 & mapping depuis le rec v1
// ------------------------------------------------------------
export const LN_STATUS = ["angefordert", "eingereicht", "abgelehnt", "akzeptiert", "abgeleitet", "unterschrieben"];

// 516 : deux états neufs, lus dans la Dokumentenablage et non dans state:ln :
// le Leistungsnachweis DÉRIVÉ du plan (507), à signer, et le même une fois
// SIGNÉ dans l'app. Un rec de state:ln (fichier déposé, refusé, accepté)
// garde la main ; ces deux états ne s'écrivent que là où state:ln se tait.
export const LN_STATUS_META = {
  angefordert: { label: "Angefordert", farbe: "orange", ic: "📄" },
  eingereicht: { label: "Eingereicht", farbe: "blau", ic: "⏳" },
  abgelehnt:   { label: "Abgelehnt",   farbe: "rot",   ic: "✕" },
  akzeptiert:  { label: "Akzeptiert",  farbe: "gruen", ic: "✓" },
  abgeleitet:  { label: "Zur Unterschrift", farbe: "blau", ic: "✍" },
  unterschrieben: { label: "Unterschrieben", farbe: "gruen", ic: "✓" },
};
/** Un Leistungsnachweis EXISTE pour la Schicht (516) : accepté comme fichier,
 *  ou dérivé du plan et rangé (signé ou à signer). « Ohne LN » ne compte
 *  plus une Schicht dont le document est né. */
export const lnVorhanden = (status) => status === "akzeptiert" || status === "abgeleitet" || status === "unterschrieben";
export const lnFarbe = (status) => (LN_STATUS_META[status] || LN_STATUS_META.angefordert).farbe;

// ------------------------------------------------------------
//  3 SOURCES d'un LN (Wortlaut : « Le LN es pris soit des SAkra, des
//  mitarbeiter, soit le LN manager peut lui meme l upload et le zuordnen a un
//  chantier selon le einsatzzeitraum ») :
//    (a) 'sakra'       — fourni par le Sakra du Schicht (cas historique v1),
//    (b) 'mitarbeiter' — fourni par un Mitarbeiter (non-Sakra) sur son Schicht,
//    (c) 'ln_manager'  — uploadé DIRECTEMENT par le LN-Manager, puis zugeordnet
//                        par Einsatzzeitraum.
//  Rétrocompatibilité : un rec v1 sans champ `quelle` = fourni par le Sakra.
// ------------------------------------------------------------
export const LN_QUELLE = ["sakra", "mitarbeiter", "ln_manager"]; /* P75 · QCM D6 (AN ln:digital_hinweis) : der Satz zu « Digital » — eine Stelle für Tafel und Postfach */ export const DIGITAL_HINWEIS = "Digital: Leistungsnachweis aus dem Plan, Unterschrift in der App. Kein Upload und keine Eingabe durch den Mitarbeiter."; export const DIGITAL_ZUSATZ = "Unterschrift in der App, kein Upload des Mitarbeiters";
export const LN_QUELLE_META = {
  sakra:       { label: "Sakra",         kurz: "SA",  ic: "🦺" },
  mitarbeiter: { label: "Mitarbeiter",   kurz: "MA",  ic: "👷" },
  ln_manager:  { label: "LN-Management", kurz: "LNM", ic: "🗂" }, plan: { label: "Digital", kurz: "DIG", ic: "✍", hinweis: DIGITAL_HINWEIS, zusatz: DIGITAL_ZUSATZ },   // P75 · QCM D6 : in der App unterschrieben bleibt « Digital » — nicht « Sakra » ; lu par quelleMeta sous AN seulement
};
/** Source d'un LN (défaut rétrocompatible : 'sakra' pour les recs v1). */
export const quelleVon = (rec) => (rec && rec.quelle) || "sakra";
export const quelleMeta = (q) => (q === "plan" && !lnDigitalHinweisAn() ? null : LN_QUELLE_META[q]) || LN_QUELLE_META.sakra;   // P75 · QCM D6 : AUS ln:digital_hinweis = « plan » s'affiche comme hier (Sakra)

/** Statut v2 dérivé du rec v1 (+ haken plan). Aucune écriture : lecture seule.
 *    absent / st vide  → 'akzeptiert' si le Schicht porte déjà le haken (LN
 *                        liegt vor par Excel/WhatsApp v1), sinon 'angefordert'.
 *    'hochgeladen'/'digital'          → 'eingereicht' (attend la Prüfung)
 *    'geprueft'/'whatsapp'/'excel'    → 'akzeptiert'
 *    'abgelehnt'                      → 'abgelehnt'  (à corriger & renvoyer). */
export function mapStatus(rec, planX = false) {
  if (!rec || rec.st == null || rec.st === "" || lnRecZaehltNicht(rec)) return planX ? "akzeptiert" : "angefordert";   // M3 08.12 : « digital » sans document = pas de rec
  switch (rec.st) {
    case "hochgeladen":
    case "digital": return "eingereicht";
    case "geprueft":
    case "whatsapp":
    case "excel": return "akzeptiert";
    case "abgelehnt": return "abgelehnt";
    default: return "eingereicht";
  }
}

/** 24.09.2026 — LES ÉTATS D'UN REC QUI SONT UNE ACCEPTATION, et eux seuls.
 *  Une carte peut paraître « akzeptiert » sans que son rec le soit : par la
 *  croix du plan (`planX`, ci-dessus) ou par la Zuordnung confirmée de sa
 *  box. Mesuré sur le staging : la carte « B01 · 05.10 » affichait
 *  « ✓ AKZEPTIERT » et offrait « ↩ Entscheidung zurücknehmen », mais son rec
 *  était `hochgeladen` (l'acceptation avait déjà été reprise, la box restait
 *  confirmée à la main) — et la porte refusait « Dieser LN ist nicht
 *  akzeptiert » à chaque clic. Seuls ces trois états se reprennent par
 *  `akzeptanzZuruecknehmen` ; managementRepository.js lit cette même liste. */
export const LN_AKZEPTIERT_ST = ["geprueft", "whatsapp", "excel"];
export const lnRecAkzeptiert = (rec) => !!rec && LN_AKZEPTIERT_ST.includes(rec.st);

// ------------------------------------------------------------
//  Éligibilité & Schichten du Sakra
// ------------------------------------------------------------
/** true si ce Mitarbeiter tient une fonction Sakra sur au moins une Schicht :
 *  seul ce cas ouvre le Bereich Leistungsnachweis dans son Konto. */
// n°94 : « est-il Sakra ? » sert ici à ouvrir le Bereich LN du Mitarbeiter.
// Un BÜP porte le même Nachweis (`traegtLn`) — lui fermer l'écran revenait à
// lui réclamer un justificatif qu'il ne pouvait pas déposer.
export function istSakra(data, name) {
  if (!data || !name) return false;
  return (data.weeks || []).some((week) =>
    weekEinsaetze(week).some((e) => gleicherName(e.name, name) && traegtLn(e.funktion)));
}

/** Wortlaut 24.07 : « c'est le Sakra qui est responsable ; s'il n'y a pas de
 *  Sakra dans une équipe c'est TOUTE L'ÉQUIPE ; et il peut y avoir 2 Sakras,
 *  alors les 2 sont responsables. »
 *  Ces deux fonctions sont la SEULE définition de la responsabilité LN côté
 *  client — miroir exact de ln_zustaendig() en base (migration P9l). */
// n°94 : le BÜP répond du LN au même titre. « 2 Sakras → les 2 sont
// responsables » (Wortlaut 24.07) vaut donc aussi pour Sakra + BÜP.
export function sakrasDesTeams(team) {
  return (team || []).filter((e) => traegtLn(e.funktion));
}

export function istLnZustaendig(team, name) {
  if (!team || !name) return false;
  const sakras = sakrasDesTeams(team);
  // Un ou PLUSIEURS Sakras → eux seuls, tous.
  // n°320 : `e.name` vient de la cellule du plan (déjà `clean`), `name` des
  // Stammdaten (brut). Une espace surnuméraire et le Sakra n'était plus
  // reconnu comme responsable de SON PROPRE Leistungsnachweis.
  if (sakras.length) return sakras.some((e) => gleicherName(e.name, name));
  // Aucun Sakra → toute l'équipe planifiée répond du LN.
  return team.some((e) => gleicherName(e.name, name));
}

/** Le Bereich « Leistungsnachweise » du MA doit s'ouvrir dès qu'il répond
 *  d'AU MOINS UN LN — pas seulement s'il est Sakra quelque part : une équipe
 *  SANS Sakra n'aurait sinon personne pour déposer son LN (défaut 24.07). */
export function istLnPflichtig(data, name, { jetzt = new Date() } = {}) {
  if (!data || !name) return false;
  return (data.weeks || []).some((week) => {
    const byBt = new Map();
    for (const e of weekEinsaetze(week)) {
      const k = `${e.block}:${e.tag}`;
      if (!byBt.has(k)) byBt.set(k, []);
      byBt.get(k).push(e);
    }
    for (const [, team] of byBt) {
      if (!istLnZustaendig(team, name)) continue;
      const mein = team.find((e) => gleicherName(e.name, name));
      if (mein && lnRelevant(mein, { datum: dayDate(week.monday, mein.tag), jetzt })) return true;
    }
    return false;
  });
}

/** Toutes les Schichten où CE Mitarbeiter est le Sakra désigné (le LN lui est
 *  demandé). 07.11 « ln-nur-bestaetigt » : seulement gearbeitet ET bestätigt,
 *  et dans la fenêtre de temps (lnGrund). `mitGrund: true` garde AUSSI les
 *  refusées, chacune avec son `grund` (sauf Storniert) — pour la liste
 *  « nicht möglich » et pour une pièce déjà déposée. Trié par date. */
export function sakraSchichten(data, name, { jetzt = new Date(), mitGrund = false, maId = "" } = {}) {   // n°148 : maId — non vide seulement clé « an » (l'appelant, ln/hooks.js, en décide)
  const out = [];
  (data && data.weeks || []).forEach((week, wi) => {
    const eins = weekEinsaetze(week);
    const byBt = new Map();
    for (const e of eins) {
      const k = `${e.block}:${e.tag}`;
      if (!byBt.has(k)) byBt.set(k, []);
      byBt.get(k).push(e);
    }
    for (const [k, team] of byBt) {
      // Wortlaut 24.07 : les Sakras (TOUS) sinon TOUTE l'équipe — avant, seul
      // le PREMIER Sakra était retenu et une équipe sans Sakra était ignorée
      // (le LN n'apparaissait alors chez personne).
      if (!(clean(maId) ? lnZustaendigPerson(team, name, maId, sakrasDesTeams) : istLnZustaendig(team, name))) continue;   // n°148 : AUS = au nom
      const sak = clean(maId) ? meineZelleImTeam(team, name, maId) : team.find((e) => gleicherName(e.name, name));   // n°320 ; n°148 : maId sous la clé
      if (!sak) continue;
      const grund = lnGrund(sak, { datum: dayDate(week.monday, sak.tag), jetzt });
      if (grund && (!mitGrund || grund === "storniert")) continue;
      const [bi, d] = k.split(":").map(Number);
      const dayCell = (week.blocks && week.blocks[bi] && week.blocks[bi].days[d]) || {};
      out.push({
        tag: week.tag, wi, bi, d,
        key: lnKey(week.tag, bi, d),
        baustelle: sak.baustelle || "",
        dd: dayDate(week.monday, d),
        uhrzeit: sak.uhrzeit || "",
        kunde: sak.kunde || "",
        funktion: sak.funktion || "",
        status: sak.status || "",
        zaehlt: !!(sak.wirk && sak.wirk.zaehlt),
        planX: isX(dayCell.ln || ""),
        grund,
      });
    }
  });
  out.sort((a, b) => ((a.dd && a.dd.getTime()) || 0) - ((b.dd && b.dd.getTime()) || 0));
  return out;
}

/** Source (b) — Schichten où CE Mitarbeiter participe SANS être le Sakra désigné
 *  de la Schicht : un MA non-Sakra peut lui aussi fournir le LN de son Schicht
 *  (les Schichten dont il EST le Sakra sont déjà couvertes par sakraSchichten).
 *  Mêmes règles LN (Wortlaut 55 : seul Storniert exclu), triées par date. */
export function maSchichten(data, name, { jetzt = new Date() } = {}) {
  if (!data || !name) return [];
  const out = [];
  (data.weeks || []).forEach((week, wi) => {
    const eins = weekEinsaetze(week);
    const byBt = new Map();
    for (const e of eins) {
      const k = `${e.block}:${e.tag}`;
      if (!byBt.has(k)) byBt.set(k, []);
      byBt.get(k).push(e);
    }
    for (const [k, team] of byBt) {
      const mine = team.find((e) => gleicherName(e.name, name));   // n°320
      if (!mine) continue;
      const sakras = sakrasDesTeams(team);
      // Exclusion alignée sur la responsabilité (Wortlaut 24.07) : sans ça, le
      // 2ᵉ Sakra et les équipes SANS Sakra apparaîtraient DEUX fois (déjà
      // listés par sakraSchichten, qui couvre désormais tous les responsables).
      if (istLnZustaendig(team, name)) continue;
      if (!lnRelevant(mine, { datum: dayDate(week.monday, mine.tag), jetzt })) continue;
      const [bi, d] = k.split(":").map(Number);
      const dayCell = (week.blocks && week.blocks[bi] && week.blocks[bi].days[d]) || {};
      out.push({
        tag: week.tag, wi, bi, d,
        key: lnKey(week.tag, bi, d),
        baustelle: mine.baustelle || "",
        dd: dayDate(week.monday, d),
        uhrzeit: mine.uhrzeit || "",
        kunde: mine.kunde || "",
        funktion: mine.funktion || "",
        status: mine.status || "",
        zaehlt: !!(mine.wirk && mine.wirk.zaehlt),
        planX: isX(dayCell.ln || ""),
        // TOUS les Sakras (il peut y en avoir 2) — « — » si l'équipe n'en a pas.
        sakra: sakras.map((e) => e.name).join(", "),
      });
    }
  });
  out.sort((a, b) => ((a.dd && a.dd.getTime()) || 0) - ((b.dd && b.dd.getTime()) || 0));
  return out;
}

// ------------------------------------------------------------
//  Vue : Schichten + statut LN, triées « à faire d'abord »
// ------------------------------------------------------------
// Ordre : ce que le Sakra doit traiter en premier (abgelehnt = urgence de
// correction, puis angefordert), puis en attente, puis clos.
const SORT_RANG = { abgelehnt: 0, angefordert: 1, eingereicht: 2, akzeptiert: 3 };

// ============================================================
//  n°207 — UN NACHWEIS COUVRE SA PÉRIODE, PAS SEULEMENT SON JOUR.
//
//  Le dépôt écrit déjà la période, et le code le dit lui-même :
//    « le sakra upload un LN met le zeitraum » — la période couverte par CE
//      Nachweis ; à l'acceptation, le haken couvre tout.
//  La promesse n'était tenue NULLE PART : ni `lnEintraege` (l'écran du
//  Sakra), ni le constructeur de journées du LN-Management, ni
//  `akzeptieren` ne lisaient ce champ. Mesuré en production le 17.08 :
//  `P-TEST22-JAHRESWECHSEL`, Nachweis déposé pour 30.12.26 → 01.01.27, et
//  le vendredi 01.01 de la MÊME Baustellenbox réclamait toujours le sien.
//
//  LA COUVERTURE EST DÉRIVÉE, PAS RECOPIÉE. On ne duplique aucun
//  enregistrement : une seule règle, lue par les deux écrans. Un LN déjà
//  stocké devient donc couvrant sans migration — et retirer le Nachweis
//  rend aussitôt leur dû aux journées qu'il couvrait.
//
//  PORTÉE — la BAUSTELLENBOX (`semaine|bloc`), jamais au-delà. Ce n'est pas
//  mon choix : la maison l'écrit déjà côté Disposition, « Ein LN je
//  Baustellenbox über den ganzen Zeitraum ». Deux chantiers distincts le
//  même jour restent deux Nachweise.
// ============================================================
/** Les statuts qui VALENT couverture. Un refus ne couvre rien — sinon un
 *  Nachweis rejeté éteindrait les journées voisines, ce qui est l'inverse
 *  du but. Une entrée vide non plus. */
const DECKT = ["hochgeladen", "digital", "geprueft", "whatsapp", "excel"];

/** Le Nachweis d'une AUTRE journée de la même Baustellenbox dont la période
 *  englobe ce jour — ou null. `key` est la journée examinée : son propre
 *  enregistrement ne se couvre jamais lui-même. */
export function deckenderLn(lnState, { tag, bi, dd, key } = {}) {
  if (!lnState || !tag || bi == null || !dd) return null;
  const jour = isoDay(dd);
  if (!jour) return null;
  const prefix = `${tag}|${bi}|`;
  for (const k of Object.keys(lnState)) {
    if (k === key || !k.startsWith(prefix)) continue;
    // `<tag>|<bi>|box` est le Zeitraum de la Disposition : il a sa propre
    // mécanique (`boxRec.tage`), on ne la double pas ici.
    if (!/^\d+$/.test(k.slice(prefix.length))) continue;
    const r = lnState[k];
    if (!r || !DECKT.includes(r.st) || lnRecZaehltNicht(r)) continue;   // M3 08.12 : « digital » sans document ne couvre rien
    const z = r.zeitraum;
    if (!z || !z.von || !z.bis) continue;
    if (String(z.von) <= jour && jour <= String(z.bis)) return { key: k, rec: r };
  }
  return null;
}

/**
 *  R3.3 — DER ZEITRAUM, DEN DER SAKRA HOCHLÄDT. Vorher war der Vorschlag
 *  immer der Tag der Schicht : ein « Korrigieren & neu hochladen » auf einem
 *  abgelehnten Mo–Fr-Nachweis schrumpfte ihn still auf Mo–Mo, Di–Fr fielen
 *  zurück auf « angefordert ». Jetzt : die Eingabe, sonst der Zeitraum des
 *  vorhandenen Nachweises, sonst der Tag ; « von » nach « bis » wird gedreht.
 */
export function sakraZeitraum(eintrag, eingabe = {}) {
  const v = eingabe || {};
  const z = eintrag && eintrag.rec && eintrag.rec.zeitraum;
  const std = eintrag && eintrag.dd ? isoDay(eintrag.dd) : null;
  let von = v.von || (z && z.von) || std;
  let bis = v.bis || (z && z.bis) || std;
  if (!von || !bis) return null;
  if (String(von) > String(bis)) [von, bis] = [bis, von];
  return { von, bis };
}

/** R3.3 — die Clé, auf der ein Sakra-Geste wirkt : die des DECKENDEN
 *  Nachweises, wenn der Tag nur mitgedeckt ist. Sonst lief « entfernen » ins
 *  Leere (« Upload entfernt », nichts geändert) und « neu hochladen » legte
 *  einen zweiten Nachweis neben den ersten. */
export const sakraZielKey = (eintrag) => (eintrag && (eintrag.gedecktVon || eintrag.key)) || null;

// 04.11.2026 · AUD-D08-418 (Business-Audit) — l'app du salarié DEMANDAIT un LN
// pour des Schichten futures (06.11, 26.11 vus le 04.11) et pour un jour de
// Krankmeldung genehmigt. Un Leistungsnachweis atteste une prestation faite
// (sim s-t5 « ln-papier » : après la prestation) : une Schicht d'un jour À
// VENIR (après aujourd'hui ; aujourd'hui reste, le LN se dépose le soir) ou
// d'un jour d'absence approuvée (Urlaub/Krank, `buildAbsences`) n'est pas
// demandée — sauf si une pièce y est déjà (elle reste visible et ouvrable).
// 05.11.2026 · La coquille vide. `phaseZuruecknehmen` laisse un `{}` sous sa
// clé quand la pose de phase avait fait naître l'enregistrement. DÉCISION : la
// coquille est GARDÉE (aucun retrait de clé) ; ce sont les lecteurs qui la
// lisent comme l'absence de rec. Vide = aucun champ : un rec qui porte un
// champ quelconque, même vide de sens, reste lu.
export const lnRecLeer = (rec) => !!rec && typeof rec === "object" && !Array.isArray(rec) && Object.keys(rec).length === 0;
export const lnRecMitInhalt = (rec) => (rec && !lnRecLeer(rec) && !lnRecZaehltNicht(rec) ? rec : null);   // M3 08.12 : la coquille 1208 et, sous AN, le « digital » sans document se lisent comme pas de rec
const lnSchichtFaellig = (s, rec, heuteIso, abs, name) => {
  if (rec) return true;
  const iso = s.dd ? isoDay(s.dd) : "";
  if (iso && heuteIso && iso > heuteIso) return false;
  return !(abs && s.dd && isAbsent(abs, name, s.dd));
};
/** 04.11.2026 · AUD-D08-422 (Business-Audit) — LA règle d'unité du LN, une
 *  phrase, la même sur tous les écrans (LN-Management, Postfach, app du
 *  salarié) : un Nachweis par chantier et par période ; la période suit la
 *  Periodizität du client (lib/kunden.js, PERIODIZITAET_LABEL). Source : sim
 *  s-t0t1 (Stammdaten › Periodizität), KORREKTUREN « Leistungsnachweise ». */
export const LN_EINHEIT_REGEL = "Ein Leistungsnachweis je Baustelle und Leistungszeitraum — der Zeitraum folgt der Periodizität des Kunden (Standardregel des Hauses: 1 bis 7 Tage genau, danach je ISO-Woche).";
export function lnEintraege(data, name, lnState = {}, { heute = new Date(), antraege = null, maId = "" } = {}) {   // n°148 : maId
  const heuteIso = heute ? isoDay(heute) : "";
  // E5 4b : le portail du salarié tient ses Anträge À CÔTÉ du monde (`data` = weltFuerMa, sans `antraege`) — l'appelant les passe.
  const antr = Array.isArray(antraege) ? antraege : (data && Array.isArray(data.antraege) ? data.antraege : null);
  const abs = antr ? buildAbsences(antr) : null;
  // 07.11 « ln-nur-bestaetigt » : une Schicht refusée (grund) n'est pas demandée — sauf si une pièce y est déjà (elle reste visible et ouvrable).
  const jetzt = heute || new Date();
  const eintraege = sakraSchichten(data, name, { jetzt, mitGrund: true, maId }).filter((s) => { const rec = lnRecMitInhalt(lnState[s.key]) || deckenderLn(lnState, s); return (!s.grund || !!rec) && lnSchichtFaellig(s, rec, heuteIso, abs, name); }).map((s) => {
    const eigen = lnRecMitInhalt(lnState[s.key]);
    // Sa propre ligne d'abord ; à défaut, celle qui le couvre déjà.
    const deckung = eigen ? null : deckenderLn(lnState, s);
    const rec = eigen || (deckung && deckung.rec) || null;
    const status = mapStatus(rec, s.planX);
    return {
      ...s, rec, status,
      // Ce qui distingue « j'ai déposé ce jour-là » de « un autre jour me
      // couvre » : l'écran doit pouvoir le dire, sinon le Sakra ne comprend
      // pas pourquoi une journée est éteinte sans qu'il y ait touché.
      gedecktVon: deckung ? deckung.key : null,
      quelle: quelleVon(rec),
      motiv: rec && rec.st === "abgelehnt" ? (rec.motiv || "") : "",
      note: (rec && rec.note) || "",
      fileId: (rec && rec.fileId) || null,
      fname: (rec && rec.fname) || "",
      // Wortlaut 57 : TOUS les fichiers du LN (fileId/fname = le premier).
      dateien: (rec && Array.isArray(rec.dateien) && rec.dateien.length)
        ? rec.dateien
        : (rec && rec.fileId ? [{ fileId: rec.fileId, fname: rec.fname || "" }] : []),
      lnId: (rec && rec.lnId) || null, // pont éventuel vers l'id table (backend tables)
    };
  });
  eintraege.sort((a, b) => {
    const r = (SORT_RANG[a.status] ?? 9) - (SORT_RANG[b.status] ?? 9);
    if (r !== 0) return r;
    return ((a.dd && a.dd.getTime()) || 0) - ((b.dd && b.dd.getTime()) || 0);
  });
  return eintraege;
}

/** 07.11 « ln-nur-bestaetigt » — les Schichten du responsable pour lesquelles
 *  un LN n'est PAS possible (encore), chacune avec sa raison lisible
 *  (LN_GRUND) : « nicht möglich », comme Team v27 et MA-App v9. Une pièce
 *  déjà déposée sort de cette liste (elle est dans lnEintraege). */
//  m-L3 (C.rel-dt u468) : une Schicht future n'est listée que dans les
//  LN_ZUKUNFT_TAGE prochains jours — avant, chaque Schicht future chargée
//  (tout le plan à venir) remplissait « nicht möglich ». Les autres raisons
//  (pas finie, non confirmée, Ausfall, ne compte pas) restent toutes.
//  `ab` (m-L2) : l'instant où le LN deviendra possible quand seul le temps
//  manque (zukunft, vor_schichtende) — l'écran se recalcule à cet instant.
export const LN_ZUKUNFT_TAGE = 7;
export function lnNichtMoeglich(data, name, lnState = {}, { heute = new Date(), zukunftTage = LN_ZUKUNFT_TAGE } = {}) {
  const jetzt = heute || new Date();
  const grenze = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + zukunftTage);
  return sakraSchichten(data, name, { jetzt, mitGrund: true })
    .filter((s) => s.grund && !(lnRecMitInhalt(lnState[s.key]) || deckenderLn(lnState, s)))
    .filter((s) => s.grund !== "zukunft" || (s.dd && s.dd < grenze))
    .map((s) => {
      const ende = (s.grund === "zukunft" || s.grund === "vor_schichtende") && s.dd ? lnSchichtEnde(s, s.dd) : null;
      return { key: s.key, weekTag: s.tag, tag: s.d, datum: s.dd ? isoDay(s.dd) : "", baustelle: s.baustelle,
        uhrzeit: s.uhrzeit, grund: s.grund, text: LN_GRUND[s.grund] || "", ab: ende ? ende.toISOString() : null };
    });
}

/** m-L2 : le prochain instant où la liste du Sakra change d'elle-même (une
 *  Schicht se termine, ou minuit fait entrer un nouveau jour dans l'horizon) ;
 *  null si rien n'attend. */
export function lnNaechsterWechsel(nichtMoeglich, jetzt = new Date()) {
  const t = jetzt.getTime();
  const mitternacht = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + 1).getTime();
  let n = mitternacht;
  for (const e of nichtMoeglich || []) {
    const a = e && e.ab ? Date.parse(e.ab) : NaN;
    if (Number.isFinite(a) && a > t && a < n) n = a;
  }
  return new Date(n);
}

/** Compteurs par statut + `offen` = ce qui reste À FAIRE au Sakra (angefordert
 *  + abgelehnt) → badge / notification à l'ouverture. */
export function lnBilanz(eintraege) {
  const z = { angefordert: 0, eingereicht: 0, abgelehnt: 0, akzeptiert: 0, gesamt: 0 };
  for (const e of eintraege || []) { z[e.status] = (z[e.status] || 0) + 1; z.gesamt++; }
  z.offen = z.angefordert + z.abgelehnt;
  return z;
}

// ============================================================
//  05.11.2026 · Lot E5 (décision 4b) — UN SEUL COMPTE DES LN MANQUANTS.
//  L'écran « Heute » du salarié comptait par `lnFehltFuerMa` (le seul haken
//  du plan, passé strict, Funktion Sakra/BÜP) ; l'écran « Anträge »
//  comptait par `lnEintraege` + `lnBilanz` (le rec de state:ln, la
//  couverture par période, la Zuständigkeit d'équipe, le jour même). Le même
//  homme lisait deux chiffres. Désormais les deux écrans appellent CETTE
//  fonction : ce qui reste À FAIRE (angefordert + abgelehnt), exactement
//  `lnBilanz(lnEintraege(...)).offen`. La forme des entrées garde ce que
//  la bannière et `lnZiel` lisent (weekTag, tag, datum, baustelle).
// ============================================================
export const LN_OFFEN_STATUS = Object.freeze(["angefordert", "abgelehnt"]);
export function lnOffenFuerMa({ data, name, lnState = {}, antraege = null, heute = new Date(), maId = "" } = {}) {   // n°148 : maId
  return lnEintraege(data, name, lnState || {}, { heute, antraege, maId })
    .filter((e) => LN_OFFEN_STATUS.includes(e.status))
    .map((e) => ({ weekTag: e.tag, tag: e.d, block: e.bi, key: e.key, datum: e.dd ? isoDay(e.dd) : "",
      baustelle: e.baustelle, funktion: e.funktion, status: e.status, motiv: e.motiv || "" }))
    .sort((a, b) => a.datum.localeCompare(b.datum));
}

// ============================================================
//  HOTFIX LN-PAPIER · PHASE 3 (13.11.2026) — LA CLÔTURE LIT LA PÉRIODE.
//  Le jour d'une Schicht sans Nachweis propre est COUVERT quand un Nachweis
//  ACCEPTÉ d'un autre jour de la même Baustellenbox porte une période qui
//  l'englobe (même règle que `deckenderLn`, n°207, mais seulement les états
//  acceptés : la clôture ne se contente pas d'un dépôt à prüfen). `iso` : le
//  jour civil (AAAA-MM-JJ), une Date locale ou une chaîne ISO.
//  Lu par abschluss/logic.js sous AN de `ln:vorbereitet_nur_auf_wunsch` seul.
// ============================================================
export function lnTagAkzeptiertGedeckt(lnState, { tag, bi, iso, key } = {}) {
  if (!lnState || !tag || bi == null || bi === "") return null;
  const jour = iso instanceof Date ? isoDay(iso) : String(iso || "").trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(jour)) return null;
  const prefix = `${tag}|${bi}|`;
  for (const k of Object.keys(lnState)) {
    if (k === key || !k.startsWith(prefix) || !/^\d+$/.test(k.slice(prefix.length))) continue;
    const r = lnState[k];
    if (!r || !LN_AKZEPTIERT_ST.includes(r.st)) continue;
    const z = r.zeitraum;
    if (!z || !z.von || !z.bis) continue;
    if (String(z.von) <= jour && jour <= String(z.bis)) return { key: k, rec: r };
  }
  return null;
}

// ============================================================
//  S5-LAGE · 23.12.2026 — UN NACHWEIS NE PEUT MANQUER QU'APRÈS LA SCHICHT.
//  L'alarme « LN fehlt » de la coque (menu, badge, Lage, Tagesstart, file du Zwilling : App.jsx, `lnOffen`) comptait aussi les jours à venir.
//  La fin est celle de `lnSchichtEnde`, comme pour la demande faite au Sakra (`lnGrund`) ; la ville dit la même (schichtZeit1223.js), un banc le tient.
//  Ne touche PAS à la règle du LN-Manager et de la facturation (m-L1 (i), plus haut) : Ausfall et refusés restent dus.
// ============================================================
export function lnSchichtBeendet(e, datum, jetzt = new Date()) {
  const ende = lnSchichtEnde(e, datum);
  return !!ende && jetzt >= ende;
}
