// ============================================================
//  EXT-12 · B3 — Escape verwirft eine Eingabe nicht mehr STILL (28.10.2026).
//
//  Koordinator → EXT-12 (03:16Z) : « Escape verwirft eine Eingabe still (ohne
//  Hinweis) … Ziel: Escape mit sichtbarem Zurücksetzen. Wert-Übernahme bei
//  Blur/Enter bleibt so. »
//
//  `feldSchritt(escape)` rendait la valeur du magasin sans un mot : celui qui
//  avait tapé « Fatim » voyait revenir « Alzey Nord » et ne savait pas si sa
//  saisie était partie, refusée ou perdue.
//
//  ① Escape sur un texte CHANGÉ : la valeur du magasin revient, et l'état dit
//    ce qui a été verworfen ;
//  ② Escape sans changement : rien à dire ;
//  ③ le Hinweis tombe à la frappe suivante, à la sortie, à Entrée ;
//  ④ Escape n'écrit rien et ne juge rien ; Blur/Enter inchangés ;
//  ⑤ le champ le RENDU : une ligne sous le champ, pas une bulle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { feldStart, feldSchritt } from "../geduldigesFeld.js";

const porte = (v) => (v === "NEIN" ? "nicht erlaubt" : "");
const opt = { pruefen: porte };

describe("EXT-12 · B3 — Escape setzt sichtbar zurück", () => {
  it("① texte changé → valeur du magasin + « verworfen »", () => {
    let z = feldStart("Alzey Nord");
    z = feldSchritt(z, { art: "tippen", text: "Fatim" }, opt);
    z = feldSchritt(z, { art: "escape" }, opt);
    expect(z.text).toBe("Alzey Nord");
    expect(z.verworfen).toBe("Fatim");
  });

  it("② rien de changé → rien à dire", () => {
    let z = feldStart("Alzey Nord");
    z = feldSchritt(z, { art: "escape" }, opt);
    expect(z.verworfen).toBe(null);
    expect(feldStart("x").verworfen).toBe(null);
  });

  it("①bis un champ vidé puis Escape le dit aussi", () => {
    let z = feldStart("Alzey Nord");
    z = feldSchritt(z, { art: "tippen", text: "" }, opt);
    z = feldSchritt(z, { art: "escape" }, opt);
    expect(z.text).toBe("Alzey Nord");
    expect(z.verworfen).toBe("");
  });

  it("③ le Hinweis tombe à la frappe, à la sortie, à Entrée", () => {
    for (const folge of [{ art: "tippen", text: "A" }, { art: "verlassen" }, { art: "enter" }]) {
      let z = feldStart("Alzey Nord");
      z = feldSchritt(z, { art: "tippen", text: "Fatim" }, opt);
      z = feldSchritt(z, { art: "escape" }, opt);
      z = feldSchritt(z, folge, opt);
      expect(z.verworfen, folge.art).toBe(null);
    }
  });

  it("④ Escape n'écrit ni ne juge ; Enter/Blur écrivent comme avant", () => {
    let z = feldStart("Alzey Nord");
    z = feldSchritt(z, { art: "tippen", text: "Fatim" }, opt);
    z = feldSchritt(z, { art: "escape" }, opt);
    expect(z.schreibungen).toEqual([]);
    expect(z.urteile).toBe(0);
    let e = feldStart("Alzey Nord");
    e = feldSchritt(e, { art: "tippen", text: "Fatima" }, opt);
    e = feldSchritt(e, { art: "verlassen" }, opt);
    expect(e.schreibungen).toEqual(["Fatima"]);
    expect(e.verworfen).toBe(null);
  });

  it("⑤ GeduldigesFeld rend la ligne « Eingabe verworfen » sous le champ", () => {
    const SRC = readFileSync(path.resolve(process.cwd(), "src/components/GeduldigesFeld.jsx"), "utf8");
    const m = SRC.match(/\{zustand\.verworfen\s*!=\s*null\s*&&\s*\(?\s*<span className="gf-verworfen" role="status"[\s\S]*?<\/span>/);
    expect(m, "ligne visible conditionnée à zustand.verworfen").toBeTruthy();
    expect(m[0]).toMatch(/tt\("Eingabe verworfen/);
    expect(m[0]).not.toMatch(/onCommit|schritt\(/);
  });
});
