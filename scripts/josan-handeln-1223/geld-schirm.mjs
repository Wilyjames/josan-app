// S2 26.12.2026 (COORD) — JEDER BETRAG, DEN WILY SAGT, STEHT AUF DEM SCHIRM. In der App (PGlite, alles erfunden) : fragen, die Beträge der Antwort merken, « Zur Quelle » (oder den Knopf darunter) antippen und dieselben Beträge auf dem Schirm suchen, auf den Cent. Es wird nur gelesen.
//    BANK_TMP=<d> node scripts/josan-handeln-1223/geld-schirm.mjs --aus <resultat.jsonl> [--saetze <[{id,drole,satz}].json>] [--nur <id,…>] [--karte <CLES.tsv>] [--alle-zahlen]
import fs from "node:fs"; process.env.TZ = "Europe/Berlin";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, nur = (arg("nur", "") || "").split(",").filter(Boolean), aus = arg("aus");
const L = JSON.parse(fs.readFileSync(arg("saetze", new URL("./geld-schirm-fragen.json", import.meta.url).pathname), "utf8")).filter((x) => !nur.length || nur.includes(x.id) || nur.includes(x.drole));
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { weltRest, fremdRest } = await import("../planspiel-abnahme-1222/welt-rest-1225.mjs");
/** Beträge in Cent : « 1.080,00 € », « 340,65 € », « −1.080 € » ; das Vorzeichen zählt nicht, « Minus » steht in Worten. */
export const cent = (t) => [...new Set([...String(t).matchAll(/(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?[\s\u00a0\u202f]*(?:€|EUR|Euro)/giu)].map((m) => Number(m[1].replace(/\D/g, "")) * 100 + Number((m[2] || "0").padEnd(2, "0"))))];
/** Was der Schirm zeigt : auch « 1.080,00 » in einer Spalte, deren Kopf das Eurozeichen trägt. */
const zahlen = (t) => [...new Set([...cent(t), ...[...String(t).matchAll(/(\d{1,3}(?:\.\d{3})+|\d+),(\d{2})(?!\d)/gu)].map((m) => Number(m[1].replace(/\D/g, "")) * 100 + Number(m[2]))])];
/** --alle-zahlen (S2 26.12.2026, « die Wahrheit der Zahlen ») : auch Stunden, Tage, Personen, Liter, Kilometer … Jede Zahl der Antwort mit ihrem Wort ; Tage, Uhrzeiten, Jahre und die Nummer in einem Namen (« Bus 6 ») zählen nicht. Auf dem Schirm zählt dieselbe Zahl, mit oder ohne Nachkommanullen. */
const ALLE = process.argv.includes("--alle-zahlen"), wert = (g, k) => String(Number(`${g.replace(/\D/g, "")}.${k || 0}`)), ZAHL = /(\d{1,3}(?:\.\d{3})+(?!\d)|\d+)(?:,(\d+))?/gu;
const ohneTage = (x) => String(x).replace(/\d{1,2}\.\d{1,2}\.(?:\d{4}|\d{2})?/gu, " ").replace(/\d{1,2}:\d{2}/gu, " ").replace(/(?:KW|bus|kombi|kastenwagen|kleinwagen|kunde|gleis|nummer|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|jahr)\s+\d+/giu, " ").replace(/[A-Za-z]-?\d+/gu, " ");
export const zahlWorte = (x) => { const o = new Map(); for (const m of ohneTage(x).matchAll(/(\d{1,3}(?:\.\d{3})+(?!\d)|\d+)(?:,(\d+))?\s*(€|%|\p{L}+)?/gu)) { const k = wert(m[1], m[2]); if (!o.has(k)) o.set(k, m[3] || ""); } return o; };
/** Stunden stehen auf dem Schirm auch als « 1882:30 ». */
const alleWerte = (x) => new Set([...[...ohneTage(x).matchAll(ZAHL)].map((m) => wert(m[1], m[2])), ...[...String(x).matchAll(/(?:^|\s)(\d{1,5}):([0-5]\d)(?!\d)/gu)].map((m) => String(Number(m[1]) + Number(m[2]) / 60))]);
const kern = (x) => x.replace(/^.*?Wily\s+(?:\d\d:\d\d)?/u, "").split(/War das hilfreich|Zur Quelle|Quelle:|Warum\?/u)[0];
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223", ...(arg("an", "") || "").split(",").filter(Boolean)], ohne: [], welt: weltRest() }); fs.writeFileSync(aus, "");
for (const drole of [...new Set(L.map((x) => x.drole))]) {
  const s = await bank.sitzung({ drole, breite: 1440, planspiel: false, fremdRest }), p = s.page, FRAGE = p.locator("[data-anker='assistent.frage'] input, [data-anker='assistent.eingabe']").last();
  const hin = async () => { if (!/\/assistent/.test(new URL(p.url()).pathname)) { await s.geh("/assistent"); await s.ruhig(8000, 600); } }; await s.ruhig(20000); await hin(); await s.ruhig(12000, 1200);
  for (const x of L.filter((y) => y.drole === drole)) { let r; try {
      await hin(); await FRAGE.fill(x.satz); await p.locator("[data-anker='assistent.fragen']").last().click(); await p.waitForTimeout(250); await s.ruhig(6000, 450);
      const letzte = p.locator("[data-anker='assistent.faden'] .ja-wechsel").last(), lies = async () => (await letzte.innerText({ timeout: 1500 }).catch(() => "")).replace(/\s+/g, " ").trim();
      for (let i = 0; i < 60 && /liest nach|wird geprüft|wird gelesen|denkt nach|Wily\s+\d\d:\d\d\s*$/iu.test(await lies()); i += 1) await p.waitForTimeout(250); await s.ruhig(3000, 300);
      const t = await lies(), soll = cent(t.slice(t.indexOf("Wily") + 4)); r = { t: t.slice(0, 1500), soll }; let q = letzte.locator("[data-anker='assistent.woher-quelle']"); if (!(await q.count())) q = letzte.getByRole("button", { name: /Zur Quelle/u }); if (!(await q.count())) q = letzte.getByRole("button", { name: /öffnen$/u });
      if (!(await q.count())) r.ohneSchirm = true; else {
        await q.first().click({ timeout: 5000 }); await p.waitForTimeout(500); await s.ruhig(15000, 1200); const text = (await p.locator("main, #root").first().innerText()).replace(/[ \t]+/g, " "), ist = zahlen(text); r.pfad = new URL(p.url()).pathname + new URL(p.url()).search; r.fehlt = soll.filter((c) => !ist.includes(c)); if (ALLE) { const z = zahlWorte(kern(t)), da = alleWerte(text); r.zahlen = [...z].map(([k, w]) => `${k} ${w}`.trim()); r.zahlFehlt = [...z].filter(([k]) => !da.has(k)).map(([k, w]) => `${k} ${w}`.trim()); } r.schirm = text.slice(Math.max(0, text.indexOf("Link kopieren")), 9000);
        // --suchen : fehlt ein Betrag, jeden Reiter dieses Schirms (und die Schirme aus --auch) ansehen und merken, wo er steht
        if (r.fehlt.length && process.argv.includes("--suchen")) { r.wo = {}; const start = r.pfad; for (const pfad of [null, ...(x.auch || [])]) { if (pfad) { await s.geh(pfad); await s.ruhig(12000, 900); } const R = p.locator("main .seg button, main [role='tab'], main [data-anker*='seg-']"), n = Math.min(await R.count(), 24); for (let i = -1; i < n; i += 1) { let name = "·"; if (i >= 0) { const b = R.nth(i); if (!(await b.isVisible().catch(() => false))) continue; name = (await b.innerText().catch(() => "")).replace(/\s+/g, " ").trim(); if (/löschen|export|pdf|csv|excel/iu.test(name)) continue; await b.click({ timeout: 2500 }).catch(() => {}); await s.ruhig(5000, 350); } const da = zahlen(await p.locator("main, #root").first().innerText().catch(() => "")), treffer = r.fehlt.filter((c) => da.includes(c)); if (treffer.length) r.wo[`${pfad || start} › ${name}`] = treffer.length; } } }
      }
    } catch (e) { r = { ...(r || {}), fehler: String((e && e.message) || e).slice(0, 200) }; await p.keyboard.press("Escape").catch(() => {}); }
    fs.appendFileSync(aus, JSON.stringify({ id: x.id, drole, satz: x.satz, ...r }) + "\n"); console.log(x.id, r.fehler || (r.ohneSchirm ? "ohne Schirm" : `${r.soll.length} Beträge, ${ALLE ? `${(r.zahlen || []).length} Zahlen, ${(r.zahlFehlt || []).length} fehlen, ` : ""}${r.fehlt.length} nicht auf dem Schirm ${JSON.stringify(r.wo || "")}`)); }
  await s.ctx.close().catch(() => {});
}
await bank.zu(); process.exit(0);
