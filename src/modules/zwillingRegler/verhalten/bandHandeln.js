// ============================================================
//  Z1 · Fähigkeit 9 « Handeln » (13.12.2026) — LA MEILLEURE ACTION DE LA BANDE (« Zuerst ») PART SEULE, NULLE PART
//  AILLEURS QUE LÀ OÙ LA RÈGLE EXISTANTE DE LA « SEULE MAIN » (lib/ketten/eineHand.js) LE PERMET.
//  Clé zwilling:band_handeln_1213 (AUS par défaut : rien n'est lu, rien n'est rendu, la bande d'hier à l'octet).
//
//  Décision de la coordinatrice (Z1, confirmée par C) : l'action part seule quand la ligne du catalogue de son fait est au
//  niveau 3 au moins — HAND_NOETIG_SAMMEL de eineHand.js. Niveau 3 = « exécute après accord » (concept ch. 14) : l'accord
//  est le réglage de niveau posé par la Geschäftsführung au Regler (zwilling_autonomie). Aucune autonomie neuve, aucune
//  fonction serveur neuve : le niveau est lu dans la réponse de `eineHandLesen` (zwilling_eine_hand_lesen), là seulement.
//
//  Elle part SEULEMENT si, toutes ensemble :
//   · la clé est allumée, la bande est là (zwilling:modul_band_1213) et la seule main aussi (zwilling:alle_sinne_1213) ;
//   · ce n'est ni une Übung, ni le mode démo, ni le harnais (l'appelant le dit : `uebung`) ;
//   · le fait n'est ni paie (toute vue de paie, schutz « lohn », Lohn-Prüfassistent), ni absence (Abwesenheit, Urlaub,
//     Krank), ni santé (Vorsorge, medizinisch), ni accident (Arbeitsunfall) ;
//   · le fait a une ÉCRITURE DU MODULE enregistrée ici (BAND_HANDLUNGEN : la même fonction que le clic du module) ET un
//     INVERSE SÛR (sans inverse : jamais seule, elle reste un clic) ;
//   · sa ligne du catalogue (REGEL_AUSLOESER[regel].id) porte, dans la réponse de la seule main, un niveau ≥ 3.
//  Elle part UNE fois par fait (clé déterministe « band_handeln|vue|id du fait » : einmalJeTab pour l'onglet, puis le
//  Verlauf pour la durée), écrit une ligne au Verlauf (zwilling_band_gehandelt) et offre « Rückgängig ».
//
//  ÉTAT VÉRIFIÉ (13.12.2026, tour 3) — DEUX actions reliées : ln_fehlt → mgmt.lnAnfordern, première demande seule (740500) ; ln_unterschrift_fehlt → unterschriftAnfordern (./bandHandlungLn.js),
//  ligne du catalogue de l'ACTION ebf8ef5cfe rattachée par zwilling_anker art='band' (migration 20261213740400) ; son
//  niveau est lu dans la clé 'band' de la seule main. Les entrées du clic viennent de l'écran ouvert (./bandKontext.js) :
//  sans elles, grund « ohne_kontext », l'action reste un clic. Avant elle (premier état vérifié), AUCUNE ne remplissait :
//   · le clic « Zuerst » de la bande (etape5/ZwillingModulBand.jsx) n'écrit rien : il OUVRE l'ancre du fait
//     (go(view, { anker })) — aucune écriture du module à rejouer ;
//   · les portes qui écrivent sur un fait (koordination/repository.js : entscheidungSchliessen, vertagen/ablehnen,
//     uebernahmeAufgabe) ne sont pas l'action de la bande et demandent un motif écrit par un humain — rien à rejouer seul ;
//   · aucune des 46 règles de REGEL_AUSLOESER n'a sa ligne rattachée (zwilling_anker kette / modell / dauerauftrag) :
//     `eineHandLesen` ne rend AUCUN niveau pour elles — par la règle de eineHand, « Wartet auf Ja: dieser Schritt hat
//     keine Katalogzeile » (HAND_WORT.ohneZeile).
//  Le mécanisme est en place et prouvé par le banc band-handeln-1213 ; une entrée de BAND_HANDLUNGEN n'y entre qu'avec
//  sa fonction d'écriture du module, son inverse sûr, et un banc qui les prouve. Pur : aucun React, aucun réseau.
// ============================================================
import { HAND_NOETIG_SAMMEL, HAND_WORT } from "../../../lib/ketten/eineHand.js";
import { REGEL_AUSLOESER } from "../etape5/regelAusloeser.js";
import { einmalJeTab } from "../../../lib/dokument/einmalJeTab.js";
import { LN_UNTERSCHRIFT, LN_UNTERSCHRIFT_REGEL, LN_FEHLT, LN_FEHLT_REGEL } from "./bandHandlungLn.js";

