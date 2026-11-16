// ============================================================
//  SIM5-2026-10-21 · LIGNE S5 (les formes) · LE MESUREUR D'ECRAN.
//
//  Ce que ce fichier mesure, et les pieges deja payes qu'il evite :
//
//  · `matchMedia` NE SUIT PAS un redimensionnement deja en cours : toute
//    mesure de largeur est REFAITE par un `evaluate` NEUF apres
//    `setViewportSize`, jamais reprise d'un relevé d'avant.
//  · un defilement ANIME fausse la mesure : on ne fait defiler AUCUN
//    element ; les rectangles se lisent la ou l'app les a poses.
//  · `innerText` sous un `<details>` FERME ne rend rien : chaque releve dit
//    combien de `<details>` sont fermes dans la zone lue, pour qu'un texte
//    absent ne se lise pas comme un texte manquant.
//  · on ne mesure PAS le besoin d'un element DEJA COMPRIME : un element dont
//    le style calcule porte `text-overflow: ellipsis` + `overflow: hidden`
//    est compte comme COUPE (sa largeur voulue est inconnue), jamais comme
//    « il lui faudrait N px ».
//  · TROIS largeurs ne trouvent pas un intervalle : ce fichier ne cherche
//    aucun point de bascule. Il mesure DEUX largeurs nommees (1440 et 375)
//    et ne conclut rien entre les deux.
//  · une phrase qui porte un NOMBRE n'est pas une cle de traduction : les
//    chaines a chiffres, dates, montants et heures sont ecartees de la
//    colonne « non traduit » et comptees a part.
// ============================================================
import { ankommen, navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

export const LANGUES = Object.freeze(["de", "fr", "en", "tr", "pl", "ro"]);
export const LOCALE_ATTENDU = Object.freeze({ de: "de-DE", fr: "fr-FR", en: "en-GB", tr: "tr-TR", pl: "pl-PL", ro: "ro-RO" });
export const LARGEUR_BUREAU = 1440;
export const LARGEUR_TEL = 375;

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

/** Le selecteur de langue du bureau (App.jsx l.5607, barre du haut).
 *  CE N'EST PAS un <select> : la maison rend `JosanWahl`
 *  (src/modules/gemeinsam/JosanWahl.jsx) — un `div.jw.<classe>` portant un
 *  `button.jw-knopf`, dont la feuille `div.jw-blatt[role=listbox]` est posee
 *  PAR PORTAIL DANS LE CORPS DU DOCUMENT (createPortal), donc HORS du div.
 *  Mesure du 21.10 (S5) : `document.querySelectorAll("select").length === 0`
 *  sur l'ecran de bureau — `page.selectOption` ne peut rien y faire. */
export const SEL_LANGUE_BOITE = "div.jw.mbt-lang";
export const SEL_LANGUE_KNOPF = "div.jw.mbt-lang > button.jw-knopf";
const SEL_FEUILLE = "div.jw-blatt[role=listbox]";

/** Attend qu'une condition lue DANS LA PAGE tienne, en relisant a chaque
 *  tour (jamais un releve mis en cache). */
async function jusqua(page, fn, arg, { timeoutMs = 20000, taktMs = 400 } = {}) {
  const fin = Date.now() + timeoutMs;
  let dernier = null;
  for (;;) {
    dernier = await page.evaluate(fn, arg).catch(() => null);
    if (dernier && dernier.ok) return dernier;
    if (Date.now() > fin) return { ...(dernier || {}), ok: false, expire: true };
    await dormir(taktMs);
  }
}

/** Le selecteur de langue du bureau est-il a l'ecran, et qu'offre-t-il ?
 *  (ouvre la feuille, lit, la referme par Echap — aucune valeur changee). */
export async function langueOffre(page) {
  const boite = await page.evaluate((s) => {
    const e = document.querySelector(s);
    if (!e) return { da: false };
    const k = e.querySelector("button.jw-knopf");
    const r = e.getBoundingClientRect();
    return { da: true, visible: !!(r.width && r.height), valeurAffichee: k ? (k.innerText || "").trim() : null, titre: k ? k.title : null };
  }, SEL_LANGUE_BOITE);
  if (!boite.da) return { ok: false, grund: `le selecteur de langue du bureau (${SEL_LANGUE_BOITE}) n'est pas dans le DOM` };
  if (!boite.visible) return { ok: false, ...boite, grund: "le selecteur de langue est dans le DOM mais invisible a cette largeur" };
  await page.click(SEL_LANGUE_KNOPF);
  const f = await jusqua(page, (s) => {
    const b = document.querySelector(s);
    return { ok: !!b, options: b ? [...b.querySelectorAll("button.jw-zeile")].map((o) => ({ wert: o.getAttribute("data-wert"), texte: (o.innerText || "").replace("\u2713", "").trim() })) : [] };
  }, SEL_FEUILLE, { timeoutMs: 6000, taktMs: 200 });
  await page.keyboard.press("Escape").catch(() => {});
  await dormir(200);
  return { ok: !!f.ok, ...boite, options: f.options || [], grund: f.ok ? "feuille lue" : "la feuille du selecteur ne s'est pas ouverte" };
}

/** Pose la langue du BUREAU par le selecteur reel de la barre du haut.
 *  Rend { ok, lang, htmlLang, grund }. Ne devine rien : si le selecteur
 *  n'est pas la, il le DIT au lieu de faire semblant. */
export async function languePoser(page, code) {
  const present = await page.evaluate((s) => {
    const e = document.querySelector(s);
    if (!e) return { da: false };
    const r = e.getBoundingClientRect();
    return { da: true, visible: !!(r.width && r.height) };
  }, SEL_LANGUE_BOITE);
  if (!present.da) return { ok: false, lang: code, grund: `le selecteur de langue du bureau (${SEL_LANGUE_BOITE}) n'est pas dans le DOM` };
  if (!present.visible) return { ok: false, lang: code, grund: `le selecteur de langue du bureau est invisible a cette largeur : la langue ne se change pas ici` };
  await page.click(SEL_LANGUE_KNOPF);
  const ouverte = await jusqua(page, (s) => ({ ok: !!document.querySelector(s) }), SEL_FEUILLE, { timeoutMs: 6000, taktMs: 200 });
  if (!ouverte.ok) return { ok: false, lang: code, grund: "la feuille du selecteur de langue ne s'est pas ouverte" };
  const zeile = `${SEL_FEUILLE} button.jw-zeile[data-wert="${code}"]`;
  const offert = await page.evaluate((s) => !!document.querySelector(s), zeile);
  if (!offert) { await page.keyboard.press("Escape").catch(() => {}); return { ok: false, lang: code, grund: `le selecteur n'offre pas la langue « ${code} »` }; }
  await page.click(zeile);
  // La langue n'est posee que quand <html lang> a suivi (n°348) ET, hors
  // allemand, que le morceau de traductions est entre (uebersetzungenLaden
  // est ASYNCHRONE : lire trop tot rendrait un ecran encore allemand).
  const r = await jusqua(page, ({ c, attendu }) => {
    const dico = typeof globalThis.__josanUebersetzungen === "object" && globalThis.__josanUebersetzungen;
    const htmlLang = document.documentElement.lang;
    return { ok: htmlLang === attendu && (c === "de" || !!(dico && dico[c])), htmlLang, dicoCharge: !!(dico && dico[c]) };
  }, { c: code, attendu: LOCALE_ATTENDU[code] }, { timeoutMs: 25000 });
  await dormir(400); // le redessin apres « josan:sprache-bereit »
  return {
    ok: !!r.ok, lang: code, htmlLang: r.htmlLang, dicoCharge: r.dicoCharge,
    grund: r.ok ? "langue posee" : `langue « ${code} » non confirmee : htmlLang=${r.htmlLang} (attendu ${LOCALE_ATTENDU[code]}) dico=${r.dicoCharge}`,
  };
}

/** Pose une largeur et attend que la mise en page ait VRAIMENT suivi : deux
 *  trames puis relecture de innerWidth DANS la page. On ne se fie pas au
 *  retour de setViewportSize, ni a un releve d'avant (piege matchMedia). */
export async function largeurPoser(page, largeur, hauteur = 812) {
  await page.setViewportSize({ width: largeur, height: hauteur });
  const r = await jusqua(page, (l) => new Promise((res) => {
    requestAnimationFrame(() => requestAnimationFrame(() => res({
      ok: window.innerWidth === l, innerWidth: window.innerWidth,
      // matchMedia relu MAINTENANT, jamais memorise d'avant.
      petit: window.matchMedia("(max-width: 700px)").matches,
    })));
  }), largeur, { timeoutMs: 8000, taktMs: 250 });
  await dormir(350); // la maison repose ses barres apres le reflow
  return r;
}

/** LE RELEVE D'UN ECRAN, a la largeur courante et dans la langue courante.
 *  PURE dans la page : aucune ecriture, aucun defilement, aucun clic. */
export function releverDansLaPage(opt) {
  const { racineSel } = opt;
  const racine = document.querySelector(racineSel) || document.body;
  const vp = { w: window.innerWidth, h: window.innerHeight };
  const styleDe = (e) => { try { return getComputedStyle(e); } catch { return null; } };
  const visible = (e) => { const r = e.getBoundingClientRect(); const s = styleDe(e); return !!(r.width && r.height) && !!s && s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) !== 0; };
  const chemin = (e) => {
    const p = [];
    for (let x = e; x && x !== document.body && p.length < 5; x = x.parentElement) {
      const a = x.getAttribute && (x.getAttribute("data-anker") || x.getAttribute("data-view"));
      p.unshift(a ? `[${a}]` : x.tagName.toLowerCase() + (x.className && typeof x.className === "string" ? "." + x.className.trim().split(/\s+/).slice(0, 2).join(".") : ""));
      if (a) break;
    }
    return p.join(">").slice(0, 120);
  };

  // --- 1. LE TEXTE REELLEMENT VU (innerText : un <details> ferme ne rend
  //        rien, et c'est voulu — on compte ces details a part).
  const detailsFermes = [...racine.querySelectorAll("details")].filter((d) => !d.open).length;
  const detailsTotal = racine.querySelectorAll("details").length;
  const lignes = [...new Set(String(racine.innerText || "").split("\n").map((s) => s.trim()).filter((s) => s.length >= 3 && s.length <= 140))];

  // --- 2. DEBORDEMENT DE LA PAGE ENTIERE (le seul vrai « ca deborde » a 375).
  const se = document.scrollingElement || document.documentElement;
  const debordementPage = Math.max(0, se.scrollWidth - se.clientWidth);

  // --- 3. PAR ELEMENT : COUPE (ellipsis+hidden) vs DEBORDE (sort de son parent).
  const coupes = [], debordes = [];
  for (const e of racine.querySelectorAll("*")) {
    if (!visible(e)) continue;
    const s = styleDe(e); if (!s) continue;
    const txt = (e.textContent || "").trim();
    if (!txt) continue;
    const propre = e.children.length === 0 || [...e.children].every((c) => !(c.textContent || "").trim());
    const trop = e.scrollWidth - e.clientWidth;
    const cache = /hidden|clip/.test(s.overflowX) || /hidden|clip/.test(s.overflow);
    const ellipse = /ellipsis/.test(s.textOverflow);
    if (trop > 1 && cache && ellipse) {
      // DEJA COMPRIME : sa largeur voulue est inconnue — on ne la mesure pas.
      if (coupes.length < 40) coupes.push({ chemin: chemin(e), texte: txt.slice(0, 80), visible_px: e.clientWidth, balise: e.tagName.toLowerCase() });
      continue;
    }
    if (!propre) continue; // un conteneur « deborde » toujours par ses enfants : on ne juge que les feuilles de texte
    const r = e.getBoundingClientRect();
    const p = e.parentElement; if (!p) continue;
    const pr = p.getBoundingClientRect();
    const ps = styleDe(p);
    // Un element SORTI DU FLUX (absolute/fixed) surplombe son parent par
    // CONSTRUCTION — un badge de cloche, une pastille, une infobulle. Ce
    // n'est pas un debordement de texte : on ne le compte pas.
    const horsFlux = /absolute|fixed/.test(s.position);
    const sortDuParent = !horsFlux && ps && !/hidden|clip|auto|scroll/.test(ps.overflowX + ps.overflow) && (r.right > pr.right + 1 || r.left < pr.left - 1);
    const sortDeLEcran = r.right > vp.w + 1;
    if ((trop > 1 && !cache) || sortDuParent || sortDeLEcran) {
      if (debordes.length < 40) debordes.push({
        chemin: chemin(e), texte: txt.slice(0, 80), balise: e.tagName.toLowerCase(),
        depasse_px: Math.round(Math.max(trop > 1 && !cache ? trop : 0, sortDuParent ? r.right - pr.right : 0, sortDeLEcran ? r.right - vp.w : 0)),
        hors_ecran: sortDeLEcran,
      });
    }
  }

  // --- 4. L'ACTION : ce qui se clique, et qui doit rester COMPLET a 375.
  const actions = [...racine.querySelectorAll("button, a[href], [role=button], select, input[type=submit]")]
    .filter((e) => !e.disabled)
    .map((e) => {
      const anker = e.getAttribute("data-anker"), view = e.getAttribute("data-view");
      const titre = e.getAttribute("title"), aria = e.getAttribute("aria-label");
      const texte = (e.innerText || e.textContent || "").trim().slice(0, 40);
      const source = anker ? "data-anker" : view ? "data-view" : titre ? "title" : aria ? "aria-label" : texte ? "texte" : "balise";
      return ({
      source,
      cle: (anker || view || titre || aria || texte || e.tagName.toLowerCase()).slice(0, 60),
      visible: visible(e),
      libelle: ((e.innerText || e.textContent || "").trim() || e.getAttribute("title") || e.getAttribute("aria-label") || "").slice(0, 60),
      largeur: Math.round(e.getBoundingClientRect().width),
      hauteur: Math.round(e.getBoundingClientRect().height),
      dup_petit_ecran: /\bm-dup\b/.test(e.className || ""),
      chemin: chemin(e),
    }); });

  // --- 5. LES REFUS A L'ECRAN (leur motif doit rester lisible).
  const refus = [...document.querySelectorAll(".jg-err, [role=alert]")].filter(visible)
    .map((e) => ({ texte: (e.innerText || "").trim().slice(0, 200), largeur: Math.round(e.getBoundingClientRect().width) }));

  return {
    pfad: location.pathname, htmlLang: document.documentElement.lang,
    innerWidth: vp.w, matchMediaPetit: window.matchMedia("(max-width: 700px)").matches,
    details: { total: detailsTotal, fermes: detailsFermes },
    lignes, nb_lignes: lignes.length,
    debordement_page_px: debordementPage,
    coupes, nb_coupes: coupes.length,
    debordes, nb_debordes: debordes.length,
    actions, nb_actions: actions.length, nb_actions_visibles: actions.filter((a) => a.visible).length,
    refus,
  };
}

