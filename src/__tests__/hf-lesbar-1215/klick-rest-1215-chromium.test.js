// ============================================================
//  REPRISE · K8/9/12 (15.12.2026, hotfix:lesbar_1215) — UN CLIC N'EST JAMAIS UNE EXÉCUTION, les trois clics qui restaient.
//  ① Leitstand classique (leitstand/Leitstand.jsx, option) ; ② Leitstand premium partout (premium/LeitstandPremium.jsx,
//  option, clé zwilling:premium_ueberall_1213) ; ③ « Mein Regelkreis › Jetzt zuerst » (leitstand/ProfilZieleVoll.jsx, geh),
//  classique et premium. Aujourd'hui chaque clic écrit zwilling_autonomie_melden(…, "ausgefuehrt" | "korrigiert") : une
//  exécution sans preuve. Sous la clé : le clic ouvre l'écran et n'écrit rien (« Ausgeführt » ne vient que d'une trace ;
//  K10/14 : Vorgeschlagen / Ausgeführt / Geprüft, hotfix:hebel_beleg_1215). Clé AUS (absente, « aus », autre valeur) :
//  le geste d'hier, la même écriture. VRAI clic dans Chromium (paquet rolldown), données inventées (hotfix-regler-1213.welt.js).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../styles.js";
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js";

vi.setConfig({ testTimeout: 240000 });
const BASIS = {
  "zwilling:leitstand_voll_1213": "an", "zwilling:q1_konzept_1213": "an",
  "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an",
  "zwilling:q6_konzept_1213": "an", "hotfix:texte_1214": "an", "hotfix:anzeige_1214": "an",
};
const PREMIUM = { "zwilling:premium_ueberall_1213": "an" };
const LB = "hotfix:lesbar_1215";
const HEUTE = "2026-12-15";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import * as RW from "src/modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { LeitstandAnsicht } from "src/modules/zwillingRegler/leitstand/Leitstand.jsx";
import { ProfilZieleVollAnsicht } from "src/modules/zwillingRegler/leitstand/ProfilZieleVoll.jsx";
import { profilZieleVoll } from "src/modules/zwillingRegler/leitstand/ziele.js";
const FAELLE = [
  { id: "f1", regel: "einweisung_fehlt", text: "Einweisung fehlt (erfunden)", aktion: { view: "durchfuehrung" }, createdAt: "${HEUTE}T06:00:00Z" },
  { id: "f2", regel: "kraftstoff_offen", text: "Kraftstoff-Anfrage offen (erfunden)", aktion: { view: "fuel" }, anzahl: 3 },
];
const AKTIONEN = [
  { id: "a1", regel: "einweisung_fehlt", text: "Einweisung nachholen (erfunden)", anzahl: 1, stunden: null, stundenArt: null, aktion: { view: "durchfuehrung" } },
  { id: "a2", regel: "kraftstoff_offen", text: "Kraftstoff-Anfrage prüfen (erfunden)", anzahl: 3, stunden: null, stundenArt: null, aktion: { view: "fuel" } },
  { id: "a3", regel: "beleg_fehlt", text: "Beleg nachreichen (erfunden)", anzahl: 1, stunden: null, stundenArt: null, aktion: { view: "fuel" } },
];
window.__zeigen = (karte, szene) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  window.__melden = []; window.__gehZu = [];
  const porten = { autonomieMelden: (...a) => { window.__melden.push(a); return Promise.resolve({}); }, sollSetzen: () => Promise.resolve({}) };
  const onGehZu = (z) => window.__gehZu.push(z.view);
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  if (szene === "leitstand") window.__root.render(h(LeitstandAnsicht, { daten: RW.leitstand("${HEUTE}"), faelle: FAELLE, heute: "${HEUTE}", jetzt: new Date("${HEUTE}T07:14:00.000Z"), darf: true, porten, onGehZu }));
  else {
    const r = { ...profilZieleVoll("teamleiter", { gelesen: true, aufgaben: [], stumm: [] }, { heute: "${HEUTE}", quellen: {} }), aktionen: AKTIONEN };
    window.__root.render(h(ProfilZieleVollAnsicht, { drole: "teamleiter", r, onGehZu, porten }));
  }
};
`;
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".hf-klick-rest-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, { name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : (/\?(url|raw|worker|inline)(&|$)/.test(id) ? "\0leer:" + id : null); },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        transform(code) { return code.includes("import.meta.glob(") ? { code: code.replace(/import\.meta\.glob\((?:[^()]|\([^()]*\))*\)/g, "({})") } : null; } }],
      logLevel: "silent",
    }));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

/** Clique chaque bouton du geste ; rend ce qui a été écrit et ce qui a été ouvert. */
async function klicken(karte, szene, geste) {
  const ctx = await c.browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await ctx.route(/^https?:\/\//, (q) => q.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="light"><head><style>${css}</style></head><body><section class="tb-modul" data-design="ja"><div id="wurzel"></div></section></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate(([k, s]) => window.__zeigen(k, s), [karte, szene]);
  const knoepfe = page.locator(`[data-geste='${geste}']:not([disabled])`);
  await knoepfe.first().waitFor();
  const n = await knoepfe.count();
  for (let i = 0; i < n; i++) await knoepfe.nth(i).click();
  const r = await page.evaluate(() => ({ melden: window.__melden, gehZu: window.__gehZu }));
  await ctx.close();
  return { ...r, n, fehler };
}

const FAELLE_SZENEN = [
  ["① Leitstand classique (leitstand/Leitstand.jsx)", {}, "leitstand", "leitstand-option"],
  ["② Leitstand premium partout (premium/LeitstandPremium.jsx)", PREMIUM, "leitstand", "leitstand-option"],
  ["③ Mein Regelkreis classique (ProfilZieleVoll.jsx)", {}, "ziele", "regelkreis-aktion"],
  ["③ Mein Regelkreis premium (ProfilZieleVoll.jsx → ProfilZieleVollPremium)", PREMIUM, "ziele", "regelkreis-aktion"],
];

for (const [titel, extra, szene, geste] of FAELLE_SZENEN) describe(`K12 · ${titel} — un clic n'est jamais une exécution`, () => {
  it("AN : chaque clic ouvre son écran, aucune écriture « ausgefuehrt » ni « korrigiert »", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const x = await klicken({ ...BASIS, ...extra, [LB]: "an" }, szene, geste);
    expect(x.n).toBeGreaterThan(1);
    expect(x.gehZu.length).toBe(x.n);
    expect(x.melden).toEqual([]);
    expect(x.fehler).toEqual([]);
  });
  for (const [nom, k] of [["absente", {}], ["« aus »", { [LB]: "aus" }], ["autre valeur", { [LB]: "AN" }]]) it(`AUS (${nom}) : le geste d'hier — le premier clic écrit « ausgefuehrt »`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const x = await klicken({ ...BASIS, ...extra, ...k }, szene, geste);
    expect(x.gehZu.length).toBe(x.n);
    expect(x.melden.length).toBeGreaterThan(0);
    expect(x.melden.map((m) => m[2])).toContain("ausgefuehrt");
    for (const m of x.melden) expect(["ausgefuehrt", "korrigiert"]).toContain(m[2]);
    expect(x.fehler).toEqual([]);
  });
});
