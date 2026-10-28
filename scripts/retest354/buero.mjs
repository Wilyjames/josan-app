// RETEST 3.5.4 · Lohn › Büro › Büro-Personal — gemeinsame Gesten (EXT-15 / EXT-23 / F0).
// Gearbeitet wird NUR an der eigens angelegten Fiche « RETEST 3.5.4 Büro-Test » (keine Konten, keine echten Personen).
import { geh, knopf, meldungen, TEST_FICHE, TEST_FICHE_NEU } from "./tuer.mjs";

export const BP = "[data-anker='lohn.buero-personal']";
export const FORM = "[data-anker='lohn.buero-personal.form']";

export async function bueroOeffnen(page) {
  if (!(await geh(page, "lohnauto"))) throw new Error("Menüeintrag Lohn (lohnauto) fehlt");
  const ok = await page.waitForFunction(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Büro"); if (b) b.click(); return !!b; }, null, { timeout: 20000 }).then(() => true).catch(() => false);
  if (!ok) throw new Error("Reiter « Büro » fehlt");
  await page.waitForSelector(BP, { timeout: 30000 });
  await page.waitForTimeout(1200);
}

/** Schalter « Gelöschte anzeigen » / « Ausgetretene zeigen » setzen. */
export async function schalter(page, text, an) {
  await page.evaluate(({ t, a }) => {
    const l = [...document.querySelectorAll(`[data-anker='lohn.buero-personal'] label`)].find((x) => x.innerText.trim().toLowerCase() === t.toLowerCase());   // .lbl steht in Großbuchstaben (text-transform)
    const i = l && l.querySelector("input[type=checkbox]");
    if (i && i.checked !== a) i.click();
  }, { t: text, a: an });
  await page.waitForTimeout(500);
}

/** Die Zeilen der Büro-Personal-Liste : { key, name, text, geloescht, knoepfe }. */
export const zeilen = (page) => page.evaluate((bp) => [...document.querySelectorAll(`${bp} tbody tr[data-buero-key]`)].map((tr) => ({
  key: tr.dataset.bueroKey, name: ((tr.querySelector("td b") || {}).innerText || "").trim(), text: tr.innerText.replace(/\s+/g, " ").trim(),
  geloescht: !!tr.querySelector("[data-anker='lohn.buero-personal.geloescht']"),
  knoepfe: [...tr.querySelectorAll("button")].map((b) => ({ t: b.innerText.trim(), aus: b.disabled, title: b.title || "" })),
})), BP);

export async function testZeile(page) {
  const z = await zeilen(page);
  return z.find((x) => x.name === TEST_FICHE_NEU) || z.find((x) => x.name === TEST_FICHE) || null;
}

export async function zeileKnopf(page, key, text) {
  return page.evaluate(({ bp, k, t }) => {
    const tr = document.querySelector(`${bp} tbody tr[data-buero-key="${CSS.escape(k)}"]`);
    const b = tr && [...tr.querySelectorAll("button")].find((x) => x.innerText.trim() === t && !x.disabled);
    if (b) { b.click(); return true; } return false;
  }, { bp: BP, k: key, t: text });
}

const feld = (page, label) => page.locator(`${FORM} label`, { hasText: label }).locator("input").first();
export async function fuellen(page, label, wert) { await feld(page, label).fill(String(wert)); }
export async function wert(page, label) { return feld(page, label).inputValue(); }
export async function modusWaehlen(page, w) {
  const l = page.locator(`${FORM} label`, { hasText: "Modus" }).first();
  await l.locator(".jw-knopf").click();
  await page.locator(`[role=option][data-wert="${w}"]`).first().click();
  await page.waitForTimeout(300);
}

/** Legt die Test-Fiche an, wenn sie fehlt : Stundenlohn 20 €/h, Soll 8 h/Tag, Eintritt 01.01.2026.
 *  Liefert { zeile, neu, meldung } ; meldung = { alarm, toastFehler } nach « Anlegen » (nur bei neu). */
export async function testFicheSicherstellen(page) {
  await schalter(page, "Gelöschte anzeigen", true);
  let z = await testZeile(page);
  if (z && z.geloescht) return { zeile: z, neu: false };
  await schalter(page, "Gelöschte anzeigen", false);
  if (z) return { zeile: z, neu: false };
  if (!(await knopf(page, "+ Büro-Mitarbeiter", BP))) throw new Error("Knopf « + Büro-Mitarbeiter » fehlt oder gesperrt");
  await page.waitForSelector(FORM, { timeout: 10000 });
  await fuellen(page, /^Name/, TEST_FICHE);
  await fuellen(page, "Funktion im Büro", "Test");
  await fuellen(page, /^Eintritt/, "2026-01-01");
  await modusWaehlen(page, "stunden");
  await fuellen(page, "Stundenlohn (€/h)", "20");
  await fuellen(page, "Soll Tag (h)", "8");
  if (!(await knopf(page, "Anlegen", FORM))) throw new Error("Knopf « Anlegen » fehlt oder gesperrt");
  // R3.5.5 (Koordinator #20 6477917720) : nicht nur Toasts — auch die Formularmeldung [role=alert] lesen
  const meldung = await meldungen(page, FORM, 4000);
  await page.waitForTimeout(1000);
  if (await page.$(FORM)) await knopf(page, "Abbrechen", FORM).catch(() => {});   // ein abgewiesenes Formular schließen, sonst stören es die nächsten Schritte
  await page.waitForTimeout(800);
  z = await testZeile(page);
  return { zeile: z, neu: true, meldung };
}
