// ============================================================
//  L3b · 01.10.2026 — LA FILE, L'INTELLIGENCE, LES GESTES ET LES VUES DU
//  LEISTUNGSNACHWEIS-POSTFACH (concept Postfach v1, §8 à §12).
//  (Wortlaut 266 ; Wortlaut 274 : la version 1 fait foi ; Wortlaut 276 : tous
//  les concepts s'exécutent jusqu'au bout.)
//
//  ============================================================
//  CE QUE CE FICHIER FAIT, ET CE QU'IL NE FAIT JAMAIS.
//
//  §8 « La file du Postfach et la file de décision générale pointent sur cette
//  même tâche. » Il n'y a donc PAS de seconde file ici : `postfachAufgaben`
//  appelle `entscheidungen()` (lib/entscheidungen.js) sur le monde que la
//  lecture commune produit (`postfach.js#postfachQuellen`), garde les six
//  règles du Leistungsnachweis, et leur ajoute ce que le §8 exige de lire sur
//  la ligne : la référence, le motif, le responsable, l'échéance ou son
//  absence nommée, la priorité et ses faits. L'identifiant d'une tâche est
//  celui de la file générale (`<règle>:<clé>`) : le même geste ferme la même
//  tâche dans les deux vues.
//
//  §9 « Une intelligence qui montre ses raisons. » Chaque proposition rend ses
//  CONCORDANCES et ses CONTRADICTIONS, et la source de chacune. Aucune n'est
//  appliquée : « une proposition d'affectation ne devient pas une
//  Zuordnung », et la confirmation reste la porte `dokumentAblage.zuordnen`.
//
//  §10 et §11 Les gestes et les droits. `postfachRechte` lit la matrice
//  réelle (`roles.js`) et dit, geste par geste, le domaine que la PORTE juge.
//  Elle n'invente aucun droit et n'en retire aucun : quand le concept demande
//  un contrôle séparé que la porte ne fait pas encore, la ligne le dit
//  (`getrennt: false`) au lieu de le simuler à l'écran.
//
//  §12 La passerelle. `uebergangsTabelle` dit, pour chaque entrée du flux
//  classique, à quelle identité documentaire elle correspond : une seule,
//  plusieurs (ambigu, à trancher par un humain) ou aucune. Elle LIT : elle ne
//  crée ni document, ni copie, ni signature déduite.
//
//  CE FICHIER EST PUR : aucune I/O, aucune horloge implicite. `null` y veut
//  dire « pas lu », jamais « vide », et aucun `x || {}` ne couvre un manque.
// ============================================================
import { entscheidungen } from "../../lib/entscheidungen.js";
import { ansichtenVon, darfSchreiben } from "../../lib/roles.js"; import { lnOrdreEntscheidAn, LN_ENTSCHEID_GESTEN } from "./lnOrdre.js";   /* LN-ORDRE W6 (12.11, D1) */
import {
  postfachQuellen, AKTION, AKTION_TABELLE, ERWARTUNG_STAND, NICHT_GEMESSEN,
  KONTROLLE_ANGENOMMEN, KONTROLLE_OFFEN, HERKUNFT_DOKUMENT, HERKUNFT_KLASSISCH,
  kwVonIso, Z_ARCHIVIERT, zoneName,
} from "./postfach.js";

const txt = (v) => String(v == null ? "" : v).trim();

// ------------------------------------------------------------
//  §8 · LA FILE COMMUNE.
// ------------------------------------------------------------
/** Les six règles de la file unique que le Postfach porte. `ln_fehlt` y est
 *  parce que le radar de couverture en est la source la plus précise (par
 *  `sid`) ; les cinq autres sont nées avec le Postfach (Wortlaut 266). */
export const LN_POSTFACH_REGELN = Object.freeze([
  "ln_scan_ohne_zuordnung", "ln_freigabe_ohne_empfaenger", "ln_unterschrift_fehlt",
  "ln_ruecklauf_zu_pruefen", "ln_zuordnung_abweichung", "ln_fehlt",
]);

/** La règle d'une tâche → l'action du §8 qui lui répond. */
const REGEL_AKTION = Object.freeze({
  ln_scan_ohne_zuordnung: AKTION.ZUORDNEN,
  ln_freigabe_ohne_empfaenger: AKTION.EMPFAENGER_WAEHLEN,
  ln_unterschrift_fehlt: AKTION.UNTERSCHRIFT_ANFORDERN,
  ln_ruecklauf_zu_pruefen: AKTION.PRUEFEN,
  ln_zuordnung_abweichung: AKTION.ABGLEICH_PRUEFEN,
  ln_fehlt: AKTION.LN_ANFORDERN,
});

