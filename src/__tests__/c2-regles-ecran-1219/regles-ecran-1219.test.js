// ============================================================
//  C2-REGLES-ECRAN (I158, compte 2, 19.12.2026) — BANC PERMANENT des règles d'écran du Chef sur le code du compte 2.
//  Périmètre : les fichiers src/ que `git log --author=COMPTE2 --name-only` nomme, encore présents ; les chemins de paie
//  sont ÉCARTÉS PAR LEUR NOM AVANT toute lecture (LOHN ci-dessous) — ce banc n'ouvre aucun fichier de paie.
//  Les lignes jugées sont celles que `git blame` attribue à COMPTE2 (une ligne d'un autre auteur dans un fichier touché
//  par le compte 2 n'est pas à lui : elle est comptée à part, « hérité », dans le rapport, jamais corrigée ici).
//  Règles :
//   1. aucun `<select` ;                                         (source + DOM rendu)
//   2. aucun px sauf 1px (JSX, styles en ligne, CSS) ;            (source + attribut style rendu)
//   3. « Std. », jamais « h » ;                                   (source : chaînes ; rendu : innerText)
//   4. aucune date ISO affichée (TT.MM.JJJJ) ;                    (rendu : innerText)
//   5. allemand ; « nicht gemessen » / « nicht gelesen » quand une donnée manque (rendu : pas de undefined/null/NaN,
//      pas de « Invalid Date », pas de 0 € à la place d'un manque, pas de phrase française ou anglaise) ;
//   6. aucun lookbehind (« ( ? < ! » ou « ( ? < = », sans espaces) ;                   (source)
//   7. aucun montant, motif d'absence, ville ou autre personne dans un texte destiné au MA (rendu, profil Mitarbeiter).
//  La règle 8 (pas de repli sur la Kopie) est à I159 : ce banc n'y touche pas.
//  SCÈNE : la BUEHNE d'I132 (src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js), lue comme TEXTE et
//  reprise telle quelle (importer un .test.js rejouerait son banc) : 16 scènes, porte appTor remplie, sans réseau, horloge
//  figée. Ici TOUTES les clés V2 lues par src/ sont à « an » (les écrans du compte 2 se montrent), 3 profils × 390/1280.
//  Contre-épreuves : chaque règle est mutée (ligne de source ou nœud injecté dans la page) → le contrôle doit rougir.
//  REGELN_SONDE=<fichier> : écrit les constats au lieu d'échouer (pour le rapport).
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../styles.js";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";
import { anzeigeDatum } from "../../modules/v2/zeit/anzeigeDatum.js";

const WURZEL = process.cwd();
const I132 = "src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js";
const UHR = new Date("2026-12-18T10:00:00Z");
const BREITEN = [390, 1280];
const PROFILE = {
  "Büro": { role: "disposition", drole: "chefin" },
  "Disponent": { role: "disposition", drole: "einsatzleiter" },
  "Mitarbeiter": { role: "mitarbeiter", drole: "mitarbeiter" },
};
// I130f (rebase sur 4a74b6a282) : la règle 4 passe par DEUX clés AUS, toutes deux dans la tête — fix:datum_anzeige_1219
// (I146c 944d4625f9, ansicht/datumAnzeige.js → zeit/anzeigeDatum.js : V2Tafel « Stand », PilotBranche « Gemessen an ») et
// fix:lage_voll_datum_1219 (n1-stand/02, SELBST côté C1 : V2LageVoll l.56 « Stand »). Le rendu les met à « an » ; AUS, la date ISO
// revient (contre-épreuve « les 2 clés de date » ci-dessous).
export const DATUM_SCHLUESSEL = ["fix:datum_anzeige_1219", "fix:lage_voll_datum_1219"];
const SZENEN = ["lage", "terrainLeitung", "lageVoll", "wochenplan", "dossier", "vergleich", "krise", "selbst", "ueberwachung", "stadt", "terrainMa", "ergebnis", "mz", "mzMa", "pilot", "pilotProfil"];

