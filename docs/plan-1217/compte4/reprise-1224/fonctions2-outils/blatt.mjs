// FONCTIONS-2 · 24.12.2026 — LES FEUILLES : chaque bouton d'une page qui ouvre une feuille ; dans la feuille, le dernier bouton doit rester atteignable, rien ne doit dépasser.
// (même tête que css.mjs)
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

const NIE = /lösch|entfern|senden|absend|abmeld|export|herunter|download|pdf|csv|excel|druck|import|lexoffice|archiv|freigeb|zurücksetz|stornier|ablehn|annehm|genehmig|bestätig|übernehm|speicher|anwend|ausführ|abschlie|schließen$|kopier|teilen|anruf|whatsapp|mail|logout|sperr|entsperr|^an$|^aus$|^ja$|^nein$|^[‹›«»<>←→]$/i;
const KANDIDATEN = (nie) => { const M = document.querySelector("main") || document.querySelector(".content") || document.body, re = new RegExp(nie, "i"), da = new Set(), aus = [];
  for (const e of M.querySelectorAll("button,[role=button],a[href='#'],summary")) { if (e.closest("nav,header,aside,[role=dialog],.modal,.mx-sheet") || !e.getClientRects().length || e.disabled || e.getAttribute("role") === "tab" || e.getAttribute("aria-pressed") !== null) continue; if (e.tagName === "SUMMARY") continue;
    const t = (e.innerText || e.getAttribute("aria-label") || e.title || "").replace(/\s+/g, " ").trim(); if (!t || t.length > 60 || re.test(t)) continue; const k = t.replace(/\d+/g, "#") + "|" + (e.className || "").toString().split(" ")[0]; if (da.has(k)) continue; da.add(k); e.setAttribute("data-bl", String(aus.length)); aus.push(t); if (aus.length >= 45) break; }
  return aus; };
const SEL = "[role=dialog],dialog[open],.modal,.mx-sheet.on,.sheet.on,.pfg-dialog,.pfe-dialog";
const OFFEN = (sel) => [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 40 && getComputedStyle(e).visibility !== "hidden"; }).length;
/** Dans la feuille ouverte : ce qui ne s'atteint pas. */
const BLATT = (sel) => { const l = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 40; }); const d = l[l.length - 1]; if (!d) return null; const W = innerWidth, H = innerHeight, r = d.getBoundingClientRect(), aus = [];
  const rollt = (e) => { for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const c = getComputedStyle(x); if (/auto|scroll/.test(c.overflowY) && x.scrollHeight > x.clientHeight + 4) return x; } return document.documentElement.scrollHeight > H + 4 && getComputedStyle(d).position !== "fixed" && !d.closest(".modal-bg") ? document.documentElement : null; };
  const txt = (e) => (e.innerText || e.getAttribute("aria-label") || e.placeholder || e.title || e.name || e.type || "").replace(/\s+/g, " ").trim().slice(0, 50);
  for (const e of d.querySelectorAll("button,input,select,textarea,a[href],[role=button]")) { const q = e.getBoundingClientRect(); if (q.width < 1 || q.height < 1) continue; const c = getComputedStyle(e); if (c.visibility === "hidden" || +c.opacity < 0.05) continue;
    const sc = rollt(e);
    if ((q.bottom > H + 2 || q.top < -2) && !sc) aus.push(["bouton-inatteignable", txt(e), `y ${Math.round(q.top)}…${Math.round(q.bottom)} / ${H}`]);
    if (q.right > W + 2 || q.left < -2) { let quer = false; for (let x = e.parentElement; x; x = x.parentElement) if (/auto|scroll/.test(getComputedStyle(x).overflowX) && x.scrollWidth > x.clientWidth + 2) { quer = true; break; } if (!quer) aus.push(["bouton-hors-largeur", txt(e), `x ${Math.round(q.left)}…${Math.round(q.right)} / ${W}`]); }
    // couvert : un bouton visible dans l'écran mais sous autre chose (barre du bas, bouton J)
    if (q.top >= 0 && q.bottom <= H && q.left >= 0 && q.right <= W) { const o = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); if (o && !e.contains(o) && !o.contains(e) && !d.contains(o)) aus.push(["bouton-couvert", txt(e), `par ${(o.className || o.tagName).toString().slice(0, 40)}`]); } }
  if (r.width > W + 2) aus.push(["feuille-trop-large", "", `${Math.round(r.width)} / ${W}`]);
  const tit = d.querySelector("h1,h2,h3,h4,.modal-h,[class*=titel],b,strong"); return { titel: tit ? tit.innerText.replace(/\s+/g, " ").trim().slice(0, 60) : "", klasse: (d.className || d.tagName).toString().slice(0, 50), rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], d: aus }; };
