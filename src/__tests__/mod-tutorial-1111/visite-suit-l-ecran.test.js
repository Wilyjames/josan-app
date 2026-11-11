// ============================================================
//  mod-tutorial-1111 · F5 — LA VISITE SUIT L'ÉCRAN QUAND IL CHANGE SOUS ELLE.
//
//  MESURÉ le 11.11.2026 (vite + Playwright, Administrator) : visite ouverte
//  sur « Auto ↔ Mitarbeiter », étape « Fuhrpark » (la bande de la Zentrale,
//  qui reste utilisable) ; un toucher sur l'onglet « Führerscheine » changeait
//  d'écran, et la visite continuait sous le titre « Auto ↔ Mitarbeiter »,
//  montrait une zone de l'autre écran et comptait l'ancienne page comme vue.
//  Après correction : « Diese Seite erklären · Führerscheine », 1 / 3.
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { gezeigteSicht, sichtGewechselt } from "../../modules/tutorial/hostGesten.js";
import { element, dokument } from "./taschen-dom.js";

const bureau = (view) => dokument([element({ "data-anker": "tutorial.anstoss", "data-sicht": view })]);
const mitarbeiter = (tab) => dokument(["heute", "plan", "stunden", "chat"].map((t) =>
  element({ "data-anker": "ma-tab-" + t, ...(t === tab ? { "aria-current": "page" } : {}) })).concat(element({ "data-anker": "ma-tab-chat-badge" }, { tag: "span" })));

describe("F5 · la vue montrée se lit sur l'écran", () => {
  it("au bureau : l'amorce la porte", () => { expect(gezeigteSicht(bureau("fzzuord"))).toBe("fzzuord"); });
  it("dans l'app du Mitarbeiter (amorce dans le menu fermé) : l'onglet courant de sa barre", () => {
    expect(gezeigteSicht(mitarbeiter("plan"))).toBe("plan");
    expect(gezeigteSicht(mitarbeiter("chat"))).toBe("chat");
  });
  it("aucun onglet courant (Profil, Anträge) et pas d'amorce : on ne sait pas, donc `null`", () => {
    expect(gezeigteSicht(mitarbeiter(null))).toBeNull();
    expect(gezeigteSicht(dokument([]))).toBeNull();
  });
  it("l'amorce prime sur la barre (le bureau qui regarde l'app d'un Mitarbeiter)", () => {
    const doc = mitarbeiter("plan"); doc.elemente.unshift(element({ "data-anker": "tutorial.anstoss", "data-sicht": "stamm" }));
    expect(gezeigteSicht(doc)).toBe("stamm");
  });
});

describe("F5 · l'écran a changé sous la visite", () => {
  it("« Auto ↔ Mitarbeiter » → « Führerscheine » : la nouvelle vue est rendue", () => {
    const doc = bureau("fzzuord");
    const anfang = gezeigteSicht(doc);
    expect(sichtGewechselt(doc, anfang)).toBeNull();
    doc.elemente[0].attrs["data-sicht"] = "fzfuehrerschein";
    expect(sichtGewechselt(doc, anfang)).toBe("fzfuehrerschein");
  });
  it("le Mitarbeiter touche un autre onglet de sa barre", () => {
    expect(sichtGewechselt(mitarbeiter("stunden"), "plan")).toBe("stunden");
    expect(sichtGewechselt(mitarbeiter("plan"), "plan")).toBeNull();
  });
  it("jamais de faux changement : vue de départ inconnue, ou vue courante illisible", () => {
    expect(sichtGewechselt(bureau("plan"), null)).toBeNull();
    expect(sichtGewechselt(bureau("plan"), "")).toBeNull();
    expect(sichtGewechselt(mitarbeiter(null), "plan")).toBeNull();
    expect(sichtGewechselt({ querySelector: () => { throw new Error("x"); } }, "plan")).toBeNull();
  });
});

describe("F5 · la visite et l'hôte sont branchés", () => {
  const lire = (f) => fs.readFileSync(path.resolve(process.cwd(), "src/modules", f), "utf8");
  it("la visite relève la vue à son ouverture et rend la main à l'hôte quand elle change", () => {
    const q = lire("tutorial-integriert/SeitenFuehrung.jsx");
    expect(q).toMatch(/const anfang = gezeigteSicht\(document\), t = setInterval\(\(\) => \{ const neu = sichtGewechselt\(document, anfang\); if \(neu\) onSichtWechsel\(neu\); \}, 300\);/);
    expect(q).toMatch(/return \(\) => clearInterval\(t\);\s*\}, \[onSichtWechsel\]\);/);
  });
  it("l'hôte rouvre la visite sur la nouvelle vue (même geste que le bouton d'aide)", () => {
    expect(lire("tutorial/TutorialHost.jsx")).toContain("onSichtWechsel={onOeffnen}");
  });
});
