// S4-VERBUNDEN · 23.12.2026 — L'ÉCRAN « AUDIT-PROBE » DANS L'APP MONTÉE (base PGlite inventée) : menu, liste, Akte, probe lancée, retour vivant.
//   BANK_TMP=<d> node scripts/smart-verbunden-1223/audit-probe.mjs --karte <CLES-PROD.tsv> --bilder <d> [--breite 360] [--dunkel 1] [--drole qm]
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const breite = Number(arg("breite", 360)), drole = arg("drole", "chefin"), dunkel = !!arg("dunkel");
let rot = 0; const ok = (n, w, m = "") => { if (!w) rot++; console.log(w ? "ok  " : "ROT ", n, m); };
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223"] });
const s = await bank.sitzung({ drole, breite, planspiel: false }), p = s.page, F = []; p.on("pageerror", (e) => F.push(e.message.slice(0, 200)));
if (dunkel) await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
const bild = (n) => p.screenshot({ path: path.join(arg("bilder", "/tmp"), `audit-probe-${n}-${drole}-${breite}${dunkel ? "-dunkel" : ""}.png`) });
const text = () => p.locator('[data-anker="audit-probe.schirm"]').innerText().then((t) => t.replace(/\s+/g, " "));
try {
  if (breite >= 1000) { const e = await p.locator("nav button:visible, nav a:visible").filter({ hasText: /^\s*Audit-Probe\s*$/ }).count(); ok("Menü: genau ein Eintrag", e === 1, String(e)); }
  await s.geh("/auditprobe"); await p.waitForSelector('[data-anker="audit-probe.schirm"][aria-busy="false"]', { timeout: 30000 }); ok("vorher", true, (await text()).slice(0, 300)); await bild("vorher");
  await p.locator('[data-anker="audit-probe.akte"]').first().click(); const k = p.locator('[data-anker="akte.audit-probe-starten"]'); await k.waitFor({ timeout: 30000 }); await k.click(); await s.ruhig(10000);
  await p.waitForTimeout(1500); await p.keyboard.press("Escape"); await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^(✕|×|Schließen)$/.test(x.innerText.trim()) || x.getAttribute("aria-label") === "Schließen"); if (b) b.click(); });
  const lebt = await p.waitForSelector('[data-anker="audit-probe.gemessen"] li', { timeout: 15000 }).then(() => true, () => false); ok("die Probe erscheint ohne Neuladen", lebt, (await text()).slice(0, 500));
  const m = await p.evaluate(() => ({ ueber: [...document.querySelectorAll('[data-anker="audit-probe.schirm"] *')].filter((x) => x.getBoundingClientRect().right > innerWidth + 1).length, klein: [...document.querySelectorAll('[data-anker="audit-probe.schirm"] button')].filter((b) => b.getBoundingClientRect().height < 43.5).length, titel: document.title })); ok("kein Überlauf, Ziele ≥ 44", !m.ueber && !m.klein, JSON.stringify(m));
  await p.waitForTimeout(500); await bild("nachher"); await p.locator('[data-anker="herkunft.knopf"]').first().click(); ok("Warum?", /Gedeckte Punkte/.test(await text())); await bild("warum");
} catch (e) { ok("Lauf", false, e.message.split("\n")[0]); await bild("FEHLER"); }
ok("keine Fehler in der Seite", !F.length, F.slice(0, 3).join(" | ")); await s.zu(); await bank.zu(); console.log(rot ? "ROT: " + rot : "GRÜN"); process.exit(rot ? 1 : 0);
