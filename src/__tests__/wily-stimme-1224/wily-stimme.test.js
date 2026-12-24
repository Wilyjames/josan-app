// 24.12.2026 — Wily hat die Stimme eines Mannes (josan:wily_stimme_1224) : welche Stimme des Geräts gewählt wird.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { stimmeArt, stimmenFuer, stimmeFuer, vorlesen, vorlesenVorbereiten, netzFrei, wilyStimmeLaden, WILY_STIMME_SCHALTER } from "../../modules/assistent/stimme.js";

const v = (name, lang = "de-DE", localService = true) => ({ name, lang, localService });
const welt = (liste) => { const gesagt = []; return { gesagt, speechSynthesis: { getVoices: () => liste, cancel: () => {}, speak: (u) => gesagt.push(u) }, SpeechSynthesisUtterance: function (t) { this.text = t; } }; };
const an = () => schalterLeserSetzen(() => ({ [WILY_STIMME_SCHALTER]: "an" }));

describe("das Geschlecht steht nur im Namen", () => {
  it.each([["Markus", "mann"], ["Yannick (Erweitert)", "mann"], ["Microsoft Stefan - German (Germany)", "mann"], ["Microsoft Conrad Online (Natural) - German (Germany)", "mann"],
    ["Anna", "frau"], ["Petra (Premium)", "frau"], ["Microsoft Hedda - German (Germany)", "frau"], ["Microsoft Katja - German (Germany)", "frau"], ["Google Deutsch", "frau"],
    ["German Female", "frau"], ["German Male", "mann"], ["Deutsch Deutschland", "unbekannt"], ["de-de-x-deb-local", "unbekannt"], ["Hanna-Marie", "unbekannt"], ["", "unbekannt"]])("%s → %s", (name, art) => {
    expect(stimmeArt(v(name))).toBe(art);
  });
});

describe("die Wahl", () => {
  beforeEach(() => schalterLeserSetzen(null));

  it("Schalter AUS : die erste Stimme der Sprache, wie vorher", () => {
    const w = welt([v("Samantha", "en-US"), v("Anna"), v("Markus")]);
    expect(stimmeFuer("de", w).name).toBe("Anna");
  });
  it("AN : der Mann vor der Frau, auch wenn sie zuerst in der Liste steht", () => {
    an(); const w = welt([v("Samantha", "en-US"), v("Anna"), v("Petra"), v("Markus"), v("Yannick")]);
    expect(stimmeFuer("de", w).name).toBe("Markus"); expect(stimmenFuer("de", w).map((x) => x.art)).toEqual(["mann", "mann", "frau", "frau"]);
  });
  it("AN : eine Stimme auf dem Gerät geht vor einer, die den Text hinausschickt — auch wenn nur die ferne ein Mann ist", () => {
    an(); const w = welt([v("Microsoft Conrad Online (Natural) - German (Germany)", "de-DE", false), v("Google Deutsch", "de-DE", false), v("Microsoft Hedda - German (Germany)"), v("Microsoft Stefan - German (Germany)")]);
    expect(stimmeFuer("de", w).name).toBe("Microsoft Stefan - German (Germany)");
    const nurFern = welt([v("Microsoft Conrad Online (Natural) - German (Germany)", "de-DE", false), v("Microsoft Katja - German (Germany)")]);
    expect(stimmeFuer("de", nurFern).name).toBe("Microsoft Katja - German (Germany)");
  });
  it("AN : unbekannt vor Frau ; Deutschland vor Österreich bei gleicher Art ; keine deutsche Stimme = null", () => {
    an();
    expect(stimmeFuer("de", welt([v("Anna"), v("Deutsch Deutschland")])).name).toBe("Deutsch Deutschland");
    expect(stimmeFuer("de", welt([v("Microsoft Jonas", "de-AT"), v("Microsoft Stefan", "de_DE")])).name).toBe("Microsoft Stefan");
    expect(stimmeFuer("de", welt([v("Samantha", "en-US")]))).toBe(null); expect(stimmenFuer("de", null)).toEqual([]);
  });
  it("vorlesen sagt, welche Stimme spricht : nie eine Frau im Stillen", () => {
    an(); const w = welt([v("Anna")]); const gewaehlt = vi.fn();
    expect(vorlesen("Hallo", { sprache: "de", w, onStimme: gewaehlt })).toBe(true);
    expect(gewaehlt).toHaveBeenCalledWith({ art: "frau", name: "Anna", fern: false }); expect(w.gesagt[0].voice.name).toBe("Anna");
    const m = welt([v("Anna"), v("Markus")]); const g2 = vi.fn(); vorlesen("Hallo", { sprache: "de", w: m, onStimme: g2 });
    expect(g2).toHaveBeenCalledWith({ art: "mann", name: "Markus", fern: false }); expect(m.gesagt[0].voice.name).toBe("Markus");
  });
  it("Schalter AUS : onStimme wird nie gerufen", () => {
    const w = welt([v("Anna")]); const g = vi.fn(); vorlesen("Hallo", { sprache: "de", w, onStimme: g }); expect(g).not.toHaveBeenCalled();
  });
});

