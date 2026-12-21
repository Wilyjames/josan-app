#!/usr/bin/env node
// u-app3 · PR-gf-l-04 — l'interrupteur read_from["stamm:rechte_zu"] (fiche docs/schalter/stamm-rechte-zu.md).
// Même harnais et même compte que scripts/profils-1111/gf-l-04-stamm-rechte-matrix.rouge.mjs (M2.p-gf-l), Admin (master).
//   TZ=UTC node src/__tests__/u-app3-1111/gf-l-04-schalter.mjs [--ein] --dist <dir>
// Dernière ligne : ERGEBNIS <json> { ankunft:{matrices,rechte_katalog}, geoeffnet:{matrices,rechte_katalog}|null }. Code 2 = banc cassé.
import { banc, flag } from "../../../scripts/profils-1111/gf-l-lib.mjs";

const ANCRES = ["stammdaten.schreibrechte", "stammdaten.alle_rechte", "stammdaten.module_je_profil"];
const EIN = flag("ein");
let b;
try {
  b = await banc({ vorDemStart: EIN ? async (db) => {
    await db.query(`insert into public.app_config(key, value) values ('read_from', '{"stamm:rechte_zu":"an"}'::jsonb)
      on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"stamm:rechte_zu":"an"}'::jsonb`);
  } : null });
  const s = await b.sitzung("master");
  const zaehlen = async (r0) => {
    const c = await s.page.evaluate((ancres) => { const main = document.querySelector("main.main");
      const je = ancres.map((a) => { const el = main.querySelector(`[data-anker="${a}"]`); return el ? el.querySelectorAll("*").length : null; });
      return { je, matrices: je.reduce((x, n) => x + (n || 0), 0), knopf: main.querySelectorAll('[data-anker="stammdaten.rechte_oeffnen"]').length }; }, ANCRES);
    c.rechte_katalog = s.reqs.slice(r0).filter((x) => x.pfad === "rechte_katalog").length;
    return c;
  };
  const r0 = s.reqs.length;
  if (!(await s.oeffnen("stamm"))) throw new Error("pas d'entrée Stammdaten pour master");
  await s.ruhe(20000);
  const ankunft = await zaehlen(r0);
  if (ankunft.je.every((n) => n == null)) throw new Error("aucune des trois sections de droits");
  let geoeffnet = null;
  if (ankunft.knopf) {
    await s.page.locator('[data-anker="stammdaten.rechte_oeffnen"]').first().click();
    await s.ruhe(20000);
    geoeffnet = await zaehlen(r0);
  }
  await s.ctx.close(); await b.zu();
  console.log("ERGEBNIS " + JSON.stringify({ ein: EIN, ankunft, geoeffnet }));
  process.exit(0);
} catch (e) { console.error("BANC CASSÉ : " + (e && e.message)); try { await b.zu(); } catch { /* */ } process.exit(2); }
