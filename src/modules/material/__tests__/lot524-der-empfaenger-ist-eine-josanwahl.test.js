// ============================================================
//  LOT 524 (09.10.2026), reste du lot 523, clause 459 : LE CHAMP EMPFAENGER
//  DE LA MATERIALAUSGABE ETAIT LA DERNIERE LISTE NATIVE DE CE FICHIER.
//
//  Il devient une JosanWahl, meme valeur (`empfaenger`), meme gestionnaire,
//  meme classe. JosanWahl ne lit pas d'optgroup : les deux groupes deviennent
//  deux lignes d'en-tete gesperrt, que ni le clic ni le clavier ne choisissent.
//  Le banc juge la source (pas de jsdom au depot) et la lecture des options
//  par `optionenVon`, la fonction meme qui porte la promesse du composant.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { optionenVon } from "../../gemeinsam/josanWahlOptionen.js";

const SRC = readFileSync(fileURLToPath(new URL("../components/MaterialAktionSheet.jsx", import.meta.url)), "utf8");

describe("Empfaenger als JosanWahl", () => {
  it("① plus aucun select natif ni optgroup dans le fichier", () => {
    expect(SRC).not.toMatch(/<select\b/);
    expect(SRC).not.toMatch(/<\/select>/);
    expect(SRC).not.toMatch(/<optgroup\b/);
  });

  it("② meme valeur, meme gestionnaire, meme classe, entree vide qui demande", () => {
    expect(SRC).toMatch(/<JosanWahl className="inp"(?: data-anker="[^"]+")? value=\{empfaenger\} onChange=\{\(e\) => setEmpfaenger\(e\.target\.value\)\}>\s*<option value="">\{tt\("Empfänger wählen"\)\}…<\/option>/);
  });

  it("③ les en-tetes de groupe sont gesperrt et ne portent aucun nom", () => {
    const opts = optionenVon([
      h("option", { key: "0", value: "" }, "Empfänger wählen", "…"),
      h("option", { key: "1", value: "__gruppe_geplant", disabled: true }, "Auf dieser Baustelle eingeplant"),
      h("option", { key: "2", value: "Person A" }, "Person A"),
      h("option", { key: "3", value: "__gruppe_andere", disabled: true }, "Andere (Grund Pflicht)"),
      h("option", { key: "4", value: "Person B" }, "Person B"),
    ]);
    expect(opts.map((o) => o.gesperrt)).toEqual([false, true, false, true, false]);
    expect(opts[0].text).toBe("Empfänger wählen…");
    expect(SRC).toMatch(/<option value="__gruppe_geplant" disabled>\{tt\("Auf dieser Baustelle eingeplant"\)\}<\/option>/);
    expect(SRC).toMatch(/<option value="__gruppe_andere" disabled>\{tt\("Andere \(Grund Pflicht\)"\)\}<\/option>/);
  });
});
