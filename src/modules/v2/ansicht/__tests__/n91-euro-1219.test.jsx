// ============================================================
//  N91 · fix:n91_euro_1219 (AUS par défaut) — ① le formateur ② AUS = octet (or tiré de l'état d'avant le lot, 5 écrans)
//  ③ AN : « 480,00 € » partout ④ contre-épreuve : AN ≠ AUS ⑤ sources (liste fermée) ⑥ fiche. Aucune paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, beforeAll } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { EURO_SCHALTER, PREIS_FEHLT, euroAn, euroText, euroSigniert, preisText, euroImText } from "../euro1219.js";
import { ausgabe } from "./n91-euro/_ausgabe.jsx";

const WURZEL = path.resolve(__dirname, "../../../../..");
// Or CALCULÉ À L'EXÉCUTION (aucun fichier figé) : le rendu du code d'AVANT le lot (merge-base avec l'essai, worktree temporaire).
// Référence absente ou rendu impossible → le banc est ROUGE (NON PROUVÉ), jamais vert par défaut.
let GOLD = null;
function goldBerechnen() {
  const git = (...a) => execFileSync("git", a, { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 }).trim();
  let basis;
  // Base = le PARENT du commit qui ajoute euro1219.js (le plus ancien). Jamais AUS contre AUS : si la base porte déjà euro1219.js → NON PROUVÉ.
  try {
    const ajouts = git("log", "--diff-filter=A", "--format=%H", "HEAD", "--", "src/modules/v2/ansicht/euro1219.js").split("\n").filter(Boolean);
    if (!ajouts.length) throw new Error("kein Ajout");
    basis = git("rev-parse", `${ajouts[ajouts.length - 1]}^`);
  } catch { throw new Error("NON PROUVÉ : commit d'ajout de euro1219.js ou son parent introuvable (clone superficiel ? git fetch --unshallow)"); }
  let schonDa = true;
  try { git("cat-file", "-e", `${basis}:src/modules/v2/ansicht/euro1219.js`); } catch { schonDa = false; }
  if (schonDa) throw new Error("NON PROUVÉ : la base contient déjà euro1219.js (AUS contre AUS)");
  const wt = fs.mkdtempSync(path.join(os.tmpdir(), "n91-basis-"));
  try {
    git("worktree", "add", "-q", "--detach", wt, basis);
    fs.symlinkSync(path.join(WURZEL, "node_modules"), path.join(wt, "node_modules"));
    const dir = path.join(wt, "src/modules/v2/ansicht/__tests__/n91-euro");
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(path.join(WURZEL, "src/modules/v2/ansicht/__tests__/n91-euro/_ausgabe.jsx"), path.join(dir, "_ausgabe.jsx"));
    fs.writeFileSync(path.join(dir, "_dump.test.jsx"), 'import { it } from "vitest"; import fs from "node:fs"; import { ausgabe } from "./_ausgabe.jsx";\nit("dump", () => { fs.writeFileSync(process.env.DUMP_OUT, JSON.stringify(ausgabe())); });\n');
    const out = path.join(wt, "gold.json");
    execFileSync("node", ["node_modules/.bin/vitest", "run", "src/modules/v2/ansicht/__tests__/n91-euro/_dump.test.jsx", "--maxWorkers=1"], { cwd: wt, env: { ...process.env, DUMP_OUT: out }, stdio: "pipe", timeout: 240000 });
    return JSON.parse(fs.readFileSync(out, "utf8"));
  } finally {
    try { git("worktree", "remove", "--force", wt); } catch { /* dossier temporaire */ }
  }
}
beforeAll(() => { GOLD = goldBerechnen(); }, 300000);
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const NB = "\u00a0";
afterEach(() => schalterLeserSetzen(null));
const mit = (v) => schalterLeserSetzen(() => (v === undefined ? {} : { [EURO_SCHALTER]: v }));
const alleEuro = (a) => JSON.stringify(a).match(/[0-9.,]+[ \u00a0]?€/g) || [];