// Chemins de paie : JAMAIS ouverts. Le filtre s'applique au NOM, avant toute lecture.
export const LOHN = /(^|\/)(lohn[^/]*|AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$|\/modules\/lohn\/|\/lib\/lohn|(^|\/)lohnsaetze/i;

/** Les sources du compte 2 encore présentes (hors tests, hors JSON, hors paie). */
export function c2Dateien() {
  const out = execFileSync("git", ["log", "--author=COMPTE2", "--name-only", "--format="], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 << 20 });
  return [...new Set(out.split("\n").map((s) => s.trim()).filter(Boolean))]
    .filter((d) => d.startsWith("src/") && !LOHN.test(d))
    .filter((d) => /\.(m?js|jsx|css)$/.test(d) && !/__tests__\/|\.test\./.test(d))
    .filter((d) => fs.existsSync(path.join(WURZEL, d)))
    .sort();
}

/** Les lignes d'un fichier, chacune avec son auteur (git blame). */
export function blame(datei) {
  const out = execFileSync("git", ["blame", "--line-porcelain", "--", datei], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 << 20 });
  const zeilen = []; let autor = null;
  for (const l of out.split("\n")) {
    if (l.startsWith("author ")) autor = l.slice(7);
    else if (l.startsWith("\t")) zeilen.push({ nr: zeilen.length + 1, autor, text: l.slice(1) });
  }
  return zeilen;
}

