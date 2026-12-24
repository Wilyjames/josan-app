// FONCTIONS-2 · 24.12.2026 — le contrôle du CSS d'une version : chaque page, chaque largeur, clair et sombre.
// Même app montée que inventar.mjs (RECETTE). Relève : page plus large que l'écran, élément qui dépasse, texte coupé,
// texte écrasé, liste enfermée dans une boîte qui défile, texte illisible (contraste), lettres trop petites.
//  node css.mjs --arbre <dépôt> --dist <build> --karte <CLES.tsv> --aus <dossier> [--profile a,b] [--seiten x,y] [--breiten 390,1440] [--teile 3] [--dunkel] [--bilder]
import fs from "node:fs"; import path from "node:path"; import { spawn } from "node:child_process"; import { pathToFileURL } from "node:url";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); if (i < 0) return d; const w = process.argv[i + 1]; return w === undefined || w.startsWith("--") ? "ja" : w; };
const liste = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
const ARBRE = path.resolve(arg("arbre")), DIST = path.resolve(arg("dist")), KARTE = path.resolve(arg("karte")), AUS = path.resolve(arg("aus")), TEIL = arg("teil"), N = Number(arg("teile", 2)), DUNKEL = arg("dunkel") === "ja";
const modul = (p) => import(pathToFileURL(path.join(ARBRE, p)).href);
if (!TEIL) {
  fs.mkdirSync(path.join(AUS, "bilder"), { recursive: true });
  const { bankStarten } = await modul("scripts/planspiel-abnahme-1222/bank.mjs"); const b = await bankStarten({ karte: KARTE, dist: DIST, bauen: false }); await b.zu();
  const t0 = Date.now(), codes = await Promise.all(Array.from({ length: N }, (_, i) => new Promise((r) => spawn(process.execPath, [...process.argv.slice(1), "--teil", String(i)], { stdio: ["ignore", "inherit", "inherit"] }).on("exit", r))));
  const z = codes.flatMap((_, i) => fs.readFileSync(path.join(AUS, `teil-${i}.jsonl`), "utf8").split("\n").filter(Boolean)); fs.writeFileSync(path.join(AUS, "stand.jsonl"), z.join("\n") + "\n");
  console.log(`${z.length} vues en ${Math.round((Date.now() - t0) / 1000)} s → ${AUS}/stand.jsonl ; codes ${codes}`); process.exit(codes.some(Boolean) ? 1 : 0);
}
const { bankStarten } = await modul("scripts/planspiel-abnahme-1222/bank.mjs"); const { DISPO_ALLOW } = await modul("src/lib/roles.js");
const MA = ["heute", "plan", "stunden", "chat", "tank", "material", "antr", "profil"].map((t) => "ma/" + t), nur = liste(arg("seiten")), prof = liste(arg("profile", "chefin")), breiten = liste(arg("breiten", "390,1440")).map(Number);
const pakete = [];
for (const p of prof) for (const b of breiten) { if (p === "mitarbeiter" && b > 414) continue;
  let s = p === "mitarbeiter" ? MA : [...new Set(["", ...(DISPO_ALLOW[p] || [])])]; if (nur.length) s = s.filter((x) => nur.includes(x || "start")); for (let i = 0; i < s.length; i += 8) pakete.push({ p, b, s: s.slice(i, i + 8) }); }
pakete.sort((x, y) => y.s.length - x.s.length);

