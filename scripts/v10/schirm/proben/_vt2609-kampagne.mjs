// ============================================================
//  VT2609 · LE MODULE PARTAGÉ DES RECETTES DE CAMPAGNE (11.09.2026).
//
//  Une recette est une sonde `rz-<famille>.schirm.mjs` jouée par le lanceur
//  (schirm.mjs) sous le profil Chrome du compte qui pose le geste, avec
//  l'horloge de test au jour du geste (JOSAN_V10_UHR). Elle reçoit ses
//  gestes dans JOSAN_V10_GESTEN (un tableau JSON : {id, tag, profil, text,
//  ref, params}) et rend, pour CHAQUE geste, un verdict par gesteErgebnis().
//  Le joueur (scripts/v10/kampagne/spielen.mjs) relit le rapport du lanceur
//  et écrit le registre BEWEIS-<date>.jsonl.
//
//  Doctrine : un geste est PASS quand l'écran RELIT ce qui vient d'être
//  posé (la ligne dans la liste, le statut, le Verlauf), jamais quand un
//  bouton a été cliqué sans erreur. FAIL quand l'écran contredit ; BLOCKED
//  quand l'écran ne permet pas le geste (porte absente, droit refusé).
// ============================================================
import { DATENSATZ, NAME, BAUSTELLE, norm, seitenText, eur, hatBetrag, zahl } from "./_vt2609-gemeinsam.mjs";

export { DATENSATZ, NAME, BAUSTELLE, norm, seitenText, eur, hatBetrag, zahl };

/** Les gestes de ce lauf, tels que le joueur les a posés dans l'environnement. */
export function gestenLesen() {
  const brut = (process.env.JOSAN_V10_GESTEN || "").trim();
  if (!brut) return [];
  try { const l = JSON.parse(brut); return Array.isArray(l) ? l : []; } catch { return []; }
}

/** Le verdict d'un geste : une mesure `geste:<id>` et une assertion nommée.
 *
 *  LE SIXIÈME ARGUMENT NOMME LA FONCTION JOUÉE (14.09.2026). Le registre des
 *  191 pages (src/__tests__/seiten-abdeckung.test.js) colorait ses 469 lignes
 *  par un RAPPROCHEMENT DE MOTS entre le titre de la fonction et le texte du
 *  geste. Ce rapprochement rate deux fois : « Leitstand › Anfragen › ✕
 *  Ablehnen » a quatre gestes PASS de la recette rz-ks-ablehnen et se lit
 *  « nicht gespielt », parce qu'aucun mot de son titre n'est assez rare ; et
 *  douze titres du document n'ont AUCUN mot rare, donc resteraient gris même
 *  joués cent fois. Une recette sait ce qu'elle vient de jouer : qu'elle le
 *  DISE. `be` est la liste des ancres du document d'Abbildung que ce geste
 *  vient d'exercer et de relire à l'écran ; le joueur la porte au registre,
 *  et la couverture se fait par identité au lieu de se faire au mot.
 *
 *  Une ancre ne se pose que sur un geste RELU : c'est le même verdict qui
 *  porte le statut et l'ancre, jamais deux choses séparées. À défaut d'un
 *  sixième argument, le geste peut porter sa propre liste (`g.be`), posée par
 *  le joueur quand le lauf entier vise des fonctions nommées. */
export function gesteErgebnis(o, g, statut, lu, grund, be) {
  const ankern = [...new Set([].concat(be || g.be || []).filter(Boolean).map(String))];
  o.mesure(`geste:${g.id}`, { statut, lu: lu === undefined ? null : lu, grund: grund || "", be: ankern });
  o.ok(statut === "PASS", `${g.id} · ${String(g.text || "").slice(0, 70)} : ${statut}${grund ? " — " + grund : ""}`);
}

