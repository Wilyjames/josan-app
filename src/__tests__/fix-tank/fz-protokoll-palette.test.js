// FIX-TANK · inventaire n°15 — la feuille « Rückgabe / Protokoll » (FahrzeugProtokollSheet, ouverte depuis le Profil MA) :
// ① l'en-tête « 🚗 XX-JB 107 · VW Crafter » et la ligne « 🪪 Führerschein » en icônes au trait (secIkone auto ; FsIc) ;
// ② dans .maapp seulement, la feuille palette (en bas, en-tête clair sans halo ni filet or, onglets segmentés) ; la Dispo ne change pas.
// Les flèches ➡ / ↩ des onglets RESTENT : deux bancs (konf2-s11) lisent class="on"…>➡ — les ôter serait les désarmer.
// Mesure navigateur (390, palette) : en-tête transparent, feuille rgb(255,255,255) / sombre rgb(27,34,45), aucun emoji dans l'en-tête.
// Mutants : 🚗 remis → ROUGE ; une règle de la peau hors .maapp → ROUGE ; l'en-tête bleu nuit rendu → ROUGE.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const lies = (p) => readFileSync(fileURLToPath(new URL("../../" + p, import.meta.url)), "utf8");
const FZ = lies("modules/fuhrpark/components/FahrzeugProtokollSheet.jsx"), SHELL = lies("modules/ma-design/ma-shell.css");
const icons = (q) => q.includes('<div className="modal-h"><b>{secIkone("🚗")} {fahrzeug.kennzeichen}') && q.includes("<FsIc /> <span>{tt(\"Führerschein\")}")
  && !/<b>🚗 \{fahrzeug/.test(q) && !/^\s*🪪 <span>/m.test(q);
const block = (q) => { const i = q.indexOf("/* FIX-TANK 08.11 (inventaire n°15)"); const j = q.indexOf("/* FIX-TANK", i + 10); return q.slice(i, j < 0 ? undefined : j); };   // le bloc n°15 seul
const haut = (q) => { const R = block(q).replace(/\/\*[\s\S]*?\*\//g, "").split("}").map((r) => r.trim()).filter((r) => r.includes("{"));
  const sel = R.map((r) => r.replace(/^@media[^{]*\{/, "").split("{")[0]);
  return R.length >= 10 && sel.every((s) => s.split(",").every((x) => x.trim().startsWith(".maapp ")))
    && R.some((r) => /\.ma-mat-sheet>\.modal-h\{background:none;/.test(r)) && R.some((r) => /\.ma-mat-sheet>\.modal-h::before,.*::after\{display:none/.test(r)); };
describe("n°15 · FahrzeugProtokollSheet dans l'app MA", () => {
  it("① icônes au trait (🚗 → secIkone, 🪪 → FsIc)", () => { expect(icons(FZ)).toBe(true); });
  it("② peau palette sous .maapp seulement", () => { expect(haut(SHELL)).toBe(true); });
  it("Mutant : 🚗 remis → ROUGE", () => { const m = FZ.replace('<b>{secIkone("🚗")} {fahrzeug.kennzeichen}', "<b>🚗 {fahrzeug.kennzeichen}"); expect(m).not.toBe(FZ); expect(icons(m)).toBe(false); });
  it("Mutant : une règle hors .maapp (toucherait la Dispo) → ROUGE", () => { const m = SHELL.replace(".maapp .ma-mat-sheet>.modal-h b{", ".ma-mat-sheet>.modal-h b{"); expect(m).not.toBe(SHELL); expect(haut(m)).toBe(false); });
  it("Mutant : l'en-tête bleu nuit rendu → ROUGE", () => { const m = SHELL.replace(".maapp .ma-mat-sheet>.modal-h{background:none;", ".maapp .ma-mat-sheet>.modal-h{"); expect(m).not.toBe(SHELL); expect(haut(m)).toBe(false); });
});

// Décision A (17:31Z) : dans l'app MA (prop `palette`, posée par ProfilMaquette et l'écran MA d'App.jsx), les onglets portent une
// flèche au trait. Même rigueur que les deux bancs konf2-s11 (qui, eux, gardent la Dispo — ➡ / ↩ — et ne changent pas) :
// l'onglet actif = class="on" + l'icône palette en premier enfant, à la même place ; l'autre onglet porte l'autre flèche.
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import FahrzeugProtokollSheet from "../../modules/fuhrpark/components/FahrzeugProtokollSheet.jsx";
const sheet = (palette) => renderToStaticMarkup(createElement(FahrzeugProtokollSheet, {
  fahrzeug: { id: "fz-t", kennzeichen: "XX-JB 107", name: "VW Crafter", tuevBis: "2099-01-01" }, fp: { protokolle: [], fuehrerscheine: {} },
  wer: "MA-13", selbst: true, maVorgabe: { id: "ma-13", name: "MA-13" }, toast: () => {}, onClose: () => {}, palette }));
const band = (h) => { const i = h.indexOf("seg2"); return h.slice(i, i + 900); };
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}↩]/u;
const paletteTabs = (h) => /class="on"[^<]*><svg class="fz-pfeil"[^>]*><path d="M4 12h15M13 6l6 6-6 6"><\/path><\/svg>Übernahme<\/button>/.test(band(h))
  && /<svg class="fz-pfeil"[^>]*><path d="M9 14 4 9l5-5M4 9h10\.5a5\.5 5\.5 0 0 1 0 11H11"><\/path><\/svg>Rückgabe<\/button>/.test(band(h)) && !EMOJI.test(band(h));
describe("n°15 · onglets Übernahme / Rückgabe dans l'app MA", () => {
  it("palette : l'onglet actif porte class=\"on\" et la flèche au trait, sans ➡ / ↩", () => { expect(paletteTabs(sheet(true))).toBe(true); });
  it("Dispo (sans palette) : ➡ / ↩ inchangés", () => { expect(band(sheet(false))).toMatch(/class="on"[^<]*>➡/); expect(paletteTabs(sheet(false))).toBe(false); });
  it("les montages MA passent palette (ProfilMaquette, écran MA d'App.jsx) ; FuhrparkBereich non", () => {
    expect(lies("modules/ma-profil/ProfilMaquette.jsx")).toMatch(/<FahrzeugProtokollSheet fahrzeug=\{sheetFz\} fp=\{fp\} wer=\{me\.name \|\| ""\} selbst palette /);
    expect(lies("legacy/App.jsx")).toContain('{sheetFz&&<FahrzeugProtokollSheet palette fahrzeug={sheetFz}');
    expect(lies("modules/fuhrpark/components/FuhrparkBereich.jsx")).not.toMatch(/<FahrzeugProtokollSheet[^>]*\bpalette\b/);
  });
  it("Mutant : emoji remis dans l'onglet palette → ROUGE", () => {
    const h = sheet(true).replace(/<svg class="fz-pfeil"[^>]*><path d="M4 12h15M13 6l6 6-6 6"><\/path><\/svg>Übernahme/, "➡ Übernahme");
    expect(h).not.toBe(sheet(true)); expect(paletteTabs(h)).toBe(false);
  });
});
