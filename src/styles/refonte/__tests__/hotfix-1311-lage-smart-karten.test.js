// ============================================================
//  HOTFIX 13.11.2026 · LES CARTES SMART DE LA LAGE SANS POLSTER (capture du
//  propriétaire, prod, téléphone). La refonte met .sx-karte à padding:0 et
//  chaque enfant porte son polster (.sx-karte-kopf, .sx-leer, .sx-tun-zeile…).
//  Les cartes Ketten (CH7), Fristen-Ketten (CH8), Radar (CH6) et Staffelstab
//  (CH4) ont des enfants sans ces classes : bouton gris natif, texte collé au
//  bord. Ce banc lit la cascade (sans navigateur) : chaque enfant nu reçoit un
//  polster horizontal, et le bouton « Ketten öffnen » un aspect de bouton.
// ============================================================
import { describe, it, expect } from "vitest";
import { REFONTE_CSS } from "../index.js";

const ohneKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");
function bloecke(text) {
  const t = ohneKommentar(text); const out = []; let tiefe = 0, start = 0, kopf = "";
  for (let i = 0; i < t.length; i++) {
    if (t[i] === "{") { if (tiefe === 0) { kopf = t.slice(start, i).trim(); start = i + 1; } tiefe++; }
    else if (t[i] === "}") { tiefe--; if (tiefe === 0) { out.push([kopf, t.slice(start, i)]); start = i + 1; } }
  }
  return out;
}
const regeln = (pruefe) => bloecke(REFONTE_CSS).filter(([k]) => !k.startsWith("@"))
  .filter(([k]) => k.split(",").map((s) => s.trim()).some(pruefe));
/** La DERNIÈRE déclaration de la propriété dans le bloc (celle qui gagne). */
const wert = (body, prop) => { let m, r = null; const re = new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`, "g"); while ((m = re.exec(body))) r = m[1].trim(); return r; };
const LAGE = /\.sx\.start-seite\s+/;
const hatPolster = (body) => /\b20px\b/.test(wert(body, "padding") || "") || /\b20px\b/.test(wert(body, "margin") || "");

describe("hotfix 13.11 · les cartes SMART de la Lage gardent le polster des autres cartes", () => {
  it("① « Ketten öffnen » (button.sx-alle-knopf dans .lage-ketten) : bouton de la maison, 44 px, bordure, marge 20 px", () => {
    const r = regeln((s) => LAGE.test(s) && /\.lage-ketten\s*>\s*button\.sx-alle-knopf$/.test(s));
    expect(r.length, "règle pour .lage-ketten>button.sx-alle-knopf").toBeGreaterThan(0);
    const b = r[0][1];
    expect(wert(b, "min-height")).toBe("44px");
    expect(wert(b, "border")).toMatch(/1px solid/);
    expect(hatPolster(b)).toBe(true);
    expect(regeln((s) => LAGE.test(s) && /\.lage-ketten\s*>\s*button\.sx-alle-knopf:focus-visible$/.test(s)).length).toBeGreaterThan(0);
  });
  it("② « Fristen, die eine Kette brauchen » : chaque ligne (.sx-tun-li) porte 20 px", () => {
    const r = regeln((s) => LAGE.test(s) && /\.lage-fristketten\s+\.sx-tun-li$/.test(s));
    expect(r.length).toBeGreaterThan(0);
    expect(hatPolster(r[0][1])).toBe(true);
  });
  it("③ Radar et Staffelstab : titre, texte et lignes portent 20 px", () => {
    for (const karte of ["lage-radar", "lage-relais"]) {
      for (const kind of [">\\s*\\.lage-h", ">\\s*p", ">\\s*\\.jd-liste\\s*>\\s*li"]) {
        const re = new RegExp(`\\.${karte}\\s*${kind}$`);
        const r = regeln((s) => LAGE.test(s) && re.test(s));
        expect(r.length, `${karte} ${kind}`).toBeGreaterThan(0);
        expect(hatPolster(r[0][1]), `${karte} ${kind}`).toBe(true);
      }
    }
  });
});
