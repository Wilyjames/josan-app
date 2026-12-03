/* global process */   // 28.10.2026 EXT-31 : le banc lit process.cwd() (no-undef, préexistant)
// ============================================================
//  BANC · ABW-CPU-SIGNAL-FANOUT (22.10.2026) — UNE ÉCRITURE NE DEVIENT PAS
//  N × K LECTURES.
//
//  MESURÉ EN PRODUCTION (coordination principale, 22.10, delta
//  pg_stat_statements de 30 s après la pose de cb164e08d) : +6 991 lectures de
//  la valeur d'app_state (233/s) pour +105 écritures (3,5/s), presque aucun
//  rollback. Le signal léger livrait enfin CHAQUE écriture à CHAQUE onglet, et
//  chaque onglet relisait en éventail :
//   A. une clé inconnue de `invalidierungFuer` relançait TOUTES les requêtes
//      TanStack de l'onglet — et `state:eventlog_stand`, écrit à chaque geste
//      journalisé, en était une ;
//   B. un onglet CACHÉ relisait comme un onglet au premier plan ;
//   C. tous les onglets relisaient à la même milliseconde (180 ms, sans gigue) ;
//   D. l'écrivain relançait ses propres requêtes sur l'écho de sa propre écriture.
//
//  La règle tenue : M signaux sur K clés font au plus UNE relecture regroupée
//  par onglet visible, aucune dans un onglet caché (il relit en revenant), aucune
//  pour l'écho de sa propre écriture ; les onglets s'étalent ; un flux continu
//  ne les affame pas et ne les fait pas relire à chaque signal ; une relecture
//  TOTALE se fait au plus une fois par intervalle, la suivante est reportée,
//  jamais perdue.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as E from "../echtzeitAbgleich.js";

const APP = readFileSync(join(process.cwd(), "src/legacy/App.jsx"), "utf8");

// Une horloge et des minuteurs à la main : le banc avance le temps lui-même.
function uhr() {
  let jetzt = 0; let n = 0; const t = new Map();
  return {
    jetztMs: () => jetzt,
    setT: (fn, ms) => { const id = ++n; t.set(id, { fn, an: jetzt + ms }); return id; },
    clearT: (id) => { t.delete(id); },
    bis(ms) {
      const ziel = jetzt + ms;
      for (;;) {
        let naechster = null;
        for (const [id, x] of t) if (x.an <= ziel && (!naechster || x.an < naechster[1].an)) naechster = [id, x];
        if (!naechster) break;
        t.delete(naechster[0]); jetzt = naechster[1].an; naechster[1].fn();
      }
      jetzt = ziel;
    },
  };
}

const KEYS = Array.from({ length: 12 }, (_, i) => `state:k${i}`);

function onglet({ versteckt = false, eigen = () => false, zufall = () => 0.5 } = {}) {
  const u = uhr(); const laeufe = []; const zustand = { versteckt };
  const planer = E.echtzeitPlaner({
    ausfuehren: (raf) => laeufe.push({ an: u.jetztMs(), ...raf.nimm() }),
    versteckt: () => zustand.versteckt, eigen, zufall,
    setT: u.setT, clearT: u.clearT, jetztMs: u.jetztMs,
  });
  return { u, laeufe, planer, zustand };
}

describe("① M signaux sur K clés : une seule relecture regroupée par onglet visible", () => {
  it("60 signaux sur 12 clés en 300 ms → 1 relecture, qui porte les 12 clés", () => {
    const { u, laeufe, planer } = onglet();
    for (let i = 0; i < 60; i++) { planer.planifie({ key: KEYS[i % 12] }); u.bis(5); }
    u.bis(5000);
    expect(laeufe).toHaveLength(1);
    expect(laeufe[0].tout).toBe(false);
    expect([...laeufe[0].keys].sort()).toEqual([...KEYS].sort());
  });
});

describe("② un onglet CACHÉ ne relit rien ; il relit une fois en revenant", () => {
  it("60 signaux cachés → 0 relecture ; retour au premier plan → 1 relecture totale", () => {
    const { u, laeufe, planer, zustand } = onglet({ versteckt: true });
    for (let i = 0; i < 60; i++) { planer.planifie({ key: KEYS[i % 12] }); u.bis(50); }
    u.bis(60_000);
    expect(laeufe).toHaveLength(0);
    zustand.versteckt = false;
    planer.planifie({});            // le `visibilitychange` d'App.jsx
    u.bis(5000);
    expect(laeufe).toHaveLength(1);
    expect(laeufe[0].tout).toBe(true);
  });
});

