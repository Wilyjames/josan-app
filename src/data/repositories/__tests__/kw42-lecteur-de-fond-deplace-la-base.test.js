// ============================================================
//  09.10.2026 · LA KW 42 DU CLASSEUR (8) EFFACÉE PAR UNE FENÊTRE OUVERTE.
//
//  CE QUI S'EST PASSÉ EN PRODUCTION. 17 h 19 : l'outil écrit la KW 42
//  (version 259). Une fenêtre de la Disposition était ouverte depuis
//  l'après-midi avec l'ancienne semaine à l'écran. 17 h 20 : dans cette
//  fenêtre, les documents « Echtzeit 452 » relisent la semaine — et cette
//  lecture DÉPLAÇAIT la base de la fusion (W2) vers la version 259, alors que
//  l'écran gardait l'ancienne. 17 h 52 : une affectation à Kirch Göns. La
//  fusion compare l'écran périmé à la base neuve, prend tout l'écart pour une
//  saisie et réécrit l'ancienne semaine (versions 260 à 262).
//
//  LE BANC REJOUE CETTE SUITE avec la mécanique du banc W2 (même magasin,
//  même compare-and-swap, une session = un graphe de modules).
//   ① rouge avant : un lecteur qui déplace la base défait l'écriture du tiers ;
//   ② le lecteur de fond passe `{ basis: false }` : l'écriture du tiers tient
//      ET la saisie de la fenêtre aussi.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const TAG = "2026-KW42";
const KEY = "plan:week:" + TAG;

// ------------------------------------------------------------
//  LE MAGASIN — la mécanique de `supabase.js`, reprise du banc du n°428.
// ------------------------------------------------------------
function welt() {
  const tisch = new Map();
  let vorSchreiben = null;          // le geste d'un TROISIÈME, glissé entre deux
  const speicher = {
    async get(key) {
      const r = tisch.get(key);
      return r ? { value: r.value, version: r.version, da: true } : null;
    },
    async set(key, value, erwartung) {
      if (vorSchreiben) { const f = vorSchreiben; vorSchreiben = null; await f(key); }
      const r = tisch.get(key);
      if (erwartung && erwartung.v != null && erwartung.da) {
        if (!r || r.version !== erwartung.v) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
        tisch.set(key, { value, version: r.version + 1 });
        return { version: r.version + 1 };
      }
      const v = (r ? r.version : 0) + 1;      // le repli inconditionnel
      tisch.set(key, { value, version: v });
      return { version: v };
    },
    subscribe() { return () => {}; },
  };
  return {
    speicher, tisch,
    dazwischen: (f) => { vorSchreiben = f; },
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
  };
}

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
}

// ------------------------------------------------------------
//  LA SEMAINE D'ESSAI — deux Kästen, chacun avec ses sid POSÉS.
// ------------------------------------------------------------
const leerTag = (s) => [null, null, null, null, null, null, null, null, "", "", "", "", "", s];
const block = (nr, titel) => ({
  a: "", rn: "", t: Array(7).fill(titel),
  d: Array.from({ length: 7 }, (_, d) => leerTag(`s1-w2-${nr}-${d}`)),
  p: [], m: [],
});
const SAAT = { tag: TAG, monday: "2026-10-05T00:00:00.000Z", blocks: [block("A", "Nordstrecke"), block("B", "Südtunnel")] };

