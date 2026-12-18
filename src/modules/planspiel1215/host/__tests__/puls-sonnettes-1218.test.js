// ============================================================
//  JUMEAU LIVE 1218 · E2 — les sonnettes du pouls (clé planspiel:jumeau_live_1218 AN ; étude V2·3 §E2). DONNÉES INVENTÉES.
//   ① AN : quatre sonnettes écoutées (app_state_rt, Broadcast zwilling, magasin Ein Zustand, droits) + online/offline/visibilité ;
//   ② regroupement : une relecture au plus par fenêtre de 2 s, les sonnettes dédoublonnées ; relecture d'avant pas finie → 5 s ;
//   ③ onglet caché ou ville absente → 0 relecture ; au retour, UNE relecture ;
//   ④ le bandeau : Live / unterbrochen / Offline, « Stand » = heure de la dernière relecture réussie, jamais inventée ;
//   ⑤ l'arrêt : tout désabonné, aucune relecture après, bandeau retiré, PL_PULS retiré ;
//   ⑥ la relecture ciblée (host/pulsLesen.js) : seulement les lectures touchées, une lecture tombée garde la dernière valeur,
//      droits → tout, paie jamais.
//  Horloge simulée (planen / abbrechen injectés) : aucune vraie minuterie.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { pulsStarten, FENSTER_MS, LAST_MS } from "../puls.js";
import { pulsRelesenBauen } from "../pulsLesen.js";

function uhr() {
  let jetzt = 0, n = 0; const auftraege = new Map();
  return {
    planen: (f, ms) => { const id = ++n; auftraege.set(id, { f, bei: jetzt + ms }); return id; },
    abbrechen: (id) => auftraege.delete(id),
    async weiter(ms) {
      const ziel = jetzt + ms;
      for (;;) {
        const naechst = [...auftraege.entries()].filter(([, a]) => a.bei <= ziel).sort((a, b) => a[1].bei - b[1].bei)[0];
        if (!naechst) break;
        auftraege.delete(naechst[0]); jetzt = naechst[1].bei; naechst[1].f();
        for (let i = 0; i < 5; i++) await Promise.resolve();
      }
      jetzt = ziel;
      for (let i = 0; i < 5; i++) await Promise.resolve();
    },
    offen: () => auftraege.size,
  };
}

function aufbau({ sichtbar = true, kanal = { status: "SUBSCRIBED", seit: "2026-12-18T16:00:00Z" }, online = true, ziel = vi.fn(async () => true) } = {}) {
  const hoerer = { app_state: null, zwilling: null, zustand: null, rechte: null };
  const ab = { app_state: vi.fn(), zwilling: vi.fn(), zustand: vi.fn(), rechte: vi.fn() };
  const ereignisse = new Map(); const ereignisAb = vi.fn();
  const fenster = {}, dokument = {};
  const U = uhr();
  const st = { sichtbar, kanal, online, ziel };
  const gezeigt = [];
  const porten = {
    speicher: () => ({ subscribe: (f) => { hoerer.app_state = f; return ab.app_state; } }),
    zwilling: (f) => { hoerer.zwilling = f; return ab.zwilling; },
    zustand: (f) => { hoerer.zustand = f; return ab.zustand; },
    rechte: (f) => { hoerer.rechte = f; return ab.rechte; },
    kanal: () => st.kanal,
    online: () => st.online,
    sichtbar: () => st.sichtbar,
    ziel: () => st.ziel,
    zeigen: (z) => gezeigt.push(z),
    hoeren: (zielObj, typ, f) => { ereignisse.set(`${zielObj === fenster ? "w" : "d"}:${typ}`, f); return ereignisAb; },
    fenster: () => fenster,
    dokument: () => dokument,
    jetzt: () => "2026-12-18T16:05:00Z",
    planen: U.planen,
    abbrechen: U.abbrechen,
  };
  const stop = pulsStarten({ an: () => true, porten });
  return { stop, hoerer, ab, ereignisse, ereignisAb, fenster, U, st, gezeigt };
}
afterEach(() => { vi.restoreAllMocks(); });

describe("① AN : les sonnettes qui existent déjà", () => {
  it("quatre abonnements, trois écoutes de l'écran, l'accès PL_PULS posé", () => {
    const a = aufbau();
    expect(Object.values(a.hoerer).every((f) => typeof f === "function")).toBe(true);
    expect([...a.ereignisse.keys()].sort()).toEqual(["d:visibilitychange", "w:offline", "w:online"]);
    expect(typeof a.fenster.PL_PULS.lebt).toBe("function");
    expect(a.U.offen()).toBe(0);                     // aucune minuterie sans sonnette
    a.stop();
  });
});

