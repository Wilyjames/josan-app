// ============================================================
//  C2-PLAN-ABNAHME · 23.12.2026 — TROUVER ET TOUCHER LA VILLE comme une personne : par ce qui est écrit, jamais par un identifiant de
//  donnée ou de maison. Un clic est un VRAI clic (souris ou doigt) : une cible couverte ou hors écran échoue.
// ============================================================
/** Le cadre de la ville que la personne VOIT : prêt (window.FERTIG === 1), et lui et ses cadres parents visibles. La page en direct prépare
 *  chaque lecture dans un cadre caché puis échange : garder un cadre en main montrerait l'ancien. */
async function sichtbar(page) {
  const gut = [];
  for (const f of page.frames()) {
    if (!(await f.evaluate(() => window.FERTIG === 1).catch(() => false))) continue;
    let ok = true, z = 0;
    for (let k = f; k.parentFrame() && ok; k = k.parentFrame()) { const e = await k.frameElement().catch(() => null); const w = e && (await e.evaluate((x) => { let o = 1; for (let n = x; n; n = n.parentElement) { const c = getComputedStyle(n); if (c.visibility === "hidden" || c.display === "none") return null; o *= +c.opacity; } const r = x.getBoundingClientRect(); return r.width > 50 && r.height > 50 && r.right > 0 && r.left < innerWidth && o > 0.5 ? (+getComputedStyle(x).zIndex || 0) + 1 : null; }).catch(() => null)); if (w == null) ok = false; else z = z * 100 + w; }
    if (ok) gut.push([z, f]);
  }
  return gut.length ? gut.sort((a, b) => b[0] - a[0])[0][1] : null;
}
export async function stadtFinden(page, ms = 45000) {
  const bis = Date.now() + ms; let f = null; while (!(f = await sichtbar(page)) && Date.now() < bis) await page.waitForTimeout(250); if (!f) return null;
  // une prise qui suit l'échange : chaque appel va au cadre visible à ce moment-là
  let jetzt = f; const frisch = async () => (jetzt = (await sichtbar(page)) || jetzt);
  const nochmal = async (tat) => { for (let i = 0; ; i++) { await frisch(); try { return await tat(jetzt); } catch (e) { if (i >= 5 || !/detached|destroyed|navigat/i.test(e.message)) throw e; await page.waitForTimeout(80); } } };   // l'échange tombe pendant la lecture : relire dans le nouveau cadre
  return { page: () => page, locator: (...a) => jetzt.locator(...a), frisch, cadre: () => jetzt, evaluate: (...a) => nochmal((k) => k.evaluate(...a)), waitForFunction: (...a) => nochmal((k) => k.waitForFunction(...a)) };
}
/** L'entrée dans l'app : Mein digitaler Zwilling › Planspiel, par les mots du menu. Rend { f, weg } ; f = null avec la raison. */
export async function stadtOeffnen(s, ms = 45000) {
  const p = s.page, weg = [];
  if (!(await stadtFinden(p, 500))) {
    await s.geh("/mein_zwilling"); weg.push("Mein digitaler Zwilling");
    const reiter = p.locator('button, a, [role="tab"]').filter({ hasText: /^\s*Planspiel\s*$/ }).first();
    if (await reiter.waitFor({ timeout: 30000 }).then(() => true, () => false)) { await s.ruhig(6000); await reiter.click().catch(() => {}); weg.push("Planspiel"); } else return { f: null, weg, grund: "Eingang „Planspiel“ nicht gefunden" };
  }
  const f = await stadtFinden(p, ms); if (f) return { f, weg };
  const wirt = await p.evaluate(() => { const h = document.querySelector('[role="dialog"][data-phase]'); return h ? `Rahmen da, Phase ${h.dataset.phase}, ${h.querySelector("iframe") ? "Seite " + h.querySelector("iframe").getAttribute("src") : "keine Seite"}, es steht: ${[...h.querySelectorAll("p, button")].map((e) => e.innerText).join(" / ")}` : ""; }).catch(() => ""); if (wirt) return { f: null, weg, grund: wirt };
  const da = await p.evaluate(() => (window.PL_BEREIT ? "das bisherige Planspiel (ohne Direkt) ist offen" : "keine Stadt der neuen Fassung")).catch(() => "?");
  return { f: null, weg, grund: `keine Seite mit der neuen Stadt (${da})` };
}
const sauber = (t) => String(t || "").replace(/\s+/g, " ").trim();
/** Vrai clic sur le bouton visible qui porte ce nom (texte ou nom accessible) dans une zone. true, sinon la raison. */
export async function tip(f, name, { bekannt = false, in: zone = "body", welcher = 0, ms = 6000, rolle = "button, a, [role=button], summary, label" } = {}) {
  if (!bekannt && f.frisch) await f.frisch();
  const l = f.locator(zone).locator(rolle), re = name instanceof RegExp ? name : new RegExp("^" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$", "i");
  const bis = Date.now() + ms; let i = -1;
  do {
    const n = await l.evaluateAll((x) => x.map((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && c.visibility !== "hidden" && !e.disabled ? [(e.innerText || "").replace(/\s+/g, " ").trim(), e.getAttribute("aria-label") || "", e.title || ""] : null; })).catch(() => []);
    i = n.map((x, k) => (x && x.some((t) => t && re.test(t)) ? k : -1)).filter((k) => k >= 0)[welcher] ?? -1; if (i < 0) await new Promise((r) => setTimeout(r, 150));
  } while (i < 0 && Date.now() < bis);
  if (i < 0) return `nicht da: ${name}`;
  const fern = await l.nth(i).evaluate(() => matchMedia("(pointer: coarse)").matches).catch(() => false);
  return l.nth(i)[fern ? "tap" : "click"]({ timeout: ms }).then(() => true, (e) => `nicht bedienbar: ${name} (${sauber(e.message).match(/intercepts pointer events|outside of the viewport|not stable|not visible|detached/)?.[0] || sauber(e.message).slice(0, 90)})`);
}
/** Tout ce qui se lit à l'écran maintenant (sans la barre du menu). */
export const text = (f, sel = "#stadt, #seite, dialog[open], header") => f.evaluate((q) => [...document.querySelectorAll(q)].filter((e) => e.getBoundingClientRect().width).map((e) => e.innerText).join("\n"), sel);
export const zeilen = (t) => t.split("\n").map(sauber).filter(Boolean);
/** Où en est la personne : vue, Fall, maison, pièce, caméra, défilement. Sert à dire « la vue n'est pas perdue ». */
export const blick = (f) => f.evaluate(() => { const s = window.S || {}, r = (x) => Math.round((x || 0) * 100) / 100; return { ansicht: s.modus, fall: s.fall, haus: s.haus, raum: s.raum, zoom: r(s.zoom), x: Math.round(s.px || 0), y: Math.round(s.py || 0), fenster: !!document.querySelector("dialog[open]") }; });
/** Ouvre une personne, un chantier … par la recherche « Alles finden ». */
export async function finden(f, name) {
  let r = await tip(f, /finden|suchen/i, { in: "#stadt" }); if (r !== true) return r;
  const feld = f.locator('input[type="search"]').first(); if (!(await feld.waitFor({ timeout: 5000 }).then(() => true, () => false))) return "kein Suchfeld";
  await feld.fill(name); r = await tip(f, new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), { in: "dialog[open]" }); if (r === true) await f.page().waitForTimeout(700); return r;
}
/** « Direkt · Stand HH:MM:SS » : l'heure écrite à l'écran, en ms (aujourd'hui, heure de l'appareil). null si elle n'est pas là. */
export async function stand(f) {
  if (f.frisch) await f.frisch();
  for (const k of f.page().frames()) { const m = /Stand\D{0,14}(\d{1,2}):(\d\d):(\d\d)/.exec(sauber(await k.evaluate(() => (document.body ? [document.body.innerText, ...[...document.querySelectorAll("#zband [title]")].map((e) => e.title)].join(" ") : "")).catch(() => "")));   // depuis la page réunie, les secondes sont dans le titre du bandeau « Live », l'écran montre HH:MM
    if (m && (k === f.cadre() || !(await k.evaluate(() => window.FERTIG === 1).catch(() => true)))) return k.evaluate(([h, mi, s]) => { const d = new Date(); d.setHours(+h, +mi, +s, 0); return d.getTime(); }, m.slice(1)); }
  return null;
}
/** Tout ce qui se lit dans la fenêtre, bandeau de la scène compris (cadres cachés et app derrière exclus). */
export async function ganzerText(f) { const aus = []; if (f.frisch) await f.frisch(); for (const k of f.page().frames()) if (k !== f.page().mainFrame() || k === f.cadre()) if (k === f.cadre() || !(await k.evaluate(() => window.FERTIG === 1).catch(() => true))) aus.push(await k.evaluate(() => (document.body ? document.body.innerText : "")).catch(() => "")); return aus.join("\n"); }
/** Les mots qui trahissent une donnée absente. */
export const SCHMUTZ = /\bundefined\b|\bNaN\b|\[object |\bnull\b|‹(ORT|KZ|NAME)-/;
