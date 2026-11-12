// ============================================================
//  SMART JA5 · 12.11.2026 — LES PORTES DE L'HÔTE POUR « AGIR AVEC OUI »
//  (PLAN-SMART-1112 §5 JA5, sur la base de JA4 « porte ArbZG »).
//
//  Deux portes que l'hôte (App.jsx) pose dans `tueren` de l'assistant :
//
//  ① `mitArbzgTor(tueren, ctx)` — bureau (écran Josan-Assistent et tiroir) :
//     - `arbzgVorschau(args)` : l'aperçu ArbZG de la Schicht que l'assistant
//       veut écrire (même cellule que `planSchreiben` : planSchichtVorbereiten),
//       jugé par la porte de JA4 (`arbzgTor`, injectée par l'hôte) ;
//     - `planSchreiben(args)` enveloppé : une Schicht illégale n'est pas écrite
//       par l'assistant non plus (le Wochenplan à la main l'est déjà par JA4).
//     INTERRUPTEUR `josan.arbzg_tor` (celui de JA4) : AUS → `tueren` est rendu
//     TEL QUEL (le même objet) : au bit près comme avant.
//
//  ② `antragTuer(ctx)` — Mitarbeiter : `antragVorbereiten(args)` ouvre le
//     formulaire Urlaub ; la personne choisit le jour et envoie elle-même.
//     INTERRUPTEUR `josan.handeln` : AUS → `{}` (aucune porte de plus).
//
//  Rien n'est écrit ici : les portes jugent ou ouvrent ; l'écriture reste
//  celle de `planSchreibenTuer` et du formulaire.
// ============================================================
import { planSchichtVorbereiten } from "../../lib/assistent/planTuer.js";
import { handelnAn } from "./handeln.js";

const fn = (x) => typeof x === "function";
const wert = (x, d = null) => (fn(x) ? x() : x === undefined ? d : x);

/**
 *  L'aperçu ArbZG. Rend `null` quand rien n'est jugé (porte éteinte, pas de
 *  porte, cellule introuvable : `planSchreiben` dira alors son propre refus),
 *  sinon `{ urteil: "frei" | "hinweis" | "verweigert", grund }`.
 */
export function arbzgVorschauTuer(ctx = {}) {
  return async function arbzgVorschau(args = {}) {
    if (!fn(ctx.tor) || !wert(ctx.aktiv, false)) return null;
    const darf = fn(ctx.darf) ? ctx.darf : null;
    if (!darf) return null;
    const weeks = wert(ctx.weeks, []) || [];
    const r = planSchichtVorbereiten({
      weeks, anzeige: wert(ctx.anzeige, 0) || 0, args,
      stammdaten: wert(ctx.stammdaten, null), darf,
      jetzt: fn(ctx.jetzt) ? ctx.jetzt() : undefined,
    });
    if (!r || !r.ok) return null;
    const az = ctx.tor({ aktiv: true, week: weeks[r.wi], bi: r.bi, pi: r.pi, d: r.tag, feld: "gemeldet", wert: r.name, drole: wert(ctx.drole, null) });
    if (!az) return null;
    if (!az.erlaubt) return { urteil: "verweigert", grund: String(az.grund || "").split("\n").filter(Boolean).join(" ") };
    const u = az.pruefung && az.pruefung.urteil;
    return { urteil: u === "hinweis" ? "hinweis" : "frei", grund: null };
  };
}

/** Le refus levé par `planSchreiben` enveloppé (même forme que PLAN_REFUS). */
export const ARBZG_REFUS_CODE = "arbzg_verweigert";

/**
 *  ① Les portes du bureau. AUS (`ctx.aktiv()` faux) : `tueren` lui-même.
 *  EIN : une copie avec `arbzgVorschau`, et `planSchreiben` qui ne part que
 *  si l'aperçu ne refuse pas.
 */
export function mitArbzgTor(tueren, ctx = {}) {
  if (!tueren || typeof tueren !== "object" || !wert(ctx.aktiv, false) || !fn(ctx.tor)) return tueren;
  const arbzgVorschau = arbzgVorschauTuer(ctx);
  const aus = { ...tueren, arbzgVorschau };
  if (fn(tueren.planSchreiben)) {
    const schreiben = tueren.planSchreiben;
    aus.planSchreiben = async function planSchreiben(args = {}) {
      const v = await arbzgVorschau(args);
      if (v && v.urteil === "verweigert") {
        const err = new Error(v.grund || "Arbeitszeitgesetz: so nicht erlaubt.");
        err.code = ARBZG_REFUS_CODE;
        throw err;
      }
      return schreiben(args);
    };
  }
  return aus;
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
      ctx.oeffne((args && args.art) || "urlaub");
      return { ok: true, geoeffnet: "urlaub", zeit: (args && args.zeit) || null };
    },
  };
}