/** Dans la page : les défauts. Chaque défaut = [sorte, repère, texte, détail]. */
export const PRUEFEN = () => {
  const M = document.querySelector("[role=dialog],.modal,.sheet,.blatt") && [...document.querySelectorAll("[role=dialog],.modal,.sheet,.blatt")].filter((e) => e.getClientRects().length).pop() || document.querySelector("main") || document.querySelector(".content") || document.body;
  const W = innerWidth, aus = [], gesehen = new Set();
  const wo = (e) => { const a = e.closest("[data-anker]"); const k = a ? a.getAttribute("data-anker") : ""; const c = (e.className && typeof e.className === "string" ? e.className : "").split(/\s+/).filter(Boolean).slice(0, 2).join("."); return (k ? k + " " : "") + e.tagName.toLowerCase() + (c ? "." + c : ""); };
  const txt = (e) => (e.innerText || e.getAttribute("aria-label") || e.placeholder || "").replace(/\s+/g, " ").trim().slice(0, 70);
  const melde = (art, e, d) => { const k = art + "|" + wo(e) + "|" + txt(e); if (gesehen.has(k)) return; gesehen.add(k); const r = e.getBoundingClientRect(); aus.push([art, wo(e), txt(e), d, Math.round(r.top + scrollY)]); };
  const farbe = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,/]+/).map(parseFloat); return [p[0], p[1], p[2], p.length > 3 && !Number.isNaN(p[3]) ? p[3] : 1]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ueber = (o, u) => { const a = o[3]; return [o[0] * a + u[0] * (1 - a), o[1] * a + u[1] * (1 - a), o[2] * a + u[2] * (1 - a), 1]; };
  const grund = (e) => { const st = []; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); if (c.backgroundImage && c.backgroundImage !== "none") return null; const f = farbe(c.backgroundColor); if (f && f[3] > 0) { st.push(f); if (f[3] >= 0.999) break; } } let b = [255, 255, 255, 1]; const root = farbe(getComputedStyle(document.documentElement).backgroundColor) || farbe(getComputedStyle(document.body).backgroundColor); if (!st.length || st[st.length - 1][3] < 0.999) b = root && root[3] > 0 ? ueber(root, b) : b; for (let i = st.length - 1; i >= 0; i--) b = ueber(st[i], b); return b; };
  // 1. la page défile de côté
  const sw = document.documentElement.scrollWidth; if (sw > W + 2) aus.push(["page-large", "html", "", `${sw} > ${W}`, 0]);
  const alle = M.querySelectorAll("*"); let n = 0;
  for (const e of alle) { if (++n > 9000) break; if (e.closest("nav,header,aside,svg") && e.tagName !== "svg") continue; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue; const c = getComputedStyle(e); if (c.visibility === "hidden" || +c.opacity < 0.05 || c.display === "none") continue;
    const eigen = [...e.childNodes].some((k) => k.nodeType === 3 && k.nodeValue.trim().length > 1), knopf = /^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY|LABEL)$/.test(e.tagName) || e.getAttribute("role") === "button" || e.getAttribute("role") === "tab";
    // 2. dépasse de l'écran (à droite ou à gauche), sans ancêtre qui défile ou coupe
    if ((eigen || knopf) && (r.right > W + 3 || r.left < -3)) { let frei = true, geschnitten = false; for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const cx = getComputedStyle(x); if (/auto|scroll/.test(cx.overflowX)) { frei = false; break; } if (/hidden|clip/.test(cx.overflowX)) { const rx = x.getBoundingClientRect(); if (rx.right <= W + 3 && rx.left >= -3) { geschnitten = true; break; } } }
      if (geschnitten) melde("coupé-au-bord", e, `${Math.round(r.left)}…${Math.round(r.right)} / ${W}`); else if (frei) melde("hors-écran", e, `${Math.round(r.left)}…${Math.round(r.right)} / ${W}`); }
    // 3. coupé par un ancêtre (overflow hidden) : le bouton ou le texte dépasse la boîte qui le coupe
    if (eigen || knopf) { for (let x = e.parentElement, t = 0; x && x !== M.parentElement && t < 6; x = x.parentElement, t++) { const cx = getComputedStyle(x); const hx = /hidden|clip/.test(cx.overflowX), hy = /hidden|clip/.test(cx.overflowY); if (!hx && !hy) { if (/auto|scroll/.test(cx.overflowX + cx.overflowY)) break; continue; } const rx = x.getBoundingClientRect(); const dx = hx ? Math.max(r.right - rx.right, rx.left - r.left) : 0, dy = hy ? Math.max(r.bottom - rx.bottom, rx.top - r.top) : 0;
        if (dx > 6 || dy > 6) { if (x.tagName === "DETAILS" || cx.textOverflow === "ellipsis" || c.textOverflow === "ellipsis") break; melde("coupé", e, `dépasse de ${Math.round(Math.max(dx, dy))} px ${wo(x)}`); } break; } }
    // 4. texte coupé par des points de suspension : un bouton, un titre ou une case dont on ne lit pas la fin
    if (eigen && c.textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 2 && (knopf || /^(H1|H2|H3|H4|TH|B|STRONG)$/.test(e.tagName))) melde("points", e, `${e.clientWidth} / ${e.scrollWidth}`);
    // 5. texte écrasé : une colonne plus étroite que deux lettres et demie, ou un bouton court sur trois lignes
    if (eigen) { const fs = parseFloat(c.fontSize) || 14, t = txt(e), lh = parseFloat(c.lineHeight) || fs * 1.3; if (t.length >= 6 && r.width < fs * 2.6 && c.writingMode === "horizontal-tb") melde("écrasé", e, `${Math.round(r.width)} px de large`); else if (knopf && t.length <= 22 && t.length >= 4 && r.height > lh * 3.4 && r.width < 110) melde("écrasé", e, `${Math.round(r.width)}×${Math.round(r.height)}`);
      if (fs < 10) melde("trop-petit", e, `${fs} px`);
      // 6. contraste
      const v = farbe(c.color), g = grund(e); if (v && g && v[3] > 0.2) { const f = ueber(v, g), k = (Math.max(lum(f), lum(g)) + 0.05) / (Math.min(lum(f), lum(g)) + 0.05); if (k < 2.5) melde("illisible", e, `contraste ${k.toFixed(2)}`); } }
    // 7. liste enfermée : une boîte qui défile dans la page
    if (/auto|scroll/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 12 && e !== M && e.clientHeight > 30 && e.tagName !== "TEXTAREA" && e.tagName !== "SELECT") { const h = e.querySelector("h1,h2,h3,h4,summary,b,th"); aus.push(["boîte", wo(e), h ? txt(h) : txt(e).slice(0, 40), `${e.clientHeight} / ${e.scrollHeight}`, Math.round(r.top + scrollY)]); }
  }
  return { d: aus, h: document.documentElement.scrollHeight, n };
};
const strom = fs.createWriteStream(path.join(AUS, `teil-${TEIL}.jsonl`)); const bank = await bankStarten({ karte: KARTE, dist: DIST, bauen: false, an: liste(arg("an")) }); await bank.db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", "chat:bilanz": "server" })]);
for (const { p, b, s: seiten } of pakete.filter((_, i) => i % N === Number(TEIL))) {
  let s; try { s = await bank.sitzung({ drole: p, breite: b, planspiel: false, ruhig: 300 }); } catch (e) { strom.write(JSON.stringify({ p, b, seite: "ANMELDUNG", fehler: String(e).slice(0, 200) }) + "\n"); continue; }
  if (p === "mitarbeiter") { await s.page.waitForTimeout(3500); await s.ruhig(); }
  for (const seite of seiten) { const name = seite || "start"; let fehler;
    try { if (seite) { await s.geh("/" + seite); if (seite === seiten[0]) { await s.page.waitForTimeout(2500); await s.geh("/" + seite); } } let alt = "", gleich = 0; for (const bis = Date.now() + 15000; Date.now() < bis && gleich < 4;) { const j = await s.page.evaluate(() => { const t = document.body.innerText; return t.length + "|" + document.getElementsByTagName("*").length + (/wird (gerade )?(geladen|berechnet|gelesen)|werden geladen|nicht gelesen|Laden …/i.test(t) ? "|offen" + t.length : ""); }); gleich = j === alt ? gleich + (j.includes("offen") ? 0.4 : 1) : 0; alt = j; await s.page.waitForTimeout(250); } await s.ruhig(4000, 300); } catch (e) { fehler = String(e.message).slice(0, 160); }
    const ort = await s.page.evaluate(() => location.pathname).catch(() => "");
    for (const modus of DUNKEL ? ["hell", "dunkel"] : ["hell"]) { await s.page.evaluate((m) => { if (!document.getElementById("f2-ruhe")) { const st = document.createElement("style"); st.id = "f2-ruhe"; st.textContent = "*,*::before,*::after{transition:none!important;animation-duration:0s!important}"; document.head.appendChild(st); } document.documentElement.dataset.theme = m === "dunkel" ? "dark" : "light"; }, modus); await s.page.waitForTimeout(700);
      const m = await s.page.evaluate(PRUEFEN).catch((e) => ({ d: [], h: 0, fehler: String(e.message).slice(0, 120) }));
      if (arg("bilder") === "ja") await s.bild(path.join(AUS, "bilder", `${p}-${name.replace(/\W/g, "_")}-${b}-${modus}.jpg`), { fullPage: true }).catch(() => {});
      strom.write(JSON.stringify({ p, b, seite: name, modus, ort, fehler, ...m }) + "\n"); }
    await s.page.evaluate(() => { document.documentElement.dataset.theme = "light"; }); }
  process.stderr.write(`[${TEIL}] ${p} ${b}\n`); await s.zu();
}
await new Promise((r) => strom.end(r)); await bank.zu(); process.exit(0);