/** L'horloge de la page : la pose (et la garde au rechargement). */
export async function uhrSetzen(page, iso) {
  return page.evaluate((z) => (window.__josanUhr ? window.__josanUhr.setzen(z) : null), iso);
}
export const uhrLesen = (page) => page.evaluate(() => new Date().toISOString());
// 08.10.2026 : l'heure de Berlin vit dans un module pur (_berlin-zeit.mjs),
// été ou hiver selon la date ; elle était « +02:00 » pour toutes les dates.
export { berlin, berlinVersatz } from "./_berlin-zeit.mjs";

/** Le nom d'affichage d'un Mitarbeiter du monde (« M01 Jonas Weber »). */
export const maName = (maId) => NAME[maId] || maId;
export const maKurz = (maId) => String(maId || "").toUpperCase();
export const baustelleName = (key) => BAUSTELLE[key] || key;

export const warten = (ms) => new Promise((r) => setTimeout(r, ms));

/** 11.09.2026 — AVANT DE RECHARGER, ATTENDRE QUE LA PAGE AIT FINI D'ÉCRIRE. Le lanceur
 *  compte les `window.storage.set` en vol (`window.__josanInFlight`, schirm.mjs) ;
 *  un rechargement pendant une écriture la coupe (constats du dimanche, LAUF 2).
 *  Rend { ok, sekunden, inFlight } — `ok` faux si le compte n'est pas retombé à zéro
 *  dans le délai (on recharge quand même, mais on le SAIT et on le mesure). */
export async function schreibungenAbwarten(page, sekunden = 90) {
  const t0 = Date.now();
  let inFlight = null;
  for (;;) {
    // 11.09.2026 — LAUF 2, jour 8 : une page GELÉE par son écriture (callFunctionOn en
    // dépassement) faisait tomber ce relevé dans le catch, qui rendait « rien en vol »,
    // et la recette rechargeait par-dessus l'écriture : quatorze constats perdus. Un
    // relevé qui échoue n'est pas un zéro : on attend que la page réponde, ou le cap.
    let releve = null;
    try { inFlight = await page.evaluate(() => (typeof window.__josanInFlight === "number" ? window.__josanInFlight : 0)); releve = "ok"; } catch (e) { inFlight = -1; releve = String((e && e.message) || e).slice(0, 80); }
    if (releve === "ok" && !inFlight) return { ok: true, sekunden: Math.round((Date.now() - t0) / 100) / 10, inFlight: 0 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, sekunden, inFlight };
    await warten(500);
  }
}

/** Clic sur le premier élément dont le texte visible contient `txt`
 *  (boutons, liens, tuiles, entrées de menu). Rend true si cliqué. */
