// RECETTE (compte 4) · 23.12.2026 — l'état de TOUS les écrans d'une version : image, texte, refus du serveur, erreurs de page, écritures.
// App montée, monde inventé, clés de production. Deux passages (avant, après) se comparent ensuite avec vergleich.mjs.
//  node rundgang.mjs --arbre <dépôt> --dist <build> --karte <CLES.tsv> --aus <dossier> [--profile a,b] [--seiten x,y] [--breiten 390,1440] [--alle] [--teile 3] [--an clé,…]
import fs from "node:fs"; import path from "node:path"; import { spawn } from "node:child_process"; import { pathToFileURL } from "node:url";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); if (i < 0) return d; const w = process.argv[i + 1]; return w === undefined || w.startsWith("--") ? "ja" : w; };
const liste = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
const ARBRE = path.resolve(arg("arbre")), DIST = path.resolve(arg("dist")), KARTE = path.resolve(arg("karte")), AUS = path.resolve(arg("aus")), TEIL = arg("teil"), N = Number(arg("teile", 2));
const modul = (p) => import(pathToFileURL(path.join(ARBRE, p)).href);
if (!TEIL) {
  fs.mkdirSync(path.join(AUS, "bilder"), { recursive: true });
  const { bankStarten } = await modul("scripts/planspiel-abnahme-1222/bank.mjs"); const b = await bankStarten({ karte: KARTE, dist: DIST, bauen: false }); await b.zu();   // le monde est gardé dans un fichier
  const t0 = Date.now(), codes = await Promise.all(Array.from({ length: N }, (_, i) => new Promise((r) => spawn(process.execPath, [...process.argv.slice(1), "--teil", String(i)], { stdio: ["ignore", "inherit", "inherit"] }).on("exit", r))));
  const z = codes.flatMap((_, i) => fs.readFileSync(path.join(AUS, `teil-${i}.jsonl`), "utf8").split("\n").filter(Boolean)); fs.writeFileSync(path.join(AUS, "stand.jsonl"), z.join("\n") + "\n");
  console.log(`${z.length} vues en ${Math.round((Date.now() - t0) / 1000)} s → ${AUS}/stand.jsonl ; codes ${codes}`); process.exit(codes.some(Boolean) ? 1 : 0);
}
const { bankStarten } = await modul("scripts/planspiel-abnahme-1222/bank.mjs"); const { DISPO_ALLOW, DROLE_START } = await modul("src/lib/roles.js");
const PROFILE = ["chefin", "master", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm", "mitarbeiter"];
const MA = ["heute", "plan", "stunden", "chat", "tank", "material", "antr", "profil"].map((t) => "ma/" + t), ALLE = arg("alle") === "ja", nur = liste(arg("seiten")), prof = liste(arg("profile")), breiten = liste(arg("breiten", "390,1440")).map(Number);
const heim = Object.fromEntries(Object.entries(DROLE_START).filter(([p]) => p !== "master").map(([p, v]) => [v, p]));
const pakete = [];
for (const p of prof.length ? prof : PROFILE) for (const b of breiten) { if (p === "mitarbeiter" && b > 414) continue;
  let s = p === "mitarbeiter" ? MA : [...new Set(["", ...(DISPO_ALLOW[p] || []), "tagesberichte_team", "mein_zwilling", "projektierung"])].filter((v) => ALLE || nur.length || v === "" || (p === "chefin" ? !heim[v] || heim[v] === "chefin" : heim[v] === p) || (p === "master" && !DISPO_ALLOW.chefin.includes(v)));
  if (nur.length) s = s.filter((x) => nur.includes(x || "start")); for (let i = 0; i < s.length; i += 10) pakete.push({ p, b, s: s.slice(i, i + 10) }); }
pakete.sort((x, y) => y.s.length - x.s.length);
const strom = fs.createWriteStream(path.join(AUS, `teil-${TEIL}.jsonl`)); const bank = await bankStarten({ karte: KARTE, dist: DIST, bauen: false, an: liste(arg("an")) }); await bank.db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", "chat:bilanz": "server" })]);   // comme en production (voir offen.mjs)
for (const { p, b, s: seiten } of pakete.filter((_, i) => i % N === Number(TEIL))) {
  let s; try { s = await bank.sitzung({ drole: p, breite: b, planspiel: false, ruhig: 300 }); } catch (e) { strom.write(JSON.stringify({ p, b, seite: "ANMELDUNG", fehler: String(e).slice(0, 200) }) + "\n"); continue; }
  for (const seite of seiten) { const n0 = s.http4.length, k0 = s.konsole.length, w0 = s.schreiben.length, name = seite || "start"; let fehler;
    try { if (seite) await s.geh("/" + seite); let alt = "", gleich = 0; for (const bis = Date.now() + 15000; Date.now() < bis && gleich < 4;) { const j = await s.page.evaluate(() => { const t = document.body.innerText; return t.length + "|" + document.getElementsByTagName("*").length + (/wird (gerade )?(geladen|berechnet|gelesen)|werden geladen|nicht gelesen|Laden …/i.test(t) ? "|offen" + t.length : ""); }); gleich = j === alt ? gleich + (j.includes("offen") ? 0.4 : 1) : 0; alt = j; await s.page.waitForTimeout(250); } await s.ruhig(4000, 300); } catch (e) { fehler = String(e.message).slice(0, 160); }
    const m = await s.page.evaluate(() => ({ ort: location.pathname, text: document.body.innerText, hoehe: document.documentElement.scrollHeight, breit: document.documentElement.scrollWidth })).catch(() => ({}));
    await s.bild(path.join(AUS, "bilder", `${p}-${name.replace(/\W/g, "_")}-${b}.jpg`)).catch(() => {});
    strom.write(JSON.stringify({ p, b, seite: name, fehler, ...m, http4: s.http4.slice(n0), konsole: s.konsole.slice(k0), schreiben: s.schreiben.slice(w0).map((x) => x.methode + " " + x.pfad) }) + "\n"); }
  process.stderr.write(`[${TEIL}] ${p} ${b}\n`); await s.zu();
}
await new Promise((r) => strom.end(r)); await bank.zu(); process.exit(0);
