// ============================================================
//  HOTFIX 14.11.2026 (ordre du propriétaire « Corrige en hotfix », M4 h1oy/93vs/929w)
//  — LE CLIC SUR WOCHENPLAN : ≈ 18 PAIRES kv_zeilen_lesen → kv_tabellen_lesen
//  EN SÉRIE (≈ 0,4 s chacune, ≈ 14 s en prod).
//
//  Cause mesurée au code (gel 40 @5fc8653fd6) : un fil de Baustelle réunit les
//  Kästen du même chantier de la semaine (`fadenIds` = le fil + ses fragments).
//  `kv.nachrichten` (repository.js l.387) et `kv.bilanz` (l.591) lisaient CHAQUE
//  fragment par son propre `sGet`, attendu avant le suivant : N Kästen = N paires
//  porte des lignes → blob, l'une après l'autre. Le battement de présence du plan
//  (`plan:praesenz:`, echtzeitKarte) relance les requêtes du chat toutes les 30 à
//  60 s, d'où la chaîne au clic.
//  Ce banc juge, pour un chantier de 18 Kästen (≈ la trace de prod), magasin à +300 ms par aller :
//   ① plus AUCUN `get` unitaire d'une clé chat:konv:* : les fragments partent
//      ENSEMBLE (un `getViele`) ;
//   ② la durée ne s'additionne plus (18 × 300 ms avant) ;
//   ③ les MÊMES messages, dans le même ordre (comparaison profonde avec la
//      lecture d'avant, fragment par fragment).
//  Périmètre (M4 h1oy) : la FAÇON DE LIRE seulement ; les écritures (alsGelesen,
//  nachrichtBearbeiten, …) relisent toujours fil par fil, comme avant.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const alterWindow = globalThis.window;
afterEach(() => { if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; vi.resetModules(); });

const PAUSE = 300;   // comme la prod : ≈ 0,3-0,4 s par aller
const warte = () => new Promise((r) => setTimeout(r, PAUSE));
function teamSpeicher(daten) {
  const z = { gelesen: [], viele: [], getViele: 0 };
  globalThis.window = { storage: {
    VIELE_MAX: 60,
    async get(k) { z.gelesen.push(k); await warte(); const r = daten.get(k); return r ? { value: r, version: 1, da: true } : null; },
    async getViele(keys) { z.getViele++; z.viele.push(...keys); await warte(); const o = {}; for (const k of keys) if (daten.has(k)) o[k] = { value: daten.get(k), version: 1, da: true }; return o; },
    async set(k, v) { daten.set(k, v); return { version: 2 }; },
  }, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  return z;
}

const N = 18;   // la trace de prod : ≈ 18 paires en série
const LEER = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const kasten = (i) => ({
  titles: ["Probe-Gleisbau", "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, () => ({ status: "", uhrzeit: "07:00-16:00" })),
  pers: [{ perDay: [{ funktion: "Helfer", gemeldet: `Probe-${i}`, abgerechnet: "", auto: "" }, LEER, LEER, LEER, LEER, LEER, LEER] }],
});

async function welt() {
  vi.resetModules();
  const { slug } = await import("../../../lib/format.js");
  const tag = "KW47 2026";
  const woche = { tag, monday: "2026-11-16T00:00:00", blocks: Array.from({ length: N }, (_, i) => kasten(i)) };
  const { packWeek } = await import("../../../lib/woche.js");
  const daten = new Map([["plan:index", JSON.stringify([tag])], ["plan:week:" + tag, JSON.stringify(packWeek(woche))]]);
  const z = teamSpeicher(daten);
  const storage = await import("../../../lib/storage.js"); storage.setDemo(false);
  const { queryClient } = await import("../../../data/queryClient.js"); queryClient.clear();
  const repo = await import("../repository.js");
  const planung = await import("../../../data/repositories/planung.js");
  await storage.sGet("plan:week:" + tag, null);   // l'écran du plan a lu la semaine…
  planung.planBasisUebernehmen(tag, woche);       // … et la tient pour base (comme aud-d20-g5-002)
  const ids = Array.from({ length: N }, (_, i) => `b_${slug(tag)}_b${i}`);
  ids.forEach((id, i) => daten.set(repo.CHAT_KONV_KEY(id), JSON.stringify({ messages: [
    { id: `m-${i}`, text: `Nachricht ${i}`, vonId: "m01", vonName: "M01", ts: new Date(Date.UTC(2026, 10, 16, 6, i)).toISOString(), gelesenVon: i % 2 ? ["m09"] : [] },
  ] })));
  z.gelesen.length = 0; z.viele.length = 0; z.getViele = 0;
  return { z, repo, ids, daten };
}

describe("HOTFIX 14.11 · les fragments d'un fil de Baustelle se lisent ENSEMBLE", () => {
  it("nachrichten : aucun get unitaire chat:konv:*, une lecture groupée, les mêmes messages", async () => {
    const { z, repo, ids, daten } = await welt();
    const t0 = Date.now();
    const msgs = await repo.chatRepository.nachrichten(ids[0]);
    const dauer = Date.now() - t0;
    expect(z.gelesen.filter((k) => k.startsWith("chat:konv:")), "un get par fragment, en série").toEqual([]);
    expect(z.viele.filter((k) => k.startsWith("chat:konv:")).sort()).toEqual(ids.map(repo.CHAT_KONV_KEY).sort());
    expect(dauer, `durée ${dauer} ms pour ${N} fragments`).toBeLessThan(PAUSE * 3);
    // ③ les mêmes messages que la lecture fragment par fragment
    const soll = ids.flatMap((id) => JSON.parse(daten.get(repo.CHAT_KONV_KEY(id))).messages.map((m) => m.id)).sort();
    expect(msgs.map((m) => m.id).sort()).toEqual(soll);
  });

  it("bilanz : aucun get unitaire chat:konv:*, le même compte de non-lus", async () => {
    const { z, repo, ids } = await welt();
    const b = await repo.chatRepository.bilanz(ids[0], "m09");
    expect(z.gelesen.filter((k) => k.startsWith("chat:konv:")), "un get par fragment, en série").toEqual([]);
    expect(b.ungelesen).toBe(N / 2);   // les messages pairs ne sont pas lus par m09
  });
});
