// ============================================================
//  VERNETZUNG V7 (17.12.2026, B5) — L'ÉVÉNEMENT DE FIN DEVIENT UN DÉPART : UN MELDER QUI LANCE LES SUITES.
//  Clé vernetzung:ereignis_1217, avec la maîtresse et les exécuteurs (V5). Clé AUS : rien n'est lu, rien n'est appelé (null).
//  ereignisMelden({ art, ref, ablauf, ausgeloestVon }) : l'Ablauf `ablauf` vient d'émettre son signal de fin (référence
//  `ref`, sorte `art`). Pour chaque suite du registre (ereignisse.gen.js, généré du catalogue unique) :
//    · paie → rien (V11) ;
//    · sinon, le premier pas de la suite passe par l'exécuteur commun stufeHandeln, avec ausgeloestVon = l'Ablauf qui
//      finit (l'héritage de V4 s'applique) : ≥ 4 démarré (ordre avec délai d'Einspruch), 3 demandé (attend le Ja),
//      2 proposé (brouillon), 1 signal, 0 rien. Le geste plafonne comme partout (gesten.js) ; le serveur revérifie.
//    · une suite « kreis » (elle revient vers son déclencheur par le catalogue) : plafonnée à 3, jamais seule — sinon un
//      niveau 4 avec exécuteurs tournerait sans fin ;
//    · une suite dont le domaine n'est pas branché (clé de domaine AUS, geste pas chargé) : « ohne_geste », rien ne part.
//  Le journal serveur (vernetzung_ereignis_melden, migration 20261217120600, écrite) garde le signal et ce que chaque suite
//  en a fait ; s'il manque (migration pas encore appliquée), le départ côté client n'en dépend pas.
//  ablaufEndeMelden(auftrag) : appelé par ausfuehren.js après un ordre exécuté ; il ne signale que si le pas de l'ordre est
//  le DERNIER de son Ablauf (le signal de fin).
// ============================================================
import { ENDE, FOLGEN_ROH } from "./ereignisse.gen.js";
import { FOLGEN_V8, ENDE_V8, KETTENENDE } from "./luecken.gen.js";   // V8 · socle (clés vernetzung:luecken_<domaine>_1217)
import { ereignisAn, lueckenAn } from "./leser.js";
import { gestenAlle } from "./gesten.js";
import { stufeHandeln, AUFTRAG_PORTEN } from "./ausfuehren.js";
import { vorabRpc, REGEL } from "../refusVorab1218.js";
import { anfrageQuellen, wirkungAn } from "./lauf.js";
import { angabenAn, fehlendeAngaben, hebtAuf } from "./angaben1225.js";

const txt = (v) => (v == null ? "" : String(v).trim());
/** LOT 55 : les champs simples d'un objet (nombre, texte, booléen, null) — ce qu'un brouillon peut porter. */
const einfach = (o) => (o && typeof o === "object" && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).filter(([k, v]) => k !== "ereignis" && (v === null || ["number", "string", "boolean"].includes(typeof v)))) : {});
async function rpc(name, args) {
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await vorabRpc(name, REGEL.BUERO, () => supabase.rpc(name, args));   // SRV1 : le journal est une porte du bureau (zwilling_regler_garde)
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}
/** Le journal serveur (bancs : une fonction de même forme). */
export const EREIGNIS_JOURNAL = (a) => rpc("vernetzung_ereignis_melden", a);

/** Les suites d'un Ablauf : [{ nach, schritt, paie }]. */
export function folgenVon(ablauf) {
  const a = txt(ablauf);
  const katalog = (FOLGEN_ROH[a] || []).map(([nach, schritt, paie, kreis]) => ({ nach, schritt, paie: paie === 1, kreis: kreis === 1 }));
  // V8 : les suites ajoutées par un trou E1, seulement sous la clé du domaine du trou (jamais paie, jamais « kreis » : le
  // générateur écarte toute suite qui refermerait une boucle)
  const v8 = (FOLGEN_V8[a] || []).filter(([, , d]) => lueckenAn(d)).map(([nach, schritt, d]) => ({ nach, schritt, paie: false, kreis: false, luecke: d }));
  return [...katalog, ...v8];
}
/** V8 : vrai si la fin de chaîne de cet Ablauf est confirmée (trou E4) et que la clé de son domaine est AN. */
export function kettenende(ablauf) { const d = KETTENENDE[txt(ablauf)]; return !!d && lueckenAn(d); }
/** Les prédécesseurs dont le signal de fin lance cet Ablauf (« EREIGNISSE » de la spécification). */
export function ereignisseFuer(ablauf) {
  const z = txt(ablauf);
  return Object.keys(FOLGEN_ROH).filter((a) => FOLGEN_ROH[a].some(([n]) => n === z)).sort();
}
/** Vrai si `schritt` est le dernier pas de `ablauf` et que l'Ablauf a une suite. */
export function istEnde(ablauf, schritt) {
  const a = txt(ablauf); if (!a) return false;
  if (Object.prototype.hasOwnProperty.call(ENDE, a)) return ENDE[a] === txt(schritt);
  return Object.prototype.hasOwnProperty.call(ENDE_V8, a) && ENDE_V8[a] === txt(schritt) && folgenVon(a).length > 0;   // V8, sous la clé
}

