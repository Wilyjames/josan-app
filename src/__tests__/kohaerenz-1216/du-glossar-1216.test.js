// ============================================================
//  C4 (17.12.2026) · FIX-COHÉRENCE — hotfix:du_std_1216 (audit 3.2, 3.3) et hotfix:glossar_1216 (audit 3.4).
//  DONNÉES INVENTÉES.
//   ① AUS (absente, « aus », « AN », vide) : chaque fonction rend son entrée telle quelle ; stdTief rend LA MÊME référence ;
//      les objets à accesseurs (PROFIL_TEXT, LEITUNG_TEXT, SCHIRM_WORT) rendent le texte d'hier ;
//   ② AN : plus aucun « Sie / Ihr » dans les phrases de la table ; « Std. », « Werktage », « Tage » ; les mots du glossaire ;
//   ③ chaque phrase de la table figure bien, à l'identique, à son site (sinon l'enveloppe ne trouverait rien).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import {
  DU_STD_SCHALTER, GLOSSAR_SCHALTER, DU_SAETZE, GLOSSAR_SAETZE, GLOSSAR,
  duSatz, stdSatz, stdTief, einheitWort, glossarWort, duStdAn, glossarAn,
} from "../../lib/kohaerenz1216.js";
import { PROFIL_TEXT } from "../../modules/tagesbericht/netzLeitstand.js";
import { LEITUNG_TEXT } from "../../modules/tagesbericht/netzLeitung.js";
import { SCHIRM_WORT } from "../../modules/ketten/wortlaut.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const karte = (k) => { _readFromFuerBank(k); schalterLeserSetzen(() => k); };
afterEach(() => karte({}));
const AUS_WERTE = [undefined, "aus", "AN", ""];
const mit = (wert) => { const k = {}; if (wert !== undefined) { k[DU_STD_SCHALTER] = wert; k[GLOSSAR_SCHALTER] = wert; } karte(k); };

describe("① AUS : tel quel", () => {
  for (const w of AUS_WERTE) {
    it(`AUS (${JSON.stringify(w)})`, () => {
      mit(w);
      expect(duStdAn()).toBe(false); expect(glossarAn()).toBe(false);
      for (const t of Object.keys(DU_SAETZE)) expect(duSatz(t)).toBe(t);
      for (const t of Object.keys(GLOSSAR_SAETZE)) expect(glossarWort(t)).toBe(t);
      for (const e of ["h", "WT", "T"]) expect(einheitWort(e)).toBe(e);
      expect(stdSatz("8\u00a0h geplant")).toBe("8\u00a0h geplant");
      const o = { a: "3,5\u00a0h", b: ["1\u00a0h"], f: () => 1 };
      expect(stdTief(o)).toBe(o);
      expect(PROFIL_TEXT.abteilung).toBe("Sie sehen die Schritte der Funktionen Ihrer Abteilung.");
      expect(LEITUNG_TEXT.hinweis).toMatch(/mit Ihrem Namen/);
      expect(SCHIRM_WORT.vorschau).toBe("Die Kette, bevor Sie Ja sagen");
      expect(duSatz(null)).toBe(null); expect(glossarWort(42)).toBe(42);
    });
  }
});

describe("② AN : du, Std., glossaire", () => {
  it("plus aucun « Sie / Ihr » ; « Std. »", () => {
    mit("an");
    for (const [alt, neu] of Object.entries(DU_SAETZE)) {
      expect(duSatz(alt)).toBe(neu);
      expect(neu).not.toMatch(/\b(Sie|Ihr|Ihre|Ihrem|Ihrer|Ihren)\b/);
    }
    expect(PROFIL_TEXT.gf).toBe("Du siehst das ganze Netz.");
    expect(LEITUNG_TEXT.hinweis).toMatch(/mit deinem Namen/);
    expect(SCHIRM_WORT.vorschau).toBe("Die Kette, bevor du Ja sagst");
    expect(duSatz("ein anderer Satz")).toBe("ein anderer Satz");
  });
  it("Std. : après un chiffre ou une parenthèse, « h » seul ; jamais dans un mot", () => {
    mit("an");
    expect(stdSatz("8\u00a0h geplant, üblich 7,5\u00a0h")).toBe("8\u00a0Std. geplant, üblich 7,5\u00a0Std.");
    expect(stdSatz("(4 · 5\u00a0h).")).toBe("(4 · 5\u00a0Std.).");
    expect(stdSatz("seit über 24\u00a0h ohne Antwort")).toBe("seit über 24\u00a0Std. ohne Antwort");
    expect(stdSatz("3\u00a0habe hier, die Woche, Schicht 7 h12")).toBe("3\u00a0habe hier, die Woche, Schicht 7 h12");
    const f = () => 1; const o = { a: "3,5\u00a0h", b: ["1\u00a0h", 2], c: { d: "x" }, f };
    expect(stdTief(o)).toEqual({ a: "3,5\u00a0Std.", b: ["1\u00a0Std.", 2], c: { d: "x" }, f });
    expect(o.a).toBe("3,5\u00a0h");   // l'entrée n'est pas modifiée
    expect(["h", "WT", "T", "x"].map(einheitWort)).toEqual(["Std.", "Werktage", "Tage", "x"]);
  });
  it("glossaire : Wartezeit, Zwilling-Steuerung, Schritt, Ziel", () => {
    mit("an");
    for (const [alt, neu] of Object.entries(GLOSSAR_SAETZE)) expect(glossarWort(alt)).toBe(neu);
    const alle = Object.values(GLOSSAR_SAETZE).join(" ");
    expect(alle).not.toMatch(/Totzeit|Glied|\bSoll\b|Regler & Simulation|Steuerung des Netzes/);
    expect(GLOSSAR.steuerung).toBe("Zwilling-Steuerung");
  });
});