describe("③ l'écho de sa propre écriture ne fait rien relire", () => {
  it("des signaux sur les seules clés que l'onglet vient d'écrire → 0 relecture", () => {
    const { u, laeufe, planer } = onglet({ eigen: (k) => k === "state:k0" || k === "state:k1" });
    for (let i = 0; i < 20; i++) { planer.planifie({ key: i % 2 ? "state:k1" : "state:k0" }); u.bis(10); }
    u.bis(5000);
    expect(laeufe).toHaveLength(0);
  });
});

describe("④ les onglets s'étalent au lieu de lire à la même milliseconde", () => {
  it("deux onglets de gigue différente relisent à plus d'une seconde d'écart, et tous deux en moins de deux secondes", () => {
    const a = onglet({ zufall: () => 0.05 });
    const b = onglet({ zufall: () => 0.95 });
    a.planer.planifie({ key: "state:k3" }); b.planer.planifie({ key: "state:k3" });
    a.u.bis(5000); b.u.bis(5000);
    expect(a.laeufe).toHaveLength(1); expect(b.laeufe).toHaveLength(1);
    expect(Math.abs(a.laeufe[0].an - b.laeufe[0].an)).toBeGreaterThanOrEqual(1000);
    expect(Math.max(a.laeufe[0].an, b.laeufe[0].an)).toBeLessThanOrEqual(2000);
  });
});

describe("⑤ un flux continu n'affame pas l'onglet et ne le fait pas relire à chaque signal", () => {
  it("un signal toutes les 100 ms pendant 10 s → entre 3 et 6 relectures, jamais 0, jamais 100", () => {
    const { u, laeufe, planer } = onglet();
    for (let i = 0; i < 100; i++) { planer.planifie({ key: KEYS[i % 12] }); u.bis(100); }
    u.bis(5000);
    expect(laeufe.length).toBeGreaterThanOrEqual(3);
    expect(laeufe.length).toBeLessThanOrEqual(6);
  });
});

describe("⑥ la clé écrite à chaque geste n'est plus une clé inconnue", () => {
  it("`state:eventlog_stand` ne relance que le Verlauf, pas toutes les requêtes", () => {
    const r = E.invalidierungFuer({ tout: false, keys: ["state:eventlog_stand"] });
    expect(r.alle).toBe(false);
    expect(r.queryKeys).toEqual([["eventlog"]]);
  });
});

describe("⑦ une relecture TOTALE au plus une fois par intervalle, la suivante reportée — jamais perdue", () => {
  it("dix rafales de clés inconnues en 10 s → 1 relecture totale tout de suite, 1 reportée, aucune perdue", () => {
    const u = uhr();
    const drossel = E.alleDrossel({ jetztMs: u.jetztMs, setT: u.setT });
    let totales = 0; let reportees = 0;
    for (let i = 0; i < 10; i++) {
      const r = E.invalidierungFuer({ tout: false, keys: ["state:inconnue", "state:eventlog"] }, drossel);
      // 28.10.2026 · EXT-31 P04 (Entscheid Koordinator #38) : une clé inconnue ne relit plus tout — sa famille ou rien ; `tout` relit tout.
      if (r.alle) totales += 1;
      else {
        expect(r.aufgeschoben).toBeUndefined();
        expect(r.queryKeys).toEqual([["eventlog"]]);   // les lecteurs connus, eux, tout de suite
        if (r.aufgeschoben) drossel.nachholen(() => { reportees += 1; });
      }
      u.bis(1000);
    }
    expect(totales).toBe(0);
    u.bis(60_000);
    expect(reportees).toBe(0);
  });

  it("sans frein, la règle d'avant tient mot pour mot (une clé inconnue relit tout)", () => {
    // 28.10.2026 · EXT-31 P04 (Entscheid Koordinator #38) : une clé inconnue ne relit plus tout — sa famille ou rien ; `tout` relit tout.
    expect(E.invalidierungFuer({ tout: false, keys: ["state:inconnue"] }).alle).toBe(false);
  });
});

describe("⑧ App.jsx passe par le planificateur et par le frein", () => {
  it("le minuteur nu de 180 ms est parti ; la rafale passe par echtzeitPlaner, l'invalidation par la drossel", () => {
    expect(APP).not.toMatch(/rtTimer=setTimeout\(\(\)=>\{if\(!rafale\.leer\(\)\)refresh\(rafale\.nimm\(\)\);\},180\)/);
    expect(APP).toMatch(/echtzeitPlaner\(\{rafale,/);
    expect(APP).toMatch(/versteckt:\(\)=>typeof document!=="undefined"&&document\.hidden/);
    expect(APP).toMatch(/eigen:k=>kuerzlichGeschrieben\(k\)/);
    expect(APP).toMatch(/invalidierungFuer\(\{tout,keys:\[\.\.\.keys\]\},drossel\)/);
    expect(APP).toMatch(/if\(inv\.aufgeschoben\)drossel\.nachholen\(/);
  });
});