describe("① le formateur v2", () => {
  it("480 → « 480,00 € » (espace insécable), milliers au point, 2 décimales, négatif avec −", () => {
    expect(euroText(480)).toBe(`480,00${NB}€`);
    expect(euroText(1234.5)).toBe(`1.234,50${NB}€`);
    expect(euroText(1234567.891)).toBe(`1.234.567,89${NB}€`);
    expect(euroText(0)).toBe(`0,00${NB}€`);
    expect(euroText(-12)).toBe(`−12,00${NB}€`);
    expect(euroText("70")).toBe(`70,00${NB}€`);
    expect(euroSigniert(160)).toBe(`+160,00${NB}€`);
    expect(euroSigniert(-160)).toBe(`−160,00${NB}€`);
  });
  it("absent ou illisible : null (jamais 0 € inventé) ; un prix absent : « Preis nicht festgelegt »", () => {
    for (const x of [null, undefined, "", "abc", NaN, Infinity, true]) { expect(euroText(x)).toBeNull(); expect(preisText(x)).toBe("Preis nicht festgelegt"); }
    expect(PREIS_FEHLT).toBe("Preis nicht festgelegt");
    expect(preisText(0)).toBe(`0,00${NB}€`);
    expect(euroSigniert(null)).toBeNull();
  });
  it("euroImText : phrases des moteurs ; déjà formé = inchangé ; AUS = le texte lui-même", () => {
    const an = () => ({ [EURO_SCHALTER]: "an" });
    const f = (t) => euroImText(t, (k) => an()[k] === "an");
    expect(f("ab 320 € für A+B")).toBe(`ab 320,00${NB}€ für A+B`);
    expect(f("P2 liegt +145 € über")).toBe(`P2 liegt +145,00${NB}€ über`);
    expect(f("Bett C: 70 € statt 1.055 €")).toBe(`Bett C: 70,00${NB}€ statt 1.055,00${NB}€`);
    expect(f(`schon 55,00${NB}€`)).toBe(`schon 55,00${NB}€`);
    expect(f("48 Std., kein Betrag")).toBe("48 Std., kein Betrag");
    expect(euroImText("ab 320 € für A+B", () => false)).toBe("ab 320 € für A+B");
    expect(euroImText(42, () => true)).toBe(42);
  });
  it("la clé : seulement la valeur exacte « an » ; lecteur qui lève = AUS", () => {
    expect(euroAn(() => true)).toBe(true);
    expect(euroAn((k) => k === EURO_SCHALTER)).toBe(true);
    expect(euroAn(() => { throw new Error("x"); })).toBe(false);
    expect(euroAn(() => "an")).toBe(false);
    expect(EURO_SCHALTER).toBe("fix:n91_euro_1219");
  });
});

describe("② AUS = l'écran d'avant, à l'octet (clé absente, « aus », « AN », vide, lecteur cassé)", () => {
  for (const [nom, v] of [["absente", undefined], ["aus", "aus"], ["AN majuscules", "AN"], ["vide", ""]]) {
    it(`clé ${nom} : les 5 écrans = or (tiré de l'état d'avant le lot)`, () => {
      mit(v);
      expect(JSON.parse(JSON.stringify(ausgabe()))).toEqual(GOLD);
    });
  }
  it("lecteur qui lève : = or", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(JSON.parse(JSON.stringify(ausgabe()))).toEqual(GOLD);
  });
  it("l'or contient bien des montants sans décimales (la contre-épreuve plus bas n'est pas vide)", () => {
    expect(alleEuro(GOLD).some((s) => /^\d+ €$/.test(s))).toBe(true);
  });
});

