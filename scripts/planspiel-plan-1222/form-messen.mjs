// PLAN 1222 · DESIGN — la mesure de la forme, écran par écran (à donner à buehne.mjs : ?szenen=…/form-messen.mjs).
// Relève, sur ce qui est VISIBLE dans la porte : textes sous 12 px, cibles sous 44 px (hors dessin de la ville), contraste < 4,5
// (3 pour les grands textes), textes coupés, éléments hors de la porte. Rien n'est cliqué qui écrive.
const MESSEN = () => {
  const tor = document.querySelector(".ps1215-tor"), T = tor.getBoundingClientRect(), aus = { klein: [], ziel: [], kontrast: [], gekappt: [], draussen: [] };
  const name = (e) => `${e.tagName.toLowerCase()}.${String(e.className.baseVal ?? e.className).trim().split(/\s+/).slice(0, 2).join(".")} «${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 28)}»`;
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 1; const cx = canvas.getContext("2d", { willReadFrequently: true });
  const farbe = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = (c) => { const [r, g, b] = c.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const grund = (e) => { const st = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.backgroundImage !== "none") return null; const c = farbe(s.backgroundColor); if (c[3] > 0) st.push(c); if (c[3] >= 0.99) break; } let u = [255, 255, 255]; for (const c of st.reverse()) u = u.map((v, i) => c[i] * c[3] + v * (1 - c[3])); return u; };
  for (const e of tor.querySelectorAll("*")) {
    if (e.closest("svg,canvas,style")) continue;
    const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > innerHeight) continue;
    const m = [r.left + r.width / 2, r.top + r.height / 2]; if (m[0] < 0 || m[0] > innerWidth) continue;
    const oben = document.elementFromPoint(Math.min(innerWidth - 1, m[0]), Math.max(0, Math.min(innerHeight - 1, m[1]))); if (!oben || !(e === oben || e.contains(oben) || oben.contains(e))) continue;
    const s = getComputedStyle(e); if (s.visibility === "hidden" || +s.opacity === 0) continue;
    if (e.matches("button,a[href],summary,input,[role=tab]") && !e.disabled && (r.height < 43.5 || r.width < 23.5)) aus.ziel.push(`${name(e)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    const eigen = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); if (!eigen) continue;
    const px = parseFloat(s.fontSize); if (px >= 1 && px < 11.9) aus.klein.push(`${name(e)} ${px}`);
    if (px >= 1 && !e.closest(":disabled,[aria-disabled=true]")) { const g = grund(e); if (g) { const t = farbe(s.color), v = t.slice(0, 3).map((c, i) => c * t[3] + g[i] * (1 - t[3])), a = lum(v), b = lum(g), k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (k < (px >= 24 || (px >= 18.6 && +s.fontWeight >= 700) ? 3 : 4.5)) aus.kontrast.push(`${name(e)} ${k.toFixed(2)}`); } }
    if (e.scrollWidth > e.clientWidth + 1 && s.overflowX !== "visible" && s.textOverflow === "ellipsis") aus.gekappt.push(name(e));
    let roll = false; for (let x = e.parentElement; x && x !== tor; x = x.parentElement) if (/auto|scroll/.test(getComputedStyle(x).overflowX) && x.scrollWidth > x.clientWidth + 1) { roll = true; break; }
    if (!roll && (r.right > T.right + 1 || r.left < T.left - 1)) aus.draussen.push(name(e));
  }
  return Object.fromEntries(Object.entries(aus).map(([k, v]) => [k, [...new Set(v)]]));
};
export async function szenen(page) {
  const o = {}, w = (n) => page.waitForTimeout(n), nimm = async (n) => { const m = await page.evaluate(MESSEN); const rest = Object.fromEntries(Object.entries(m).filter(([, v]) => v.length)); if (Object.keys(rest).length) o[n] = rest; };
  await page.evaluate(() => window.scrollTo(0, 0));
  // la scène d'avant a pu laisser un bâtiment ouvert : sans en sortir, on mesurerait toujours le même intérieur
  for (let i = 0; i < 6 && await page.evaluate(() => !!document.querySelector(".pl[data-innen]")); i += 1) { await page.evaluate(() => { const b = [...document.querySelectorAll(".pl-innen button")].find((x) => /Zurück/.test(x.textContent)); if (b) b.click(); }); await w(400); }
  if (await page.evaluate(() => !!document.querySelector(".pl[data-innen]"))) throw new Error("Gebäude lässt sich nicht verlassen: die Messung wäre falsch");
  for (const f of ["ueberblick", "laeuft", "baustellen", "platz", "wenn", "stellen"]) { await page.evaluate((x) => window.PL_SEITE.frage(x, true), f); await w(450); await nimm("Frage " + f); }
  for (const id of ["prof.einsatzleiter", "g3", "org.sinne"]) { await page.evaluate((x) => window.PL_SEITE.oeffne(x), id); await w(450); const n = await page.evaluate(() => document.querySelectorAll(".pl-reiter button").length); for (let i = 0; i < Math.max(1, n); i++) { await page.evaluate((j) => document.querySelectorAll(".pl-reiter button")[j]?.click(), i); await w(300); await nimm(`Fiche ${id} ${i}`); } }
  await page.evaluate(() => window.PL_SEITE.innen("prof.einsatzleiter")); await w(900); await nimm("Innen Einsatzleitung"); await page.evaluate(() => [...document.querySelectorAll(".pl-innen button")].find((x) => /Zurück/.test(x.textContent))?.click()); await w(300);
  const kl = (t) => page.evaluate((x) => [...document.querySelectorAll(".ps-liste-wahl button")].find((b) => b.textContent === x)?.click(), t);
  await kl("Liste"); await w(700); await nimm("Liste"); await kl("Karte"); await w(300);
  await page.evaluate(() => document.querySelector(".ps-pult")?.scrollIntoView()); await w(300); await nimm("Steuerpult"); await page.evaluate(() => window.scrollTo(0, 0));
  return { o };
}
