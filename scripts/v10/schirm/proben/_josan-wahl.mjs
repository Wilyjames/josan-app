// ============================================================
//  08.10.2026 — WORTLAUT 473, LOT H2 : LES SONDES LISENT LA LISTE DE LA MAISON.
//
//  Clause 459 : toute liste de choix de l'app est une JosanWahl
//  (src/modules/gemeinsam/JosanWahl.jsx), jamais un <select> natif. Son ancre
//  data-anker est posée sur le BOUTON (.jw-knopf) et ses options n'existent
//  dans le DOM que feuille ouverte (.jw-blatt .jw-zeile). Les sondes écrites
//  avant lisaient `[...select.options]` : sur le bouton, `.options` vaut
//  undefined et la recette tombait en BLOCKED « introuvable » alors que
//  l'écran était là. Ces deux outils ouvrent la feuille, lisent ou choisissent,
//  et la referment ; un <select> natif reste servi comme avant.
// ============================================================

/** Les options d'une liste (`sel` vise le bouton à ancre, l'enveloppe .jw, ou un <select>).
 *  Rend [{ wert: null|string, text }] ou null si rien n'est trouvé. */
export async function wahlOptionen(page, sel) {
  const nativ = await page.evaluate((s) => {
    const e = document.querySelector(s);
    if (!e) return { da: false };
    if (e.tagName === "SELECT") return { da: true, opts: [...e.options].map((o) => ({ wert: o.value, text: (o.textContent || "").trim() })) };
    return { da: true, opts: null };
  }, sel);
  if (!nativ.da) return null;
  if (nativ.opts) return nativ.opts;
  const auf = await page.evaluate((s) => {
    const e = document.querySelector(s);
    const k = e.matches(".jw-knopf") ? e : (e.matches(".jw") ? e : e.querySelector(".jw"))?.querySelector(".jw-knopf");
    if (!k) return false;
    if (k.getAttribute("aria-expanded") !== "true") k.click();
    return true;
  }, sel);
  if (!auf) return null;
  await new Promise((r) => setTimeout(r, 250));
  const opts = await page.evaluate(() => [...document.querySelectorAll(".jw-blatt .jw-zeile")]
    .map((z) => ({ wert: null, text: (z.querySelector(".jw-zeile-t")?.textContent || "").trim(), gesperrt: !!z.disabled })));
  await page.keyboard.press("Escape").catch(() => null);
  await new Promise((r) => setTimeout(r, 150));
  return opts;
}

/** Choisit l'option dont le texte CONTIENT `teil` (ou, si `teil` est un nombre, l'option de ce rang).
 *  Rend { ok, text } ou { ok:false, grund, optionen }. */
export async function wahlSetzen(page, sel, teil) {
  const nativ = await page.evaluate((s, t) => {
    const e = document.querySelector(s);
    if (!e) return { ok: false, grund: `aucun élément ${s}` };
    if (e.tagName !== "SELECT") return null;
    const opts = [...e.options];
    const o = typeof t === "number" ? opts[t] : opts.find((x) => (x.textContent || "").includes(t));
    if (!o) return { ok: false, grund: `option « ${t} » absente`, optionen: opts.map((x) => (x.textContent || "").trim().slice(0, 50)).slice(0, 12) };
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(e, o.value);
    e.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, text: (o.textContent || "").trim() };
  }, sel, teil);
  if (nativ) return nativ;
  const auf = await page.evaluate((s) => {
    const e = document.querySelector(s);
    const k = e.matches(".jw-knopf") ? e : (e.matches(".jw") ? e : e.querySelector(".jw"))?.querySelector(".jw-knopf");
    if (!k) return false;
    if (k.getAttribute("aria-expanded") !== "true") k.click();
    return true;
  }, sel);
  if (!auf) return { ok: false, grund: `${sel} n est ni un <select> ni une JosanWahl` };
  await new Promise((r) => setTimeout(r, 250));
  const r = await page.evaluate((t) => {
    const z = [...document.querySelectorAll(".jw-blatt .jw-zeile")];
    const o = typeof t === "number" ? z[t] : z.find((x) => (x.querySelector(".jw-zeile-t")?.textContent || "").includes(t));
    if (!o) return { ok: false, grund: `option « ${t} » absente de la JosanWahl`, optionen: z.map((x) => (x.textContent || "").trim().slice(0, 50)).slice(0, 12) };
    if (o.disabled) return { ok: false, grund: `option « ${t} » gesperrt` };
    const text = (o.querySelector(".jw-zeile-t")?.textContent || "").trim();
    o.click();
    return { ok: true, text };
  }, teil);
  if (!r.ok) await page.keyboard.press("Escape").catch(() => null);
  return r;
}
