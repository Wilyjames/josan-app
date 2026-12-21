// ============================================================
//  K3-LN-MITTEL · NACHTRAG (K3-PRÜFER-B 6527176968, Hinweise ② und ③).
//
//  ② « An die Empfänger senden » : `unterschriftAnfordern` savait qui n'a pas
//     d'adresse de cloche (`ohneAdresse`), mais l'écran ne disait que « An die
//     Empfänger gesendet ». La phrase nomme maintenant qui l'a reçue ET qui
//     ne l'a pas — sans nom inventé.
//  ③ Le toast du planFolger collait « Aus dem Wochenplan abgeleitet: » devant
//     « 1 Baustelle(n) ohne Leistungsnachweis » : ce qui n'est PAS né se
//     lisait comme « dérivé ». `planFolgerSatz` ne nomme plus que ce qui est
//     né ; `planFolgerMeldung` compose le toast, chaque partie sous son mot.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

vi.mock("../../notifications/repository.js", () => ({ notificationsRepository: { async sende(n) { return n; } } }));
const { anforderungMeldung, unterschriftAnfordern, KEIN_EMPFAENGER } = await import("../unterschriftAnfordern.js");
const { planFolgerSatz, planFolgerMeldung } = await import("../../../lib/dokument/planFolger.js");
const SRC = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

describe("Hinweis ② — la phrase nomme qui a reçu la cloche, et qui ne l'a pas", () => {
  it("envoi partiel : les deux listes", () => {
    expect(anforderungMeldung({ gesendet: 2, an: ["P-Sakra A", "P-Sakra B"], ohneAdresse: ["P-Ohne Akte"] }))
      .toBe("An 2 Empfänger gesendet: P-Sakra A, P-Sakra B — ohne Glocken-Adresse (bitte den Text kopieren): P-Ohne Akte");
    expect(anforderungMeldung({ gesendet: 1, an: ["P-Sakra A"], ohneAdresse: [] })).toBe("An 1 Empfänger gesendet: P-Sakra A");
  });

  it("aucun destinataire joignable mais des noms connus : le refus les nomme", async () => {
    const sende = vi.fn(async () => {});
    const r = await unterschriftAnfordern({ dossier: { id: "d" }, dokument: { id: "d" }, data: {}, text: "t" },
      { sende, empfaengerVon: () => [{ name: "P-Ohne Akte", an: null }] });
    expect(r.refus.text).toBe(`${KEIN_EMPFAENGER} Ohne Personalakte: P-Ohne Akte`);
    expect(sende).not.toHaveBeenCalled();
  });

  it("l'écran montre la phrase au lieu du mot fixe", () => {
    const JSX = SRC("src/modules/ln/components/LnPostfach.jsx");
    expect(JSX).not.toContain('"An die Empfänger gesendet")}>');
    expect(JSX).toContain("toast(tt(anforderungMeldung(r)), r.ohneAdresse && r.ohneAdresse.length ? \"warn\" : undefined)");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});

describe("Hinweis ③ — le toast du planFolger ne dit plus « dérivé » de ce qui n'est pas né", () => {
  const leer = { ln: { angelegt: [], neue_version: [], unveraendert: 0, refus: [] }, checkliste: { angelegt: [], neue_version: [], unveraendert: 0, refus: [] }, uebersprungen: [] };
  it("planFolgerSatz ne nomme que ce qui est né", () => {
    expect(planFolgerSatz({ ...leer, uebersprungen: ["Baustelle A: lnw_mit_istzeiten"] })).toBe(null);
    expect(planFolgerSatz({ ...leer, ln: { ...leer.ln, angelegt: ["d1"] } })).toBe("1 Leistungsnachweis(e)");
  });
  it("planFolgerMeldung : chaque partie sous son mot", () => {
    expect(planFolgerMeldung(leer)).toBe(null);
    expect(planFolgerMeldung({ ...leer, nichtGemessen: true, ln: { ...leer.ln, angelegt: ["d1"] } })).toBe(null);
    expect(planFolgerMeldung({ ...leer, uebersprungen: ["Baustelle A: lnw_mit_istzeiten", "Baustelle B: checkliste_anr_0"] }))
      .toBe("Ohne Leistungsnachweis: 1 Baustelle(n)");
    expect(planFolgerMeldung({ ...leer, ln: { ...leer.ln, angelegt: ["d1"], refus: [{ was: "C", code: "fehler" }] }, uebersprungen: ["A: lnw_keine_tage"] }))
      .toBe("Aus dem Wochenplan abgeleitet: 1 Leistungsnachweis(e) — Ohne Leistungsnachweis: 1 Baustelle(n) — Nicht gespeichert: 1");
  });
  it("App.jsx affiche la phrase composée, zeilenneutral", () => {
    const APP = SRC("src/legacy/App.jsx");
    expect(APP).toContain('const satz=planFolgerMeldung(b,{abgeleitet:tt("Aus dem Wochenplan abgeleitet")});');
    expect(APP).not.toContain('toast(`${tt("Aus dem Wochenplan abgeleitet")}: ${satz}`);');
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
