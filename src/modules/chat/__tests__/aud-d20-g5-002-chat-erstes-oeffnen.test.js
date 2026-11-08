// ============================================================
//  04.11.2026 · AUD-D20-G5-002 (Business-Audit, phase 6, lot d20-ma) —
//  L'ONGLET CHAT DU MITARBEITER : 9,3–9,7 s ET 66 REQUÊTES AU PREMIER OUVERT.
//
//  Relevé staging (m09, 412 px) : 26× kv_zeilen_lesen + 24–25×
//  kv_tabellen_lesen, chacun pour UNE clef `chat:konv:…`, et chaque
//  `plan:week:*` lu deux fois. Causes :
//    ① `meineAbteilungsFaeden` lisait les dix fils d'Abteilung par `sGet` EN
//      SÉRIE (repository.js, boucle CHAT_ABTEILUNGEN) ;
//    ② le badge (`useSchichtUnread`) relisait chaque fil de Schicht par son
//      propre `sGet` (repository.js:331-335) ;
//    ③ `fragmenteVon` relisait `plan:week:<tag>` que l'écran du plan venait
//      de lire (repository.js:288-291 ; imFlugLesen ne fusionne que les vols
//      simultanés) ;
//    ④ chaque `sGet` d'une clef chat frappait d'abord la porte des lignes
//      (kv_zeilen_lesen) qui répond « nicht_angemeldet » — un refus de
//      DOMAINE —, puis le blob (lib/liesZeile.js).
//  Ce banc compte les allers-retours du magasin pour le premier ouvert.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import process from "node:process";

const alterWindow = globalThis.window;
afterEach(() => { if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; vi.resetModules(); });

