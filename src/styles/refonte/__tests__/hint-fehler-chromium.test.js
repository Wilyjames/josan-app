// ============================================================
//  M9 (29.11.2026) — LE MESSAGE D'ERREUR `.hint.rot` RESTE UNE ERREUR SOUS LES RACINES DE LA REFONTE material.js,
//  dans Chromium (feuille de la maison entière : styles.js, qui porte la refonte — material.js et hintFehler.js — ;
//  police Inter de public/fonts (woff2 en data: URL, témoin qu'elle est appliquée) ; montage commun de la coordination :
//  .app-bg > .shell > aside.side + main.main > .content > le VRAI conteneur de la racine).
//  Hier, material.js:131 (`R .hint{background:transparent;border:1px dashed …;color:var(--rfm-leise)}`, 0,3,0) écrasait
//  `.hint.rot` de styles.js:5321-5322 (0,2,0) : sous .shell .mat-mod, .shell .mat-verf et .shell .rf-kraft, « … ist Pflicht »
//  s'affichait en gris pointillé, comme une note (rgb(95,102,114) sur transparent, cadre 1px dashed).
//  Le banc ROUGIT si, pour CHAQUE racine (et Material-QR intégrée dans Material), en clair et en sombre, au pouce 390
//  et au bureau 1280 :
//   ① une `.hint.rot` (posée dans la racine, dans une .modal de la racine, celle du VRAI ZahlFeld après une saisie
//      illisible et, sous .rf-kraft, les FeldFehler du VRAI dialogue stellvertretend) n'a pas la couleur, le fond, les
//      quatre bordures et la graisse d'une `.hint.rot` HORS racine, dans le même document ; ce témoin hors racine porte
//      lui-même les valeurs de styles.js (C.red, C.redSoft ; #E39A96, #2E1616 en sombre) ;
//   ② une `.hint` de note ne garde pas son cadre `1px dashed` de la refonte (et son fond transparent) ;
//   ③ garde statique : hintFehler.js est branché dans REFONTE_CSS, borné à `R .hint.rot`, reprend les déclarations
//      de styles.js:5321-5322, et ses sélecteurs battent material.js:131 (≥ 0,4,0 ; sombre ≥ 0,5,0).
//  BANC_BILDER=<dossier> : une capture du conteneur par contexte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css, C } from "../../../styles.js";
import { REFONTE_CSS } from "../index.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const BILDER = process.env.BANC_BILDER || "";
// les feuilles que les composants des racines importent (Vite les charge avec eux ; l'assembleur les laisse vides) :
// Kraftstoff (belegWahl, belegKommentar, belegDatei) et Material (verlustHint, VerlustMelden.jsx)
const FEUILLEN = [...["belegWahl.css", "belegKommentar.css", "belegDatei.css"].map((f) => `src/modules/kraftstoff/components/${f}`), "src/modules/material/components/verlustHint.css"]
  .map((f) => path.join(process.cwd(), f)).filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, "utf8")).join("\n");
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";   // comme index.html:43 : la police de l'application
// public/fonts/inter.css tel quel ; ses deux woff2 servis par une route Playwright (le reste du réseau est coupé)
const SCHRIFT_HOST = "http://banc-schrift.invalid";
const INTER = lies("public/fonts/inter.css").replace(/url\('\/fonts\//g, `url('${SCHRIFT_HOST}/fonts/`);

// les racines de material.js:20, lues dans le fichier (si la liste change, le banc suit)
const RACINES = JSON.parse(lies("src/styles/refonte/material.js").match(/const RACINES = (\[[^\]]*\]);/)[1]);
// le conteneur réel de chaque racine : App.jsx:15039 (.rf-kraft, Kraftstoff), :15613 (.mat-mod, Material),
// MaterialVerfolgung.jsx:839 (.ln-mgmt.mat-verf, Material-QR seule, App.jsx:15406, ou intégrée dans Material, :15758)
const CONTENEURS = [
  { name: "rf-kraft", auf: '<div data-anker="fuel" class="rf-kraft">', zu: "</div>", echt: true },
  { name: "mat-mod", auf: '<div data-anker="material" class="mat-mod">', zu: "</div>" },
  { name: "mat-verf", auf: '<div data-anker="matverfolgung" class="ln-mgmt mat-verf" data-qr-zentrale="ja">', zu: "</div>" },
  { name: "mat-mod>mat-verf", auf: '<div data-anker="material" class="mat-mod"><div data-anker="matverfolgung" class="ln-mgmt mat-verf">', zu: "</div></div>" },
];
const KONTEXTE = [
  { name: "pouce", breite: 390, hoehe: 844, pouce: true },
  { name: "bureau", breite: 1280, hoehe: 1000, pouce: false },
  { name: "pouce-sombre", breite: 390, hoehe: 844, pouce: true, dunkel: true },
  { name: "bureau-sombre", breite: 1280, hoehe: 1000, pouce: false, dunkel: true },
];

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import ZahlFeld from "src/components/ZahlFeld.jsx";
import { BelegStellvertretendDialog } from "src/modules/kraftstoff/components/BelegStellvertretend.jsx";
window.__zeigen = (echt) => {
  createRoot(document.getElementById("wurzel-zahl")).render(h("label", { className: "lbl" }, "Menge", h(ZahlFeld, { className: "inp", "data-z": "1", min: "0", defaultValue: 2 })));
  if (!echt) return;
  const tx = { id: "tx-a", anfrageId: "an-a", maId: "ma-a", betrag: 40, createdAt: "2026-11-20T08:00:00.000Z" };
  createRoot(document.getElementById("wurzel-dialog")).render(h(BelegStellvertretendDialog, { a: { id: "an-a", maId: "ma-a", name: "Probe Fahrer", status: "ausgezahlt", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z", transaktion: tx, beleg: { id: "b-a", transaktionId: "tx-a", status: "fehlt" } } }));
};
`;

// L'assembleur des bancs kraftstoff (kommentar-label), imports DYNAMIQUES laissés hors du paquet : le rendu ne les appelle jamais.
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".hint-fehler-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, { name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    }));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

const rgb = (hex) => { const h = hex.replace("#", ""); return `rgb(${[0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(", ")})`; };

/** Le conteneur, sa .hint.rot directe, une .modal avec .hint.rot et .hint de note, le ZahlFeld ; le témoin HORS racine. */
async function messen(r, k) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (x) => x.abort());
  await ctx.route((u) => u.href.startsWith(SCHRIFT_HOST + "/fonts/"), (x) => x.fulfill({ contentType: "font/woff2",   // posée en dernier : elle passe avant l'abandon
    body: fs.readFileSync(path.join(process.cwd(), "public/fonts", path.basename(new URL(x.request().url()).pathname))) }));
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  const innen = `<div class="hint rot" role="alert" data-m="direct">Rückgabe ohne Ausgabe</div>
    <div class="hint" data-m="note">Hinweis</div>
    <div class="modal-bg" style="position:static"><div class="modal"><div class="modal-b"><div class="hint rot" role="alert" data-m="modal">Grund ist Pflicht</div><div class="hint" data-m="note-modal">Hinweis</div></div></div></div>
    <div id="wurzel-zahl"></div>${r.echt ? '<div id="wurzel-dialog"></div>' : ""}`;
  const zeugen = `<div class="hors"><div class="hint rot" id="ref-rot">Zeuge</div><div class="hint" id="ref-note">Zeuge</div></div>`;
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${INTER}\n${css}\n${SCHRIFT}\n${FEUILLEN}</style></head>`
    + `<body><div class="app-bg"><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content">${zeugen}${r.auf}${innen}${r.zu}</div></main></div></div></body></html>`);
  await page.evaluate(async () => { await document.fonts.load("600 16px Inter"); await document.fonts.ready; });
  await page.addScriptTag({ content: skript });
  await page.evaluate((e) => window.__zeigen(e), !!r.echt);
  const zahl = page.locator('[data-z="1"]');
  await zahl.fill("abc"); await zahl.blur();
  await page.locator(".zahl-feld-fehler").waitFor();
  if (r.echt) {   // les FeldFehler du dépôt stellvertretend (datei, eingang, begruendung : « … ist Pflicht »)
    await page.locator('[data-feld="belegBetrag"]').fill("40,00");
    await page.locator('[data-knopf="bestaetigen"]').click();
    await page.locator("[data-fehler]").first().waitFor();
  }
  const m = await page.evaluate(() => {
    const lesen = (x) => { const cs = getComputedStyle(x);
      return { farbe: cs.color, fond: cs.backgroundColor, gras: cs.fontWeight,
        rand: ["Top", "Right", "Bottom", "Left"].map((s) => `${cs[`border${s}Width`]} ${cs[`border${s}Style`]}${cs[`border${s}Style`] === "none" ? "" : " " + cs[`border${s}Color`]}`) }; };
    const racine = (x) => x.closest(".rf-kraft,.mat-mod,.mat-verf");
    const alle = [...document.querySelectorAll(".hint")].filter((x) => racine(x) && !x.closest(".hors"));
    // témoin Inter : une face Inter chargée, et le texte d'erreur rendu en Inter plus large/étroit qu'en repli système
    const probe = (fam) => { const sp = document.createElement("span"); sp.textContent = "Datei (Foto oder PDF) ist Pflicht"; sp.style.cssText = `font:600 16px ${fam};position:absolute;white-space:nowrap`; document.body.append(sp); const w = sp.getBoundingClientRect().width; sp.remove(); return w; };
    const ersteRot = document.querySelector(".content .rf-kraft .hint.rot, .content .mat-mod .hint.rot, .content .mat-verf .hint.rot");
    return {
      inter: { geladen: [...document.fonts].some((f) => f.family.replace(/['"]/g, "") === "Inter" && f.status === "loaded"), check: document.fonts.check("600 16px Inter"),
        familie: getComputedStyle(ersteRot).fontFamily, breiteInter: probe("Inter, monospace"), breiteRepli: probe("monospace") },
      ref: lesen(document.getElementById("ref-rot")), refNote: lesen(document.getElementById("ref-note")),
      rot: alle.filter((x) => x.matches(".hint.rot")).map((x) => ({ wo: x.dataset.m || x.dataset.fehler || x.className, ...lesen(x) })),
      noten: alle.filter((x) => x.matches(".hint[data-m^=note]")).map((x) => ({ wo: x.dataset.m, ...lesen(x) })),
    };
  });
  if (BILDER) {
    fs.mkdirSync(BILDER, { recursive: true });
    await page.locator(".content").screenshot({ path: path.join(BILDER, `${r.name.replace(">", "-in-")}-${k.name}-${k.breite}.png`) });
  }
  await ctx.close();
  return { ...m, fehler };
}

const MESSUNGEN = new Map();
const gemessen = (r, k) => { const s = `${r.name}|${k.name}`; if (!MESSUNGEN.has(s)) MESSUNGEN.set(s, messen(r, k)); return MESSUNGEN.get(s); };

describe("①② .hint.rot = l'erreur de styles.js sous chaque racine ; .hint de note = pointillé de la refonte", () => {
  for (const r of CONTENEURS) {
    for (const k of KONTEXTE) {
      const wo = `.shell … .${r.name} ${k.name} ${k.breite}`;
      it(`① ${wo} : .hint.rot porte couleur, fond, bordures et graisse d'erreur`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await gemessen(r, k);
        expect(m.fehler).toEqual([]);
        // témoin Inter : la police de l'application est chargée et appliquée (pas de Times ni de repli)
        expect(m.inter.geladen && m.inter.check, "Inter chargée depuis public/fonts").toBe(true);
        expect(m.inter.familie, "la .hint.rot hérite de var(--jf)").toMatch(/^"?'?Inter/);
        expect(Math.abs(m.inter.breiteInter - m.inter.breiteRepli), "Inter rendue (largeur différente du repli)").toBeGreaterThan(5);
        // le témoin hors racine porte bien la règle de styles.js:5321-5322
        expect(m.ref.farbe, "témoin hors racine : couleur").toBe(k.dunkel ? rgb("#E39A96") : rgb(C.red));
        expect(m.ref.fond, "témoin hors racine : fond").toBe(k.dunkel ? rgb("#2E1616") : rgb(C.redSoft));
        expect(m.ref.rand, "témoin hors racine : seule la barre gauche").toEqual(["0px none", "0px none", "0px none", `3px solid ${k.dunkel ? rgb("#E39A96") : rgb(C.red)}`]);
        const erwartet = [r.echt ? 6 : 3];   // direct, .modal, ZahlFeld (+ datei, eingang, begruendung du vrai dialogue)
        expect(m.rot.length, `${wo} : nombre de .hint.rot rendues`).toBe(erwartet[0]);
        for (const x of m.rot) {
          const w = `${wo} [${x.wo}]`;
          expect(x.farbe, `${w} : couleur (hier gris de note)`).toBe(m.ref.farbe);
          expect(x.fond, `${w} : fond (hier transparent)`).toBe(m.ref.fond);
          expect(x.rand, `${w} : bordures (hier cadre 1px dashed)`).toEqual(m.ref.rand);
          expect(x.gras, `${w} : graisse`).toBe(m.ref.gras);
        }
      }, 90000);
      it(`② ${wo} : la .hint de note garde le cadre 1px dashed`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await gemessen(r, k);
        expect(m.refNote.rand[0], "témoin : hors racine, la note n'a pas de cadre").toBe("0px none");
        expect(m.noten.length).toBe(2);
        for (const x of m.noten) {
          for (const seite of x.rand) expect(seite, `${wo} [${x.wo}] : cadre de note`).toMatch(k.pouce ? /^0px / : /^1px dashed /);   // 25.12.2026, ordre du Chef : au téléphone une note est un texte calme, sans cadre ni fond (telefonBuero1225.js)
          expect(x.fond, `${wo} [${x.wo}] : fond de note`).toBe("rgba(0, 0, 0, 0)");
        }
      }, 90000);
    }
  }
});

// la spécificité (a,b,c) d'un sélecteur simple de ces feuilles (ni :is, ni :not, ni :where)
const spez = (sel) => {
  const s = sel.replace(/::?[a-z-]+(\([^)]*\))?/g, (p) => (p.startsWith("::") ? " " : ".x"));
  return [(s.match(/#[\w-]+/g) || []).length, (s.match(/\.[\w-]+|\[[^\]]+\]/g) || []).length, (s.replace(/\[[^\]]+\]/g, "").match(/(^|[\s>+~])[a-z][\w-]*/gi) || []).length];
};
const groesser = (a, b) => a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2] > b[2];
const regeln = (feuille) => [...feuille.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((x) => ({ sel: x[1].split(",").map((s) => s.trim()), dekl: x[2].trim() }));

describe("③ garde statique", () => {
  it("hintFehler.js : branché dans REFONTE_CSS, borné à R .hint.rot, déclarations de styles.js:5321-5322, plus fort que material.js:131", async () => {
    const rel = "src/styles/refonte/hintFehler.js";
    expect(fs.existsSync(path.join(process.cwd(), rel)), `${rel} existe`).toBe(true);
    const { REFONTE_HINT_FEHLER_CSS: F } = await import("../hintFehler.js");
    const [hell, dunkel, ...rest] = regeln(F);
    expect(rest, "deux règles seulement").toEqual([]);
    expect(hell.sel).toEqual(RACINES.map((r) => `${r} .hint.rot`));
    expect(dunkel.sel).toEqual(RACINES.map((r) => `[data-theme=dark] ${r} .hint.rot`));
    // les déclarations d'erreur de styles.js, EXACTEMENT (lues dans la feuille compilée de la maison)
    const quelleHell = css.match(/(?:^|[}\n])\.hint\.rot\{([^}]*)\}/)[1];
    const quelleDunkel = css.match(/\[data-theme=dark\] \.hint\.rot\{([^}]*)\}/)[1];
    expect(quelleHell).toBe(`background:${C.redSoft};color:${C.red};border-left:3px solid ${C.red};font-weight:600`);
    expect(hell.dekl, "clair : border:0 (le cadre de material.js:131) puis les déclarations de styles.js:5321").toBe(`border:0;${quelleHell}`);
    expect(dunkel.dekl, "sombre : les déclarations de styles.js:5322").toBe(quelleDunkel);
    // plus fort que la note de material.js:131 (R .hint, 0,3,0), en clair et en sombre
    const { REFONTE_MATERIAL_CSS: M } = await import("../material.js");
    const note = regeln(M).find((x) => x.sel[0] === `${RACINES[0]} .hint`);
    expect(note && note.dekl, "material.js:131 pose toujours la note pointillée").toMatch(/border:1px dashed/);
    for (const s of note.sel) expect(spez(s)).toEqual([0, 3, 0]);
    for (const s of hell.sel) { expect(spez(s)).toEqual([0, 4, 0]); expect(groesser(spez(s), [0, 3, 0])).toBe(true); }
    for (const s of dunkel.sel) { expect(spez(s)).toEqual([0, 5, 0]); expect(groesser(spez(s), spez(hell.sel[0]))).toBe(true); }
    // branché : dans REFONTE_CSS (donc dans la feuille de la maison), après material.js
    for (const r of RACINES) {
      const stelle = (sel) => REFONTE_CSS.search(new RegExp(`(^|[,}\\n])${sel.replace(/[.[\]=]/g, "\\$&")}[,{]`));   // sélecteur entier, dans une liste ou seul
      expect(stelle(`${r} .hint`), `${r} .hint (material.js:131) dans REFONTE_CSS`).toBeGreaterThan(-1);
      expect(stelle(`${r} .hint.rot`), `${r} .hint.rot dans REFONTE_CSS, après material.js:131`).toBeGreaterThan(stelle(`${r} .hint`));
      expect(css).toContain(`[data-theme=dark] ${r} .hint.rot`);
    }
    expect(lies("src/styles.js"), "styles.js ne connaît pas hintFehler").not.toMatch(/hintFehler|HINT_FEHLER/);
  });
});
