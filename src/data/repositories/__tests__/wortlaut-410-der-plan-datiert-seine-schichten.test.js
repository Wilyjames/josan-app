// ============================================================
//  WORTLAUT 410 ① · SECOND ÉTAGE (CHAÎNE) — LA VRAIE PORTE DU PLAN DATE
//  CHAQUE SCHICHT QU'ELLE CHANGE.
//
//  « c est le dernier etat modifier qui prime » (le propriétaire, 07.10.2026). Le
//  premier étage (src/lib/__tests__/wortlaut-410-der-letzte-stand.test.js)
//  mesure la fonction pure ; ici, la porte `planungRepository` contre le
//  magasin versionné du banc W2 (mécanique de `supabase.js`) : la date et
//  l'auteur arrivent DANS LE MAGASIN, reviennent à l'écran, ne font pas de
//  conflit entre deux planificateurs, et ne desserrent pas le compare-and-swap
//  du n°428.
//
//  Fixtures INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const TAG = "2026-KW41";
const KEY = "plan:week:" + TAG;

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

const leerTag = (s) => [null, null, null, null, null, null, null, null, "", "", "", "", "", s];
const block = (nr, titel) => ({
  a: "", rn: "", t: Array(7).fill(titel),
  d: Array.from({ length: 7 }, (_, d) => leerTag(`s410-${nr}-${d}`)),
  p: [], m: [],
});
const SAAT = { tag: TAG, monday: "2026-10-05T00:00:00.000Z", blocks: [block("A", "Musterstrecke 410"), block("B", "Mustertunnel")] };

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

async function sitzung(name) {
  vi.resetModules();
  window.storage = w.speicher;
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  const V = await import("../../../lib/verlauf.js");
  V.setVerlaufAkteur({ name, rolle: "Einsatzleitung", drole: "einsatzleiter" });
  const P = await import("../planung.js");
  return { repo: P.planungRepository };
}

describe("410 ① CHAÎNE — la date de la Schicht naît à la porte du plan", () => {
  it("une heure changée : la Schicht porte l'heure de l'écriture et son auteur, dans le magasin ET à l'écran", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung("Planer Muster");
    const wa = await A.repo.readWeek(TAG);
    wa.blocks[0].days[1].uhrzeit = "06:00-14:00";
    const vorher = Date.now();
    const r = await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    const st = w.lies(KEY).blocks[0].d[1][16];
    expect(st && st.von).toBe("Planer Muster");
    expect(Date.parse(st.am)).toBeGreaterThanOrEqual(vorher - 1000);
    expect(w.lies(KEY).blocks[0].d[0].length, "le lundi n'a pas bougé : pas de date").toBeLessThan(17);
    expect(r.woche.blocks[0].days[1].stand, "l'écran reçoit la même date").toEqual(st);
  });

  it("une seconde écriture sans changement de cette Schicht garde sa date", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung("Planer Muster");
    const wa = await A.repo.readWeek(TAG);
    wa.blocks[0].days[1].uhrzeit = "06:00-14:00";
    const r1 = await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    const erste = w.lies(KEY).blocks[0].d[1][16];
    const w2 = JSON.parse(JSON.stringify(r1.woche));
    w2.blocks[1].days[3].kunde = "Muster Tunnel AG";
    await new Promise((ok) => setTimeout(ok, 5));
    await A.repo.writeWeekZusammengefuehrt(TAG, w2);
    const jetzt = w.lies(KEY);
    expect(jetzt.blocks[0].d[1][16]).toEqual(erste);
    expect(jetzt.blocks[1].d[3][16].am > erste.am).toBe(true);
  });

  it("deux planificateurs : les dates ne font jamais un conflit, chacun date SA Schicht", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung("Planer A");
    const B = await sitzung("Planer B");
    const wa = await A.repo.readWeek(TAG);
    const wb = await B.repo.readWeek(TAG);
    wa.blocks[0].days[1].kunde = "Bahnbau Muster";
    wb.blocks[1].days[2].kunde = "Tunnel Muster";
    await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    const rb = await B.repo.writeWeekZusammengefuehrt(TAG, wb);
    expect(rb.konflikte).toEqual([]);
    const jetzt = w.lies(KEY);
    expect(jetzt.blocks[0].d[1][16].von).toBe("Planer A");
    expect(jetzt.blocks[1].d[2][16].von).toBe("Planer B");
  });

  it("le compare-and-swap du n°428 tient toujours : une page périmée ne réécrit pas la semaine", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung("Planer A");
    const B = await sitzung("Planer B");
    const wa = await A.repo.readWeek(TAG);
    const wb = await B.repo.readWeek(TAG);
    wa.blocks[0].days[1].kunde = "Bahnbau Muster";
    wb.blocks[1].days[2].kunde = "Tunnel Muster";
    await A.repo.writeWeek(TAG, wa);
    let refus = null;
    try { await B.repo.writeWeek(TAG, wb); } catch (e) { refus = e; }
    expect(refus && refus.kollision).toBe(true);
  });
});
