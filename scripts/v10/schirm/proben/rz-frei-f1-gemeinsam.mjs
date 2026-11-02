// ============================================================
//  VT2609 · LOT F1 (gestes « frei » des profils verwaltung, lohn, gf,
//  statistiker) — ce que ses quatre recettes partagent.
//
//  Écrit le 11.09.2026. Rien ici n'est propre à un module : seulement la
//  mécanique commune à des gestes joués à la main, c'est à dire
//    · une SECTION repérée par le titre de son en-tête (`.sec-t`) ;
//    · une attente qui attend le FAIT, jamais un délai (§7.14) ;
//    · un clic visé sur la FEUILLE, dans un conteneur donné (§7.12) ;
//    · le journal de ce qui a été tenté, pour qu'un BLOCKED nomme
//      exactement l'écran qu'il a lu et non une supposition.
//
//  AUCUN MOT D'ÉCRAN N'EST ÉCRIT ICI : les libellés vivent dans les
//  recettes, parce qu'eux seuls savent quel écran ils regardent.
// ============================================================
import { warten } from "./_vt2609-kampagne.mjs";
import { waehlen } from "./_hauswahl.mjs";

export const N = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Le texte d'une section repérée par le titre de son en-tête (`.sec-t`). */
export const sektion = (page, titel, max = 2500) => page.evaluate(({ titel, max }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = [...document.querySelectorAll(".sec-t")].find((x) => n(x.innerText).toUpperCase().includes(titel.toUpperCase()));
  if (!t) return null;
  const sec = t.closest(".sec") || (t.parentElement && t.parentElement.parentElement);
  return sec ? n(sec.innerText).slice(0, max) : null;
}, { titel, max });

/** Tous les titres de section de l'écran : de quoi nommer ce qui manque. */
export const sektionsTitel = (page) => page.evaluate(() =>
  [...document.querySelectorAll(".sec-t")].map((x) => String(x.innerText || "").replace(/\s+/g, " ").trim()).slice(0, 40));

/** Le texte du corps de l'écran (ou du modal ouvert), normalisé et borné. */
export const schirmText = (page, max = 4000) => page.evaluate((max) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal-bg");
  const c = m || document.querySelector(".content") || document.querySelector(".main") || document.body;
  return n(c.innerText || "").slice(0, max);
}, max);

/** Les onglets/boutons d'un écran : pour dire ce que l'écran OFFRE quand il
 *  n'offre pas le geste demandé. */
export const knoepfe = (page, max = 60) => page.evaluate((max) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll("button")]
    .filter((b) => b.getBoundingClientRect().height > 0)
    .map((b) => n(b.innerText).slice(0, 46)).filter(Boolean).slice(0, max);
}, max);

/** Attend que `lire(page)` rende une valeur vraie, jusqu'à `sekunden`.
 *  Rend { ok, wert, sekunden } — le temps mesuré fait partie de la preuve. */
export async function aufFaktWarten(page, lire, sekunden = 60, pas = 1000) {
  const t0 = Date.now();
  for (;;) {
    let w = null;
    try { w = await lire(page); } catch { w = null; }
    if (w) return { ok: true, wert: w, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, wert: w, sekunden };
    await warten(pas);
  }
}

/** Clic sur la FEUILLE qui porte `txt` À L'INTÉRIEUR de `wurzel` (un
 *  sélecteur CSS). Écarte les désactivés et les emballages (§7.12).
 *  Rend { ok, gesehen: [les textes candidats] } — un refus qui nomme. */
