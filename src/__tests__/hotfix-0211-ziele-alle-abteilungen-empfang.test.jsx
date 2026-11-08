// Hotfix 02.11. (Inhaber) : « les Ziele doivent pouvoir être reçus par toutes
// les Abteilungen si l'option "Alle Abteilungen" est choisie ».
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { zielAnAllePlan, zielAnAlleEmpfaenger, KOORD_ROLLEN, KOORD_UEBER } from "../modules/koordination/logic.js";
import { ROLLEN_DEF } from "../lib/roles.js";
import { lageZieleVon } from "../modules/smart/lageZiele.js";
import { LageZieleTafel } from "../modules/smart/components/LageZiele.jsx";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ANKER = "2026-11-02T09:00:00.000Z";
let n = 0;
const plan = (poseur = "teamleiter") => zielAnAllePlan([], { titel: "Sicherheit zuerst", periode: "woche", datum: "2026-11-02",
  status: "offen", gesetztVon: poseur }, { neueId: () => "z" + (++n), jetztIso: ANKER, auswahl: { alleAbteilungen: true } });

describe("« Alle Abteilungen » erreicht jede Abteilung", () => {
  it("jedes Dispo-Profil der Matrix außer Leitung und Absender bekommt seinen Ziel", () => {
    const ids = Array.isArray(ROLLEN_DEF) ? ROLLEN_DEF.map((x) => x.id || x.key) : Object.keys(ROLLEN_DEF);
    const erwartet = ids.filter((r) => !KOORD_UEBER.includes(r) && r !== "teamleiter");
    expect(erwartet.every((r) => KOORD_ROLLEN.includes(r))).toBe(true);
    expect(zielAnAlleEmpfaenger("teamleiter").sort()).toEqual(erwartet.sort());
    const p = plan();
    expect(p.angelegt.map((z) => z.rolle).sort()).toEqual(erwartet.sort());
  });
  it("auf dem Empfang sieht jede dieser Abteilungen den Ziel — und nur ihren", () => {
    const { ziele } = plan();
    for (const r of zielAnAlleEmpfaenger("teamleiter")) {
      const l = lageZieleVon(ziele, r, ANKER);
      expect(l.map((z) => z.rolle)).toEqual([r]);
      const html = renderToStaticMarkup(createElement(LageZieleTafel, { ziele, drole: r, anker: ANKER, onGehZu: () => {} }));
      expect(html).toContain('data-anker="lage.ziele"');
      expect(html).toContain("Sicherheit zuerst");
    }
    expect(lageZieleVon(ziele, "teamleiter", ANKER)).toEqual([]);
  });
  it("Erreichtes verschwindet vom Empfang ; ohne Ziele kein leerer Block", () => {
    const { ziele } = plan();
    const zu = ziele.map((z) => ({ ...z, status: "erreicht" }));
    expect(lageZieleVon(zu, "material", ANKER)).toEqual([]);
    expect(renderToStaticMarkup(createElement(LageZieleTafel, { ziele: [], drole: "material", anker: ANKER }))).toBe("");
  });
  it("der Empfang der Disposition trägt den Block", () => {
    const L = fs.readFileSync(path.join(SRC, "modules/smart/components/Lage.jsx"), "utf8");
    expect(L).toMatch(/<LageZiele drole=\{drole\} onGehZu=\{onGehZu\} \/>/);
  });
});