/** Une chaine qui porte un nombre, une date, une heure ou un montant n'est
 *  PAS une cle de traduction (consigne de mesure). */
export const porteUnNombre = (s) => /\d/.test(s);

/** Les vues que CE profil voit vraiment (lues dans le DOM, pas devinees). */
export async function vuesDuProfil(page) {
  return page.evaluate(() => [...document.querySelectorAll("nav.side-nav [data-view]")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height; })
    .map((e) => ({ view: e.getAttribute("data-view"), libelle: (e.innerText || "").trim().split("\n")[0].slice(0, 60) })));
}

export { ankommen, navigieren, dormir };

/** Ouvre TOUS les `<details>` de la zone mesuree, et rend combien l'etaient
 *  deja. Un `innerText` sous un `<details>` FERME ne rend rien : sans ce
 *  geste, un ecran entier de texte se lirait comme « rien a traduire ». Ce
 *  n'est qu'un volet d'affichage : aucune donnee n'est touchee. */
export async function detailsOuvrir(page, racineSel = "main") {
  const r = await page.evaluate((s) => {
    const racine = document.querySelector(s) || document.body;
    const tous = [...racine.querySelectorAll("details")];
    const fermes = tous.filter((d) => !d.open);
    for (const d of fermes) d.open = true;
    return { total: tous.length, ouverts_par_la_mesure: fermes.length };
  }, racineSel);
  await dormir(500); // le rendu paresseux d'un volet qui s'ouvre
  return r;
}

/** Referme ceux que la mesure avait ouverts (l'ecran repart comme livre). */
export async function detailsRefermer(page, racineSel = "main") {
  await page.evaluate((s) => {
    const racine = document.querySelector(s) || document.body;
    for (const d of racine.querySelectorAll("details")) d.open = false;
  }, racineSel).catch(() => {});
  await dormir(200);
}
