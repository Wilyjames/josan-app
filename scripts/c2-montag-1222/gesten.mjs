// C2-LUECKEN-A · 22.12.2026 — LES GESTES DU LUNDI : de vrais clics, un geste par fonction. Aucun jugement ici (il est dans montag.mjs).
import { P, GRUND_PRIVAT } from "./welt.mjs";
export const klar = (t) => String(t || "").replace(/\n+/g, " | ").replace(/[  ]/g, " ");
export const ganz = async (s) => klar(await s.text("body"));
export const stadt = async (s) => klar(await s.text(".ps1215"));
const knopf = (p, name, exact = true) => p.getByRole("button", { name, exact });
/** Attend qu'une condition lue à l'écran ou en base soit vraie ; rend [vrai, dernière valeur, secondes]. */
export async function bis(lesen, ok, max = 60) { const t = performance.now(); let w; for (;;) { w = await lesen(); const s = Math.round((performance.now() - t) / 1000); if (ok(w)) return [true, w, s]; if (s >= max) return [false, w, s]; await new Promise((r) => setTimeout(r, 500)); } }

export async function krankMelden(s, tag = "2026-12-28", grund = GRUND_PRIVAT) { const p = s.page;
  await p.getByText("Heute", { exact: true }).first().click(); await p.getByText("Verhinderung melden").first().click(); await p.getByText("Krankmeldung").first().click();
  await p.locator("#wf-von").fill(tag); await p.locator("#wf-bis").fill(tag); await p.locator("textarea").first().fill(grund); await p.getByText("Krankmeldung senden").click(); await p.getByText("Krankmeldung gesendet").waitFor({ timeout: 30000 }); await s.ruhig(); }
export async function krankBestaetigen(s) { const p = s.page; await s.geh("/antr"); await knopf(p, "Bestätigen").first().click(); await knopf(p, "Ja, bestätigen").click(); await p.waitForTimeout(2000); await s.ruhig(); }

/** La ville sur la semaine du 28.12. */
export async function woche53(s) { await s.page.locator('.ps1215 [aria-label="Eine Woche vor"]:visible').first().click(); await s.ruhig(); }
/** Le bâtiment du chantier et la ligne d'état : ce que la ville dit, mot pour mot. */
export async function haus(s, ort = "Musterstadt") { return s.page.evaluate((o) => { const e = [...document.querySelectorAll('.ps1215 [data-o^="bau."]')].map((x) => x.getAttribute("aria-label") || "").find((x) => x.includes(o)) || ""; const t = document.querySelector(".ps1215").innerText.replace(/\n+/g, " | ");
  const m = (r) => (t.match(r) || [])[1] || null; return { haus: e.replace(/[  ]/g, " "), stand: m(/Live · Stand (\d\d:\d\d)/), echt: m(/Echte Daten · Stand (\d\d:\d\d)/), bestaetigt: m(/Bestätigt \| ([^|]+)/), verloren: m(/Bestätigt \| [^|]+\| ([^|]*verloren)/), durchgefuehrt: m(/Durchgeführt \| ([^|]+)/), text: t }; }, ort); }
/** « Was wäre, wenn? » › jemand fällt aus › Name ; attend les réponses. */
export async function wennJemand(s, name) { const p = s.page; await p.locator(".ps1215 button:visible", { hasText: /Was wäre, wenn|Wenn\?/ }).last().click(); await p.waitForSelector(".we-frage", { timeout: 60000 }); await p.locator(".we-frage").first().click(); await p.locator(".we-z", { hasText: name }).first().click();
  await p.waitForSelector("[data-wo-option],[data-we-gleich],[data-we-fehler]", { timeout: 120000 }); await s.ruhig(); return wennText(s); }
export async function wennText(s) { return { text: klar(await s.text(".we")), optionen: (await s.page.locator("[data-wo-option]").allInnerTexts()).map(klar) }; }
/** Ouvre la liste d'« Übernehmen » ; `nur(texte)` choisit les pas gardés, les autres reçoivent « Weglassen ». */
export async function listeAuf(s, nur = () => true) { const p = s.page; await p.locator("[data-wh-start]").click(); await p.waitForSelector("[data-hand-pas]", { timeout: 120000 });
  const n = await p.locator("[data-hand-pas]").count(), alle = []; for (let i = 0; i < n; i++) alle.push(klar(await p.locator("[data-hand-pas]").nth(i).innerText()));
  const geprueft = knopf(p, "Liste geprüft"); if (await geprueft.count()) await geprueft.click(); await p.waitForSelector("[data-hand-ja]", { timeout: 60000 });
  for (let i = 0; i < n; i++) if (!nur(alle[i])) await p.locator("[data-hand-pas]").nth(i).getByRole("button", { name: "Weglassen" }).click();
  return { alle, ja: klar(await p.locator("[data-hand-ja]").innerText()), text: await blatt(s) }; }
