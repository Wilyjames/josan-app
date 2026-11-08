// ============================================================
//  07.11.2026 · HOTFIX « PLAN SENDEN » — LA COPIE PAR LA VRAIE PORTE DU PLAN.
//
//  planSenden.kopieInWocheSchreiben → planungRepository.writeWeekZusammengefuehrt
//  ({ kopie, ausServer }) → wocheAblage.ablegen → magasin (KV, CAS du n°428).
//  Puis l'écran, chargé AVANT l'envoi (il ne porte pas la copie), écrit :
//    · par la fusion (App.jsx:2366, le chemin de chaque saisie) ;
//    · tout droit (App.jsx:2289 `persistAll` → writeWeek).
//  Dans les deux cas la copie reste au magasin : elle ne s'écrit jamais
//  depuis un écran. Et le retrait du collègue ne cache rien à MA-1.
//  ROUGE sur c97397817 (ni copie, ni porte). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const TAG = "09.11-15.11.26";
const KEY = "plan:week:" + TAG;
const MA1 = "MA-1 Test";
const KOLL = "Kollege Test";
const HEUTE = "2026-11-07";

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
  return { speicher, saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; } };
}
function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
}
const zeile = (name) => Array.from({ length: 7 }, (_, d) => (d < 4 ? ["SAS", name, "", ""] : ["", "", "", ""]));
const SAAT = { tag: TAG, monday: "2026-11-08T23:00:00.000Z", blocks: [{
  a: "Musterweg 1", rn: "", t: Array(7).fill("Baustelle Muster"),
  d: Array.from({ length: 7 }, (_, d) => [d < 4 ? "07:00-15:00" : "", "Kunde X", "", "", "", "", "", "", "Tor 1", "", "", "", "", `sk-${d}`]),
  p: [zeile(KOLL), zeile(MA1)], m: [] }] };

let w;
beforeEach(() => {
  w = welt();
  vi.stubGlobal("window", {});
  const ls = stubLocalStorage(); ls.setItem("v2:read_from", "kv"); vi.stubGlobal("localStorage", ls);
  vi.resetModules();
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

async function sitzung() {
  vi.resetModules();
  window.storage = w.speicher;
  const S = await import("../../lib/storage.js"); S.setDemo(false);
  const V = await import("../../lib/verlauf.js");
  V.setVerlaufAkteur({ name: "EL Muster", rolle: "Einsatzleitung", drole: "einsatzleiter" });
  const P = await import("../../data/repositories/planung.js");
  const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
  const B = await import("../../modules/bestaetigung/logic.js");
  return { repo: P.planungRepository, PS, wKey: B.wKey };
}
const kopieKeys = (roh, d) => Object.keys(((roh.blocks[0].d[d] || [])[17]) || {}).sort();

describe("la copie envoyée tient à travers la porte du plan", () => {
  it("l'envoi pose la copie ; l'écran en retard (fusion ET écriture directe) ne l'efface pas ; le retrait du collègue ne cache rien", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung();
    const schirm = await A.repo.readWeek(TAG);              //  l'écran, chargé avant l'envoi
    const am = new Date().toISOString();
    expect(typeof A.PS.kopieInWocheSchreiben, "la porte de la copie existe").toBe("function");
    await A.PS.kopieInWocheSchreiben(TAG, [MA1, KOLL], am);
    expect(kopieKeys(w.lies(KEY), 0)).toEqual([KOLL, MA1].map((x) => x.toLowerCase()).sort());

    //  ① la saisie suivante de l'écran (fusion) : il retire le collègue.
    const s1 = JSON.parse(JSON.stringify(schirm));
    s1.blocks[0].pers.splice(0, 1);
    await new Promise((ok) => setTimeout(ok, 5));
    await A.repo.writeWeekZusammengefuehrt(TAG, s1);
    let roh = w.lies(KEY);
    expect(roh.blocks[0].p.length).toBe(1);
    expect(kopieKeys(roh, 0), "fusion : la copie vient du serveur").toEqual([KOLL, MA1].map((x) => x.toLowerCase()).sort());

    //  ② l'écriture directe (persistAll) d'un écran qui n'a pas la copie.
    const s2 = await A.repo.readWeek(TAG);
    s2.blocks[0].days.forEach((D) => { delete D.gesendet; });
    s2.blocks[0].days[3].kunde = "Kunde Y";
    await A.repo.writeWeek(TAG, s2);
    roh = w.lies(KEY);
    expect(roh.blocks[0].d[3][1]).toBe("Kunde Y");
    expect(kopieKeys(roh, 1), "écriture directe : la copie vient de la base").toContain(MA1.toLowerCase());

    //  Ce que MA-1 voit : ses quatre cases (le jeudi par sa copie, Kunde X).
    const wo = await A.repo.readWeek(TAG);
    const ws = { [A.wKey(TAG, MA1)]: am };
    const welt1 = A.PS.weltFuerMa({ weeks: [wo] }, MA1, ws, HEUTE);
    const b = welt1.weeks[0].blocks[0];
    expect(b.pers[0].perDay.slice(0, 4).map((z) => z.gemeldet)).toEqual([MA1, MA1, MA1, MA1]);
    expect(b.days[3].kunde, "le jeudi changé : il voit ce qu'il a reçu").toBe("Kunde X");
    expect(A.PS.planSendenLage({ week: wo, waState: ws, stammdaten: { mitarbeiter: [{ id: "m1", name: MA1 }] }, statusMap: new Map() }).veraltet)
      .toEqual([MA1]);
  });
});
