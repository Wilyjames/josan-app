// Der Nachweis in der App des Mitarbeiters (Alba, jw-a), Dezember ist zu.
import fs from "node:fs"; const L = await import("./jwlib.mjs"); const S = process.env.S, basis = L.J.welt(L.W, L.KONTEN, process.env.UHR.slice(0, 10));
const welt = async (db) => { const r = await basis(db); await L.J.setzen(db, "state:monatsabschluss", JSON.parse(fs.readFileSync(`${S}/lohnz/dez-ab.json`, "utf8"))); await L.J.spiegeln(db); return r; };
const bank = await L.start({ welt }); const s = await bank.sitzung({ drole: "mitarbeiter", breite: 390, planspiel: false, uhr: new Date() }), p = s.page; await s.ruhig(15000, 2000); await p.waitForTimeout(2000);
const t = async (n) => { console.log(`== ${n} ${p.url().replace(/^https?:\/\/[^/]+/, "")}\n` + (await p.evaluate(() => document.body.innerText)).replace(/\n+/g, " | ").slice(0, 2600)); await p.screenshot({ path: `${S}/lohnz/ma-${n}.png` }); };
await t("start"); console.log("NAV", await p.evaluate(() => [...document.querySelectorAll("nav button, nav a, [role=tab]")].map((x) => x.innerText.trim())));
for (const w of (process.env.WEG || "").split(">").filter(Boolean)) { const k = p.getByText(w, { exact: true }); let ok = false; for (let i = 0; i < await k.count(); i++) if (await k.nth(i).isVisible()) { await k.nth(i).click(); ok = true; break; } await s.ruhig(12000, 1500); await p.waitForTimeout(1500); const sa = p.getByText(/Er verfällt nur/).first(); if (await sa.count()) await sa.scrollIntoViewIfNeeded(); await t(w + (ok ? "" : " (nicht gefunden)")); }
await bank.zu(); process.exit(0);
