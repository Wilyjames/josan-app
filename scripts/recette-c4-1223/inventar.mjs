// RECETTE (compte 4) · 24.12.2026 — L'INVENTAIRE d'une version : chaque titre, onglet, colonne, bouton, champ et texte de chaque page, avec sa place ; puis tout déplié ; puis chaque onglet ouvert.
// Même app montée que rundgang.mjs. Deux passages (avant, après) se comparent avec inventar-vergleich.py.
// App montée, monde inventé, clés de production. Deux passages (avant, après) se comparent ensuite avec vergleich.mjs.
//  node inventar.mjs --arbre <dépôt> --dist <build> --karte <CLES.tsv> --aus <dossier> [--profile a,b] [--seiten x,y] [--breiten 390,1440] [--alle] [--teile 3] [--an clé,…]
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
/** Dans la page : tout ce qui se voit (v), et ce qui est là mais fermé (z). k = titre / onglet / bouton / colonne / champ / texte. */
const LESEN = () => {
  const M = document.querySelector("main") || document.querySelector(".content") || document.body, v = [], z = [];
  const art = (e) => { const x = e.closest("[role=tab],button,summary,a,th,h1,h2,h3,h4,h5,h6,[role=heading],label,legend,option,td"); if (!x || !M.contains(x)) return "text"; const n = x.tagName.toLowerCase(); return x.getAttribute("role") === "tab" ? "onglet" : n === "summary" || n === "button" || n === "a" ? "bouton" : n === "th" ? "colonne" : n === "td" ? "case" : n === "label" || n === "legend" ? "champ" : n === "option" ? "choix" : "titre"; };
  const w = document.createTreeWalker(M, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const s = n.nodeValue.replace(/\s+/g, " ").trim(); if (s.length < 2) continue; const e = n.parentElement; if (!e || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(e.tagName) || e.closest("nav,header,aside")) continue;
    const a = art(e), r = e.getClientRects()[0], c = r && getComputedStyle(e), da = !!r && r.width > 1 && r.height > 1 && c.visibility !== "hidden" && +c.opacity > 0.05; (da && a !== "choix" ? v : z).push([a, s.slice(0, 160), r ? Math.round(r.top + scrollY) : -1, c ? Math.round(parseFloat(c.fontSize)) : 0, c ? +c.fontWeight || 400 : 0]); }
  for (const e of M.querySelectorAll("input,textarea,select,button,[role=button]")) { if (e.closest("nav,header,aside")) continue; const s = e.placeholder || (!e.textContent.trim() || e.tagName === "SELECT" ? e.getAttribute("aria-label") || e.title : ""); if (!s) continue; const r = e.getClientRects()[0]; (r ? v : z).push(["champ", s.slice(0, 160), r ? Math.round(r.top + scrollY) : -1, 0, 0]); }
  return { v, z, h: document.documentElement.scrollHeight };
};
/** Dans la page : tout déplier (details, aria-expanded=false), jamais un menu ni une bulle ⓘ. */
const AUFKLAPPEN = async () => {
  const M = document.querySelector("main") || document.querySelector(".content") || document.body, da = new Set(), ort = location.pathname; let n = 0;
  for (let i = 0; i < 4 && location.pathname === ort; i++) { const l = [...M.querySelectorAll("details:not([open])>summary,button[aria-expanded=false],[role=button][aria-expanded=false]")].filter((e) => e.getClientRects().length && !da.has(e) && !/ⓘ/.test(e.innerText) && !e.closest("nav,header,aside") && !e.getAttribute("aria-haspopup")); if (!l.length) break;
    for (const e of l.slice(0, 80)) { da.add(e); n++; e.click(); await new Promise((r) => setTimeout(r, 40)); } await new Promise((r) => setTimeout(r, 600)); }
  return n;
};
const TABS = () => { const M = document.querySelector("main") || document.querySelector(".content") || document.body; const l = [...M.querySelectorAll("button,[role=tab]")].filter((e) => { if (!e.getClientRects().length || e.closest("nav,header,aside")) return false; const s = e.innerText.trim(); if (!s || /^(An|Aus|Ein|Ja|Nein|Tag|KW|Woche|Monat|Vertrag|Woche und Monat|[‹›«»+–-])$/i.test(s) || e.getAttribute("aria-pressed") !== null) return false;
    if (e.getAttribute("role") === "tab" || /(^|\s)tab(\s|$)|(^|\s)tab\./.test(e.className)) return true; const g = [...e.parentElement.children].filter((x) => x.tagName === "BUTTON"); return g.length > 1 && g.filter((x) => /(^|\s)on(\s|$)/.test(x.className)).length === 1 && g.every((x) => !/^(An|Aus)$/.test(x.innerText.trim())); }); l.forEach((e, i) => e.setAttribute("data-inv", String(i))); return l.map((e) => [e.innerText.replace(/\s+/g, " ").trim().slice(0, 60), e.getAttribute("aria-selected") === "true" || /\b(active|on|an|aktiv)\b/.test(e.className)]); };
