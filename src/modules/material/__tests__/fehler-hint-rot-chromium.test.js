// ============================================================
//  M9 (29.11.2026) — LES ERREURS DE MATERIAL SONT DES ERREURS (.hint.rot), PAS DES NOTES (.hint), dans Chromium.
//  Hier, quatre motifs d'erreur étaient posés en `.hint` simple, donc rendus sous les racines de la refonte
//  (material.js:131, `R .hint{… border:1px dashed …}`) comme une note pointillée grise :
//    · MaterialMiete.jsx:300 — `entwurfFehler`, le motif qui bloque « Speichern » (« Die Bezeichnung … fehlt ») ;
//    · MaterialMiete.jsx:193 — `rueckFehler`, le motif qui bloque « Rückgabe bestätigen » ;
//    · MaterialMiete.jsx:205 — `kautionFormFehler`, le motif qui bloque « Kaution erstattet » ;
//    · MaterialScan.jsx:134  — l'échec de la caméra (`role="alert"`, posé dans le catch de getUserMedia).
//  Le banc monte les VRAIS composants (assemblés par rolldown), amenés dans leur état d'erreur par les vrais gestes
//  (ouvrir la saisie ; « Rückgabe bestätigen » et « Kaution erstattet » sur une location qui commence demain ;
//  « Kamera-Scanner öffnen » avec un getUserMedia refusé), dans leurs VRAIS conteneurs :
//    · MaterialMiete : App.jsx:15613 `div.mat-mod[data-anker=material]` (seg « miete », App.jsx:15640) ;
//    · MaterialScan  : MaterialVerfolgung.jsx:839 `div.ln-mgmt.mat-verf` (scan :1712), seule (App.jsx:15406,
//      data-qr-zentrale) ou intégrée dans Material (App.jsx:15758, `.mat-mod > .mat-verf`) ;
//  sous le montage commun `.app-bg > .shell > aside.side.no-print + main.main > .content`, avec la feuille entière de la
//  maison (styles.js, qui porte la refonte et hintFehler.js) et la police Inter de public/fonts (témoin appliqué).
//  Le banc ROUGIT si, en clair et en sombre, au pouce 390 et au bureau 1280 :
//   ① un de ces messages d'erreur n'a pas la couleur, le fond, les quatre bordures et la graisse d'une `.hint.rot`
//      témoin HORS racine (qui porte elle-même les valeurs de styles.js:5321-5322) ;
//   ② son texte n'est pas celui de la source (MIETE_FEHLER, KAUTION_FEHLER, KAMERA_TEXT) — seule la classe change ;
//   ③ une note `.hint` voisine (même formulaire, même fenêtre) perd son cadre `1px dashed` et son fond transparent.
//  BANC_BILDER=<dossier> : une capture par contexte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css, C } from "../../../styles.js";
import { MIETE_FEHLER } from "../miete.js";
import { KAUTION_FEHLER } from "../mieteKaution.js";
import { KAMERA_TEXT } from "../kamera.js";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const BILDER = process.env.BANC_BILDER || "";
// les feuilles que les composants importent (Vite les charge avec eux ; l'assembleur les laisse vides)
const FEUILLEN = ["src/modules/material/components/verlustHint.css"]
  .map((f) => path.join(process.cwd(), f)).filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, "utf8")).join("\n");
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";   // comme index.html:43 : la police de l'application
// public/fonts/inter.css tel quel ; ses woff2 servis par une route Playwright (le reste du réseau est coupé)
const SCHRIFT_HOST = "http://banc-schrift.invalid";
const INTER = lies("public/fonts/inter.css").replace(/url\('\/fonts\//g, `url('${SCHRIFT_HOST}/fonts/`);

const HEUTE = "2026-11-29";
const MIETE_DATEN = [   // deux locations qui commencent après aujourd'hui : le retour et la Kaution « avant le début » sont refusés
  { id: "mi-a", bezeichnung: "Probe-Rüttelplatte", menge: 1, vermieter: { name: "Probe Verleih", kontakt: "" }, baustelle: "Probe-Baustelle",
    beginn: "2026-12-10", rueckgabeGeplant: "2026-12-20", preisArt: "tag", preis: 10, nebenkosten: [] },
  { id: "mi-b", bezeichnung: "Probe-Bauzaun", menge: 1, vermieter: { name: "Probe Verleih", kontakt: "" }, baustelle: "Probe-Baustelle",
    beginn: "2026-12-11", rueckgabeGeplant: "2026-12-21", preisArt: "pauschal", preis: 50, nebenkosten: [{ id: "nk-k", art: "kaution", betrag: 100, notiz: "" }] },
];

// les conteneurs réels (voir l'en-tête) ; `fehler` : les messages d'erreur attendus, repérés SANS leur classe
const CONTENEURS = [
  { name: "miete-mat-mod", was: "miete", auf: '<div data-anker="material" class="mat-mod" data-mat-seg="miete"><div id="wurzel"></div>', zu: "</div>",
    fehler: [
      { wo: "Miete:300 entwurfFehler", sel: '[data-anker="material-miete-formular-fehler"]', text: MIETE_FEHLER.bezeichnung },
      { wo: "Miete:193 rueckFehler", sel: '[data-anker="material-miete-rueckgabe-form"] .hint', text: MIETE_FEHLER.rueckVorBeginn },
      { wo: "Miete:205 kautionFormFehler", sel: '[data-anker="material-miete-kaution-form"] .hint', text: KAUTION_FEHLER.vorBeginn },
    ],
    noten: [   // les notes voisines : la saisie (MaterialMiete.jsx:290) et l'en-tête de la section (:318)
      { wo: "Miete:290 note Kaution", text: "Die Kaution wird hinterlegt und zurückgefordert — sie zählt nicht zu den Kosten." },
      { wo: "Miete:318 note Vermieter", text: "Gemietetes Material gehört dem Vermieter: Preis, Nutzungsdauer und Kosten laufen mit, bis die Rückgabe bestätigt ist." },
    ] },
  { name: "scan-mat-verf", was: "scan", auf: '<div data-anker="matverfolgung" class="ln-mgmt mat-verf" data-qr-zentrale="ja"><div id="wurzel"></div>', zu: "</div>",
    fehler: [{ wo: "Scan:134 kameraFehler", sel: '[data-anker="material.kamera-fehler"]', texte: Object.values(KAMERA_TEXT).map((t) => `${t} (NotAllowedError)`) }],
    noten: [{ wo: "Scan:121 note Kamera-App", text: "Am einfachsten: mit der normalen Kamera-App (iPhone & Android) den QR scannen — sie öffnet die App direkt beim Artikel." }] },
  { name: "scan-mat-mod-in-mat-verf", was: "scan", auf: '<div data-anker="material" class="mat-mod" data-mat-seg="verfolgung"><div data-anker="matverfolgung" class="ln-mgmt mat-verf"><div id="wurzel"></div>', zu: "</div></div>",
    fehler: [{ wo: "Scan:134 kameraFehler", sel: '[data-anker="material.kamera-fehler"]', texte: Object.values(KAMERA_TEXT).map((t) => `${t} (NotAllowedError)`) }],
    noten: [{ wo: "Scan:121 note Kamera-App", text: "Am einfachsten: mit der normalen Kamera-App (iPhone & Android) den QR scannen — sie öffnet die App direkt beim Artikel." }] },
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
import MaterialMiete from "src/modules/material/components/MaterialMiete.jsx";
import MaterialScan from "src/modules/material/components/MaterialScan.jsx";
window.__miete = (miete, jetzt) => {
  createRoot(document.getElementById("wurzel")).render(h(MaterialMiete, { mat: { miete }, weeks: [], stammdaten: null, drole: "master",
    kannSchreiben: true, wer: "Probe", toast: () => {}, jetzt: new Date(jetzt) }));
};
window.__scan = () => {
  // la caméra refusée : l'erreur de l'ACCÈS (getUserMedia), comme un refus de la personne ou du navigateur
  Object.defineProperty(navigator, "mediaDevices", { configurable: true,
    value: { getUserMedia: () => Promise.reject(Object.assign(new Error("verweigert"), { name: "NotAllowedError" })) } });
  createRoot(document.getElementById("wurzel")).render(h(MaterialScan, { inventar: [], onErkannt: () => {}, onClose: () => {}, toast: () => {} }));
};
`;

// L'assembleur des bancs material/kraftstoff (hint-fehler, verlust-hint) : imports DYNAMIQUES laissés hors du paquet.
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".fehler-hint-rot-"));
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

