// ============================================================
//  SMART JA5 v2 · 12.11.2026 — LES PORTES DE L'HÔTE POUR « AGIR AVEC OUI »
//  (PLAN-SMART-1112 §5 JA5, sur T37 « arbzgSchreiben » et JA4 v2 « arbzgZelle »).
//
//  UN SEUL JUGE. T37 (`lib/arbzgSchreiben.js`) refuse au DÉPÔT l'écriture d'une
//  semaine qui viole l'ArbZG — toute écriture, celle de l'assistant comprise
//  (`planSchreibenTuer` → `updateWeek` → le dépôt). Ce fichier n'ajoute AUCUNE
//  seconde porte : il fait dire ce refus AVANT le oui, avec le même jugement
//  (`arbzgZelle` de JA4 v2, qui appelle `arbzgSchreibPruefung` de T37) et le
//  même texte, pour que le brouillon soit bloqué au lieu d'échouer après.
//
//  ① `mitArbzgTor(tueren, ctx)` — bureau (écran Josan-Assistent et tiroir) :
//     ajoute `arbzgVorschau(args)`, l'aperçu de la cellule que `planSchreiben`
//     écrirait (même `planSchichtVorbereiten`). `planSchreiben` n'est PAS touché.
//     INTERRUPTEURS : `josan.arbzg_tor` = « ein » ET `planung:arbzg_streng` =
//     « an » (ceux de JA4 v2 et de T37). Sinon `tueren` est rendu TEL QUEL (le
//     même objet) : au bit près comme avant.
//     L'EXCEPTION : l'assistant ne sait pas la poser (motif, base légale). Pour
//     qui a le droit `sonder.arbzg_ausnahme`, l'aperçu refuse quand même et dit
//     où la poser (le Wochenplan, porte de T37).
//
//  ② `antragTuer(ctx)` — Mitarbeiter : `antragVorbereiten(args)` ouvre le
//     formulaire Urlaub ; la personne choisit le jour et envoie elle-même.
//     INTERRUPTEUR `josan.handeln` : AUS → `{}` (aucune porte de plus).
//
//  ③ G1 (12.11.2026, RAPPORT m2-josan-suite) — `zwillingVorschau(args)`, posée
//     par `mitArbzgTor` dans la même copie : la Schicht que l'assistant veut
//     écrire est posée sur le Zwilling (CH9, `ersatzSimulieren`, seul juge) ;
//     rend `{ gelesen, anzahl, gruende, unsicher, vorbehalt }` (textes nus).
//     INTERRUPTEURS : `josan.handeln` = « ein » ET `smart.zwilling_woche` =
//     « an ». Sinon pas de porte : le brouillon dit la phrase d'avant.
//     Le contexte de l'hôte (PATCH JA5 : weeks, anzeige, stammdaten, darf)
//     suffit ; `verf`, `antraege`, `dokumente` absents se disent « nicht gelesen ».
//
//  Rien n'est écrit ici : les portes jugent ou ouvrent.
// ============================================================
import { planSchichtVorbereiten, wocheMitZeile, zeileNeuAn } from "../../lib/assistent/planTuer.js";
import { ARBZG_STRENG, ARBZG_AUSNAHME_RECHT } from "../../lib/arbzgSchreiben.js";
import { schalterAn } from "../../data/backendFlag.js";
import { hatRecht } from "../../lib/rechte.js";
import { arbzgZelle } from "./arbzgZelle.js"; import { vorgabeSetzen } from "./antragVorgabe.js";   // MA-3 24.12 : le jour et le mot compris vont dans le formulaire
import { JOSAN_SCHALTER, josanSchalterAn } from "./josanSchalter.js";
import { handelnAn, HANDELN_SCHALTER, antragArtenAn } from "./handeln.js";
import { ersatzSimulieren, simulationsKontext, WOCHE_PRUEFEN_TEXT } from "../einsatzsteuerung/wochePruefen.js";
import { ZWILLING_WOCHE_SCHALTER, zwillingWocheAn } from "../einsatzsteuerung/zwillingWocheSchalter.js";
import { AUSNAHME_TEXT } from "../../lib/zwilling/machbarkeit.js";

const fn = (x) => typeof x === "function";
const wert = (x, d = null) => (fn(x) ? x() : x === undefined ? d : x);

/** La phrase ajoutée pour qui peut poser une exception : où la poser. */
export const AUSNAHME_HINWEIS = "Eine Ausnahme setzt du im Wochenplan.";

/** Les deux clés de l'aperçu ArbZG : les mêmes que l'écran du plan (JA4 v2). */
export function arbzgVorschauAn(schalter = null) {
  try { return josanSchalterAn(JOSAN_SCHALTER.ARBZG_TOR) && !!(schalter || schalterAn)(ARBZG_STRENG); } catch { return false; }
}

