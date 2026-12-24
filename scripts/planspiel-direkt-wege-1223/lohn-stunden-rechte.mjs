// C4-ABNAHME-3 · 24.12.2026 — « Stunden anders als geplant » (Z4) : quel profil voit les cas, lequel voit un montant ? Heures inventées, rien n'est réglé.
//   KARTE=… node …/lohn-stunden-rechte.mjs <dist> [dossier d'images]
import path from "node:path"; const bank = await (await import(process.cwd() + "/scripts/planspiel-abnahme-1222/bank.mjs")).bankStarten({ karte: process.env.KARTE, dist: path.resolve(process.argv[2]) });
const q = async (s, p) => (await bank.db.query(s, p)).rows, BILD = process.argv[3]; await bank.kartePosen(["zwilling:nach_planspiel_1223", "zwilling:lohn_kette_1223"]);
const roh = (await q("select value from public.app_state where key='state:ist'"))[0].value, text = typeof roh === "string", v = text ? JSON.parse(roh) : roh; let n = 0;
for (const [k, x] of Object.entries(v)) if (/^(05\.10|12\.10|09\.11|16\.11)/.test(k) && x.st === "ok" && n < 60) { x.bis = n % 7 === 6 ? "13:00" : "17:00"; n += 1; }
await q("update public.app_state set value=$1 where key='state:ist'", [JSON.stringify(v)]); console.log("Schichten mit anderen Stunden:", n);
const GELD = /-?\d[\d.]*,\d\d ?€/g, WER = (process.env.NUR || "chefin,master,lohn,teamleiter,einsatzleiter,qm,verwaltung,projektmanager,mitarbeiter").split(",");
const lauf = async (d, w = "") => {
  const s = await bank.sitzung({ drole: d, breite: 1440, hoehe: 900, planspiel: false }), p = s.page; await s.ruhig(20000); let auf = "";
  for (const ort of ["/tagesberichte_team", "/mein_zwilling"]) {
    await s.geh(ort); await p.waitForTimeout(6000);
    for (const re of [/^Entscheidungen & Abläufe/, /^Abläufe/]) { const tab = p.locator("button:visible, [role=tab]:visible").filter({ hasText: re }).first(); if (await tab.count()) { await tab.evaluate((e) => e.click()); await p.waitForTimeout(4000); } }
    const knopf = p.locator('main [data-geste="lohnkette-oeffnen"]:visible, main button:visible:has-text("Lohn-Monat")').first();
    for (let i = 0; i < 10 && !(await knopf.count()); i += 1) await p.waitForTimeout(2000);
    if (await knopf.count()) { for (let i = 0; i < 15 && (await knopf.isDisabled()); i += 1) await p.waitForTimeout(2000); await knopf.evaluate((e) => e.click()); await p.waitForTimeout(12000); auf = ort; break; }
  }
  if (!auf && BILD) await p.screenshot({ path: `${BILD}/lsr-${d}-nichts.png` });
  const r = await p.evaluate(() => { const g = (a) => document.querySelector(`[data-anker="${a}"]`), t = (e) => (e ? e.innerText.replace(/\s+/g, " ") : ""); return { faelle: t(g("abn.lohn-stunden")), gesehen: t(g("abn.lohn-stunden-gesehen")), main: document.querySelector("main")?.innerText || "" }; });
  console.log(`== ${d}${w}: Lohn-Monat ${auf ? `offen über ${auf}` : "nicht zu sehen"}; Fälle: ${r.faelle ? `ja (${r.faelle.slice(0, 160)})` : "nein"}; Gesehen: ${r.gesehen ? "ja" : "nein"}; Beträge im Schirm: ${(r.main.match(GELD) || []).length}`);
  if (auf && r.faelle) { const b = p.locator('[data-geste="lohn-stunden-auf"]'); if (await b.count()) { await b.evaluate((e) => e.click()); await p.waitForTimeout(1500); } for (const z of await p.locator(".abn-std-kopf [aria-expanded=false]").all()) await z.evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(800);
    const x = await p.evaluate(() => { const e = document.querySelector('[data-anker="abn.lohn-stunden"]'); return { t: e.innerText.replace(/\s+/g, " "), f: e.querySelectorAll(".abn-std-faelle li").length, k: e.querySelectorAll("input:disabled").length }; }); console.log(`   aufgeklappt: ${x.f} Schichten, gesperrte Kästchen ${x.k}, Beträge ${(x.t.match(GELD) || []).length}; ${x.t.slice(0, 330)}`); }
  if (auf) { console.log("   Schritte:", r.main.split("\n").filter((l) => /Stundensatz|Freigabe|freigegeben|nicht gelesen/i.test(l)).slice(0, 5).join(" | ").slice(0, 420)); if (BILD) await p.screenshot({ path: `${BILD}/lsr-${d}${w ? "-ohne" : ""}.png` }); }
  await s.zu();
};
for (const d of WER) await lauf(d).catch((e) => console.log("==", d, "FEHLER", String(e.message).slice(0, 200)));
await q("delete from public.role_permissions where permission='sonder.verdienst_je_person' and rolle::text='lohn'"); await lauf("lohn", " ohne « Beträge je Person »").catch((e) => console.log("FEHLER", e.message.slice(0, 200)));
await bank.zu(); process.exit(0);
