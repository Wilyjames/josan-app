// ============================================================
//  HF-TEXTE 14.12.2026 (hotfix:texte_1214, demande de la propriétaire) — KONTROLLE « Stellvertretend hochgeladene Belege ».
//  Capture de la propriétaire (1512, clair) : « von » / « bis » collés à GAUCHE de leur champ date, champ plus haut que les
//  JosanWahl ; titre de carte « Hochgeladen » énorme mêlé au texte normal. Rouge AVANT (prouvé à 1512 sur 7d2fdad49a).
//  Le banc, dans Chromium, vrai composant, vraies feuilles, vrai conteneur, clé AN, 390 / 1440 / 1512 / 1920, clair et sombre :
//   ① chaque libellé de filtre est AU-DESSUS de son champ (même bord gauche) ; ② les champs d'une même rangée ont le même
//   haut et la même hauteur ; ③ le titre de carte = date + personne (taille de titre), l'action en puce plus petite, sans
//   « · » ; ④ rien ne déborde, la page ne défile pas en largeur. Clé AUS : la carte d'hier (titre <b>…</b> · date · personne).
//  DONNÉES INVENTÉES (noms neutres, UUID fabriqués). — en-tête repris de stellvertretend-journal-breite-chromium :
//  LE JOURNAL « Stellvertretend hochgeladene Belege » NE DÉBORDE PAS, dans Chromium (vrai composant,
//  feuille de la maison + feuilles du module, monté dans le VRAI conteneur : .shell, aside, .main, .content, .rf-kraft —
//  comme stellvertretend-datei-breite-chromium). Le banc ROUGIT si, à 320 px (clair et sombre), 390 px ou au bureau (1280) :
//   ① un descendant de la section dépasse le bord droit de sa ligne .kf-item (bordure exclue), Prüfdetails replié ou ouvert ;
//   ② une ligne .kf-item ou la page défile en largeur ;
//   ③ le nom de fichier visible prend plus d'une ligne (il est tronqué proprement, son nom complet en title) ;
//   ④ l'empreinte se voit Prüfdetails replié, ou ne se voit pas Prüfdetails ouvert.
//  DONNÉES INVENTÉES (noms neutres, UUID fabriqués).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../styles.js";
const HF = fs.readFileSync(path.join(process.cwd(), "src/modules/gemeinsam/hfTexte1214.css"), "utf8");
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js";

const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const lesenWennDa = (rel) => (fs.existsSync(path.join(process.cwd(), rel)) ? lies(rel) : "");
const FEUILLEN = ["belegWahl.css", "belegKommentar.css", "belegDatei.css"].map((f) => lesenWennDa(`src/modules/kraftstoff/components/${f}`)).join("\n");
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";   // comme index.html : la police de l'application
const KONTEXTE = [
  { name: "pouce", breite: 320, hoehe: 800, pouce: true },
  { name: "pouce-sombre", breite: 320, hoehe: 800, pouce: true, dunkel: true },
  { name: "pouce", breite: 390, hoehe: 844, pouce: true },
  { name: "bureau", breite: 1280, hoehe: 1000, pouce: false },
];
const SHA = "f31b9c" + "0123456789abcdef".repeat(3) + "0123456789";
const LANG = "IMG_20261129_1234567890123456789012345678901234567890_tankbeleg_nachgereicht.jpg";

