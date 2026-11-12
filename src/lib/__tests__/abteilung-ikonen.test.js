// 09.11.2026 · FIX-TEAM (ordre de le propriétaire, A 00:12Z) — LA table d'émoticônes des Abteilungen (src/lib/abteilungIkonen.js),
//  partagée par le Team MA et la Dispo (KOMM-11).
//  ① chaque Abteilung de CHAT_ABTEILUNGEN a son entrée, plus Disposition, Qualitätsstelle, Schwarzes Brett ;
//  ② une couleur PAR service (toutes différentes) ; ③ le pictogramme blanc se lit : contraste blanc / couleur ≥ 4,5:1 ;
//  ④ chaque pictogramme est un chemin SVG plein (commence par M) ; ⑤ lecture par id ET par libellé ; inconnu → rond neutre, jamais d'initiales ;
//  ⑥ le Team MA n'affiche plus d'initiales pour Abteilung/Disposition (TeamChats lit r.ikone).
//  MUTANTS : une Abteilung retirée → ① ROUGE ; une couleur pâle (#F5D0A9) → ③ ROUGE ; deux couleurs égales → ② ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ABTEILUNG_IKONEN, ABTEILUNG_IKONE_LEER, abteilungIkone } from "../abteilungIkonen.js";
import { CHAT_ABTEILUNGEN } from "../../modules/chat/logic.js";

const lum = (hex) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const kontrastWeiss = (hex) => 1.05 / (lum(hex) + 0.05);
export const pruefe = (T) => {
  const fehler = [];
  for (const id of [...CHAT_ABTEILUNGEN.map((a) => a.id), "disposition", "qualitaet", "brett"]) if (!T[id]) fehler.push("fehlt " + id);
  const farben = Object.values(T).map((v) => v.farbe.toLowerCase());
  if (new Set(farben).size !== farben.length) fehler.push("farbe doppelt");
  for (const [id, v] of Object.entries(T)) {
    if (!/^#[0-9a-f]{6}$/i.test(v.farbe) || kontrastWeiss(v.farbe) < 4.5) fehler.push("kontrast " + id);
    if (!/^M[\d.]/.test(v.pfad)) fehler.push("pfad " + id);
  }
  return fehler;
};

describe("Abteilungen · une émoticône par service", () => {
  it("①②③④ table complète, couleurs uniques, blanc lisible, chemins pleins", () => { expect(pruefe(ABTEILUNG_IKONEN)).toEqual([]); });
  it("① mutant : une Abteilung retirée → ROUGE", () => { const { kraftstoff, ...rest } = ABTEILUNG_IKONEN; expect(kraftstoff).toBeTruthy(); expect(pruefe(rest)).toContain("fehlt kraftstoff"); });
  it("③ mutant : couleur pâle → ROUGE", () => { expect(pruefe({ ...ABTEILUNG_IKONEN, ln: { ...ABTEILUNG_IKONEN.ln, farbe: "#F5D0A9" } })).toContain("kontrast ln"); });
  it("② mutant : deux couleurs égales → ROUGE", () => { expect(pruefe({ ...ABTEILUNG_IKONEN, ln: { ...ABTEILUNG_IKONEN.ln, farbe: ABTEILUNG_IKONEN.lohn.farbe } })).toContain("farbe doppelt"); });
  it("⑤ par id, par libellé, inconnu → neutre", () => {
    expect(abteilungIkone("kraftstoff")).toBe(ABTEILUNG_IKONEN.kraftstoff);
    expect(abteilungIkone("Qualitätsstelle")).toBe(ABTEILUNG_IKONEN.qualitaet);
    expect(abteilungIkone("LN-Management")).toBe(ABTEILUNG_IKONEN.ln);
    expect(abteilungIkone("xyz")).toBe(ABTEILUNG_IKONE_LEER);
  });
  it("⑥ Team MA : plus d'initiales pour Abteilung et Disposition", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../../modules/maTeamB1/TeamChats.jsx"), "utf8");
    expect(src).toMatch(/<I d=\{soft && r\.ikone \? r\.ikone : IKONE\[r\.art\] \|\| IKONE\.gruppe\} \/>/);
    expect(src).not.toMatch(/\{soft \? r\.kurz :/);
  });
});