/** Les trois niveaux qu'une priorité peut prendre. Un mot, aucun score
 *  (« aucun score opaque n'est nécessaire »). La même liste que la porte
 *  `lnPostfachRepository.prioritaetSetzen` accepte. */
export const PRIO_STUFEN = Object.freeze(["hoch", "normal", "niedrig"]);

/** Les FAITS qui fondent une priorité (§8 : « échéance dépassée, clôture
 *  documentaire empêchée, retour à contrôler, affectation manquante »).
 *  L'échéance dépassée n'y est pas : aucune échéance n'est fixée tant que
 *  les règles d'échéance restent un arbitrage (§15), et un fait qui ne peut
 *  pas se produire n'a pas à être écrit comme s'il se produisait. */
export const PRIO_GRUND = Object.freeze({
  ABSCHLUSS_VERHINDERT: "abschluss_verhindert",
  RUECKLAUF_ZU_PRUEFEN: "ruecklauf_zu_pruefen",
  ZUORDNUNG_FEHLT: "zuordnung_fehlt",
});
export const PRIO_GRUND_TEXT = Object.freeze({
  [PRIO_GRUND.ABSCHLUSS_VERHINDERT]: "Verhindert den dokumentarischen Wochenabschluss",
  [PRIO_GRUND.RUECKLAUF_ZU_PRUEFEN]: "Rücklauf liegt zur Prüfung vor",
  [PRIO_GRUND.ZUORDNUNG_FEHLT]: "Zuordnung fehlt",
});

/** L'absence d'échéance, NOMMÉE (§8 : « Sans responsable ou échéance, le
 *  manque est nommé »). Le même mot que le Kompass. */
export const KEINE_FRIST = "Keine Frist bekannt";
/** L'absence de personne nommée derrière un profil responsable. */
export const KEINE_PERSON = "Keine Person benannt";

/**
 *  LE MONDE QUE LE POSTFACH A MESURÉ, sous la forme que la file lit. Une
 *  source `null` (pas lue) reste `null` : la file la rend « nicht gemessen ».
 *  Une source `undefined` n'entre pas. Aucun repli, aucun zéro par défaut.
 */
export function postfachWelt(lesung, deckungsStand = null) {
  const q = postfachQuellen(lesung, deckungsStand);
  const welt = {};
  for (const [k, v] of Object.entries(q)) if (v !== undefined) welt[k] = v;
  return welt;
}

/**
 *  `postfachAufgaben({ lesung, deckungsStand, prioritaeten })`
 *
 *  Rend `{ gelesen, aufgaben, stumm }`, ou `gelesen: false` quand la lecture
 *  n'a pas eu lieu (« nicht gemessen », jamais « rien à faire »).
 *
 *  `prioritaeten` est la carte que `lnPostfachRepository.stand()` rend
 *  (`{ [aufgabeId]: { stufe, grund, von, am } }`), ou `null` quand elle n'a
 *  pas été lue : la priorité retombe alors sur les faits, et la ligne dit
 *  qu'aucun geste manuel n'a pu être lu.
 */
