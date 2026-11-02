// ============================================================
//  26.10.2026 (WP4) — LA MAISON NE PARLE PLUS QU'ALLEMAND.
//  Décision du propriétaire : fr, en, tr, pl, ro disparaissent. Ce banc tient
//  les deux moitiés du fait : les exports de `i18n.js` sont des identités
//  allemandes (les ~300 appelants n'ont pas bougé), et plus aucun écran ne
//  propose un choix de langue ni ne charge un dictionnaire.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { LANG, LANGS, tt, ttFor, ttSatz, ttSatzFor, activeLocale, setActiveLang, uebersetzungenLaden } from "../i18n.js";

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
/** Le code sans ses commentaires : un commentaire a le droit de raconter l'histoire. */
const code = (p) => lire(p).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");

describe("nur Deutsch · l'API de i18n.js", () => {
  it("la seule langue est l'allemand, les dates se lisent en de-DE", () => {
    expect(LANG).toBe("de");
    expect(LANGS).toEqual([["de", "Deutsch"]]);
    expect(activeLocale()).toBe("de-DE");
  });

  it("tt, ttFor, ttSatz et ttSatzFor rendent le texte tel quel, même pour une langue nommée", () => {
    const phrase = "Diese Woche trägt die Zeitumstellung: {stunden} Stunden (12 % der Tage)";
    for (const l of ["de", "fr", "en", "tr", "pl", "ro", undefined]) {
      expect(ttFor(l, phrase)).toBe(phrase);
      expect(ttSatzFor(l, phrase)).toBe(phrase);
    }
    expect(tt(phrase)).toBe(phrase);
    expect(ttSatz(phrase)).toBe(phrase);
    expect(tt(null)).toBe(null);
    expect(tt(undefined)).toBe(undefined);
    expect(ttFor("fr", "")).toBe("");
  });

  it("setActiveLang ignore l'argument ; uebersetzungenLaden ne charge rien", async () => {
    setActiveLang("fr");
    expect(LANG).toBe("de");
    expect(tt("Hallo")).toBe("Hallo");
    await expect(uebersetzungenLaden("fr")).resolves.toBe(false);
  });
});

describe("nur Deutsch · plus de choix de langue, plus de dictionnaire", () => {
  it("i18n.auto.js n'existe plus et rien ne l'importe", () => {
    expect(fs.existsSync(path.resolve("src/i18n.auto.js"))).toBe(false);
    for (const p of ["src/i18n.js", "src/main.jsx", "src/AuthGate.jsx", "src/legacy/App.jsx", "vite.config.js"])
      expect(lire(p), p).not.toMatch(/import\([^)]*i18n\.auto|from\s+["'][^"']*i18n\.auto/);
  });

  it("l'écran de connexion et le démarrage ne lisent plus aucune langue", () => {
    const gate = code("src/AuthGate.jsx");
    expect(gate).not.toMatch(/LANGS|setActiveLang|langueInitiale|LOGIN_SPRACHE_KEY|sprache-bereit/);
    const main = code("src/main.jsx");
    expect(main).not.toMatch(/uebersetzungenLaden|spracheAmStart|LOGIN_SPRACHE_KEY|lokaleAnzeige/);
    expect(code("index.html")).not.toMatch(/josan_login_lang|b0m\b/);
  });

  it("la coque ne propose plus de sélecteur de langue (entête, connexion, Stammdaten, profil, Erst-Login)", () => {
    const app = code("src/legacy/App.jsx");
    expect(app).not.toMatch(/LANGS\b|setActiveLang|uebersetzungenLaden|sprache-bereit/);
    expect(app).not.toContain("mbt-lang");
    expect(app).not.toContain('className="lang-sel lg-lang');
    expect(app).not.toContain('"Sprache / Language"');
    expect(app).not.toContain("Standard-Sprache");
    expect(app).not.toContain("Sprache der App (Mitarbeiter-Ansicht)");
    expect(app).not.toContain("Deine Sprache");
  });

  it("le profil et la fiche ne réécrivent plus le champ « sprache » (la donnée en base reste intacte)", () => {
    const app = code("src/legacy/App.jsx");
    expect(app).not.toMatch(/updMe\(\{sprache:/);
    expect(app).not.toMatch(/upd\(m\.id,"sprache"/);
    expect(app).not.toMatch(/patch\(\{sprache:/);
  });
});
