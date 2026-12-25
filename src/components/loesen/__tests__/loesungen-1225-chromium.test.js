// 25.12.2026 · DER ZWILLING LÖST — die Knöpfe, im Browser gedrückt. Das Register ist das echte ; die Türen sind Zähler (hier wird nichts geschrieben : die Datenbank liest der Bank nach). ERFUNDENE Namen.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromiumOeffnen, buendeln } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Loesungen from "src/components/loesen/Loesungen.jsx";
import { erledigtLeer, erledigtLegen, erledigtLesen, schluessel, wiederOffen } from "src/components/loesen/erledigt.js";
import { loesungenSetzen } from "src/lib/zwilling/loesen/register.js";
import * as GELD from "src/lib/zwilling/loesen/u-geld.js"; import * as PLAN from "src/lib/zwilling/loesen/u-plan.js"; import * as BUERO from "src/lib/zwilling/loesen/u-buero.js";
const FRAGT = { id: "test-fragt", ursache: "defekt", haupt: true, einzeln: true, recht: null, porte: "x", knopf: () => "Endgültig löschen", wirkung: () => "Alles ist weg.", bestaetigen: "Wirklich löschen?" };
loesungenSetzen([...GELD.LOESUNGEN, ...PLAN.LOESUNGEN, ...BUERO.LOESUNGEN, FRAGT, ...[1, 2, 3, 4, 5, 6].map((i) => ({ ...FRAGT, id: "test-weg-" + i, ursache: "viele", haupt: i === 1, knopf: () => "Weg " + i }))]);
window.__beweis = (p, b) => { const k = schluessel(p.ursache, p.dinge, { drole: "chefin", id: "k1", jetzt: new Date("2026-12-24T22:12:00Z") }); erledigtLegen(k, { ...erledigtLesen(k), beweis: b }); return wiederOffen(); };
window.__zeigen = (p, { drole = "chefin", antwort = null, wahl = [], ohne = [] } = {}) => {
  window.__rufe = []; window.__erledigt = []; window.__dazu = null; erledigtLeer(); if (window.__root) window.__root.unmount();
  const wer = () => ({ drole, name: "Testleitung", id: "k1", schreibRechte: null, jetzt: new Date("2026-12-24T22:12:00Z") });
  const tueren = { werJetzt: wer, machbarLesen: async () => { window.__gelesen = (window.__gelesen || 0) + 1; return ohne.length ? (l) => !ohne.includes(l.id) : null; }, wahlLesen: async (x) => { window.__rufe.push(["wahl", x.loesung]); return wahl; },
    ausfuehren: async (x) => { window.__rufe.push(["tun", x.loesung, x.dinge.map((d) => d.id), x.eingabe]); await new Promise((r) => setTimeout(r, 60)); if (antwort && antwort.weiter && x.dinge[0].id !== "schicht:w") return { ok: false, getan: [], nicht: [], zurueck: null, namen: [], ...antwort }; const a = antwort && !antwort.weiter ? antwort : { nicht: [] }, weg = new Set(a.nicht.map(([d]) => d)), getan = a.keins ? [] : x.dinge.map((d) => d.id).filter((d) => !weg.has(d));
      return { ok: getan.length > 0, getan, nicht: a.nicht, text: getan.length ? "2 Personen erinnert, 23:12" : a.nicht[0][1], namen: getan.length ? ["Alba Testmann"] : [], zurueck: getan.length && !a.ohneZurueck ? { porte: "z", args: {} } : null }; },
    zuruecknehmen: async (z, getan) => { window.__rufe.push(["zurueck", getan]); return { ok: true, getan, nicht: [], text: "Zurückgenommen, 23:13", namen: [], zurueck: null, zurueckgenommen: true }; } };
  if (p.neben) p = { ...p, neben: h("button", { id: "seite" }, "Öffnen") };
  window.__root = createRoot(document.getElementById("wurzel"));
  const zeichnen = (n) => window.__root.render(h(StrictMode, null, h("div", { key: "a", "data-n": n }, h(Loesungen, { ...p, ...window.__dazu, key: n, tueren, sonst: h("button", { id: "gestern" }, "Öffnen"), onErledigt: (r) => window.__erledigt.push(r) })))); window.__neu = () => zeichnen("zweites"); window.__auch = (q) => { p = q; zeichnen("auch"); }; window.__ja = (d, n = "erstes") => { window.__dazu = { druecken: d }; zeichnen(n); }; window.__antwort = (a) => { antwort = a; }; zeichnen("erstes");
};`;
let c, skript, page;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) { skript = await buendeln(BUEHNE); page = await c.browser.newPage(); await page.route(/^(https?|wss?):\/\//, (r) => r.abort()); await page.setContent('<!doctype html><html lang="de"><body><div id="wurzel"></div></body></html>'); await page.addScriptTag({ content: skript }); } }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const ZUSAGEN = { ursache: "zusage", dinge: [{ id: "schicht:2026-12-21:1-3", name: "Testdorf BÜ", namen: ["Alba Testmann"] }, { id: "schicht:2026-12-21:0-4", name: "Beispielhausen Bf", namen: ["Gesa Platzhalter"] }] };
const zeigen = (p, o) => page.evaluate(([a, b]) => window.__zeigen(a, b), [p, o || {}]), lesen = () => page.evaluate(() => ({ text: document.getElementById("wurzel").innerText, rufe: window.__rufe, erledigt: window.__erledigt })), knopf = (n) => page.getByRole("button", { name: n, exact: true });
const browser = () => { if (!c.browser) { console.warn("kein Chromium: nicht gemessen"); return false; } return true; };

describe("ein Druck", () => {
  it("führt aus, auf genau diese Sachen, einmal ; danach steht es da, auch nach dem Neuzeichnen ; Rückgängig bringt die Knöpfe zurück", async () => {
    if (!browser()) return; await zeigen(ZUSAGEN); await knopf("2 Personen jetzt erinnern").dblclick(); await page.getByText("2 Personen erinnert, 23:12").waitFor();
    let l = await lesen(); expect(l.rufe).toEqual([["tun", "zusage-erinnern", ["schicht:2026-12-21:1-3", "schicht:2026-12-21:0-4"], ""]]); expect(l.erledigt).toEqual([{ getan: ["schicht:2026-12-21:1-3", "schicht:2026-12-21:0-4"], nicht: [], text: "2 Personen erinnert, 23:12" }]);
    expect(await knopf("2 Personen jetzt erinnern").count()).toBe(0); await page.evaluate(() => window.__neu()); expect((await lesen()).text).toContain("2 Personen erinnert, 23:12");
    await knopf("Rückgängig").click(); await page.getByText("Zurückgenommen, 23:13").waitFor(); l = await lesen(); expect(l.rufe[1]).toEqual(["zurueck", ["schicht:2026-12-21:1-3", "schicht:2026-12-21:0-4"]]); expect(l.erledigt[1].zurueckgenommen).toBe(true); expect(await knopf("2 Personen jetzt erinnern").count()).toBe(1);
  });
  it("was nicht ging, steht mit Namen und Grund da und behält seine Knöpfe ; ohne Rückweg kein « Rückgängig »", async () => {
    if (!browser()) return; await zeigen(ZUSAGEN, { antwort: { nicht: [["schicht:2026-12-21:0-4", "Diese Schicht ist schon vorbei."]], ohneZurueck: true } }); await knopf("2 Personen jetzt erinnern").click(); await page.getByText("Diese Schicht ist schon vorbei.").waitFor();
    const { text } = await lesen(); expect(text).toContain("Beispielhausen Bf: Diese Schicht ist schon vorbei."); expect(text).not.toContain("schicht:"); expect(await knopf("Rückgängig").count()).toBe(0); expect(await page.locator('[data-loesung="zusage-erinnern"]').count()).toBe(1);
  });
  it("nichts ging : rot, mit dem Grund, und die Knöpfe bleiben", async () => {
    if (!browser()) return; await zeigen(ZUSAGEN, { antwort: { keins: true, nicht: ZUSAGEN.dinge.map((d) => [d.id, "Der Plan ist gerade nicht gelesen."]) } }); await knopf("2 Personen jetzt erinnern").click(); await page.locator(".loes-w.nein").waitFor();
    expect(await page.locator(".loes-w.nein").innerText()).toBe("Der Plan ist gerade nicht gelesen."); expect(await knopf("2 Personen jetzt erinnern").isEnabled()).toBe(true);
  });
  it("ohne das Recht : die Aufgabe an den Dienst ist der erste Knopf", async () => {
    if (!browser()) return; await zeigen({ ursache: "rechnung", dinge: [{ id: "kompass:rechnung_fehlt:14.12-20.12.26|0" }] }, { drole: "fuhrpark" }); expect(await page.locator(".loes-ja").innerText()).toBe("Aufgabe an das LN-Management"); await page.locator(".loes-ja").click(); await page.getByText("23:12").first().waitFor(); expect((await lesen()).rufe[0][1]).toBe("aufgabe-rechnung");
  });
  it("keine Lösung oder keine Sache : der Knopf von gestern", async () => { if (!browser()) return; await zeigen({ ursache: "gibt-es-nicht", dinge: [{ id: "x:1" }] }); expect(await page.locator("#gestern").count()).toBe(1); await zeigen({ ursache: "zusage", dinge: [] }); expect(await page.locator("#gestern").count()).toBe(1); });
  it("klein, für eine Zeile : ein Knopf", async () => { if (!browser()) return; await zeigen({ ...ZUSAGEN, klein: true }); expect(await page.locator("#wurzel button").count()).toBe(1); });
});
describe("was danach noch ein Mensch entscheidet", () => {
  it("ruhig gesagt, je Sache ein Knopf, mehr auf Wunsch, und die Stelle nur für den, der sie sieht", async () => {
    if (!browser()) return; const antwort = { text: "7 Personen fehlen.", weiter: { ursache: "zusage", dinge: ["schicht:w", ...[1, 2, 3, 4, 5, 6].map((i) => "schicht:2026-12-21:" + i)].map((id, i) => ({ id, name: "Test " + i, namen: ["Test " + i] })) }, oeffnen: { text: "Lohn öffnen", view: "lohnauto" } };
    await zeigen(ZUSAGEN, { drole: "chefin", antwort }); await knopf("2 Personen jetzt erinnern").click(); await page.getByText("7 Personen fehlen.").waitFor(); expect(await page.locator(".loes-w.nein").count()).toBe(0); expect(await page.locator(".loes-je > li").count()).toBe(6); await knopf("Alle zeigen (7)").click(); expect(await page.locator(".loes-je > li").count()).toBe(7); expect(await knopf("Lohn öffnen").count()).toBe(1);
    await page.locator(".loes-je > li").first().locator("button").first().click(); await page.locator(".loes-je > li").first().getByText("23:12").waitFor(); expect(await page.locator(".loes-je > li").first().getByText("Rückgängig").count()).toBe(1); expect((await lesen()).rufe.at(-1)[2]).toEqual(["schicht:w"]);
    await page.evaluate(() => window.__neu()); expect(await page.locator(".loes-je > li").count()).toBe(6); expect(await page.locator(".loes-je > li").first().getByText("Rückgängig").count()).toBe(1);   // neu eingehängt : die Liste bleibt, mit dem Rückweg
    await zeigen(ZUSAGEN, { drole: "disponent", antwort }); await page.locator(".loes-ja").first().click(); await page.getByText("7 Personen fehlen.").waitFor(); expect(await knopf("Lohn öffnen").count()).toBe(0);
  });
});
describe("neben dem Knopf der Seite", () => {
  const RECHNUNG = { ursache: "rechnung", dinge: [{ id: "kompass:rechnung_fehlt:14.12-20.12.26|0" }] }, reihe = () => page.locator("#wurzel .loes-haupt button").evaluateAll((l) => l.map((x) => `${x.className || x.id}: ${x.innerText}`));
  it("nur weitergeben : der Knopf der Seite bleibt der erste, die Aufgabe steht ruhig daneben ; klein bleibt der von gestern", async () => {
    if (!browser()) return; await zeigen({ ...RECHNUNG, neben: true }, { drole: "fuhrpark" }); expect(await reihe()).toEqual(["seite: Öffnen", "loes-weg: Aufgabe an das LN-Management"]); await zeigen({ ...RECHNUNG, klein: true }, { drole: "fuhrpark" }); expect(await page.locator("#wurzel button").evaluateAll((l) => l.map((x) => x.id))).toEqual(["gestern"]);
  });
  it("selbst lösen : die Lösung ist der volle Knopf, der Knopf der Seite steht hinten", async () => { if (!browser()) return; await zeigen({ ...ZUSAGEN, neben: true }); const l = await reihe(); expect(l[0]).toBe("loes-ja: 2 Personen jetzt erinnern"); expect(l.at(-1)).toBe("seite: Öffnen"); expect(l.filter((x) => x.startsWith("loes-ja"))).toHaveLength(1); });
  it("mehr als drei andere Wege : zwei und « Mehr », das alle zeigt", async () => { if (!browser()) return; await zeigen({ ursache: "viele", dinge: [{ id: "x:1" }] }); expect(await page.locator("#wurzel button").count()).toBe(4); await knopf("Mehr").click(); expect(await page.locator("#wurzel button").count()).toBe(6); expect((await lesen()).rufe).toEqual([]); });
});
describe("was die Lösung noch wissen will", () => {
  const RECHNUNG = { ursache: "zahlung", dinge: [{ id: "rechnung:ue-1", name: "Musterstadt Gbf" }] };
  it("ein Tag, vorbelegt mit heute", async () => {
    if (!browser()) return; await zeigen(RECHNUNG); await knopf("Als bezahlt eintragen").click(); const heute = await page.locator('input[type="date"]').inputValue(); expect(heute).toMatch(/^\d{4}-\d\d-\d\d$/); expect((await lesen()).rufe).toEqual([]);
    await page.locator(".loes-feld .loes-ja").click(); await page.getByText("23:12").first().waitFor(); expect((await lesen()).rufe).toEqual([["tun", "zahlung-bezahlt", ["rechnung:ue-1"], heute]]);
  });
  it("zwei Uhrzeiten gehen mit ihren Namen", async () => {
    if (!browser()) return; await zeigen({ ursache: "uhrzeit", dinge: [{ id: "schicht:2026-12-21:1-3" }] }); await knopf("Beginn und Ende eintragen").click(); await page.locator('input[type="time"]').nth(0).fill("07:00"); await page.locator('input[type="time"]').nth(1).fill("15:00"); await page.locator(".loes-feld .loes-ja").click(); await page.getByText("23:12").first().waitFor();
    expect((await lesen()).rufe[0][3]).toEqual({ beginn: "07:00", ende: "15:00" });
  });
  it("eine kurze Wahl : ein Tipp auf den Namen, fertig ; eine leere sagt es ; Abbrechen tut nichts", async () => {
    if (!browser()) return; const p = { ursache: "zusage", dinge: [ZUSAGEN.dinge[0]] }; await zeigen(p, { wahl: [["m7", "Ida Fantasius", "12 km"], ["m8", "Enno Sandmark"]] }); await knopf("Ersatz suchen").click(); await page.getByText("Ida Fantasius").click(); await page.getByText("23:12").first().waitFor();
    expect((await lesen()).rufe).toEqual([["wahl", "zusage-ersatz"], ["tun", "zusage-ersatz", ["schicht:2026-12-21:1-3"], "m7"]]);
    await zeigen(p); await knopf("Ersatz suchen").click(); await page.getByText("Dafür gibt es gerade keine Auswahl.").waitFor(); await knopf("Abbrechen").click(); expect(await page.locator(".loes-feld").count()).toBe(0); expect((await lesen()).rufe).toHaveLength(1);
  });
  it("viele : eine Liste und ein Knopf", async () => {
    if (!browser()) return; await zeigen({ ursache: "zusage", dinge: [ZUSAGEN.dinge[0]] }, { wahl: Array.from({ length: 12 }, (_, i) => [`m${i}`, `Person ${i}`]) }); await knopf("Ersatz suchen").click(); await page.locator(".loes-feld .jw-knopf").click(); await page.getByRole("option", { name: "Person 9", exact: true }).click(); if (process.env.BILD_LOESEN) await page.screenshot({ path: process.env.BILD_LOESEN }); await page.locator(".loes-feld .loes-ja").click(); await page.getByText("23:12").first().waitFor(); expect((await lesen()).rufe[1][3]).toBe("m9");
  });
  it("eine Rückfrage nur, wo der Vertrag sie nennt", async () => {
    if (!browser()) return; await zeigen({ ursache: "defekt", dinge: [{ id: "defekt:a" }] }); await knopf("Endgültig löschen").click(); expect((await lesen()).text).toContain("Wirklich löschen?"); expect((await lesen()).rufe).toEqual([]); await page.locator(".loes-feld .loes-ja").click(); await page.getByText("23:12").first().waitFor(); expect((await lesen()).rufe).toHaveLength(1);
  });
});

describe("« Ja » zu Wily drückt denselben Knopf", () => {
  const ruhe = () => page.waitForTimeout(250);
  it("einmal, auch in StrictMode, neu gezeichnet, neu eingehängt oder noch im Lauf ; dasselbe Ergebnis, dasselbe Rückgängig", async () => {
    if (!browser()) return; await zeigen({ ...ZUSAGEN, druecken: "zusage-erinnern" }); await page.evaluate(() => window.__neu()); await page.getByText("2 Personen erinnert, 23:12").waitFor(); await page.evaluate(() => window.__neu()); await ruhe();
    let l = await lesen(); expect(l.rufe).toEqual([["tun", "zusage-erinnern", ["schicht:2026-12-21:1-3", "schicht:2026-12-21:0-4"], ""]]); expect(l.erledigt).toHaveLength(1);
    await knopf("Rückgängig").click(); await page.getByText("Zurückgenommen, 23:13").waitFor(); await page.evaluate(() => window.__neu()); await ruhe(); l = await lesen(); expect(l.rufe).toHaveLength(2); expect(await knopf("2 Personen jetzt erinnern").count()).toBe(1);
  });
  it("mit Rückfrage oder Feld : nur die Frage geht auf", async () => {
    if (!browser()) return; await zeigen({ ursache: "defekt", dinge: [{ id: "defekt:a" }], druecken: "test-fragt" }); await page.locator(".loes-feld").waitFor(); await ruhe(); expect((await lesen()).text).toContain("Wirklich löschen?"); expect((await lesen()).rufe).toEqual([]);
    await zeigen({ ursache: "zahlung", dinge: [{ id: "rechnung:ue-1" }], druecken: "zahlung-bezahlt" }); await page.locator('input[type="date"]').waitFor(); await ruhe(); expect((await lesen()).rufe).toEqual([]);
  });
  it("mit Nummer : ein neues « Ja » drückt nach einem Fehlschlag oder « Rückgängig » wieder, dieselbe Nummer nie zweimal, nie solange das Ergebnis dasteht oder ein Druck läuft", async () => {
    if (!browser()) return; const ja = (nr, n) => page.evaluate(([x, y]) => window.__ja({ id: "zusage-erinnern", nr: x }, y), [nr, n]), tun = async () => (await lesen()).rufe.filter((r) => r[0] === "tun").length;
    await zeigen(ZUSAGEN, { antwort: { keins: true, nicht: ZUSAGEN.dinge.map((d) => [d.id, "Der Plan ist gerade nicht gelesen."]) } }); await ja(1); await page.locator(".loes-w.nein").waitFor(); await ja(1); await ja(1, "zweites"); await ruhe(); expect(await tun()).toBe(1);
    await page.evaluate(() => window.__antwort(null)); await ja(2, "zweites"); await ja(3, "zweites"); await page.getByText("2 Personen erinnert, 23:12").waitFor(); await ruhe(); expect(await tun()).toBe(2); await ja(4, "zweites"); await ruhe(); expect(await tun()).toBe(2);
    await knopf("Rückgängig").click(); await page.getByText("Zurückgenommen, 23:13").waitFor(); await ja(4, "drittes"); await ruhe(); expect(await tun()).toBe(2); await ja(5, "drittes"); await page.getByText("2 Personen erinnert, 23:12").waitFor(); await ruhe(); expect(await tun()).toBe(3);
  });
  it("was hier gleich nein sagen würde, fällt nach dem Lesen weg ; ein « Ja » darauf sagt es ; eine Zeile einer Liste liest nichts", async () => {
    if (!browser()) return; await zeigen(ZUSAGEN, { ohne: ["zusage-erinnern"] }); await ruhe(); expect(await knopf("2 Personen jetzt erinnern").count()).toBe(0); expect(await page.locator("#wurzel button").count()).toBeGreaterThan(0);
    await zeigen({ ...ZUSAGEN, druecken: "gibt-es-nicht" }); await ruhe(); expect((await lesen()).text).toContain("Das geht hier gerade nicht."); expect((await lesen()).rufe).toEqual([]);
    await page.evaluate(() => { window.__gelesen = 0; }); await zeigen({ ...ZUSAGEN, klein: true }, { ohne: ["zusage-erinnern"] }); await ruhe(); expect(await page.evaluate(() => window.__gelesen)).toBe(0); expect(await page.locator("#wurzel button").count()).toBe(1);
  });
  it("eine Lösung, die dieses Profil nicht hat : nichts", async () => { if (!browser()) return; await zeigen({ ursache: "zahlung", dinge: [{ id: "rechnung:ue-1" }], druecken: "zahlung-bezahlt" }, { drole: "fuhrpark" }); await ruhe(); expect((await lesen()).rufe).toEqual([]); expect(await page.locator(".loes-feld").count()).toBe(0); expect(await page.locator("#wurzel button").count()).toBeGreaterThan(0); });
});

describe("der Beweis (25.12., ZWILLING-SMART-3 ; zwilling:dossier_1225)", () => {
  it("geprüft, wartet, nicht gelesen ; wieder offen : der Grund und die Knöpfe sind zurück", async () => {
    if (!browser()) return; await zeigen(ZUSAGEN); await knopf("2 Personen jetzt erinnern").click(); await page.getByText("2 Personen erinnert, 23:12").waitFor(); expect(await page.locator("[data-beweis]").count()).toBe(0);   // Schlüssel aus : wie gestern
    const b = (x) => page.evaluate(([p, y]) => window.__beweis(p, y), [ZUSAGEN, { schritte: [], offen: [], ...x }]);
    await b({ stand: "wartet", satz: "2 Zusagen fehlen noch.", schritte: [{ id: "gesendet", da: true }, { id: "zugesagt", da: false }, { id: "geprueft", da: false }] }); await page.getByText("2 Zusagen fehlen noch.").waitFor(); expect(await page.locator(".loes-schritte li").count()).toBe(0); await knopf("Einzelheiten").click(); expect(await page.locator(".loes-schritte li").allInnerTexts()).toEqual(["Gesendet", "Zusage fehlt", "Noch nicht gelöst"]);
    await b({ stand: "ungelesen", satz: "Noch nicht nachgelesen." }); await knopf("Neu lesen").waitFor(); expect((await lesen()).text).not.toContain("Gelöst");
    expect(await b({ stand: "geprueft", satz: "Gelöst um 23:13 · geprüft" })).toEqual({}); await page.getByTitle("Gelöst um 23:13 · geprüft").getByText("geprüft").waitFor(); expect(await knopf("2 Personen jetzt erinnern").count()).toBe(0);
    expect(await b({ stand: "offen", satz: "Wieder offen: 2 Zusagen fehlen noch.", offen: [["schicht:2026-12-21:1-3", "x"]] })).toEqual({ "zusage¦schicht:2026-12-21:1-3": "Wieder offen: 2 Zusagen fehlen noch." }); await page.getByText("Wieder offen: 2 Zusagen fehlen noch.").waitFor(); expect(await knopf("2 Personen jetzt erinnern").count()).toBe(1);
    // die Liste fasst sie mit einer anderen Sache zusammen : auch diese Zeile sagt es
    await page.evaluate((x) => window.__auch(x), { ursache: "zusage", dinge: [ZUSAGEN.dinge[0], { id: "schicht:2026-12-21:2-2", name: "Musterstadt Gbf", namen: ["Bruno Probe"] }] }); await page.getByText("Wieder offen: 2 Zusagen fehlen noch.").waitFor(); expect(await page.locator('[data-beweis="offen"] button').count()).toBeGreaterThan(0); await page.evaluate((x) => window.__auch(x), { ursache: "zusage", einzeln: true, dinge: [ZUSAGEN.dinge[0], { id: "schicht:2026-12-21:2-3", name: "Musterstadt Gbf", namen: ["Bruno Probe"] }] }); await page.locator('[data-einzeln][data-beweis="offen"] .loes-ja').waitFor({ timeout: 5000 });   // Smart (einzeln), hier nie gedrückt : fiel um await page.evaluate((x) => window.__auch(x), { ursache: "zahlung", dinge: [ZUSAGEN.dinge[0]] }); await page.waitForTimeout(200); expect(await page.locator('[data-beweis="offen"]').count()).toBe(0);   // dieselbe Schicht, eine andere Sache
  });
  it("ein offener Fall : gedrückt und noch offen, dann ist derselbe Druck nicht mehr der goldene Knopf ; « Wieder offen » bringt ihn zurück", async () => {
    if (!browser()) return; const F = { ...ZUSAGEN, einzeln: true }; await zeigen(F); await page.locator(".loes-ja").click(); await page.getByText("2 Personen erinnert, 23:12").waitFor(); const b = (satz) => page.evaluate(([p, y]) => window.__beweis(p, y), [F, { schritte: [], stand: "offen", satz, offen: [["schicht:2026-12-21:1-3", "x"]] }]);
    await b("Noch offen: 2 Zusagen fehlen noch."); await page.getByText("Noch offen: 2 Zusagen fehlen noch.").waitFor(); expect(await page.locator(".loes-ja").count()).toBe(0); expect(await knopf("Rückgängig").count()).toBe(1); expect((await lesen()).text).toContain("2 Personen erinnert, 23:12");
    await knopf("Andere Lösung").click(); expect(await page.locator("[data-loesung]").last().getAttribute("data-loesung")).toBe("zusage-erinnern"); expect(await page.locator(".loes-ja").count()).toBe(0);
    await b("Wieder offen: 2 Zusagen fehlen noch."); await page.getByText("Wieder offen: 2 Zusagen fehlen noch.").waitFor(); expect(await page.locator(".loes-ja").count()).toBe(1);
  });
});