const strom = fs.createWriteStream(path.join(AUS, `teil-${TEIL}.jsonl`)); const bank = await bankStarten({ karte: KARTE, dist: DIST, bauen: false, an: liste(arg("an")) }); await bank.db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", "chat:bilanz": "server" })]);
for (const { p, b, s: seiten } of pakete.filter((_, i) => i % N === Number(TEIL))) {
  let s; try { s = await bank.sitzung({ drole: p, breite: b, planspiel: false, ruhig: 300 }); } catch (e) { strom.write(JSON.stringify({ p, b, seite: "ANMELDUNG", fehler: String(e).slice(0, 200) }) + "\n"); continue; }
  if (p === "mitarbeiter") { await s.page.waitForTimeout(3500); await s.ruhig(); }
  for (const seite of seiten) { const name = seite || "start";
    const hin = async () => { if (seite) await s.geh("/" + seite); await s.page.waitForTimeout(1800); await s.ruhig(6000, 300); };
    try { await hin(); if (seite === seiten[0]) { await s.page.waitForTimeout(2500); await hin(); } } catch (e) { strom.write(JSON.stringify({ p, b, seite: name, fehler: String(e.message).slice(0, 160) }) + "\n"); continue; }
    const ort = await s.page.evaluate(() => location.pathname); const kand = await s.page.evaluate(KANDIDATEN, NIE.source).catch(() => []); let nBl = 0;
    for (let i = 0; i < kand.length; i++) { try {
      const k = s.page.locator(`[data-bl="${i}"]`).first(); if (!(await k.count()) || !(await k.isVisible().catch(() => false))) continue;
      const vor = await s.page.evaluate(OFFEN, SEL); await k.evaluate((e) => { e.scrollIntoView({ block: "center" }); e.click(); }); await s.page.waitForTimeout(700); await s.ruhig(2500, 250).catch(() => {});
      if (await s.page.evaluate((o) => location.pathname !== o, ort)) { await hin(); await s.page.evaluate(KANDIDATEN, NIE.source); continue; }
      const nach = await s.page.evaluate(OFFEN, SEL); if (nach <= vor) continue;
      const m = await s.page.evaluate(BLATT, SEL); if (!m) continue; nBl++;
      const css = await s.page.evaluate(PRUEFEN).catch(() => ({ d: [] })); m.css = css.d.filter((x) => x[0] !== "boîte" && x[0] !== "illisible");
      if ((m.d.length || m.css.length) && arg("bilder") === "ja") await s.bild(path.join(AUS, "bilder", `${p}-${name.replace(/\W/g, "_")}-${b}-${i}.jpg`)).catch(() => {});
      strom.write(JSON.stringify({ p, b, seite: name, knopf: kand[i], ...m }) + "\n");
      await s.page.keyboard.press("Escape"); await s.page.waitForTimeout(350);
      if ((await s.page.evaluate(OFFEN, SEL)) > vor) { const zu = await s.page.evaluate((sel) => { const l = [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width > 40); const d = l[l.length - 1]; if (!d) return false; const b = [...d.querySelectorAll("button")].find((x) => /^(abbrechen|schließen|zurück|✕|×|x|fertig|ok)$/i.test((x.innerText || x.getAttribute("aria-label") || "").trim()) || /schließen|close/i.test(x.getAttribute("aria-label") || x.title || "")); if (b) { b.click(); return true; } return false; }, SEL); await s.page.waitForTimeout(400);
        if (!zu || (await s.page.evaluate(OFFEN, SEL)) > vor) { await s.page.reload(); await s.page.waitForSelector("nav,header", { timeout: 60000 }); await s.ruhig(); if (p === "mitarbeiter") await s.page.waitForTimeout(3500); await hin(); await s.page.evaluate(KANDIDATEN, NIE.source); } }
    } catch (e) { strom.write(JSON.stringify({ p, b, seite: name, knopf: kand[i], fehler: String(e.message).slice(0, 120) }) + "\n"); } }
    strom.write(JSON.stringify({ p, b, seite: name, knoepfe: kand.length, blaetter: nBl }) + "\n"); }
  process.stderr.write(`[${TEIL}] ${p} ${b}\n`); await s.zu();
}
await new Promise((r) => strom.end(r)); await bank.zu(); process.exit(0);
