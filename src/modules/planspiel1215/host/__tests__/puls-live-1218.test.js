// ============================================================
//  JUMEAU LIVE 1218 · E2 — les sonnettes (host/pulsLive.js), horloge SIMULÉE (aucune vraie minuterie). DONNÉES INVENTÉES.
//   ① les quatre sonnettes : abonnées au démarrage, toutes retirées à l'arrêt ; une sonnette après l'arrêt : rien ;
//   ② regroupement : une rafale → UNE relecture par fenêtre de 2 s, avec ses domaines ; 5 s si la fenêtre d'avant a reçu
//      plus de 10 sonnettes ; une relecture à la fois ;
//   ③ onglet caché / ville absente → 0 relecture ; de retour visible → une ; hors ligne → 0, retour du réseau → une ;
//   ④ la paie ne réveille jamais ; les droits → la relecture « Rechte » (tout l'onglet) ;
//   ⑤ l'état du canal : SUBSCRIBED → live ; refusé → unterbrochen (seit) ; hors ligne → offline (Stand = dernière relecture) ;
//      retour → live + une relecture (« Verbindung »).
// ============================================================
import { describe, it, expect } from "vitest";
import { pulsLiveStarten, kanalLage, FENSTER, FENSTER_LAST, WIEDER_DA } from "../pulsLive.js";

const T0 = Date.UTC(2026, 11, 18, 13, 0, 0);
const flush = async () => { for (let i = 0; i < 8; i += 1) await new Promise((r) => setImmediate(r)); };
function fakeUhr() {
  let t = 0, id = 0;
  const q = new Map();
  const u = {
    setTimeout: (f, ms) => { id += 1; q.set(id, { f, at: t + ms }); return id; },
    clearTimeout: (i) => { q.delete(i); },
    setInterval: (f, ms) => { id += 1; q.set(id, { f, at: t + ms, every: ms }); return id; },
    clearInterval: (i) => { q.delete(i); },
    async vor(ms) {
      const ende = t + ms;
      for (;;) {
        const n = [...q.entries()].filter(([, v]) => v.at <= ende).sort((a, b) => a[1].at - b[1].at)[0];
        if (!n) break;
        const [i, v] = n; t = v.at;
        if (v.every) v.at += v.every; else q.delete(i);
        v.f(); await flush();
      }
      t = ende; await flush();
    },
    jetzt: () => T0 + t,
    anzahl: () => q.size,
  };
  return u;
}
function welt(over = {}) {
  const uhr = fakeUhr();
  const w = { uhr, sicht: true, netz: true, k: { status: "SUBSCRIBED" }, rufe: [], meldungen: [], klingel: null, weg: 0, ereignis: null, ohneEreignis: 0, halten: null };
  const stop = pulsLiveStarten({
    uhr, jetzt: uhr.jetzt,
    melden: (s) => w.meldungen.push(s),
    sichtbar: () => w.sicht, online: () => w.netz, kanal: () => w.k,
    relesen: (ds) => { w.rufe.push([...ds].sort()); return w.halten ? w.halten.p : true; },
    abonnieren: (f) => { w.klingel = f; return [() => { w.weg += 1; }, () => { w.weg += 1; }, () => { w.weg += 1; }, () => { w.weg += 1; }]; },
    ereignisse: (f) => { w.ereignis = f; return () => { w.ohneEreignis += 1; }; },
    ...over,
  });
  w.stop = stop;
  w.letzte = () => w.meldungen[w.meldungen.length - 1];
  return w;
}
const k = (key) => ({ art: "app_state", key });

describe("① abonnement et arrêt", () => {
  it("quatre sonnettes, retirées à l'arrêt avec les minuteries et les écouteurs ; ensuite rien", async () => {
    const w = welt();
    expect(typeof w.klingel).toBe("function");
    expect(w.uhr.anzahl()).toBe(1);   // la vérification locale de l'état du canal (5 s)
    w.klingel(k("state:fuhrpark"));
    w.stop(); w.stop();
    expect(w.weg).toBe(4);
    expect(w.ohneEreignis).toBe(1);
    expect(w.uhr.anzahl()).toBe(0);
    w.klingel(k("state:material"));
    await w.uhr.vor(10000);
    expect(w.rufe).toEqual([]);
  });
});

