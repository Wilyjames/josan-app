// K7 · 25.12.2026 — perf:css_start_1225 : la feuille de DÉPART rend-elle chaque écran du démarrage comme la feuille entière ?
// L'app entière, connexion réelle. La feuille entière est RETENUE sur le réseau : tout ce qui se dessine l'est avec la feuille de départ. Toutes les 0,7 s, sur la
// même page et le même DOM, chaque élément (::before et ::after compris) est lu avec l'une puis avec l'autre ; un seul style calculé différent → rouge.
// Ensuite la feuille est libérée : elle doit prendre la place de l'autre, une seule fois.
//   node scripts/css-messung-1223/start-feuille-1225.mjs --karte <CLES.tsv> --dist <build> [--profile chefin,lohn] [--breiten 390,1440] [--thema dunkel] [--bilder <dossier>]
// « wahl » (dans --profile) : un compte à plusieurs profils, donc « Profil wählen ». Sortie 1 dès qu'un élément change.
import fs from "node:fs"; import path from "node:path"; const { bankStarten, KONTEN } = await import("../planspiel-abnahme-1222/bank.mjs");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, DIST = path.resolve(arg("dist")), A = fs.readdirSync(DIST + "/assets");
const ganz = A.find((f) => /^app-stil-(?!start-)[\w-]+\.css$/.test(f)), voll = fs.readFileSync(path.join(DIST, "assets", ganz), "utf8"), bank = await bankStarten({ karte: path.resolve(arg("karte")), dist: DIST });
const profile = arg("profile", [...new Set(KONTEN.map((k) => k.drole)), "wahl"].join()).split(","); let rot = 0;
const vergleich = (voll) => {
  const st = document.getElementById("josan-app-stil"); if (!st || st.media === "not all" || !/app-stil-start-/.test(st.href)) return null;
  let v = document.getElementById("probe-voll"); if (!v) { v = document.createElement("style"); v.id = "probe-voll"; v.media = "not all"; v.textContent = voll; st.after(v); const r = document.createElement("style"); r.id = "probe-ruhe"; r.textContent = "*,*::before,*::after{transition:none!important;animation:none!important}"; document.documentElement.append(r); }
  const el = [...document.querySelectorAll("body, body *")].filter((e) => !e.closest("script,style,svg *") && e.checkVisibility());
  const lesen = () => el.map((e) => [null, "::before", "::after"].map((ps) => { const c = getComputedStyle(e, ps); if (ps && c.content === "none") return ""; let t = ""; for (let i = 0; i < c.length; i++) t += c[i] + ":" + c.getPropertyValue(c[i]) + ";"; return t; }));
  const a = lesen(); v.media = "all"; st.disabled = true; const b = lesen(); st.disabled = false; v.media = "not all"; const diff = [];
  a.forEach((x, i) => x.forEach((t, k) => { if (t === b[i][k]) return; const m = (s) => Object.fromEntries(s.split(";").map((z) => [z.slice(0, z.indexOf(":")), z.slice(z.indexOf(":") + 1)])), p = m(t), q = m(b[i][k]); diff.push(`${el[i].tagName}.${String(el[i].className.baseVal ?? el[i].className).slice(0, 60)}${["", "::before", "::after"][k]} ` + Object.keys({ ...p, ...q }).filter((n) => p[n] !== q[n]).slice(0, 3).map((n) => `${n} ${p[n]}≠${q[n]}`).join(", ")); }));
  return { n: el.length, diff };
};
for (const p of profile) for (const breite of arg("breiten", "390,1440").split(",").map(Number)) {
  const wahl = p === "wahl", s = await bank.sitzung({ drole: wahl ? "chefin" : p, breite, planspiel: false }), page = s.page; await page.emulateMedia({ reducedMotion: "reduce", colorScheme: arg("thema") === "dunkel" ? "dark" : "light" });
  if (wahl) { await bank.db.query("update public.profiles set droles = $2 where email = $1", [s.konto.email, ["chefin", "lohn", "teamleiter", "verwaltung"]]); await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (/drole|profil|rolle/i.test(k)) localStorage.removeItem(k); for (const k of Object.keys(sessionStorage)) sessionStorage.removeItem(k); }); }
  let frei; const halt = new Promise((r) => { frei = r; }); await page.route("**/assets/" + ganz, async (r) => { await halt; await r.fulfill({ path: path.join(DIST, "assets", ganz), contentType: "text/css" }); });
  await page.goto(new URL(p === "mitarbeiter" ? "/ma/plan" : "/", page.url()).href, { waitUntil: "commit" }); if (arg("thema") === "dunkel") await page.addInitScript(() => { document.documentElement.dataset.theme = "dark"; }).then(() => page.reload({ waitUntil: "commit" }));
  let mal = 0, max = 0, text = ""; const alle = new Set(), ende = Date.now() + 9000;
  while (Date.now() < ende) { const r = await page.evaluate(vergleich, voll).catch(() => null); if (r) { mal += 1; max = Math.max(max, r.n); r.diff.forEach((d) => alle.add(d)); } await page.waitForTimeout(700); }
  text = (await page.evaluate(() => document.querySelector("#root").innerText)).replace(/\s+/g, " ").slice(0, 60); if (arg("bilder")) await page.screenshot({ path: path.join(arg("bilder"), `${p}-${breite}.png`) });
  frei(); const da = await page.waitForFunction((g) => { const l = document.querySelectorAll('link[href*="/app-stil-"]'); return l.length === 1 && l[0].id === "josan-app-stil" && l[0].href.endsWith(g) && !l[0].media; }, ganz, { timeout: 15000 }).then(() => true, () => false);
  const gut = mal > 0 && !alle.size && da; if (!gut) rot += 1;
  console.log(`${gut ? "ok " : "ROT"} ${p} ${breite} : ${mal} relevés, ${max} éléments, ${alle.size} différences, échange ${da ? "fait" : "PAS FAIT"} — ${text}`); for (const d of [...alle].slice(0, 6)) console.log("     ", d);
  await s.zu(); if (wahl) await bank.db.query("update public.profiles set droles = '{}' where email = $1", [s.konto.email]);
}
await bank.zu(); console.log(rot ? `ROUGE : ${rot}` : "VERT"); process.exit(rot ? 1 : 0);