/**
 *  L'aperçu ArbZG. Rend `null` quand rien n'est jugé (clés éteintes, cellule
 *  introuvable : `planSchreiben` dira alors son propre refus), sinon
 *  `{ urteil: "frei" | "verweigert", grund }` — `grund` = le texte de T37.
 *  `ctx.schalter` et `ctx.recht` sont injectables (bancs), comme dans `arbzgZelle`.
 */
export function arbzgVorschauTuer(ctx = {}) {
  return async function arbzgVorschau(args = {}) {
    if (!arbzgVorschauAn(ctx.schalter)) return null;
    const darf = fn(ctx.darf) ? ctx.darf : null;
    if (!darf) return null;
    const weeks = wert(ctx.weeks, []) || [];
    const r = planSchichtVorbereiten({
      weeks, anzeige: wert(ctx.anzeige, 0) || 0, args,
      stammdaten: wert(ctx.stammdaten, null), darf,
      jetzt: fn(ctx.jetzt) ? ctx.jetzt() : undefined, zeileNeu: zeileNeuAn(),
    });
    if (!r || !r.ok) return null;
    // `recht: () => false` : l'aperçu juge même pour qui a le droit d'exception —
    // l'assistant ne pose pas d'exception, il ne doit donc pas laisser passer.
    const z = arbzgZelle({ week: wocheMitZeile(weeks[r.wi], r), bi: r.bi, pi: r.pi, d: r.tag, feld: "gemeldet", wert: r.name,
      drole: null, schalter: ctx.schalter || null, recht: () => false });
    if (!z || z.erlaubt) return { urteil: "frei", grund: null };
    const drole = wert(ctx.drole, null);
    const darfAusnahme = !!drole && (ctx.recht || hatRecht)(ARBZG_AUSNAHME_RECHT, drole);
    return { urteil: "verweigert", grund: darfAusnahme ? `${z.grund} ${AUSNAHME_HINWEIS}` : z.grund };
  };
}

/** G1 — les deux clés du Zwilling dans le brouillon. `schalter(clé)` injectable (bancs). */
export function zwillingVorschauAn(schalter = null) {
  try {
    if (fn(schalter)) return !!schalter(HANDELN_SCHALTER) && !!schalter(ZWILLING_WOCHE_SCHALTER);
    return handelnAn() && zwillingWocheAn();
  } catch { return false; }
}

const GRUND_WORT = Object.freeze({ ...AUSNAHME_TEXT, [WOCHE_PRUEFEN_TEXT.PERSON_UNBEKANNT]: "nicht in den Stammdaten" });
const wort = (g) => GRUND_WORT[g] || String(g || "");

/**
 *  G1 — l'aperçu Zwilling de la cellule que `planSchreiben` écrirait.
 *  `null` quand la cellule n'est pas trouvée (le refus de `planSchreiben` le dira).
 */
export function zwillingVorschauTuer(ctx = {}) {
  return async function zwillingVorschau(args = {}) {
    if (!zwillingVorschauAn(ctx.schalter)) return null;
    const darf = fn(ctx.darf) ? ctx.darf : null;
    if (!darf) return null;
    const weeks = wert(ctx.weeks, []) || [];
    const stammdaten = wert(ctx.stammdaten, null);
    const r = planSchichtVorbereiten({
      weeks, anzeige: wert(ctx.anzeige, 0) || 0, args, stammdaten, darf,
      jetzt: fn(ctx.jetzt) ? ctx.jetzt() : undefined, zeileNeu: zeileNeuAn(),
    });
    if (!r || !r.ok || r.art === "tausch") return null;   // S2 23.12 : la simulation ne juge qu’une place ; un échange se dit « nicht gelesen »
    const week = weeks[r.wi];
    const b = week && Array.isArray(week.blocks) ? week.blocks[r.bi] : null;
    const kontext = simulationsKontext({
      block: r.bi, tag: r.tag, datum: r.iso || "", funktion: r.funktion,
      baustelle: (b && (b.titles || [])[r.tag]) || "", ersatz: r.name, ...(r.maId ? { ersatzMaId: r.maId } : {}),   // fix:homonyme_1222 lit l'id
    }, week);
    const sim = ersatzSimulieren({
      weeks, sd: stammdaten, kontext,
      verf: wert(ctx.verf, null), antraege: wert(ctx.antraege, null), dokumente: wert(ctx.dokumente, null),
      jetzt: fn(ctx.jetzt) ? ctx.jetzt() : null,
    });
    if (!sim || !sim.gelesen) return { gelesen: false, anzahl: null, gruende: [], unsicher: [], vorbehalt: [] };
    return {
      gelesen: true, anzahl: sim.anzahl,
      gruende: sim.konflikte.map((x) => wort(x.grund)),
      unsicher: sim.unsicher.map(wort),
      vorbehalt: (sim.vorbehalt || []).map((q) => String(q)),
    };
  };
}

/**
 *  ① Les portes du bureau. Clés éteintes : `tueren` lui-même. Allumées : une
 *  copie avec `arbzgVorschau` (clés ArbZG) et/ou `zwillingVorschau` (clés G1)
 *  en plus ; aucune autre porte ne change.
 */
