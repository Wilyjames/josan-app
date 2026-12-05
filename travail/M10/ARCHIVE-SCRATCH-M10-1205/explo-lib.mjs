import fs from "node:fs";
export const SP = "/tmp/claude-0/s/978880248723/scratchpad";
export const LOGF = SP + "/explo/log.txt";
export const log = (...a) => { const s = a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" "); fs.appendFileSync(LOGF, s + "\n"); };
export const warten = (ms) => new Promise((r) => setTimeout(r, ms));
export const klick = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel);
export const klickText = (page, text, { tags = "button,[role=button],[role=tab],a,summary,label", genau = false, wurzel = "body" } = {}) => page.evaluate(({ text, tags, genau, wurzel }) => {
  const w = document.querySelector(wurzel) || document.body;
  const alle = [...w.querySelectorAll(tags)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  const t = (e) => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim();
  const el = alle.find((e) => (genau ? t(e) === text : t(e).includes(text)));
  if (el) { el.scrollIntoView({ block: "center" }); el.click(); return t(el).slice(0, 80); } return null; }, { text, tags, genau, wurzel });
export async function dump(page, name, { wurzel = "body", voll = true, textMax = 2500 } = {}) {
  try { await page.screenshot({ path: `${SP}/explo/${name}.png`, fullPage: voll }); } catch (e) { log("  screenshot KO", String(e).slice(0, 100)); }
  const d = await page.evaluate(({ wurzel, textMax }) => {
    const w = document.querySelector(wurzel) || document.body;
    const sicht = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const t = (e) => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim();
    return {
      url: location.pathname, scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      anker: [...new Set([...w.querySelectorAll("[data-anker]")].filter(sicht).map((e) => e.getAttribute("data-anker")))].join(" "),
      knoepfe: [...new Set([...w.querySelectorAll("button,[role=button],[role=tab],summary")].filter(sicht).map((e) => (e.disabled ? "⊘" : "") + t(e).slice(0, 50)).filter(Boolean))].join(" | ").slice(0, 3000),
      felder: [...w.querySelectorAll("input,select,textarea")].filter(sicht).map((e) => `${e.tagName.toLowerCase()}[${e.type || ""}|${e.getAttribute("aria-label") || e.placeholder || e.name || ""}]=${String(e.type === "checkbox" ? e.checked : e.value).slice(0, 30)}`).join(" ; ").slice(0, 2000),
      dialog: [...document.querySelectorAll("[role=dialog],[role=alertdialog],.modal,.dlg")].filter(sicht).map((e) => t(e).slice(0, 300)),
      toast: [...document.querySelectorAll(".toast,[role=status],[role=alert]")].filter(sicht).map((e) => t(e).slice(0, 200)),
      text: t(w.querySelector("main") || w).slice(0, textMax),
    }; }, { wurzel, textMax });
  log(`--- DUMP ${name}`); for (const [k, v] of Object.entries(d)) log(`  ${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`);
  return d;
}
export const schritt = async (name, fn, ms = 60000) => {
  const t0 = Date.now();
  try { const r = await Promise.race([fn(), new Promise((_, n) => setTimeout(() => n(new Error("timeout " + ms)), ms))]); log(`OK   ${name} (${Date.now() - t0} ms)`, r === undefined ? "" : r); return r; }
  catch (e) { log(`KO   ${name} (${Date.now() - t0} ms): ${String(e && e.message || e).slice(0, 400)}`); return null; }
};
