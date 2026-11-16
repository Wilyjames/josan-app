// ============================================================
//  QCM C11 · Inhaber 30.10.2026 — « Une seule source pour écrire et envoyer le
//  plan » a) « Oui ; d'ici là un message « droit d'envoi manquant » ».
//  ROT AUF DER BASIS : die Zeile fragt hatRecht("schreiben.plan") ohne die
//  Surcharge der Stammdaten — wer schreiben darf, sieht sie nicht ; ohne Recht
//  schweigt sie.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PlanSendenKnopf from "../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx";
import { darfSchreiben } from "../../lib/roles.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";

const week = { tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z",
  blocks: [{ addr: "", titles: Array(7).fill("Nordstrecke"), days: [{ uhrzeit: "07:00-15:00" }],
    pers: [{ perDay: [{ gemeldet: "Max Beispiel", maId: "m1", funktion: "SAKRA" }] }] }] };
const zeile = (drole, schreibrechte = null, schreibtPlan = false) => renderToStaticMarkup(h(PlanSendenKnopf, {
  data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Beispiel" }], schreibrechte }, weeks: [] },
  week, wi: 0, hinweise: {}, drole, toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState: {}, schreibtPlan }));
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
afterEach(() => setRechteZeilen([]));

describe("C11 · eine Quelle für Schreiben und Senden", () => {
  it("Surcharge gibt dem Teamleiter den Plan : er schreibt UND sendet", () => {
    const sr = { plan: ["teamleiter"] };
    expect(darfSchreiben("plan", "teamleiter", sr)).toBe(true);
    expect(zeile("teamleiter", sr)).toContain("Plan an alle senden");
  });
  it("Surcharge nimmt der Einsatzleitung den Plan : sie sendet nicht", () => {
    const sr = { plan: ["teamleiter"] };
    expect(darfSchreiben("plan", "einsatzleiter", sr)).toBe(false);
    expect(zeile("einsatzleiter", sr)).toBe("");
  });
  it("« Senderecht fehlt » : hat der Host die Zeile für einen Schreiber montiert und die Frage sagt nein, nennt sie das Recht", () => {
    const html = zeile("einsatzleiter", { plan: ["teamleiter"] }, true);
    expect(html).not.toContain("Plan an alle senden");
    expect(html).toContain("Senderecht fehlt");
    expect(APP).toContain("telefon={telefon} schreibtPlan/>}");
  });
  it("Tabelle gelesen : schreiben.plan entscheidet beides gleich", () => {
    setRechteZeilen([{ rolle: "administrator", permission: "schreiben.plan" }, { rolle: "teamleiter", permission: "schreiben.plan" }]);
    for (const r of ["teamleiter", "einsatzleiter"])
      expect(zeile(r).includes("Plan an alle senden"), r).toBe(darfSchreiben("plan", r, null));
  });
  it("ohne Profil, ohne Woche : weiter nichts", () => {
    expect(zeile("")).toBe("");
  });
});