const kommentar = (t) => /^\s*(\/\/|\*|\/\*)/.test(t);
/** Contrôle d'UNE ligne de source (règles 1, 2, 3, 6). Rend la liste des règles violées. */
export function zeilePruefen(text) {
  if (kommentar(text)) return [];
  const t = text.replace(/\/\/.*$/, (m) => (/["'`]/.test(m) ? m : ""));   // fin de ligne commentée (hors chaîne contenant //)
  const e = [];
  if (/<select\b/.test(t)) e.push("R1 <select>");
  for (const m of t.match(/\b\d*\.?\d+px\b/g) || []) if (!/^(?:0*1|1\.0*)px$/.test(m)) e.push(`R2 ${m}`);
  // R3 : une chaîne qui AFFICHE un nombre suivi de « h » ; une clé interne (key: "24h", { "24h": …}, === "24h") n'est pas affichée
  const ohneSchluessel = t.replace(/\bkey:\s*(["'`])[^"'`\n]*\1/g, "key:_").replace(/(["'`])\d+h\1\s*:/g, "_:").replace(/[!=]?==?\s*(["'`])\d+h\1/g, "==_").replace(/(["'`])\d+h\1\s*[!=]==?/g, "_==");
  if (/["'`>]\s*\d+(?:[,.]\d+)?\s?h\b(?!["'`]\s*[:\]])|\$\{[^}]+\}\s?h\b/.test(ohneSchluessel)) e.push("R3 unité « h »");
  if (/\(\?<[!=]/.test(t)) e.push("R6 lookbehind");
  return e;
}

// ---------- règles du rendu (innerText) ----------
const MOTIF = /\b(krank\w*|urlaub\w*|AU-?Bescheinigung|Arbeitsunfähig\w*|Elternzeit|Kur|Sonderurlaub|unbezahlt\w*|Freistellung|Mutterschutz)\b/i;
const STADT = /\b(Berlin|Hamburg|München|Köln|Frankfurt|Stuttgart|Düsseldorf|Leipzig|Dortmund|Essen|Bremen|Dresden|Hannover|Nürnberg|Duisburg|Bochum|Wuppertal|Bielefeld|Bonn|Münster|Mannheim|Karlsruhe|Augsburg|Wiesbaden|Mainz|Kassel|Erfurt|Magdeburg|Rostock|Potsdam|Halle|Kiel|Lübeck|Regensburg|Freiburg|Würzburg|Ulm|Heidelberg|Darmstadt|Saarbrücken)\b/;
const ANDERE = /\bMA-(?!T\b)[A-Z0-9]+\b/;
// marqueurs d'une langue autre que l'allemand (mots-outils sans homographe allemand courant)
const FRANZ = /\b(le|les|une|est|avec|pour|dans|sans|aucun|aucune|pas de|n'est|c'est|donnée|données|clé|écran|chargement)\b/i;
const ENGL = /\b(the|and|with|loading|error|not measured|not read|missing|unknown|please|click|save|cancel)\b/i;

/** Contrôle d'un texte rendu (règles 3, 4, 5 ; 7 si `ma`). */
export function textPruefen(text, { ma = false } = {}) {
  const e = [];
  const h = text.match(/\b\d+(?:[,.]\d+)?\s?h\b/g); if (h) e.push(`R3 « h » : ${[...new Set(h)].slice(0, 3).join(", ")}`);
  const std = text.match(/\bStd\b(?!\.)/g); if (std) e.push("R3 « Std » sans point");
  const iso = text.match(/\b\d{4}-\d\d-\d\d\b/); if (iso) e.push(`R4 date ISO : « ${text.slice(Math.max(0, iso.index - 50), iso.index + 20).replace(/\s+/g, " ")} »`);
  const leer = text.match(/\b(undefined|null|NaN|Infinity)\b|\[object Object\]|Invalid Date/g); if (leer) e.push(`R5 donnée manquante affichée : ${[...new Set(leer)].join(", ")}`);
  if (/(^|[^\d,.])0(?:,0+)?\s?€/.test(text)) e.push("R5 0 € au lieu de « nicht gemessen »");
  const f = text.match(FRANZ); if (f) e.push(`R5 français : « ${f[0]} »`);
  const en = text.match(ENGL); if (en) e.push(`R5 anglais : « ${en[0]} »`);
  if (ma) {
    if (/€|\bEUR\b/.test(text)) e.push("R7 montant");
    const m = text.match(MOTIF); if (m) e.push(`R7 motif d'absence « ${m[0]} »`);
    const s = text.match(STADT); if (s) e.push(`R7 ville « ${s[0]} »`);
    const a = text.match(ANDERE); if (a) e.push(`R7 autre personne « ${a[0]} »`);
  }
  return e;
}

/** Contrôle du DOM de #wurzel (règles 1, 2) — exécuté dans la page. */
const domPruefen = () => {
  const z = document.getElementById("wurzel"); const e = [];
  if (z.querySelector("select")) e.push("R1 <select> rendu");
  for (const el of z.querySelectorAll("[style]")) for (const x of el.getAttribute("style").match(/\d*\.?\d+px/g) || []) if (x !== "1px") e.push(`R2 px en ligne ${x} : ${el.tagName.toLowerCase()}`);
  return { e, text: z.innerText, knoten: z.getElementsByTagName("*").length };
};

// ---------- la scène d'I132, reprise comme texte ----------
export function buehne() {
  const q = fs.readFileSync(path.join(WURZEL, I132), "utf8");
  const a = q.indexOf("const BUEHNE = `"); const b = q.indexOf("\n`;", a);
  if (a < 0 || b < 0) throw new Error(`BUEHNE introuvable dans ${I132}`);
  // le corps est un gabarit sans ${…} : on le rend tel que JS le lit (les \` deviennent `)
  // eslint-disable-next-line no-new-func
  let quelle = new Function(`return \`${q.slice(a + "const BUEHNE = `".length, b)}\n\`;`)();
  quelle = quelle.replace(/^import \{ ([A-Za-z0-9_]+) \} from "(src\/modules\/v2\/[^"]+)";$/gm, (z, name, datei) => (fs.existsSync(path.join(WURZEL, datei)) ? z : `const ${name} = () => null;`));
  if (!fs.existsSync(path.join(WURZEL, "src/modules/v2/kern/appTor.js"))) quelle = quelle.replace(/^.*\/\/ TOR-PORTE$/gm, "");
  return quelle;
}

/** Toutes les clés V2 lues par src/ (hors tests, hors paie : le filtre de nom passe AVANT la lecture). */
export function v2Schluessel() {
  const s = new Set();
  const gehen = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name); const rel = path.relative(WURZEL, p).split(path.sep).join("/");
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") gehen(p); continue; }
      if (!/\.(m?js|jsx)$/.test(e.name) || /\.test\./.test(e.name) || LOHN.test(rel)) continue;
      for (const m of fs.readFileSync(p, "utf8").matchAll(/concept:v2_[a-z0-9_]*[a-z0-9]/g)) s.add(m[0]);
    }
  };
  gehen(path.join(WURZEL, "src"));
  for (const k of fs.readFileSync(path.join(WURZEL, I132), "utf8").match(/"[a-z0-9_]+_12\d\d"/g) || []) s.add(`concept:v2_${k.slice(1, -1)}`);
  return [...s].sort();
}

// Constats du rendu qui ne sont PAS du compte 2 (ligne d'un autre auteur, clé d'avant le compte 2 : la corriger ici
// changerait l'app clés c2 AUS). Nommés un par un, avec leur origine et leur patch ; chacun doit encore se produire
// (sinon on le retire d'ici).
// I130f : l'ancien hérité V2LageVoll.jsx:56 « {q.stand} » est corrigé dans la tête par n1-stand/02 (fix:lage_voll_datum_1219,
// SELBST) → l'entrée et besoins/I158/V2LageVoll-stand-datum.patch sont SANS OBJET (voir besoins/I158/LISEZ-MOI.md).
export const GEERBT = [];
const geerbt = (x) => GEERBT.some((g) => g.muster.test(x));

let B = null;
const STAND = { quelle: [], geerbt: [], dateien: [], render: [], stoer: [], leer: [] };

async function seite(breite) {
  const ctx = await B.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1, timezoneId: "Europe/Berlin", locale: "de-DE" });
  await ctx.clock.setFixedTime(UHR);
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage(); const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html lang="de" data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\nhtml,body{margin:0}#wurzel{padding:1rem}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: B.skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}

beforeAll(async () => {
  // 1) les sources
  STAND.dateien = c2Dateien();
  for (const d of STAND.dateien) for (const z of blame(d)) {
    const e = zeilePruefen(z.text); if (!e.length) continue;
    (z.autor === "COMPTE2" ? STAND.quelle : STAND.geerbt).push(`${d}:${z.nr} · ${e.join(" ; ")}${z.autor === "COMPTE2" ? "" : ` · ${z.autor}`}`);
  }
  // 2) le rendu
  const c = await chromiumOeffnen();
  if (!c.browser) { B = { grund: c.grund }; return; }
  B = { browser: c.browser, skript: await buendeln(buehne()) };
  const karte = { ...Object.fromEntries(v2Schluessel().map((k) => [k, "an"])), ...Object.fromEntries(DATUM_SCHLUESSEL.map((k) => [k, "an"])) };
  for (const breite of BREITEN) {
    const page = await seite(breite);
    for (const [profil, akteur] of Object.entries(PROFILE)) for (const szene of SZENEN) {
      const wo = `${profil} · ${szene} · ${breite}`;
      await page.evaluate(([s, k, a]) => window.__zeigen(s, k, a), [szene, karte, akteur]);
      await page.waitForTimeout(120);
      const r = await page.evaluate(domPruefen);
      if (!r.knoten) STAND.leer.push(wo);
      for (const x of [...r.e, ...textPruefen(r.text, { ma: profil === "Mitarbeiter" })]) STAND.render.push(`${wo} · ${x}`);
    }
    for (const x of page.fehler) STAND.stoer.push(`${breite} · erreur : ${x}`);
    for (const x of page.anfragen) STAND.stoer.push(`${breite} · réseau : ${x}`);
    await page.context().close();
  }
  if (process.env.REGELN_SONDE) fs.writeFileSync(process.env.REGELN_SONDE, JSON.stringify(STAND, null, 1));
}, 900000);
afterAll(async () => { if (B && B.browser) await B.browser.close(); });

const sonde = process.env.REGELN_SONDE;
describe("C2-REGLES-ECRAN · les règles d'écran du Chef sur le code du compte 2 (sources + rendu Chromium)", () => {
  it("périmètre : ≥ 100 sources du compte 2, aucune de paie, chacune lue par blame", () => {
    expect(STAND.dateien.length).toBeGreaterThanOrEqual(100);
    expect(STAND.dateien.filter((d) => LOHN.test(d))).toEqual([]);
  });

  it("sources (lignes du compte 2) : ni <select>, ni px ≠ 1px, ni « h » affiché, ni lookbehind", () => {
    if (!sonde) expect(STAND.quelle).toEqual([]);
  });

  it("rendu (toutes les clés V2 « an », 3 profils × 16 scènes × 390/1280) : la scène pose des nœuds, sans réseau", () => {
    if (!B.browser) return void console.warn(`Chromium absent : ${B.grund}`);
    expect(B.skript.startsWith("window.__buendelFehler")).toBe(false);
    expect(STAND.stoer.filter((x) => / réseau : /.test(x))).toEqual([]);
    // au moins 12 scènes non vides par profil de bureau
    expect(SZENEN.filter((s) => !STAND.leer.includes(`Büro · ${s} · 1280`)).length).toBeGreaterThanOrEqual(12);
  });

  it("rendu : règles 1 à 5 et 7 respectées partout", () => {
    if (!B.browser) return;
    if (!sonde) expect(STAND.render.filter((x) => !geerbt(x))).toEqual([]);
  });

  it("hérités (hors compte 2) : chacun nommé, avec son patch, et encore observé", () => {
    if (!B.browser) return;
    for (const g of GEERBT) {
      expect(fs.existsSync(path.join(WURZEL, g.patch)), g.patch).toBe(true);
      expect(STAND.render.some((x) => g.muster.test(x)), g.herkunft).toBe(true);
    }
  });

  it("correctif R4 (I158) : anzeigeDatum écrit TT.MM.JJJJ, l'instant à l'heure de Berlin, le manque « nicht gelesen »", () => {
    expect(anzeigeDatum("2026-12-18")).toBe("18.12.2026");
    expect(anzeigeDatum("2026-12-18 21:50 UTC")).toBe("18.12.2026, 22:50");
    expect(anzeigeDatum("2026-07-01T08:05:00Z")).toBe("01.07.2026, 10:05");
    expect(anzeigeDatum("Stand 2026-12-18 21:50")).toBe("Stand 18.12.2026 21:50");
    expect(anzeigeDatum(null)).toBe("nicht gelesen");
    expect(anzeigeDatum("")).toBe("nicht gelesen");
    expect(textPruefen(anzeigeDatum("Recette R17: alle grün · Stand abc, 2026-12-18 21:50 UTC"))).toEqual([]);
  });

  it("les 2 clés de date (I146c fix:datum_anzeige_1219, n1-stand/02 fix:lage_voll_datum_1219) : AN → aucune date ISO ; AUS → la date ISO revient (contre-épreuve)", async () => {
    if (!B.browser) return;
    const page = await seite(1280);
    const v2 = Object.fromEntries(v2Schluessel().map((k) => [k, "an"]));
    const r4 = async (szene, karte) => {
      await page.evaluate(([s, k, a]) => window.__zeigen(s, k, a), [szene, karte, PROFILE["Büro"]]);
      await page.waitForTimeout(120);
      const r = await page.evaluate(domPruefen);
      return textPruefen(r.text).filter((x) => x.startsWith("R4"));
    };
    const an = { ...v2, ...Object.fromEntries(DATUM_SCHLUESSEL.map((k) => [k, "an"])) };
    for (const szene of ["lageVoll", "pilot"]) expect(await r4(szene, an), `AN · ${szene}`).toEqual([]);
    expect((await r4("lageVoll", { ...an, "fix:lage_voll_datum_1219": "aus" })).length, "lageVoll sans fix:lage_voll_datum_1219").toBeGreaterThan(0);
    expect(await r4("lageVoll", { ...an, "fix:datum_anzeige_1219": "aus" }), "lageVoll ne dépend pas de fix:datum_anzeige_1219").toEqual([]);
    expect((await r4("pilot", { ...an, "fix:datum_anzeige_1219": "aus" })).length, "pilot sans fix:datum_anzeige_1219").toBeGreaterThan(0);
    await page.context().close();
  }, 120000);

  // ---------- contre-épreuves : une mutation par règle doit rougir ----------
  it("contre-épreuves source (R1, R2, R3, R6) : la ligne mutée est vue", () => {
    expect(zeilePruefen('  return <select value={x}>')).toContain("R1 <select>");
    expect(zeilePruefen('  style={{ padding: "12px" }}').some((x) => x.startsWith("R2"))).toBe(true);
    expect(zeilePruefen('.x{margin:2px 0}').some((x) => x.startsWith("R2"))).toBe(true);
    expect(zeilePruefen('.x{border:1px solid}')).toEqual([]);
    expect(zeilePruefen('  const t = `${n} h`;')).toContain("R3 unité « h »");
    expect(zeilePruefen('  label: "8 h",')).toContain("R3 unité « h »");
    expect(zeilePruefen('  if (k === "24h") return 1;')).toEqual([]);
    expect(zeilePruefen('  if (k === "jetzt") k = "24h";')).toEqual([]);
    expect(zeilePruefen('  const r = /(?' + '<!a)b/;')).toContain("R6 lookbehind");
    expect(zeilePruefen('  const r = /(?' + '<=a)b/;')).toContain("R6 lookbehind");
  });

  it("contre-épreuves texte (R3, R4, R5, R7) : le texte muté est vu", () => {
    const gut = "Woche 51 · 8 Std. · 18.12.2026 · nicht gemessen";
    expect(textPruefen(gut, { ma: true })).toEqual([]);
    expect(textPruefen("Dauer 8 h").some((x) => x.startsWith("R3"))).toBe(true);
    expect(textPruefen("Dauer 8 Std").some((x) => x.startsWith("R3"))).toBe(true);
    expect(textPruefen("Stand 2026-12-18").some((x) => x.startsWith("R4"))).toBe(true);
    expect(textPruefen("Wert: undefined").some((x) => x.startsWith("R5"))).toBe(true);
    expect(textPruefen("Kosten 0 €").some((x) => x.startsWith("R5"))).toBe(true);
    expect(textPruefen("aucune donnée").some((x) => x.startsWith("R5"))).toBe(true);
    expect(textPruefen("Loading the plan").some((x) => x.startsWith("R5"))).toBe(true);
    expect(textPruefen("Lohn 120 €", { ma: true }).some((x) => x === "R7 montant")).toBe(true);
    expect(textPruefen("abwesend (krank)", { ma: true }).some((x) => x.startsWith("R7 motif"))).toBe(true);
    expect(textPruefen("Einsatz in Köln", { ma: true }).some((x) => x.startsWith("R7 ville"))).toBe(true);
    expect(textPruefen("mit MA-K", { ma: true }).some((x) => x.startsWith("R7 autre"))).toBe(true);
  });

  it("contre-épreuves rendu (R1 à R5, R7) : un nœud muté injecté dans la vraie scène rougit", async () => {
    if (!B.browser) return;
    const page = await seite(1280);
    await page.evaluate(([k, a]) => window.__zeigen("mzMa", k, a), [Object.fromEntries(v2Schluessel().map((k) => [k, "an"])), PROFILE.Mitarbeiter]);
    await page.waitForTimeout(120);
    const vorher = await page.evaluate(domPruefen);
    const MUT = [
      ["R1", "<select><option>a</option></select>"],
      ["R2", '<div style="padding:12px">x</div>'],
      ["R3", "<p>Dauer 8 h</p>"],
      ["R4", "<p>Stand 2026-12-18</p>"],
      ["R5", "<p>Soll: undefined</p>"],
      ["R5", "<p>aucune donnée</p>"],
      ["R7", "<p>Einsatz in Köln mit MA-K, 120 €</p>"],
    ];
    for (const [regel, html] of MUT) {
      const r = await page.evaluate((hh) => { const n = document.createElement("div"); n.id = "__mut"; n.innerHTML = hh; document.getElementById("wurzel").append(n); return null; }, html);
      expect(r).toBe(null);
      const nach = await page.evaluate(domPruefen);
      const alle = [...nach.e, ...textPruefen(nach.text, { ma: true })];
      const vor = [...vorher.e, ...textPruefen(vorher.text, { ma: true })];
      expect(alle.filter((x) => x.startsWith(regel) && !vor.includes(x)).length, `${regel} : ${html}`).toBeGreaterThan(0);
      await page.evaluate(() => document.getElementById("__mut").remove());
    }
    await page.context().close();
  }, 120000);
});
