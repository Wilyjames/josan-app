// ============================================================
//  PLANSPIEL 1222 · K7 — LA MONTÉE DE NIVEAU PROPOSÉE, action par action (concept V1 ch. 14). PUR.
//  « Une action ne monte d'un niveau qu'après un historique mesuré : nombre d'exécutions, corrections humaines, erreurs. »
//  Les seuils sont ceux du SERVEUR (zwilling_autonomie_verlauf, 20261213090000), répétés ici pour dire ce qui manque :
//   · Stufe 3 : au moins 10 exécutions, au plus 1 correction ou erreur sur 10 ;  · Stufe 4 : au moins 30, au plus 1 sur 20, aucune erreur.
//  Toujours UN niveau à la fois ; le serveur rejuge. Lohn et Geld : jamais proposés, leurs niveaux restent comme ils sont.
//  Après un changement de niveau, seul ce qui a été mesuré DEPUIS compte : la même mesure ne porte pas deux décisions (seitAenderung).
//  Un niveau 3 ou 4 dont les corrections ou erreurs dépassent ces mêmes seuils : « eine Stufe tiefer » est proposé.
// ============================================================
import { TAG, obj, arr, txt, ganz, zeitMs, datumDe, mehrzahl } from "../motor/_form.js";
import { TAGE } from "./spuren.js";

export const SCHWELLE = Object.freeze({ 3: { mindestens: 10, einsVon: 10, ohneFehler: false }, 4: { mindestens: 30, einsVon: 20, ohneFehler: true } });
export const STUFE_WORT = Object.freeze({ 1: "Er informiert", 2: "Er schlägt vor", 3: "Er macht es nach deinem Ja", 4: "Er macht es selbst, du kannst widersprechen", 5: "Er passt auch seine Schwellen an" });
const FEST = new Set(["lohn", "geld"]);
export const stufeFest = (z) => FEST.has(txt(z.d)) || FEST.has(txt(z.m));

/** Les conditions d'un niveau, une par une : [{ id, name, zustand, text }]. */
export function bedingungenFuer(ziel, v) {
  const s = SCHWELLE[ziel]; if (!s || !v) return [];
  const schlecht = v.korrigiert + v.fehler, n = v.ausgefuehrt + schlecht, wer = zeitraum(v);
  return [
    { id: "menge", name: `Mindestens ${s.mindestens} Ausführungen`, zustand: v.ausgefuehrt >= s.mindestens ? "ok" : "offen", text: String(v.ausgefuehrt), wer },
    { id: "quote", name: `Höchstens 1 von ${s.einsVon} korrigiert oder fehlerhaft`, zustand: schlecht * s.einsVon <= n ? "ok" : "blockiert", text: `${schlecht} von ${n}`, wer },
    ...(s.ohneFehler ? [{ id: "fehler", name: "Kein Fehler", zustand: v.fehler === 0 ? "ok" : "blockiert", text: mehrzahl(v.fehler, "Fehler", "Fehler"), wer }] : []),
  ];
}
const verlaufVon = (v) => { if (!obj(v)) return null; const a = ganz(v.ausgefuehrt), k = ganz(v.korrigiert), f = ganz(v.fehler); return a == null || k == null || f == null ? null : { ausgefuehrt: a, korrigiert: k, fehler: f, erlaubt: ganz(v.erlaubt) }; };
const zeitraum = (v) => (v.seit == null ? `in ${TAGE} Tagen` : `seit dem ${datumDe(v.seit)}`);
export const verlaufText = (v) => `${v.ausgefuehrt} ausgeführt, ${v.korrigiert} korrigiert, ${v.fehler} Fehler ${zeitraum(v)}`;

/** Le dernier changement de chaque action (28 jours, ou suspendue) → Map id → { am, ausgesetzt, eigen, vorher, mess } ; mess null = non mesurable.
 *  Source : zwilling_autonomie_seit_lesen (q.seit) ; sans elle, le journal du Regler dit seulement QUAND, jamais ce qui a suivi. */
export function seitAenderung(q = {}, { jetzt } = {}) {
  const m = new Map(), s = obj(q.seit) && !q.seit.fehlt ? arr(q.seit.zeilen) : null;
  for (const x of s || []) if (obj(x) && txt(x.id)) { const v = verlaufVon(x); m.set(txt(x.id), { am: zeitMs(x.am), ausgesetzt: x.ausgesetzt === true, eigen: ganz(x.eigen), vorher: ganz(x.vorher), mess: v && { ...v, seit: zeitMs(x.am) } }); }
  if (!s) for (const x of stufenVerlauf(q.regler) || []) { const am = zeitMs(x.am); if (am != null && jetzt - am < TAGE * TAG && !m.has(x.ziel)) m.set(x.ziel, { am, ausgesetzt: x.ausgesetzt, eigen: null, eigenUnklar: true, vorher: x.von, mess: null }); }
  return m;
}

