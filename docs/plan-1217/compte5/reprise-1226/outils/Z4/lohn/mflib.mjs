await import("./uhr.mjs"); export const W = process.argv[2]; process.chdir(W);
const { bankStarten, KONTEN } = await import(W + "/scripts/planspiel-abnahme-1222/bank.mjs"); export const J = await import("./mf.mjs"); export { KONTEN };
export const start = async (o = {}) => bankStarten({ karte: process.env.KARTE, dist: process.env.BANK_TMP + "/dist", bauen: false, welt: J.welt(W, KONTEN, process.env.UHR.slice(0, 10)), ...o });
export const text = (s, sel = ".shell .content") => s.page.evaluate((x) => (document.querySelector(x) || document.body).innerText, sel);
export const zeilen = (s) => s.page.evaluate(() => { const t = [...document.querySelectorAll("table")].find((x) => /GRUNDLOHN/i.test(x.tHead?.innerText || "") && /AUSZAHLUNG/i.test(x.tHead.innerText)); return t ? [...t.tBodies].flatMap((b) => [...b.rows]).map((r) => [...r.cells].map((c) => c.innerText.replace(/\s+/g, " ").trim()).join(" | ")) : null; });
export const lohn = async (bank, o = {}) => { const s = await bank.sitzung({ drole: "lohn", breite: 1600, planspiel: false, uhr: new Date(), ...o }); await s.ruhig(15000, 1500); await s.geh("/lohnauto"); await s.ruhig(20000, 2000); await s.page.waitForTimeout(2000); return s; };
export const zurueck = async (s) => { await s.page.locator("button", { hasText: /^‹$/ }).first().click(); await s.ruhig(15000, 1500); await s.page.waitForTimeout(1500); };
