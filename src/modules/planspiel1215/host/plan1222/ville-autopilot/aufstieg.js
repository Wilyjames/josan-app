// ============================================================
//  PLANSPIEL 1222 · K7 — LA MONTÉE DE NIVEAU PROPOSÉE, action par action (concept V1 ch. 14). PUR.
//  « Une action ne monte d'un niveau qu'après un historique mesuré : nombre d'exécutions, corrections humaines, erreurs. »
//  Les seuils sont ceux du SERVEUR (zwilling_autonomie_verlauf, 20261213090000), répétés ici pour dire ce qui manque :
//   · Stufe 3 : au moins 10 exécutions, au plus 1 correction ou erreur sur 10 ;  · Stufe 4 : au moins 30, au plus 1 sur 20, aucune erreur.
//  Toujours UN niveau à la fois ; le serveur rejuge. Lohn et Geld : jamais proposés, leurs niveaux restent comme ils sont.
//  Un changement récent ne bloque aucune proposition : les 28 jours du serveur décident (24.12.2026).
//  Un niveau 3 ou 4 dont les corrections ou erreurs dépassent ces mêmes seuils : « eine Stufe tiefer » est proposé.
// ============================================================
import { obj, arr, txt, ganz, mehrzahl } from "../motor/_form.js";
import { TAGE } from "./spuren.js";

export const SCHWELLE = Object.freeze({ 3: { mindestens: 10, einsVon: 10, ohneFehler: false }, 4: { mindestens: 30, einsVon: 20, ohneFehler: true } });
export const STUFE_WORT = Object.freeze({ 1: "Er informiert", 2: "Er schlägt vor", 3: "Er macht es nach deinem Ja", 4: "Er macht es selbst, du kannst widersprechen", 5: "Er passt auch seine Schwellen an" });
const FEST = new Set(["lohn", "geld"]);
export const stufeFest = (z) => FEST.has(txt(z.d)) || FEST.has(txt(z.m));

/** Le nombre d'exécutions demandé : celui que l'Administrator a réglé (20261224003800, dit par le serveur seulement s'il n'est plus 10 ou 30). */
const mindest = (n, v) => (v && v[`faelle_${n}`]) || SCHWELLE[n].mindestens;

/** Les conditions d'un niveau, une par une : [{ id, name, zustand, text }]. */
export function bedingungenFuer(ziel, v) {
  const s = SCHWELLE[ziel]; if (!s || !v) return [];
  const schlecht = v.korrigiert + v.fehler, n = v.ausgefuehrt + schlecht, wer = ZEITRAUM;
  return [
    { id: "menge", name: `Mindestens ${mindest(ziel, v)} ${mindest(ziel, v) === 1 ? "Ausführung" : "Ausführungen"}`, zustand: v.ausgefuehrt >= mindest(ziel, v) ? "ok" : "offen", text: String(v.ausgefuehrt), wer },
    { id: "quote", name: `Höchstens 1 von ${s.einsVon} korrigiert oder fehlerhaft`, zustand: schlecht * s.einsVon <= n ? "ok" : "blockiert", text: `${schlecht} von ${n}`, wer },
    ...(s.ohneFehler ? [{ id: "fehler", name: "Kein Fehler", zustand: v.fehler === 0 ? "ok" : "blockiert", text: mehrzahl(v.fehler, "Fehler", "Fehler"), wer }] : []),
  ];
}
const verlaufVon = (v) => { if (!obj(v)) return null; const a = ganz(v.ausgefuehrt), k = ganz(v.korrigiert), f = ganz(v.fehler); return a == null || k == null || f == null ? null : { ausgefuehrt: a, korrigiert: k, fehler: f, erlaubt: ganz(v.erlaubt), ...(ganz(v.faelle_3) && ganz(v.faelle_4) ? { faelle_3: v.faelle_3, faelle_4: v.faelle_4 } : {}) }; };
const ZEITRAUM = `in ${TAGE} Tagen`;
export const verlaufText = (v) => `${v.ausgefuehrt} ausgeführt, ${v.korrigiert} korrigiert, ${v.fehler} Fehler ${ZEITRAUM}`;

