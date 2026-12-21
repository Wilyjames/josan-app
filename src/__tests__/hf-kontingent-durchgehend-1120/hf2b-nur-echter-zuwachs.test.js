// ============================================================
//  HF2b 20.11 · ORDRE DU PROPRIÉTAIRE (20.11, ~16:00Z) : « Le Freigabe n'intervient que quand les
//  conditions ne sont pas réunies et quand le pourcentage de tolérance est dépassé. Tout doit se faire
//  automatiquement. […] Le Bestätigung des Schicht ne marche plus. »
//  La porte d'écriture ne refuse QUE ce que l'écriture ajoute vraiment :
//   · Plan senden (la copie envoyée, sur la semaine relue) n'ajoute aucune heure : jamais refusé,
//     même si la personne est déjà au-delà (sinon : pas d'envoi → pas de Bestätigung possible) ;
//   · les heures posées par un COLLÈGUE entre ma lecture et mon écriture ne sont pas « mon » ajout :
//     mon geste sans heure passe ;
//   · une vraie pose au-delà reste refusée (la Freigabe garde son rôle).
//  GARDE (vert avant et après HF2b) : ce banc prouve que la porte du HF2 ne refuse ni l'envoi ni
//  le geste d'un poste dont un collègue a ajouté des heures ; il tient ce comportement pour la suite.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { packWeek } from "../../lib/woche.js";
import { weekTagFor } from "../../lib/dates.js";
import { NAME, OHNE, MONTAG, TAG, woche, mitMittwoch, kasten, SD, karte, freigabeServer } from "./_welt.js";

function welt() {
  const tisch = new Map();
  const speicher = {
    async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value, erwartung) {
      const r = tisch.get(key);
      if (erwartung && erwartung.v != null && erwartung.da) {
        if (!r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
        tisch.set(key, { value, version: r.version + 1 }); return { version: r.version + 1 };
      }
      const v = (r ? r.version : 0) + 1; tisch.set(key, { value, version: v }); return { version: v };
    },
    subscribe() { return () => {}; },
  };
  return { speicher, tisch, saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; } };
}
function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
}

let w, srv;
beforeEach(() => {
  w = welt(); srv = freigabeServer();
  vi.stubGlobal("window", {});
  const ls = stubLocalStorage(); ls.setItem("v2:read_from", "kv"); vi.stubGlobal("localStorage", ls);
  vi.resetModules();
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

async function sitzung(k) {
  vi.resetModules();
  window.storage = w.speicher;
  const S = await import("../../lib/storage.js"); S.setDemo(false);
  const V = await import("../../lib/verlauf.js");
  V.setVerlaufAkteur({ name: "EL Muster", rolle: "Einsatzleitung", drole: "einsatzleiter" });
  const F = await import("../../data/backendFlag.js"); F._readFromFuerBank(k);
  const D = await import("../../lib/planung/kontingentDurchgehend.js");
  D._durchgehendFuerBank({ ...srv, sd: SD() });   // App.jsx pose les Stammdaten (kontingentDurchgehendMerken)
  const P = await import("../../data/repositories/planung.js");
  return { repo: P.planungRepository, D };
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return e.message || String(e); } };
const NMON = new Date(MONTAG.getFullYear(), MONTAG.getMonth(), MONTAG.getDate() + 7);
const NTAG = weekTagFor(NMON);
/** La copie de la semaine courante vers la suivante (comme copyWeek d'App.jsx : mêmes blocs, +7 jours). */
const kopie = (src) => ({ ...JSON.parse(JSON.stringify(src)), tag: NTAG, monday: NMON.toISOString() });
const P20 = "07:00-11:00";   // la semaine source : 8 h + 4 h = 12 h = +20 %


describe("HF2b · la porte ne juge que l'ajout réel", () => {
  it("Plan senden sur une semaine déjà au-delà, page qui n'a jamais lu la semaine : envoyé", async () => {
    w.saeen("plan:week:" + TAG, packWeek(mitMittwoch(woche(P20))));
    await sitzung(karte());
    const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
    expect(await fehler(PS.kopieInWocheSchreiben(TAG, [NAME], new Date().toISOString()))).toBe(null);
  });
  it("Plan senden après lecture de la semaine : envoyé", async () => {
    w.saeen("plan:week:" + TAG, packWeek(mitMittwoch(woche(P20))));
    const A = await sitzung(karte());
    await A.repo.readWeek(TAG);
    const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
    expect(await fehler(PS.kopieInWocheSchreiben(TAG, [NAME], new Date().toISOString()))).toBe(null);
  });
  it("un collègue a posé des heures entre ma lecture et mon écriture : mon geste sans heure passe", async () => {
    w.saeen("plan:week:" + TAG, packWeek(woche(P20)));   // 8 h : libre
    const A = await sitzung(karte());
    const lu = await A.repo.readWeek(TAG);
    const r0 = w.tisch.get("plan:week:" + TAG);   // le collègue : le mercredi posé (12 h, au-delà), avec sa Freigabe
    w.tisch.set("plan:week:" + TAG, { value: JSON.stringify(packWeek(mitMittwoch(woche(P20)))), version: r0.version + 1 });
    const meins = JSON.parse(JSON.stringify(lu)); meins.blocks[0].titles[0] = "Andere Stadt";   // mon geste : un titre
    expect(await fehler(A.repo.writeWeekZusammengefuehrt(TAG, meins))).toBe(null);
  });
  it("page SANS base de fusion (semaine affichée, jamais relue ici) : un geste sans heure sur une semaine déjà au-delà passe", async () => {
    w.saeen("plan:week:" + TAG, packWeek(mitMittwoch(woche(P20))));   // 12 h / 10 h : déjà au-delà, enregistré
    const A = await sitzung(karte());
    A.D.kontingentDurchgehendMerken({ sd: SD(), weeks: [mitMittwoch(woche(P20))], dispo: true });   // App.jsx : la semaine de l'écran
    const meins = mitMittwoch(woche(P20)); meins.blocks[0].titles[0] = "Andere Stadt";   // mon geste : un titre
    expect(await fehler(A.repo.writeWeekZusammengefuehrt(TAG, meins))).toBe(null);
    expect(await fehler(A.repo.writeWeek(TAG, meins))).toBe(null);
  });
  it("page SANS base de fusion : une vraie pose au-delà reste refusée (jugée contre la semaine de l'écran)", async () => {
    w.saeen("plan:week:" + TAG, packWeek(woche(P20)));   // 8 h : libre
    const A = await sitzung(karte());
    A.D.kontingentDurchgehendMerken({ sd: SD(), weeks: [woche(P20)], dispo: true });
    const r = await fehler(A.repo.writeWeek(TAG, mitMittwoch(woche(P20))));
    expect(r).toMatch(/über dem Toleranzbereich 15 %/);
  });
  it("une vraie pose au-delà reste refusée", async () => {
    w.saeen("plan:week:" + TAG, packWeek(woche(P20)));
    const A = await sitzung(karte());
    const lu = await A.repo.readWeek(TAG);
    const r = await A.repo.writeWeekZusammengefuehrt(TAG, mitMittwoch(lu)).then(() => null, (e) => e.message);
    expect(r).toMatch(/über dem Toleranzbereich 15 %/);
  });
});