// ─── Die eigene Stimme von Wily (stimmeWily.js, lib/stimme/laute.js) ─────────────────────────────────────────────
import fs from "node:fs";
import path from "node:path";
import { saetzeVon, stueckeVon, satzLaute, lautNummern, fuerDieStimme } from "../../lib/stimme/laute.js";
import { wilyBauen } from "../../modules/assistent/stimmeWily.js";
import { LISTE as SPRECHER_LISTE, LAUTE } from "../../lib/stimme/sprecher-liste.js";

const ORDNER = path.join(process.cwd(), "public", "stimme");
const KARTE = { laute: LAUTE };

describe("vom Text zu den Nummern der Laute", () => {
  it("dieselben Nummern wie Piper, für elf Sätze (Soll aus Piper selbst)", () => {
    const soll = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/wily-stimme-1224/piper-soll.json"), "utf8")); let n = 0;
    for (const x of soll) for (const s of x.saetze) { expect(lautNummern(s.ph, KARTE.laute), s.ph).toEqual(s.ids); n++; }
    expect(n).toBe(11);
  });
  it("Uhrzeiten, Daten, Kommazahlen : gesprochen, wie man sie sagt, und nicht mitten in der Zahl getrennt", () => {
    const zeig = (t) => saetzeVon(t).map((s) => s.map((k) => k.text + k.ende).join(" "));
    expect(zeig("Deine Schicht beginnt um 6:30 Uhr in Testdorf. Soll ich nachfragen?")).toEqual(["Deine Schicht beginnt um 6 Uhr 30 in Testdorf.", "Soll ich nachfragen?"]);
    expect(zeig("Von 14:00 bis 22:00 Uhr, KW 52.")).toEqual(["Von 14 Uhr bis 22 Uhr, Kalenderwoche 52."]);
    expect(zeig("Enno hat 38,5 Stunden; Alba 40.")).toEqual(["Enno hat 38,5 Stunden, Alba 40."]);
    expect(zeig("Seit dem 22.12.2026 nicht zurück – 12 von 14 haben bestätigt!")).toEqual(["Seit dem 22. 12. 2026 nicht zurück, 12 von 14 haben bestätigt!"]);
    expect(zeig("Am 4. Januar. Dann nichts")).toEqual(["Am 4. Januar.", "Dann nichts."]); expect(zeig("Bis 14. Dann Pause.")).toEqual(["Bis 14.", "Dann Pause."]);
    expect(zeig("")).toEqual([]); expect(zeig(" … ")).toEqual([]); expect(fuerDieStimme(null)).toBe("");
  });
  it("geschrieben « Wily », gesagt « Willi » ; die Kürzel der Bahn werden ausgesprochen", () => {
    expect(fuerDieStimme("Ich bin Wily. Wilys Antwort: Musterstadt Gbf, Testdorf Hbf.")).toBe("Ich bin Willi. Willis Antwort: Musterstadt Güterbahnhof, Testdorf Hauptbahnhof.");
  });
  it("ein langer Satz wird an den Kommas geschnitten : das erste Stück ist kurz, die Pause kommt erst am Satzende", () => {
    const st = stueckeVon("Morgen arbeiten drei Personen in Musterstadt Güterbahnhof, von sieben bis fünfzehn Uhr, Enno Sandmark, Alba Testmann und Bruno Probst. Soll ich nachfragen?");
    expect(st.map((x) => [x.teile.map((k) => k.text + k.ende).join(" "), x.satzEnde])).toEqual([["Morgen arbeiten drei Personen in Musterstadt", false],
      ["Güterbahnhof, von sieben bis fünfzehn Uhr, Enno Sandmark,", false], ["Alba Testmann und Bruno Probst.", true], ["Soll ich nachfragen?", true]]);   // das allererste Stück : kurz, an einem Wort geschnitten
    expect(stueckeVon("Hallo, ich bin Wily.").length).toBe(1);
  });
  it("die Satzzeichen bleiben bei den Lauten : die Stimme betont damit", () => {
    const [satz] = saetzeVon("Hallo, ich bin Wily."); expect(satzLaute(satz, ["hˈaloː", "ɪç bɪn vˈiːliː"])).toBe("hˈaloː, ɪç bɪn vˈiːliː.");
  });
});

