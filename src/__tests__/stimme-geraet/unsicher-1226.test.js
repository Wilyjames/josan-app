// 26.12.2026 — FONCTIONS-2 : ist das Hören unsicher, wird nichts Falsches an das Büro geschickt ; die längere Liste gilt nur in der App der Mitarbeiter.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { PROD } from "../josan-handeln-1223/browser/prod-karte.js";
const K = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
const { kernFuer } = await import("../../lib/stimme/kernSatz1226.js"), { fernBauen } = await import("../../lib/stimme/fernSatz1225.js"), { ohrHaus } = await import("../../lib/stimme/ohrHaus1225.js");
const { fernRichten, ohrHoeren } = await import("../../modules/assistent/ohrServer.js"), { hoertUnsicher, stimmtDas } = await import("../../modules/assistent/voll1224/stimmtDas1226.js");
const { lauf, laden, welt } = await import("../ma-stimme-1224/_lauf.js"); let w;
beforeAll(async () => { Object.assign(K, PROD, { "josan:zwilling_eins_1223": "an", "josan:ohr_server_1225": "an" }); schalterLeserSetzen(() => K); await laden(); w = welt(); });
const ton = new Float32Array(16000).map((_, i) => 0.2 * Math.sin(i / 5)), server = (text, guete) => ohrHoeren({ ton, aufruf: async () => ({ data: { text, guete } }) });

describe("wie sicher der Server war", () => {
  it("unter -1 ist geraten : aus Rauschen wird kein « Ich bin krank » ; darüber gilt der Text ; ohne Angabe wie bisher", async () => { expect(await server("Ich bin krank.", -1.4)).toBe(""); expect(await server("Ich bin krank.", -0.2)).toBe("Ich bin krank."); expect(await server("Ich bin krank.")).toBe("Ich bin krank."); });
  it("derselbe Satz immer wieder : hängen geblieben, auch wenn der Server sich sicher ist ; zweimal bleibt", async () => { expect(await server("Ich bin heute krank. Ich bin heute krank. Ich bin heute krank. Ich bin he", -0.3)).toBe(""); expect(await server("Wer fehlt heute? Wer fehlt heute?", -0.1)).toBe("Wer fehlt heute? Wer fehlt heute?"); });
  it("die lange Liste nimmt keinem Satz des Hauses den Platz", () => { const F = fernBauen(ohrHaus({}), {}); expect(F.zusammen("Ich mache Feierabend.", null)).toMatchObject({ art: "gut", text: "Ich mache Feierabend." }); expect(JSON.stringify(F.zusammen("Ich mache fahirabend.", null))).not.toContain("ich habe feierabend"); });
  it("ein freier Satz ohne zweites Ohr ist unsicher ; ein Satz der Liste nicht", async () => {
    expect((await fernRichten({ t: await server("Das Bracom ist ganz unten.", -0.3) })).mehr.unsicher).toBe(true); expect((await fernRichten({ t: await server("Ich habe getankt.", -0.1) })).mehr.unsicher).toBeUndefined();
    expect((await fernRichten({ t: "Das Tor ist zu", v: { text: "das tor ist zu", vertraut: true } })).mehr.unsicher).toBeUndefined();
  });
});
describe("« Stimmt das? »", () => {
  const frei = "Der Kran steht schief auf der Wiese";
  it("unsicher und niemand hat ihn verstanden : erst die Frage, mit zwei Knöpfen ; sicher oder getippt : wie bisher", () => {
    hoertUnsicher(null); const vorher = lauf(frei, w); expect(vorher.ziel).toMatch(/^g:/u);
    hoertUnsicher(frei); const r = lauf(frei, w); expect(r.ziel).toBe("unterwegs"); expect(r.text).toBe(`Ich habe gehört: „${frei}“ / Stimmt das?`); expect(lauf("Der Zaun ist offen", w).text).not.toContain("Stimmt das?");
    hoertUnsicher(null); expect(lauf(frei, w)).toEqual(vorher);
  });
  it("die Knöpfe : ja schickt denselben Satz, nein öffnet das Mikrofon", () => { hoertUnsicher(frei); expect(stimmtDas(frei, { satz: `Schreib der Disposition: ${frei}` }).chips).toEqual([{ text: "Ja, stimmt", frage: frei }, { text: "Nein, noch einmal", frage: "", mikro: true }]); hoertUnsicher(null); });
  it("krank, Urlaub, Tanken, Unfall : verstanden, keine Frage dazwischen", () => { for (const s of ["Ich bin krank bis Freitag", "Ich möchte Urlaub im August", "Ich habe getankt", "Ich blute am Kopf"]) { hoertUnsicher(s); expect(lauf(s, w).text, s).not.toContain("Stimmt das?"); } hoertUnsicher(null); });
});
describe("die Liste der Mitarbeiter", () => {
  const M = kernFuer(true), B = kernFuer(false);
  it("über 200 Sätze, jeder einmal, jeder findet sich selbst ; im Büro bleibt die kurze Liste", () => { expect(M.ganz.length).toBeGreaterThan(200); expect(new Set(M.ganz).size).toBe(M.ganz.length); for (const s of M.saetze) expect(M.kernUrteil(s, s), s).toHaveProperty("text"); expect(B.istKern("wo arbeite ich heute")).toBe(false); expect(fernBauen(ohrHaus({ personen: ["Enno Sandmark"] }), { personen: ["Enno Sandmark"] }).zusammen("Wo arbeitet Enno heute?", null)).toMatchObject({ art: "gut", text: "Wo arbeitet Enno heute?" }); });
  it("jeder Satz führt irgendwohin", () => { for (const s of M.ganz.filter((x) => !/schaden/.test(x))) expect(lauf(s[0].toUpperCase() + s.slice(1), w).ziel, s).not.toBe("nichts"); });
  it("eine Frage bekommt nur eine Frage zum Antippen", () => { const l = M.kernUrteil("wo ist arbeite ich", "wo arbeite ich"); if (l && l.meinst) for (const x of l.meinst) expect(x).toMatch(/^(?:wer|wo|was|wann|wie|welche|mit wem|ist|habe ich|kann ich|bekomme ich|arbeite ich|zeig)/); });
});
