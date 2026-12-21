// ============================================================
//  HOTFIX 15.11.2026 (élargissement M4 8q1l, mesure M3.ma-a 0w34) — LA PASSE DE
//  BADGES SUR 11 SEMAINES : 44 LECTURES UNITAIRES EN SÉRIE.
//
//  Monde de ma-a : 11 semaines, 2 Kästen du même chantier par semaine (fils
//  fusionnés), aucune semaine déjà chargée par l'écran du plan (planBasis vide).
//  Sur le gel 40, chaque bilan relisait :
//    plan:index (repository.js l.289 — imFlugLesen ne partage que le SIMULTANÉ),
//    plan:week:<tag> (l.297, un par fil), puis chaque chat:konv:* (l.591).
//  Ce banc compte les lectures UNITAIRES (window.storage.get) et les lectures
//  groupées (getViele), pour deux gestes :
//   ① les bilans de 11 fils l'un après l'autre (le geste mesuré par ma-a) ;
//   ② la passe réelle des badges (useSchichtUnread, chemin KV) sur les 11 fils.
//  Et il vérifie que les bilans et les messages sont les MÊMES qu'avant.
//  Périmètre : la façon de LIRE ; les écritures relisent fil par fil (inchangées).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const alterWindow = globalThis.window;
afterEach(() => { if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; vi.resetModules(); });

function teamSpeicher(daten) {
  const z = { gelesen: [], viele: [], getViele: 0 };
  globalThis.window = { storage: {
    VIELE_MAX: 60,
    async get(k) { z.gelesen.push(k); await new Promise((r) => setTimeout(r, 5)); const r = daten.get(k); return r ? { value: r, version: 1, da: true } : null; },
    async getViele(keys) { z.getViele++; z.viele.push(...keys); await new Promise((r) => setTimeout(r, 5)); const o = {}; for (const k of keys) if (daten.has(k)) o[k] = { value: daten.get(k), version: 1, da: true }; return o; },
    async set(k, v) { daten.set(k, v); return { version: 2 }; },
  }, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  return z;
}

const W = 11;
const LEER = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const kasten = (i) => ({
  titles: ["Probe-Gleisbau", "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, () => ({ status: "", uhrzeit: "07:00-16:00" })),
  pers: [{ perDay: [{ funktion: "Helfer", gemeldet: `Probe-${i}`, abgerechnet: "", auto: "" }, LEER, LEER, LEER, LEER, LEER, LEER] }],
});

async function welt() {
  vi.resetModules();
  const { slug } = await import("../../../lib/format.js");
  const { packWeek } = await import("../../../lib/woche.js");
  const tags = Array.from({ length: W }, (_, i) => `KW${30 + i} 2026`);
  const daten = new Map([["plan:index", JSON.stringify(tags)]]);
  tags.forEach((tag, i) => daten.set("plan:week:" + tag, JSON.stringify(packWeek({ tag, monday: new Date(Date.UTC(2026, 6, 20 + 7 * i)).toISOString(), blocks: [kasten(0), kasten(1)] }))));
  const z = teamSpeicher(daten);
  const storage = await import("../../../lib/storage.js"); storage.setDemo(false);
  await storage.sGet("app:anker", null);   // le compte du magasin est posé (comme au démarrage)
  const { queryClient } = await import("../../../data/queryClient.js"); queryClient.clear();
  const repo = await import("../repository.js");
  const faeden = tags.map((t) => `b_${slug(t)}_b0`);
  const alle = tags.flatMap((t) => [`b_${slug(t)}_b0`, `b_${slug(t)}_b1`]);
  alle.forEach((id, i) => daten.set(repo.CHAT_KONV_KEY(id), JSON.stringify({ messages: [
    { id: `m-${id}`, text: `Nachricht ${i}`, vonId: "m01", vonName: "M01", ts: new Date(Date.UTC(2026, 6, 20, 6, i)).toISOString(), gelesenVon: i % 2 ? ["m09"] : [] },
  ] })));
  z.gelesen.length = 0; z.viele.length = 0; z.getViele = 0;
  return { z, repo, faeden, queryClient };
}
const unitaire = (z) => z.gelesen.filter((k) => k === "plan:index" || k.startsWith("plan:week:") || k.startsWith("chat:konv:"));

describe("HOTFIX 15.11 · 11 semaines de badges : plus de lecture unitaire en série", () => {
  it("① 11 bilans l'un après l'autre : quelques lectures groupées, mêmes bilans", async () => {
    const { z, repo, faeden } = await welt();
    const b = [];
    for (const id of faeden) b.push(await repo.chatRepository.bilanz(id, "m09"));
    process.stderr.write(`[hotfix 15.11 ①] unitaires ${unitaire(z).length} · groupées ${z.getViele}\n`);
    expect(b.map((x) => [x.gesamt, x.ungelesen])).toEqual(faeden.map(() => [2, 1]));
    expect(unitaire(z), "lectures unitaires plan:index / plan:week / chat:konv").toEqual([]);
    // 1 plan:index + 2 lots de semaines (la 1re seule, puis les voisines d'un coup) + 1 lot par fil (ses 2 Kästen) : les fils
    // attendus l'un après l'autre ne se regroupent pas entre eux — la passe réelle (②) les lance ensemble.
    expect(z.getViele).toBeLessThanOrEqual(1 + 2 + W);
    expect(z.viele.filter((k) => k === "plan:index").length + z.gelesen.filter((k) => k === "plan:index").length, "plan:index une fois").toBeLessThanOrEqual(1);
  });

  it("② la passe réelle des badges (useSchichtUnread) : 1 à 3 lectures groupées, mêmes non-lus", async () => {
    const { z, faeden, queryClient } = await welt();
    const { QueryClientProvider } = await import("@tanstack/react-query");
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { useSchichtUnread } = await import("../hooks.js");
    function Sonde() { useSchichtUnread(faeden, "m09"); return null; }
    renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
    const badge = queryClient.getQueryCache().find({ queryKey: ["chat-unread", "m09", faeden.join(",")] });
    const unread = await badge.fetch();
    process.stderr.write(`[hotfix 15.11 ②] unitaires ${unitaire(z).length} · groupées ${z.getViele}\n`);
    for (const id of faeden) expect(unread[id], id).toBe(1);
    expect(unitaire(z), "lectures unitaires plan:index / plan:week / chat:konv").toEqual([]);
    expect(z.getViele).toBeLessThanOrEqual(3);
  });
});
