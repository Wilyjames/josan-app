// ============================================================
//  C2-PATCHS-LANGSAM (I41, compte 2, 19.12.2026) — la preuve des patchs P1 à P5 et P7 (docs/plan-1217/compte2/besoins/langsam/).
//  Même outil et mêmes conditions que le banc C2-LANGSAM-C1 (../c2-langsam-c1-1219/langsam-c1-1219-chromium.test.js), sur les
//  scènes de ./szenen.js ; joué sur l'arbre AVANT (pose m) puis sur l'arbre APRÈS (pose m + patch). PATCHS_SZENEN=<n°,n°> : ces
//  scènes seulement (index dans SZENEN). Mêmes plafonds anti-régression que C1.
//  (En-tête du banc d'origine :) C2-LANGSAM-C1 (F42) — BANC DE MESURE « connexion lente » des écrans du COMPTE 1 (pose m).
//  Outil : ./_langsamC1.js (l'outil F17 ../c2-langsam-1219/_langsam.js, étendu aux morceaux paresseux et aux gestes).
//  Fast 3G (562,5 ms, 180 000 o/s) + CPU ×4, téléphone 390 × 844 tactile, cache froid. VRAIS composants, clés AN dans la
//  scène (les écrans n'existent pas sans), données INVENTÉES, aucun serveur réel (seul localhost répond).
//  Écrans : Lage voll, Dossier, Warum, Ausführung, Krise, Steuerpult + Probe, Planspiel-Innenansichten, TERRAIN (MA, Leitung).
//  Pour chacun : premier affichage (FCP), affiché, interactif (2 s sans tâche longue), JS chargé, durée des gestes
//  principaux, requêtes et appels de données en double.
//  Ce banc MESURE : il exige seulement que l'écran s'assemble, s'affiche, que chaque geste aboutisse, sans requête hors
//  du serveur local ni erreur de page, sous un plafond anti-régression large (KALT_DECKEL_MS, GESTE_DECKEL_MS).
//  Rapport : docs/plan-1217/audit/LANGSAM-C1.md ; relevé brut : LANGSAM_BERICHT=<fichier.json>.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { szeneBauenGeteilt, serverStartenGeteilt, langsamLadenC1, gesteMessen, doppelte } from "../c2-langsam-c1-1219/_langsamC1.js";
import { SZENEN as ALLE, V2_CSS } from "./szenen.js";
const WAHL = String(process.env.PATCHS_SZENEN || "").split(",").map((x) => x.trim()).filter(Boolean).map(Number);
const SZENEN = WAHL.length ? ALLE.filter((_, i) => WAHL.includes(i)) : ALLE;

vi.setConfig({ testTimeout: 900000, hookTimeout: 600000 });
const KALT_DECKEL_MS = 60000;    // plafond anti-régression du premier affichage (mesuré 19.12 : voir le rapport)
const GESTE_DECKEL_MS = 30000;   // plafond anti-régression d'un geste
let c;
const BERICHT = [];
beforeAll(async () => { c = await chromiumOeffnen(); }, 600000);
afterAll(async () => {
  if (c && c.browser) await c.browser.close();
  const m = (x) => `FCP ${x.fcp_ms ?? "—"} · affiché ${x.angezeigt_ms} · interactif ${x.interaktiv_ms} ms · JS ${x.js_ko} Ko (${x.js_dateien}) · tâches longues ${x.lange_aufgaben} (${x.lange_ms} ms)`;
  if (BERICHT.length) console.log("C2-PATCHS-LANGSAM · Fast 3G + CPU ×4 · 390 × 844\n" + BERICHT.map((b) => `${b.ecran}\n  froid       ${m(b.froid)}\n  app ouverte ${m(b.app_ouverte)}\n  gestes      ${b.gesten.map((g) => `${g.name} ${g.ms} ms${g.js_ko ? ` (+${g.js_ko} Ko JS)` : ""}`).join(" ; ") || "—"}\n  doubles     ${[...b.doppelt.anfragen, ...b.doppelt.daten].join(", ") || "0"}`).join("\n"));
  if (process.env.LANGSAM_BERICHT) fs.writeFileSync(process.env.LANGSAM_BERICHT, JSON.stringify(BERICHT, null, 1) + "\n");
});

describe("C2-PATCHS-LANGSAM · scènes des patchs P1–P5, P7, Fast 3G + CPU ×4, 390", () => {
  for (const s of SZENEN) {
    it(`${s.name} : s'affiche, devient interactif, chaque geste aboutit ; hors réseau, sans erreur`, async (ctx) => {
      if (!c.browser) { ctx.skip(); return; }
      const bau = await szeneBauenGeteilt(s.datei ? { datei: s.datei } : { quelle: s.quelle });
      expect(bau.fehler, "assemblage").toBe(false);
      const srv = await serverStartenGeteilt({ css: s.css || V2_CSS, dateien: bau.dateien, vorladen: bau.vorladen });
      try {
        // ① premier lancement (cache froid) : feuille globale + code de l'écran par le réseau lent
        const k = await langsamLadenC1(c.browser, srv.url, { ziel: s.ziel, suche: s.suche || "" });
        const dk = await doppelte(k.page);
        const fehler = [...k.page.fehler], fremd = [...k.page.fremd];
        await k.ctx.close();
        // ② app ouverte : seul le code de l'écran par le réseau lent ; puis les gestes, toujours sous frein
        const l = await langsamLadenC1(c.browser, srv.url, { ziel: s.ziel, suche: s.suche || "", warm: true, vorladen: bau.vorladen });
        // empreinte du DOM une fois l'écran affiché, puis après les gestes (même rendu avant / après patch)
        const abdruck = () => l.page.evaluate(() => { const t = ["wurzel", "root"].map((i) => (document.getElementById(i) || {}).innerHTML || "").join("\u0001");
          let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return `${h.toString(16)}:${t.length}`; });
        const dom_angezeigt = await abdruck();
        const gesten = [];
        for (const g of s.gesten) {
          const r = await gesteMessen(l.page, { vorher: g.vorher, tun: g.tun, fertig: g.fertig, timeout: g.timeout || 120000 });
          gesten.push({ name: g.name, ...r });
        }
        const dom_ende = await abdruck();
        const dw = await doppelte(l.page);
        fehler.push(...l.page.fehler); fremd.push(...l.page.fremd);
        await l.ctx.close();
        const doppelt = { anfragen: [...dk.anfragen, ...dw.anfragen], daten: [...new Set([...dk.daten, ...dw.daten])] };
        BERICHT.push({ ecran: s.name, froid: k.mass, app_ouverte: l.mass, js_ko_assemble: srv.js_ko_gesamt, js_morceaux: Object.keys(bau.dateien).length, vorgeladen: bau.vorladen.length, inhalt: bau.inhalt, gesten, doppelt, fehler, dom_angezeigt, dom_ende });
        expect(fehler, "erreurs de page").toEqual([]);
        expect(fremd, "requêtes hors serveur local").toEqual([]);
        expect(k.mass.angezeigt_ms, "premier lancement, affiché (ms) — plafond anti-régression").toBeLessThanOrEqual(KALT_DECKEL_MS);
        expect(l.mass.angezeigt_ms, "app ouverte, affiché (ms) — plafond anti-régression").toBeLessThanOrEqual(KALT_DECKEL_MS);
        for (const g of gesten) expect(g.ms, `geste « ${g.name} » (ms)`).toBeLessThanOrEqual(GESTE_DECKEL_MS);
      } finally { await srv.zu(); }
    });
  }
});
