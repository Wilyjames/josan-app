// ============================================================
//  rev-zeitbefund 1111 · ③ — LA LIGNE D'ABSENCE REFUSÉE N'EST PAS PERDUE.
//
//  « Abwesenheit über einen Zeitraum » demande UNE ligne
//  (« Name; Urlaub|Krank; von; bis »). Un nom inconnu, une partie oubliée, un
//  chevauchement ou un mois clos la refusaient — et la boîte suivante
//  s'ouvrait VIDE : la ligne entière était à retaper.
//  Après : la boîte suivante revient pré-remplie (`eingabe.vorgabe`, que la
//  boîte de la maison sait lire, n°124) tant que la porte n'a pas écrit ;
//  une absence écrite remet la boîte à vide.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Bestaetigen from "../../components/Bestaetigen.jsx";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";
import { monde } from "../lauf4/_didem-banc.js";

const ZEILE = "Erika Erfunden; Urlaub; 2026-09-21; 2026-09-25";

describe("rev-zeitbefund ③ — la ligne d'absence refusée revient pré-remplie", () => {
  beforeEach(() => monde());

  it("la porte refuse un second Urlaub sur les mêmes jours (le cas où l'on retapait tout)", async () => {
    const arg = { person: { name: "Erika Erfunden" }, art: "urlaub", von: "2026-09-21", bis: "2026-09-25",
      akteur: "Theo Test", rolle: "chefin" };
    await zeitbefundRepository.abwesenheitEintragen(arg);
    await expect(zeitbefundRepository.abwesenheitEintragen({ ...arg, von: "2026-09-24", bis: "2026-09-26" })).rejects.toThrow();
  });

  it("la boîte de la maison montre la ligne gardée dans son champ", () => {
    const html = renderToStaticMarkup(h(Bestaetigen, { titel: "Abwesenheit über einen Zeitraum", text: "x",
      okLabel: "Abwesenheit eintragen", eingabe: { label: "Name; Urlaub|Krank; 2026-09-21; 2026-09-25", pflicht: true, vorgabe: ZEILE },
      onOk: () => {}, onAbbrechen: () => {} }));
    expect(html).toContain(`value="${ZEILE}"`);
  });

  it("l'écran garde la ligne dès la saisie et ne la vide qu'après l'écriture", () => {
    const src = readFileSync(new URL("../../modules/zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");
    const geste = src.slice(src.indexOf("const abwesenheitEintragen = () =>"), src.indexOf("const zurueck = (e) =>"));
    expect(geste).toContain("vorgabe: abwEingabe.current");
    const merken = geste.indexOf('abwEingabe.current = String(p.text || "")');
    const porte = geste.indexOf("zeitbefundRepository.abwesenheitEintragen(");
    const leeren = geste.indexOf('abwEingabe.current = ""');
    expect(merken).toBeGreaterThan(0);
    expect(merken).toBeLessThan(geste.indexOf("abwesenheitPerson("));
    expect(leeren).toBeGreaterThan(porte);
    expect(geste.indexOf('abwEingabe.current = ""')).toBe(geste.lastIndexOf('abwEingabe.current = ""'));
  });
});