describe("② regroupement", () => {
  it("une rafale → une relecture après 2 s, avec ses domaines ; la suivante attend sa fenêtre", async () => {
    const w = welt();
    w.klingel(k("plan:week:2026-12-14")); w.klingel(k("state:fuhrpark")); w.klingel({ art: "zwilling" }); w.klingel({ art: "zustand" });
    await w.uhr.vor(FENSTER - 1);
    expect(w.rufe).toEqual([]);
    await w.uhr.vor(1);
    expect(w.rufe).toEqual([["Fuhrpark", "Plan", "Zwilling"]]);
    w.klingel(k("state:material"));
    await w.uhr.vor(FENSTER - 1);
    expect(w.rufe.length).toBe(1);
    await w.uhr.vor(1);
    expect(w.rufe[1]).toEqual(["Material"]);
    expect(w.letzte().zuletzt).toEqual(["Material"]);
    w.stop();
  });
  it("sur 60 s de sonnettes continues : au plus une relecture par fenêtre de 2 s", async () => {
    const w = welt();
    for (let s = 0; s < 60; s += 1) { w.klingel(k("state:ln")); await w.uhr.vor(1000); }
    expect(w.rufe.length).toBeLessThanOrEqual(30);
    expect(w.rufe.length).toBeGreaterThanOrEqual(29);
    w.stop();
  });
  it("plus de 10 sonnettes dans la fenêtre d'avant → la fenêtre suivante dure 5 s", async () => {
    const w = welt();
    for (let i = 0; i < 12; i += 1) w.klingel(k("state:ln"));
    await w.uhr.vor(FENSTER);
    expect(w.rufe.length).toBe(1);
    w.klingel(k("state:ln"));
    await w.uhr.vor(FENSTER);
    expect(w.rufe.length).toBe(1);
    await w.uhr.vor(FENSTER_LAST - FENSTER);
    expect(w.rufe.length).toBe(2);
    w.klingel(k("state:ln"));   // la fenêtre d'avant n'avait qu'une sonnette : de nouveau 2 s
    await w.uhr.vor(FENSTER);
    expect(w.rufe.length).toBe(3);
    w.stop();
  });
  it("une relecture à la fois : la suivante part après la fin de la première", async () => {
    let fertig; const w = welt();
    w.halten = { p: new Promise((r) => { fertig = r; }) };
    w.klingel(k("state:ln"));
    await w.uhr.vor(FENSTER);
    expect(w.rufe.length).toBe(1);
    w.klingel(k("state:material"));
    await w.uhr.vor(3 * FENSTER);
    expect(w.rufe.length).toBe(1);
    w.halten = null; fertig(true); await flush();
    await w.uhr.vor(FENSTER);
    expect(w.rufe).toEqual([["LN"], ["Material"]]);
    w.stop();
  });
});

describe("③ visible, réseau", () => {
  it("onglet caché : 0 relecture ; visible de nouveau → une relecture", async () => {
    const w = welt();
    w.sicht = false;
    w.klingel(k("state:ln")); w.klingel(k("state:material"));
    await w.uhr.vor(30000);
    expect(w.rufe).toEqual([]);
    w.sicht = true; w.ereignis();
    await w.uhr.vor(FENSTER);
    expect(w.rufe).toEqual([["LN", "Material"]]);
    w.stop();
  });
  it("caché pendant la fenêtre : rien ne part, les domaines attendent", async () => {
    const w = welt();
    w.klingel(k("state:ln"));
    w.sicht = false;
    await w.uhr.vor(FENSTER * 3);
    expect(w.rufe).toEqual([]);
    w.sicht = true; w.ereignis();
    await w.uhr.vor(FENSTER);
    expect(w.rufe).toEqual([["LN"]]);
    w.stop();
  });
  it("hors ligne : 0 relecture, état offline ; retour du réseau → live et une relecture", async () => {
    const w = welt();
    w.netz = false; w.ereignis();
    expect(w.letzte().zustand).toBe("offline");
    w.klingel(k("state:ln"));
    await w.uhr.vor(30000);
    expect(w.rufe).toEqual([]);
    w.netz = true; w.ereignis();
    await w.uhr.vor(FENSTER);
    expect(w.letzte().zustand).toBe("live");
    expect(w.rufe).toEqual([["LN", WIEDER_DA]]);
    w.stop();
  });
});

describe("④ paie et droits", () => {
  it("la paie ne réveille jamais", async () => {
    const w = welt();
    w.klingel(k("state:lohnsaetze")); w.klingel(k("state:lohnkonfig")); w.klingel(k("lohn:monat:2026-12"));
    await w.uhr.vor(30000);
    expect(w.rufe).toEqual([]);
    w.stop();
  });
  it("droits changés → relecture « Rechte »", async () => {
    const w = welt();
    w.klingel({ art: "rechte" });
    await w.uhr.vor(FENSTER);
    expect(w.rufe).toEqual([["Rechte"]]);
    w.stop();
  });
});

describe("⑤ l'état du canal", () => {
  it("kanalLage", () => {
    expect(kanalLage({ status: "SUBSCRIBED" }, true)).toBe("live");
    expect(kanalLage({ status: "CHANNEL_ERROR" }, true)).toBe("unterbrochen");
    expect(kanalLage({ status: "TIMED_OUT" }, true)).toBe("unterbrochen");
    expect(kanalLage({ status: "CLOSED" }, true)).toBe("unterbrochen");
    expect(kanalLage(null, true)).toBe("verbindet");
    expect(kanalLage({ status: "SUBSCRIBED" }, false)).toBe("offline");
  });
  it("refusé → unterbrochen seit l'heure vue ; retour → live et une relecture ; Stand = dernière relecture réussie", async () => {
    const w = welt();
    expect(w.letzte()).toMatchObject({ zustand: "live", seit: T0, stand: T0 });
    w.klingel(k("state:ln"));
    await w.uhr.vor(FENSTER);
    expect(w.letzte().stand).toBe(T0 + FENSTER);
    w.k = { status: "CHANNEL_ERROR" };
    await w.uhr.vor(5000);   // la vérification locale de 5 s
    expect(w.letzte()).toMatchObject({ zustand: "unterbrochen", seit: T0 + 5000 });
    w.k = { status: "SUBSCRIBED" };
    await w.uhr.vor(5000);
    expect(w.letzte().zustand).toBe("live");
    await w.uhr.vor(FENSTER);
    expect(w.rufe[w.rufe.length - 1]).toEqual([WIEDER_DA]);
    w.stop();
  });
  it("une relecture tombée ne date pas le Stand", async () => {
    const w = welt({ relesen: () => false });
    w.klingel(k("state:ln"));
    await w.uhr.vor(FENSTER);
    expect(w.letzte().stand).toBe(T0);
    w.stop();
  });
});
