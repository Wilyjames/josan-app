// DIST=jp SQL=alt|neu : quatre profils disent des phrases que Wily ne lit pas ; on compte ce qui arrive dans public.wily_lernt (base du banc, données inventées)
import fs from "node:fs";
const S = "/tmp/claude-0/s/687637655732/scratchpad", E = process.env; process.env.BANK_TMP = S + "/bank";
const { bankStarten } = await import(S + "/w/scripts/planspiel-abnahme-1222/bank.mjs");
const b = await bankStarten({ karte: `${S}/cles/prod.tsv`, dist: `${S}/bank/${E.DIST}`, bauen: false, an: ["josan:wily_lernt_1224"] });
const q = async (s) => (await b.db.query(s)).rows, lies = (d, e) => fs.readFileSync(`${S}/w/supabase/${d}/${fs.readdirSync(`${S}/w/supabase/${d}`).find((f) => f.endsWith(e))}`, "utf8");
const da = (await q("select to_regclass('public.wily_lernt') r"))[0].r; console.log("Tabelle im Bank-Welt:", da);
if (!da) await b.db.exec(lies("migrations", "_wily_lernt_1224.sql")); if (E.SQL === "neu") await b.db.exec(lies("migrations", "_wily_lernt_namen_1225.sql"));
const SAETZE = ["bude dicht machen oder wat nu mit dem krempel", "wuppen wir dat ding mit A-9001 noch", "schnackel mal die plörre rüber", "wat is mit der omme von drüben"], FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])';
for (const wer of ["chefin", "einsatzleiter", "teamleiter", "mitarbeiter"]) {
  try {
    const ma = wer === "mitarbeiter", s = await b.sitzung({ drole: wer, breite: ma ? 390 : 1440, hoehe: 900, planspiel: false }), p = s.page;
    if (!ma) { await s.geh("/assistent"); await s.ruhig(15000, 900); } else { await s.ruhig(15000, 900); await p.locator('[data-anker="ma-tab-heute"]').first().click(); await p.waitForTimeout(2500); await p.locator('[data-anker="heute.josan"]').first().click({ timeout: 5000 }).catch(() => {}); await s.ruhig(8000, 700); }
    const f = ma ? p.locator(FELD).last() : p.locator(FELD).first(); await f.waitFor({ state: "visible", timeout: 45000 }).catch(() => {}); if (!(await f.isVisible().catch(() => false))) { await p.screenshot({ path: `${S}/lernt-${wer}.png` }); console.log(wer, "KEIN FELD", p.url()); await s.ctx.close(); continue; }
    for (const t of SAETZE) { if (!ma && (!/\/assistent/.test(p.url()) || !(await f.isEditable().catch(() => false)))) { console.log(wer, "SEITE", p.url()); await p.screenshot({ path: `${S}/lernt-${wer}.png` }); await s.geh("/assistent"); await s.ruhig(9000, 700); await f.waitFor({ state: "visible", timeout: 30000 }).catch(() => {}); } await f.fill(t); await f.press("Enter"); for (let i = 0; i < 90; i++) { await p.waitForTimeout(500); if (i > 4 && await p.evaluate(() => { const c = [...document.querySelectorAll('[data-anker="assistent.faden"]')].pop(); return !!c && !!c.innerText.trim() && !/denkt nach|wird gelesen|liest nach|Ich schaue/.test(c.innerText.slice(-200)); }) && await f.isEditable().catch(() => false)) break; } await p.waitForTimeout(1500); console.log(wer, "|", t, "→", (await p.evaluate(() => { const c = document.querySelector('[data-anker="assistent.faden"]'); return c ? c.innerText.replace(/\n+/g, " ").slice(-230) : ""; }))); }
    console.log(wer, "RUFE", JSON.stringify(s.rufe.filter((r) => /wily_lernt/.test(JSON.stringify(r))).slice(0, 8)).slice(0, 500));
    await s.ctx.close();
  } catch (e) { console.log(wer, "FEHLER", String(e).slice(0, 300)); }
  console.log(wer, "TABELLE", JSON.stringify(await q("select satz, anzahl, profile from public.wily_lernt order by satz")));
}
await b.zu(); process.exit(0);