describe("② regroupement", () => {
  it("rien avant 2 s ; à 2 s, UNE relecture avec les sonnettes dédoublonnées", async () => {
    const a = aufbau();
    a.hoerer.app_state({ key: "state:ketten" }); a.hoerer.app_state({ key: "state:ketten" }); a.hoerer.app_state({ key: "plan:week:2026-12-14" });
    a.hoerer.zwilling(); a.hoerer.zwilling();
    await a.U.weiter(FENSTER_MS - 1);
    expect(a.st.ziel).not.toHaveBeenCalled();
    await a.U.weiter(1);
    expect(a.st.ziel).toHaveBeenCalledTimes(1);
    expect(a.st.ziel.mock.calls[0][0]).toEqual([
      { quelle: "app_state", schluessel: "state:ketten" }, { quelle: "app_state", schluessel: "plan:week:2026-12-14" }, { quelle: "zwilling" },
    ]);
    a.stop();
  });
  it("30 sonnettes en 10 s → au plus une relecture par 2 s", async () => {
    const a = aufbau();
    for (let i = 0; i < 30; i++) { a.hoerer.app_state({ key: `plan:week:2026-12-${10 + (i % 5)}` }); await a.U.weiter(333); }
    await a.U.weiter(FENSTER_MS);
    expect(a.st.ziel.mock.calls.length).toBeLessThanOrEqual(Math.ceil((30 * 333 + FENSTER_MS) / FENSTER_MS));
    expect(a.st.ziel.mock.calls.length).toBeGreaterThanOrEqual(4);
    a.stop();
  });
  it("relecture d'avant pas finie → la suivante attend 5 s", async () => {
    const fertig = []; const a = aufbau({ ziel: vi.fn(() => new Promise((r) => fertig.push(r))) });
    a.hoerer.app_state({ key: "state:ketten" });
    await a.U.weiter(FENSTER_MS);                      // t = 2 s : relecture 1 part (et ne revient pas)
    expect(a.st.ziel).toHaveBeenCalledTimes(1);
    a.hoerer.app_state({ key: "state:ln" });
    await a.U.weiter(FENSTER_MS);                      // t = 4 s : la 1 tourne encore → attente de 5 s
    expect(a.st.ziel).toHaveBeenCalledTimes(1);
    fertig[0](true);
    await a.U.weiter(LAST_MS - 1);                     // t = 9 s - 1 ms : toujours rien
    expect(a.st.ziel).toHaveBeenCalledTimes(1);
    await a.U.weiter(1);                               // t = 9 s : la 2 part
    expect(a.st.ziel).toHaveBeenCalledTimes(2);
    expect(a.st.ziel.mock.calls[1][0]).toEqual([{ quelle: "app_state", schluessel: "state:ln" }]);
    fertig[1](true);
    a.stop();
  });
  it("la ville n'a pas fini sa lecture d'ouverture (pas de PL_APP.pulsRelesen) : rien ne casse, rien n'est relu", async () => {
    const a = aufbau({ ziel: null });
    a.hoerer.rechte();
    await a.U.weiter(FENSTER_MS);
    expect(a.U.offen()).toBe(0);
    a.stop();
  });
});

describe("③ onglet caché, ville absente", () => {
  it("caché → 0 relecture ; visible → une seule", async () => {
    const a = aufbau({ sichtbar: false });
    for (let i = 0; i < 5; i++) a.hoerer.app_state({ key: "state:ketten" });
    await a.U.weiter(60000);
    expect(a.st.ziel).not.toHaveBeenCalled();
    a.st.sichtbar = true; a.ereignisse.get("d:visibilitychange")();
    await a.U.weiter(0);
    expect(a.st.ziel).toHaveBeenCalledTimes(1);
    expect(a.st.ziel.mock.calls[0][0]).toEqual([{ quelle: "app_state", schluessel: "state:ketten" }]);
    a.stop();
  });
});

describe("④ le bandeau", () => {
  it("au départ : Live, « Stand nicht gelesen » (rien n'a encore été relu par le pouls)", () => {
    const a = aufbau();
    expect(a.gezeigt[0]).toEqual({ art: "live", wort: "Live", text: "Live · Stand nicht gelesen" });
    a.stop();
  });
  it("après une relecture réussie : « Stand » = l'heure de la relecture, à Berlin", async () => {
    const a = aufbau();
    a.hoerer.zwilling();
    await a.U.weiter(FENSTER_MS);
    expect(a.gezeigt.at(-1).text).toBe("Live · Stand 17:05");
    a.stop();
  });
  it("relecture qui ne relit rien (false) : le « Stand » ne bouge pas", async () => {
    const a = aufbau({ ziel: vi.fn(async () => false) });
    a.hoerer.app_state({ key: "state:material" });
    await a.U.weiter(FENSTER_MS);
    expect(a.gezeigt.at(-1).text).toBe("Live · Stand nicht gelesen");
    a.stop();
  });
  it("canal refusé → unterbrochen ; hors ligne → Offline ; lebt() suit", () => {
    const a = aufbau();
    a.st.kanal = { status: "CHANNEL_ERROR", seit: "2026-12-18T15:58:00Z" };
    a.ereignisse.get("w:online")();
    expect(a.gezeigt.at(-1).text).toBe("Live unterbrochen seit 16:58 · Stand nicht gelesen");
    expect(a.fenster.PL_PULS.lebt()).toBe(false);
    a.st.online = false; a.ereignisse.get("w:offline")();
    expect(a.gezeigt.at(-1).art).toBe("offline");
    a.st.online = true; a.st.kanal = { status: "SUBSCRIBED" };
    expect(a.fenster.PL_PULS.lebt()).toBe(true);
    a.fenster.PL_PULS.gelesen("2026-12-18T16:30:00Z");
    expect(a.gezeigt.at(-1).text).toBe("Live · Stand 17:30");
    a.stop();
  });
});

