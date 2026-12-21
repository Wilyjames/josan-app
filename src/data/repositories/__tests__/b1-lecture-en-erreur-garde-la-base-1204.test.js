// ============================================================
//  M10-B1 (04.12.2026) — circuit temps réel → base de la fusion (W2).
//  App.jsx (relecture sur signal `app_state_rt`) appelle
//  `readWeek(tag,{basis:false}).catch(() => undefined)` puis
//  `planBasisUebernehmen(tag, w)`. Une lecture EN ERREUR (timeout serveur)
//  rendait `undefined`, et la base devenait une semaine VIDE : la fusion
//  suivante prenait alors toute la semaine de l'écran pour une saisie et
//  défaisait l'écriture d'un collègue. `null` (semaine supprimée) garde son
//  sens ; `undefined` (rien lu) ne touche plus la base.
//  Mécanique du magasin reprise du banc kw42-lecteur-de-fond. Données inventées.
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

describe("B1 · une relecture en erreur ne vide pas la base de la fusion", () => {
  it("la base reste la semaine lue, et l'écriture du collègue tient", async () => {
    w.saeen(KEY, SAAT);
    const fenster = await sitzung("einsatzleiter");
    const amSchirm = await fenster.repo.readWeek(TAG);         // l'écran
    fenster.P.planBasisUebernehmen(TAG, undefined);            // signal temps réel, lecture tombée (catch → undefined)
    const basis = fenster.P.planBasis(TAG);
    expect(basis && basis.blocks.length, "la base a été remplacée par une semaine vide").toBe(2);
    await klassorSchreiben();                                  // un collègue écrit le Kasten B
    amSchirm.blocks[0].days[2].kunde = "Kirch Göns";           // ma saisie sur le Kasten A
    await fenster.repo.writeWeekZusammengefuehrt(TAG, amSchirm);
    const jetzt = w.lies(KEY);
    expect(jetzt.blocks[1].t[2], "l'écriture du collègue a été défaite").toBe("Main KORIDOR");
    expect(jetzt.blocks[0].d[2][1], "ma saisie a disparu").toBe("Kirch Göns");
  });
  it("GARDE · `null` (semaine supprimée) reste une base vide", async () => {
    w.saeen(KEY, SAAT);
    const fenster = await sitzung("einsatzleiter");
    await fenster.repo.readWeek(TAG);
    fenster.P.planBasisUebernehmen(TAG, null);
    const b = fenster.P.planBasis(TAG);
    expect(b && b.blocks.length).toBe(0);
  });
});
