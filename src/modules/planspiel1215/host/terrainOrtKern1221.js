// ============================================================
//  PLANSPIEL · L9 — les calculs de « Terrain und Telefon » SANS écran (sortis mot pour mot de TerrainOrt1221.jsx, 23.12.2026).
//  Raison : « Mein Weg » (app Mitarbeiter) n'a besoin que d'eux ; par le .jsx il atteignait les écrans V2 du Büro
//  (banc scripts/c2-sicht-ma-tete/inventar.test.mjs). Lecture seule ; rien n'est chargé avant l'appel.
// ============================================================
let vueReelle = null, vueReelleP = null;
/** Charge la lecture réelle (import() dynamique : seulement sous la clé AN). */
export function vueReelleLaden() {
  if (!vueReelleP) {
    vueReelleP = Promise.all([import("../../v2/anschluss/appStand.js"), import("../../v2/ansicht/terrain/maEcht.js"), import("../../../lib/schichtKern.js")])
      .then(([a, e, k]) => (vueReelle = { appStand: a.appStand, appStandAbonnieren: a.appStandAbonnieren, wochenUmHeute: e.wochenUmHeute, schichtenAusWoche: e.schichtenAusWoche,
        ohneAbwesenheit: e.ohneAbwesenheit, weekEinsaetzeOhnePaie: k.weekEinsaetzeOhnePaie, alleSchichtenVonKern: k.alleSchichtenVonKern, wochenStatusOhnePaie: k.wochenStatusOhnePaie }));
    vueReelleP.catch(() => { vueReelleP = null; });
  }
  return vueReelleP;
}
export const vueReelleStand = () => vueReelle;
export const personKey = (p) => (p.maId ? `id:${p.maId}` : `n:${p.name}`);
/** Les personnes des Schichten de cette semaine et de la suivante (comptées), une fois chacune, triées. */
export function echtePersonen(weeks, jetzt, k) {
  const m = new Map();
  for (const w of k.wochenUmHeute(weeks, jetzt)) {
    if (!w) continue;
    for (const e of k.weekEinsaetzeOhnePaie(w)) {
      if (!(e.wirk && e.wirk.zaehlt) && !e.unbestaetigt) continue;
      const p = { name: e.name, maId: e.maId || "" };
      if (!m.has(personKey(p))) m.set(personKey(p), p);
    }
  }
  return [...m.values()].sort((a, b) => a.name.localeCompare(b.name, "de") || a.maId.localeCompare(b.maId));
}
const NICHT_GELESEN_STATUS = () => ({ st: "nicht gelesen" });
/** Les 2 lignes KV des confirmations (state:conf v1, state:conf2 tri-état), lues en direct (table app_state, lecture seule). */
export const KV_TABELLE = "app_state";
export const KV_SCHLUESSEL = Object.freeze(["state:conf", "state:conf2"]);
const kvWert = (v) => {
  if (v && typeof v === "object" && !Array.isArray(v)) return v;
  if (typeof v === "string") { try { const x = JSON.parse(v); return x && typeof x === "object" && !Array.isArray(x) ? x : null; } catch { return null; } }
  return null;
};
/** → { conf, conf2 } | null (absentes, illisibles, refusées : « nicht gelesen »). Ne lève jamais. */
export async function bestaetigungenLesen({ client = null } = {}) {
  try {
    const sb = client || (await import("../../v2/kern/appTor.js")).appSupabase();   // le client déposé (sans paie) ; absent → null
    if (!sb || typeof sb.from !== "function") return null;
    const { data, error } = await sb.from(KV_TABELLE).select("key,value").in("key", [...KV_SCHLUESSEL]);
    if (error || !Array.isArray(data)) return null;
    const m = new Map(data.map((r) => [r && r.key, r ? kvWert(r.value) : null]));
    const conf = m.get("state:conf"), conf2 = m.get("state:conf2");
    return conf && conf2 ? { conf, conf2 } : null;
  } catch { return null; }
}
/** statusVon pour l'écran : le statut de la semaine (wochenStatusOhnePaie) de l'Einsatz ; sans lecture → « nicht gelesen ». */
export function statusVonAus(bst, weeks, jetzt, k) {
  if (!bst) return NICHT_GELESEN_STATUS;
  const map = new Map();
  for (const w of k.wochenUmHeute(weeks, jetzt)) if (w) for (const [id, st] of k.wochenStatusOhnePaie(w, bst.conf, bst.conf2)) map.set(id, st);
  return (e) => { const st = e && map.get(String(e.id)); return st && st.st ? st : { st: "nicht gelesen" }; };
}
/** Les Schichten réelles d'une personne, jours d'absence retirés ; Anträge non lus → null (rien n'est montré). `bst` : les confirmations lues. */
export function echteSchichten({ weeks, antraege }, person, jetzt, k, bst = null) {
  if (!Array.isArray(antraege)) return null;
  const porte = { alleSchichtenVon: (week, name, maId) => k.alleSchichtenVonKern(week, name, maId) };
  const opt = { maId: person.maId || null, jetzt, porte };
  const statusVon = statusVonAus(bst, weeks, jetzt, k);
  const roh = k.wochenUmHeute(weeks, jetzt).flatMap((w) => (w ? k.schichtenAusWoche(w, person.name, statusVon, opt) : []));
  return k.ohneAbwesenheit(roh, { id: person.maId || null, name: person.name }, antraege);
}