export function postfachAufgaben({ lesung = null, deckungsStand = null, prioritaeten = null } = {}) {
  if (!lesung || !Array.isArray(lesung.dossiers)) {
    return { gelesen: false, aufgaben: null, stumm: null };
  }
  const welt = postfachWelt(lesung, deckungsStand);
  const alle = entscheidungen(welt).filter((e) => LN_POSTFACH_REGELN.includes(e.regel));
  const stumm = alle.filter((e) => e.nichtGemessen).map((e) => e.regel);
  const dossierVon = new Map(lesung.dossiers.map((d) => [d.id, d]));
  const erwartungVon = new Map(deckungsStand && deckungsStand.gemessen && Array.isArray(deckungsStand.erwartungen)
    ? deckungsStand.erwartungen.map((e) => [e.sid, e]) : []);
  // Les dossiers qui couvrent une attente confirmée ENCORE OUVERTE : tant
  // qu'ils ne sont pas acceptés, la semaine ne se clôt pas.
  const blockierend = new Set();
  for (const e of erwartungVon.values()) {
    if (!e.bestaetigt || e.stand === ERWARTUNG_STAND.GEDECKT || e.stand === ERWARTUNG_STAND.AUSNAHME) continue;
    for (const id of e.deckende || []) blockierend.add(id);
  }
  const manuell = prioritaeten && typeof prioritaeten === "object" && !Array.isArray(prioritaeten)
    ? prioritaeten : null;

  const aufgaben = alle.filter((e) => !e.nichtGemessen).map((e) => {
    const schluessel = e.id.slice(e.regel.length + 1);
    const dossier = e.regel === "ln_fehlt" ? null : (dossierVon.get(schluessel) || null);
    const erwartung = e.regel === "ln_fehlt" ? (erwartungVon.get(schluessel) || null) : null;
    const code = REGEL_AKTION[e.regel];
    const gruende = [];
    if ((erwartung && erwartung.bestaetigt) || (dossier && blockierend.has(dossier.id))) {
      gruende.push(PRIO_GRUND.ABSCHLUSS_VERHINDERT);
    }
    if (e.regel === "ln_ruecklauf_zu_pruefen") gruende.push(PRIO_GRUND.RUECKLAUF_ZU_PRUEFEN);
    if (e.regel === "ln_scan_ohne_zuordnung") gruende.push(PRIO_GRUND.ZUORDNUNG_FEHLT);
    const ausFakten = gruende.includes(PRIO_GRUND.ABSCHLUSS_VERHINDERT) ? "hoch"
      : gruende.length ? "normal" : "niedrig";
    const hand = manuell && Object.prototype.hasOwnProperty.call(manuell, e.id) ? manuell[e.id] : null;
    const handGueltig = !!(hand && PRIO_STUFEN.includes(txt(hand.stufe)) && txt(hand.grund));
    return {
      id: e.id,
      regel: e.regel,
      ref: dossier ? { art: "dossier", id: dossier.id } : (erwartung ? { art: "erwartung", id: erwartung.sid }
        : { art: e.regel === "ln_fehlt" ? "erwartung" : "dossier", id: schluessel }),
      dossier, erwartung,
      text: e.text,
      ursache: e.ursache,
      // L'action vient du dossier quand il la porte (elle correspond au manque
      // PRÉCIS, §4), sinon de la table du §8.
      aktion: { code, text: dossier && dossier.aktion && dossier.aktion.code === code && dossier.aktion.text
        ? dossier.aktion.text : AKTION_TABELLE[code].text },
      verantwortlich: { profil: e.besitzer || null, person: null, personFehlt: KEINE_PERSON },
      frist: null, fristText: KEINE_FRIST,
      prioritaet: {
        stufe: handGueltig ? txt(hand.stufe) : ausFakten,
        quelle: handGueltig ? "manager" : "fakten",
        ausFakten,
        gruende: gruende.map((g) => ({ code: g, text: PRIO_GRUND_TEXT[g] })),
        grund: handGueltig ? txt(hand.grund) : null,
        von: handGueltig ? (txt(hand.von) || null) : null,
        am: handGueltig ? (txt(hand.am) || null) : null,
      },
      handGelesen: manuell !== null,
      rang: e.rang,
    };
  });
  aufgaben.sort((a, b) => (PRIO_STUFEN.indexOf(a.prioritaet.stufe) - PRIO_STUFEN.indexOf(b.prioritaet.stufe))
    || (b.rang - a.rang) || a.id.localeCompare(b.id));
  return { gelesen: true, aufgaben, stumm };
}

// ------------------------------------------------------------
//  §9 · RAPPROCHER : UNE PROPOSITION QUI DIT SES RAISONS.
// ------------------------------------------------------------
export const VORSCHLAG_HINWEIS = "Ein Vorschlag ist keine Zuordnung — bestätigen muss ein Mensch.";

const GRUND_TEXT = Object.freeze({
  anr_gleich: "A-Nummer auf dem Blatt stimmt mit der Baustelle überein",
  anr_anders: "A-Nummer auf dem Blatt weicht von der Baustelle ab",
  kunde_gleich: "Kunde stimmt überein",
  kunde_anders: "Kunde weicht ab",
  tage_im_plan: "Leistungszeitraum trifft Tage dieser Baustelle im Plan",
  tage_ausserhalb: "Leistungszeitraum liegt außerhalb der Plantage dieser Baustelle",
  nummer_gleich: "Gleiche LN-Nummer auf dem Blatt",
});
const grund = (code, quelle) => ({ code, text: GRUND_TEXT[code], quelle });
const gleich = (a, b) => !!(txt(a) && txt(b) && txt(a).toLowerCase() === txt(b).toLowerCase());

/**
 *  `zuordnungVorschlaege(dossier, { kaesten, dossiers })`
 *
 *  Rend `{ gemessen, vorschlaege, hinweis }`. Un candidat n'entre que s'il a
 *  AU MOINS UNE concordance ; ses contradictions voyagent avec lui et ne le
 *  cachent pas. Le tri met devant celui qui concorde le plus et contredit le
 *  moins ; à égalité, la clé tranche (aucun hasard). `kaesten` à `null` : le
 *  plan n'est pas lu, et rien n'est proposé — « nicht gemessen ».
 *
 *  Le QR contrôlé et l'extraction du scan (§9) ne sont pas lus ici : la
 *  maison n'a pas encore de lecteur qui rende leurs champs. Ce qui se lit,
 *  ce sont les champs que le document PORTE (`anrAufDemBlatt`, `kunde`,
 *  `zeitraum`, `nummer`) — jamais un nom de fichier.
 */