export const BAND_HANDELN_SCHALTER = "zwilling:band_handeln_1213";
/** Décision Z1 : niveau 3 (« exécute après accord » ; l'accord = le niveau réglé par la GF), seuil de eineHand. */
export const BAND_HANDELN_STUFE = HAND_NOETIG_SAMMEL;

export const BAND_HANDELN_VERLAUF = Object.freeze({ gehandelt: "zwilling_band_gehandelt", zurueck: "zwilling_band_rueckgaengig" });

/** Les vues où rien ne part jamais seul (paie, absences, santé, accident, Lohn-Prüfassistent). */
export const BAND_HANDELN_NIE_VIEW = Object.freeze(["lohn", "lohnauto", "lohnmonat", "loehne", "lohnpruefung", "lohn_pruefung",
  "lohn_pruefassistent", "abwesenheiten", "urlaubverw", "medizinisch", "arbeitsunfall"]);
/** Domaines interdits, lus dans la règle, la vue et la ligne du catalogue du fait (jamais seule). */
/** Les règles protégées de la file (= ZWILLING_GESCHUETZT de lib/entscheidungen.js, recopié pour rester pur ; le banc vérifie). */
export const BAND_HANDELN_NIE_REGEL = Object.freeze(["lohn_ist_abweichung", "monat_nicht_abschliessbar", "lohn_abrechnung_ungesehen", "abwesenheit_offen"]);
const NIE_MUSTER = /lohn|loehne|gehalt|abwesen|urlaub|krank|gesund|vorsorge|medizin|unfall|pruefassist|prüfassist/i;

/**
 * Les actions de bande qui ont une écriture du module ET un inverse sûr (voir l'en-tête). Une entrée peut porter
 * `katalog_id` (la ligne de l'ACTION, rattachée art='band' : son niveau est lu dans hand.band[regel]) et
 * `bereit(fakt, view)` (les entrées du clic, par l'écran ouvert ; null → « ohne_kontext », reste un clic).
 * Forme d'une entrée (clé : la règle du fait) :
 *   { views: ["…"], quelle: "src/…/repository.js", text: "…",
 *     schreiben: async (fakt, ctx) => …,   // LA fonction que le clic du module appelle
 *     umkehren:  async (fakt, ctx) => … }  // son inverse sûr ; absent → l'action reste un clic
 */
export const BAND_HANDLUNGEN = Object.freeze({ [LN_UNTERSCHRIFT_REGEL]: LN_UNTERSCHRIFT, [LN_FEHLT_REGEL]: LN_FEHLT });

/** Ce qui a été examiné et reste un clic, avec la raison (pour le rapport et le banc). */
export const BAND_HANDELN_NUR_KLICK = Object.freeze([
  Object.freeze({ was: "Zuerst (jede Bande)", warum: "öffnet nur die Stelle des Falls (go(view, { anker })) — keine Schreibung des Moduls" }),
  Object.freeze({ was: "Entscheidung schließen (Koordination)", warum: "verlangt eine Entscheidung und ihren Grund von einem Menschen; nicht die Aktion der Bande" }),
  Object.freeze({ was: "Vertagen / Ablehnen (Koordination)", warum: "verlangt Grund und Frist von einem Menschen; nicht die Aktion der Bande" }),
  Object.freeze({ was: "Aufgabe übernehmen", warum: "nicht die Aktion der Bande; Rückweg nur über Löschung und Papierkorb (kein sicheres Inverses der Anlage)" }),
  Object.freeze({ was: "LN erneut erinnern (Mahnung)", warum: "der Mahnungszähler geht nicht zurück — nur die erste Anforderung läuft selbst (ln_fehlt)" }),
  Object.freeze({ was: "Anforderung erinnern", warum: "erinnert_zahl und die Verlaufszeile gehen nicht zurück — kein sicheres Inverses" }),
  Object.freeze({ was: "Unbestätigte erinnern", warum: "state:erinner speist die Eskalation, WhatsApp lässt sich nicht zurückholen" }),
  Object.freeze({ was: "Kraftstoff nachfassen / Beleg erinnern", warum: "führt zu Lohnverrechnung — nie selbst" }),
]);

