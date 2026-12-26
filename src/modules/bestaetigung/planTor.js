// ============================================================
//  21.11.2026 · CONF2-1 — LA PORTE DU PLAN, DEVANT LA RÉPONSE.
//
//  `state:conf2` nomme une Schicht par sa POSITION (`b<bi>:t<d>:p<pi>`). La
//  Disposition renumérote (rangée effacée, Kasten dupliqué) ; une réponse
//  calculée AVANT et écrite APRÈS (écran pas encore relu, réponse hors ligne
//  rejouée par la file) portait l'ancienne clé : elle se perdait, ou se
//  posait sur la Schicht voisine.
//
//  Décision M6 (21.11) : les clés ne bougent pas. La porte relit la semaine
//  DU MAGASIN au moment d'écrire et retrouve l'Einsatz par la personne et
//  l'empreinte COMPLÈTE du geste (jour, heure de début et de fin, Baustelle,
//  Treffpunkt, fonction — l'heure compte ici, contrairement à
//  `gleicherFingerprint`, qui juge une confirmation déjà donnée). Elle rend
//  la clé DU MOMENT. Introuvable, ou deux candidates dont aucune à la clé du
//  geste : refus, rien d'écrit — jamais au hasard.
//
//  `einsatzAmPlan` est pure. `planTor` / `planTorWoche` font la relecture — en
//  « lecteur de fond » (`readWeek(tag, { basis: false })`, comme
//  notfallSakra) : la base de la fusion du plan ne bouge pas (leçon KW 42),
//  et rien n'est relu dans `wocheAblage.ablegen` (précédent du 20.11, n°428).
//  Aucune entrée existante de conf2 n'est réécrite : seul le geste qui arrive
//  est jugé. Sous l'interrupteur `bestaetigung:plan_tor_1121` (AUS : l'app
//  d'hier). Sans lecture FRAÎCHE de la semaine (hors ligne, lecture tombée ou
//  servie par le miroir, muette 4 s, semaine absente) ou sans empreinte, la
//  porte ne juge pas : le geste passe comme
//  hier, et la file hors ligne le représente à la porte au retour du réseau
//  (`conf2RejeuTor`, repository.js).
// ============================================================
import { weekEinsaetze, schnappschuss, normFeld } from "../../lib/woche.js";
import { clean, gleicherName } from "../../lib/format.js";
import { sKey, alleSchichtenVon } from "./logic.js";
import { tt } from "../../i18n.js";
import { sGetStand, sGet, gesteFrist } from "../../lib/storage.js";
import { planTorAn } from "./planTorSchalter.js";

export const PLAN_GEAENDERT_TEXT = "Der Plan wurde geändert — bitte neu ansehen";

const FELDER = ["d", "u", "b", "t", "f"];
const gleicherAbdruck = (a, b) => FELDER.every((f) => normFeld(f, a && a[f]) === normFeld(f, b && b[f]));
// Deux maId connus décident (homonymes, nom de cellule ≠ fiche) ; sinon le nom.
const selbePerson = (e, name, maId) => {
  const a = clean(maId || ""), b = clean(e.maId || "");
  return a && b ? a === b : gleicherName(e.name, name);
};

/** L'Einsatz du geste `{ name, maId, schichtKey, snap }` dans la semaine `week`.
 *  Rend `{ key, einsatz }` (la clé du moment), `{ refus: "fehlt" | "mehrdeutig" }`,
 *  ou `null` quand rien ne se juge (pas de semaine lisible, pas d'empreinte). */
export function einsatzAmPlan(week, { name, maId = null, schichtKey, snap } = {}) {
  if (!week || !week.monday || !Array.isArray(week.blocks) || !snap || !snap.d || !schichtKey) return null;
  const kandidaten = weekEinsaetze(week)
    .filter((e) => selbePerson(e, name, maId) && gleicherAbdruck(schnappschuss(e, week.monday), snap));
  // La clé du geste désigne encore cette Schicht : l'écran était juste.
  const hier = kandidaten.find((e) => sKey(e) === schichtKey);
  if (hier) return { key: schichtKey, einsatz: hier };
  if (kandidaten.length === 1) return { key: sKey(kandidaten[0]), einsatz: kandidaten[0] };
  return { refus: kandidaten.length ? "mehrdeutig" : "fehlt" };
}

/** La semaine du magasin, relue en lecteur de fond. `undefined` : illisible. */
//  R2 (M6, 21.11) : la porte ne juge QUE sur une lecture FRAÎCHE. `sGetStand`
//  dit si la lecture est tombée (`gefallen` : le miroir a servi) : alors la
//  porte ne juge pas — un miroir plus vieux que l'écran ferait changer une clé
//  juste. La lecture fraîche rafraîchit le miroir ; `readWeek` rend ensuite la
//  semaine (tables rapprochées pour la Disposition, copie KV pour le compte
//  Mitarbeiter, qui n'a pas le droit de lire les tables).
//  R3 : la lecture est bornée — muette PLAN_TOR_FRIST_MS, le geste passe comme hier.
export const PLAN_TOR_FRIST_MS = 4000;
async function planWocheFrisch(tag) {
  const { gefallen } = await sGetStand("plan:week:" + tag, null);
  if (gefallen) return undefined;
  const { planungRepository } = await import("../../data/repositories/planung.js");
  return await planungRepository.readWeek(tag, { basis: false });
}
export async function planWocheLesen(tag) {
  const frist = gesteFrist(PLAN_TOR_FRIST_MS);   // Z3 26.12 : schwaches Netz, und wer die App schließt, wartet nicht (netz:nicht_warten_1226)
  try {
    return await Promise.race([
      planWocheFrisch(tag).catch(() => undefined),
      frist.p.then(() => undefined),
    ]);
  } catch { return undefined; } finally { frist.aus(); }
}

