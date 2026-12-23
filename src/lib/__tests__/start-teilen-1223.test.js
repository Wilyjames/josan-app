// perf:app_tempo_1223 — le partage des lectures du plan sous le client Supabase (src/lib/startTeilen1223.js).
import { readFileSync, readdirSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { perfStartLeserSetzen } from "../imLeerlauf.js";
import { APP_TEMPO_SCHALTER, zahlenDa, _tempoVergessen } from "../appTempo1223.js";
import { frischEreignis } from "../frische.js";
import { anfrageLesen, HARMLOS_SCHREIBT, HARMLOS_STABLE, teilenFetch, TEILEN_MS, _teilenVergessen } from "../startTeilen1223.js";

const B = "https://bank.test/rest/v1/";
const KV = (...t) => { const u = new URL(B + "app_state"); u.searchParams.set("select", "key,value,version,updated_at"); u.searchParams.set("key", `in.(${t.map((x) => "plan:week:" + x).join(",")})`); return u.toString(); };
let rufe, stand, antworten;
const server = vi.fn();
const post = (n, body, mehr = {}) => [B + "rpc/" + n, { method: "POST", body: JSON.stringify(body), headers: { authorization: "Bearer a" }, ...mehr }];
const woche = (...t) => post("plan_wochen_lesen", { p_tags: t });
const lies = async (f, a) => (await f(...a)).json();

beforeEach(() => {
  _tempoVergessen(); _teilenVergessen(); perfStartLeserSetzen((k) => k === APP_TEMPO_SCHALTER);
  rufe = []; stand = 1; antworten = null;
  server.mockReset().mockImplementation(async (u, o = {}) => {
    const url = new URL(String(u)); const n = url.pathname.split("/").pop();
    rufe.push(n + " " + (o.body || url.searchParams.get("key") || ""));
    const v = stand; await new Promise((ja) => setTimeout(ja, 5));
    if (o.signal && o.signal.aborted) throw o.signal.reason;
    if (antworten) return antworten(n);
    if (n === "plan_wochen_lesen") return new Response(JSON.stringify(Object.fromEntries(JSON.parse(o.body).p_tags.filter((t) => t !== "fehlt").map((t) => [t, { woche: { t, v }, gelesen: "g" + t }]))));
    if (n === "app_state") return new Response(JSON.stringify(((url.searchParams.get("key") || "").match(/plan:week:[^,)]+/g) || []).map((key) => ({ key, value: "w" + v, version: v }))));
    return new Response(JSON.stringify({ n, v }));
  });
});
afterEach(() => { perfStartLeserSetzen(null); vi.useRealTimers(); });