export async function klick(page, txt, { tag = "button, a, [role=button], [role=menuitem], .menu-item, li, div, span, label", genau = false, nth = 0 } = {}) {
  return page.evaluate(({ txt, tag, genau, nth }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cible = n(txt);
    const els = [...document.querySelectorAll(tag)].filter((e) => {
      const t = n(e.innerText || e.textContent);
      if (!t) return false;
      if (genau ? t !== cible : !t.includes(cible)) return false;
      // 11.09.2026 — un bouton DÉSACTIVÉ « cliqué » rendait true (rz-lnb-rechnung : la
      // Rechnung n'était jamais rattachée, et la recette cherchait le défaut ailleurs).
      // Un clic qui ne peut rien faire n'est pas un clic : on l'écarte, et la recette
      // rend BLOCKED avec la vraie cause.
      if (e.disabled || e.getAttribute("aria-disabled") === "true") return false;
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    // le plus petit élément qui porte le texte (le bouton, pas la section)
    els.sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    // 11.09.2026 — LE CLIC TOMBAIT SUR L'EMBALLAGE. Un `div.rowbtns` qui ne contient
    // QUE le bouton porte exactement le même texte que lui : à longueur égale, le tri
    // gardait l'ordre du document, le DIV parent venait avant le BUTTON, et c'est le
    // DIV qui recevait le clic — l'événement ne descend jamais vers l'enfant, React
    // n'appelait pas son gestionnaire. Sept essais de rattachement de Rechnung
    // (RE-VT2609-9005/9007/9003-N1) sont morts ainsi, sans toast ni écriture, et le
    // défaut a été cherché dans le magasin, dans les droits, dans la file. Mesuré
    // par `window.__diagKlick` : « dom:DIV:✓ Rechnung dieser Baustelle zuordnen »,
    // jamais « react:onClick ». Règle : parmi les candidats, ne garder que ceux qui
    // n'en CONTIENNENT aucun autre — l'élément le plus profond, celui qu'un doigt
    // toucherait.
    const feuilles = els.filter((e) => !els.some((o) => o !== e && e.contains(o)));
    const el = (feuilles.length ? feuilles : els)[nth];
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.click();
    return true;
  }, { txt, tag, genau, nth });
}

/** Comme `klick`, mais PATIENT : réessaie toutes les `pas` ms jusqu'à `sekunden`.
 *  11.09.2026 — une fiche qui vient de s'ouvrir (MaterialAktionSheet) rend son bouton
 *  un instant après son titre ; un clic unique tombait dans ce creux et la recette
 *  rendait BLOCKED « absent ou désactivé » (26.09|material|2 : PASS au rejeu vingt
 *  minutes plus tard, rien n'avait changé côté app). Un bouton désactivé reste
 *  écarté par `klick` : la patience ne force rien, elle laisse le temps au rendu. */
export async function klickGeduldig(page, txt, { sekunden = 6, pas = 500, ...opts } = {}) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    if (await klick(page, txt, opts)) return true;
    if (Date.now() >= fin) return false;
    await warten(pas);
  }
}

/** Le texte de ce que l'homme a SOUS LES YEUX : le modal ouvert (.modal-bg) s'il y en a
 *  un, sinon la page. `texte()` (seitenText, borné à .content/.main) ne voit JAMAIS un
 *  modal : les recettes Material lisaient le fond de l'écran derrière la fiche — ni
 *  « Fehlt: … », ni « Warum NICHT ein Eingeplanter », ni le bouton manquant n'y
 *  étaient (11.09.2026, BLOCKED de 26.09|material|2 dont le `lu` listait les onglets). */
export const modalTexte = async (page) => norm(await page.evaluate(() => {
  const m = document.querySelector(".modal-bg");
  if (m) return m.innerText || "";
  const c = document.querySelector(".content") || document.querySelector(".main") || document.body;
  return c.innerText || "";
}));

/** Attend qu'un texte apparaisse dans la page (ou pas), jusqu'à `sekunden`. */
export async function wartenAufText(page, txt, sekunden = 15, { abwesend = false } = {}) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let da = false;
    try { da = await page.evaluate((t) => (document.body.innerText || "").replace(/\s+/g, " ").includes(t), norm(txt)); } catch { da = false; }
    if (abwesend ? !da : da) return true;
    if (Date.now() > fin) return false;
    await warten(400);
  }
}

/** Pose une valeur dans un champ trouvé par son label, son placeholder,
 *  son aria-label ou son name ; déclenche les événements React. */