export function mitArbzgTor(tueren, ctx = {}) {
  if (!tueren || typeof tueren !== "object") return tueren;
  const az = arbzgVorschauAn(ctx.schalter);
  const zw = zwillingVorschauAn(ctx.schalter); const pv = planVorabAn();   // SMART-FIN-1121 lot 3 (josan:plan_vorab_1121, AUS = rien de plus)
  if (!az && !zw && !pv) return tueren;
  return {
    ...tueren,
    ...(az ? { arbzgVorschau: arbzgVorschauTuer(ctx) } : null),
    ...(zw ? { zwillingVorschau: zwillingVorschauTuer(ctx) } : null), ...(pv ? { planVorab: planVorabTuer(ctx) } : null),
  };
}

/**
 *  ② La porte du Mitarbeiter. AUS (`josan.handeln`) : `{}`. EIN :
 *  `antragVorbereiten` ouvre le formulaire Urlaub (lecture seule : refus).
 */
export function antragTuer(ctx = {}, karte = null) {
  if (!handelnAn(karte) || !fn(ctx.oeffne)) return {};
  return {
    antragVorbereiten: async (args = {}) => {
      if (wert(ctx.nurLesen, false)) { const e = new Error("Nur lesen: hier wird kein Antrag gestellt."); e.code = "nur_lesen"; throw e; }
      const art = antragTuerArt(args, karte); if (!art) { const e = new Error("Dieses Formular kenne ich nicht."); e.code = "antrag_art_unbekannt"; throw e; }   // G3
      vorgabeSetzen(art, args); ctx.oeffne(art); return { ok: true, geoeffnet: antragArtenAn(karte) ? art : "urlaub", zeit: (args && args.zeit) || null };   // G3 : AUS josan.antrag_arten → au bit près comme avant
    },
  };
}

// ============================================================
//  G3 · 12.11.2026 — la porte ouvre le formulaire NOMMÉ (liste fermée).
//  AUS `josan.antrag_arten` : ce qu'elle faisait avant G3 (`args.art || "urlaub"`
//  passé à l'hôte, `geoeffnet: "urlaub"` rendu).
//  EIN : urlaub, krank, sonstige ; tout autre nom est refusé (rien n'est ouvert).
// ============================================================
export const ANTRAG_TUER_ARTEN = Object.freeze(["urlaub", "krank", "sonstige", "vorschuss"]);

export function antragTuerArt(args = {}, karte = null) {
  if (!antragArtenAn(karte)) return (args && args.art) || "urlaub";
  const a = String((args && args.art) || "urlaub").trim();
  return ANTRAG_TUER_ARTEN.includes(a) ? a : null;
}

// ============================================================
//  SMART-FIN-1121 · LOT 3 — LE REFUS DU PLAN, AVANT LE OUI.
//  « Plane … ein » montrait son brouillon, attendait le oui, et n'apprenait
//  qu'APRÈS que la Baustelle manquait, que la Schicht n'existait pas ce
//  jour-là, que la ligne n'était pas libre ou que le nom était inconnu :
//  seul `planSchreiben` jouait `planSchichtVorbereiten`.
//  Sous la clé NEUVE AUS read_from["josan:plan_vorab_1121"] === "an" (fiche
//  docs/schalter/josan-plan-vorab-1121.md), l'hôte offre `planVorab(args)` :
//  la MÊME fonction pure, le même contexte que l'aperçu ArbZG, rien d'écrit.
//  Elle rend `null` (cellule trouvée, ou rien à juger) ou
//  `{ ok: false, refus: { code, text }, gruende }`. Le brouillon (handeln.js)
//  en fait un contrôle « verweigert ». `planSchreiben` n'est PAS touché : il
//  reste le seul à écrire et rejoue sa lecture au oui.
// ============================================================
export const PLAN_VORAB_SCHALTER = "josan:plan_vorab_1121";
export function planVorabAn() {
  try { return schalterAn(PLAN_VORAB_SCHALTER) === true; } catch { return false; }
}
export function planVorabTuer(ctx = {}) {
  return async function planVorab(args = {}) {
    if (!planVorabAn()) return null;
    const darf = fn(ctx.darf) ? ctx.darf : null;
    if (!darf) return null;
    const r = planSchichtVorbereiten({
      weeks: wert(ctx.weeks, []) || [], anzeige: wert(ctx.anzeige, 0) || 0, args,
      stammdaten: wert(ctx.stammdaten, null), darf,
      jetzt: fn(ctx.jetzt) ? ctx.jetzt() : undefined, zeileNeu: zeileNeuAn(),
    });
    if (r && r.ok && r.patch && r.patch.funktion) return { ok: true, neueZeile: true, funktion: r.funktion };   // S2 24.12 : la carte dit qu'une ligne s'ajoute
    if (!r || r.ok || !r.refus) return null;
    return { ok: false, refus: { code: r.refus.code, text: r.refus.text }, gruende: Array.isArray(r.gruende) ? r.gruende.map((g) => String(g)) : [] };
  };
}
