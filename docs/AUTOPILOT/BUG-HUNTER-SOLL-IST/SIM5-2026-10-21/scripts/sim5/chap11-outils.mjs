// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 11 (TRAIN FUHRPARK) · OUTILS LOCAUX.
//  Le module Fuhrpark (src/modules/fuhrpark/components/FuhrparkBereich.jsx)
//  ne pose pas de data-anker sur chaque champ de formulaire (seuls les
//  conteneurs et quelques boutons en portent) : ces aides retrouvent un champ
//  par le TEXTE DE SON LABEL — jamais par position — et une JosanWahl se
//  choisit par le MÊME mécanisme que seite.mjs#waehlen (bouton .jw-knopf →
//  feuille par aria-controls → clic sur l'option exacte), jamais par
//  `selectOption` natif (consigne RUN : « waehlen() pour toute JosanWahl »).
// ============================================================
import { wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

/** Le <label class="lbl"> dont le texte CONTIENT labelText (le label porte
 *  souvent une étoile ou un sous-texte après). `root` restreint la recherche
 *  (le formulaire ouvert), sinon toute la page — jamais au hasard. */
export function labelLoc(root, labelText) {
  return root.locator("label.lbl", { hasText: labelText }).first();
}

/** Remplit un input/textarea simple (Kennzeichen, Bezeichnung, Nummer, Betrag…). */
export async function remplirParLabel(root, labelText, valeur) {
  const lbl = labelLoc(root, labelText);
  const champ = lbl.locator("input, textarea").first();
  await champ.waitFor({ state: "visible", timeout: 8000 });
  await champ.fill(String(valeur));
  await champ.blur().catch(() => {});
}

/** Remplit un <input type="date"> (DatumFeld) — fill() pose la valeur ISO
 *  directement sur l'input natif sous le calque, et déclenche son onChange. */
export async function dateParLabel(root, labelText, isoDate) {
  const lbl = labelLoc(root, labelText);
  const champ = lbl.locator('input[type="date"]').first();
  await champ.waitFor({ state: "visible", timeout: 8000 });
  await champ.fill(isoDate);
}

/** Coche/décoche une case par le texte qui la suit (ex. « Hat ADAC-Schutz »). */
export async function cocherParLabel(root, labelText, valeur = true) {
  const lbl = root.locator("label.lbl", { hasText: labelText }).first();
  const case_ = lbl.locator('input[type="checkbox"]').first();
  const coche = await case_.isChecked();
  if (coche !== valeur) await case_.click();
}

/** Une JosanWahl (bouton .jw-knopf → feuille portée par aria-controls),
 *  retrouvée par le label qui la précède, jamais par `selectOption`. */
export async function choisirParLabel(page, root, labelText, texteOption, { timeoutMs = 8000 } = {}) {
  const lbl = labelLoc(root, labelText);
  // La JosanWahl vit soit DANS le <label> (Klasse, Status…), soit comme
  // élément SUIVANT (Fahrer für Periode, Aktueller Fahrer : <label> puis
  // <div class="jw inp"> frères, pas parent/enfant) — mesuré à l'écran.
  let knopf = lbl.locator(".jw-knopf").first();
  if ((await knopf.count()) === 0) {
    knopf = lbl.locator("xpath=following-sibling::*[1]//button[contains(@class,'jw-knopf')] | following-sibling::*[1][self::button][contains(@class,'jw-knopf')]").first();
  }
  await knopf.waitFor({ state: "visible", timeout: timeoutMs });
  const ouvert = (await knopf.getAttribute("aria-expanded")) === "true";
  if (!ouvert) await knopf.click();
  const ariaControls = await wiederholtPruefen(async () => {
    const id = await knopf.getAttribute("aria-controls");
    return { ok: !!id, id };
  }, { timeoutMs, taktMs: 150 });
  if (!ariaControls.ok) return { ok: false, grund: `JosanWahl « ${labelText} » : la feuille ne s'est pas ouverte` };
  const blatt = page.locator(`#${ariaControls.id}`);
  const zeilen = blatt.locator('[role="option"]');
  await zeilen.first().waitFor({ state: "visible", timeout: timeoutMs }).catch(() => {});
  const n = await zeilen.count();
  for (let i = 0; i < n; i++) {
    const t = (await zeilen.nth(i).innerText()).replace(/\s+/g, " ").trim();
    if (t === texteOption || t.includes(texteOption)) {
      await zeilen.nth(i).click();
      return { ok: true, texte: t };
    }
  }
  // referme la feuille pour ne pas la laisser ouverte sur un échec
  if ((await knopf.getAttribute("aria-expanded")) === "true") await knopf.click().catch(() => {});
  return { ok: false, grund: `option « ${texteOption} » absente de la JosanWahl « ${labelText} »` };
}

/** Un bouton de type « segment » (ex. Fahrzeugtyp Auto/Bus, art Übernahme/
 *  Rückgabe) : un <button> dont le TEXTE contient le libellé, dans root. */
export async function cliquerBouton(root, texte, { exact = false, timeoutMs = 8000 } = {}) {
  const btn = exact
    ? root.locator("button", { hasText: texte }).filter({ hasText: new RegExp(`^${texte.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`) }).first()
    : root.locator("button", { hasText: texte }).first();
  await btn.waitFor({ state: "visible", timeout: timeoutMs });
  await btn.click();
}

/** Dessine un trait simple sur un <canvas> (SignaturPad) : assez pour que
 *  `leerRef` passe à faux et que `onChange` rende un dataURL non vide. */
export async function signer(page, canvasLoc) {
  const box = await canvasLoc.boundingBox();
  if (!box) return false;
  const x0 = box.x + box.width * 0.2, y0 = box.y + box.height * 0.5;
  const x1 = box.x + box.width * 0.8, y1 = box.y + box.height * 0.3;
  await page.mouse.move(x0, y0);
  await page.mouse.down();
  await page.mouse.move((x0 + x1) / 2, y0 - 20, { steps: 5 });
  await page.mouse.move(x1, y1, { steps: 5 });
  await page.mouse.up();
  return true;
}