describe("③ chaque phrase est à son site, à l'identique", () => {
  const SITES = {
    "src/modules/tagesbericht/components/NetzSteuerung.jsx": ["Simuliert: vier Wochen nachgespielt. Prüfen Sie den Unterschied, dann „Übernehmen“.", "Zurücksetzen simuliert: vier Wochen nachgespielt. Prüfen Sie den Unterschied, dann „Zurücksetzen“.", "Steuerung des Netzes"],
    "src/modules/tagesbericht/components/NetzVerbindungen.jsx": ["Diese Verbindung darf dann Vorschläge machen. Nichts startet von allein: jeder Vorschlag wartet auf Ihr „Annehmen“.", "Hier entscheiden Sie, welche Verbindung des Netzes Vorschläge machen darf. Höchstens „Vorschlagen“: nichts startet von allein."],
    "src/modules/tagesbericht/components/NetzVorschlaege.jsx": ["Das Netz schlägt nur vor. Nichts startet von allein: ein Ablauf beginnt erst mit Ihrem „Annehmen“."],
    "src/modules/tagesbericht/components/NetzLeitstand.jsx": ["Kein Ablauf läuft in Ihrem Teil des Netzes."],
    "src/modules/tagesbericht/netzLeitstand.js": ["Sie sehen das ganze Netz.", "Sie sehen den Planungsteil: jeden Ablauf, in dem die Einsatzleitung einen Schritt hat.", "Sie sehen die Schritte der Funktionen Ihrer Abteilung."],
    "src/modules/tagesbericht/netzLeitung.js": ["Der Motor schlägt nur vor. Jede Entscheidung gilt für genau eine Aktion und wird mit Ihrem Namen als „ich“ vermerkt."],
    "src/modules/ketten/wortlaut.js": ["Die Kette, bevor Sie Ja sagen"],
    "src/modules/zwillingRegler/components/VerteilungRegler.jsx": ["Ihre Aufgaben bleiben beim Profil, bis jemand gewählt ist."],
    "src/modules/zwillingRegler/eineSeite/SollZiele.jsx": ["h blockiert je Woche", "Soll je Regelkreis", "Das Soll der Profilziele konnte nicht gelesen werden — es gilt der Startwert."],
    "src/modules/zwillingRegler/conceptReste/KetteReste.jsx": ["Totzeit je Regelkreis"],
    "src/modules/zwillingRegler/q6/Beobachter.jsx": ["nichts mehr in der Totzeit · Stunden mit Leistungsnachweis sind abgeleitet, nicht festgestellt", "nichts mehr in der Totzeit — hier ist nichts zu schätzen"],
    "src/modules/zwillingRegler/etape7/ReglerSeite.jsx": ["Regler & Simulation"],
    "src/modules/zwillingRegler/leitstand/ReglerF2b.jsx": ["Regler · Glieder", "Jedes Glied, jede Stellschraube"],
  };
  it("toutes les clés des deux tables ont leur site", () => {
    const vu = new Set();
    for (const [datei, saetze] of Object.entries(SITES)) {
      const src = fs.readFileSync(path.join(WURZEL, datei), "utf8");
      for (const s of saetze) { expect(src, `${datei} : ${s}`).toContain(`"${s}"`); vu.add(s); }
    }
    for (const s of [...Object.keys(DU_SAETZE), ...Object.keys(GLOSSAR_SAETZE)]) expect(vu.has(s), s).toBe(true);
  });
});
