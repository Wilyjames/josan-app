// ============================================================
//  08.11.2026 · MA-DESIGN-2b (jeton A) — LE MONDE « PALETTE » VERSÉ DANS LE MAGASIN.
//
//  DEV seulement, monde palette seulement (?dev=ma&welt=palette) : App.jsx l'appelle en fin de
//  chargeur démo, APRÈS les seedeDemo*, par un import dynamique gardé `import.meta.env.DEV &&
//  d.paletteWelt` — le build de production l'élimine (banc scripts/maquette/seed-prod-banc.mjs).
//
//  Le chargeur ne pose dans l'état React qu'une liste fixe de `demoStates` (VOM_LADER) ; les autres
//  clés que les écrans lisent dans le magasin (conf2, zeitbefunde, fahrgemeinschaften, …) restaient
//  vides, et seedeDemoBestaetigung écrasait state:conf2. Générique : toute clé de `d.demoStates`
//  hors VOM_LADER va dans `state:<clé>` ; `urlaubKonto` se fond dans state:verwaltung.
//  (stammdaten.* : posé par le fragment à l'assemblage, puisque l'écran reçoit stammdaten avant.)
// ============================================================
import { sGet, sSet } from "../../lib/storage.js";
import { VERWALTUNG_KEY } from "../verwaltung/repository.js";
import { baustelleKonvId, baustelleFadenGruppen, abteilungKonvId } from "../chat/logic.js";
import { CHAT_KONV_KEY } from "../chat/repository.js";
import { weekEinsaetze } from "../../lib/woche.js";

/** Les clés que le chargeur d'App.jsx pose lui-même (setXxxS(S.xxx)) : on n'y touche pas. */
export const VOM_LADER = Object.freeze(["antraege", "anwesen", "brett", "brettack", "conf", "dispomsgs", "dispoprofiles",
  "finanzen", "fuelwk", "hinweise", "ist", "ln", "msgs", "psaq", "qualis", "rechnreg", "showroom", "verf", "wa"]);
/** Clés que le chargeur pose dans l'état React SEULEMENT, mais que des lecteurs relisent au magasin
 *  (state:antraege : Urlaub « verdrängt », Verwaltung) : versées aussi, valeur identique. */
export const AUCH_MAGAZIN = Object.freeze(["antraege", "ln"]);   // ln : le magasin state:ln (useMaLnOffen, lnRepository) — le chargeur ne pose que l'état React
/** Clés du monde qui vivent dans les stammdaten (posées à l'assemblage), jamais dans un `state:`. */
export const STAMMDATEN = Object.freeze(["vertragsWochenstunden"]);
/** Clé du monde → (magasin, fusion). */
const SONDER = {
  urlaubKonto: { key: VERWALTUNG_KEY, mit: (alt, v) => ({ ...(alt || {}), urlaubKonto: { ...((alt && alt.urlaubKonto) || {}), ...v } }) },
  // state:fahrgemeinschaften (fahrgemeinschaftenRepository, lu par Heute, Plan, Profil) : FUSION par id — la Fahrt du
  // lundi (MA-14 fährt, semis demoWeltRest de 1b) et celle du mercredi (MA-13 fährt, Plan) cohabitent.
  fahrgemeinschaften: { key: "state:fahrgemeinschaften", mit: (alt, v) => {
    const vorher = (alt && Array.isArray(alt.fahrgemeinschaften)) ? alt.fahrgemeinschaften : [];
    const neu = (v && Array.isArray(v.fahrgemeinschaften)) ? v.fahrgemeinschaften : [];
    const ids = new Set(neu.map((x) => x && x.id));
    return { ...(alt || {}), ...(v || {}), fahrgemeinschaften: [...vorher.filter((x) => !(x && ids.has(x.id))), ...neu] };
  } },
};

/** Le Schicht-Chat du monde (seedPalette.chat.js) : le fil de la Schicht `baustelle` du jour `tag` de la semaine
 *  du `montag`, sur le Kasten CANONIQUE (chat/logic.js, n°485), comme maBaustellen le lit. Messages ajoutés une fois. */
export function schichtChatEintrag(d, v) {
  if (!v || !Array.isArray(v.messages)) return null;
  const w = (d.weeks || []).find((x) => x && x.monday && String(new Date(x.monday).toDateString()) === new Date(`${v.montag}T00:00:00`).toDateString());
  if (!w) return null;
  const e = weekEinsaetze(w).find((x) => x && x.tag === v.tag && String(x.baustelle || "").includes(v.baustelle));
  if (!e) return null;
  const kb = baustelleFadenGruppen(w).kanon.get(e.block);
  const key = CHAT_KONV_KEY(baustelleKonvId(w.tag, kb == null ? e.block : kb));
  return [key, (alt) => {
    const vorher = (alt && Array.isArray(alt.messages)) ? alt.messages : [];
    const ids = new Set(vorher.map((m) => m && m.id));
    return { ...(alt || {}), messages: [...vorher, ...v.messages.filter((m) => !ids.has(m.id))] };
  }];
}

/** Le fil d'Abteilung du monde (seedPalette.chat.js) : la même clé que meineAbteilungsFaeden la lit. */
export function abteilungChatEintrag(v) {
  if (!v || !Array.isArray(v.messages) || !v.abteilung || !v.name) return null;
  const konvId = abteilungKonvId(v.abteilung, v.name);
  if (!konvId) return null;
  return [CHAT_KONV_KEY(konvId), (alt) => {
    const vorher = (alt && Array.isArray(alt.messages)) ? alt.messages : [];
    const ids = new Set(vorher.map((m) => m && m.id));
    return { ...(alt || {}), messages: [...vorher, ...v.messages.filter((m) => !ids.has(m.id))] };
  }];
}

/** Le plan de versement, pur : [[clé du magasin, (ancien) => nouveau]]. */
export function versenPlan(d) {
  if (!d || !d.paletteWelt || !d.demoStates) return [];
  const plan = [];
  for (const [k, v] of Object.entries(d.demoStates)) {
    if ((VOM_LADER.includes(k) && !AUCH_MAGAZIN.includes(k)) || STAMMDATEN.includes(k) || v == null) continue;
    if (k === "schichtChat") { const e = schichtChatEintrag(d, v); if (e) plan.push(e); continue; }
    if (k === "abteilungChat") { const e = abteilungChatEintrag(v); if (e) plan.push(e); continue; }
    const s = SONDER[k];
    plan.push(s ? [s.key, (alt) => s.mit(alt, v)] : [k.startsWith("chat:") ? k : "state:" + k, () => v]);   // B1-r5 : les clés « chat:… » (chat:konv:<id>, lues telles quelles par chatRepository) sont la clé du magasin ; toute autre clé reste state:<clé>
  }
  return plan;
}

/** Verse le monde palette dans le magasin. Rend les clés écrites. */
export async function paletteVersen(d, { lies = sGet, schreib = sSet } = {}) {
  const geschrieben = [];
  for (const [key, neu] of versenPlan(d)) {
    try { await schreib(key, neu(await lies(key, null))); geschrieben.push(key); }
    catch (e) { console.warn("[palette] versen", key, e); }
  }
  return geschrieben;
}