describe("⑤ l'arrêt", () => {
  it("désabonne tout, retire le bandeau et PL_PULS, plus aucune relecture ; idempotent", async () => {
    const a = aufbau();
    a.hoerer.app_state({ key: "state:ketten" });
    a.stop(); a.stop();
    for (const f of Object.values(a.ab)) expect(f).toHaveBeenCalledTimes(1);
    expect(a.ereignisAb).toHaveBeenCalledTimes(3);
    expect(a.fenster.PL_PULS).toBeUndefined();
    expect(a.gezeigt.at(-1)).toBe(null);
    await a.U.weiter(60000);
    expect(a.st.ziel).not.toHaveBeenCalled();
    a.hoerer.app_state({ key: "state:ketten" });
    await a.U.weiter(60000);
    expect(a.st.ziel).not.toHaveBeenCalled();
  });
});

describe("⑥ la relecture ciblée (pulsLesen.js)", () => {
  const leserBank = () => ({ dossiers: vi.fn(async () => ({ liste: ["neu"] })), leitstand: vi.fn(async () => ({ w: 2 })), soll: vi.fn(async () => ({ soll: [1] })), regler: vi.fn(async () => null), selbst: vi.fn(async () => { throw new Error("tombée"); }), autonomie: vi.fn(async () => null), meinZwilling: vi.fn(async () => null), katalog: vi.fn(async () => null), verteilung: vi.fn(async () => null), eskalation: vi.fn() });
  const app = () => ({ _profil: "chefin", _heute: "2026-12-18", _q: { dossiers: { liste: ["alt"] }, leitstand: { w: 1 }, selbst: { alt: true }, eskalation: { e: 1 } } });
  it("state:ketten → seulement les dossiers ; le reste garde sa valeur", async () => {
    const L = leserBank(), A = app(), teil = vi.fn(async () => {}), voll = vi.fn();
    const r = await pulsRelesenBauen({ app: A, leser: L, voll, teil })([{ quelle: "app_state", schluessel: "state:ketten" }]);
    expect(r).toBe(true);
    expect(L.dossiers).toHaveBeenCalledWith({ profil: "chefin", heute: "2026-12-18" });
    expect(L.leitstand).not.toHaveBeenCalled(); expect(L.eskalation).not.toHaveBeenCalled(); expect(voll).not.toHaveBeenCalled();
    const q = teil.mock.calls[0][0];
    expect(q.dossiers).toEqual({ liste: ["neu"] });
    expect(q.leitstand).toEqual({ w: 1 });
    expect([...q._teil]).toEqual(["dossiers"]);
  });
  it("Broadcast zwilling : une lecture tombée ou vide garde sa dernière valeur (jamais null par-dessus)", async () => {
    const L = leserBank(), A = app(), teil = vi.fn(async () => {});
    await pulsRelesenBauen({ app: A, leser: L, voll: vi.fn(), teil })([{ quelle: "zwilling" }]);
    const q = teil.mock.calls[0][0];
    expect(q.selbst).toEqual({ alt: true });
    expect(q.soll).toEqual({ soll: [1] });
    expect(q._teil.has("autopilotStufen")).toBe(true);
    expect(L.eskalation).not.toHaveBeenCalled();
  });
  it("droits → la relecture complète d'aujourd'hui", async () => {
    const voll = vi.fn(async () => {}), teil = vi.fn();
    expect(await pulsRelesenBauen({ app: app(), leser: leserBank(), voll, teil })([{ quelle: "rechte" }])).toBe(true);
    expect(voll).toHaveBeenCalledTimes(1); expect(teil).not.toHaveBeenCalled();
  });
  it("Material (aucune lecture du Planspiel) et paie → rien relu, false", async () => {
    const L = leserBank(), teil = vi.fn();
    expect(await pulsRelesenBauen({ app: app(), leser: L, voll: vi.fn(), teil })([{ quelle: "app_state", schluessel: "state:material" }, { quelle: "app_state", schluessel: "state:lohnsaetze" }])).toBe(false);
    expect(teil).not.toHaveBeenCalled();
    for (const f of Object.values(L)) expect(f).not.toHaveBeenCalled();
  });
  it("tout est tombé → false, rien de recalculé", async () => {
    const L = { ...leserBank(), dossiers: vi.fn(async () => { throw new Error("x"); }) }, teil = vi.fn();
    expect(await pulsRelesenBauen({ app: app(), leser: L, voll: vi.fn(), teil })([{ quelle: "app_state", schluessel: "state:ketten" }])).toBe(false);
    expect(teil).not.toHaveBeenCalled();
  });
});

