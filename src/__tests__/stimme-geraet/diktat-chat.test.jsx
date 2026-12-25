// FONCTIONS-2, 25.12.2026 — das Diktat im Chat (chat:diktat_geraet_1225) : Knopf, Feld, Wörter zum Nachsehen, Wechsel des Fadens ; und was das Ohr im Chat richtet. Erfundene Namen.
import { readFileSync } from "node:fs";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { buendeln, chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { zusammen } from "../../lib/stimme/hausSprache.js";
import { nameGanz } from "../../lib/stimme/hausSatz.js";
import { berichtSchreiben, derb } from "../../lib/stimme/gross.js";
import { berichtHoeren } from "../../modules/assistent/stimmeGeraet.js";
import { CHAT_DIKTAT_SCHALTER, chatDiktatSprache, namenDesFadens } from "../../modules/chat/diktat/useChatDiktat.js";

const an = (k = {}) => schalterLeserSetzen(() => ({ [CHAT_DIKTAT_SCHALTER]: "an", ...k }));
afterEach(() => schalterLeserSetzen(null));
const SZENE = `
import { createElement as h, Fragment, useRef, useState } from "react"; import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js"; import { useChatDiktat } from "src/modules/chat/diktat/useChatDiktat.js"; import { ChatDiktatKnopf, ChatDiktatZeile } from "src/modules/chat/diktat/ChatDiktat.jsx";
window.laeufe = []; window.karte = {}; schalterLeserSetzen(() => window.karte); if (!navigator.mediaDevices) Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia() {} } }); if (!window.caches) Object.defineProperty(window, "caches", { value: {} });
const diktieren = (o) => { const l = { o, ende: 0, weg: 0, stop() { l.ende++; }, verwerfen() { l.weg++; } }; window.laeufe.push(l); return l; };
function Schirm({ faden }) { const [t, setT] = useState("Hallo"), f = useRef(null), d = useChatDiktat({ setText: setT, feld: () => f.current, faden, diktieren, namen: () => ({ personen: ["Alba Testmann"] }) }); return h(Fragment, null, h(ChatDiktatZeile, { d, text: t }), h("textarea", { ref: f, value: t, onChange: (e) => setT(e.target.value) }), h(ChatDiktatKnopf, { d })); }
const w = createRoot(document.getElementById("wurzel")); window.zeige = (karte, faden) => { window.karte = karte; w.render(h(Schirm, { faden })); };
`;
let C, skript; beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(SZENE, { horsScene: ["AssistentFrage.jsx"] }); }, 120000); afterAll(async () => { if (C && C.browser) await C.browser.close(); });
const KNOPF = '[data-anker="chat.diktat"]', ZEILE = ".chat-diktat-zeile", seite = async (karte) => { const p = await C.seite(skript); await p.evaluate((k) => window.zeige(k, "a"), karte); await p.waitForSelector("textarea"); return p; };