const BUEHNE = `
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { StellvertretendKontrolle } from "src/modules/kraftstoff/components/BelegStellvertretend.jsx";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
window.__zeigen = () => {
  const karte = document.documentElement.hasAttribute("data-hf-texte-1214") ? { "hotfix:texte_1214": "an" } : {};
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  const zeilen = [
    { id: "p-1", aktion: "ersetzen", am: "2026-11-30T13:29:18.000Z", akteur: "00000000-0000-4000-8000-00000000b001", akteur_rolle: "material",
      mitarbeiter_id: "ma-1", transaktion_id: "11111111-2222-4333-8444-555555555555", eingang: "whatsapp", eingang_am: "2026-11-30",
      begruendung: "Foto per WhatsApp erhalten, Original folgt per Post", datei_name: "Tankbelege_65.pdf", datei_groesse: 1089776,
      sha256: "${SHA}", ersetzt_datei_ids: ["5il1pi5"], abweichung: true, abweichung_grund: "Betrag weicht ab" },
    { id: "p-2", aktion: "hochladen", am: "2026-11-29T09:00:00.000Z", akteur: "00000000-0000-4000-8000-00000000f00d", akteur_rolle: "material",
      mitarbeiter_id: "ma-unbekannt-0000-4000-8000-000000000002", transaktion_id: "99999999-aaaa-4bbb-8ccc-dddddddddddd", eingang: "email",
      begruendung: "Beleg per E-Mail erhalten", datei_name: "${LANG}", datei_groesse: 845000, sha256: "${"a".repeat(64)}",
      ersetzt_datei_ids: ["ksv-0123456789abcdef-mabc12", "ksv-fedcba9876543210-mabc34", "ksv-00112233445566778-mabc56"], abweichung: false },
  ];
  for (let i = 3; i <= 7; i++) zeilen.push({ ...zeilen[i % 2], id: "p-" + i, am: "2026-11-2" + i + "T10:00:00.000Z", aktion: i % 3 ? "hochladen" : "entfernen", abweichung: i === 4 });
  const karten = [{ id: "an-1", maId: "ma-1", name: "MA Eins", nummer: "K-12", transaktion: { id: "11111111-2222-4333-8444-555555555555", maId: "ma-1", betrag: 40, gesendetAm: "2026-11-20T08:00:00.000Z" },
    beleg: { id: "b-1", status: "eingereicht", stellvertretend: { protokollId: "p-1", akteur: "Büro Zwei", rolle: "material" } } }];
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(createElement(StellvertretendKontrolle, { zeilen, karten, namen: { "00000000-0000-4000-8000-00000000b001": "Büro Zwei", "00000000-0000-4000-8000-00000000f00d": "Büro Drei" } }));
};
`;

// L'assembleur de stellvertretend-datei-breite-chromium : les imports DYNAMIQUES restent hors du paquet (les gestes
// les font à l'appel — supabase.js… —, le rendu du journal avec des lignes injectées ne les appelle jamais).
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".hf-beleg-"));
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

async function seite(k) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: k.hoehe }, hasTouch: k.pouce, isMobile: k.pouce });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}"${k.hf ? " data-hf-texte-1214=\"\"" : ""}><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}\n${FEUILLEN}\n${HF}</style></head><body><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content"><div class="rf-kraft"><div id="wurzel"></div></div></div></main></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler;
  return page;
}

const MESSEN = () => {
  const sek = document.querySelector("[data-anker='kraftstoff.beleg-stellvertretend-kontrolle']");
  const sr = sek.getBoundingClientRect();
  const filter = [...sek.querySelectorAll(".sec-b > div:first-child > label.lbl")].map((l) => {
    const ctl = l.querySelector(".datum-feld, .jw");
    const c = ctl.getBoundingClientRect();
    const rng = document.createRange(); rng.selectNodeContents(l.firstChild); const t = rng.getBoundingClientRect();
    return { text: l.firstChild.textContent, tUnten: t.bottom, tLinks: t.left, cOben: c.top, cLinks: c.left, cH: c.height, cRechts: c.right };
  });
  const kopf = sek.querySelector(".kf-item-h[data-teil=kopf]");
  const titel = kopf.querySelector(".kf-st-titel"), aktion = kopf.querySelector(".kf-st-aktion");
  const fs = (el) => (el ? parseFloat(getComputedStyle(el).fontSize) : null);
  return { filter, sRechts: sr.right, titel: titel ? titel.innerText : null, aktion: aktion ? aktion.innerText : null, fsTitel: fs(titel), fsAktion: fs(aktion),
    alt: kopf.querySelector(":scope > b") ? kopf.querySelector(":scope > b").innerText : null, doc: [document.documentElement.scrollWidth, window.innerWidth] };
};