describe("⑦ l'hôte (appDaten.jsx) : AUS rien, AN la relecture ciblée branchée", () => {
  it("AUS : ni pulsRelesen, ni rien de neuf sur PL_APP", async () => {
    const SK = await import("../../../../lib/schalterKarte.js");
    SK.schalterLeserSetzen(() => ({}));
    try {
      const { appDatenLaden } = await import("../PlanspielTor.jsx");
      const app = {};
      await appDatenLaden(app, "chefin", async () => ({ soll: null }));
      expect(app.pulsRelesen).toBeUndefined();
      expect(Object.keys(app).filter((k) => k !== "_relesen").sort()).toEqual(["_heute", "_profil", "_q", "einstellen", "einstellenMontieren", "einstellenZusatz", "fiche", "lesen", "meineSchritte", "projekte", "rechte", "werte"].sort());
      if (app._relesen) clearTimeout(app._relesen);
    } finally { SK.schalterLeserSetzen(null); }
  });
  it("AN : pulsRelesen posé ; droits → la relecture complète (la porte d'origine), « Ja » après une relecture ciblée relit TOUT", async () => {
    const SK = await import("../../../../lib/schalterKarte.js");
    SK.schalterLeserSetzen(() => ({ "planspiel:jumeau_live_1218": "an" }));
    try {
      const { appDatenLaden } = await import("../PlanspielTor.jsx");
      const app = {};
      const laden = vi.fn(async () => ({ soll: { soll: [{ ziel: "gesamt", wert: 0.9, einheit: "anteil" }], darf_regeln: true } }));
      await appDatenLaden(app, "chefin", laden);
      expect(typeof app.pulsRelesen).toBe("function");
      expect(laden).toHaveBeenCalledTimes(1);
      expect(await app.pulsRelesen([{ quelle: "rechte" }])).toBe(true);
      expect(laden).toHaveBeenCalledTimes(2);
      // une sonnette qu'aucune lecture du Planspiel ne lit : rien relu, la porte d'origine non appelée
      expect(await app.pulsRelesen([{ quelle: "app_state", schluessel: "state:material" }])).toBe(false);
      expect(laden).toHaveBeenCalledTimes(2);
      if (app._relesen) clearTimeout(app._relesen);
    } finally { SK.schalterLeserSetzen(null); }
  });
});

describe("⑧ réseau et retour du canal (§D.6, idée reprise de l'E2 de la fenêtre V2, 9b5543aced)", () => {
  it("hors ligne → 0 relecture ; le réseau revient → une relecture", async () => {
    const a = aufbau({ online: false });
    a.hoerer.app_state({ key: "state:ketten" });
    await a.U.weiter(30000);
    expect(a.st.ziel).not.toHaveBeenCalled();
    a.st.online = true; a.ereignisse.get("w:online")();
    await a.U.weiter(FENSTER_MS);
    expect(a.st.ziel).toHaveBeenCalledTimes(1);
    expect(a.st.ziel.mock.calls[0][0]).toContainEqual({ quelle: "app_state", schluessel: "state:ketten" });
    a.stop();
  });
  it("canal coupé puis revenu → UNE relecture complète (« wieder »), pas avant", async () => {
    const a = aufbau({ kanal: { status: "CHANNEL_ERROR", seit: "2026-12-18T16:00:00Z" } });
    await a.U.weiter(10000);
    expect(a.st.ziel).not.toHaveBeenCalled();
    a.st.kanal = { status: "SUBSCRIBED", seit: "2026-12-18T16:01:00Z" };
    a.ereignisse.get("d:visibilitychange")();
    await a.U.weiter(FENSTER_MS);
    expect(a.st.ziel).toHaveBeenCalledTimes(1);
    expect(a.st.ziel.mock.calls[0][0]).toEqual([{ quelle: "wieder" }]);
    a.ereignisse.get("d:visibilitychange")();          // toujours live : pas de seconde relecture
    await a.U.weiter(10000);
    expect(a.st.ziel).toHaveBeenCalledTimes(1);
    a.stop();
  });
});
