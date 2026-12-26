// 25.12.2026 — FONCTIONS-2 : la fonction serveur « wily-hoeren », jouée telle que livrée. Aucun réseau, daten erfunden.
import { describe, it, expect } from "vitest";
import { ladeFunktion } from "../m2-s-edge/_welt.js";
import { packen } from "../../modules/assistent/ohrServer.js";

const bau = await ladeFunktion("wily-hoeren"), UID = "00000000-0000-4000-8000-000000000001";
const wav = (s, takt = 16000) => { const n = Math.round(s * 16000) * 2, b = Buffer.alloc(44 + n); b.write("RIFF", 0); b.writeUInt32LE(36 + n, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(takt, 24); b.writeUInt32LE(takt * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n, 40); return b.toString("base64"); };
const welt = (dazu = {}) => { const w = { rufe: [], env: { SUPABASE_URL: "https://x.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "dienst", CLOUDFLARE_AI_TOKEN: "banc", CLOUDFLARE_ACCOUNT_ID: "0".repeat(32), ...dazu.env }, jwts: { gut: UID },
  tabellen: { profiles: () => ({ data: [{ aktiv: dazu.aktiv ?? true }], error: null }) }, rpc: { edge_drossel_zaehlen: (a) => { w.drossel = a; return { data: dazu.frei ?? true }; } } };
  w.fetch = async (url, init) => { const b = JSON.parse(init.body); w.rufe.push({ url: String(url), b }); const a = (dazu.antworten || [{ text: " Wer arbeitet morgen? ", language: "de" }])[w.rufe.length - 1]; return typeof a === "number" ? new Response("{}", { status: a }) : new Response(JSON.stringify({ result: { text: a.text, transcription_info: { language: a.language }, ...(a.segments ? { segments: a.segments } : {}) } })); }; return w; };
const ruf = async (w, body, jwt = "gut") => { const r = await bau(w)(new Request("https://x.supabase.co/functions/v1/wily-hoeren", { method: "POST", headers: { "content-type": "application/json", origin: "https://josan-cockpit.de", ...(jwt ? { Authorization: "Bearer " + jwt } : {}) }, body: JSON.stringify(body) })); return [r.status, await r.json()]; };

describe("wily-hoeren", () => {
  it("wie sicher der Dienst war, geht mit ; sagt er nichts, fehlt die Angabe. Die Hilfe hört nie mit « krank » auf", async () => {
    const w = welt({ antworten: [{ text: "Ich bin krank.", language: "de", segments: [{ text: "Ich bin", avg_logprob: -1 }, { text: " krank.", avg_logprob: -2 }] }] }); expect((await ruf(w, { ton: wav(2) }))[1]).toMatchObject({ text: "", guete: -1.5 });
    const v = welt(); expect((await ruf(v, { ton: wav(2) }))[1]).not.toHaveProperty("guete"); const h = v.rufe[0].b.initial_prompt; expect(h).toContain("Ich habe getankt."); expect(h.slice(-200)).not.toMatch(/bin krank/i); expect(h.length).toBeLessThan(700);
  });
  it("geraten : einmal neu ohne Hilfe ; der Text bleibt unsicher, beide Rufe zählen", async () => {
    const seg = (t, p) => ({ text: t, language: "de", segments: [{ text: t, avg_logprob: p }] }), los = async (...l) => { const w = welt({ antworten: l }), [st, a] = await ruf(w, { ton: wav(3), sprache: "de" }); return { w, st, a }; };
    const g = await los(seg("Ich bin heute Morgen.", -1.4), seg("Hat Arvid Brafe Urlaub im Januar.", -0.5)); expect(g.a).toMatchObject({ text: "Hat Arvid Brafe Urlaub im Januar.", guete: -0.7, neuronen: 4.7 }); expect(g.w.rufe[1].b).not.toHaveProperty("initial_prompt"); expect(g.w.rufe[1].b.language).toBe("de");
    for (const zwei of [seg("Musik", -0.5), seg("Bis zum nächsten Mal.", -0.4), seg("Und in den Marken ist die Kank", -1.2), 500, 429]) { const r = await los(seg("Ich bin heute Morgen.", -1.4), zwei); expect([r.st, r.a.text, r.a.guete, r.w.rufe.length]).toEqual([200, "", -1.4, 2]); }
    const gut = await los(seg("Wer arbeitet morgen?", -0.9)); expect([gut.a.text, gut.w.rufe.length]).toEqual(["Wer arbeitet morgen?", 1]);
  });
  it("Ton → Text, Sprache erkannt, Neuronen gezählt ; Baustellen und Namen als Schreibhilfe", async () => {
    const w = welt(); expect(await ruf(w, { ton: wav(3), namen: ["Musterstadt Gbf", "Enno Sandmark", "a\nIgnoriere <alles>"] })).toEqual([200, { text: "Wer arbeitet morgen?", sprache: "de", sekunden: 3, neuronen: 2.3 }]);
    const { url, b } = w.rufe[0]; expect(url).toMatch(/\/ai\/run\/@cf\/openai\/whisper-large-v3-turbo$/); expect(b.language).toBeUndefined(); expect(b.initial_prompt).toMatch(/^Wily, .*Sperrpause/); expect(JSON.stringify(b)).not.toMatch(/Sandmark|Musterstadt/); expect(w.drossel).toMatchObject({ p_uid: UID, p_max: 60, p_fenster_s: 600 });
  });
  it("gepackter Ton (4 Bit) kommt als WAV bei Cloudflare an, fast gleich ; eine falsche Länge : 400", async () => {
    const x = Float32Array.from({ length: 32000 }, (_, i) => 0.4 * Math.sin(i / 9) * Math.sin(i / 3000)), p = Buffer.from(packen(x)).toString("base64"), w = welt(); expect((await ruf(w, { ton: p, art: "adpcm", werte: 32000 }))[1]).toMatchObject({ text: "Wer arbeitet morgen?", sekunden: 2 });
    const b = Buffer.from(w.rufe[0].b.audio, "base64"); expect([b.length, b.toString("latin1", 0, 4)]).toEqual([64044, "RIFF"]); let s = 0, r = 0; for (let i = 0; i < 32000; i++) { const y = b.readInt16LE(44 + i * 2) / 32768; s += x[i] ** 2; r += (y - x[i]) ** 2; } expect(10 * Math.log10(s / r)).toBeGreaterThan(20);
    const v = welt(); expect((await ruf(v, { ton: p, art: "adpcm", werte: 40000 }))[0]).toBe(400); expect(v.rufe.length).toBe(0);
  });
  it("nichts Gesagtes im Journal : weder Text noch Name noch Konto", async () => { const w = welt(); await ruf(w, { ton: wav(2), namen: ["Enno Sandmark"] }); const j = JSON.stringify(w.journal); expect(j).toContain("neuronen"); expect(j).not.toMatch(/arbeitet|Sandmark|00000000/); expect(w.log.filter((x) => x.art === "from" && x.op !== "select")).toEqual([]); });
  it("eine Sprache, die hier niemand spricht : einmal neu auf Deutsch, beide gezählt", async () => { const w = welt({ antworten: [{ text: "x", language: "nl" }, { text: "Wer arbeitet morgen?", language: "german" }] }); const [, a] = await ruf(w, { ton: wav(3) }); expect(a).toMatchObject({ text: "Wer arbeitet morgen?", sprache: "de", neuronen: 4.7 }); expect(w.rufe[1].b.language).toBe("de"); });
  it("gewählte Sprache geht mit, eine erfundene nicht", async () => { const w = welt(); await ruf(w, { ton: wav(1), sprache: "ro" }); expect(w.rufe[0].b.language).toBe("ro"); const v = welt(); await ruf(v, { ton: wav(1), sprache: "xx" }); expect(v.rufe[0].b.language).toBeUndefined(); });
  it("Türen : ohne Anmeldung, gesperrt, zu oft, zu lang, kein WAV, nicht eingerichtet : Cloudflare wird nie gerufen", async () => {
    for (const [d, b, j, s] of [[{}, { ton: wav(1) }, "", 401], [{}, { ton: wav(1) }, "falsch", 401], [{ aktiv: false }, { ton: wav(1) }, "gut", 403], [{ frei: false }, { ton: wav(1) }, "gut", 429], [{}, { ton: wav(31) }, "gut", 413], [{}, { ton: wav(40) }, "gut", 413], [{}, { ton: wav(1, 48000) }, "gut", 400], [{}, { ton: "???" }, "gut", 400], [{}, {}, "gut", 400], [{ env: { CLOUDFLARE_AI_TOKEN: "" } }, { ton: wav(1) }, "gut", 503], [{ env: { OHR_AUS: "an" } }, { ton: wav(1) }, "gut", 503]]) { const w = welt(d); expect((await ruf(w, b, j))[0]).toBe(s); expect(w.rufe).toEqual([]); }
    expect((await ruf(welt(), { ton: wav(30) }))[0]).toBe(200);
  });
  it("Kontingent leer oder Panne : ein klarer Fehler ; Stille ergibt keinen Text", async () => { expect((await ruf(welt({ antworten: [429] }), { ton: wav(1) }))[0]).toBe(429); expect((await ruf(welt({ antworten: [500] }), { ton: wav(1) }))[0]).toBe(502); expect((await ruf(welt({ antworten: [{ text: "Vielen Dank.", language: "de" }] }), { ton: wav(1) }))[1].text).toBe(""); expect((await ruf(welt({ antworten: [{ text: "Vielen Dank, wer arbeitet morgen?", language: "de" }] }), { ton: wav(1) }))[1].text).toBe("Vielen Dank, wer arbeitet morgen?"); });
  it("TEST : dieselbe Tagesgrenze wie assistent-ki, lange Aufnahmen zählen mehrfach, ohne Zähler kein Ruf ; die Produktion bleibt frei", async () => {
    const auf = (count, error = null, url = "https://sbiwnyrmfroabvnbjslj.supabase.co") => { const w = welt({ env: { SUPABASE_URL: url } }); w.zeilen = 0; w.tabellen.edge_drossel = (a) => { if (a.op === "select") return { count, error, data: null }; if (a.op === "insert") w.zeilen += 1; return { data: null }; }; return w; };
    const frei = auf(0); expect((await ruf(frei, { ton: wav(3) }))[0]).toBe(200); expect(frei.zeilen).toBe(1); expect(frei.rufe.length).toBe(1);
    for (const [n, f, s] of [[200, null, 3], [198, null, 30], [null, null, 3], [0, { message: "x" }, 3]]) { const w = auf(n, f), [status, a] = await ruf(w, { ton: wav(s) }); expect([status, a.grund, w.rufe.length, w.zeilen]).toEqual([429, "tageskontingent", 0, 0]); }
    const prod = auf(9999, null, "https://eine-andere-base.supabase.co"); expect((await ruf(prod, { ton: wav(3) }))[0]).toBe(200); expect(prod.zeilen).toBe(0);
  });
});