export function zuordnungVorschlaege(dossier, { kaesten = null, dossiers = null } = {}) {
  if (!dossier) return { gemessen: false, vorschlaege: null, hinweis: VORSCHLAG_HINWEIS };
  if (!Array.isArray(kaesten)) return { gemessen: false, vorschlaege: null, grund: NICHT_GEMESSEN, hinweis: VORSCHLAG_HINWEIS };
  const out = [];
  const tage = Array.isArray(dossier.tage) ? dossier.tage : [];
  for (const k of kaesten) {
    if (!k || !txt(k.key)) continue;
    const ja = [];
    const nein = [];
    if (gleich(dossier.anrAufDemBlatt, k.anr)) ja.push(grund("anr_gleich", "blatt"));
    else if (txt(dossier.anrAufDemBlatt) && txt(k.anr)) nein.push(grund("anr_anders", "blatt"));
    if (gleich(dossier.kunde, k.kunde)) ja.push(grund("kunde_gleich", "dokument"));
    else if (txt(dossier.kunde) && txt(k.kunde)) nein.push(grund("kunde_anders", "dokument"));
    const planTage = new Set(Object.values(k.tage && typeof k.tage === "object" ? k.tage : {}));
    if (tage.length && planTage.size) {
      if (tage.some((t) => planTage.has(t))) ja.push(grund("tage_im_plan", "plan"));
      else nein.push(grund("tage_ausserhalb", "plan"));
    }
    if (!ja.length) continue;
    out.push({ art: "baustelle", baustelleKey: k.key, titel: txt(k.titel) || null, anr: txt(k.anr) || null,
      uebereinstimmungen: ja, widersprueche: nein, bestaetigt: false });
  }
  // Rapprocher d'un LN EXISTANT (§2, cas 1) : la même LN-Nummer imprimée.
  if (Array.isArray(dossiers) && txt(dossier.nummer)) {
    for (const d of dossiers) {
      if (!d || d.id === dossier.id || d.herkunft !== HERKUNFT_DOKUMENT || !gleich(d.nummer, dossier.nummer)) continue;
      out.push({ art: "leistungsnachweis", dossierId: d.id, titel: txt(d.baustelle) || null, anr: txt(d.anr) || null,
        uebereinstimmungen: [grund("nummer_gleich", "blatt")], widersprueche: [], bestaetigt: false });
    }
  }
  const punkte = (v) => v.uebereinstimmungen.length - v.widersprueche.length;
  out.sort((a, b) => (punkte(b) - punkte(a))
    || String(a.baustelleKey || a.dossierId).localeCompare(String(b.baustelleKey || b.dossierId)));
  return { gemessen: true, vorschlaege: out, hinweis: VORSCHLAG_HINWEIS };
}

// ------------------------------------------------------------
//  §9 · VÉRIFIER : CE QUI MANQUE, ET CE QUE LA MACHINE NE PEUT PAS DIRE.
// ------------------------------------------------------------
const HINWEIS_TEXT = Object.freeze({
  pflicht_offen: "Pflichtangaben fehlen",
  unterschrift_offen: "Unterschrift fehlt",
  papier_zu_sichten: "Auf dem Papier zu prüfen — die App liest keine Unterschrift vom Scan",
  zeitraum_abweichend: "Leistungszeitraum weicht von den Plantagen der Baustelle ab",
  baustelle_unbekannt: "Die Baustelle der Ablage ist im gelesenen Plan unbekannt",
  fassung_ersetzt: "Die Annahme betrifft eine ersetzte Fassung",
  anr_abweichung: "Abweichende Baustelle gegenüber dem Blatt",
  modell_unbekannt: "Vorlage unbekannt",
});

/** Des jours ISO en plages lisibles : « 20.07.2026–24.07.2026, 27.07.2026 ». Au-delà de trois plages : « … (n Tage) ». */
export function tageLesbar(tage) {
  const de = (t) => t.split("-").reverse().join("."), folgt = (a, b) => Date.parse(b) - Date.parse(a) === 864e5;
  const plagen = []; const sortiert = [...new Set(tage || [])].sort();
  for (const t of sortiert) { const l = plagen[plagen.length - 1]; if (l && folgt(l[1], t)) l[1] = t; else plagen.push([t, t]); }
  const worte = plagen.map(([a, b]) => (a === b ? de(a) : `${de(a)}–${de(b)}`));
  return worte.length > 3 ? `${worte.slice(0, 3).join(", ")} … (${sortiert.length} Tage)` : worte.join(", ");
}
export const hinweisDetails = (h) => (!h || !h.details || !h.details.length ? "" : `: ${h.code === "zeitraum_abweichend" ? tageLesbar(h.details) : h.details.join(", ")}`);