export async function feld(page, marque, wert, { nth = 0 } = {}) {
  return page.evaluate(({ marque, wert, nth }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const m = n(marque);
    const champs = [...document.querySelectorAll("input, textarea, select")].filter((el) => {
      const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
      const lab = el.id ? document.querySelector(`label[for="${el.id}"]`) : null;
      const parent = el.closest("label");
      const textes = [el.placeholder, el.getAttribute("aria-label"), el.name, el.id, lab && lab.innerText, parent && parent.innerText, el.getAttribute("data-lbl"), el.title];
      return textes.some((t) => t && n(t).includes(m));
    });
    const el = champs[nth];
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    if (el.type === "checkbox" || el.type === "radio") { if (!!el.checked !== !!wert) el.click(); return true; }
    if (el.tagName === "SELECT") {
      const opt = [...el.options].find((o) => n(o.text) === n(wert) || o.value === String(wert) || n(o.text).includes(n(wert)));
      if (!opt) return false;
      setter.call(el, opt.value); el.dispatchEvent(new Event("change", { bubbles: true })); return true;
    }
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { marque, wert, nth });
}

/** Tape au clavier dans un champ (pour les saisies masquées ou datées). */
export async function tippen(page, selecteur, texte) {
  await page.click(selecteur, { clickCount: 3 });
  await page.type(selecteur, String(texte), { delay: 8 });
}

/** Le texte de la page, normalisé. */
export const texte = async (page) => norm(await seitenText(page));

/** Ouvre une entrée du menu latéral par son libellé exact. */
export async function menue(page, eintrag) {
  const ok = await page.evaluate((eintrag) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const nav = document.querySelector("nav.side-nav") || document;
    const els = [...nav.querySelectorAll("a, button, li, div, span")].filter((e) => n(e.innerText) === n(eintrag) && e.getBoundingClientRect().height > 0);
    els.sort((a, b) => (a.innerText || "").length - (b.innerText || "").length);
    const el = els[0]; if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" }); el.click(); return true;
  }, eintrag);
  await warten(1200);
  return ok;
}

/** Le Verlauf de la page (les dernières lignes), s'il est rendu. */
export async function verlauf(page, n = 8) {
  return page.evaluate((n) => {
    const s = [...document.querySelectorAll("section, div")].find((x) => /VERLAUF/i.test(((x.querySelector(".sec-t") || {}).innerText || "")));
    if (!s) return null;
    return (s.innerText || "").split("\n").map((l) => l.trim()).filter(Boolean).slice(0, n);
  }, n);
}

/** ============================================================
 *  12.09.2026 — LA DATE ETAIT SUR LA CARTE, ET ON LA CHERCHAIT MAL.
 *
 *  Quatre recettes portaient chacune leur copie de ce calcul, et toutes les
 *  quatre n'ecrivaient l'annee que sur DEUX chiffres (« 26.09.26 »). L'app,
 *  elle, la rend sur QUATRE : `tsLabel` (lib/format.js:16) demande
 *  `year: "numeric"`. Et « 26.09.2026 ».includes(« 26.09.26 ») est FAUX — apres
 *  « 26.09.2 » vient un « 0 », pas un « 6 ».
 *
 *  CE QUE ÇA A COUTE. `parTag` valait 0 sur toutes les cartes, toujours. Le
 *  11.09, la mesure « amTag: 0 sur trois cartes de M09 » a ete lue comme
 *  « l'onglet Belege ne porte pas la date de la Schicht », et un repli par
 *  MONTANT a ete ajoute pour compenser une absence qui n'existait pas. Quand
 *  deux Belege du meme homme portent le meme montant — M13 sur B04, nr 13 et
 *  nr 14, 300 € chacun — ce repli ne tranche pas non plus, et la recette rend
 *  BLOCKED « le Beleg n'est peut-etre pas encore depose » pour deux Belege
 *  deposes et relus PASS deux jours plus tot.
 *
 *  UNE SUBTILITE QUI RESTE, ET QUI N'EST PAS UN DEFAUT. `tsLabel` n'ecrit
 *  AUCUNE date quand elle est celle du jour : il ne rend que l'heure. La date
 *  ne peut donc pas discriminer une carte du jour courant, et les replis
 *  existants gardent tout leur sens. On rend les deux ecritures, jamais une.
 *  ============================================================ */
export const tagLabelsVon = (iso) => {
  const [y, m, d] = String(iso || "").split("-");
  if (!d) return [];
  const jj = d, mm = m, court = String(y).slice(2);
  return [`${jj}.${mm}.${y}`, `${jj}.${mm}.${court}`, `${jj}/${mm}/${y}`, `${jj}/${mm}/${court}`];
};
