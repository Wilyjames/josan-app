// HOTFIX quelle-fehlt (20.12.2026) — preuve du cas qui plantait en prod 9d60604025 : DurchfuehrungAbgleichPanel, clé
// zwilling:modul_verhalten_1213 AN, une semaine, au moins une Schicht ouverte et AUCUN Widerspruch (w = 0) : la ligne « Widersprüche »
// lisait `quelleFehlt`, absent de ce composant (complété par erreur par 42dc6dfa54) → ReferenceError au rendu.
// Après le correctif : le panneau se rend, « 0 » Widersprüche en vert, comme avant 42dc6dfa54. Données inventées, aucune paie.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { durchfuehrungAbgleich } from "../verhalten/planIstAbgleich.js";
import { DurchfuehrungAbgleichPanel } from "../verhalten/PlanIstAbgleich.jsx";

const WOCHE = { tag: "14.12-20.12.26", monday: "2026-12-14" };
const z = { id: "w_0_1_0", tag: 1, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", baustelle: "Baustelle Nord (erfunden)", name: "Person A (erfunden)", block: 0, pi: 0, weekTag: "w", status: "offen" };

describe("hotfix quelle-fehlt · DurchfuehrungAbgleichPanel sans Widerspruch", () => {
  it("le cas est bien celui qui plantait : au moins une ligne ouverte, zéro Widerspruch", () => {
    const a = durchfuehrungAbgleich({ zeilen: [z], machbar: [z], ist: {}, anwesen: {} });
    expect(a.widerspruch.length).toBe(0);
    expect(a.stimmt.length + a.ohneBeleg.length).toBeGreaterThan(0);
  });
  it("AN : le panneau se rend sans erreur, « Widersprüche » à 0 en vert", () => {
    let html = "";
    expect(() => { html = r(h(DurchfuehrungAbgleichPanel, { an: true, zeilen: [z], machbar: [z], ist: {}, anwesen: {}, darf: true, week: WOCHE, df: { busy: false } })); }).not.toThrow();
    expect(html).toContain("Keine Widersprüche zwischen Plan und Ist");
    expect(html).toContain('<li class="zvh-zahl" data-ton="ok"><b>0</b><span>Widersprüche</span></li>');
  });
  it("AUS : rien rendu (inchangé)", () => {
    expect(r(h(DurchfuehrungAbgleichPanel, { an: false, zeilen: [z], machbar: [z], ist: {}, anwesen: {}, darf: true, week: WOCHE }))).toBe("");
  });
});
