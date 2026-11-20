// ============================================================
//  HF 20.11 · ④ LA PORTE D'ÉCRITURE DE LA SEMAINE (data/repositories/planung.js,
//  wocheAblage.ablegen) — tous les chemins : planungRepository.writeWeek (copie de
//  semaine, nouvelle semaine, assistant, import) et writeWeekZusammengefuehrt (saisie
//  fusionnée, Übernahme, envoi). Le magasin est un KV en mémoire (modèle :
//  hotfix-plansenden/kopie-durch-die-porte.test.js). DATES RELATIVES.
//   · COPIE de la semaine courante vers la suivante (12 h, quota 10 h) : refusée, liste + où
//     débloquer, rien au magasin ;
//   · IMPORT d'une semaine (deux personnes, l'une au-delà) : TOUT le lot refusé, la liste nomme la
//     seule personne en cause ; avec Freigabe pour elle : écrit ;
//   · saisie fusionnée qui fait monter au-delà : refusée ; un retrait : écrit ;
//   · AUS (clé durchgehend absente) : la même copie est écrite, comme aujourd'hui.
//  Rouge sans le correctif : la porte ne jugeait pas le quota (copie et import passaient).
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

describe("④ la porte d'écriture de la semaine, tous chemins", () => {
  it("COPIE de semaine : refusée (liste + où débloquer), rien au magasin", async () => {
    const A = await sitzung(karte());
    const r = await fehler(A.repo.writeWeek(NTAG, kopie(mitMittwoch(woche(P20)))));
    expect(r).toContain(`${NAME}: 12,0 h / 10,0 h Vertrag (+20 %) — über dem Toleranzbereich 15 % — Einplanung gesperrt`);
    expect(r).toContain("Freigabe im Bereich „Planung nach Vertrag“ (Stammdaten)");
    expect(w.lies("plan:week:" + NTAG)).toBe(null);
  });
  it("AUS (clé durchgehend absente) : la même copie est écrite, comme aujourd'hui", async () => {
    const A = await sitzung(karte({ durchgehend: false }));
    expect(await fehler(A.repo.writeWeek(NTAG, kopie(mitMittwoch(woche(P20)))))).toBe(null);
    expect(w.lies("plan:week:" + NTAG)).not.toBe(null);
  });
  it("blocage éteint à l'écran (clé sperre absente) : la copie est écrite", async () => {
    const A = await sitzung(karte({ sperre: false }));
    expect(await fehler(A.repo.writeWeek(NTAG, kopie(mitMittwoch(woche(P20)))))).toBe(null);
  });
  it("IMPORT d'une semaine : tout le lot refusé, seule la personne en cause est nommée ; avec Freigabe : écrit", async () => {
    const A = await sitzung(karte());
    const imp = { tag: NTAG, monday: NMON.toISOString(), blocks: [
      kasten({ 0: "07:00-13:00", 1: "07:00-13:00" }, { 0: NAME, 1: NAME }),       // 12 h : +20 %
      kasten({ 0: "07:00-17:00", 1: "07:00-17:00" }, { 0: OHNE, 1: OHNE }),       // sans contrat : jamais bloqué
    ] };
    const r = await fehler(A.repo.writeWeek(NTAG, imp));
    expect(r).toContain(NAME);
    expect(r).not.toContain(OHNE);
    expect(w.lies("plan:week:" + NTAG)).toBe(null);
    await A.D.kontingentFreigabeGeben({ maRef: "ma-v-1", woche: NTAG, name: NAME, von: "EL Muster" });
    expect(await fehler(A.repo.writeWeek(NTAG, imp))).toBe(null);
    expect(w.lies("plan:week:" + NTAG)).not.toBe(null);
  });
  it("saisie fusionnée (writeWeekZusammengefuehrt) : la pose au-delà est refusée ; le retrait passe", async () => {
    w.saeen("plan:week:" + TAG, packWeek(mitMittwoch(woche(P20))));   // déjà au-delà (écrit avant l'allumage)
    const A = await sitzung(karte());
    const lu = await A.repo.readWeek(TAG);
    // retirer le mardi : les heures BAISSENT → écrit, même au-delà
    const ohneDi = JSON.parse(JSON.stringify(lu)); ohneDi.blocks[0].pers[0].perDay[1].gemeldet = "";
    expect(await fehler(A.repo.writeWeekZusammengefuehrt(TAG, ohneDi))).toBe(null);
    // reposer le mardi : les heures MONTENT au-delà → refusé
    const lu2 = await A.repo.readWeek(TAG);
    const mitDi = JSON.parse(JSON.stringify(lu2)); mitDi.blocks[0].pers[0].perDay[1].gemeldet = NAME;
    const r = await A.repo.writeWeekZusammengefuehrt(TAG, mitDi).then((x) => (x && x.gespeichert === false ? JSON.stringify(x) : null), (e) => e.message);
    expect(r).toMatch(/über dem Toleranzbereich 15 %/);
  });
});
