// ============================================================
//  24.12.2026 · T3, lot 4a (SMART-ZWILLING-TIEF-1224 ; avis de SRV2, prets/SRV2-NACHT-SERVEUR.md) — LE PARTAGE.
//  Le premier bureau ouvert calcule ; le serveur garde le résultat pour tous ceux qui voient le Wochenplan. Aucun calcul au serveur.
//  Ce qui est partagé est ce que l'appareil gardait déjà pour lui (merken.js) : comptes et empreintes, sans nom, sans geste, sans phrase.
//  La phrase est refaite ici, à partir des comptes (probeSatz) : le même texte que celui du calcul.
//  Portes : zwilling_nacht_probe_lesen / _schreiben (migration 20261224008800). Clé zwilling:nacht_teilen_1224 AUS, porte absente,
//  refus : null ou false, jamais une erreur vers l'écran.
// ============================================================
import { nachtTeilenAn } from "./schalter.js";

async function rpcEcht(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
export const heuteVon = (ms) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
const zahlen = (m) => JSON.stringify([m && m.zahl ? ["bereit", "hand", "teil", "ohne", "ruhig"].map((k) => m.zahl[k] || 0) : null,
  (m && Array.isArray(m.plaene) ? m.plaene : []).map((p) => [p.art, p.id, p.zustand, p.plan || ""]).sort()]);
/** Deux résultats disent-ils la même chose (comptes et empreintes) ? */
export const gleichGeteilt = (a, b) => !!a && !!b && a.tag === b.tag && zahlen(a) === zahlen(b);

/** Le résultat partagé pour `tag`, à la forme du souvenir de l'appareil (merken.js) ; null : éteint, absent, refusé. */
export async function geteiltLesen(tag, { rpc = rpcEcht, jetzt = Date.now(), an = nachtTeilenAn } = {}) {
  if (!an() || !tag) return null;
  try {
    const r = await rpc("zwilling_nacht_probe_lesen", { p_tag: tag }), m = r && r.an === true ? r.merk : null;
    if (!m || m.tag !== tag || !m.zahl || !Array.isArray(m.plaene)) return null;
    const g = m.geprueft || {}, von = (g.person || 0) + (g.fahrzeug || 0) + (g.haus || 0), um = Date.parse(r.gerechnet_am);
    const { probeSatz } = await import("./probe.js");
    return { v: 1, heute: m.heute, tag, um: Number.isFinite(um) ? um : jetzt, zahl: m.zahl, geprueft: g, plaene: m.plaene, satz: probeSatz({ zahl: m.zahl, von, tag, heute: heuteVon(jetzt) }), geteilt: true };
  } catch (e) { console.warn("[nacht-probe] geteiltes Ergebnis nicht gelesen", e); return null; }
}

/** Pose le résultat de cet appareil pour tous, seulement s'il dit autre chose que `schon` (le résultat partagé lu avant). → true : écrit. */
export async function geteiltSchreiben(merk, { rpc = rpcEcht, schon = null, an = nachtTeilenAn } = {}) {
  if (!an() || !merk || !merk.tag || gleichGeteilt(schon, merk)) return false;
  try {
    const r = await rpc("zwilling_nacht_probe_schreiben", { p_tag: merk.tag, p_merk: { tag: merk.tag, zahl: merk.zahl, geprueft: merk.geprueft, plaene: merk.plaene } });
    return !!(r && r.gespeichert === true);
  } catch (e) { console.warn("[nacht-probe] Ergebnis nicht geteilt", e); return false; }
}