/**
 *  `pruefHinweise(dossier, { kaesten })` — la liste des points à vérifier,
 *  chacun `{ code, text, details }`. « Si l'analyse du scan ne permet pas de
 *  conclure, afficher « à vérifier » » : un Papier reçu dont les zones
 *  papier ne se lisent pas par machine est « à vérifier », jamais « complet ».
 *  `kaesten` à `null` : les deux points qui lisent le plan ne sont PAS
 *  rendus, et `planGelesen: false` le dit.
 */
export function pruefHinweise(dossier, { kaesten = null } = {}) {
  if (!dossier) return { gemessen: false, planGelesen: false, hinweise: null };
  const h = [];
  const add = (code, details = null) => h.push({ code, text: HINWEIS_TEXT[code], details });
  if (Array.isArray(dossier.offenePflicht) && dossier.offenePflicht.length) add("pflicht_offen", dossier.offenePflicht.slice());
  const v = dossier.nachweise && dossier.nachweise.vollstaendigkeit;
  if (v && v.gemessen && Array.isArray(v.offenImApp) && v.offenImApp.length) add("unterschrift_offen", v.offenImApp.map(zoneName));
  if (dossier.nachweise && dossier.nachweise.papier && dossier.kontrolle && dossier.kontrolle.stand === KONTROLLE_OFFEN) {
    add("papier_zu_sichten", v && Array.isArray(v.papierZonen) ? v.papierZonen.slice() : null);
  }
  if (dossier.anrAbweichung) add("anr_abweichung");
  if (!dossier.modellBekannt) add("modell_unbekannt");
  if (dossier.herkunft === HERKUNFT_DOKUMENT && dossier.kontrolle && dossier.kontrolle.stand === KONTROLLE_ANGENOMMEN
    && dossier.kontrolle.version != null && dossier.version != null && Number(dossier.kontrolle.version) !== Number(dossier.version)) {
    add("fassung_ersetzt", [dossier.kontrolle.version, dossier.version]);
  }
  const planGelesen = Array.isArray(kaesten);
  if (planGelesen && txt(dossier.baustelleKey)) {
    const k = kaesten.find((x) => x && txt(x.key) === txt(dossier.baustelleKey)) || null;
    if (!k) add("baustelle_unbekannt");
    else if (Array.isArray(dossier.tage) && dossier.tage.length) {
      // P1 24.12 : un Kasten ne porte QUE sa semaine. Un LN de projet couvre plusieurs semaines : ses jours se cherchent dans
      // tous les Kästen du même chantier (même A-Nr.), sinon chaque jour planifié d'une autre semaine passait pour un écart.
      const anr = txt(k.anr); const gleiche = anr ? kaesten.filter((x) => x && txt(x.anr) === anr) : [k];
      const plan = new Set(gleiche.flatMap((x) => Object.values(x.tage && typeof x.tage === "object" ? x.tage : {})));
      const draussen = dossier.tage.filter((t) => !plan.has(t));
      if (plan.size && draussen.length) add("zeitraum_abweichend", draussen);
    }
  }
  return { gemessen: true, planGelesen, hinweise: h };
}

// ------------------------------------------------------------
//  §9 · PRÉPARER : UNE DEMANDE QUI NOMME LE DOSSIER ET LE MANQUE PRÉCIS.
// ------------------------------------------------------------
/**
 *  `anfrageEntwurf(dossier)` — la matière d'une demande de page, de
 *  signature ou de correction : la RÉFÉRENCE du dossier et la liste des
 *  manques précis. Ce n'est pas un message : l'écran la compose dans la
 *  langue de son lecteur, la rend ÉDITABLE, et rien ne part sans le geste du
 *  responsable (§8 : « les modèles proposés restent éditables avant envoi »).
 *  Rend `null` quand il n'y a rien de précis à demander : une demande sans
 *  manque serait une relance que personne ne saurait satisfaire.
 */
