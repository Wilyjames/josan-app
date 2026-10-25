// Lecture seule : ou en est la piece de M01 (active ? archivee ?).
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { wiederholtPruefen, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
const NOM = "Alice Muster", TYPE = "Prüfungsschein 150 SA Sakra";
const attendre = (p, s, t = 45000) => wiederholtPruefen(async () => ({ ok: (await p.locator(s).count()) > 0 }), { timeoutMs: t, taktMs: 1200 });
const b = await chromium.launch({ headless: true, executablePath: resoudreCheminChromium() || undefined });
let c = null; const o = {};
try {
  c = await ouvrirCompte(b, "p-rolle-verwaltung", { pfad: "/dokumente" });
  await navigieren(c.page, "/dokumente");
  await attendre(c.page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
  await waehlen(c.page, "verwaltung.ma-wahl", NOM, { timeoutMs: 12000 });
  await c.page.waitForTimeout(2000);
  const k = c.page.locator('[data-anker="verwaltung.unterlagenkasten"]');
  o.actives = await k.locator('[data-anker="verwaltung.dokument"]', { hasText: TYPE }).count().catch(() => -1);
  o.actives_toutes = await k.locator('[data-anker="verwaltung.dokument"]').count().catch(() => -1);
  const a = c.page.locator("details.vw-archiv", { hasText: "Archivierte Dokumente" }).first();
  o.archiv_bloc = await a.count().then((n) => n > 0);
  if (o.archiv_bloc) {
    await a.locator("summary").click().catch(() => {});
    await c.page.waitForTimeout(1200);
    o.archivees = await a.locator("[data-archiv]", { hasText: TYPE }).count().catch(() => -1);
    o.archive_texte = (await a.innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 300);
  }
} catch (e) { o.erreur = e.message; } finally { if (c) await fermerCompte(c).catch(() => {}); }
await b.close().catch(() => {});
console.log(JSON.stringify(o, null, 2));
