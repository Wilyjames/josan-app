// 23.12.2026 — app_config fällt beim Öffnen (503) und kommt zurück : wie lange, bis die Karte da ist ? In der echten App, erfundene Datenbank, nichts anderswo.
//   BANK_TMP=<cache> KARTE=<clés.tsv> [PROFIL=chefin] node scripts/glocken-ohne-karte-1223/karte-drei-wege.mjs <dist>
//  zeit : niemand tut etwas (soll ≤ 30 s nach dem Ende der Störung) · netz : das Gerät geht offline und wieder online (soll < 5 s) · klick : das Konto fällt mit, « Erneut versuchen » (soll < 5 s)
import path from "node:path";
const { bankStarten } = await import(process.cwd() + "/scripts/planspiel-abnahme-1222/bank.mjs"), drole = process.env.PROFIL || "chefin"; let rot = 0;
const bank = await bankStarten({ karte: process.env.KARTE, an: [], dist: path.resolve(process.argv[2]) });
for (const [weg, soll] of [["zeit", 31000], ["netz", 5000], ["klick", 5000]]) {
  const s = await bank.sitzung({ drole, breite: 1440, planspiel: false }), p = s.page || s.p; await s.ruhig(10000);
  let zu = true, karte = null, ab = 0;
  await s.ctx.route((u) => u.host === "bank.supabase.co" && (/\/app_config$/.test(u.pathname) || (weg === "klick" && /\/rest\/v1\//.test(u.pathname))), async (r) => {
    if (zu && r.request().method() !== "OPTIONS") { if (/app_config/.test(r.request().url())) ab += 1; return r.fulfill({ status: 503, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: '{"message":"Störung (Probe)"}' }); }
    if (/app_config/.test(r.request().url()) && r.request().method() === "GET" && karte === null) karte = Date.now(); return r.fallback();
  });
  await p.reload({ waitUntil: "domcontentloaded" }); const knopf = p.getByRole("button", { name: "Erneut versuchen" }).first();
  if (weg === "klick") await knopf.waitFor({ timeout: 120000 }); else await p.waitForSelector("nav", { timeout: 90000 });
  for (let i = 0; ab < 1 && i < 60; i += 1) await p.waitForTimeout(500);
  // Der Supabase-Client wiederholt einen 503 selbst einige Sekunden lang : erst wenn er aufgegeben hat, zählt unsere Wiederholung.
  let letzte = -1; while (letzte !== ab) { letzte = ab; await p.waitForTimeout(9000); }
  if (weg === "netz") await s.ctx.setOffline(true); await p.waitForTimeout(300); zu = false; const t = Date.now();
  if (weg === "netz") await s.ctx.setOffline(false); if (weg === "klick") await knopf.click();
  for (let i = 0; karte === null && i < 200; i += 1) await p.waitForTimeout(200);
  const ms = karte === null ? null : karte - t, ok = ms !== null && ms <= soll; if (!ok) rot += 1;
  console.log(`${ok ? "ok  " : "ROT "} ${weg}: Karte ${ms} ms nach dem Ende der Störung (soll ≤ ${soll}), davor ${ab} mal 503`); await s.zu();
}
await bank.zu(); process.exit(rot ? 1 : 0);
