import fs from "node:fs"; process.env.TZ = "Europe/Berlin"; const S = "/tmp/claude-0/s/752535486673/scratchpad";
const { bankStarten } = await import("/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"), { weltFilm } = await import(S + "/welt-film.mjs");
const bank = await bankStarten({ karte: S + "/outils/bank/CLES-PROD-1800.tsv", an: ["planspiel:fassung_1223", "planspiel:fassung_einstellen_1223", "planspiel:fassung_alle_profile_1223", "planspiel:rechte_1223", "team:wily_buero_1225", "team:wily_faden_1224", "josan:wily_plattform_1224", "josan:zwilling_eins_1223"], ohne: process.env.MODUL ? [] : ["nav:zwilling_modul_1224"], welt: weltFilm() });
const lauf = (n, f) => f().then(() => console.log("OK", n), (e) => console.log("ROT", n, String(e).slice(0, 500)));
const lesung = async () => {
  const s = await bank.sitzung({ drole: "chefin", breite: 1440, planspiel: false }), p = s.page, K = '[data-geste="planspiel-reiter-planspiel"]';
  await p.context().addInitScript(() => { if (/\/direkt(\.html)?$/.test(location.pathname)) { window.LESUNG = {}; addEventListener("message", (e) => { const m = e.data; if (m && m.art === "stand") for (const k of ["d1", "d2", "d3"]) if (m[k]) window.LESUNG[k] = typeof m[k] === "string" ? m[k] : JSON.stringify(m[k]); }); } });
  await p.waitForSelector("nav", { timeout: 90000 }); await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.click(K);
  const t0 = Date.now(); let L = null, still = 0, war = "";
  const ganz = (l) => { if (!(l && l.d1 && l.d2 && l.d3 && /"kern":\{"heute"/.test(l.d3)) || JSON.parse(l.d2).wird) return false; const k = [l.d1, l.d2, l.d3].map((x) => x.length).join(); if (k !== war) { war = k; still = Date.now(); } return Date.now() - still > 8000; };
  while (Date.now() - t0 < 240000 && !ganz(L)) { await new Promise((r) => setTimeout(r, 1000)); for (const f of p.frames()) if (/\/direkt(\.html)?(\?|$)/.test(f.url())) L = await f.evaluate(() => window.LESUNG).catch(() => L); }
  if (!L || !L.d3) throw new Error("keine Lesung"); fs.writeFileSync(S + "/daten-neu.json", JSON.stringify(L)); await p.context().close();
};
const team = (drole, breite, dunkel, frage) => async () => {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: breite < 500 ? 2 : 1 }), p = s.page, n = `${S}/leben/team-${drole}-${breite}${dunkel ? "-dunkel" : ""}`;
  await p.waitForSelector("nav", { timeout: 90000 }); if (dunkel) await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await s.geh("/showroom"); await p.waitForSelector('[data-anker="team.zeile.wily"]', { timeout: 40000 }); await s.ruhig(8000); await p.screenshot({ path: n + "-0.png" });
  await p.click('[data-anker="team.zeile.wily"]'); await p.waitForSelector("#wily-faden .wtm-start", { timeout: 30000 }); await s.ruhig(8000); await p.waitForTimeout(900); await p.screenshot({ path: n + "-1.png" });
  console.log(n.split("/").pop(), await p.evaluate(() => ({ orte: [...document.querySelectorAll(".wtb-ort")].map((x) => x.textContent), quer: document.documentElement.scrollWidth - innerWidth, start: (() => { const e = document.querySelector(".wtm-start"); return [e.scrollHeight, e.clientHeight]; })() })));
  if (frage) { await p.click("#wily-faden .wtm-blatt>.wtm-bsp"); await p.waitForSelector("#wily-faden .ja-antwort", { timeout: 40000 }); await s.ruhig(8000); await p.waitForTimeout(1500); await p.screenshot({ path: n + "-2.png" });
    await p.click('[data-anker="team.wily.zwilling"]'); await p.waitForTimeout(12000); console.log("Stadt:", p.url(), p.frames().map((f) => new URL(f.url()).pathname).join()); await p.screenshot({ path: n + "-3.png" }); }
  console.log(n.split("/").pop(), "Konsole", s.konsole.slice(0, 3), JSON.stringify(s.http4.slice(0, 3)).slice(0, 500)); await p.context().close();
};
const was = process.argv.slice(2);
if (!was.length || was.includes("lesung")) await lauf("Lesung", lesung);
if (!was.length || was.includes("team")) { await Promise.all([lauf("EL 1440", team("einsatzleiter", 1440, false, true)), lauf("EL 390", team("einsatzleiter", 390, false, true))]); await Promise.all([lauf("FP 1440 dunkel", team("fuhrpark", 1440, true, false)), lauf("CH 390 dunkel", team("chefin", 390, true, true))]); }
if (was.includes("ch")) await Promise.all([lauf("CH 390 dunkel", team("chefin", 390, true, true)), lauf("CH 1440", team("chefin", 1440, false, true))]);
await bank.zu(); process.exit(0);
