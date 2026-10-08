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
import { waehlen } from "./_hauswahl.mjs";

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
  // AUDIT DU 09.10.2026 (lot 9). Cinq recettes passaient ici un MOT
  // (« schonZu », pour dire « rien à rejouer ») : `[].concat("schonZu")` en
  // faisait une ANCRE, et le registre aurait compté « schonZu » comme une
  // fonction de l'Abbildung jouée et relue. Le sixième argument est une
  // LISTE, ou rien : autre chose est écarté, et l'écart est MESURÉ au lieu
  // d'être corrigé en silence. Le verdict, lui, ne change pas.
  const quelle = be !== undefined && be !== null && be !== "" ? be : g.be;
  let ankern = [];
  if (Array.isArray(quelle)) ankern = [...new Set(quelle.filter(Boolean).map(String))];
  else if (quelle !== undefined && quelle !== null && quelle !== "") {
    o.mesure(`geste_be_refuse:${g.id}`, { recu: String(quelle).slice(0, 80), grund: "le sixième argument de gesteErgebnis est la liste des ANCRES ; une valeur qui n'est pas une liste est écartée" });
  }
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
 *  (boutons, liens, tuiles, entrées de menu). Rend true si cliqué.
 *
 *  AUDIT DU 09.10.2026 (lot 9, ajouts des lots 1 et 3). La recherche est une
 *  INCLUSION sur toute la page, et les balises `li, div, span` du défaut
 *  ramassent aussi le menu latéral et les cartes voisines : « Speichern »
 *  attrape « Entwurf speichern », et un mot du menu peut être cliqué à la
 *  place du bouton de la carte. Deux options s'ajoutent sans rien changer
 *  pour les appelants d'avant :
 *   `innerhalb` : un sélecteur CSS de conteneur ; la recherche ne descend
 *     que dedans, et un conteneur absent rend false sans cliquer ailleurs.
 *   `genau` (existait) : égalité du texte entier de l'élément, pas inclusion.
 *  L'inclusion reste le défaut : la plupart des recettes de campagne
 *  appellent `klick(page, "✓ Freigeben")` sans option et comptent sur elle
 *  pour un bouton qui porte un pictogramme ou un compteur en plus. */