function teamSpeicher(daten) {
  const z = { get: 0, getViele: 0, gelesen: [], viele: [] };
  globalThis.window = { storage: {
    VIELE_MAX: 60,
    async get(k) { z.get++; z.gelesen.push(k); const r = daten.get(k); return r ? { value: r, version: 1, da: true } : null; },
    async getViele(keys) { z.getViele++; z.viele.push(...keys); const o = {}; for (const k of keys) if (daten.has(k)) o[k] = { value: daten.get(k), version: 1, da: true }; return o; },
    async set(k, v) { daten.set(k, v); return { version: 2 }; },
  }, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  return z;
}

describe("AUD-D20-G5-002 · le premier ouvert du Chat lit par lot", () => {
  it("10 Abteilungen + 10 fils de Schicht : quelques allers, plus un par fil ; la semaine déjà lue ne repart pas", async () => {
    vi.resetModules();
    const { slug } = await import("../../../lib/format.js");
    const tag = "KW45 2026";
    const woche = { tag, monday: "2026-11-02", blocks: [{ baustelle: "VT-Baustelle", kunde: "K", tage: [], mitarbeiter: [] }] };
    const daten = new Map([
      ["app:stammdaten", JSON.stringify({ mitarbeiter: [{ id: "m09", name: "M09 Muster" }] })],
      ["plan:index", JSON.stringify([tag])],
      ["plan:week:" + tag, JSON.stringify(woche)],
    ]);
    const z = teamSpeicher(daten);
    const storage = await import("../../../lib/storage.js"); storage.setDemo(false);
    const { queryClient } = await import("../../../data/queryClient.js"); queryClient.clear();
    const { chatRepository, CHAT_KONV_KEY } = await import("../repository.js");
    const { abteilungKonvId } = await import("../logic.js");
    const planung = await import("../../../data/repositories/planung.js");
    // L'écran du plan a déjà lu la semaine (Heute / Plan) : la base est connue.
    await storage.sGet("plan:week:" + tag, null);
    planung.planBasisUebernehmen(tag, woche);
    const schichtIds = [...Array.from({ length: 8 }, (_, i) => "s-m09-" + i), "b_" + slug(tag) + "_b0", "b_" + slug(tag) + "_b1"];
    for (const id of schichtIds) daten.set(CHAT_KONV_KEY(id), JSON.stringify({ messages: [{ id: "c-" + id, text: "x", vonId: "m01", vonName: "M01", ts: "2026-11-03T07:00:00.000Z", gelesenVon: [] }] }));
    daten.set(CHAT_KONV_KEY(abteilungKonvId("lohn", "M09 Muster")), JSON.stringify({ messages: [{ id: "a1", text: "Frage", vonId: "m09", vonName: "M09 Muster", ts: "2026-11-02T07:00:00.000Z" }] }));
    const vorher = { get: z.get, getViele: z.getViele };
    z.gelesen.length = 0; z.viele.length = 0;

    const { QueryClientProvider } = await import("@tanstack/react-query");
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { useSchichtUnread } = await import("../hooks.js");
    function Sonde() { useSchichtUnread(schichtIds, "m09"); return null; }
    renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient }, createElement(Sonde)));
    const badge = queryClient.getQueryCache().find({ queryKey: ["chat-unread", "m09", schichtIds.join(",")] });
    const [abt, unread] = await Promise.all([chatRepository.meineAbteilungsFaeden({ name: "M09 Muster", michId: "m09" }), badge.fetch()]);

    // Le contenu ne change pas.
    expect(abt.length).toBe(10);
    expect(abt.find((f) => f.abteilungId === "lohn").anzahl).toBe(1);
    for (const id of schichtIds) expect(unread[id], id).toBe(1);
    const allers = (z.get - vorher.get) + (z.getViele - vorher.getViele);
    process.stderr.write(`[AUD-D20-G5-002] allers-retours magasin au premier ouvert : ${allers} (get ${z.get - vorher.get} · getViele ${z.getViele - vorher.getViele})\n`);
    expect(z.gelesen.filter((k) => k.startsWith("chat:konv:")), "un sGet par fil").toEqual([]);
    expect(z.gelesen.concat(z.viele).filter((k) => k === "plan:week:" + tag), "la semaine déjà lue par le plan est relue").toEqual([]);
    expect(allers, "allers-retours au premier ouvert").toBeLessThanOrEqual(4);
    // Le fil ouvert ensuite retrouve le cache du badge, sans relire.
    const n = z.get + z.getViele;
    const { chatQK } = await import("../repository.js");
    await queryClient.fetchQuery({ queryKey: chatQK(schichtIds[0]), queryFn: () => chatRepository.nachrichten(schichtIds[0]), staleTime: Infinity });
    expect(z.get + z.getViele).toBe(n);
    queryClient.clear();
  });

  it("la lecture groupée tombe : chaque fil repart par sGet, rien n'est perdu", async () => {
    vi.resetModules();
    const daten = new Map([["plan:index", JSON.stringify([])]]);
    const z = teamSpeicher(daten);
    globalThis.window.storage.getViele = async () => { throw new Error("réseau"); };
    const storage = await import("../../../lib/storage.js"); storage.setDemo(false);
    const { chatRepository, CHAT_KONV_KEY, chatNachrichtenVorlesen } = await import("../repository.js");
    daten.set(CHAT_KONV_KEY("s-1"), JSON.stringify({ messages: [{ id: "c1", text: "x", vonId: "a", ts: "2026-11-03T07:00:00.000Z" }] }));
    await chatNachrichtenVorlesen(["s-1"]);
    const liste = await chatRepository.nachrichten("s-1");
    expect(liste.map((m) => m.id)).toEqual(["c1"]);
    expect(z.gelesen).toContain(CHAT_KONV_KEY("s-1"));
  });

  it("une écriture locale entre la lecture groupée et l'ouverture : le fil se relit", async () => {
    vi.resetModules();
    const daten = new Map([["plan:index", JSON.stringify([])]]);
    teamSpeicher(daten);
    const storage = await import("../../../lib/storage.js"); storage.setDemo(false);
    const { chatRepository, CHAT_KONV_KEY, chatNachrichtenVorlesen } = await import("../repository.js");
    daten.set(CHAT_KONV_KEY("s-2"), JSON.stringify({ messages: [{ id: "c1", text: "alt", vonId: "a", ts: "2026-11-03T07:00:00.000Z" }] }));
    await chatNachrichtenVorlesen(["s-2"]);
    await storage.sSet(CHAT_KONV_KEY("s-2"), { messages: [{ id: "c1", text: "alt", vonId: "a", ts: "2026-11-03T07:00:00.000Z" }, { id: "c2", text: "neu", vonId: "b", ts: "2026-11-03T08:00:00.000Z" }] });
    const liste = await chatRepository.nachrichten("s-2");
    expect(liste.map((m) => m.id)).toEqual(["c1", "c2"]);
  });
});
