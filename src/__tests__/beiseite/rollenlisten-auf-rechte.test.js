// ============================================================
//  K3-FIX-BEISEITE · 29.10.2026 — Koordinator #20 6492572997, Punkt 2 :
//  « überall, wo die UI eine feste Rollenliste prüft und der Server ein
//  Recht : auf rechtOderStandard umstellen, je Stelle ein Bankfall ».
//  Rechte-Regel ③ des Inhabers : « tout doit être flexible ».
//
//  Jede Stelle unten fragt jetzt das Recht, das der Server prüft. Der
//  Standard (Tabelle nicht geladen) ist GENAU die Liste von vorher, und
//  der Prod-Abzug `abzug/prod-role-permissions` @ 85caef48e trägt für jedes
//  dieser Rechte dieselben Rollen — heute ändert sich also nichts. Erst wenn
//  der Inhaber auf der Rechte-Seite gibt oder nimmt, folgt die App.
//  Je Stelle : (a) die feste Prüfung ist weg, (b) die Tabelle entscheidet.
//
//  NICHT umgestellt (FRAGE an den Koordinator, #36) — Bänke anderer Lose
//  halten dort einen ausdrücklichen Vorbehalt des Inhabers fest :
//   · App.jsx KraftstoffFuelView `kann` (Tankbeleg zuordnen/aufheben) —
//     sim5-tankanfragen-…-schirm-zeigt ⑤ « aucun droit d'écriture neuf — la
//     réserve de Wilfrid », be-2409 ⑮ ; Server : schreiben.tankbeleg_zuordnung
//     (setzen) UND schreiben.dateien (aufheben) ;
//   · App.jsx « ANZEIGE — STANDARD FÜR ALLE » — v10.der-hausstandard ③
//     « reste réservé au master » ; Server : anzeige.write.
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, it, expect, afterEach } from "vitest";
import * as RS from "../../lib/rechteSpeicher.js";
import { kannBearbeiten } from "../../modules/antraege/logic.js";

const lies = (p) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), "utf8");
afterEach(() => RS.setRechteZeilen([]));
/** Nur `recht` gesetzt, an die genannten Server-Rollen — der Rest der Tabelle ist leer. */
const nur = (recht, rollen) => RS.setRechteZeilen(rollen.map((rolle) => ({ rolle, permission: recht })));

describe("③ Verwaltung — Rückweg in die Akte (VerwaltungBereich.jsx) → sonder.verwaltung_rueckweg", () => {
  const VB = lies("../../modules/verwaltung/components/VerwaltungBereich.jsx");
  it("das Écran fragt dasselbe Recht wie die Tür (verwaltung/repository.js:281)", () => {
    expect(VB).not.toContain("const darfRueckweg = VERWALTUNG_RUECKWEG_ROLLEN.includes(rolle);");
    expect(VB).toContain('const darfRueckweg = rechtOderStandard("sonder.verwaltung_rueckweg", rolle, VERWALTUNG_RUECKWEG_ROLLEN);');
  });
  it("die Tabelle entscheidet", () => {
    nur("sonder.verwaltung_rueckweg", ["administrator", "teamleiter"]);
    expect(RS.rechtOderStandard("sonder.verwaltung_rueckweg", "teamleiter", ["master", "chefin", "verwaltung"])).toBe(true);
    expect(RS.rechtOderStandard("sonder.verwaltung_rueckweg", "verwaltung", ["master", "chefin", "verwaltung"])).toBe(false);
  });
});

describe("④ Antrag Vorschuss entscheiden (antraege/logic.js kannBearbeiten) → antraege.vorschuss_entscheiden", () => {
  it("Standard wie vorher : master, chefin, lohn", () => {
    for (const [d, soll] of [["master", true], ["chefin", true], ["lohn", true], ["teamleiter", false], ["einsatzleiter", false]])
      expect(kannBearbeiten(d, "vorschuss"), d).toBe(soll);
  });
  it("die Tabelle entscheidet (der Server prüft trg_17, 20261027040785)", () => {
    nur("antraege.vorschuss_entscheiden", ["administrator", "teamleiter"]);
    expect(kannBearbeiten("teamleiter", "vorschuss")).toBe(true);
    expect(kannBearbeiten("lohn", "vorschuss")).toBe(false);
    expect(kannBearbeiten("chefin", "vorschuss")).toBe(false);
  });
  it("die anderen Antragsarten bleiben, wie sie waren", () => {
    nur("antraege.vorschuss_entscheiden", ["administrator"]);
    expect(kannBearbeiten("teamleiter", "urlaub")).toBe(true);
    expect(kannBearbeiten("einsatzleiter", "krank")).toBe(true);
  });
});

describe("⑤ Nachtrag genehmigen / ablehnen (befehle.metier.js, Befehl nachtragStatus) → nachtrag.entscheiden", () => {
  const BM = lies("../../lib/befehle.metier.js");
  it("beide Stellen (prüfen, schreiben) fragen das Recht der RLS (nachtrag.entscheiden), Standard master, chefin", () => {
    expect(BM).not.toContain('istGf: ["master", "chefin"].includes(drole)');
    expect(BM.split('istGf: rechtOderStandard("nachtrag.entscheiden", drole, ["master", "chefin"])').length - 1).toBe(2);
  });
  it("die Tabelle entscheidet", () => {
    nur("nachtrag.entscheiden", ["administrator", "projektmanager"]);
    expect(RS.rechtOderStandard("nachtrag.entscheiden", "projektmanager", ["master", "chefin"])).toBe(true);
    expect(RS.rechtOderStandard("nachtrag.entscheiden", "chefin", ["master", "chefin"])).toBe(false);
  });
});