export async function klick(page, txt, { tag = "button, a, [role=button], [role=menuitem], .menu-item, li, div, span, label", genau = false, nth = 0, innerhalb = null } = {}) {
  return page.evaluate(({ txt, tag, genau, nth, innerhalb }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cible = n(txt);
    let wurzel = document;
    if (innerhalb) {
      try { wurzel = document.querySelector(innerhalb); } catch { wurzel = null; }
      if (!wurzel) return false;
    }
    const els = [...wurzel.querySelectorAll(tag)].filter((e) => {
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
  }, { txt, tag, genau, nth, innerhalb });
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

/** Le motif du dernier `feld()` qui a rendu false (ou null s'il a posé).
 *  `feld` garde sa forme de toujours (un booléen, des dizaines d'appelants le
 *  testent ainsi) ; le motif se lit ici, ou dans la mesure `feld_refus` quand
 *  l'appelant donne `o`. Un refus sans motif obligeait à rejouer la recette
 *  pour savoir ce qu'elle avait vu ([[refus-motif-obligatoire]]). */
let feldLetzterGrund = null;
export const feldGrund = () => feldLetzterGrund;

/** Pose une valeur dans un champ trouvé par son label, son placeholder,
 *  son aria-label ou son name ; déclenche les événements React.
 *
 *  AUDIT DU 09.10.2026 (lot 9, points 1 et 16 des lots 2, 5, 6, 7 et 8).
 *  Trois défauts, mesurés contre les composants :
 *   ① LE CHAMP NE PARCOURAIT QUE `input, textarea, select`. Une étiquette
 *     qui ne porte qu'une JosanWahl (« Unterkunft », « Mitarbeiter »,
 *     « Kategorie » depuis la clause 459) ne donnait AUCUN candidat : la garde
 *     CLAUSE 459 écrite plus bas ne se déclenchait jamais, et `feld` rendait
 *     faux en silence, ou pire posait la valeur dans un AUTRE champ dont un
 *     texte contenait le mot. Le bouton `.jw-knopf` est maintenant un
 *     candidat, et sa valeur se pose par `waehlen()` de _hauswahl.mjs : ouvrir
 *     la feuille, cliquer la ligne, RELIRE le bouton. Le `<select>` natif
 *     passe par le même chemin (il y gagne la relecture).
 *   ② L'ÉTIQUETTE SE LISAIT PAR `innerText` DU <label> ENTIER, qui contient
 *     le texte de la liste ou du champ qu'il enveloppe (toutes les options
 *     d'un `<select>`, la ligne affichée d'une JosanWahl), et la marque se
 *     cherchait par SOUS-CHAÎNE : « von » attrapait « Vertrag von », « bis »
 *     tout libellé qui porte ces trois lettres. L'étiquette se lit
 *     maintenant par son texte PROPRE (ses nœuds texte directs, sans
 *     l'astérisque du Pflicht ni les deux-points), et un candidat dont une
 *     marque est ÉGALE passe avant tout candidat qui ne fait que la contenir.
 *     L'inclusion reste un repli, seulement quand aucune égalité n'existe
 *     (« Name (frei » est écrit ainsi par _vt2609-uk-gemeinsam), et
 *     `genau: true` l'interdit.
 *   ③ AUCUNE PORTÉE : `innerhalb` (un sélecteur CSS de conteneur) borne la
 *     recherche à un formulaire, une carte, une boîte.
 *  `o` (facultatif) reçoit la mesure `feld_refus` avec le motif. La forme du
 *  retour ne change pas : true quand la valeur est posée, false sinon. */
export async function feld(page, marque, wert, { nth = 0, innerhalb = null, genau = false, o = null } = {}) {
  const refus = (grund) => {
    feldLetzterGrund = grund;
    if (o && typeof o.mesure === "function") o.mesure("feld_refus", { marque, grund });
    return false;
  };
  feldLetzterGrund = null;
  const r = await page.evaluate(({ marque, wert, nth, innerhalb, genau }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    // Le texte PROPRE d'une étiquette : ses nœuds texte directs, et ses
    // enfants qui ne portent AUCUN champ (un `<span>` de libellé), jamais le
    // texte d'une liste, d'un champ ou d'un bouton qu'elle enveloppe.
    const CHAMP = "input, select, textarea, button, .jw, [role=listbox]";
    const eigen = (l) => n([...l.childNodes].map((c) => {
      if (c.nodeType === 3) return c.textContent;
      if (c.nodeType === 1 && !c.matches(CHAMP) && !c.querySelector(CHAMP)) return c.textContent;
      return "";
    }).join(" ")).replace(/\s*[*:]+$/, "").trim();
    const m = n(marque);
    let wurzel = document;
    if (innerhalb) {
      try { wurzel = document.querySelector(innerhalb); } catch { wurzel = null; }
      if (!wurzel) return { ok: false, grund: `le conteneur ${innerhalb} est absent de la page` };
    }
    for (const x of document.querySelectorAll('[data-sonde="feld-wahl"]')) x.removeAttribute("data-sonde");
    // Le niveau d'un candidat : 0 = une marque ÉGALE, 1 = une marque qui la
    // CONTIENT, null = rien. Les marques sont celles du champ lui-même, et
    // le texte PROPRE de son étiquette.
    const niveau = (el) => {
      const lab = el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : null;
      const parent = el.closest("label");
      const marken = [el.getAttribute("placeholder"), el.getAttribute("aria-label"), el.getAttribute("name"), el.id,
        lab && eigen(lab), parent && eigen(parent), el.getAttribute("data-lbl"),
        el.classList && el.classList.contains("jw-knopf") ? null : el.getAttribute("title")]
        .filter(Boolean).map(n);
      if (marken.some((t) => t === m)) return 0;
      if (!genau && marken.some((t) => t.includes(m))) return 1;
      return null;
    };
    const sichtbar = (el) => { const q = el.getBoundingClientRect(); return q.width > 0 && q.height > 0; };
    const alle = [...wurzel.querySelectorAll("input, textarea, select, .jw-knopf")].filter(sichtbar)
      .map((el) => ({ el, nv: niveau(el) })).filter((x) => x.nv !== null);
    const gleich = alle.filter((x) => x.nv === 0);
    const champs = (gleich.length ? gleich : alle).map((x) => x.el);
    const el = champs[nth];
    if (!el) {
      return { ok: false, grund: `aucun champ « ${marque} »${genau ? " (égalité exigée)" : ""}${innerhalb ? ` dans ${innerhalb}` : ""} : ${alle.length} candidat(s) par inclusion, ${gleich.length} par égalité, rang demandé ${nth}` };
    }
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const ebene = gleich.length ? "gleich" : "enthalten";
    // CLAUSE 459 : une liste de choix, de la maison OU native, ne se pose pas
    // par un setter ici : elle est MARQUÉE, et `waehlen()` joue le geste de sa
    // forme hors de la page.
    // (La forme se lit par `matches`, sur les DEUX sélecteurs à la fois : aucun
    // setter n'est jamais choisi pour une liste, de l'une ou de l'autre forme.)
    if (el.matches("select, .jw-knopf")) {
      el.setAttribute("data-sonde", "feld-wahl");
      return { ok: true, wahl: true, art: el.matches("select") ? "nativ" : "hauswahl", ebene };
    }
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    if (el.type === "checkbox" || el.type === "radio") { if (!!el.checked !== !!wert) el.click(); return { ok: true, ebene }; }
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, ebene };
  }, { marque, wert, nth, innerhalb, genau });
  if (!r.ok) return refus(r.grund);
  if (!r.wahl) return true;
  // La liste de choix : le texte AFFICHÉ de l'option. L'égalité d'abord, puis
  // l'inclusion (`waehlen` nomme le niveau), comme l'ancien poseur natif, qui
  // acceptait le texte égal, la valeur, ou le texte contenu.
  const w = await waehlen(page, o, '[data-sonde="feld-wahl"]', wert, { genau, marke: `feld_${marque}` });
  if (!w.ok) return refus(`« ${marque} » est une liste de choix (${w.art || r.art}) : ${w.grund}`);
  return true;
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
