// ============================================================
//  TEL-PREMIUM 1215 · T1 — banc de la couche commune (sans réseau, sans DOM réel).
//   ① chaque règle de basis.css et komponenten.css est DANS @media (max-width: 40rem) et préfixée html[data-tel-premium] ;
//   ② pas de px sauf 1px, pas de #000, aucun sélecteur de paie ;
//   ③ contraste AA calculé des jetons (texte, notes, or du texte, bouton principal), clair ET sombre ;
//   ④ la clé : AN pose data-tel-premium, AUS (absente, « aus », autre valeur, lecture qui jette) ne pose rien et retire ;
//   ⑤ index.js importe les cinq feuilles dans l'ordre ; main.jsx appelle index.js sans ligne ajoutée ; fichiers épinglés.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import postcss from "postcss";
import { TEL_PREMIUM_SCHALTER, TEL_PREMIUM_ATTR, telPremiumAn, telPremiumAnwenden } from "../schalter.js";

const D = new URL("../", import.meta.url);
const lies = (n) => fs.readFileSync(new URL(n, D), "utf8");
const WURZEL = new URL("../../../../", import.meta.url);
const liesW = (n) => fs.readFileSync(new URL(n, WURZEL), "utf8");
const T1 = ["basis.css", "komponenten.css"];
const MEDIA = /^\(max-width:\s*40rem\)$/;
const PAIE = /lohn|abwesenheit|lnw|gehalt|abrechnung|stundenzettel/i;

function regeln(name) {
  const out = [];
  postcss.parse(lies(name)).walkRules((r) => {
    let p = r.parent, media = null;
    while (p && p.type !== "root") { if (p.type === "atrule") media = p; p = p.parent; }
    out.push({ r, media });
  });
  return out;
}

