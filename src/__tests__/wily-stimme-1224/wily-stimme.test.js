// 24.12.2026 — Wily hat die Stimme eines Mannes (josan:wily_stimme_1224) : welche Stimme des Geräts gewählt wird.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { stimmeArt, stimmenFuer, stimmeFuer, vorlesen, WILY_STIMME_SCHALTER } from "../../modules/assistent/stimme.js";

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
