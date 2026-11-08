// Contrastes des feuilles refonte (groupe c) : filets de champ, indicateurs de focus, deux textes.
// Chaque couleur est lue dans la feuille (jeton local, clair et sombre) ; les jetons de la maison
// viennent de tokens.js (clair) et des valeurs sombres de styles.js.
import { describe, it, expect } from "vitest";
import { C } from "../../tokens.js";
import { REFONTE_ASSISTENZ_CSS } from "../assistenz.js";
import { REFONTE_MATERIAL_CSS } from "../material.js";
import { REFONTE_KOMMUNIKATION_CSS } from "../kommunikation.js";
import { REFONTE_LOGISTIK_CSS } from "../logistik.js";
import { REFONTE_FUHRPARK_CSS } from "../fuhrpark.js";
import { REFONTE_QM_CSS } from "../qm.js";
import { REFONTE_VERWALTUNG_CSS } from "../verwaltung.js";

const MAISON = {
  hell: {
    "--flaeche": C.card, "--flaeche-hoch": C.card, "--flaeche-tief": C.lineSoft, "--grund": C.paper,
    "--linie": C.line, "--linie-weich": C.lineSoft, "--linie-stark": "#E2D9C8",
    "--akzent": C.prim, "--akzent-weich": C.primPale, "--akzent-tx": "#6F5926", "--fokus": C.primDeep,
    "--st-neutral": C.slate, "--st-info": C.blue, "--st-info-fl": "#E7EEF6",
    // fond du champ de la maison (.inp, rgba(255,255,255,.95) sur blanc)
    "--maison-inp": "#FFFFFF",
  },
  dunkel: {
    "--flaeche": "#1B222D", "--flaeche-hoch": "#232C39", "--flaeche-tief": "#161C26", "--grund": "#141922",
    "--linie": "#28323F", "--linie-weich": "#242E3B", "--linie-stark": "#3A4656",
    "--akzent": C.primSoft, "--akzent-weich": "#26221A", "--akzent-tx": C.primSoft, "--fokus": C.primSoft,
    "--st-neutral": "#9AA4B2", "--st-info": "#9CC0EA", "--st-info-fl": "#16212E",
    // fond du champ de la maison en sombre (rgba(21,27,36,.95) sur la carte)
    "--maison-inp": "#151B24",
  },
};