let w;
beforeEach(() => {
  w = welt();
  vi.stubGlobal("window", {});
  // SIM5 T4 · PRÉMISSE RÉÉCRITE AVEC SA SOURCE — 9d0963d99
  // (ABW-PLAN-MAGAZIN-STANDARD-01) : en mode équipe (`window.storage` posé,
  // comme ici), le magasin du plan SANS drapeau n'est plus « kv » mais
  // « tables », et `readWeek` / `wocheAblage.ablegen` attendent la décision
  // d'équipe (`planungBackendBereit`). Ce banc mesure la chaîne du KV avec le
  // compare-and-swap du n°428 (le monde `welt()` ci-dessus) : il la choisit donc
  // EXPLICITEMENT par le drapeau local de recette, comme 9d0963d99 l'a fait pour
  // agenten-konf2-S10. Sans cela, la session part aux tables (fetch réel).
  const ls = stubLocalStorage();
  ls.setItem("v2:read_from", "kv");
  vi.stubGlobal("localStorage", ls);
  vi.resetModules();
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

async function sitzung(drole = "einsatzleiter") {
  vi.resetModules();
  window.storage = w.speicher;
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  const V = await import("../../../lib/verlauf.js");
  V.setVerlaufAkteur({ name: "Planer " + drole, rolle: "Einsatzleitung", drole });
  const P = await import("../planung.js");
  return { S, V, P, repo: P.planungRepository };
}

/** L'outil de la Dispo (woche-ersetzen) : il écrit la semaine du classeur,
 *  hors de toute fenêtre, en remplaçant le Kasten B. */
async function klassorSchreiben() {
  const neu = JSON.parse(JSON.stringify(w.lies(KEY)));
  neu.blocks[1].t = Array(7).fill("Main KORIDOR");
  neu.blocks[1].d[2][1] = "Arge Stölting";
  const r = w.tisch.get(KEY);
  w.tisch.set(KEY, { value: JSON.stringify(neu), version: r.version + 1 });
}

describe("KW 42 · une lecture de fond ne déplace pas la base de la fusion", () => {
  it("① rouge avant : la lecture qui déplace la base fait réécrire l'ancienne semaine", async () => {
    w.saeen(KEY, SAAT);
    const fenster = await sitzung("einsatzleiter");
    const amSchirm = await fenster.repo.readWeek(TAG);        // l'écran de l'après-midi
    await klassorSchreiben();                                 // 17 h 19, hors de la fenêtre
    await fenster.repo.readWeek(TAG);                         // 17 h 20, lecture QUI DÉPLACE la base
    amSchirm.blocks[0].days[2].kunde = "Kirch Göns";          // 17 h 52, une saisie
    await fenster.repo.writeWeekZusammengefuehrt(TAG, amSchirm);
    const jetzt = w.lies(KEY);
    expect(jetzt.blocks[1].t[2], "le chemin d'avant DÉFAIT le classeur : sans ce rouge, le vert du ② ne prouve rien").toBe("Südtunnel");
  });

  it("② la lecture de fond `{ basis: false }` : le classeur tient, la saisie aussi", async () => {
    w.saeen(KEY, SAAT);
    const fenster = await sitzung("einsatzleiter");
    const amSchirm = await fenster.repo.readWeek(TAG);
    await klassorSchreiben();
    await fenster.repo.readWeek(TAG, { basis: false });       // documents Echtzeit 452
    amSchirm.blocks[0].days[2].kunde = "Kirch Göns";
    await fenster.repo.writeWeekZusammengefuehrt(TAG, amSchirm);
    const jetzt = w.lies(KEY);
    expect(jetzt.blocks[1].t[2], "le classeur écrit par l'outil a disparu").toBe("Main KORIDOR");
    expect(jetzt.blocks[1].d[2][1]).toBe("Arge Stölting");
    expect(jetzt.blocks[0].d[2][1], "la saisie de la fenêtre a disparu").toBe("Kirch Göns");
  });

  it("③ l'écran qui ADOPTE la semaine lue la retient comme base (planBasisUebernehmen)", async () => {
    w.saeen(KEY, SAAT);
    const fenster = await sitzung("einsatzleiter");
    await fenster.repo.readWeek(TAG);
    await klassorSchreiben();
    const neu = await fenster.repo.readWeek(TAG, { basis: false });   // le temps réel
    fenster.P.planBasisUebernehmen(TAG, neu);                         // l'écran l'applique
    neu.blocks[0].days[2].kunde = "Kirch Göns";
    await fenster.repo.writeWeekZusammengefuehrt(TAG, neu);
    const jetzt = w.lies(KEY);
    expect(jetzt.blocks[1].t[2]).toBe("Main KORIDOR");
    expect(jetzt.blocks[0].d[2][1]).toBe("Kirch Göns");
  });

  it("④ les lecteurs de fond de l'app passent `{ basis: false }`", async () => {
    const { readFileSync } = await import("node:fs");
    const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
    for (const f of ["../../schichtTor.js", "../../../lib/baustelleCascade.js", "../../../modules/kraftstoff/hooks.js",
      "../../../modules/kraftstoff/components/VerbrauchMeineWoche.jsx", "../../../modules/dokumentation/repository.js"]) {
      const q = lies(f);
      const aufrufe = q.match(/planungRepository\.readWeek\([^)]*\)/g) || [];
      expect(aufrufe.length, f).toBeGreaterThan(0);
      for (const a of aufrufe) expect(a, `${f} : ${a}`).toMatch(/basis:\s*false/);
    }
  });
});