export async function klickIn(page, wurzel, txt, { genau = false, nth = 0, tag = "button, a, [role=button], .linkbtn" } = {}) {
  return page.evaluate(({ wurzel, txt, genau, nth, tag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cible = n(txt);
    const w = document.querySelector(wurzel);
    if (!w) return { ok: false, grund: `conteneur « ${wurzel} » absent`, gesehen: [] };
    const tous = [...w.querySelectorAll(tag)].filter((e) => e.getBoundingClientRect().height > 0);
    const els = tous.filter((e) => {
      const t = n(e.innerText || e.textContent);
      if (!t) return false;
      if (genau ? t !== cible : !t.includes(cible)) return false;
      return !(e.disabled || e.getAttribute("aria-disabled") === "true");
    });
    const feuilles = els.filter((e) => !els.some((o) => o !== e && e.contains(o)));
    const el = (feuilles.length ? feuilles : els)[nth];
    if (!el) return { ok: false, grund: `aucun bouton actif « ${txt} » dans « ${wurzel} »`, gesehen: tous.map((e) => n(e.innerText).slice(0, 40)).slice(0, 30) };
    el.scrollIntoView({ block: "center" });
    el.click();
    return { ok: true };
  }, { wurzel, txt, genau, nth, tag });
}

/** Pose la valeur d'une liste de choix par le TEXTE d'une de ses options
 *  (égalité d'abord, puis inclusion insensible à la casse).
 *
 *  08.10.2026, audit 3 du LAUF 3 : depuis la clause 459 les listes de l'app
 *  sont des JosanWahl (un bouton `.jw-knopf`, options seulement feuille
 *  ouverte). L'ancien corps lisait `el.options` sur ce qu'il trouvait : sur
 *  une JosanWahl il ne trouvait rien (« select absent »), et sur un élément
 *  sans `.options` il levait une TypeError. Le geste passe maintenant par le
 *  sélecteur de la maison (_hauswahl.mjs), qui parle aux DEUX formes et le
 *  dit (`art`). Un sélecteur qui nomme `select` vise aussi la JosanWahl au
 *  même endroit (`.jw`), dans l'ordre du document : le rang `nth` garde son
 *  sens d'une forme à l'autre. */
export async function selectParText(page, selecteur, textContient, { nth = 0 } = {}) {
  const variante = String(selecteur).split(",").map((s) => s.trim()).filter(Boolean)
    .flatMap((s) => (/(^|[\s>+~])select$/.test(s) ? [s, s.replace(/select$/, ".jw")] : [s])).join(", ");
  const r = await waehlen(page, null, { sel: variante, index: nth, sichtbar: true }, textContient);
  return r.ok
    ? { ok: true, art: r.art, gewaehlt: r.text, treffer: r.treffer }
    : { ok: false, art: r.art || null, grund: r.grund, optionen: r.optionen || null };
}

/** Pose une valeur dans le n-ième champ correspondant à `selecteur`
 *  (input/textarea), avec les événements que React attend. */
export async function wertSetzen(page, selecteur, wert, { nth = 0 } = {}) {
  return page.evaluate(({ selecteur, wert, nth }) => {
    const els = [...document.querySelectorAll(selecteur)].filter((e) => e.getBoundingClientRect().height > 0);
    const el = els[nth];
    if (!el) return { ok: false, grund: `champ « ${selecteur} » #${nth} absent (${els.length} vu(s))` };
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.scrollIntoView({ block: "center" });
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gelesen: el.value };
  }, { selecteur, wert, nth });
}

/** La boîte `frage()` ouverte : son titre, son texte, ses boutons. */
export const frageLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".frage-box");
  if (!b) return null;
  return { texte: n(b.innerText).slice(0, 600),
    hatEingabe: !!b.querySelector(".frage-voll"),
    knoepfe: [...b.querySelectorAll(".m-actions button")].map((x) => n(x.innerText)) };
});

/** Écrit le motif dans la boîte `frage()` puis valide. */
export async function frageMitGrund(page, grund) {
  const pose = await page.evaluate((grund) => {
    const el = document.querySelector(".frage-box .frage-voll");
    if (!el) return false;
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, grund);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, grund);
  if (!pose) return { ok: false, grund: "la boîte de question n'offre pas de champ de motif (.frage-voll)" };
  await warten(300);
  const valide = await page.evaluate(() => {
    const b = document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.click(); return true;
  });
  return valide ? { ok: true } : { ok: false, grund: "le bouton de validation de la boîte de question reste fermé" };
}

/** Les toasts affichés (App.jsx : data-testid="toast"). */
export const toasts = (page) => page.evaluate(() =>
  [...document.querySelectorAll('[data-testid="toast"]')].map((t) => String(t.innerText || "").replace(/\s+/g, " ").trim()));

export { warten };
