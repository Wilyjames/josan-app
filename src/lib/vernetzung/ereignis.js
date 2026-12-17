// ============================================================
//  VERNETZUNG V7 (17.12.2026, B5) — L'ÉVÉNEMENT DE FIN DEVIENT UN DÉPART : UN MELDER QUI LANCE LES SUITES.
//  Clé vernetzung:ereignis_1217, avec la maîtresse et les exécuteurs (V5). Clé AUS : rien n'est lu, rien n'est appelé (null).
//  ereignisMelden({ art, ref, ablauf, ausgeloestVon }) : l'Ablauf `ablauf` vient d'émettre son signal de fin (référence
//  `ref`, sorte `art`). Pour chaque suite du registre (ereignisse.gen.js, généré du catalogue unique) :
//    · paie → rien (V11) ;
//    · sinon, le premier pas de la suite passe par l'exécuteur commun stufeHandeln, avec ausgeloestVon = l'Ablauf qui
//      finit (l'héritage de V4 s'applique) : ≥ 4 démarré (ordre avec délai d'Einspruch), 3 demandé (attend le Ja),
//      2 proposé (brouillon), 1 signal, 0 rien. Le geste plafonne comme partout (gesten.js) ; le serveur revérifie.
//    · une suite dont le domaine n'est pas branché (clé de domaine AUS, geste pas chargé) : « ohne_geste », rien ne part.
//  Le journal serveur (vernetzung_ereignis_melden, migration 20261217120600, écrite) garde le signal et ce que chaque suite
//  en a fait ; s'il manque (migration pas encore appliquée), le départ côté client n'en dépend pas.
//  ablaufEndeMelden(auftrag) : appelé par ausfuehren.js après un ordre exécuté ; il ne signale que si le pas de l'ordre est
//  le DERNIER de son Ablauf (le signal de fin).
// ============================================================
import { ENDE, FOLGEN_ROH } from "./ereignisse.gen.js";
import { ereignisAn } from "./leser.js";
import { gestenAlle } from "./gesten.js";
import { stufeHandeln, AUFTRAG_PORTEN } from "./ausfuehren.js";
import { laufQuellen } from "./lauf.js";

const txt = (v) => (v == null ? "" : String(v).trim());
async function rpc(name, args) {
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc(name, args);
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}
/** Le journal serveur (bancs : une fonction de même forme). */
export const EREIGNIS_JOURNAL = (a) => rpc("vernetzung_ereignis_melden", a);

/** Les suites d'un Ablauf : [{ nach, schritt, paie }]. */
export function folgenVon(ablauf) {
  return (FOLGEN_ROH[txt(ablauf)] || []).map(([nach, schritt, paie]) => ({ nach, schritt, paie: paie === 1 }));
}
/** Les prédécesseurs dont le signal de fin lance cet Ablauf (« EREIGNISSE » de la spécification). */
export function ereignisseFuer(ablauf) {
  const z = txt(ablauf);
  return Object.keys(FOLGEN_ROH).filter((a) => FOLGEN_ROH[a].some(([n]) => n === z)).sort();
}
/** Vrai si `schritt` est le dernier pas de `ablauf` et que l'Ablauf a une suite. */
export function istEnde(ablauf, schritt) { const a = txt(ablauf); return !!a && Object.prototype.hasOwnProperty.call(ENDE, a) && ENDE[a] === txt(schritt); }

const TUN = Object.freeze({ nichts: "nichts", signal: "signal", vorschlag: "vorschlagen", wartet_ja: "fragen", einspruch_frist: "starten" });
/** Le mot de la spécification pour un niveau : ≥ 4 starten · 3 fragen · 2 vorschlagen · 1 signal · 0 nichts. */
export function folgeTun(stufe) {
  const n = Number(stufe);
  if (!Number.isFinite(n) || n <= 0) return "nichts";
  return n >= 4 ? "starten" : n === 3 ? "fragen" : n === 2 ? "vorschlagen" : "signal";
}

/**
 * Le signal de fin d'un Ablauf. Jamais d'exception.
 * @returns {Promise<null | { lief: false, grund: string } | { lief: true, folgen: Array<{ folge, tun, stufe }>, journal: object|null }>}
 */
export async function ereignisMelden({ art, ref, ablauf, ausgeloestVon = null } = {}, porten = AUFTRAG_PORTEN, journal = EREIGNIS_JOURNAL) {
  if (!ereignisAn()) return null;
  const a = txt(ablauf); const r = txt(ref); const t = txt(art);
  if (!a || !r || !t) return { lief: false, grund: "eingabe" };
  let j;
  try { j = await journal({ p_art: t, p_ref: r, p_ablauf: a, p_ausgeloest_von: txt(ausgeloestVon) || null }); } catch { j = null; }
  const quellen = laufQuellen();
  const folgen = [];
  for (const f of folgenVon(a)) {
    if (f.paie) { folgen.push({ folge: f.nach, tun: "paie", stufe: 0 }); continue; }
    const g = gestenAlle().find((x) => x.ablauf === f.nach && x.schritt === f.schritt);
    if (!g) { folgen.push({ folge: f.nach, tun: "ohne_geste", stufe: null }); continue; }
    const h = await stufeHandeln({ geste: g.id, ablauf: f.nach, schritt: f.schritt, ausgeloestVon: a,
      schluessel: `ereignis:${a}:${r}:${f.nach}`.slice(0, 300), ctx: { ereignis: { art: t, ref: r, von: a } } }, quellen, porten);
    folgen.push({ folge: f.nach, tun: h.lief ? (TUN[h.effekt] || h.effekt) : `nicht:${h.grund}`, stufe: h.stufe ?? null });
  }
  return { lief: true, folgen, journal: j && !j.fehler ? j : null };
}

/** Après un ordre exécuté (ausfuehren.js) : signale la fin de son Ablauf si son pas est le dernier. */
export async function ablaufEndeMelden(auftrag, porten = AUFTRAG_PORTEN, journal = EREIGNIS_JOURNAL) {
  if (!ereignisAn() || !auftrag || !istEnde(auftrag.ablauf, auftrag.schritt)) return null;
  return ereignisMelden({ art: "ablauf_ende", ref: `auftrag:${txt(auftrag.id)}`, ablauf: auftrag.ablauf }, porten, journal);
}