const txt = (v) => (v == null ? "" : String(v));

/** Le fait touche-t-il un domaine où rien ne part jamais seul ? */
export function bandHandelnVerboten({ view = "", schutz = null, fakt = null } = {}) {
  if (schutz === "lohn") return true;
  if (BAND_HANDELN_NIE_VIEW.includes(txt(view))) return true;
  if (NIE_MUSTER.test(txt(view))) return true;
  if (!fakt) return false;
  if (BAND_HANDELN_NIE_REGEL.includes(txt(fakt.regel))) return true;
  if (NIE_MUSTER.test(txt(fakt.regel)) || NIE_MUSTER.test(txt(fakt.ziel))) return true;
  const a = REGEL_AUSLOESER[txt(fakt.regel)];
  return !!a && (NIE_MUSTER.test(txt(a.eintrag)) || NIE_MUSTER.test(txt(a.bildschirm)));
}

/**
 * Le niveau d'une ligne du catalogue dans la réponse de la seule main — rien d'autre n'est lu. Les lignes y figurent
 * rattachées à une étape de Kette (`kette`), à un modèle d'Ablauf (`modell`) ou au Dauerauftrag (`dauerauftrag`).
 * Absente : null (eineHand : « ohne Zeile », wartet auf Ja).
 */
export function handStufeFuerZeile(hand, katalogId) {
  if (!hand || hand.an !== true || !katalogId) return null;
  const zeilen = [...Object.values(hand.kette || {}), ...Object.values(hand.modell || {}), hand.dauerauftrag].filter(Boolean);
  const z = zeilen.find((x) => x && x.katalog_id === katalogId && Number.isInteger(x.stufe));
  return z ? z.stufe : null;
}

/** Le niveau de la ligne de l'ACTION rattachée art='band' (clé 'band' de la seule main), seulement si c'est bien elle. */
export function bandStufeFuerHandlung(hand, regel, katalogId) {
  if (!hand || hand.an !== true || !katalogId || !hand.band || typeof hand.band !== "object") return null;
  const z = hand.band[txt(regel)];
  return z && z.katalog_id === katalogId && Number.isInteger(z.stufe) ? z.stufe : null;
}

/** La clé déterministe d'un fait : une action partie seule ne repart jamais pour lui. */
export const bandHandelnSchluessel = (view, fakt) => `band_handeln|${txt(view)}|${txt(fakt && fakt.id)}`;

/**
 * Le portail. → { darf, grund, stufe?, katalog_id?, handlung? }
 *   grund : aus | uebung | ohne_fall | geschuetzt | nur_klick | ohne_rueckweg | ohne_kontext | eine_hand_aus | ohne_zeile | stufe | null
 * `hand` : la réponse de eineHandLesen (null : seule main éteinte ou illisible).
 */
export function bandHandelnPruefen({ an = false, bandAn = false, uebung = true, view = "", schutz = null, fakt = null,
  hand = null, handlungen = BAND_HANDLUNGEN } = {}) {
  if (!an || !bandAn) return { darf: false, grund: "aus" };
  if (uebung !== false) return { darf: false, grund: "uebung" };
  if (!fakt || fakt.nichtGemessen || !fakt.id) return { darf: false, grund: "ohne_fall" };
  if (bandHandelnVerboten({ view, schutz, fakt })) return { darf: false, grund: "geschuetzt" };
  const handlung = handlungen && Object.prototype.hasOwnProperty.call(handlungen, fakt.regel) ? handlungen[fakt.regel] : null;
  if (!handlung || typeof handlung.schreiben !== "function" || (Array.isArray(handlung.views) && !handlung.views.includes(view))) return { darf: false, grund: "nur_klick" };
  if (typeof handlung.umkehren !== "function") return { darf: false, grund: "ohne_rueckweg" };
  if (typeof handlung.bereit === "function" && !handlung.bereit(fakt, view)) return { darf: false, grund: "ohne_kontext" };
  if (!hand || hand.an !== true) return { darf: false, grund: "eine_hand_aus" };
  const a = REGEL_AUSLOESER[txt(fakt.regel)];
  const katalog_id = handlung.katalog_id || (a ? a.id : null);
  const stufe = handlung.katalog_id ? bandStufeFuerHandlung(hand, fakt.regel, handlung.katalog_id) : handStufeFuerZeile(hand, katalog_id);
  if (stufe == null) return { darf: false, grund: "ohne_zeile", katalog_id, hinweis: HAND_WORT.ohneZeile };
  if (stufe < BAND_HANDELN_STUFE) return { darf: false, grund: "stufe", stufe, katalog_id, hinweis: HAND_WORT.wartet };
  return { darf: true, grund: null, stufe, katalog_id, handlung };
}