export const blatt = async (s) => klar(await s.text("[data-wh-hand]"));
/** « Ja », puis la question d'envoi si elle vient. Rend le texte final de la feuille et la question. */
export async function ja(s, { senden = true, max = 240 } = {}) { const p = s.page, t = performance.now(); let frage = null; await p.locator("[data-hand-ja]").click();
  const fertig = () => p.evaluate(() => { const e = document.querySelector("[data-hand]"); return e ? !["liste", "liest", "laeuft"].includes(e.dataset.hand) : true; });
  const sende = knopf(p, "Senden"); const [ok] = await bis(async () => { if (!frage && await sende.count()) { frage = klar(await p.evaluate(() => [...document.querySelectorAll("[role=dialog],[aria-modal]")].map((e) => e.innerText).filter((x) => /senden\?/i.test(x)).join(" "))); if (senden) await sende.click(); else await p.locator("[role=dialog],[aria-modal]").last().getByRole("button", { name: "Abbrechen", exact: true }).click(); } return fertig(); }, (x) => x, max);
  await s.ruhig(); return { fertig: ok, frage, text: await blatt(s), hinweis: klar(await s.text("[role=status],[role=alert],.toast")), sek: Math.round((performance.now() - t) / 1000) }; }
export const nurMontag = (t) => !/(29\.12|30\.12|31\.12)\.2026, auf|01\.01\.2027, auf/.test(t);

/** Le téléphone du remplaçant : onglet Plan. */
export async function telefon(M, drole) { const s = await M.sitzung({ drole, breite: 390, planspiel: false }); await s.page.getByText("Plan", { exact: true }).first().click(); await s.page.waitForTimeout(1500); await s.ruhig(); return s; }
export const montagKarte = (t) => (/MO \| 28 \|(.*?)DI \| 29/.exec(t) || [])[1] || "";
export async function zusagen(s) { await knopf(s.page, "Bestätigen").first().click(); await s.page.waitForTimeout(1500); await s.ruhig(); }
export async function ablehnen(s, grund = "Übungsgrund: heute verhindert") { const p = s.page; await knopf(p, "✕ Ablehnen").first().click(); await p.locator("textarea").last().fill(grund); await knopf(p, "Ablehnen").last().click(); await p.waitForTimeout(1500); await s.ruhig(); }

/** Un PDF minuscule, écrit ici (aucune pièce réelle). */
export function pdf(text) { const st = `BT /F1 18 Tf 60 740 Td (${text}) Tj ET`, o = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>", "<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>", `<</Length ${st.length}>>stream\n${st}\nendstream`, "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>"];
  let b = "%PDF-1.4\n"; const ab = []; o.forEach((x, i) => { ab.push(b.length); b += `${i + 1} 0 obj\n${x}\nendobj\n`; }); const x = b.length; b += `xref\n0 6\n0000000000 65535 f \n${ab.map((k) => String(k).padStart(10, "0") + " 00000 n \n").join("")}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`; return Buffer.from(b); }
export async function lnHochladen(s, name, text) { const p = s.page; await knopf(p, "hochladen").first().click({ timeout: 15000 }); await p.waitForTimeout(400); const w = p.waitForEvent("filechooser", { timeout: 15000 }); await knopf(p, "Datei wählen & hochladen").click(); await (await w).setFiles({ name, mimeType: "application/pdf", buffer: pdf(text) }); await p.waitForTimeout(1500); await s.ruhig(); }
/** LN-Management : ouvre la ligne, ouvre la pièce (sans quoi « Ablehnen » reste fermé), puis juge. */
export async function lnUrteil(s, datei, { ablehnen: nein = false, notiz = "Bitte lesbar neu hochladen" } = {}) { const p = s.page;
  if (!/\/ln\//.test(p.url())) { await p.getByRole("button", { name: /^Leistungsnachweise/ }).first().click(); await p.waitForTimeout(2500); await s.ruhig(); }
  await p.getByText(datei).first().waitFor({ timeout: 60000 }); if (!(await p.getByRole("button", { name: /Ablehnen/ }).count())) await p.getByText(datei).first().click(); await p.getByRole("button", { name: new RegExp(datei.replace(".", "\\.")) }).last().click(); await p.waitForTimeout(2500); await p.keyboard.press("Escape"); await p.waitForTimeout(600);
  if (nein) { await p.getByRole("button", { name: /Ablehnen/ }).first().click(); await p.locator("textarea").first().fill(notiz); await knopf(p, "Ablehnen & benachrichtigen").click(); await knopf(p, "Ja, ablehnen").click(); }
  else { await p.getByRole("button", { name: /Akzeptieren/ }).first().click(); await p.waitForTimeout(1200); const j = p.getByRole("button", { name: /^Ja/ }); if (await j.count()) await j.first().click(); }
  await p.waitForTimeout(500); }
export { P };
