// ============================================================
//  LA LISTE DES PRÉFIXES NE DOIT PAS PRENDRE DU RETARD SUR LE CODE.
//
//  08.08 : « 🟠 74 Schlüssel außerhalb des Schemas » — le miroir local, le
//  journal d'erreurs et le jeton de session. Corrigé, puis figé par un banc
//  (praefixe.test.js) qui gèle les clés OBSERVÉES ce jour-là.
//
//  13.09, en production : « 🟠 1 Schlüssel außerhalb des Schemas —
//  josan:anzeige ». Le banc du 08.08 ne pouvait pas le voir : une photo ne
//  vieillit pas avec le code. La clé est née le 12.09 avec le réglage
//  d'affichage par appareil ; personne n'est passé par la liste. Cinq
//  semaines plus tard, c'est l'écran d'un utilisateur qui l'a dit.
//
//  Ce banc-ci ne gèle rien : il LIT le code source, relève chaque clé que
//  l'app écrit ou lit elle-même dans le `localStorage`, et exige qu'elle
//  tombe sous un préfixe admis. Le jour où un magasin nouveau apparaît sans
//  passer par `ERLAUBTE_PREFIXE`, le rouge tombe ici, avant la production.
//
//  Ce qu'il ne sait pas lire, il le DIT au lieu de le passer sous silence :
//  une clé calculée à l'exécution (`localStorage.getItem(key)`) reste
//  illisible d'ici, et la liste `DYNAMISCHE_STELLEN` la nomme une fois pour
//  toutes. Un endroit dynamique de plus, et le banc rouge aussi : c'est
//  volontaire — il faut alors le regarder à la main, pas l'ignorer.
// ============================================================
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ERLAUBTE_PREFIXE, LEGACY_PREFIXE, diagnoseDaten } from "../sammler.js";
import { diagnose } from "../../../lib/diagnose.js";
import { UI_LOKAL_KEY } from "../../../lib/ui-schrift.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

/** Tout le code de l'app — les bancs eux-mêmes ne comptent pas. */
function quellDateien(dir, aus = []) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name !== "__tests__" && name !== "__mocks__" && name !== "node_modules")
        quellDateien(p, aus);
    } else if (/\.(js|jsx|mjs|ts|tsx)$/.test(name) && !/\.test\.[jt]sx?$/.test(name)) {
      aus.push(p);
    }
  }
  return aus;
}

const ZUGRIFF = /localStorage\s*\.\s*(?:setItem|getItem|removeItem)\s*\(\s*([^,)\n]+)/g;
const LITERAL = /^\s*(?:"([^"]*)"|'([^']*)'|`([^`$]*))/;
const BEZEICHNER = /^([A-Za-z_$][\w$]*)\s*(?:\(|\+|$)/;

/** La valeur d'un `const NAME = …` du même fichier, telle qu'écrite. */
function konstante(text, name) {
  const m = text.match(new RegExp(`(?:const|let|var)\\s+${name}\\s*=\\s*([^;\\n]+)`));
  return m ? m[1] : null;
}

/** ============================================================
 *  UN SEUL SAUT D'IMPORT — et pourquoi il a fallu l'écrire.
 *
 *  13.09.2026 : les trois clés de l'appareil ont été rassemblées dans
 *  `lib/geraete-schluessel.js`, pour qu'un seul fichier les nomme. Ce banc,
 *  qui ne savait lire qu'un `const` du MÊME fichier, a aussitôt rendu trois
 *  clés « illisibles » — c'est-à-dire qu'il a cessé de les contrôler, en
 *  silence, au moment précis où elles bougeaient. Les inscrire parmi les
 *  accès dynamiques aurait éteint la lampe au lieu de la réparer.
 *  ============================================================ */
function konstanteAusImport(text, name, datei) {
  const re = /import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(text))) {
    const genannt = m[1].split(",").map((s) => s.trim().split(/\s+as\s+/)[0].trim());
    if (!genannt.includes(name)) continue;
    if (!m[2].startsWith(".")) continue;           // un paquet externe, pas notre code
    const ziel = path.resolve(path.dirname(datei), m[2]);
    let quelle;
    try { quelle = readFileSync(ziel, "utf8"); } catch { continue; }
    const wert = konstante(quelle, name);
    if (wert) return wert;
  }
  return null;
}

/**
 * Rend la clé — ou le début de clé — qu'un accès écrit vraiment.
 * `null` quand elle ne se lit pas d'ici : c'est une réponse, pas un trou.
 */