/** Une ligne lue → { art: "hoch"|"runter"|"unterwegs"|"ruhig"|"ungemessen"|"neu"|"ausgesetzt"|"fest", ziel, … }. */
export function aufstiegVon(z, seit = null) {
  const w = (seit && seit.get(txt(z.id))) || null, v28 = verlaufVon(z.verlauf), v = w ? w.mess && { ...w.mess, erlaubt: v28 ? v28.erlaubt : null } : v28, stufe = Number.isInteger(z.stufe) && z.stufe >= 1 && z.stufe <= 5 ? z.stufe : null, grenze = ganz(z.grenze);
  const o = { id: txt(z.id), titel: txt(z.e) || "Aktion ohne Namen", ort: txt(z.b) || null, bereich: txt(z.d) || null, stufe, grenze, gesetzt: z.gesetzt === true, verlauf: v, verlauf28: v28, geaendertAm: w && w.am, eigen: w && w.eigen, eigenUnklar: !!(w && w.eigenUnklar), vorher: w && w.vorher, ziel: null, bedingungen: [] };
  if (stufeFest(z)) return { ...o, art: "fest", verlauf: null, verlauf28: null };
  if (w && w.ausgesetzt && stufe != null && stufe <= 2) return { ...o, art: "ausgesetzt" };
  if (w && stufe != null && (!v || !(v.ausgefuehrt + v.korrigiert + v.fehler))) return { ...o, art: "neu" };   // rien de mesuré depuis : aucune autre proposition
  if (stufe == null || !v || !(v.ausgefuehrt + v.korrigiert + v.fehler)) return { ...o, art: "ungemessen" };
  if (stufe === 3 || stufe === 4) {
    const b = bedingungenFuer(stufe, v), genug = v.ausgefuehrt + v.korrigiert + v.fehler >= SCHWELLE[3].mindestens;
    if (b.some((x) => (x.id === "fehler" || (x.id === "quote" && genug)) && x.zustand === "blockiert")) return { ...o, art: "runter", ziel: stufe - 1, bedingungen: b };
  }
  if (stufe >= 4 || (grenze != null && grenze <= stufe)) return { ...o, art: "ruhig" };
  const ziel = stufe < 2 ? 2 : stufe + 1;
  const bed = bedingungenFuer(Math.max(3, ziel), v);
  if (v.erlaubt != null && v.erlaubt > stufe && (ziel > 2 || v.erlaubt >= 3) && (!w || bed.every((x) => x.zustand === "ok"))) return { ...o, art: "hoch", ziel, bedingungen: bed };
  return { ...o, art: "unterwegs", ziel: Math.max(3, ziel), bedingungen: bed };
}

/** Le niveau que « Wieder selbst machen lassen » rend : le sien, ou null = comme son Bereich. Si on ignore s'il en avait un (journal seul), exactement celui d'avant, jamais plus ; undefined = pas lu, pas de geste. */
export const stufeZurueck = (x) => (x.eigenUnklar ? (x.vorher == null ? undefined : Math.min(4, x.vorher)) : x.eigen == null ? null : Math.min(4, x.eigen));

const RANG = { hoch: 0, runter: 1, unterwegs: 2 };
const naehe = (x) => (x.verlauf ? x.verlauf.ausgefuehrt / SCHWELLE[x.ziel >= 4 ? 4 : 3].mindestens : 0);
/** → { gelesen, darf, zeilen (hoch, runter, unterwegs), ausgesetzt, zahl: { …par art } }. */
export function aufstiegModell(lesung, { bereich = null, seit = null } = {}) {
  const roh = obj(lesung) && !lesung.fehler ? arr(lesung.zeilen) : null;
  if (!roh) return { gelesen: false, darf: false, zeilen: [], ausgesetzt: [], zahl: null };
  const alle = roh.filter((z) => obj(z) && txt(z.id) && z.art === "aktion" && (bereich == null || txt(z.d) === bereich)).map((z) => aufstiegVon(z, seit));
  const zahl = { hoch: 0, runter: 0, unterwegs: 0, ruhig: 0, ungemessen: 0, neu: 0, ausgesetzt: 0, fest: 0 }; for (const x of alle) zahl[x.art] += 1;
  return { gelesen: true, darf: lesung.darf_autonomie === true, zahl, ausgesetzt: alle.filter((x) => x.art === "ausgesetzt"),
    zeilen: alle.filter((x) => RANG[x.art] != null).sort((a, b) => RANG[a.art] - RANG[b.art] || naehe(b) - naehe(a) || a.titel.localeCompare(b.titel, "de") || a.id.localeCompare(b.id)) };
}

/** Les changements de niveau déjà faits (zwilling_regler_lesen → verlauf, art « autonomie »), le plus récent d'abord. */
export function stufenVerlauf(regler, { id = null } = {}) {
  const l = obj(regler) && !regler.fehler ? arr(regler.verlauf) : null; if (!l) return null;
  return l.filter((x) => obj(x) && x.art === "autonomie" && (id == null || x.ziel === id)).map((x) => ({ ziel: txt(x.ziel), von: ganz(obj(x.vorher) ? x.vorher.stufe : null), nach: ganz(obj(x.nachher) ? x.nachher.stufe : null), am: x.am, grund: txt(x.grund) || null, wieBereich: obj(x.nachher) && x.nachher.wie_bereich === true, ausgesetzt: obj(x.nachher) && x.nachher.ausgesetzt === true }));
}