describe("③ AN : « 480,00 € »", () => {
  const AN = () => { mit("an"); return ausgabe(); };
  it("chaque montant des 5 écrans est « 1.234,50 € » : virgule, 2 décimales, espace insécable, point des milliers", () => {
    const a = AN();
    const tous = alleEuro(a);
    expect(tous.length).toBeGreaterThan(40);
    // Seule exception (KriseChronik.jsx est gardé « non touché » par sprache-1219) : la ligne de la chronique « Neues Angebot für Bett C: 70 € statt 55 € ».
    const CHRONIK = "Neues Angebot für Bett C: 70 € statt 55 €.";
    expect(a.krise1640).toContain(CHRONIK);
    const ohne = alleEuro({ ...a, krise1640: a.krise1640.replace(CHRONIK, "") });
    for (const s of ohne) expect(s, s).toMatch(new RegExp(`^\\d{1,3}(\\.\\d{3})*,\\d{2}${NB}€$`));
  });
  it("valeurs connues : Krise 480,00 €, +160,00 €, Freigabe 470,00 € ; Rechnungen 1.234,50 € ; Pläne 320,00 €", () => {
    const a = AN();
    expect(a.krise1640).toContain(`480,00${NB}€`);
    expect(a.krise1640).toContain(`+160,00${NB}€`);
    expect(a.krise1640).toContain(`Freigabe 470,00${NB}€ um 10,00${NB}€`);
    expect(a.krise1640).toContain(`Bett C: 70,00${NB}€ statt 55,00${NB}€`);
    expect(a.belastung[0]).toContain(`400,00${NB}€`);
    expect(a.plaene).toContain(`320,00${NB}€`);
    expect(a.rechnungen).toContain(`1.234,50${NB}€`);
    expect(a.rechnungen).toContain(`1.134,50${NB}€`);
  });
  it("rien d'inventé : un montant absent reste « nicht gemessen », jamais 0,00 €", () => {
    const a = AN();
    expect(a.rechnungen).toContain("nicht gemessen");
    const r3 = a.rechnungen.match(/data-rechnung="R-3">.*?<\/li>/)[0];
    expect(r3).not.toMatch(/\d,\d\d|€/);
    expect(r3.match(/nicht gemessen/g).length).toBe(3);
  });
  it("le compte des montants ne change pas (même endroits, seule la forme change)", () => {
    const aus = alleEuro(GOLD).length;
    const an = alleEuro(AN()).length;
    expect(an).toBe(aus);
  });
});

describe("④-bis contre-épreuve de la base", () => {
  it("la base de l'or ne porte pas euro1219.js : l'or n'est pas le rendu du lot", () => {
    expect(GOLD).toBeTruthy();
    mit("an"); expect(ausgabe().krise1640).not.toBe(GOLD.krise1640);
  });
});

describe("④ contre-épreuve : AN ≠ AUS sur chacun des cinq écrans", () => {
  it("krise1640, belastung, plaene, rechnungen : texte différent ; vergleich : total différent", () => {
    mit("an"); const a = ausgabe();
    expect(a.krise1640).not.toBe(GOLD.krise1640);
    expect(a.belastung).not.toEqual(GOLD.belastung);
    expect(a.plaene).not.toBe(GOLD.plaene);
    expect(a.rechnungen).not.toBe(GOLD.rechnungen);
    expect(JSON.stringify(a.vergleich)).not.toBe(JSON.stringify(GOLD.vergleich));
  });
});

const LOT = [
  "src/modules/v2/ansicht/krise/Krise1640.jsx", "src/modules/v2/ansicht/krise/KriseBelastung.jsx",
  "src/modules/v2/ansicht/vergleich.js", "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx", "src/modules/v2/ansicht/rechnungen/RechnungenEcht.jsx",
];
describe("⑤ sources : liste fermée du lot", () => {
  const mod = lies("src/modules/v2/ansicht/euro1219.js");
  it("euro1219.js : n'importe pas lib/format, ni paie ; pas de lookbehind ; pas de px", () => {
    const imports = mod.match(/import[^;]*from\s*"[^"]+"/g) || [];
    expect(imports).toEqual(['import { schalterAn } from "../../../lib/schalterKarte.js"']);
    expect(mod).not.toMatch(/lib\/format/);
    expect(mod).not.toMatch(/\(\?<[!=]/);
    expect(mod).not.toMatch(/\d\s?px\b/);
  });
  it("chaque fichier du lot importe euro1219.js et porte le repère de la clé ; aucun import de paie ; styles.js et App.jsx hors lot", () => {
    for (const p of LOT) {
      const s = lies(p);
      expect(s, p).toMatch(/euro1219\.js/);
      expect(s, p).toContain("n91_euro_1219");
      expect(s, p).not.toMatch(/\(\?<[!=]/);
      for (const m of s.match(/from\s*"[^"]+"/g) || []) expect(m, p).not.toMatch(/lohn/i);
    }
    expect(LOT.some((p) => /styles\.js$|App\.jsx$/.test(p))).toBe(false);
  });
});

describe("⑥ la fiche", () => {
  const fiche = lies("docs/schalter/fix-n91-euro-1219.md");
  it("titre, Profil, Rückweg, Empfehlung: an, Lohn/Projekte, Standardwerte", () => {
    expect(fiche.split("\n")[0]).toMatch(/^# `fix:n91_euro_1219` — /);
    for (const m of ["Profil", "Rückweg", "Empfehlung: an", "Lohn/Projekte : manuell, auf Wunsch des Chefs", "Standardwerte", "Preis nicht festgelegt"]) expect(fiche).toContain(m);
  });
});
