// P-INNEN-BAU-LESEN · 20.12.2026 (ordre COORD2 n°99) — captures des clés AN (DONNÉES INVENTÉES, aucun nom : les fiches n'ont pas de
// nom → « Mitarbeiter n »). Rendu statique par vite (SSR, renderToStaticMarkup), puis Chromium page.setContent, 390 et 1440.
//  · bau-mit  : Baustelle avec Tagesberichte et LN (sources passées par innenBauLesen1220.js, à plat)
//  · bau-ohne : Baustelle sans Schicht, sources lues et vides (« keine in KW 51 »)
//  · ablaeufe : l'en-tête « Abläufe laufen » et la ligne « Abläufe » (fix:planspiel_innen_ablaeufe_zahl_1220)
// Aucune requête réseau, aucune écriture hors du dossier de sortie.
// OUTIL MANUEL SEULEMENT : il démarre un serveur vite (vite.config chargé) — ne JAMAIS le lancer en CI ni depuis un banc (pas un .test).
// Usage : node scripts/c3-innen-bau-lesen/captures.mjs [sortie]   (défaut docs/plan-1217/compte3/captures-innen-bau-lesen)
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = path.resolve(process.argv[2] || path.join(WURZEL, "docs/plan-1217/compte3/captures-innen-bau-lesen"));
fs.mkdirSync(OUT, { recursive: true });

const server = await createServer({ root: WURZEL, logLevel: "error", server: { middlewareMode: true, hmr: false }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const L = (p) => server.ssrLoadModule(p);
  const { createElement: h } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { schalterLeserSetzen } = await L("/src/lib/schalterKarte.js");
  const { tagesberichteBaustelleFlach, lnBaustelleFlach, BAU_TB_SCHALTER, BAU_LN_SCHALTER } = await L("/src/modules/planspiel1215/host/innenBauLesen1220.js");
  const { kontoZuMa } = await L("/src/modules/planspiel1215/host/innenQuellen1220.js");
  const { lesenInnenBaustelle } = await L("/src/modules/planspiel1215/lesen/innen/baustelle.js");
  const { kwGrenzen } = await L("/src/modules/planspiel1215/lesen/innen/kw.js");
  const { ABLAEUFE_ZAHL_1220_SCHALTER } = await L("/src/lib/fixPlanspielAblaeufeZahl1220.js");
  const { INNEN_QUELLEN_1220_SCHALTER, INNEN_OBJEKTQUELLEN_1220_SCHALTER } = await L("/src/lib/fixPlanspielInnenQuellen1220.js");
  const { LISTEN_SCHALTER } = await L("/src/modules/planspiel1215/lesen/innen/ansicht/listen1220.jsx");
  const { default: BaustelleAnsicht } = await L("/src/modules/planspiel1215/lesen/innen/ansicht/baustelle.jsx");
  const { JETONS } = await L("/src/modules/planspiel1215/lesen/innen/ansicht/stil.js");

  const KARTE = { [INNEN_QUELLEN_1220_SCHALTER]: "an", [INNEN_OBJEKTQUELLEN_1220_SCHALTER]: "an", [LISTEN_SCHALTER]: "an", [BAU_TB_SCHALTER]: "an", [BAU_LN_SCHALTER]: "an", [ABLAEUFE_ZAHL_1220_SCHALTER]: "an" };
  schalterLeserSetzen(() => KARTE);

  const HEUTE = "2026-12-16", G = kwGrenzen(HEUTE);
  const FICHES = [{ id: "m1" }, { id: "m2" }];   // sans nom : aucune personne nommée
  const BAUSTELLEN = [{ id: "b1", name: "Baustelle A (erfunden)", adresse: "" }, { id: "b9", name: "Baustelle B (erfunden)", adresse: "" }];
  const WEEKS = [{ tag: "KW51-2026", monday: G.von, blocks: [] }];
  const SCHICHTEN = [
    { baustelle: "b1", baustelleName: "Baustelle A (erfunden)", datum: G.tage[1], von: "07:00", bis: null, kasten: 0, ma: "m1", abwesend: false },
    { baustelle: "b1", baustelleName: "Baustelle A (erfunden)", datum: G.tage[2], von: "07:00", bis: null, kasten: 0, ma: "m2", abwesend: false },
  ];
  const TEAM = { personen: [{ profil_id: "p1", tage: [{ datum: G.tage[1], status: "offen" }] }, { profil_id: "p2", tage: [{ datum: G.tage[2], status: "erledigt" }] }] };
  const KONTEN = [{ id: "p1", mitarbeiter_id: "m1" }, { id: "p2", mitarbeiter_id: "m2" }];
  const LN = { "KW51-2026|0|1": { st: "eingereicht" }, "KW51-2026|0|2": { st: "geprueft" } };
  const q = {
    karte: {}, baustellen: BAUSTELLEN, mitarbeiter: FICHES, weeks: WEEKS, schichten: SCHICHTEN, unterkunft: [],
    tagesberichte: tagesberichteBaustelleFlach(TEAM, kontoZuMa(KONTEN, FICHES), SCHICHTEN),
    ln: lnBaustelleFlach(LN, WEEKS, SCHICHTEN),
  };
  const seite = (ziel) => {
    const I = lesenInnenBaustelle(q, { profil: "chefin", heute: HEUTE, ziel });
    const html = renderToStaticMarkup(h("main", { style: { maxWidth: "90rem", margin: "0 auto" } }, h(BaustelleAnsicht, { innen: I, pfad: [], thema: "hell", onZiel() {}, onZurueck() {} })));
    return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Innen</title></head><body style="margin:0;background:${JETONS.hell.grund}">${html}</body></html>`;
  };
  const SZENEN = { "bau-mit": seite("b1"), "bau-ohne": seite("b9") };
  const b = await chromium.launch();
  const bericht = [];
  for (const breite of [390, 1440]) {
    const p = await b.newPage({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1 });
    await p.route("**/*", (r) => r.abort());   // aucune requête
    for (const [name, html] of Object.entries(SZENEN)) {
      await p.setContent(html, { waitUntil: "domcontentloaded" });
      await p.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
      await p.screenshot({ path: path.join(OUT, `${name}-${breite}.png`), fullPage: true });
      const t = await p.evaluate(() => document.body.innerText);
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      bericht.push({ name, breite, scrollWidth: sw, ueberlauf: sw > breite, text: t.replace(/\s+/g, " ").slice(0, 4000) });
      if (name === "bau-mit") {
        const kopf = p.locator(".pi-kopf");
        const zeile = p.locator("details.pi-teil > summary", { hasText: /^Abläufe/ }).first();
        await kopf.screenshot({ path: path.join(OUT, `ablaeufe-kopf-${breite}.png`) });
        await zeile.screenshot({ path: path.join(OUT, `ablaeufe-zeile-${breite}.png`) });
      }
    }
    await p.close();
  }
  await b.close();
  fs.writeFileSync(path.join(OUT, "bericht.json"), JSON.stringify(bericht, null, 2) + "\n");
  console.log(bericht.map((x) => `${x.name}-${x.breite}: scrollWidth ${x.scrollWidth}${x.ueberlauf ? " ÜBERLAUF" : ""}`).join("\n"));
} finally {
  await server.close();
}