export function anfrageEntwurf(dossier) {
  if (!dossier) return null;
  // Un dossier ACCEPTÉ (et dont l'acceptation tient) n'appelle plus de
  // demande : le manager a jugé les preuves suffisantes, et relancer après sa
  // décision la contredirait sans motif. Une acceptation à réexaminer, elle,
  // rouvre la question.
  if (dossier.kontrolle && dossier.kontrolle.stand === KONTROLLE_ANGENOMMEN && !dossier.neuPruefen) return null;
  const manko = [];
  const v = dossier.nachweise && dossier.nachweise.vollstaendigkeit;
  if (v && v.gemessen && Array.isArray(v.offenImApp) && v.offenImApp.length) {
    manko.push({ code: "unterschrift_offen", text: HINWEIS_TEXT.unterschrift_offen, details: v.offenImApp.map(zoneName) });
  }
  if (Array.isArray(dossier.offenePflicht) && dossier.offenePflicht.length) {
    manko.push({ code: "pflicht_offen", text: HINWEIS_TEXT.pflicht_offen, details: dossier.offenePflicht.slice() });
  }
  if (dossier.nachweise && dossier.nachweise.papier && v && Array.isArray(v.papierZonen) && v.papierZonen.length
    && dossier.kontrolle && dossier.kontrolle.stand === KONTROLLE_OFFEN) {
    manko.push({ code: "papier_zu_sichten", text: HINWEIS_TEXT.papier_zu_sichten, details: v.papierZonen.slice() });
  }
  if (!manko.length) return null;
  return {
    referenz: {
      dossierId: dossier.id,
      baustelle: txt(dossier.baustelle) || null,
      anr: txt(dossier.anr) || null,
      nummer: txt(dossier.nummer) || null,
      version: dossier.version != null ? dossier.version : null,
      zeitraum: dossier.zeitraum || null,
    },
    manko,
  };
}

// ------------------------------------------------------------
//  §10 et §11 · LES GESTES, LEURS DROITS, LEURS LIMITES.
// ------------------------------------------------------------
/** Le domaine que les portes d'écriture du Postfach jugent aujourd'hui :
 *  `dokumentAblage` (DOKUMENTE_BEREICH) et `lnPostfachRepository`
 *  (LN_POSTFACH_BEREICH) disent tous deux « dateien » — le banc le vérifie
 *  contre les deux constantes, pour que ce mot ne dérive jamais seul. */
export const POSTFACH_BEREICH = "dateien";

export const GESTEN = Object.freeze([
  "sehen", "ablegen", "zuordnen", "abgleichen", "freigeben", "annehmen",
  "korrektur", "archivieren", "erwartung", "abschluss", "prioritaet",
]);

/** Les gestes que le concept veut contrôlés SÉPARÉMENT et que la porte juge
 *  encore sous le même domaine que le dépôt (§11 : « Le droit générique de
 *  déposer un fichier n'accorde pas automatiquement le droit d'accepter un
 *  LN »). L'écran ne simule pas un contrôle que la porte ne fait pas : il le
 *  dit, et la séparation est un arbitrage de Proprietaire (§15, délégations). */
const NICHT_GETRENNT = new Set(["annehmen", "archivieren"]);

export const RECHT_TEXT = Object.freeze({
  sehen: "Dieses Profil sieht weder die Leistungsnachweise noch das Baustellen-Postfach.",
  schreiben: "Ordnen darf nur, wer die Dokumente dieses Postfachs schreiben darf.",
  entscheiden: "Annehmen, Korrektur und Archiv entscheidet nur, wer die Leistungsnachweise schreiben darf (LN-Management).",   // LN-ORDRE W6 (AN)
});

/**
 *  `postfachRechte(drole, schreibRechte)` — `{ [geste]: { darf, bereich,
 *  grund, getrennt } }`. `grund` est le motif du refus (S38), `null` quand le
 *  geste est permis. La lecture ne retient AUCUN profil en dur : elle lit
 *  `ansichtenVon` et `darfSchreiben`, la matrice que les portes lisent.
 */
export function postfachRechte(drole, schreibRechte = null) {
  const p = txt(drole);
  const ansichten = ansichtenVon(p);
  const sieht = ansichten.includes("ln") || ansichten.includes("postfach");
  const schreibt = darfSchreiben(POSTFACH_BEREICH, p, schreibRechte);
  const nurLn = lnOrdreEntscheidAn(); const lnDarf = nurLn ? darfSchreiben("ln", p, schreibRechte) : true;   // LN-ORDRE W6 : sous AN, la décision demande AUSSI le droit `ln`
  const out = {};
  for (const g of GESTEN) {
    if (g === "sehen") {
      out[g] = { darf: sieht, bereich: null, grund: sieht ? null : RECHT_TEXT.sehen, getrennt: true };
      continue;
    }
    const entscheid = nurLn && LN_ENTSCHEID_GESTEN.includes(g);
    const darf = sieht && schreibt && (!entscheid || lnDarf);
    out[g] = {
      darf, bereich: POSTFACH_BEREICH,
      // Le motif le plus PRÉCIS pour un geste d'écriture : le droit d'écrire
      // d'abord (c'est lui que la porte jugera), la vue ensuite.
      grund: darf ? null : (!schreibt ? RECHT_TEXT.schreiben : (entscheid && !lnDarf && sieht ? RECHT_TEXT.entscheiden : RECHT_TEXT.sehen)),
      getrennt: !NICHT_GETRENNT.has(g),
    };
  }
  return out;
}