// HF 29.11 — LE RÉGIME DE LA COPIE. La Dispo change une Schicht après l'envoi sans
// renvoyer : le Mitarbeiter voit CE QU'IL A REÇU (weltFuerMa, « kopie ») et la case
// reste confirmable (zelleBestaetigbar). La semaine BRUTE ne porte plus l'empreinte
// reçue : « fehlt », refus — et il retombait sur la même copie à chaque essai. Quand la
// semaine brute ne retrouve pas le geste d'un Mitarbeiter, on le cherche dans SA vue
// (state:wa, comme l'app) ; retenu seulement à une position où il est dans la semaine
// brute (jamais la rangée « verlassen » reconstituée en fin de Kasten). Rien d'autre ne
// change : l'ambiguïté refuse toujours, la procuration juge le brut, illisible = refus d'hier.
async function maSichtWoche(week, name) {
  try {
    const { weltFuerMa } = await import("../einsatzsteuerung/planSenden.js");
    const wa = await sGet("state:wa", {});
    const w = weltFuerMa({ weeks: [week] }, name, wa && typeof wa === "object" ? wa : {});
    return (w && w.weeks && w.weeks[0]) || null;
  } catch { return null; }
}
export async function inDerMaSicht(week, g, r) {
  if (!r || r.refus !== "fehlt" || !week || !g || !g.name) return r;
  const sicht = await maSichtWoche(week, g.name);
  if (!sicht || sicht === week) return r;
  const r2 = einsatzAmPlan(sicht, g);
  if (!r2 || r2.refus) return r;
  const roh = weekEinsaetze(week).find((e) => sKey(e) === r2.key && selbePerson(e, g.name, g.maId || null));
  return roh ? { key: r2.key, einsatz: roh, ausKopie: true } : r;
}

// La procuration (Einsatzleitung, Tausch) écrit parfois AVANT le plan : une
// Schicht introuvable ne la refuse pas — elle passe comme hier. L'ambiguïté,
// elle, refuse pour tous.
const refusGilt = (r, stellvertretend) => !!(r && r.refus) && !(stellvertretend && r.refus === "fehlt");

/** La porte de la réponse unitaire : rend les arguments, clé du moment
 *  comprise, ou lève « Der Plan wurde geändert — bitte neu ansehen ». */
export async function planTor(args) {
  if (!planTorAn() || !args || !args.tag || !args.schichtKey || !args.snap) return args;   // AUS : l'app d'hier
  const week = await planWocheLesen(args.tag);
  let r = einsatzAmPlan(week, args);
  if (!args.stellvertretend) r = await inDerMaSicht(week, args, r);   // HF 29.11 : la copie reçue
  if (!r) return args;
  if (refusGilt(r, args.stellvertretend)) throw new Error(tt(PLAN_GEAENDERT_TEXT));
  if (r.refus || r.key === args.schichtKey) return args;
  return { ...args, schichtKey: r.key,
    ...(args.alleSchichten ? { alleSchichten: alleSchichtenVon(week, args.name, args.maId || null) } : {}),
    ...(args.ziel ? { ziel: { ...args.ziel, bi: r.einsatz.block, tag: r.einsatz.tag } } : {}) };
}

/** La même porte pour « Ganze Woche bestätigen » : chaque Schicht signée est
 *  retrouvée ; une seule introuvable ou ambiguë refuse la semaine entière. */
export async function planTorWoche(args) {
  const faellige = (args && args.faellige) || [];
  if (!planTorAn() || !args || !args.tag || !faellige.some((f) => f && f.snap)) return args;
  const week = await planWocheLesen(args.tag);
  let bewegt = false;
  const urteile = await Promise.all(faellige.map(async (f) => {
    if (!f || !f.snap) return null;
    const g = { name: args.name, maId: f.maId || args.maId || null, schichtKey: f.schichtKey, snap: f.snap };
    const r = einsatzAmPlan(week, g);
    return args.stellvertretend ? r : inDerMaSicht(week, g, r);   // HF 29.11 : la copie reçue
  }));
  const neu = faellige.map((f, i) => {
    const r = urteile[i];
    if (!r) return f;
    if (refusGilt(r, args.stellvertretend)) throw new Error(tt(PLAN_GEAENDERT_TEXT));
    if (r.refus || r.key === f.schichtKey) return f;
    bewegt = true;
    return { ...f, schichtKey: r.key };
  });
  if (!bewegt) return args;
  return { ...args, faellige: neu,
    ...(args.alleSchichten ? { alleSchichten: alleSchichtenVon(week, args.name, args.maId || null) } : {}) };
}
