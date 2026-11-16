// ============================================================
//  LOT K 2 (11.11.2026) — UNE COLLISION SUR LA LOHN-KONFIG (OU UNE KONDITION)
//  SE NOMME, LA VALEUR DU SERVEUR EST RELUE, LA SAISIE RESTE DANS LE CHAMP.
//
//  entrée → obtenu → attendu :
//   · refus de collision sur « Ziel-Wochenstunden » → AVANT « Kondition nicht gespeichert »
//     → APRÈS « Ziel-Wochenstunden wurde gerade von jemand anderem geändert — neu geladen,
//       bitte erneut eintragen. »
//   · le champ : saisie « 40 », le serveur porte 38.5 → le champ montre « 40 » (pas 38.5),
//     sa valeur de référence devient 38.5, et Entrée renvoie « 40 » UNE fois.
//  Cette suite n'a pas de DOM : le champ est joué par SA mécanique pure
//  (lib/geduldigesFeld.js, la même que l'écran) et par son premier rendu.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import { feldStart, feldSchritt } from "../../../lib/geduldigesFeld.js";
import { istKollision } from "../../../lib/storage.js";
import { istLohnKollision, lohnKollisionText } from "../kollisionText.js";

describe("LOT K 2 · la phrase du refus", () => {
  it("nomme ce qui a été touché, dit la relecture et quoi faire", () => {
    expect(lohnKollisionText("Ziel-Wochenstunden")).toBe("Ziel-Wochenstunden wurde gerade von jemand anderem geändert — neu geladen, bitte erneut eintragen.");
    expect(lohnKollisionText("Die Kondition")).toBe("Die Kondition wurde gerade von jemand anderem geändert — neu geladen, bitte erneut eintragen.");
    expect(lohnKollisionText(""), "jamais une phrase sans sujet").toBe("Die Einstellung wurde gerade von jemand anderem geändert — neu geladen, bitte erneut eintragen.");
  });
  it("ne se dit QUE pour une collision : une panne garde son mot d'avant", () => {
    const kollision = Object.assign(new Error("Kollision: state:lohnkonfig"), { kollision: true });
    expect([istLohnKollision(kollision), istKollision(kollision)]).toEqual([true, true]);
    expect(istLohnKollision(new Error("Failed to fetch"))).toBe(false);
    expect(istLohnKollision(null)).toBe(false);
  });
});

describe("LOT K 2 · le champ garde la saisie refusée", () => {
  const rendu = (p) => renderToStaticMarkup(createElement(GeduldigesFeld, { onCommit: () => {}, ...p }));
  it("premier rendu : la saisie « 40 » est dans le champ, pas la valeur relue 38.5", () => {
    expect(rendu({ value: 38.5, entwurf: "40" })).toMatch(/value="40"/);
    expect(rendu({ value: 38.5 }), "sans saisie refusée : le champ d'hier").toMatch(/value="38.5"/);
    expect(rendu({ value: 38.5, entwurf: null })).toMatch(/value="38.5"/);
  });
  it("la valeur relue arrive APRÈS : elle devient la référence, le texte reste ; Entrée renvoie la saisie une fois", () => {
    // l'état de départ du composant quand `entwurf` est donné (GeduldigesFeld.jsx, useState)
    let z = { ...feldStart("40"), text: "40" };
    // la relecture du serveur : `aussen`, traité comme pendant la frappe tant que `entwurf` est là
    z = feldSchritt(z, { art: "aussen", wert: "38.5", hatFokus: true });
    expect([z.text, z.extern]).toEqual(["40", "38.5"]);
    const n = feldSchritt(z, { art: "enter" }, { pruefen: () => "" });
    expect(n.schreibungen).toEqual(["40"]);
    // sans `entwurf` (hors frappe), la valeur relue REMPLACE le texte : c'est ce que la saisie subissait
    const ohne = feldSchritt({ ...feldStart("40"), text: "40" }, { art: "aussen", wert: "38.5", hatFokus: false });
    expect(ohne.text).toBe("38.5");
  });
  it("Escape rend la valeur relue (la saisie se jette, et le champ le dit)", () => {
    let z = feldSchritt({ ...feldStart("40"), text: "40" }, { art: "aussen", wert: "38.5", hatFokus: true });
    z = feldSchritt(z, { art: "escape" });
    expect([z.text, z.schreibungen.length]).toEqual(["38.5", 0]);
    expect(z.hinweis).not.toBe("");
  });
});

describe("LOT K 2 · les deux écrans passent par cette phrase", () => {
  const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
  it("Konditionen (Lohn-Konfig) : collision → relecture + saisie rendue au champ + phrase nommée ; sinon le mot d'avant", () => {
    const B = lies("../components/LohnBereich.jsx");
    const zeile = B.split("\n").find((l) => l.includes("istLohnKollision(e)"));
    expect(zeile).toContain("kf.refresh()");
    expect(zeile).toContain("setZielEntwurf(");
    expect(zeile).toContain("lohnKollisionText(tt(KONFIG_LABEL[k]");
    expect(zeile.indexOf("istLohnKollision(e)")).toBeLessThan(zeile.indexOf('tt("Kondition nicht gespeichert")'));
    expect(B).toContain("entwurf={zielEntwurf ? zielEntwurf.text : null}");
    expect(B).toContain("onCommit={(v) => setKonfig({ zielStundenWoche: zahlWert(v) }, v)} />");
  });
  it("Konditionen « gültig ab » : collision → liste relue + phrase nommée ; l'Entwurf n'est vidé qu'au succès", () => {
    const K = lies("../components/KonditionenGueltigAb.jsx");
    const zeile = K.split("\n").find((l) => l.includes("istLohnKollision(e)"));
    expect(zeile).toContain("qc.invalidateQueries({ queryKey: LOHN_KONDITIONEN_QK })");
    expect(zeile).toContain('lohnKollisionText(tt("Die Kondition"))');
    expect(K.match(/setEntwurf\(\(e\) => \(\{ \.\.\.e, wert: "", notiz: "" \}\)\)/g) || []).toHaveLength(1);
  });
});