/** Les règles « sélecteur{corps} » d'une feuille (les blocs @media sont aplatis). */
const regeln = (css) => {
  const out = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  const ohne = css.replace(/\/\*[\s\S]*?\*\//g, "");
  while ((m = re.exec(ohne))) out.push({ sel: m[1].trim(), body: m[2] });
  return out;
};

/** Les jetons --x posés par la feuille, séparés clair / sombre. */
const jetons = (css) => {
  const t = { hell: {}, dunkel: {} };
  for (const { sel, body } of regeln(css)) {
    const theme = sel.includes("[data-theme=dark]") ? "dunkel" : "hell";
    for (const d of body.split(";")) {
      const m = d.match(/^\s*(--[\w-]+)\s*:\s*(.+?)\s*$/);
      if (m) t[theme][m[1]] = m[2];
    }
  }
  return t;
};

/** Les deux arguments de couleur de « color-mix(in srgb,A P%,B) », coupés à la virgule de premier niveau. */
const mischung = (v) => {
  const m = v.match(/^color-mix\(in srgb,\s*([\s\S]+)\)$/);
  if (!m) return null;
  let tiefe = 0, i = 0;
  for (; i < m[1].length; i++) {
    const c = m[1][i];
    if (c === "(") tiefe++;
    else if (c === ")") tiefe--;
    else if (c === "," && tiefe === 0) break;
  }
  const a = m[1].slice(0, i).trim().match(/^([\s\S]+?)\s+(\d+(?:\.\d+)?)%$/);
  if (!a) return null;
  return { a: a[1], p: +a[2] / 100, b: m[1].slice(i + 1).trim() };
};
const hex2 = (h) => {
  const f = h.replace("#", "");
  const g = f.length === 3 ? f.split("").map((c) => c + c).join("") : f;
  return [0, 2, 4].map((i) => parseInt(g.slice(i, i + 2), 16));
};
/** color-mix en srgb : interpolation des composantes (la règle CSS Color 5, sans alpha). */
const mischen = (a, b, p) =>
  "#" + hex2(a).map((c, i) => Math.round(c * p + hex2(b)[i] * (1 - p)).toString(16).padStart(2, "0")).join("");

const aufloesen = (wert, lokal, theme, tiefe = 0) => {
  const v = String(wert).trim();
  if (tiefe > 8) throw new Error("boucle " + v);
  const mx = mischung(v);
  if (mx) return mischen(aufloesen(mx.a, lokal, theme, tiefe + 1), aufloesen(mx.b, lokal, theme, tiefe + 1), mx.p);
  const m = v.match(/^var\((--[\w-]+)\)$/);
  if (!m) return v;
  const naechst = (theme === "dunkel" && lokal.dunkel[m[1]]) || lokal.hell[m[1]] || MAISON[theme][m[1]];
  if (!naechst) throw new Error("jeton inconnu " + m[1]);
  return aufloesen(naechst, lokal, theme, tiefe + 1);
};

const lum = (hex) => {
  const h = hex.replace("#", "");
  const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  if (!/^#[0-9a-f]{3,6}$/i.test(a) || !/^#[0-9a-f]{3,6}$/i.test(b)) return 0; // non mesurable = échec
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

/** La valeur d'une propriété dans la dernière règle dont un membre du sélecteur finit par `suffixe`. */
const wert = (css, suffixe, prop) => {
  let gefunden = null;
  for (const { sel, body } of regeln(css)) {
    if (!sel.split(",").some((s) => s.trim().endsWith(suffixe))) continue;
    for (const d of body.split(";")) {
      const i = d.indexOf(":");
      if (i < 0) continue;
      const p = d.slice(0, i).trim();
      const v = d.slice(i + 1).trim();
      if (prop === "border-color" && p === "border") gefunden = v.split(/\s+/).slice(2).join(" ");
      else if (p === prop) gefunden = v;
    }
  }
  if (gefunden == null) throw new Error(`${suffixe} : ${prop} introuvable`);
  return gefunden;
};

const THEMES = ["hell", "dunkel"];

// [feuille, membre de sélecteur, fonds touchés par le filet (champ et surface autour)]
const FELDER = [
  ["assistenz", REFONTE_ASSISTENZ_CSS, ".ja-inp", ["var(--rfa-papier)", "var(--rfa-karte)"]],
  ["assistenz", REFONTE_ASSISTENZ_CSS, ".kat-suche", ["var(--rfa-karte)", "var(--grund)"]],
  ["assistenz", REFONTE_ASSISTENZ_CSS, ".ef-box-f", ["var(--rfa-karte)", "var(--rfa-papier)"]],
  ["material", REFONTE_MATERIAL_CSS, ".kf-lt-b .inp.kf-betrag", ["var(--rfm-karte)", "var(--rfm-warn-fl)"]],
  ["kommunikation", REFONTE_KOMMUNIKATION_CSS, ".rf-komm .inp:not(.jw)", ["var(--rf-k-papier)", "var(--flaeche)"]],
  ["logistik", REFONTE_LOGISTIK_CSS, ".inp", ["var(--maison-inp)", "var(--flaeche)"]],
  ["fuhrpark", REFONTE_FUHRPARK_CSS, ".inp:not(.jw)", ["var(--flaeche)", "var(--rf-fp-offen)"]],
  ["qm", REFONTE_QM_CSS, ".inp:not(.jw):not(.datum-feld)", ["var(--flaeche)", "var(--rf-qm-hell)"]],
  ["qm", REFONTE_QM_CSS, ".nk-inp", ["var(--flaeche)"]],
  ["qm", REFONTE_QM_CSS, ".amp-inp:not(.jw):not(.datum-feld)", ["var(--flaeche)"]],
  ["verwaltung", REFONTE_VERWALTUNG_CSS, ".ma-suche>input[type=search]", ["var(--flaeche)", "var(--grund)"]],
  ["verwaltung", REFONTE_VERWALTUNG_CSS, ".stamm-mitarbeiter .inp", ["var(--flaeche)"]],
  ["verwaltung", REFONTE_VERWALTUNG_CSS, ".rf-verwaltung-konto-feld>input.inp", ["var(--flaeche)"]],
  ["verwaltung", REFONTE_VERWALTUNG_CSS, ".konto-suche .inp", ["var(--flaeche)"]],
  ["verwaltung", REFONTE_VERWALTUNG_CSS, ".stamm-schirm .datum-feld.inp", ["var(--flaeche)"]],
];

// [feuille, membre de sélecteur (focus), fonds autour de l'indicateur]
const FOKUS = [
  ["material", REFONTE_MATERIAL_CSS, ".kf-lt-b .inp.kf-betrag:focus", ["var(--rfm-karte)", "var(--rfm-warn-fl)"]],
  ["qm", REFONTE_QM_CSS, ".inp:not(.jw):not(.datum-feld):focus", ["var(--flaeche)"]],
  ["verwaltung", REFONTE_VERWALTUNG_CSS, ".ma-suche>input[type=search]:focus", ["var(--flaeche)", "var(--grund)"]],
  ["verwaltung", REFONTE_VERWALTUNG_CSS, ".stamm-mitarbeiter .inp:focus", ["var(--flaeche)"]],
  ["verwaltung", REFONTE_VERWALTUNG_CSS, ".rf-verwaltung-konto-feld>input.inp:focus", ["var(--flaeche)"]],
];

// [feuille, membre de sélecteur, fond] : texte ≥ 4,5:1
const TEXTE = [
  ["assistenz", REFONTE_ASSISTENZ_CSS, ".ja-briefing", "var(--rfa-papier)"],
  ["material", REFONTE_MATERIAL_CSS, ".kf-lt-b.frei .lbl", "var(--rfm-warn-fl)"],
];

describe("refonte c · filets de champ ≥ 3:1 (WCAG 1.4.11), clair et sombre", () => {
  for (const [name, css, sel, fonds] of FELDER) for (const theme of THEMES) {
    it(`${name} ${sel} (${theme})`, () => {
      const lokal = jetons(css);
      const rand = aufloesen(wert(css, sel, "border-color"), lokal, theme);
      for (const f of fonds) {
        const g = aufloesen(f, lokal, theme);
        expect(ratio(rand, g), `${rand} sur ${g}`).toBeGreaterThanOrEqual(3);
      }
    });
  }
});

describe("refonte c · indicateur de focus ≥ 3:1, clair et sombre", () => {
  for (const [name, css, sel, fonds] of FOKUS) for (const theme of THEMES) {
    it(`${name} ${sel} (${theme})`, () => {
      const lokal = jetons(css);
      const rand = aufloesen(wert(css, sel, "border-color"), lokal, theme);
      const farben = [rand];
      let schatten = null;
      try { schatten = wert(css, sel, "box-shadow"); } catch { /* pas d anneau */ }
      if (schatten && schatten !== "none") {
        const m = schatten.match(/^0 0 0 \d+px (.+)$/);
        expect(m, `anneau ${schatten}`).toBeTruthy();
        farben.push(aufloesen(m[1], lokal, theme));
      }
      for (const farbe of farben) for (const f of fonds) {
        const g = aufloesen(f, lokal, theme);
        expect(ratio(farbe, g), `${farbe} sur ${g}`).toBeGreaterThanOrEqual(3);
      }
    });
  }
});

describe("refonte c · textes ≥ 4,5:1, clair et sombre", () => {
  for (const [name, css, sel, fond] of TEXTE) for (const theme of THEMES) {
    it(`${name} ${sel} (${theme})`, () => {
      const lokal = jetons(css);
      const farbe = aufloesen(wert(css, sel, "color"), lokal, theme);
      const g = aufloesen(fond, lokal, theme);
      expect(ratio(farbe, g), `${farbe} sur ${g}`).toBeGreaterThanOrEqual(4.5);
    });
  }
});

// Le survol d'un champ (.shell .inp:not(.jw):hover de hautDeGamme.js, 0,6,0, encre 26-28 % transparente,
// ~1,5:1) ne doit pas affaiblir le filet de repos : chaque feuille pose son propre survol, au moins aussi
// fort que le repos sur chaque fond, et ≥ 3:1.
const H = ":hover:not(:disabled):not(:focus)";
describe("refonte c · survol des champs ≥ repos et ≥ 3:1, clair et sombre", () => {
  for (const [name, css, sel, fonds] of FELDER) for (const theme of THEMES) {
    it(`${name} ${sel}${H} (${theme})`, () => {
      const lokal = jetons(css);
      const rand = aufloesen(wert(css, sel, "border-color"), lokal, theme);
      const hover = aufloesen(wert(css, sel + H, "border-color"), lokal, theme);
      for (const f of fonds) {
        const g = aufloesen(f, lokal, theme);
        expect(ratio(hover, g), `${hover} sur ${g}`).toBeGreaterThanOrEqual(3);
        expect(ratio(hover, g), `survol ${hover} vs repos ${rand} sur ${g}`).toBeGreaterThanOrEqual(ratio(rand, g));
      }
    });
  }
});

// La digue (wortlaut-444) : les filets de champ ne posent aucune couleur hors de la palette v32 ;
// ils sont des mélanges de jetons existants.
describe("refonte c · filets de champ sans hex en dur", () => {
  for (const [name, css] of [["assistenz", REFONTE_ASSISTENZ_CSS], ["material", REFONTE_MATERIAL_CSS],
    ["kommunikation", REFONTE_KOMMUNIKATION_CSS], ["logistik", REFONTE_LOGISTIK_CSS], ["fuhrpark", REFONTE_FUHRPARK_CSS],
    ["qm", REFONTE_QM_CSS], ["verwaltung", REFONTE_VERWALTUNG_CSS]]) {
    it(name, () => {
      const lokal = jetons(css);
      const feld = Object.entries({ ...lokal.hell, ...Object.fromEntries(Object.entries(lokal.dunkel).map(([k, v]) => [k + "@d", v])) })
        .filter(([k]) => /-feld(@d)?$/.test(k));
      expect(feld.length).toBeGreaterThan(0);
      for (const [k, v] of feld) expect(v, k).toMatch(/^color-mix\(in srgb,var\(--[\w-]+\) \d+%,var\(--[\w-]+\)\)$/);
    });
  }
});
