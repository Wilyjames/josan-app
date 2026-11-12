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
//  Rien n'est écrit ici : les portes jugent ou ouvrent.
// ============================================================
import { planSchichtVorbereiten } from "../../lib/assistent/planTuer.js";
import { ARBZG_STRENG, ARBZG_AUSNAHME_RECHT } from "../../lib/arbzgSchreiben.js";
import { schalterAn } from "../../data/backendFlag.js";
import { hatRecht } from "../../lib/rechte.js";
import { arbzgZelle } from "./arbzgZelle.js";
import { JOSAN_SCHALTER, josanSchalterAn } from "./josanSchalter.js";
import { handelnAn, antragArtenAn } from "./handeln.js";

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
      jetzt: fn(ctx.jetzt) ? ctx.jetzt() : undefined,
    });
    if (!r || !r.ok) return null;
    // `recht: () => false` : l'aperçu juge même pour qui a le droit d'exception —
    // l'assistant ne pose pas d'exception, il ne doit donc pas laisser passer.
    const z = arbzgZelle({ week: weeks[r.wi], bi: r.bi, pi: r.pi, d: r.tag, feld: "gemeldet", wert: r.name,
      drole: null, schalter: ctx.schalter || null, recht: () => false });
    if (!z || z.erlaubt) return { urteil: "frei", grund: null };
    const drole = wert(ctx.drole, null);
    const darfAusnahme = !!drole && (ctx.recht || hatRecht)(ARBZG_AUSNAHME_RECHT, drole);
    return { urteil: "verweigert", grund: darfAusnahme ? `${z.grund} ${AUSNAHME_HINWEIS}` : z.grund };
  };
}

/**
 *  ① Les portes du bureau. Clés éteintes : `tueren` lui-même. Allumées : une
 *  copie avec `arbzgVorschau` en plus ; aucune autre porte ne change.
 */
export function mitArbzgTor(tueren, ctx = {}) {
  if (!tueren || typeof tueren !== "object" || !arbzgVorschauAn(ctx.schalter)) return tueren;
  return { ...tueren, arbzgVorschau: arbzgVorschauTuer(ctx) };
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
      ctx.oeffne(art); return { ok: true, geoeffnet: antragArtenAn(karte) ? art : "urlaub", zeit: (args && args.zeit) || null };   // G3 : AUS josan.antrag_arten → au bit près comme avant
    },
  };
}

// ============================================================
//  G3 · 12.11.2026 — la porte ouvre le formulaire NOMMÉ (liste fermée).
//  AUS `josan.antrag_arten` : ce qu'elle faisait avant G3 (`args.art || "urlaub"`
//  passé à l'hôte, `geoeffnet: "urlaub"` rendu).
//  EIN : urlaub, krank, sonstige ; tout autre nom est refusé (rien n'est ouvert).
// ============================================================
export const ANTRAG_TUER_ARTEN = Object.freeze(["urlaub", "krank", "sonstige"]);

export function antragTuerArt(args = {}, karte = null) {
  if (!antragArtenAn(karte)) return (args && args.art) || "urlaub";
  const a = String((args && args.art) || "urlaub").trim();
  return ANTRAG_TUER_ARTEN.includes(a) ? a : null;
}