/** Une suite « kreis » (elle revient vers son déclencheur) ne part jamais seule : au plus 3, un Ja humain casse la boucle. */
export const KREIS_DECKEL = 3;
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
export async function ereignisMelden({ art, ref, ablauf, ausgeloestVon = null, objekt = null } = {}, porten = AUFTRAG_PORTEN, journal = EREIGNIS_JOURNAL) {   // LOT 55 : `objekt` = les champs simples de l'objet qui vient de finir (la suite agit sur lui)
  if (!ereignisAn()) return null;
  const a = txt(ablauf); const r = txt(ref); const t = txt(art);
  if (!a || !r || !t) return { lief: false, grund: "eingabe" };
  let j;
  try { j = await journal({ p_art: t, p_ref: r, p_ablauf: a, p_ausgeloest_von: txt(ausgeloestVon) || null }); } catch { j = null; }
  const quellen = anfrageQuellen();   // 24.12 : le compte du serveur (lauf.js)
  const folgen = [];
  for (const f of folgenVon(a)) {
    if (f.paie && !wirkungAn("lohn")) { folgen.push({ folge: f.nach, tun: "paie", stufe: 0 }); continue; }   // LOT 54 : clé vernetzung:wirkung_lohn_1217 AN → la suite de paie part comme les autres
    const g = gestenAlle().find((x) => x.ablauf === f.nach && x.schritt === f.schritt);
    if (!g) { folgen.push({ folge: f.nach, tun: "ohne_geste", stufe: null }); continue; }
    if (angabenAn() && hebtAuf(a, g.id)) { folgen.push({ folge: f.nach, tun: "hebt_auf", stufe: null }); continue; }
    const fehlt = angabenAn() ? fehlendeAngaben(g, { ...einfach(objekt), ereignis: { art: t, ref: r, von: a } }) : [];   // vernetzung:angaben_1225 (AUS : rien) : une suite sans ses données ne laisse pas d'ordre vide
    if (fehlt.length) { folgen.push({ folge: f.nach, tun: "ohne_angaben", stufe: null, fehlt }); continue; }
    const h = await stufeHandeln({ geste: g.id, ablauf: f.nach, schritt: f.schritt, ausgeloestVon: a,
      schluessel: `ereignis:${a}:${r}:${f.nach}`.slice(0, 300), ctx: { ...einfach(objekt), ereignis: { art: t, ref: r, von: a } },
      deckel: f.kreis ? KREIS_DECKEL : null }, quellen, porten);
    folgen.push({ folge: f.nach, tun: h.lief ? (TUN[h.effekt] || h.effekt) : `nicht:${h.grund}`, stufe: h.stufe ?? null });
  }
  return { lief: true, folgen, journal: j && !j.fehler ? j : null };
}

/** Après un ordre exécuté (ausfuehren.js) : signale la fin de son Ablauf si son pas est le dernier. */
export async function ablaufEndeMelden(auftrag, porten = AUFTRAG_PORTEN, journal = EREIGNIS_JOURNAL) {
  if (!ereignisAn() || !auftrag || !istEnde(auftrag.ablauf, auftrag.schritt)) return null;
  return ereignisMelden({ art: "ablauf_ende", ref: `auftrag:${txt(auftrag.id)}`, ablauf: auftrag.ablauf,
    objekt: { ...einfach(auftrag.entwurf), ...einfach(auftrag.ergebnis) } }, porten, journal);   // LOT 55 : la suite reçoit l'objet (brouillon + résultat de l'ordre fini)
}