describe("was die App ausliefert", () => {
  it("die Stimme selbst kommt aus dem Lager von SRV2 (lib/stimme/sprecher.js) : ein Ordner, eine Liste, nichts doppelt", () => {
    expect(fs.readdirSync(ORDNER).sort()).toEqual(["LIZENZEN.txt", "espeak-ng-1.0.2", SPRECHER_LISTE.version, "vosk-de-015-1"].sort());
    expect(fs.readFileSync(path.join(process.cwd(), "src/modules/assistent/stimmeWily.js"), "utf8")).toMatch(/from "\.\.\/\.\.\/lib\/stimme\/sprecher\.js"/);
  });
  it("espeak-ng liegt als eigenes Programm daneben, mit dem Text der GPL und den Adressen seines Quelltexts ; keine Datei über 25 MiB", () => {
    const e = path.join(ORDNER, "espeak-ng-1.0.2");
    expect(fs.readFileSync(path.join(e, "LIZENZ-GPL-3.0.txt"), "utf8")).toMatch(/GNU GENERAL PUBLIC LICENSE\s+Version 3/);
    expect(fs.readFileSync(path.join(e, "QUELLE.txt"), "utf8")).toMatch(/github\.com\/espeak-ng\/espeak-ng/);
    expect(fs.readFileSync(path.join(e, "espeak-worker.js"), "utf8")).toMatch(/SPDX-License-Identifier: GPL-3\.0-or-later/);
    for (const o of ["espeak-ng-1.0.2", SPRECHER_LISTE.version]) for (const f of fs.readdirSync(path.join(ORDNER, o))) expect(fs.statSync(path.join(ORDNER, o, f)).size, f).toBeLessThanOrEqual(25 * 1024 * 1024);
    expect(fs.readFileSync(path.join(ORDNER, "LIZENZEN.txt"), "utf8")).toMatch(/espeak-ng[\s\S]*GPL/);
  });
  it("in der App steht espeak-ng nirgends im Bündel : nur der Pfad seines Workers", () => {
    for (const f of ["src/modules/assistent/stimmeWily.js", "src/modules/assistent/stimme.js", "src/lib/stimme/laute.js"]) expect(fs.readFileSync(path.join(process.cwd(), f), "utf8")).not.toMatch(/from\s+["'][^"']*espeak/);
  });
});

// Ein Fenster, in dem der Laut-Worker und der Sprecher nachgestellt sind : der eine gibt Laute, der andere Ton.
function wilyWelt({ da = true, gb = null } = {}) {
  const gesendet = [], quellen = [], hoerenZu = vi.fn();
  const arbeiter = (pfad) => { const a = { pfad, onmessage: null, terminate: vi.fn(), postMessage(m) { gesendet.push(["laute", "laute", m.texte]);
    setTimeout(() => a.onmessage && a.onmessage({ data: { id: m.id, laute: m.texte.map(() => "hˈaloː") } }), 0); } }; return a; };
  const AC = function () { this.currentTime = 0; this.state = "running"; this.destination = {}; this.close = vi.fn();
    this.createBuffer = (k, n, takt) => ({ duration: n / takt, getChannelData: () => new Float32Array(n) });
    this.createBufferSource = () => { const q = { connect: vi.fn(), start: vi.fn(), stop: vi.fn(), onended: null }; quellen.push(q); return q; }; };
  const w = { Worker: function () {}, WebAssembly: {}, AudioContext: AC, caches: {}, Blob, performance, navigator: gb ? { deviceMemory: gb } : {}, setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (x) => clearTimeout(x) };
  const lager = { rufe: [], signale: [], stand: async () => { lager.rufe.push("stand"); return { kann: true, da, mb: 34, fehltMb: da ? 0 : 34 }; }, laden: async () => { lager.rufe.push("laden"); return true; },
    bereit: async () => { gesendet.push(["ton", "laden"]); return true; }, beenden: vi.fn(),
    sprich: async ({ ids, signal }) => { gesendet.push(["ton", "sprich", ids]); lager.signale.push(signal); await new Promise((ok) => setTimeout(ok, 0)); return { ton: new Float32Array(2205), takt: 22050 }; } };
  return { w, lager, gesendet, quellen, hoerenZu, s: wilyBauen(w, { sprecher: lager, arbeiter, hoerenZu }) };
}

describe("Wily spricht mit seiner eigenen Stimme", () => {
  it("erst fragen, ob die Stimme da ist ; dann Satz für Satz : Laute, Ton, abspielen ; das Ende wird gemeldet", async () => {
    const x = wilyWelt(); expect(x.s.da()).toBe(null); await vi.waitFor(() => expect(x.s.da()).toBe(true));
    const start = vi.fn(), ende = vi.fn();
    expect(x.s.sprich("Hallo, ich bin Wily. Soll ich nachfragen?", { onStart: start, onEnde: ende })).toBe(true);
    await vi.waitFor(() => expect(x.quellen.length).toBe(2));
    expect(x.gesendet.map((g) => g[0] + ":" + g[1]).sort()).toEqual(["laute:laute", "laute:laute", "ton:sprich", "ton:sprich"]);
    expect(x.gesendet[0][2]).toEqual(["Hallo", "ich bin Willi"]); expect(x.gesendet.filter((g) => g[1] === "sprich")[0][2].slice(0, 2)).toEqual([1, 0]);   // geschrieben « Wily », gesagt « Willi » ; die Nummern beginnen mit ^ _ expect(start).toHaveBeenCalledTimes(1); expect(x.quellen[0].start).toHaveBeenCalled();
    expect(ende).not.toHaveBeenCalled(); x.quellen[1].onended(); expect(ende).toHaveBeenCalledTimes(1); expect(x.s.spricht()).toBe(false);
  });
  it("wenig Speicher (unter 6 GB) : das Hören geht zu, bevor Wily spricht ; sonst bleibt es offen", async () => {
    const x = wilyWelt({ gb: 4 }); x.s.da(); await vi.waitFor(() => expect(x.s.da()).toBe(true)); x.s.sprich("Hallo."); expect(x.hoerenZu).toHaveBeenCalledTimes(1);
    const y = wilyWelt({ gb: 8 }); y.s.da(); await vi.waitFor(() => expect(y.s.da()).toBe(true)); y.s.sprich("Hallo."); expect(y.hoerenZu).not.toHaveBeenCalled(); x.s.stoppen(); y.s.stoppen();
  });
  it("stoppen : kein Ton mehr, kein « Ende » ; ein neuer Text ersetzt den alten", async () => {
    const x = wilyWelt(); x.s.da(); await vi.waitFor(() => expect(x.s.da()).toBe(true)); const ende = vi.fn();
    x.s.sprich("Eins. Zwei. Drei.", { onEnde: ende }); await vi.waitFor(() => expect(x.quellen.length).toBeGreaterThan(0));
    x.s.stoppen(); expect(x.quellen[0].stop).toHaveBeenCalled(); expect(x.lager.signale[0].aborted).toBe(true); expect(x.lager.beenden).not.toHaveBeenCalled(); expect(x.s.spricht()).toBe(false); await new Promise((ok) => setTimeout(ok, 20)); expect(ende).not.toHaveBeenCalled();
  });
  it("die Stimme ist noch nicht da : sprich gibt false ; holen lädt sie einmal", async () => {
    const x = wilyWelt({ da: false }); x.s.da(); await vi.waitFor(() => expect(x.s.da()).toBe(false));
    expect(x.s.sprich("Hallo.")).toBe(false); expect(await x.s.holen()).toBe(true); await x.s.holen(); expect(x.lager.rufe.filter((r) => r === "laden").length).toBe(1); expect(x.s.da()).toBe(true);
  });
  it("vorlesen : die eigene Stimme spricht, wenn sie da ist — auch ohne Vorlese-Stimme des Geräts ; sonst das Gerät, und die Stimme wird geholt", async () => {
    an(); const x = wilyWelt(); x.s.da(); await vi.waitFor(() => expect(x.s.da()).toBe(true)); const gewaehlt = vi.fn();
    expect(vorlesen("Hallo, ich bin Wily.", { sprache: "de", w: x.w, eigene: () => x.s, onStimme: gewaehlt })).toBe(true);
    expect(gewaehlt).toHaveBeenCalledWith({ art: "mann", name: "Thorsten", fern: false, eigen: true });
    const y = wilyWelt({ da: false }); y.s.da(); await vi.waitFor(() => expect(y.s.da()).toBe(false)); const w2 = { ...welt([v("Anna")]), navigator: { userAgent: "Mozilla/5.0 (Windows NT 10.0)" } };   // am Rechner : gilt als WLAN
    expect(vorlesen("Hallo.", { sprache: "de", w: w2, eigene: () => y.s })).toBe(true); expect(w2.gesagt.length).toBe(1);
    await vi.waitFor(() => expect(y.lager.rufe).toContain("laden"));
    schalterLeserSetzen(null); const z = wilyWelt(); const w3 = welt([v("Anna")]); vorlesen("Hallo.", { sprache: "de", w: w3, eigene: () => z.s }); expect(z.lager.rufe).toEqual([]); expect(w3.gesagt.length).toBe(1);
  });
  it("das Netz : WLAN und Kabel laden von selbst ; Mobilfunk, « Daten sparen » und ein Telefon, das sein Netz nicht sagt, nie", () => {
    const tel = "Mozilla/5.0 (Linux; Android 14)", pc = "Mozilla/5.0 (Windows NT 10.0)", n = (userAgent, connection) => ({ navigator: { userAgent, connection } });
    expect(netzFrei(n(tel, { type: "wifi" }))).toBe(true); expect(netzFrei(n(tel, { type: "ethernet" }))).toBe(true); expect(netzFrei(n(tel, { type: "cellular" }))).toBe(false);
    expect(netzFrei(n(tel, { type: "wifi", saveData: true }))).toBe(false); expect(netzFrei(n(tel, { effectiveType: "4g" }))).toBe(false); expect(netzFrei(n("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)"))).toBe(false);
    expect(netzFrei(n(pc))).toBe(true); expect(netzFrei(n(pc, { effectiveType: "4g" }))).toBe(true); expect(netzFrei(n(pc, { saveData: true }))).toBe(false);
  });
  it("nicht im WLAN : nichts wird still geladen ; der Schirm bekommt das Angebot mit der Größe, und lädt erst auf den Griff", async () => {
    an(); const y = wilyWelt({ da: false }); y.s.da(); await vi.waitFor(() => expect(y.s.da()).toBe(false));
    const w = { ...welt([v("Markus")]), navigator: { userAgent: "Mozilla/5.0 (Linux; Android 14)", connection: { type: "cellular" } } }, laden = vi.fn();
    expect(vorlesen("Hallo.", { sprache: "de", w, eigene: () => y.s, onLaden: laden })).toBe(true); expect(w.gesagt.length).toBe(1);   // die Stimme des Geräts liest
    expect(laden).toHaveBeenCalledWith(34); expect(vorlesenVorbereiten("de", w, () => y.s)).toBe(false); await new Promise((ok) => setTimeout(ok, 20)); expect(y.lager.rufe).not.toContain("laden");
    const f = vi.fn(); expect(await wilyStimmeLaden({ w, eigene: () => y.s, onFortschritt: f })).toBe(true); expect(y.lager.rufe.filter((r) => r === "laden").length).toBe(1); expect(y.s.da()).toBe(true);
    const pc = { ...welt([v("Markus")]), navigator: { userAgent: "Mozilla/5.0 (Windows NT 10.0)" } }, z = wilyWelt({ da: false }); z.s.da(); await vi.waitFor(() => expect(z.s.da()).toBe(false));
    expect(vorlesenVorbereiten("de", pc, () => z.s)).toBe(false); await vi.waitFor(() => expect(z.lager.rufe).toContain("laden"));   // am Rechner : von selbst, sobald eine Frage abgeht
  });
  it("vorbereiten : geht eine Frage ab, wird die Stimme wach — nur wenn sie schon auf dem Gerät liegt, nie geladen, nie ohne Schlüssel", async () => {
    an(); const x = wilyWelt(); expect(vorlesenVorbereiten("de", x.w, () => x.s)).toBe(false);   // erster Ruf : der Stand ist noch gefragt, 600 ms später noch einmal
    await vi.waitFor(() => expect(x.gesendet.some((g) => g[0] === "ton" && g[1] === "laden")).toBe(true), { timeout: 3000 }); expect(x.quellen.length).toBe(0); expect(x.lager.rufe).not.toContain("laden");
    expect(vorlesenVorbereiten("de", x.w, () => x.s)).toBe(true); expect(vorlesenVorbereiten("fr", x.w, () => x.s)).toBe(false);
    const y = wilyWelt({ da: false }); y.s.da(); await vi.waitFor(() => expect(y.s.da()).toBe(false)); expect(vorlesenVorbereiten("de", y.w, () => y.s)).toBe(false); expect(y.lager.rufe).toEqual(["stand"]); expect(y.gesendet).toEqual([]);
    schalterLeserSetzen(null); const z = wilyWelt(); expect(vorlesenVorbereiten("de", z.w, () => z.s)).toBe(false); expect(z.lager.rufe).toEqual([]);
  });
});