describe("Kontrolle stellvertretend · filtres et titre (hotfix:texte_1214)", () => {
  for (const breite of [390, 1440, 1512, 1920]) for (const dunkel of [false, true]) {
    it(`AN ${breite} ${dunkel ? "sombre" : "clair"}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, hoehe: breite === 390 ? 844 : 1000, pouce: breite === 390, dunkel, hf: true });
      await page.evaluate(() => window.__zeigen());
      await page.locator("[data-zeile=p-2]").waitFor();
      const m = await page.evaluate(MESSEN);
      const fehler = page.fehler.slice();
      await page.context().close();
      const wo = `${breite} ${dunkel ? "sombre" : "clair"}`;
      expect(fehler, wo).toEqual([]);
      expect(m.filter.map((f) => f.text)).toEqual(["Manager", "Mitarbeiter", "von", "bis", "Abweichung"]);
      for (const f of m.filter) {
        expect(f.cOben, `${wo} : ① « ${f.text} » au-dessus de son champ`).toBeGreaterThanOrEqual(f.tUnten - 0.5);
        expect(Math.abs(f.cLinks - f.tLinks), `${wo} : ① « ${f.text} » même bord gauche`).toBeLessThan(1);
        expect(f.cRechts, `${wo} : ④ « ${f.text} » dans la carte`).toBeLessThanOrEqual(m.sRechts + 0.5);
      }
      const reihen = new Map();
      for (const f of m.filter) { const k = Math.round(f.tUnten); (reihen.get(k) || reihen.set(k, []).get(k)).push(f); }
      for (const r of reihen.values()) {
        expect(Math.max(...r.map((f) => f.cOben)) - Math.min(...r.map((f) => f.cOben)), `${wo} : ② même haut`).toBeLessThan(1);
        expect(Math.max(...r.map((f) => f.cH)) - Math.min(...r.map((f) => f.cH)), `${wo} : ② même hauteur`).toBeLessThan(1);
      }
      expect(m.titel, `${wo} : ③ titre = date + personne`).toMatch(/^30\.11\.2026, \d\d:\d\d:\d\d\s+Büro Zwei \(Materialwirtschaft\)$/);
      expect(m.titel).not.toMatch(/Ersetzt|Hochgeladen|·/);
      expect(m.aktion).toBe("Ersetzt");
      expect(m.fsTitel, `${wo} : ③ le titre plus grand que la puce`).toBeGreaterThan(m.fsAktion);
      expect(m.alt).toBeNull();
      expect(m.doc[0], `${wo} : ④ la page ne défile pas en largeur`).toBeLessThanOrEqual(m.doc[1]);
    }, 120000);
  }
  it("clé AUS : la carte d'hier (« <b>Ersetzt</b> · date · personne »)", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 1512, hoehe: 1000, pouce: false, dunkel: false, hf: false });
    await page.evaluate(() => window.__zeigen());
    await page.locator("[data-zeile=p-2]").waitFor();
    const m = await page.evaluate(MESSEN);
    await page.context().close();
    expect(m.alt).toBe("Ersetzt");
    expect(m.titel).toBeNull();
  }, 120000);
  it("les filtres : ni px (sauf 1px) dans leurs styles en ligne, ni type date neuf", () => {
    const L = fs.readFileSync(path.join(process.cwd(), "src/modules/kraftstoff/components/BelegStellvertretend.jsx"), "utf8").split("\n").slice(223, 229);
    for (const z of L) expect(z.replace(/\b1px\b/g, "")).not.toMatch(/\d\s*px|gap: \d/);
    const K = fs.readFileSync(path.join(process.cwd(), "src/modules/kraftstoff/stellvertretendKopf1214.jsx"), "utf8");
    expect(K.replace(/\b1px\b/g, "")).not.toMatch(/\d+px|type="date"|<select/);
  });
});