/** Une ligne lue → { art: "hoch"|"runter"|"unterwegs"|"ruhig"|"ungemessen"|"fest", ziel, … }. */
export function aufstiegVon(z) {
  const v = verlaufVon(z.verlauf), stufe = Number.isInteger(z.stufe) && z.stufe >= 1 && z.stufe <= 5 ? z.stufe : null, grenze = ganz(z.grenze);
  const o = { id: txt(z.id), titel: txt(z.e) || "Aktion ohne Namen", ort: txt(z.b) || null, bereich: txt(z.d) || null, stufe, grenze, gesetzt: z.gesetzt === true, verlauf: v, ziel: null, bedingungen: [] };
  if (stufeFest(z)) return { ...o, art: "fest", verlauf: null };
  if (stufe == null || !v || !(v.ausgefuehrt + v.korrigiert + v.fehler)) return { ...o, art: "ungemessen" };
  if (stufe === 3 || stufe === 4) {
    const b = bedingungenFuer(stufe, v), genug = v.ausgefuehrt + v.korrigiert + v.fehler >= mindest(3, v);
    if (b.some((x) => (x.id === "fehler" || (x.id === "quote" && genug)) && x.zustand === "blockiert")) return { ...o, art: "runter", ziel: stufe - 1, bedingungen: b };
  }
  if (stufe >= 4 || (grenze != null && grenze <= stufe)) return { ...o, art: "ruhig" };
  const ziel = stufe < 2 ? 2 : stufe + 1;
  const bed = bedingungenFuer(Math.max(3, ziel), v);
  if (v.erlaubt != null && v.erlaubt > stufe && (ziel > 2 || v.erlaubt >= 3)) return { ...o, art: "hoch", ziel, bedingungen: bed };
  return { ...o, art: "unterwegs", ziel: Math.max(3, ziel), bedingungen: bed };
}

const RANG = { hoch: 0, runter: 1, unterwegs: 2 };
const naehe = (x) => (x.verlauf ? x.verlauf.ausgefuehrt / mindest(x.ziel >= 4 ? 4 : 3, x.verlauf) : 0);
/** → { gelesen, darf, zeilen (hoch, runter, unterwegs), zahl: { …par art } }. */
export function aufstiegModell(lesung, { bereich = null } = {}) {
  const roh = obj(lesung) && !lesung.fehler ? arr(lesung.zeilen) : null;
  if (!roh) return { gelesen: false, darf: false, zeilen: [], zahl: null };
  const alle = roh.filter((z) => obj(z) && txt(z.id) && z.art === "aktion" && (bereich == null || txt(z.d) === bereich)).map((z) => aufstiegVon(z));
  const zahl = { hoch: 0, runter: 0, unterwegs: 0, ruhig: 0, ungemessen: 0, fest: 0 }; for (const x of alle) zahl[x.art] += 1;
  return { gelesen: true, darf: lesung.darf_autonomie === true, zahl,
    zeilen: alle.filter((x) => RANG[x.art] != null).sort((a, b) => RANG[a.art] - RANG[b.art] || naehe(b) - naehe(a) || a.titel.localeCompare(b.titel, "de") || a.id.localeCompare(b.id)) };
}

/** Les changements de niveau déjà faits (zwilling_regler_lesen → verlauf, art « autonomie »), le plus récent d'abord. */
export function stufenVerlauf(regler, { id = null } = {}) {
  const l = obj(regler) && !regler.fehler ? arr(regler.verlauf) : null; if (!l) return null;
  return l.filter((x) => obj(x) && x.art === "autonomie" && (id == null || x.ziel === id)).map((x) => ({ ziel: txt(x.ziel), von: ganz(obj(x.vorher) ? x.vorher.stufe : null), nach: ganz(obj(x.nachher) ? x.nachher.stufe : null), am: x.am, grund: txt(x.grund) || null, wieBereich: obj(x.nachher) && x.nachher.wie_bereich === true }));
}