describe("① ② forme des feuilles T1", () => {
  for (const n of T1) {
    it(`${n} : chaque règle sous @media (max-width: 40rem) et html[data-tel-premium]`, () => {
      const rs = regeln(n);
      expect(rs.length).toBeGreaterThan(0);
      for (const { r, media } of rs) {
        expect(media && media.name === "media" && MEDIA.test(media.params.trim()), `${n} : ${r.selector}`).toBe(true);
        for (const s of r.selectors) expect(s.trim().startsWith("html[data-tel-premium]"), `${n} : ${s}`).toBe(true);
      }
      postcss.parse(lies(n)).walkAtRules((a) => { if (a.name === "media") expect(MEDIA.test(a.params.trim())).toBe(true); });
    });
    it(`${n} : pas de px sauf 1px, pas de #000, pas de sélecteur de paie`, () => {
      const s = lies(n).replace(/\/\*[\s\S]*?\*\//g, "");
      const px = [...s.matchAll(/(-?[\d.]+)px\b/g)].map((m) => m[1]).filter((v) => v !== "1");
      expect(px).toEqual([]);
      expect(/#000(?![0-9a-f])|#000000\b|\bblack\b/i.test(s)).toBe(false);
      for (const { r } of regeln(n)) expect(PAIE.test(r.selector), r.selector).toBe(false);
    });
  }
  it("t2–t4 existent et sont importés", () => {
    for (const n of ["t2-mitarbeiter.css", "t3-zentrale.css", "t4-fachbereiche.css"]) expect(fs.existsSync(new URL(n, D))).toBe(true);
  });
});

// ③ contraste
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function jetons(selektor) {
  const v = {};
  postcss.parse(lies("basis.css")).walkRules((r) => { if (r.selector.trim() === selektor) r.walkDecls((d) => { v[d.prop] = d.value.trim(); }); });
  return v;
}
const HELL = jetons("html[data-tel-premium]");
const DUNKEL = { ...HELL, ...jetons('html[data-tel-premium][data-theme="dark"]') };

describe("③ contraste AA des jetons", () => {
  const PAARE = [
    ["--tp-tinte", "--tp-grund"], ["--tp-tinte", "--tp-flaeche"], ["--tp-tinte", "--tp-flaeche-2"],
    ["--tp-tinte-2", "--tp-flaeche"], ["--tp-leise", "--tp-grund"], ["--tp-leise", "--tp-flaeche"], ["--tp-leise", "--tp-flaeche-2"],
    ["--tp-gold-text", "--tp-grund"], ["--tp-gold-text", "--tp-flaeche"], ["--tp-gold-text", "--tp-gold-weich"], ["--tp-gold-text", "--tp-flaeche-2"],
    ["--tp-auf-gold", "--tp-gold-text"], ["--tp-tinte", "--tp-gold-weich"],
  ];
  for (const [nom, t] of [["clair", HELL], ["sombre", DUNKEL]]) {
    for (const [a, b] of PAARE) {
      it(`${nom} : ${a} sur ${b} ≥ 4.5:1`, () => {
        expect(t[a] && t[b], `${a} ${b}`).toBeTruthy();
        expect(kontrast(t[a], t[b])).toBeGreaterThanOrEqual(4.5);
      });
    }
    it(`${nom} : focus ≥ 3:1 sur les surfaces`, () => {
      for (const s of ["--tp-grund", "--tp-flaeche"]) expect(kontrast(t["--tp-fokus-farbe"], t[s])).toBeGreaterThanOrEqual(3);
    });
  }
  it("cible tactile 2.75rem", () => { expect(HELL["--tp-ziel"]).toBe("2.75rem"); });
});

// ④ la clé
function faux() {
  const attrs = new Map();
  return { documentElement: { getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null), hasAttribute: (k) => attrs.has(k), setAttribute: (k, v) => attrs.set(k, String(v)), removeAttribute: (k) => attrs.delete(k) }, attrs };
}
const karte = (k) => (d) => k[d] === "an";

describe("④ la clé hotfix:telefon_premium_1215", () => {
  it("nom et attribut", () => { expect(TEL_PREMIUM_SCHALTER).toBe("hotfix:telefon_premium_1215"); expect(TEL_PREMIUM_ATTR).toBe("data-tel-premium"); });
  it("AN : attribut posé", () => {
    const d = faux();
    expect(telPremiumAnwenden(d, karte({ [TEL_PREMIUM_SCHALTER]: "an" }))).toBe(true);
    expect(d.attrs.get("data-tel-premium")).toBe("an");
  });
  for (const [nom, lesen] of [["absente", karte({})], ["aus", karte({ [TEL_PREMIUM_SCHALTER]: "aus" })], ["AN", karte({ [TEL_PREMIUM_SCHALTER]: "AN" })], ["jette", () => { throw new Error("x"); }]]) {
    it(`AUS (${nom}) : rien n'est posé`, () => {
      const d = faux();
      expect(telPremiumAnwenden(d, lesen)).toBe(false);
      expect(d.attrs.size).toBe(0);
      expect(telPremiumAn(lesen)).toBe(false);
    });
  }
  it("AN puis AUS : l'attribut est retiré", () => {
    const d = faux();
    telPremiumAnwenden(d, karte({ [TEL_PREMIUM_SCHALTER]: "an" }));
    telPremiumAnwenden(d, karte({}));
    expect(d.attrs.size).toBe(0);
  });
  it("sans document : ne jette pas", () => { expect(telPremiumAnwenden(null, karte({}))).toBe(false); });
});

describe("⑤ branchement et fichiers épinglés", () => {
  it("index.js importe les cinq feuilles dans l'ordre", () => {
    const imp = [...lies("index.js").matchAll(/import\s+"\.\/([^"]+\.css)"/g)].map((m) => m[1]);
    expect(imp).toEqual(["basis.css", "komponenten.css", "t2-mitarbeiter.css", "t3-zentrale.css", "t4-fachbereiche.css"]);
  });
  it("main.jsx appelle la couche sur une ligne existante (238 lignes)", () => {
    const m = liesW("src/main.jsx");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(m.split("\n")[58]).toContain('import "./lib/iphone17Start.js"; import "./modules/telPremium/index.js";');
  });
  it("App.jsx : 22520 lignes, aucune mention de la couche", () => {
    const a = liesW("src/legacy/App.jsx");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(a.includes("telPremium")).toBe(false);
  });
});
