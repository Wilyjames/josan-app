// PARCOURS 029 — petit harnais des bancs navigateur : monde r33 (PGlite, toutes migrations, demoData INVENTÉES),
// vite local, Chromium, réseau coupé hors 127.0.0.1 (scripts/r354/_harness.mjs). Rien ne sort de la machine.
import { chromium } from "playwright";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { viteStarten, anmelden } from "../../../scripts/r354/_harness.mjs";

export async function mitSitzung(drole, viewport, vorbereiten, spiel) {
  const { db } = await weltBauen({});
  if (vorbereiten) await vorbereiten(db);
  const vite = await viteStarten();
  const browser = await chromium.launch();
  try {
    const konto = KONTEN.find((k) => k.drole === drole);
    const s = await anmelden(browser, db, vite.port, konto, KONTEN, viewport);
    await s.page.waitForSelector("[data-view]", { timeout: 120000 }); await s.ruhig();
    return await spiel({ ...s, db });
  } finally {
    await browser.close().catch(() => {}); vite.beenden(); await db.close().catch(() => {});
  }
}

export async function kvSetzen(db, key, wert) {
  const n = (await db.query("select count(*)::int n from public.app_state where key = $1", [key])).rows[0].n;
  if (n) await db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [key, JSON.stringify(wert)]);
  else await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", [key, JSON.stringify(wert)]);
}
