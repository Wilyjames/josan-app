// 24.12.2026 — FONCTIONS-2 : der Mitarbeiter spricht Französisch, Englisch, Türkisch oder Polnisch (josan:stimme_sprachen_1224).
import fs from "node:fs";
import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { zahlenSchreiben } from "../../lib/stimme/zahlenSprachen.js";
import { ohrFuer, saetzeDer } from "../../lib/stimme/hausSprachen.js";
import { rumaenischListe } from "../../lib/stimme/rumaenisch.js";
import { sprachListe, zusammen } from "../../lib/stimme/hausSprache.js";
import { SPRACH_LISTEN } from "../../lib/stimme/geraet-sprachen.js";
import { geraetFuer } from "../../lib/stimme/geraet.js";
import { maStimme } from "../../lib/assistent/maStimme1224.js";
import { STIMME_KEY } from "../../modules/assistent/stimme.js";
import { GERAET_SCHALTER, MEHR_SPRACHEN, SPRACHEN_SCHALTER, aufGeraet, diktierenGeraet, textDerSprache } from "../../modules/assistent/stimmeGeraet.js";

const satz = (t, conf = 1) => { let s = 0; return t.split(" ").map((word) => ({ word, conf, start: (s += 0.3) - 0.3, end: s })); };

describe("Zahlen, Uhrzeiten, Tage", () => {
  const gut = {
    fr: [["j'ai travaillé de sept heures à quinze heures trente", "j'ai travaillé de 7h à 15:30"], ["une avance de deux cent cinquante euros", "une avance de 250 euros"], ["quatre-vingt dix-sept euros", "97 euros"], ["des congés du premier au vingt et un février", "des congés du 1.2. au 21.2."], ["j'ai un problème", "j'ai un problème"]],
    en: [["i worked from half past seven to four", "i worked from 7:30 to 4"], ["from seven to three thirty", "from 7 to 3:30"], ["an advance of two hundred and fifty euros", "an advance of 250 euros"], ["from january fourth to the eighth of january", "from 4.1. to the 8.1."], ["no one told me", "no one told me"]],
    tr: [["bugün yediden on beşe kadar çalıştım", "bugün 7'den 15'e kadar çalıştım"], ["yedi buçuktan üçe kadar", "7:30'tan 3'e kadar"], ["iki yüz elli euro avans", "250 euro avans"], ["bir sorun var", "bir sorun var"]],
    pl: [["od siódmej do piętnastej trzydzieści", "od 7 do 15:30"], ["od wpół do ósmej do szesnastej", "od 7:30 do 16"], ["dwieście pięćdziesiąt euro", "250 euro"], ["od dwudziestego pierwszego do trzydziestego marca", "od 21.3. do 30.3."], ["mam jeden problem", "mam jeden problem"]],
    ro: [["un avans de două sute de euro", "un avans de 200 euro"], ["am lucrat de la șapte la cincisprezece", "am lucrat de la 7 la 15"], ["concediu de la douăzeci și unu la treizeci martie", "concediu de la 21.3. la 30.3."], ["am o problemă", "am o problemă"]],
  };
  for (const [l, paare] of Object.entries(gut)) it(l, () => { for (const [a, b] of paare) expect(zahlenSchreiben(a, l)).toBe(b); });
  it("Deutsch bleibt, wie es ist", () => expect(zahlenSchreiben("von sieben bis drei", "de")).toBe("von sieben bis drei"));
  it("Französisch : « EPI » und « off », die das Modell nicht kennt", () => { expect(textDerSprache("mais épices sont arrivés", "fr")).toBe("Mes EPI sont arrivés"); expect(textDerSprache("quand est-ce que je suis of", "fr")).toBe("Quand est-ce que je suis off"); expect(textDerSprache("les épices", "fr")).toBe("Les épices"); });
  it("was Wily nur in Wörtern versteht, bleibt in Wörtern", () => { expect(textDerSprache("i'll be ten minutes late", "en")).toMatch(/^I'll be (ten|10) minutes late$/); expect(textDerSprache("i\u0307zin almak istiyorum", "tr")).toBe("İzin almak istiyorum"); });
});

describe("die Sätze des zweiten Hörens", () => {
  it("jede Sprache hat ihre Sätze, und Wily versteht die meisten davon", () => { for (const l of MEHR_SPRACHEN) { const s = [...new Set(saetzeDer(l))]; expect(s.length).toBeGreaterThan(200); expect(s.filter((x) => maStimme(textDerSprache(x, l))).length / s.length).toBeGreaterThan(0.6); } expect(saetzeDer("it")).toEqual([]); });
  it("ein Wort, das das Modell nicht kennt, wird in Stücken gehört und richtig geschrieben", () => {
    const l = sprachListe("en", (w) => w !== "payslip"); expect(ohrFuer("en", "payslip").length).toBeGreaterThan(0); expect(l.saetze.join("|")).toContain("where's my pay slip"); expect(l.saetze.join("|")).not.toContain("payslip"); expect(l.zurueck("where's my pay slip")).toBe("where's my payslip");
    expect(sprachListe("it", () => true)).toBe(null);
  });
  it("ein sicher gehörtes Wort wird nicht ersetzt", () => { const l = sprachListe("fr", () => true); expect(zusammen(satz("je ne travaille pas demain"), satz("je travaille demain"), l).worte.join(" ")).toContain("pas"); });
});

describe("Rumänisch mit dem italienischen Ohr", () => {
  //  Ein kleines italienisches Wörterbuch : jede Folge aus höchstens drei Buchstaben, dazu ein paar Wörter.
  const kennt = (x) => /^[a-zàèéìòù]{1,3}$/.test(x) || ["cine", "cat", "maine", "reza", "program", "sunt", "dorm", "bani"].includes(x), l = rumaenischListe(kennt);
  it("jeder Satz findet den Weg hin und zurück", () => { const n = l.saetze.length / 4, s = [...new Set(saetzeDer("ro"))]; expect(n).toBeGreaterThan(200); expect(l.saetze.every((x) => x.split(" ").every(kennt))).toBe(true); const erste = l.saetze.filter((_x, i) => i % 40 === 0), gut = erste.filter((x) => s.includes(l.zurueck(x))).length; expect(gut / erste.length).toBeGreaterThan(0.9); });
  it("[unk] zählt nicht, nichts bleibt nichts", () => { const x = l.saetze[400], s = l.zurueck(x); expect(saetzeDer("ro")).toContain(s); expect(l.zurueck(`[unk] ${x} [unk]`)).toBe(s); expect(l.zurueck("")).toBe(""); });
});

describe("die Modelle auf unserer Seite", () => {
  it("jeder Teil ist da, ganz, und klein genug für den Server", () => {
    for (const l of MEHR_SPRACHEN) { const L = SPRACH_LISTEN[l], ende = L.dateien.at(-1); expect(L.teile.reduce((n, t) => n + t.bytes, 0)).toBe(ende.ab + ende.gz);
      for (const t of L.teile) { const b = fs.readFileSync(`public${L.basis}${t.datei}`); expect(b.length).toBe(t.bytes); expect(b.length).toBeLessThan(25 * 1024 * 1024); expect(createHash("sha256").update(b).digest("hex")).toBe(t.sha); }
      expect(fs.existsSync(`public${L.basis}${L.motor.datei}`)).toBe(true); expect(fs.existsSync(`public${L.basis}LIZENZ.txt`)).toBe(true); }
  });
  it("ein Motor je Sprache, keiner für eine unbekannte", () => { expect(geraetFuer("tr")).toBe(geraetFuer("tr")); expect(geraetFuer("tr")).not.toBe(geraetFuer("pl")); expect(geraetFuer("it")).toBe(null); });
});

describe("in der Diktierung", () => {
  const speicher = { getItem: (k) => (k === STIMME_KEY ? "ja" : null), setItem() {}, removeItem() {} }; let knoten;
  const w = { Worker() {}, WebAssembly: {}, DecompressionStream() {}, caches: {}, AbortController, setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (x) => clearTimeout(x), navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [] }) } },
    AudioContext: function () { this.sampleRate = 16000; this.state = "running"; this.close = () => {}; this.createMediaStreamSource = () => ({ connect() {}, disconnect() {} }); this.createScriptProcessor = () => (knoten = { connect() {}, disconnect() {} }); } };
  const warte = (ms) => new Promise((ok) => setTimeout(ok, ms)), an = (...k) => schalterLeserSetzen(() => Object.fromEntries(k.map((x) => [x, "an"])));
  const sag = async (erst, zweit, conf) => { const g = { zwei: 0, stand: async () => ({ kann: true, da: true }), vokabeln: async () => ({ has: () => true }), hoerer: (o) => { if (!o.saetze) g.o = o; return { ton() {}, zu() {}, fertig: async () => { if (o.saetze) { g.zwei++; o.onText("x", { woerter: satz(zweit) }); } return ""; } }; } }, aus = [];
    diktierenGeraet({ sprache: "fr", speicher, w, geraet: g, zweit: { stand: async () => null }, onText: (t, e) => { if (e) aus.push(t); }, onEnde() {} }); await warte(30);
    for (let i = 0; i < 3; i++) knoten.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(4096) } }); g.o.onText(erst, { sicher: 0.9, woerter: satz(erst).map((x, i) => ({ ...x, conf: conf ? conf[i] : 1 })) }); await warte(40); return { aus, zwei: g.zwei }; };
  beforeEach(() => schalterLeserSetzen(null));
  it("AUS : nur Deutsch auf dem Gerät", () => {
    an(GERAET_SCHALTER); expect(aufGeraet("fr", w)).toBe(false); expect(aufGeraet("de", w)).toBe(true); const enden = []; diktierenGeraet({ sprache: "fr", speicher, w, geraet: {}, onEnde: (x) => enden.push(x) }); expect(enden).toEqual(["nicht_verfuegbar"]);
    an(GERAET_SCHALTER, SPRACHEN_SCHALTER); expect(aufGeraet("fr", w)).toBe(true); expect(aufGeraet("it", w)).toBe(false);
  });
  it("Rumänisch : gleich das erste Hören bekommt die Sätze, ein zweites gibt es nicht ; ohne Liste wird der Grund genannt", async () => {
    an(GERAET_SCHALTER, SPRACHEN_SCHALTER); const g = { zahl: 0, stand: async () => ({ kann: true, da: true }), vokabeln: async () => ({ has: (x) => x.length < 4 }), hoerer: (o) => { g.zahl++; g.o = o; return { ton() {}, zu() {}, fertig: async () => "" }; } }, aus = [];
    const enden = []; diktierenGeraet({ sprache: "ro", speicher, w, geraet: { ...g, vokabeln: async () => null }, zweit: { stand: async () => null }, onEnde: (x) => enden.push(x) }); await warte(60); expect(enden).toEqual(["fehler:geraet"]);
    diktierenGeraet({ sprache: "ro", speicher, w, geraet: g, zweit: { stand: async () => null }, onText: (t, e) => { if (e) aus.push(t); }, onEnde() {} }); await warte(400); expect(g.o.saetze.length).toBeGreaterThan(400);
    for (let i = 0; i < 3; i++) knoten.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(4096) } }); g.o.onText(g.o.saetze.at(-4), { sicher: 0.9, woerter: satz("x") }); await warte(30); expect(aus).toEqual(["Bine"]); expect(g.zahl).toBe(1);
  });
  it("AN : was Wily versteht, bleibt ; was er nicht versteht, wird nachgehört ; sonst gilt das Erste", async () => {
    an(GERAET_SCHALTER, SPRACHEN_SCHALTER);
    expect(await sag("je travaille demain", "je travaille lundi")).toEqual({ aus: ["Je travaille demain"], zwei: 0 });
    expect((await sag("mais congés sont validés", "mes congés sont validés", [0.4, 1, 1, 1])).aus).toEqual(["Mes congés sont validés"]);
    expect((await sag("la grue est tombée hier", "la vue est tombée hier", [1, 0.5, 1, 1, 1])).aus).toEqual(["La grue est tombée hier"]);
  });
});