function loeseAuf(ausdruck, text, datei) {
  let a = String(ausdruck).trim();
  for (let runde = 0; runde < 4; runde++) {
    const lit = a.match(LITERAL);
    if (lit) return lit[1] ?? lit[2] ?? lit[3];
    const id = a.match(BEZEICHNER);
    if (!id) return null;
    const wert = konstante(text, id[1]) || konstanteAusImport(text, id[1], datei);
    if (!wert) return null;
    const pfeil = wert.match(/=>\s*(.+)$/);   // `const f = (x) => "praefix:" + x`
    a = (pfeil ? pfeil[1] : wert).trim();
  }
  return null;
}

/** Les clés que l'app écrit elle-même, relevées dans le code source. */
function selbstGeschriebeneSchluessel() {
  const gefunden = new Map();   // clé → où
  const dynamisch = new Set();
  for (const datei of quellDateien(SRC)) {
    const text = readFileSync(datei, "utf8");
    const wo = path.relative(SRC, datei).split(path.sep).join("/");
    let m;
    ZUGRIFF.lastIndex = 0;
    while ((m = ZUGRIFF.exec(text))) {
      const schluessel = loeseAuf(m[1], text, datei);
      if (schluessel == null) dynamisch.add(`${wo}  ${m[1].trim()}`);
      else if (!gefunden.has(schluessel)) gefunden.set(schluessel, wo);
    }
  }
  return { gefunden, dynamisch: [...dynamisch].sort() };
}

// Les accès dont la clé se décide à l'exécution. Lus un par un le 13.09 :
// `k` parcourt des clés DÉJÀ présentes (vidage du cache, inventaire de
// l'écran Diagnose), `key` est le paramètre des helpers génériques de
// storage.js, qui ne servent que des clés du KV (state:, plan:, app:, …).
// Aucun d'eux n'invente un magasin nouveau.
const DYNAMISCHE_STELLEN = [
  "legacy/App.jsx  k",
  // 08.10.2026 · chaîne 14, clause 480 : regardé à la main : `sGetPraefix`
  // (storage.js) LIT `localStorage.getItem(k)` pour des clefs qu'il vient
  // d'énumérer dans localStorage même, filtrées par le préfixe demandé. Il
  // n'écrit rien et ne fabrique aucun nom : aucune clef neuve ne peut en
  // sortir.
  "lib/storage.js  k",
  "lib/storage.js  key",
  // 01.10.2026 · L6 — regardé à la main : `platteLesen`, `platteSchreiben` et
  // `platteLoeschen` ne reçoivent que les trois clés UNTERWEGS_* de
  // lib/geraete-schluessel.js, toutes sous le préfixe admis « unterwegs: ».
  "lib/unterwegs-mappe.js  key",
  "modules/diagnose/components/DiagnoseView.jsx  k",
];

describe("Le contrôle des clés suit le code, pas une photo", () => {
  it("chaque clé que l'app écrit elle-même tombe sous un préfixe admis", () => {
    const { gefunden } = selbstGeschriebeneSchluessel();
    expect(gefunden.size, "le relevé n'a rien trouvé — le banc ne prouve alors rien")
      .toBeGreaterThan(5);
    const hors = [...gefunden.entries()]
      .filter(([k]) => !ERLAUBTE_PREFIXE.some((p) => k.startsWith(p)))
      .map(([k, wo]) => `${k}  (${wo})`);
    expect(hors, "l'app écrit ces clés et son propre contrôle les dénonce ;"
      + " ajoute-les à ERLAUBTE_PREFIXE — surtout pas l'inverse").toEqual([]);
  });

  it("aucun accès illisible de plus qu'on n'en a regardé à la main", () => {
    const { dynamisch } = selbstGeschriebeneSchluessel();
    expect(dynamisch, "une clé calculée de plus : lis-la, puis inscris-la ici")
      .toEqual(DYNAMISCHE_STELLEN);
  });

  it("le réglage d'affichage de l'appareil est admis (13.09)", () => {
    expect(ERLAUBTE_PREFIXE.some((p) => UI_LOKAL_KEY.startsWith(p)),
      `${UI_LOKAL_KEY} manque à la liste`).toBe(true);
  });

  it("et le contrôle redevient vert là où il criait", () => {
    const d = diagnoseDaten({ schluessel: ["spiegel:app:ui", "diag:errors", UI_LOKAL_KEY] });
    const b = (diagnose(d).befunde || []).find((x) => x.pruefung === "schluessel");
    expect(b.schwere, `il criait « ${b.text} : ${b.betroffen.join(", ")} »`).toBe("hinweis");
  });

  it("`josan:anzeige` n'est pas non plus de l'ancien format à migrer", () => {
    // `josan_` (souligné) est l'ancien monde ; `josan:` (deux-points) est le
    // nouveau. Les confondre enverrait migrer un réglage tout neuf.
    expect(LEGACY_PREFIXE.some((p) => UI_LOKAL_KEY.startsWith(p))).toBe(false);
    expect(diagnoseDaten({ schluessel: [UI_LOKAL_KEY] }).legacySchluessel).toEqual([]);
  });
});