/**
 * Exécute l'action admise, une fois. Jamais d'exception.
 * deps : { verlauf(entry) → Promise (logEreignis), verlaufHat(schluessel) → Promise<bool>, einmal(schluessel) → bool,
 *          akteur, person () → le nom de la session, rolle, ctx }
 *  L'action part SEULE à l'ouverture de l'écran : son auteur reste « Zwilling » (personne n'a cliqué), et `details.sitzung` dit chez qui. « Rückgängig »
 *  est un clic : son auteur est la personne, `details.ueber` dit le chemin (23.12.2026).
 * → { lief: false, grund } | { lief: true, schluessel, eintrag, rueckgaengig: () => Promise<{ zurueck, grund? }> }
 */
export async function bandHandelnAusfuehren(pruefung, { view = "", fakt = null, verlauf = null, verlaufHat = null,
  einmal = einmalJeTab, akteur = "Zwilling", person = () => "", rolle = "", ctx = {} } = {}) {
  if (!pruefung || pruefung.darf !== true || !pruefung.handlung || !fakt) return { lief: false, grund: (pruefung && pruefung.grund) || "aus" };
  if (typeof verlauf !== "function") return { lief: false, grund: "ohne_verlauf" };   // sans trace au Verlauf : rien ne part
  const schluessel = bandHandelnSchluessel(view, fakt);
  if (!einmal(schluessel)) return { lief: false, grund: "schon" };
  try { if (typeof verlaufHat === "function" && await verlaufHat(schluessel, fakt)) return { lief: false, grund: "schon" }; }
  catch { return { lief: false, grund: "nicht_geprueft" }; }   // Verlauf illisible : on ne sait pas si c'est déjà fait
  const h = pruefung.handlung;
  ctx = { ...ctx, view: txt(view) };   // l'action relit les entrées du clic pour CET écran
  try { await h.schreiben(fakt, ctx); } catch { return { lief: false, grund: "fehler" }; }
  const details = { view: txt(view), regel: txt(fakt.regel), katalog_id: pruefung.katalog_id, stufe: pruefung.stufe, schluessel, quelle: h.quelle || null, ...(txt(person()) ? { sitzung: txt(person()) } : {}) };
  let eintrag;
  try { eintrag = await verlauf({ aktion: BAND_HANDELN_VERLAUF.gehandelt, akteur, rolle, domaene: "zwilling", ref: txt(fakt.id), details }); }
  catch { eintrag = null; }
  let zurueck = false;
  const rueckgaengig = async () => {
    if (zurueck) return { zurueck: false, grund: "schon" };
    try { await h.umkehren(fakt, ctx); } catch { return { zurueck: false, grund: "fehler" }; }
    zurueck = true;
    try { await verlauf({ aktion: BAND_HANDELN_VERLAUF.zurueck, akteur: txt(person()) || akteur, rolle, domaene: "zwilling", ref: txt(fakt.id), details: txt(person()) ? { ...details, ueber: "Mein digitaler Zwilling" } : details }); } catch { /* le retour est fait */ }
    return { zurueck: true };
  };
  return { lief: true, schluessel, eintrag, rueckgaengig };
}

/** Les vues où une action de bande peut RÉELLEMENT partir seule (une entrée de BAND_HANDLUNGEN, hors domaines interdits). */
export function bandHandelnViews(handlungen = BAND_HANDLUNGEN) {
  const out = new Set();
  for (const [regel, h] of Object.entries(handlungen || {})) {
    if (!h || typeof h.schreiben !== "function" || typeof h.umkehren !== "function" || !Array.isArray(h.views)) continue;
    for (const v of h.views) if (!bandHandelnVerboten({ view: v, fakt: { regel } })) out.add(v);
  }
  return [...out].sort();
}