// ------------------------------------------------------------
//  §10 · L'ARCHIVAGE : UNE PROPOSITION, JAMAIS UN EFFACEMENT.
// ------------------------------------------------------------
const ARCHIV_TEXT = Object.freeze({
  klassisch: "Ein Eintrag aus dem klassischen Ablauf wird hier nicht archiviert.",
  schon: "Dieser Leistungsnachweis ist bereits archiviert.",
  nicht_angenommen: "Nicht angenommen — es wird nicht archiviert.",
  neu_pruefen: "Annahme nach Umordnung erneut zu prüfen",
  aufgabe_offen: "Eine offene Aufgabe hängt an diesem Leistungsnachweis.",
  woche_offen: "Die Woche ist dokumentarisch nicht abgeschlossen.",
  ohne_zeitraum: "Ohne bestätigten Leistungszeitraum gibt es keine Woche, die abgeschlossen sein könnte.",
});

/**
 *  `archivVorschlag(dossier, { aufgaben, kwAbschluesse })` — « suggérer
 *  l'archivage après clôture documentaire et traitement du dossier, sans
 *  effacement automatique ». Rend `{ vorgeschlagen, gruende }` ; chaque
 *  motif qui EMPÊCHE la proposition est nommé. `kwAbschluesse` ou `aufgaben`
 *  à `null` : la proposition est `null` (« nicht gemessen »), parce qu'on ne
 *  peut pas dire qu'aucune tâche n'est ouverte sans avoir lu la file.
 */
export const ARCHIV_OHNE_ZUORDNUNG_TEXT = "Ohne Leistungszeitraum gehört dieser Nachweis zu keiner Woche: mit Grund archivieren — nichts wird gelöscht.";
export function archivVorschlag(dossier, { aufgaben = null, kwAbschluesse = null } = {}) {
  if (!dossier) return { vorgeschlagen: false, gruende: [] };
  const g = [];
  const nenne = (code) => g.push({ code, text: ARCHIV_TEXT[code] });
  if (dossier.herkunft === HERKUNFT_KLASSISCH) { nenne("klassisch"); return { vorgeschlagen: false, gruende: g }; }
  if (dossier.zustand === Z_ARCHIVIERT) { nenne("schon"); return { vorgeschlagen: false, gruende: g }; }
  if (!dossier.kontrolle || dossier.kontrolle.stand !== KONTROLLE_ANGENOMMEN) nenne("nicht_angenommen");
  if (dossier.neuPruefen) nenne("neu_pruefen");
  if (!Array.isArray(aufgaben) || !Array.isArray(kwAbschluesse)) {
    return { vorgeschlagen: null, grund: NICHT_GEMESSEN, gruende: g };
  }
  if (aufgaben.some((a) => a && a.ref && a.ref.art === "dossier" && a.ref.id === dossier.id)) nenne("aufgabe_offen");
  if (!Array.isArray(dossier.tage) || !dossier.tage.length) {
    // 04.11.2026 · AUD-D08-403 — L'IMPASSE DU SCAN SANS ZEITRAUM. Il n'appartient à aucune semaine : aucune
    // clôture ne peut le libérer. Il ne se PROPOSE pas à l'archivage, mais il s'archive par la porte étroite
    // (`archivieren`, motif obligatoire, Geschäftsführung/Administrator) : `ohneZuordnung`.
    nenne("ohne_zeitraum");
    return { vorgeschlagen: false, gruende: g, ohneZuordnung: true };
  }
  else {
    const zu = new Set(kwAbschluesse.filter((a) => a && !a.wiedereroeffnetAm).map((a) => a.kw));
    const wochen = [...new Set(dossier.tage.map((t) => { const k = kwVonIso(t); return k ? k.schluessel : null; }).filter(Boolean))];
    if (wochen.some((w) => !zu.has(w))) nenne("woche_offen");
  }
  return { vorgeschlagen: g.length === 0, gruende: g };
}

