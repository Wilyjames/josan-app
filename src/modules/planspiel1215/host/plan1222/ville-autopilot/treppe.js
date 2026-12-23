// ============================================================
//  PLANSPIEL 1222 · K7 — L'ESCALIER DES NIVEAUX 1 à 5 (ligne 3.9) : CHAQUE action sur sa marche, avec son historique mesuré. PUR.
//  Même jugement que la montée proposée (aufstieg.js). Lohn : compté, jamais nommé. Geld : son niveau, « bleibt fest ».
//  Sans mesure : « noch kein Verlauf », jamais « 0 ausgeführt ».
// ============================================================
import { obj, arr, txt, datumDe } from "../motor/_form.js";
import { aufstiegVon, seitAenderung, verlaufText, STUFE_WORT } from "./aufstieg.js";

export const SEITE = 12;   // actions montrées d'un coup sur une marche
const LOHN = (z) => txt(z.d) === "lohn" || txt(z.m) === "lohn";
const RANG = { hoch: 0, runter: 1, unterwegs: 2, ruhig: 3, neu: 4, ungemessen: 5, fest: 6, ausgesetzt: 1 };
const menge = (x) => (x.verlauf28 ? x.verlauf28.ausgefuehrt + x.verlauf28.korrigiert + x.verlauf28.fehler : 0);
const urteil = (x) => (x.art === "hoch" ? `Stufe ${x.ziel} möglich` : x.art === "runter" ? `Stufe ${x.ziel} ratsam` : x.art === "ausgesetzt" ? "Ausgesetzt nach zwei Fehlern" : x.art === "neu" ? `Am ${datumDe(x.geaendertAm)} neu eingestellt` : x.art === "fest" ? "Stufe bleibt fest" : null);

/** → { gelesen, stufen: [{ n, wort, zahl, gemessen, hoch, runter, aktionen }], ohneStufe, lohn } */
export function treppeModell(lesung, { bereich = null, q = {}, jetzt = null } = {}) {
  const seit = jetzt == null ? null : seitAenderung(q, { jetzt });
  const roh = obj(lesung) && !lesung.fehler ? arr(lesung.zeilen) : null;
  if (!roh) return { gelesen: false, stufen: [], ohneStufe: null, lohn: null };
  const hier = roh.filter((z) => obj(z) && txt(z.id) && z.art === "aktion" && (bereich == null || txt(z.d) === bereich)), lohn = hier.filter(LOHN).length;
  const alle = hier.filter((z) => !LOHN(z)).map((z) => aufstiegVon(z, seit)).map((x) => ({ id: x.id, titel: x.titel, ort: x.ort, stufe: x.stufe, art: x.art, menge: menge(x), urteil: urteil(x), verlauf: x.art === "fest" ? null : menge(x) ? verlaufText(x.verlauf28) : x.verlauf28 ? "noch kein Verlauf in 28 Tagen" : "Verlauf nicht gelesen" }))
    .sort((a, b) => RANG[a.art] - RANG[b.art] || b.menge - a.menge || a.titel.localeCompare(b.titel, "de") || a.id.localeCompare(b.id));
  const stufen = [1, 2, 3, 4, 5].map((n) => { const l = alle.filter((x) => x.stufe === n); return { n, wort: STUFE_WORT[n], zahl: l.length, gemessen: l.filter((x) => x.menge).length, hoch: l.filter((x) => x.art === "hoch").length, runter: l.filter((x) => x.art === "runter").length, aktionen: l }; });
  return { gelesen: true, stufen, ohneStufe: alle.filter((x) => x.stufe == null).length, lohn };
}
/** La recherche sur une marche : tous les mots, sans majuscules. */
export function sucheAktionen(l, text) { const w = txt(text).toLowerCase().split(/\s+/).filter(Boolean); return w.length ? l.filter((x) => { const s = `${x.titel} ${x.ort || ""}`.toLowerCase(); return w.every((y) => s.includes(y)); }) : l; }