describe("start-teilen", () => {
  it("AUS : chaque demande part telle quelle", async () => {
    perfStartLeserSetzen(() => false);
    const f = teilenFetch(server), a = woche("A", "B");
    await Promise.all([f(...a), f(...a)]);
    expect(server).toHaveBeenCalledTimes(2); expect(server.mock.calls[0][1]).toBe(a[1]);
  });
  it("semaines : en vol et rendues se partagent, seul ce qui manque part, l'ordre demandé est rendu", async () => {
    const f = teilenFetch(server);
    const [x, y] = await Promise.all([lies(f, woche("A", "B", "C")), lies(f, woche("B", "C", "D"))]);
    expect(rufe).toEqual(['plan_wochen_lesen {"p_tags":["A","B","C"]}', 'plan_wochen_lesen {"p_tags":["D"]}']);
    expect(Object.keys(x)).toEqual(["A", "B", "C"]); expect(Object.keys(y)).toEqual(["B", "C", "D"]);
    expect(y.C).toEqual({ woche: { t: "C", v: 1 }, gelesen: "gC" });
    const z = await lies(f, woche("C", "A")); expect(Object.keys(z)).toEqual(["C", "A"]); expect(rufe).toHaveLength(2);
    z.A.woche.t = "verändert"; expect((await lies(f, woche("A"))).A.woche.t).toBe("A");
  });
  it("une semaine que le serveur ne rend pas reste absente, comme avant", async () => {
    const f = teilenFetch(server); await lies(f, woche("A", "fehlt"));
    expect(await lies(f, woche("fehlt"))).toEqual({}); expect(await lies(f, woche("fehlt", "A"))).toEqual({ A: expect.anything() });
  });
  it("copies app_state plan:week:* : même règle ; une autre clé dans la liste ne se partage pas", async () => {
    const f = teilenFetch(server);
    await lies(f, [KV("A", "B"), {}]); const r = await lies(f, [KV("B", "C"), {}]);
    expect(r.map((z) => z.key)).toEqual(["plan:week:B", "plan:week:C"]); expect(rufe).toEqual(["app_state in.(plan:week:A,plan:week:B)", "app_state in.(plan:week:C)"]);
    const g = KV("A").replace("plan%3Aweek%3AA", "plan%3Aweek%3AA%2Cstate%3Aln"); expect(anfrageLesen(g, "GET", "")).toBe(null);
  });
  it("un autre jeton ne reçoit jamais la réponse d'un premier", async () => {
    const f = teilenFetch(server); await lies(f, woche("A"));
    const b = woche("A"); b[1].headers = new Headers({ Authorization: "Bearer b" }); await lies(f, b); expect(rufe).toHaveLength(2);
  });
  it("temps réel, écriture (départ et retour), 15 s : on relit", async () => {
    const f = teilenFetch(server); await lies(f, woche("A"));
    stand = 2; frischEreignis({ key: "plan:week:A" }); expect((await lies(f, woche("A"))).A.woche.v).toBe(2);
    stand = 3; await f(...post("plan_woche_schreiben", { x: 1 })); expect((await lies(f, woche("A"))).A.woche.v).toBe(3);
    stand = 4; const w = f(B + "app_state", { method: "PATCH", body: "{}" }); const waehrend = lies(f, woche("A")); await Promise.all([w, waehrend]);
    stand = 5; expect((await lies(f, woche("A"))).A.woche.v).toBe(5);
    const jetzt = Date.now(); vi.spyOn(Date, "now").mockReturnValue(jetzt + TEILEN_MS + 50); stand = 6;
    expect((await lies(f, woche("A"))).A.woche.v).toBe(6); vi.restoreAllMocks();
  });
  it("une autre clé écrite ou bougée : le plan reste, les réglages repartent ; une clé du plan : tout repart", async () => {
    const f = teilenFetch(server); const alle = async () => { await lies(f, woche("A")); await lies(f, [B + "app_state?select=value,version,updated_at&key=eq.plan:index", {}]); await lies(f, post("zwilling_soll_lesen", {})); return rufe.length; };
    expect(await alle()).toBe(3); expect(await alle()).toBe(3);
    await f(B + "app_state?key=eq.state:notifv2&version=eq.6&select=version", { method: "PATCH", body: "{}" }); expect(await alle()).toBe(5);
    await f(B + "app_state", { method: "POST", body: JSON.stringify({ key: "state:brett" }) }); expect(await alle()).toBe(7);
    frischEreignis({ key: "state:ln" }); expect(await alle()).toBe(8);
    await f(B + "app_state?key=eq.demo:plan:week:A", { method: "PATCH", body: "{}" }); expect(await alle()).toBe(12);
    await f(B + "app_state", { method: "POST", body: JSON.stringify([{ key: "state:a" }, { key: "plan:index" }]) }); expect(await alle()).toBe(16);
    await f(B + "plan_wochen?tag=eq.A", { method: "DELETE" }); expect(await alle()).toBe(20);
  });
  it("l'abgleich de fond attend les chiffres de la Lage, puis part ; ensuite, tout de suite", async () => {
    const f = teilenFetch(server), p = f(...post("smart_konto_lesen", { p_art: "auftraege" })); await new Promise((ja) => setTimeout(ja, 20)); expect(rufe).toHaveLength(0);
    zahlenDa(); expect((await p).status).toBe(200); await f(...post("josan_gedaechtnis_lesen", { p_art: "wachen" })); expect(rufe).toHaveLength(2);
  });
  it("une lecture partie AVANT l'événement ne sert personne après lui", async () => {
    const f = teilenFetch(server); const alt = lies(f, woche("A")); await Promise.resolve(); frischEreignis(null); stand = 2;
    const neu = lies(f, woche("A")); expect((await alt).A.woche.v).toBe(1); expect((await neu).A.woche.v).toBe(2);
  });
  it("les Fakten : oubliées quand on en rapporte, le plan reste", async () => {
    const f = teilenFetch(server); await lies(f, woche("A")); await lies(f, post("zwilling_fakten_lesen", {})); await lies(f, post("zwilling_fakten_lesen", {})); expect(rufe).toHaveLength(2);
    await f(...post("zwilling_fakten_melden", { p: 1 })); await lies(f, post("zwilling_fakten_lesen", {})); await lies(f, woche("A")); expect(rufe).toHaveLength(4);
  });
  it("une réponse en erreur ne sert qu'à celui qui l'a demandée ; l'autre refait la sienne ; rien n'est gardé", async () => {
    const f = teilenFetch(server); let n = 0; antworten = () => { n += 1; return new Response("{}", { status: n === 1 ? 503 : 200 }); };
    const [a, b] = await Promise.all([f(...woche("A")), f(...woche("A"))]); expect([a.status, b.status]).toEqual([503, 200]);
    expect((await f(...woche("A"))).status).toBe(200); expect(rufe).toHaveLength(3);
  });
  it("le réseau tombe : l'auteur reçoit son erreur, l'autre refait sa demande", async () => {
    const f = teilenFetch(server); let n = 0; antworten = () => { n += 1; if (n === 1) throw new TypeError("Failed to fetch"); return new Response("{}"); };
    const [a, b] = await Promise.allSettled([f(...woche("A")), f(...woche("A"))]); expect(a.status).toBe("rejected"); expect(b.status).toBe("fulfilled");
  });
  it("un appelant abandonne : lui seul ; sa reprise repart au serveur ; plus personne n'attend → la demande s'arrête", async () => {
    const f = teilenFetch(server), ab = new AbortController(); const a = woche("A"); a[1].signal = ab.signal;
    const p = f(...a), q = lies(f, woche("A")); await Promise.resolve(); await Promise.resolve(); ab.abort();
    await expect(p).rejects.toMatchObject({ name: "AbortError" }); expect((await q).A.woche.v).toBe(1);
    await lies(f, woche("A")); expect(rufe).toHaveLength(2);
    const ab2 = new AbortController(), c = woche("Z"); c[1].signal = ab2.signal; const r = f(...c); await Promise.resolve(); await Promise.resolve(); ab2.abort(); await expect(r).rejects.toBeTruthy();
    expect(server.mock.calls.at(-1)[1].signal.aborted).toBe(true);
  });
  it("chaque porte dite sans effet est STABLE au schéma ; celles qui écrivent ne touchent ni plan ni app_state", () => {
    const dir = new URL("../../../supabase/migrations/", import.meta.url); const letzte = {};
    for (const d of readdirSync(dir).sort()) {
      const t = readFileSync(new URL(d, dir), "utf8");
      for (const n of [...HARMLOS_STABLE, ...HARMLOS_SCHREIBT]) if (t.includes(n)) {
        const m = [...t.matchAll(new RegExp(`create\\s+(?:or\\s+replace\\s+)?function\\s+(?:public\\.)?${n}\\s*\\(([\\s\\S]*?)\\bas\\s+(\\$\\w*\\$)([\\s\\S]*?)\\2([^;]*);`, "gi"))].pop();
        if (m) letzte[n] = { kopf: m[1] + m[4], leib: m[3] };
      }
    }
    for (const n of HARMLOS_STABLE) expect([n, /\b(stable|immutable)\b/i.test((letzte[n] || {}).kopf || "")]).toEqual([n, true]);
    for (const n of HARMLOS_SCHREIBT) expect([n, /(insert\s+into|update|delete\s+from)\s+(public\.)?(plan_|app_state|zwilling_frist|zwilling_soll|tagesbericht_vorrat)/i.test((letzte[n] || { leib: "update plan_" }).leib)]).toEqual([n, false]);
  });
});
