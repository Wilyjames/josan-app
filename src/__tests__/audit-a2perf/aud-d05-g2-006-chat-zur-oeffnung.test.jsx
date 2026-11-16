// ============================================================
//  AUDIT 04.11.2026 · LOT A2 perf · AUD-D05-G2-006 — Mitteilungen : le
//  Baustellen-Chat, monté (masqué) sous le Bereich « Anfragen », lisait au
//  montage les badges de TOUS les fils de la semaine. Il ne lit plus qu'à
//  l'ouverture du Bereich « Nachrichten » (bereichSignal.js) ; hors de la
//  Zentrale (prop `imZentrum` absente), rien ne change.
//  Mesure : lectures de fils au montage sous « Anfragen » 2 → 0 ; à
//  l'ouverture des Nachrichten 2 (comme avant). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Ce que la page demanderait à react-query : on garde les options, et on les
// fait jouer par un VRAI QueryObserver (la règle `enabled` de react-query).
const erfasst = [];
vi.mock("@tanstack/react-query", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt, useQuery: (opts) => { erfasst.push(opts); return { data: undefined, isLoading: false, isSuccess: false, error: null }; } };
});
const lesungen = [];
vi.mock("../../modules/chat/repository.js", async (importOriginal) => {
  const echt = await importOriginal();
  return {
    ...echt,
    chatBackend: () => "kv",
    chatNachrichtenVorlesen: async (ids) => { lesungen.push(...ids.map((i) => "vorlesen:" + i)); },
    chatRepository: { ...echt.chatRepository, nachrichten: async (id) => { lesungen.push("faden:" + id); return []; } },
  };
});

const { QueryClient, QueryObserver } = await import("@tanstack/react-query");
const { default: DispoChatFaeden } = await import("../../modules/chat/components/DispoChatFaeden.jsx");
const { queryClient: hausCache } = await import("../../data/queryClient.js");
const { mzBereichMelden, _bereichSignalFuerBank } = await import("../../modules/mitteilungen/bereichSignal.js");

const p2 = (n) => String(n).padStart(2, "0");
const montag = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 2); return d; })();
const so = new Date(montag); so.setDate(so.getDate() + 6);
const TAG = `${p2(montag.getDate())}.${p2(montag.getMonth() + 1)}-${p2(so.getDate())}.${p2(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
const block = (t) => ({ titles: [t], addr: t, days: [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 2 ? { uhrzeit: "07:00-16:00" } : {})),
  pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 2 ? { gemeldet: "Probe Eins", funktion: "Monteur" } : {})) }] });
const WOCHE = { tag: TAG, monday: montag, blocks: [block("AUDIT-A2-B1"), block("AUDIT-A2-B2")] };
const DATA = { weeks: [WOCHE], stammdaten: { mitarbeiter: [{ id: "probe-eins", name: "Probe Eins" }] } };

async function montieren(extra = {}) {
  erfasst.length = 0; lesungen.length = 0; hausCache.clear();
  renderToStaticMarkup(<DispoChatFaeden data={DATA} week={WOCHE} me={{ id: "el", name: "Probe EL" }} tt={(s) => s} drole="einsatzleiter" {...extra} />);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const offen = erfasst.filter((o) => Array.isArray(o.queryKey) && o.queryKey[0] === "chat-unread");
  const subs = offen.map((o) => new QueryObserver(qc, o).subscribe(() => {}));
  await new Promise((r) => setTimeout(r, 20));
  subs.forEach((u) => u());
  return { badges: offen.length, lesungen: [...lesungen] };
}

beforeEach(() => { _bereichSignalFuerBank(); try { globalThis.localStorage && globalThis.localStorage.clear(); } catch { /* sans stockage */ } });

describe("AUD-D05-G2-006 · le chat se lit à l'ouverture", () => {
  it("sous la Zentrale, Bereich « Anfragen » : aucun fil lu au montage", async () => {
    mzBereichMelden("anfragen");
    const r = await montieren({ imZentrum: true });
    expect(r.badges, "la question des badges existe").toBe(1);
    expect(r.lesungen, "rien n'est lu tant que les Nachrichten sont fermées").toEqual([]);
  });
  it("à l'ouverture des Nachrichten : les badges se lisent, et restent lus au retour", async () => {
    mzBereichMelden("anfragen"); mzBereichMelden("nachrichten");
    const r = await montieren({ imZentrum: true });
    expect(r.lesungen.length).toBeGreaterThan(0);
    mzBereichMelden("anfragen");
    expect((await montieren({ imZentrum: true })).lesungen.length, "revenir aux Anfragen ne coupe rien").toBeGreaterThan(0);
  });
  it("hors de la Zentrale : comme avant (lu au montage)", async () => {
    mzBereichMelden("anfragen");
    expect((await montieren()).lesungen.length).toBeGreaterThan(0);
  });
  it("un fil visé par une cloche se lit même sous « Anfragen »", async () => {
    mzBereichMelden("anfragen");
    expect((await montieren({ imZentrum: true, fokusKonvId: "x" })).lesungen.length).toBeGreaterThan(0);
  });
  it("App.jsx monte le Baustellen-Chat de la Zentrale avec `imZentrum`", async () => {
    const { readFileSync } = await import("node:fs");
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toMatch(/fokusKonvId=\{chatZiel\} onFokusVerbraucht=\{\(\)=>setChatZiel\(null\)\} imZentrum\/>/);
  });
});