async function messen(r, k) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (x) => x.abort());
  await ctx.route((u) => u.href.startsWith(SCHRIFT_HOST + "/fonts/"), (x) => x.fulfill({ contentType: "font/woff2",   // posée en dernier : elle passe avant l'abandon
    body: fs.readFileSync(path.join(process.cwd(), "public/fonts", path.basename(new URL(x.request().url()).pathname))) }));
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  const zeugen = `<div class="hors"><div class="hint rot" id="ref-rot">Zeuge</div><div class="hint" id="ref-note">Zeuge</div></div>`;
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${INTER}\n${css}\n${SCHRIFT}\n${FEUILLEN}</style></head>`
    + `<body><div class="app-bg"><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content">${zeugen}${r.auf}${r.zu}</div></main></div></div></body></html>`);
  await page.evaluate(async () => { await document.fonts.load("600 16px Inter"); await document.fonts.load("400 16px Inter"); await document.fonts.ready; });
  await page.addScriptTag({ content: skript });
  if (r.was === "miete") {
    await page.evaluate(([d, j]) => window.__miete(d, j), [MIETE_DATEN, `${HEUTE}T10:00:00.000Z`]);
    await page.locator('[data-anker="material-miete-neu"]').click();                                  // la saisie s'ouvre : « Speichern » refusé
    await page.locator('[data-anker="material-miete-karte"]', { hasText: "Probe-Rüttelplatte" }).locator('[data-anker="material-miete-rueckgabe"]').click();
    await page.locator('[data-anker="material-miete-karte"]', { hasText: "Probe-Bauzaun" }).locator('[data-anker="material-miete-kaution-erstatten"]').click();
  } else {
    await page.evaluate(() => window.__scan());
    await page.getByRole("button", { name: /Kamera-Scanner öffnen/ }).click();
  }
  for (const f of r.fehler) await page.locator(f.sel).waitFor();
  const m = await page.evaluate(({ fs: fsel, noten }) => {
    const lesen = (x) => { const cs = getComputedStyle(x);
      return { farbe: cs.color, fond: cs.backgroundColor, gras: cs.fontWeight, klasse: x.className, text: x.textContent.trim(),
        rand: ["Top", "Right", "Bottom", "Left"].map((s) => `${cs[`border${s}Width`]} ${cs[`border${s}Style`]}${cs[`border${s}Style`] === "none" ? "" : " " + cs[`border${s}Color`]}`) }; };
    const probe = (fam) => { const sp = document.createElement("span"); sp.textContent = "Die Bezeichnung des Mietmaterials fehlt"; sp.style.cssText = `font:600 16px ${fam};position:absolute;white-space:nowrap`; document.body.append(sp); const w = sp.getBoundingClientRect().width; sp.remove(); return w; };
    const erste = document.querySelector(fsel[0]);
    const racine = (x) => !!x.closest(".shell .mat-mod, .shell .mat-verf");
    const hints = [...document.querySelectorAll(".content .hint")].filter((x) => !x.closest(".hors"));
    return {
      inter: { geladen: [...document.fonts].some((f) => f.family.replace(/['"]/g, "") === "Inter" && f.status === "loaded"), check: document.fonts.check("600 16px Inter"),
        familie: getComputedStyle(erste).fontFamily, breiteInter: probe("Inter, monospace"), breiteRepli: probe("monospace") },
      ref: lesen(document.getElementById("ref-rot")), refNote: lesen(document.getElementById("ref-note")),
      fehler: fsel.map((s) => { const x = document.querySelectorAll(s); return x.length === 1 ? { n: 1, inRacine: racine(x[0]), ...lesen(x[0]) } : { n: x.length }; }),
      noten: noten.map((t) => { const x = hints.filter((h) => h.textContent.trim() === t); return x.length === 1 ? { n: 1, inRacine: racine(x[0]), ...lesen(x[0]) } : { n: x.length }; }),
    };
  }, { fs: r.fehler.map((f) => f.sel), noten: r.noten.map((n) => n.text) });
  if (BILDER) {
    fs.mkdirSync(BILDER, { recursive: true });
    const datei = path.join(BILDER, `${r.name}-${k.name}-${k.breite}.png`);
    if (r.was === "miete") await page.locator('[data-anker="material-miete-formular"]').screenshot({ path: datei });   // la saisie, son erreur et sa note
    else await page.locator(".modal").screenshot({ path: datei });                                                  // la fenêtre du scan (fixe)
    if (r.was === "miete") await page.locator('[data-anker="material-miete-offen"]').screenshot({ path: datei.replace(/\.png$/, "-karten.png") });
  }
  await ctx.close();
  return { ...m, seitenFehler: fehler };
}

const MESSUNGEN = new Map();
const gemessen = (r, k) => { const s = `${r.name}|${k.name}`; if (!MESSUNGEN.has(s)) MESSUNGEN.set(s, messen(r, k)); return MESSUNGEN.get(s); };

describe("Material : les erreurs de MaterialMiete et MaterialScan sont rendues en .hint.rot, les notes restent pointillées", () => {
  for (const r of CONTENEURS) {
    for (const k of KONTEXTE) {
      const wo = `.shell … ${r.name} ${k.name} ${k.breite}`;
      it(`①② ${wo} : l'erreur a couleur, fond, bordures et graisse du témoin .hint.rot, texte inchangé`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await gemessen(r, k);
        expect(m.seitenFehler).toEqual([]);
        // témoin Inter : la police de l'application est chargée et appliquée (pas de Times ni de repli)
        expect(m.inter.geladen && m.inter.check, "Inter chargée depuis public/fonts").toBe(true);
        expect(m.inter.familie, "le message d'erreur hérite de var(--jf)").toMatch(/^"?'?Inter/);
        expect(Math.abs(m.inter.breiteInter - m.inter.breiteRepli), "Inter rendue (largeur différente du repli)").toBeGreaterThan(5);
        // le témoin hors racine porte la règle de styles.js:5321-5322
        expect(m.ref.farbe, "témoin : couleur").toBe(k.dunkel ? rgb("#E39A96") : rgb(C.red));
        expect(m.ref.fond, "témoin : fond").toBe(k.dunkel ? rgb("#2E1616") : rgb(C.redSoft));
        expect(m.ref.rand, "témoin : seule la barre gauche").toEqual(["0px none", "0px none", "0px none", `3px solid ${k.dunkel ? rgb("#E39A96") : rgb(C.red)}`]);
        r.fehler.forEach((f, i) => {
          const x = m.fehler[i];
          const w = `${wo} [${f.wo}]`;
          expect(x.n, `${w} : un seul message rendu`).toBe(1);
          expect(x.inRacine, `${w} : sous la racine de la refonte`).toBe(true);
          // ② le texte de la source, tel quel
          if (f.text) expect(x.text, `${w} : texte`).toBe(f.text);
          else expect(f.texte, `${w} : texte`).toContain(x.text);
          // ① le rendu d'erreur
          expect(x.farbe, `${w} : couleur (hier gris de note) — classe « ${x.klasse} »`).toBe(m.ref.farbe);
          expect(x.fond, `${w} : fond (hier transparent)`).toBe(m.ref.fond);
          expect(x.rand, `${w} : bordures (hier cadre 1px dashed)`).toEqual(m.ref.rand);
          expect(x.gras, `${w} : graisse`).toBe(m.ref.gras);
        });
      }, 90000);
      it(`③ ${wo} : la note .hint voisine garde son cadre 1px dashed (au téléphone : aucun cadre) et son fond transparent`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const m = await gemessen(r, k);
        expect(m.refNote.rand[0], "témoin : hors racine, la note n'a pas de cadre").toBe("0px none");
        r.noten.forEach((n, i) => {
          const x = m.noten[i];
          expect(x.n, `${wo} [${n.wo}] : la note est rendue`).toBe(1);
          expect(x.inRacine).toBe(true);
          expect(x.klasse, `${wo} [${n.wo}] : classe`).toBe("hint");
          for (const seite of x.rand) expect(seite, `${wo} [${n.wo}] : cadre de note`).toMatch(/pouce/.test(wo) ? /^0px / : /^1px dashed /);   // 25.12.2026, ordre du Chef : au téléphone une note est un texte calme, sans cadre en pointillés (telefonBuero1225.js)
          expect(x.fond, `${wo} [${n.wo}] : fond de note`).toBe("rgba(0, 0, 0, 0)");
          expect(x.farbe, `${wo} [${n.wo}] : pas la couleur d'erreur`).not.toBe(m.ref.farbe);
        });
      }, 90000);
    }
  }
});
// M9 (29.11, relecture 64aa) — PORTÉE HORS RACINE, notée : MaterialScan est aussi monté par src/modules/maB3/MaterialMa.jsx:420,
// hors de .mat-mod / .mat-verf. Là, l'échec de la caméra (MaterialScan.jsx:134) passe lui aussi de `.hint` (note grise de la
// maison, styles.js:160) à `.hint.rot` : il y prend le rendu d'erreur de la maison (styles.js:5321-5322), sans règle de la refonte.
// Changement voulu (c'est une erreur, role=alert), même texte ; aucun autre écran de maB3 n'est touché.