describe("der Knopf « Diktieren » im Chat", () => {
  it("Schalter AUS : nichts auf dem Schirm", async (ctx) => { if (C.grund) return ctx.skip(); const p = await seite({}); expect(await p.locator(KNOPF).count() + await p.locator(ZEILE).count()).toBe(0); }, 60000);
  it("sprechen, mitlesen, der Text kommt ins Feld und wird nicht gesendet ; ein Druck markiert das unsichere Wort", async (ctx) => {
    if (C.grund) return ctx.skip(); const p = await seite({ [CHAT_DIKTAT_SCHALTER]: "an" }), feld = p.locator("textarea"), wort = () => p.locator(KNOPF).getAttribute("aria-label");
    await feld.evaluate((e) => e.setSelectionRange(5, 5)); await p.click(KNOPF); expect(await wort()).toBe("Diktat beenden"); expect(await p.evaluate(() => { const o = window.laeufe[0].o; return [o.art, o.sprache, o.namen()]; })).toEqual(["chat", "de", { personen: ["Alba Testmann"] }]);
    await p.evaluate(() => { const o = window.laeufe[0].o; o.onZustand("hoert", {}); o.onText("Der gran", false); }); await vi.waitFor(async () => expect(await p.locator(ZEILE).textContent()).toBe("Ich höre zu … (nur auf diesem Gerät)Der gran")); expect(await feld.inputValue()).toBe("Hallo");
    await p.click(KNOPF); expect(await p.evaluate(() => window.laeufe[0].ende)).toBe(1); await p.evaluate(() => { const o = window.laeufe[0].o; o.onText("Der Gran steht", true, { unsicher: ["Gran"] }); o.onEnde("ende"); });
    await vi.waitFor(async () => expect(await feld.inputValue()).toBe("Hallo Der Gran steht")); expect(await wort()).toBe("Diktieren"); await p.click(".chat-diktat-satz button"); expect(await feld.evaluate((e) => e.value.slice(e.selectionStart, e.selectionEnd))).toBe("Gran");
    await p.keyboard.type("Kran"); expect(await feld.inputValue()).toBe("Hallo Der Kran steht"); expect(await p.locator(".chat-diktat-satz").count()).toBe(0); expect(p.fehler).toEqual([]);
  }, 60000);
  it("ein anderer Chat verwirft das Diktat ; ein Fehler steht in klaren Worten da", async (ctx) => {
    if (C.grund) return ctx.skip(); const K = { [CHAT_DIKTAT_SCHALTER]: "an" }, p = await seite(K); await p.click(KNOPF); await p.evaluate((k) => window.zeige(k, "b"), K); await p.waitForSelector(`${KNOPF}[aria-label="Diktieren"]`); expect(await p.evaluate(() => window.laeufe[0].weg)).toBe(1);
    await p.click(KNOPF); await p.evaluate(() => window.laeufe[1].o.onEnde("fehler:not-allowed")); await vi.waitFor(async () => expect(await p.locator(ZEILE).textContent()).toBe("Das Mikrofon ist für diese Seite gesperrt."));
  }, 60000);
  it("die Sprache des Mitarbeiters ; Rumänisch hört nur feste Sätze", () => {
    const sp = (x) => ({ getItem: () => x }); an(); expect(chatDiktatSprache(sp("pl"))).toBe("de"); an({ "josan:stimme_sprachen_1224": "an" }); expect(["pl", "ro", null, "xx"].map((x) => chatDiktatSprache(sp(x)))).toEqual(["pl", null, "de", "de"]);
  });
  it("die Namen eines Fadens", () => expect(namenDesFadens({ schicht: { team: ["Alba Testmann", "Bruno Probe"], baustelle: "Testdorf BÜ" }, partner: { name: "Alba Testmann" } }, "Enno Sandmark")).toEqual({ personen: ["Enno Sandmark", "Alba Testmann", "Bruno Probe"], baustellen: ["Testdorf BÜ"] }));
  it("in jedem Feld des Chats : Knopf und Zeile", () => {
    for (const p of ["chat/components/MaChatSchichten", "chat/components/DispoChatFaeden", "chat/components/AlleMitarbeiterKanal", "chat/components/TeamGruppen", "maTeamB1/TeamFil", "dispoteam/komm/KommTeam", "dispoteam/komm/MaFaden"]) { const s = readFileSync(`src/modules/${p}.jsx`, "utf8"); expect(s, p).toContain("<ChatDiktatKnopf d={dikt}"); expect(s, p).toContain("<ChatDiktatZeile d={dikt}"); }
  });
});
describe("was das Ohr richtet", () => {
  const R = [{ art: "{P}", text: "enno sandmark", wert: "Enno Sandmark" }, { art: "{P}", text: "ida fan ta si us", wert: "Ida Fantasius" }];
  it("ein ganzer Name, in Stücken gehört", () => {
    expect(nameGanz("bitte enno sand mag anrufen".split(" "), R).join(" ")).toBe("bitte enno sandmark anrufen"); expect(nameGanz("ida fan ta si us hat".split(" "), R).join(" ")).toBe("ida fan ta si us hat");
    expect(nameGanz("wir haben den sand am rand".split(" "), R).join(" ")).toBe("wir haben den sand am rand");
  });
  it("im Diktat kein Vorname, der nicht klang (« Ladekabel » wurde « Alba die Kabel »)", () => {
    const W = (t) => t.split(" ").map((x, i) => { const [word, c] = x.split("_"); return { word, conf: c ? Number(c) : 1, start: i * 0.4, end: i * 0.4 + 0.4 }; }), o = { name: (t) => t === "alba", fremd: true, streit: true };
    expect(zusammen(W("hat jemand ein_0.8 lade_0.8 kabel dabei"), W("hat jemand alba lade kabel dabei"), o).worte.join(" ")).toBe("hat jemand ein lade kabel dabei"); expect(zusammen(W("ich habe mit albe_0.7 gesprochen"), W("ich habe mit alba gesprochen"), o).worte.join(" ")).toBe("ich habe mit alba gesprochen");
  });
  it("« die zu fahrt », « wieviel », « erwartet auf uns »", () => {
    const n = new Set(["zufahrt"]); expect(berichtSchreiben("die zu fahrt ist zu", n)).toBe("Die Zufahrt ist zu"); expect(berichtSchreiben("wir fahren zu fahrt", n)).toBe("Wir fahren zu fahrt");
    expect(berichtSchreiben("wieviel uhr", n)).toBe("Wie viel Uhr"); expect(berichtSchreiben("erwartet auf uns", n)).toBe("Er wartet auf uns"); expect(berichtSchreiben("die lieferung wird erwartet", n)).toBe("Die Lieferung wird erwartet");
  });
  it("ein unsicheres Schimpfwort wird nicht geschrieben, ein sicher gesagtes schon", async () => {
    expect([derb("ficken"), derb("schwelle"), derb("schwanzstück")]).toEqual([true, false, false]); const W = (c) => [{ word: "es", conf: 1 }, { word: "scheiße", conf: c }];
    expect((await berichtHoeren({ liste: null, woerter: W(0.8) })).text).toBe("es …"); expect((await berichtHoeren({ liste: null, woerter: W(1) })).text).toBe("es scheiße");
  });
});
