// ============================================================
//  C2-KONZEPT-RESTE P1 (22.12.2026) · lib/lvReichweite1222.js — concept §4.2 : « Rapprocher les alertes d'une même cause et en
//  mesurer la PORTÉE SUR LES ENGAGEMENTS. » Complète lib/lvUrsache1220.js (la cause) : combien de Schichten déjà prévues, et
//  combien d'heures, tomberont sur ce Los à partir d'aujourd'hui.
//  Clé : read_from["concept:v2_lv_ursache_reichweite_1222"] = "an" (livrée AUS). Elle n'agit sur la file qu'avec
//  concept:v2_lv_ursache_1220 (AN en prod) : sans cause groupée, il n'y a pas de portée à dire.
//
//  Règles RÉUTILISÉES, injectées par l'appelant : weekEinsaetze + geplanteSchicht (woche.js), einsatzProjektLos
//  (projekte/einsatzProjekt.js). Une Schicht que plusieurs Lose peuvent recevoir n'est rattachée à AUCUN : elle est comptée à
//  part (« ohne eindeutiges Los »). Semaines non lues → « nicht gelesen », jamais 0. Aucun montant, aucun nom de personne.
//  PUR : aucun import, aucune horloge, aucune lecture.
// ============================================================

export const LV_REICHWEITE_SCHALTER = "concept:v2_lv_ursache_reichweite_1222";
const PRAEFIX = "lv-ursache:";   // = LV_URSACHE_PRAEFIX (lvUrsache1220.js ; le banc vérifie l'égalité)

/** La clé est-elle « an » dans la carte read_from passée ? Tout le reste → AUS. */
export function lvReichweiteAn(karte) {
  return !!karte && typeof karte === "object" && karte[LV_REICHWEITE_SCHALTER] === "an";
}

const leer = () => ({ schichten: 0, minuten: 0, ohneZeit: 0, von: "", bis: "", unklar: 0 });
function dazu(karte, k, s, unklar = false) {
  const g = karte.get(k) || leer();
  if (unklar) g.unklar += 1;
  else {
    g.schichten += 1; g.minuten += s.minuten; g.ohneZeit += s.ohneZeit;
    if (!g.von || s.datum < g.von) g.von = s.datum;
    if (s.datum > g.bis) g.bis = s.datum;
  }
  karte.set(k, g);
}

/**
 * Les Schichten prévues à partir de `heute`, par Los (« <projet>:<Los> ») et par projet (« <projet>:gesamt »).
 * → Map, ou null si les semaines, les projets ou le jour ne sont pas lus.
 */
export function lvReichweite({ weeks, projekte, heute } = {}, regeln = {}) {
  const { weekEinsaetze, geplanteSchicht, einsatzProjektLos, tagIso } = regeln;
  if (!Array.isArray(weeks) || !Array.isArray(projekte) || !/^\d{4}-\d{2}-\d{2}$/.test(String(heute || ""))) return null;
  const schichten = new Map();
  for (const w of weeks) {
    if (!w || !Array.isArray(w.blocks) || !(tagIso(w.monday, 6) >= heute)) continue;   // semaine passée : pas calculée
    for (const e of weekEinsaetze(w) || []) {
      if (!geplanteSchicht(e)) continue;
      const datum = tagIso(w.monday, e.tag);
      if (!datum || datum < heute) continue;
      const k = `${w.tag}|${e.block}|${e.tag}`;
      const s = schichten.get(k) || { datum, minuten: 0, ohneZeit: 0, einsatz: { pnr: e.pnr, anr: e.anr, baustelle: e.baustelle } };
      if (e.von && e.bis) s.minuten += Number(e.net) || 0; else s.ohneZeit += 1;
      schichten.set(k, s);
    }
  }
  const aus = new Map();
  for (const s of schichten.values()) {
    const r = einsatzProjektLos(s.einsatz, projekte);
    if (r.art === "los") { dazu(aus, `${r.projekt.id}:${r.los.id}`, s); dazu(aus, `${r.projekt.id}:gesamt`, s); }
    else if (r.art === "ohne_los") {
      dazu(aus, `${r.projekt.id}:gesamt`, s);
      for (const l of r.projekt.lose || []) if (l) dazu(aus, `${r.projekt.id}:${l.id}`, s, true);
    } else if (r.art === "mehrdeutig") {
      for (const k of new Set((r.kandidaten || []).flatMap((x) => [`${x.projektId}:gesamt`, ...(x.losId != null ? [`${x.projektId}:${x.losId}`] : [])]))) dazu(aus, k, s, true);
    }
  }
  return aus;
}

const tag = (iso) => iso.split("-").reverse().join(".");
const std = (min) => String(Math.round(min / 6) / 10).replace(".", ",");
const wort = (n) => `${n} geplante ${n === 1 ? "Schicht" : "Schichten"}`;

/** La portée d'une cause, en une phrase. `karte` null → « nicht gelesen ». `k` : « <projet>:<Los> » ou « <projet>:gesamt ». */
export function reichweiteText(karte, k) {
  if (!(karte instanceof Map)) return "geplante Schichten: nicht gelesen";
  const g = karte.get(k) || leer();
  const teile = [];
  if (g.schichten) {
    const zeit = g.minuten > 0 ? ` (${std(g.minuten)} Std.${g.ohneZeit ? `, ${g.ohneZeit} Einsätze ohne Uhrzeit` : ""})` : g.ohneZeit ? " (ohne Uhrzeit)" : "";
    teile.push(`betrifft ${wort(g.schichten)}${zeit} ${g.von === g.bis ? `am ${tag(g.von)}` : `vom ${tag(g.von)} bis ${tag(g.bis)}`}`);
  } else teile.push("keine geplante Schicht sicher betroffen");
  if (g.unklar) teile.push(`${g.unklar} weitere ohne eindeutiges Los`);
  return teile.join(" · ");
}

/** Les faits de lvUrsachen, chacun avec sa portée au bout de `grund` ; les autres formes restent telles quelles. */
export function mitReichweite(faits, karte) {
  if (!Array.isArray(faits)) return faits;
  return faits.map((f) => {
    const id = String((f && f.id) || "");
    if (!id.startsWith(PRAEFIX)) return f;
    return { ...f, grund: `${f.grund} · ${reichweiteText(karte, id.slice(PRAEFIX.length))}` };
  });
}

// Le sens LV-Wächter (projekte/lvWaechterSinn1214.js) n'a pas les semaines : le hook de la file dépose ici ce qu'il a calculé.
let LETZTE = null;
export const reichweiteMerken = (karte) => { LETZTE = karte instanceof Map ? karte : null; };
export const reichweiteGemerkt = () => LETZTE;