// ------------------------------------------------------------
//  §12 · LA PASSERELLE : LA TABLE DE CORRESPONDANCE, EN LECTURE.
// ------------------------------------------------------------
export const UEBERGANG = Object.freeze({
  EINDEUTIG: "eindeutig",
  VORGESCHLAGEN: "vorgeschlagen",
  MEHRDEUTIG: "mehrdeutig",
  OHNE_GEGENSTUECK: "ohne_gegenstueck",
});
export const UEBERGANG_TEXT = Object.freeze({
  [UEBERGANG.EINDEUTIG]: "Dieselbe Datei liegt an einem Dokument — eindeutig",
  [UEBERGANG.VORGESCHLAGEN]: "Ein Dokument derselben Baustelle deckt dieselben Tage — vom Menschen zu bestätigen",
  [UEBERGANG.MEHRDEUTIG]: "Mehrere Dokumente kommen in Frage — vom Menschen zu entscheiden",
  [UEBERGANG.OHNE_GEGENSTUECK]: "Noch kein Dokument — die Übernahme legt keines von selbst an",
});

const dateiIdsVon = (d) => {
  const ids = new Set();
  for (const f of Array.isArray(d.dateien) ? d.dateien : []) if (f && txt(f.fileId)) ids.add(txt(f.fileId));
  const r = d.nachweise && d.nachweise.rueckgabe;
  if (r && txt(r.dateiId)) ids.add(txt(r.dateiId));
  return ids;
};

/**
 *  `uebergangsTabelle(lesung)` — pour chaque dossier du flux classique, la
 *  ligne de la table de correspondance : ses clés `state:ln` (« plusieurs
 *  entrées de Schichten peuvent pointer sur le même LN »), ses pièces, et
 *  l'identité documentaire qui lui répond. `abgleich` compte avant le retrait
 *  de la passerelle : `abloesbar` n'est vrai que si CHAQUE entrée a une
 *  correspondance UNIQUE par sa pièce — un rapprochement proposé ou ambigu
 *  reste à traiter, et il le dit.
 *
 *  Rend `null` quand le flux classique ou les documents n'ont pas été lus.
 */
export function uebergangsTabelle(lesung) {
  if (!lesung || !Array.isArray(lesung.dossiers) || !lesung.quellen
    || lesung.quellen.klassisch !== "gelesen" || lesung.quellen.dokumente !== "gelesen") return null;
  const dokumente = lesung.dossiers.filter((d) => d.herkunft === HERKUNFT_DOKUMENT);
  const zeilen = [];
  for (const k of lesung.dossiers.filter((d) => d.herkunft === HERKUNFT_KLASSISCH)) {
    const meine = dateiIdsVon(k);
    const perDatei = dokumente.filter((d) => [...dateiIdsVon(d)].some((id) => meine.has(id)));
    const perTag = perDatei.length ? [] : dokumente.filter((d) => txt(d.baustelleKey) && txt(d.baustelleKey) === txt(k.baustelleKey)
      && Array.isArray(d.tage) && Array.isArray(k.tage) && d.tage.some((t) => k.tage.includes(t)));
    const kandidaten = perDatei.length ? perDatei : perTag;
    const stand = perDatei.length === 1 ? UEBERGANG.EINDEUTIG
      : kandidaten.length > 1 ? UEBERGANG.MEHRDEUTIG
        : kandidaten.length === 1 ? UEBERGANG.VORGESCHLAGEN : UEBERGANG.OHNE_GEGENSTUECK;
    zeilen.push({
      klassischId: k.id,
      schluessel: Array.isArray(k.klassischSchluessel) ? k.klassischSchluessel.slice() : [],
      dateien: [...meine],
      stand, text: UEBERGANG_TEXT[stand],
      dokumentId: stand === UEBERGANG.EINDEUTIG ? perDatei[0].id : null,
      kandidaten: kandidaten.map((d) => d.id),
    });
  }
  const zaehl = (s) => zeilen.filter((z) => z.stand === s).length;
  return {
    zeilen,
    abgleich: {
      eintraege: zeilen.length,
      schluessel: zeilen.reduce((n, z) => n + z.schluessel.length, 0),
      dateien: zeilen.reduce((n, z) => n + z.dateien.length, 0),
      eindeutig: zaehl(UEBERGANG.EINDEUTIG),
      vorgeschlagen: zaehl(UEBERGANG.VORGESCHLAGEN),
      mehrdeutig: zaehl(UEBERGANG.MEHRDEUTIG),
      ohneGegenstueck: zaehl(UEBERGANG.OHNE_GEGENSTUECK),
      abloesbar: zeilen.length > 0 && zeilen.every((z) => z.stand === UEBERGANG.EINDEUTIG),
    },
  };
}
