// ZWILLING-SMART-4 · 26.12.2026 — « Als Text lesen » : aus ist aus ; nur der Ton geht hinaus ; ein halber Text wird nie gezeigt. Alles ERFUNDEN.
import { beforeEach, describe, expect, it, vi } from "vitest"; import { renderToStaticMarkup } from "react-dom/server"; import { readFileSync } from "node:fs";
let an = {}; vi.mock("../../lib/schalterKarte.js", async (alt) => ({ ...(await alt()), schalterAn: (k) => !!an[k] }));
const { alsText, alsTextAn, alsTextErlauben, alsTextErlaubt, aufTakt, teilen } = await import("../../modules/chat/sprache/alsText1226.js"), { default: SpracheText } = await import("../../modules/maTeamB1/SpracheText.jsx"), { default: SpracheInhalt } = await import("../../modules/maTeamB1/SpracheInhalt.jsx");
const BEIDE = { "chat:sprache_als_text_1226": true, "josan:ohr_server_1225": true }, m = { id: "m1", ts: "2026-12-26T08:00:00Z", vonName: "Alba Testmann", sprache: { id: "spr-1", dauerMs: 4000, welle: [] } }, jetzt = new Date("2026-12-26T09:00:00Z"), html = (x = {}) => renderToStaticMarkup(<SpracheInhalt m={{ ...m, ...x }} jetzt={jetzt} onWily={() => {}} />);
beforeEach(() => { an = { ...BEIDE }; });
describe("der Knopf", () => {
  it("nur mit beiden Schlüsseln ; aus : die Blase von gestern, Zeichen für Zeichen", () => { expect(html()).toMatch(/Als Text lesen/u); const blase = html().split('<span class="spr-text">')[0]; for (const k of Object.keys(BEIDE)) { an = { ...BEIDE, [k]: false }; expect(alsTextAn()).toBe(false); expect(html()).toBe(blase); } });
  it("abgelaufen oder zurückgezogen : kein Knopf", () => { expect(html({ ts: "2026-08-01T08:00:00Z" })).not.toMatch(/Als Text/u); expect(html({ zurueckgezogen: true })).toBe("Gelöscht"); });
  it("vor dem ersten Mal steht, wohin der Ton geht", () => { const h = renderToStaticMarkup(<SpracheText id="x" start="fragt" />); expect(h).toMatch(/Cloudflare/u); expect(h).toMatch(/Ja, als Text lesen.*Nein/su); });
  it("die Zustimmung ist eine eigene, und bleibt", () => { const k = new Map(), s = { getItem: (x) => k.get(x) ?? null, setItem: (x, v) => k.set(x, v), removeItem: (x) => k.delete(x) }; expect(alsTextErlaubt(s)).toBe(false); alsTextErlauben(s); expect(alsTextErlaubt(s)).toBe(true); expect([...k.keys()]).toEqual(["josan:chat:sprache_als_text"]); });
});
describe("der Ton", () => {
  it("jede Rate wird 16 kHz", () => { const d = new Float32Array(48000).fill(0.5), a = aufTakt(d, 48000); expect(a.length).toBe(16000); expect(a[7]).toBeCloseTo(0.5); expect(aufTakt(d, 44100).length).toBe(Math.floor(48000 / 2.75625)); expect(aufTakt(a, 16000)).toBe(a); });
  it("lange Nachrichten : jedes Stück passt durch die Tür, nichts fehlt, geschnitten wird in der Stille", () => {
    const t = new Float32Array(120 * 16000).fill(0.3); t.fill(0, 25 * 16000, 26 * 16000); const l = teilen(t); expect(l.every((x) => x.length <= 28 * 16000)).toBe(true); expect(l.reduce((n, x) => n + x.length, 0)).toBe(t.length); expect(l[0].length / 16000).toBeGreaterThan(25); expect(l[0].length / 16000).toBeLessThan(26); expect(teilen(new Float32Array(100)).length).toBe(1);
  });
  it("hinaus geht nur der Ton ; fehlt ein Teil, gibt es keinen Text", async () => {
    const rufe = [], hoeren = async (x) => { rufe.push(x); return `Teil ${rufe.length}`; }, wandeln = async () => new Float32Array(40 * 16000).fill(0.2); expect(await alsText({ blob: {}, wandeln, hoeren })).toBe("Teil 1 Teil 2"); expect(rufe.map((r) => Object.keys(r).sort())).toEqual([["frist", "ton"], ["frist", "ton"]]);
    let n = 0; expect(await alsText({ blob: {}, wandeln, hoeren: async () => (n++ ? null : "Teil 1") })).toBeNull(); expect(await alsText({ blob: {}, wandeln, hoeren: async () => "" })).toBe(""); an = {}; expect(await alsText({ blob: {}, wandeln, hoeren })).toBeNull();
  });
  it("der Text wird nirgends abgelegt", () => { for (const f of ["src/modules/chat/sprache/alsText1226.js", "src/modules/maTeamB1/SpracheText.jsx"]) expect(readFileSync(f, "utf8").replace(/\/\/.*$/gmu, ""), f).not.toMatch(/setItem|sSet|\.rpc\(|logEreignis|insert/u); });
});
describe("im Büro (KommAudio.jsx)", () => {
  const vorlage = (x) => renderToStaticMarkup(<SpracheText id="x" buero {...x} />);
  it("dieselbe Taste mit den Klassen und Namen des Büros ; Wily nur, wo es ihn gibt", () => { expect(vorlage({})).toMatch(/km-ton-text[^>]*data-anker="team\.sprache-als-text"/u); expect(vorlage({ start: "fragt" })).toMatch(/Cloudflare/u); expect(vorlage({})).not.toMatch(/ma-team|mx-mini/u); });
  it("KommAudio : erst wenn der Ton da ist, nur mit der Taste, der Auftrag nur aus einer empfangenen Nachricht", () => { const a = readFileSync("src/modules/dispoteam/komm/KommAudio.jsx", "utf8"), k = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8"); expect(a).toMatch(/zustand === "bereit" && alsTextAn\(\) \? <SpracheText/u); expect(a).toMatch(/zuWily && chatFensterDa\(\) \? zuWily : null/u); expect(k).toContain("<TonZuWily.Provider value={onWily && !mein ?"); });
});
