// ln-dossier-props (reste-non-fait 18:20Z, cible 36) : LN-Dossier, bouton « Phase setzen » (data-anker lnd-phase-setzen).
// L'app GEBAUTE (p057-_welt.mjs), Chromium local, 1280×800. Monde local réglé AVANT la connexion :
//   RNF_DOSSIER_SCHALTER=ein → app_config.read_from["ln:dossier_monatssperre"]="ein" (sinon absent = AUS) ;
//   RNF_MONAT_ZU=AAAA-MM[,…] → app_state « state:monatsabschluss » = ces mois au statut « geschlossen ».
// Pour chefin et les profils RNF_PROFILE_OHNE (défaut einsatzleiter,teamleiter,verwaltung) : /ln → onglet « LN-Dossier »
// → chaque dossier de la file (jusqu'à RNF_MAX, défaut 4) → disabled + title de « Phase setzen » et de « Phase zurücknehmen ».
// Relevé seul (pas de verdict dans le banc) : la comparaison base/tête et entre réglages se fait hors banc.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltStarten } from "./p057-_welt.mjs";

const AUS = process.env.RNF_AUS || path.join(os.tmpdir(), "rnf-ln-dossier");
const SCHALTER = process.env.RNF_DOSSIER_SCHALTER || "";
const ZU = (process.env.RNF_MONAT_ZU || "").split(",").map((s) => s.trim()).filter(Boolean);
const OHNE = (process.env.RNF_PROFILE_OHNE || "einsatzleiter,teamleiter,verwaltung").split(",");
const MAX = Number(process.env.RNF_MAX || 4);
let W;
beforeAll(async () => {
  fs.mkdirSync(AUS, { recursive: true }); W = await weltStarten();
  if (SCHALTER) await W.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ "ln:dossier_monatssperre": SCHALTER })]);
  if (ZU.length) {
    const alt = (await W.db.query("select value from public.app_state where key = 'state:monatsabschluss'")).rows[0];
    const S = alt && alt.value ? JSON.parse(alt.value) : {};
    for (const m of ZU) S[m] = { ...(S[m] || {}), monat: m, status: "geschlossen", am: "2026-11-12T00:00:00.000Z", von: "banc" };
    await W.db.query(`insert into public.app_state (key, value, version) values ('state:monatsabschluss', $1, 1)
      on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify(S)]);
  }
}, 600000);
afterAll(async () => { if (W) await W.stoppen(); });
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

async function dossierReiter(page) {
  await page.evaluate(() => { const p = "/ln"; history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); });
  await warten(2000);
  const ok = await page.evaluate(() => { const b = [...document.querySelectorAll("button, [role=tab]")].find((x) => (x.innerText || "").trim().split("\n")[0].trim() === "LN-Dossier" && x.getBoundingClientRect().width > 0); if (b) b.click(); return !!b; });
  await warten(2000);
  return { reiter: ok, schirm: await page.evaluate(() => !!document.querySelector('[data-anker="lnd-schirm"]')),
    eintraege: await page.evaluate(() => document.querySelectorAll('[data-anker="lnd-file-eintrag"]').length) };
}
const knoepfe = () => {
  const l = (a) => { const b = document.querySelector(`[data-anker="${a}"]`); return b ? { da: true, disabled: b.disabled, title: b.getAttribute("title") || "" } : { da: false }; };
  return { setzen: l("lnd-phase-setzen"), zurueck: l("lnd-phase-zurueck"),
    kopf: ((document.querySelector('[data-anker="lnd-schirm"] .lnd-entscheidung, [data-anker="lnd-schirm"]') || {}).innerText || "").match(/\d{2}\.\d{2}[^\n]{0,40}/g)?.slice(0, 3) || [] };
};

describe(`ln-dossier · Phase setzen (schalter=${SCHALTER || "AUS"}, Monat zu=${ZU.join(",") || "—"})`, () => {
  for (const drole of ["chefin", ...OHNE]) {
    it(`${drole}`, async () => {
      const page = await W.anmelden(drole, { width: 1280, height: 800 });
      await warten(3000);
      const r = { drole, schalter: SCHALTER || "AUS", zu: ZU, ...(await dossierReiter(page)), dossiers: [] };
      for (let i = 0; i < Math.min(MAX, r.eintraege); i++) {
        const name = await page.evaluate((i) => { const e = document.querySelectorAll('[data-anker="lnd-file-eintrag"]')[i]; if (!e) return null; e.click(); return (e.innerText || "").trim().replace(/\s+/g, " ").slice(0, 80); }, i);
        await warten(2500);
        r.dossiers.push({ i, name, ...(await page.evaluate(knoepfe)) });
      }
      fs.writeFileSync(path.join(AUS, `lnd-${drole}.json`), JSON.stringify(r, null, 1));
      await page.screenshot({ path: path.join(AUS, `lnd-${drole}.png`) });
      console.log(`RNF-LND ${JSON.stringify(r)}`);
      expect(W.fremd.filter((u) => !/nominatim|photon/.test(u)), "aucune requête hors machine (hors géocodage connu)").toEqual([]);
      if (drole === "chefin") { expect(r.schirm, "témoin : écran LN-Dossier ouvert (chefin)").toBe(true); expect(r.eintraege, "témoin : des dossiers dans la file").toBeGreaterThan(0); }
    }, 600000);
  }
});