const strom = fs.createWriteStream(path.join(AUS, `teil-${TEIL}.jsonl`)); const bank = await bankStarten({ karte: KARTE, dist: DIST, bauen: false, an: liste(arg("an")) }); await bank.db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", "chat:bilanz": "server" })]);   // comme en production (voir offen.mjs)
for (const { p, b, s: seiten } of pakete.filter((_, i) => i % N === Number(TEIL))) {
  let s; try { s = await bank.sitzung({ drole: p, breite: b, planspiel: false, ruhig: 300 }); } catch (e) { strom.write(JSON.stringify({ p, b, seite: "ANMELDUNG", fehler: String(e).slice(0, 200) }) + "\n"); continue; }
  for (const seite of seiten) { const n0 = s.http4.length, k0 = s.konsole.length, w0 = s.schreiben.length, name = seite || "start"; let fehler;
    try { if (seite) { await s.geh("/" + seite); if (seite === seiten[0]) { await s.page.waitForTimeout(2500); await s.geh("/" + seite); } } let alt = "", gleich = 0; for (const bis = Date.now() + 15000; Date.now() < bis && gleich < 4;) { const j = await s.page.evaluate(() => { const t = document.body.innerText; return t.length + "|" + document.getElementsByTagName("*").length + (/wird (gerade )?(geladen|berechnet|gelesen)|werden geladen|nicht gelesen|Laden …/i.test(t) ? "|offen" + t.length : ""); }); gleich = j === alt ? gleich + (j.includes("offen") ? 0.4 : 1) : 0; alt = j; await s.page.waitForTimeout(250); } await s.ruhig(4000, 300); } catch (e) { fehler = String(e.message).slice(0, 160); }
    const m = { ort: await s.page.evaluate(() => location.pathname).catch(() => "") }; const lies = () => s.page.evaluate(LESEN).catch((e) => ({ v: [], z: [], h: 0, fehler: String(e.message).slice(0, 80) }));
    m.zu = await lies(); if (arg("bilder") === "ja") await s.bild(path.join(AUS, "bilder", `${p}-${name.replace(/\W/g, "_")}-${b}.jpg`)).catch(() => {});
    const tabs = await s.page.evaluate(TABS).catch(() => []); m.n = await s.page.evaluate(AUFKLAPPEN).catch(() => -1); m.auf = await lies(); m.tabs = {};
    // chaque onglet de la page, ouvert à son tour (texte seulement, plié puis déplié)
    for (const [i, [t, an]] of tabs.slice(0, 14).entries()) { if (an || !t) continue; try { const k = s.page.locator(`[data-inv="${i}"]`).first(); if (!(await k.count())) continue; await k.evaluate((e) => e.click()); await s.page.waitForTimeout(900); await s.ruhig(2500, 250).catch(() => {}); if (await s.page.evaluate((o) => location.pathname !== o, m.ort)) { m.tabs[t] = { ort: await s.page.evaluate(() => location.pathname) }; await s.geh(m.ort); await s.page.waitForTimeout(1500); await s.page.evaluate(TABS); continue; } const x = await lies(); await s.page.evaluate(AUFKLAPPEN).catch(() => 0); m.tabs[t] = { zu: x, auf: await lies() }; await s.page.evaluate(TABS); } catch (e) { m.tabs[t] = { fehler: String(e.message).slice(0, 80) }; } }
    strom.write(JSON.stringify({ p, b, seite: name, fehler, ...m, http4: s.http4.slice(n0) }) + "\n"); }
  process.stderr.write(`[${TEIL}] ${p} ${b}\n`); await s.zu();
}
await new Promise((r) => strom.end(r)); await bank.zu(); process.exit(0);
