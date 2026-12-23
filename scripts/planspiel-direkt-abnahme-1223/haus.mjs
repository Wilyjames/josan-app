// C2-PLAN-ABNAHME · 23.12.2026 — RÉSERVE R4 : une maison, pièce par pièce, à côté de ce que dit la base inventée. HAUS="Unterkunft" SCHLUESSEL=state:unterkunft,… Se lit à l'œil, ne juge pas.
import { direktStarten } from "./bank-direkt.mjs"; import { stadtOeffnen, stand, tip, text, finden, zeilen } from "./stadt.mjs"; import path from "node:path";
const TMP = process.env.BANK_TMP, HAUS = process.env.HAUS || "Unterkunft", bank = await direktStarten({ karte: process.env.KARTE, an: ["planspiel:fassung_1223"], dist: process.env.DIST || path.join(TMP, "dist-motor"), bauen: !process.env.DIST });
const q = async (x) => { const r = await bank.sql(x); return r.rows || r; };
for (const k of (process.env.SCHLUESSEL || "").split(",").filter(Boolean)) console.log(`BASE ${k}: ${JSON.stringify((await q(`select value from public.app_state where key = '${k}'`))[0]?.value || null).slice(0, 3500)}`);
for (const [breite, hoehe] of [[1440, 900], [390, 844]]) { const s = await bank.sitzung({ drole: "chefin", breite, hoehe, planspiel: false }), { f, grund } = await stadtOeffnen(s, 90000); if (!f) throw new Error(grund); while ((await stand(f)) == null) await s.page.waitForTimeout(300); await s.ruhig(60000, 3000); await s.page.waitForTimeout(3000);
  console.log(`\n=== ${breite} · ${HAUS}: ${await finden(f, HAUS)}`); await s.page.waitForTimeout(1200); const n = await f.locator("#raumtabs button").count();
  for (let i = 0; i < n; i++) { const b = f.locator("#raumtabs button").nth(i), name = (await b.innerText()).replace(/\s+/g, " "), ok = await b[breite < 700 ? "tap" : "click"]({ timeout: 5000 }).then(() => "auf", (e) => "NICHT BEDIENBAR " + e.message.slice(0, 90)); await s.page.waitForTimeout(700);
    const z = zeilen(await text(f, "#seite")), a = z.findIndex((x) => /Der Weg durch das Haus/.test(x)), e = z.findIndex((x) => /Module in diesem Gebäude/.test(x)); console.log(`## ${name} · ${ok} · ${z.slice(a + 1, e < 0 ? 60 : e).join(" · ")}`); }
  await s.page.screenshot({ path: path.join(TMP, "bilder-direkt", `haus-${HAUS}-${breite}.png`) }); await s.zu(); }
await bank.zu(); process.exit(0);
