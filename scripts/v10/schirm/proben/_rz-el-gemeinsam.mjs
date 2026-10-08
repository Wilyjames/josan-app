// ============================================================
//  VT2609 · CE QUE LES DEUX RECETTES DE L'EINSATZLEITUNG PARTAGENT
//  (voie 1 : rz-el-schicht et rz-el-durchfuehrung, 11.09.2026).
//
//  POURQUOI CE MODULE EXISTE. Les deux recettes font les mêmes trois gestes
//  d'approche avant de poser quoi que ce soit : arriver sous le compte de
//  l'Einsatzleitung (et NON sous Administrator — `anfang` de
//  `_vt2609-gemeinsam.mjs` cliquerait « Profil wechseln » puis
//  « Administrator », c'est-à-dire changerait de rôle en pleine campagne),
//  amener le plan sur la SEMAINE du geste, et relire ce que l'écran rend
//  vraiment. Deux copies de ces gestes dériveraient au premier correctif.
//
//  CE QU'EST UN KASTEN, ET POURQUOI CELA COMMANDE TOUT LE RESTE.
//
//  Un Kasten EST une Schicht, et son ÉQUIPE est la liste de ses lignes :
//  `week.blocks[bi]` porte `pers[]` (les hommes) et `days[7]` (les jours),
//  et une ligne d'équipe est la cellule `pers[pi].perDay[d]` — une par homme
//  et par jour. Plusieurs hommes sur le même chantier, le même jour, aux
//  mêmes heures sont donc PLUSIEURS LIGNES D'UN SEUL Kasten, jamais plusieurs
//  Kästen d'un seul homme. Tout ce qui dérive d'une équipe le lit ainsi : le
//  chat de Schicht regroupe par (bloc, jour), la liste des collègues et les
//  Fahrgemeinschaften aussi.
//
//  L'IDENTITÉ d'un Kasten est le triplet (Baustelle, jour, heures). Les
//  heures vivent sur le JOUR du Kasten (`days[d].uhrzeit`, l.5807), pas sur
//  la personne : deux hommes du même chantier le même jour à des heures
//  différentes — 06:00-18:12 et 06:00-17:52, le sol du monde les fabrique
//  avec son `delta` — ne peuvent pas partager un Kasten sans que l'un des
//  deux perde ses minutes, donc son argent. Deux Kästen, alors, et c'est
//  juste.
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINÉ (src/legacy/App.jsx) :
//   · la mosaïque : `.wm-grid > .wm-col` (7 colonnes, lundi = 0), chaque
//     colonne porte ses `.wm-card` (l.3580-3607) et ses tuiles de création
//     `button.wm-slot` (l.3631) ou `button.wm-add` (l.3635) ; une carte = un
//     (bloc, jour), son titre `.wm-name`, son heure `.wm-meta b`, son équipe
//     `.wm-crow` (une par ligne d'équipe du jour) ;
//   · le Kasten ouvert : `#k2-detail` > `.bcard.k2` d'id `kasten-<wi>-<bi>`
//     (l.5560), son nom `input.k2-name` (l.5564) — qui appartient au KASTEN,
//     pas au jour — puis UNE SECTION `.k2-day` PAR JOUR ALLUMÉ (l.5665),
//     portant chacune son heure `input.k2-in.t` (l.5807), son client
//     `input[list=k2-kunden]` (l.5813), sa table d'équipe
//     `table.k2-team:not(.k2-mat)` (l.6207 ; le MATÉRIEL porte la même classe
//     `k2-team`, l.6398), son bouton `button.btn-addp` (l.6344, dans
//     `.k2-teamwrap`) et son statut `select.k2-in.st-sel` (l.6424) ;
//   · le sélecteur de semaine : `.wp select` (l.1934), la création d'une
//     semaine `.addweek input[type=date]` + son bouton (l.6485).
//
//  LE « × » D'UNE CARTE N'EST PAS UN EFFACEMENT DE SCHICHT quand c'est la
//  DERNIÈRE du Kasten : `delSchicht` (l.4575) passe alors la main à `delB`
//  (l.4709), la cascade qui supprime la BAUSTELLE dans toute l'application
//  (tous les Kästen de toutes les semaines, le matériel, les LN, les
//  fichiers). La carte le dit elle-même par sa classe (`wm-del kaskade`).
//  Aucune recette ne clique ce « × » : pour défaire un essai, on vide les
//  lignes (`button.edp-del`, `delP`) puis le titre et les champs du jour.
//
//  AUCUN `eval` DANS LA PAGE : une application servie avec une politique de
//  contenu stricte le refuserait sans un mot, et la recette rendrait « champ
//  absent » sur un champ parfaitement présent — un rouge d'instrument.
//
//  DOCTRINE : ce module ne rend AUCUN verdict. Il navigue, il écrit dans un
//  champ, il relit. Le verdict appartient à la recette, qui le rend geste par
//  geste (`gesteErgebnis`).
// ============================================================
import { warten, norm } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu, groupes, eintraege } from "./_a9-navi.mjs";

// ------------------------------------------------------------
//  LES DATES. Aucune ne passe par toISOString() : `new Date(2026,8,24)`
//  est minuit LOCAL, et son ISO recule d'un jour sous UTC+2 — le lundi
//  du 24.09 devenait le 20.09. Même piège que n°252 dans l'app.
// ------------------------------------------------------------
export const isoTag = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** La Date locale d'un « 2026-09-24 ». */
export function alsDatum(tag) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tag || "").trim());
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}
/** L'index de colonne du jour : lundi = 0 … dimanche = 6. */
export function tagIndex(tag) {
  const d = alsDatum(tag);
  return d ? (d.getDay() + 6) % 7 : null;
}
/** Le lundi de la semaine du jour, en « 2026-09-21 ». */
export function montagVon(tag) {
  const d = alsDatum(tag);
  if (!d) return null;
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return isoTag(d);
}
/** Les sept quantièmes de la semaine du jour : [21,22,…,27]. */
export function wochenTage(tag) {
  const m = alsDatum(montagVon(tag));
  if (!m) return [];
  return Array.from({ length: 7 }, (_, i) => { const d = new Date(m); d.setDate(d.getDate() + i); return d.getDate(); });
}
/** L'instant de FIN d'une Schicht, en ISO Berlin : « bis » le jour même, ou
 *  le LENDEMAIN quand la Schicht franchit minuit (22:00-06:00) — la règle est
 *  celle d'`istFaellig` (src/modules/durchfuehrung/logic.js l.201). */
export function endeIso(tag, von, bis, plusMinuten = 0) {
  const d = alsDatum(tag);
  const mv = /^(\d{1,2})[:.](\d{2})$/.exec(String(von || "").trim());
  const mb = /^(\d{1,2})[:.](\d{2})$/.exec(String(bis || "").trim());
  if (!d || !mb) return null;
  if (mv && (+mb[1] * 60 + +mb[2]) <= (+mv[1] * 60 + +mv[2])) d.setDate(d.getDate() + 1);
  d.setHours(+mb[1], +mb[2] + plusMinuten, 0, 0);
  return `${isoTag(d)}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:00+02:00`;
}

import { waehlen, wahlFinden, wahlOptionenLesen, wocheLesen, wocheSetzen } from "./_hauswahl.mjs";

// ------------------------------------------------------------
//  LES TOASTS. Un refus de la porte du plan (`zellenRefusText`) ne laisse
//  RIEN dans le champ : il passe par un toast qui vit trois secondes. Sans
//  ce collecteur, une recette lirait « la cellule est vide » et ne saurait
//  jamais dire POURQUOI. Le conteneur est `.toasts` (App.jsx l.1826).
// ------------------------------------------------------------
/** LE GUETTEUR LUI-MEME, pose DANS la page. Idempotent : deux appels ne
 *  fabriquent qu un observateur. Il s arme aussi quand le document n a pas
 *  encore de `body` — c est le cas lorsqu il est pose AVANT les scripts de la
 *  page (voir `toastsHorchen`). */
function rzToastWache() {
  if (window.__rzToastsAn) return true;
  window.__rzToastsAn = true;                 // pose TOUT DE SUITE : un second appel ne doublera pas l observateur
  window.__rzToasts = [];
  const nimm = (el) => {
    if (!el || el.nodeType !== 1 || !el.matches || !el.matches("[data-testid=toast]")) return;
    window.__rzToasts.push({ typ: el.getAttribute("data-typ") || "", text: (el.innerText || "").replace(/\s+/g, " ").trim() });
  };
  const beobachten = () => {
    const wurzel = document.body || document.documentElement;
    if (!wurzel) { document.addEventListener("DOMContentLoaded", beobachten, { once: true }); return; }
    new MutationObserver((muts) => {
      for (const m of muts) for (const n of m.addedNodes) {
        nimm(n);
        if (n.querySelectorAll) for (const e of n.querySelectorAll("[data-testid=toast]")) nimm(e);
      }
    }).observe(wurzel, { childList: true, subtree: true });
  };
  beobachten();
  return true;
}

/** 23.09.2026 — LE GUETTEUR SURVIT DESORMAIS AUX RECHARGEMENTS, ET C EST LE
 *  MOTIF D ECHEC QUI Y GAGNE. `window.__rzToastsAn` vit DANS la page : un
 *  `page.reload()` le rend `undefined`, l observateur meurt avec l ancien
 *  document, et rien ne le rearmait — tout `toastsHolen` posterieur a un
 *  rechargement rendait une liste VIDE, en silence. Une recette lisait alors
 *  « aucun toast » la ou la porte avait REFUSE, et son motif d echec ne
 *  pouvait plus dire POURQUOI : precisement sur les chemins les plus
 *  dangereux, ceux ou une remise en etat n est pas partie. (Constat d un
 *  contre-verificateur du bloc BE, 23.09.)
 *  On pose donc le guetteur AVANT tout script de la page, pour CHAQUE
 *  document a venir, une seule fois par page, et on l arme aussi tout de
 *  suite pour le document courant. */
export async function toastsHorchen(page) {
  if (!page.__rzToastsInstalliert) {
    page.__rzToastsInstalliert = true;
    // Une page trop ancienne (ou un pilote sans cette porte) ne doit pas faire
    // tomber la recette : l armement direct ci-dessous suffit alors, comme avant.
    try { await page.evaluateOnNewDocument(rzToastWache); } catch { /* on garde le seul armement direct */ }
  }
  return page.evaluate(rzToastWache);
}
/** Les toasts vus depuis le dernier appel (et vide la boîte). */
export async function toastsHolen(page) {
  return page.evaluate(() => { const l = window.__rzToasts || []; window.__rzToasts = []; return l; });
}

// ------------------------------------------------------------
//  ÉCRIRE DANS UN CHAMP REACT. `StabilesFeld` est un input CONTRÔLÉ : sa
//  valeur ne change que si React voit l'événement `input`, émis APRÈS le
//  setter natif du prototype. Les champs sont visés par SÉLECTEUR — les
//  placeholders, eux, sont traduits et changent avec la langue du compte.
// ------------------------------------------------------------
// ------------------------------------------------------------
//  08.10.2026 · CLAUSE 459 — CE CHAMP PEUT ÊTRE UNE LISTE DE LA MAISON.
//
//  `feldSetzen` est appelé par 45 sondes de la campagne. Depuis la clause 459
//  une liste de choix de l'app est une JosanWahl : un BOUTON, et non un
//  `<select>`. Deux choses cassaient ici, et la seconde en silence :
//   ① un sélecteur qui nomme la balise (`.wp select`, `select.k2-in.st-sel`)
//     ne trouve plus rien, et la fonction rendait `false` — « champ absent »
//     pour un champ parfaitement présent ;
//   ② un sélecteur qui trouve QUAND MÊME le bouton (par une classe, par une
//     ancre) tombait dans la branche `HTMLInputElement` : le setter posait
//     une propriété `value` sur un `<button>`, que personne ne lit, et la
//     fonction rendait `true`. Un vrai « oui » pour un geste qui n'a rien
//     fait — le pire des deux ([[un-pass-qui-commente-le-desastre]]).
//
//  LA FONCTION GARDE SON CONTRAT À TROIS VALEURS (true / false /
//  "option-absente") : quarante-cinq appelants le lisent. Ce qu'elle ajoute :
//  elle RECONNAÎT une JosanWahl et y joue le vrai geste, et quand la valeur
//  demandée n'est pas un LIBELLÉ de la feuille elle rend "option-absente" au
//  lieu de cliquer un voisin. Sur une JosanWahl la VALEUR d'une option
//  n'existe pas dans le DOM (JosanWahl la garde dans son état React) : une
//  sonde qui connaît une valeur et pas un libellé doit appeler `feldWaehlen`
//  avec le RANG. Le motif de chaque refus est gardé (`feldGrund`), parce
//  qu'un chiffre de retour ne porte pas de phrase.
// ------------------------------------------------------------

/** Le sélecteur équivalent quand la balise `select` a été remplacée par une
 *  JosanWahl. Le composant pose `className` sur l'ENVELOPPE `.jw` et tout le
 *  reste (id, `data-*`, `aria-*`) sur le BOUTON `.jw-knopf` : les classes
 *  suivent donc l'enveloppe, les attributs suivent le bouton. Rend null quand
 *  le sélecteur ne nomme aucune balise `select` (il n'y a alors rien à
 *  traduire). PUR, pour le banc. */
export function alsHauswahl(selektor) {
  const teile = String(selektor || "").split(",").map((x) => x.trim()).filter(Boolean);
  let getroffen = false;
  const aus = teile.map((alt) => alt.split(/\s+/).map((tok) => {
    const m = tok.match(/^select((?:[.#][^.#[]+|\[[^\]]*\])*)$/);
    if (!m) return tok;
    getroffen = true;
    const stuecke = m[1].match(/[.#][^.#[]+|\[[^\]]*\]/g) || [];
    const klassen = stuecke.filter((x) => x.startsWith("."));
    const rest = stuecke.filter((x) => !x.startsWith("."));
    const huelle = ".jw" + klassen.join("");
    const knopf = ".jw-knopf" + rest.join("");
    return klassen.length ? huelle + " > " + knopf : knopf;
  }).join(" ")).join(", ");
  return getroffen ? aus : null;
}

/** Le motif du dernier refus de `feldSetzen`, par sélecteur. Un retour
 *  `false` ne porte pas de phrase ; celui-ci la garde, pour que la sonde la
 *  recopie dans son verdict ([[refus-motif-obligatoire]]). */
const FELD_GRUENDE = new Map();
export const feldGrund = (selektor) => FELD_GRUENDE.get(String(selektor)) || null;

/** Pose `wert` dans l'élément n° `nth` qui répond à `selektor` (dans
 *  `wurzel`, par défaut le document). Rend true, false (absent) ou
 *  "option-absente" pour une liste de choix — `<select>` natif ou JosanWahl —
 *  qui n'offre pas cette valeur. */
export async function feldSetzen(page, selektor, wert, { wurzel = null, nth = 0 } = {}) {
  const sagen = (grund) => { FELD_GRUENDE.set(String(selektor), grund); return grund; };
  const r = await page.evaluate(({ selektor, wert, wurzel, nth }) => {
    const w = wurzel ? document.querySelector(wurzel) : document;
    if (!w) return { code: "kein-wurzel" };
    let alle;
    try { alle = [...w.querySelectorAll(selektor)]; }
    catch (e) { return { code: "selektor-abgelehnt", grund: String((e && e.message) || e).slice(0, 160) }; }
    const el = alle[nth];
    if (!el) return { code: "fehlt", anzahl: alle.length };
    // CLAUSE 459 — une JosanWahl ne se remplit pas par un setter.
    if (el.classList.contains("jw-knopf") || el.classList.contains("jw") || el.querySelector(".jw-knopf")) {
      return { code: "hauswahl" };
    }
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
      : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    if (el.tagName === "SELECT") {
      const opt = [...el.options].find((o) => o.value === String(wert) || (o.text || "").trim() === String(wert));
      if (!opt) return { code: "option-absente", art: "nativ", optionen: [...el.options].map((o) => (o.text || "").trim()).slice(0, 20) };
      setter.call(el, opt.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { code: "ok", art: "nativ" };
    }
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { code: "ok", art: "feld" };
  }, { selektor, wert, wurzel, nth });

  if (r.code === "ok") { FELD_GRUENDE.delete(String(selektor)); return true; }
  if (r.code === "kein-wurzel") { sagen("la racine " + wurzel + " est absente de la page"); return false; }
  if (r.code === "selektor-abgelehnt") { sagen("le sélecteur « " + selektor + " » est refusé par le navigateur : " + r.grund); return false; }
  if (r.code === "option-absente") {
    sagen("le <select> " + selektor + " n'offre ni la valeur ni le libellé « " + wert + " » — options vues : " + JSON.stringify(r.optionen));
    return "option-absente";
  }

  // ---- la liste de la maison : par le sélecteur tel quel, ou par sa
  //      traduction quand le sélecteur nommait la balise `select`.
  const ziel = r.code === "hauswahl" ? selektor : alsHauswahl(selektor);
  if (!ziel) {
    sagen("aucun élément " + selektor + (wurzel ? " dans " + wurzel : "") + " (n° " + nth + ", " + (r.anzahl || 0) + " trouvé(s)), et le sélecteur ne nomme pas de <select> à traduire en JosanWahl");
    return false;
  }
  const f = await wahlFinden(page, { sel: ziel, innerhalb: wurzel, index: nth });
  if (!f.ok) {
    sagen(selektor + " est absent, et sa forme de la maison « " + ziel + " » non plus : " + f.grund);
    return false;
  }
  if (f.art === "nativ") {
    // Le sélecteur traduit a ramené un <select> : le geste natif, sans détour.
    const g2 = await waehlen(page, null, { sel: ziel, innerhalb: wurzel, index: nth }, { wert, text: String(wert) });
    if (!g2.ok) { sagen(ziel + " : " + g2.grund); return g2.grund && /absente du <select>/.test(g2.grund) ? "option-absente" : false; }
    FELD_GRUENDE.delete(String(selektor));
    return true;
  }
  // SUR UNE HAUSWAHL, SEUL LE LIBELLÉ EXACT VAUT. Un « contient » attraperait
  // la semaine voisine quand la sonde croit poser un index.
  const opts = await wahlOptionenLesen(page, { sel: ziel, innerhalb: wurzel, index: nth });
  if (!opts.ok) { sagen("la feuille de " + ziel + " ne s'ouvre pas : " + opts.grund); return false; }
  const nz = (x) => String(x === undefined || x === null ? "" : x).replace(/\s+/g, " ").trim();
  const rang = opts.optionen.findIndex((o) => nz(o.text) === nz(wert));
  if (rang < 0) {
    sagen(ziel + " est une JosanWahl (clause 459) et « " + wert + " » n'est pas un LIBELLÉ de sa feuille. Sur cette forme la VALEUR d'une option n'existe pas dans le DOM : appeler feldWaehlen(page, « " + selektor + " », <rang ou libellé>). Libellés vus : " + JSON.stringify(opts.optionen.map((o) => o.text).slice(0, 20)));
    return "option-absente";
  }
  const g = await waehlen(page, null, { sel: ziel, innerhalb: wurzel, index: nth }, rang);
  if (!g.ok) { sagen(ziel + " : " + g.grund); return false; }
  FELD_GRUENDE.delete(String(selektor));
  return true;
}

/** LE GESTE NOMMÉ, pour le code neuf. `ziel` est un RANG (number), un libellé,
 *  une liste de fragments, ou { wert, text }. Rend le verdict entier de
 *  `waehlen` : `{ ok, art, grund, text, treffer }`. */
export async function feldWaehlen(page, selektor, ziel, { wurzel = null, nth = 0 } = {}) {
  const hw = alsHauswahl(selektor);
  const erst = await waehlen(page, null, { sel: selektor, innerhalb: wurzel, index: nth }, ziel);
  if (erst.ok || !hw) return erst;
  const zweit = await waehlen(page, null, { sel: hw, innerhalb: wurzel, index: nth }, ziel);
  return zweit.ok ? zweit
    : { ...zweit, grund: "ni « " + selektor + " » (" + erst.grund + ") ni sa forme de la maison « " + hw + " » (" + zweit.grund + ")" };
}

/** Fait perdre le focus au champ visé (les `onBlur` de l'app écrivent :
 *  `nameEntgangen`, `zeitSitzt`, et les Ist-Zeiten de la Präsenz-Kontrolle). */
export async function feldVerlassen(page, selektor, { wurzel = null, nth = 0 } = {}) {
  return page.evaluate(({ selektor, wurzel, nth }) => {
    const w = wurzel ? document.querySelector(wurzel) : document;
    const el = w ? [...w.querySelectorAll(selektor)][nth] : null;
    if (!el) return false;
    if (el.blur) el.blur();
    el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
    return true;
  }, { selektor, wurzel, nth });
}

/** Clique le premier élément VISIBLE qui répond à `selektor` (dans `wurzel`),
 *  éventuellement filtré sur son texte. */
export async function klickSelektor(page, selektor, { wurzel = null, nth = 0, text = null, genau = false } = {}) {
  return page.evaluate(({ selektor, wurzel, nth, text, genau }) => {
    const w = wurzel ? document.querySelector(wurzel) : document;
    if (!w) return false;
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    let els = [...w.querySelectorAll(selektor)].filter((e) => e.getClientRects().length > 0 && !e.disabled);
    if (text) els = els.filter((e) => (genau ? n(e.innerText) === n(text) : n(e.innerText).includes(n(text))));
    const el = els[nth];
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.click();
    return true;
  }, { selektor, wurzel, nth, text, genau });
}

// ------------------------------------------------------------
//  LE DÉBUT : LA MAISON, SOUS LE COMPTE DE L'EINSATZLEITUNG.
//
//  Le rôle vient du COMPTE (table profiles, App.jsx l.673), pas d'un choix
//  d'écran : le profil Chrome `profil-vt2609-einsatzleiter` arrive donc
//  normalement DIRECTEMENT sur la barre latérale. La porte « Profil wählen »
//  n'est traversée que si l'app la pose, et alors sur la tuile
//  « Einsatzleitung » (DROLE_LABEL.einsatzleiter, src/lib/roles.js l.19) —
//  JAMAIS sur « Administrator ».
// ------------------------------------------------------------
export const ROLLE_LABEL = "Einsatzleitung";

export async function anfangEinsatzleitung(page, o, { rolle = ROLLE_LABEL } = {}) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  if (!maison.ok) return { ok: false, grund: maison.grund };
  if (/Profil w/i.test(String(maison.wo || ""))) {
    const geklickt = await klickSelektor(page, "button, a, [role=button], .tile", { text: rolle });
    await o.attendre(2500);
    if (!geklickt) return { ok: false, grund: `porte « Profil wählen » sans tuile « ${rolle} »` };
  }
  const da = await page.evaluate(() => !!document.querySelector(".side-nav"));
  if (!da) return { ok: false, grund: "aucune barre latérale après la porte de profil" };
  await toastsHorchen(page);
  return { ok: true, gruppen: await groupes(page), eintraege: (await eintraege(page)).slice(0, 40) };
}

/** Le Wochenplan (groupe PLANUNG). Rend le verdict de `naviZu`. */
export const zumWochenplan = (page, o) => naviZu(page, o, "PLANUNG", "Wochenplan");
/** Le board Durchführung (groupe KOMMUNIKATION, App.jsx l.1966). */
export const zurDurchfuehrung = (page, o) => naviZu(page, o, "KOMMUNIKATION", "Durchführung");

// ------------------------------------------------------------
//  LA SEMAINE AFFICHÉE. On ne lit PAS l'étiquette du sélecteur : elle est
//  localisée (`weekLabel`, src/lib/dates.js l.42, passe par
//  `toLocaleDateString(activeLocale())`) et six langues la formatent
//  différemment. On lit les QUANTIÈMES rendus par les en-têtes de colonnes
//  (`.wm-dh .wm-n`, App.jsx l.3582) : des chiffres, dans toutes les langues.
// ------------------------------------------------------------
export const wochenKopf = (page) => page.evaluate(() => {
  const kopf = document.querySelector(".wm .wm-head");
  const cols = [...document.querySelectorAll(".wm .wm-grid > .wm-col")];
  return {
    da: !!kopf,
    kw: kopf ? ((kopf.querySelector(".wm-kw") || {}).innerText || "").replace(/\s+/g, " ").trim() : "",
    spanne: kopf ? ((kopf.querySelector(".wm-range") || {}).innerText || "").replace(/\s+/g, " ").trim() : "",
    tage: cols.map((c) => Number(((c.querySelector(".wm-n") || {}).innerText || "").trim())),
    // CLAUSE 459 : les semaines ne se lisent plus ici — la feuille d'une
    // JosanWahl n'existe pas feuille fermee. `wochenKopf` ne rend donc que ce
    // que la PAGE montre ; les semaines sont jointes par `wochenKopfVoll`.
    wochen: null,
    gewaehlt: null,
    leer: /Noch keine Woche/i.test(document.body.innerText || ""),
  };
});

/** Amène le plan sur la semaine du jour `tag`. Crée la semaine si elle
 *  n'existe pas encore (`.addweek`, ou l'écran vide « Woche anlegen »). */
/** L'en-tete du plan ET les semaines du selecteur. Deux tours de page : le
 *  relevé pur (dans la page) et l'ouverture de la feuille de la maison. */
export async function wochenKopfVoll(page) {
  const k = await wochenKopf(page);
  const w = await wocheLesen(page);
  return { ...k, wochen: w.da ? w.optionen.map((o) => o.text) : [], gewaehlt: w.da ? w.gewaehlt : null,
    wochenArt: w.art || null, wochenGrund: w.da ? null : w.grund };
}

export async function wocheSichern(page, o, tag) {
  const soll = wochenTage(tag);
  const montag = montagVon(tag);
  const passt = (k) => k.da && k.tage.length === 7 && k.tage.every((n, i) => n === soll[i]);

  let kopf = await wochenKopfVoll(page);
  if (passt(kopf)) return { ok: true, wie: "déjà affichée", kopf };

  // 1) La semaine existe-t-elle dans le sélecteur ? On l'essaie option par
  //    option et on VÉRIFIE sur les quantièmes — un label ne prouve rien.
  const anzahl = (kopf.wochen || []).length;
  for (let i = 0; i < anzahl; i++) {
    if (i === kopf.gewaehlt) continue;
    // CLAUSE 459 — le selecteur de semaine est une JosanWahl : on pose le
    // RANG, qui est ici le MEME nombre que l'ancienne valeur (`value={i}`,
    // App.jsx l.3341). Un `feldSetzen` avec `String(i)` chercherait ce chiffre
    // dans les LIBELLES et attraperait « KW 43 » en croyant poser l'index 3.
    const ok = await wocheSetzen(page, i);
    if (!ok.ok) break;
    await o.attendre(1200);
    kopf = await wochenKopfVoll(page);
    if (passt(kopf)) return { ok: true, wie: `sélecteur, option ${i}`, kopf };
  }

  // 2) Elle n'existe pas : on la crée. Le champ est un input[type=date],
  //    donc « 2026-09-21 » (DatumFeld.jsx l.85). Deux écrans le portent :
  //    la barre du plan (`.addweek`) et l'écran vide « Noch keine Woche ».
  const leer = kopf.leer;
  const wurzel = leer ? null : ".addweek";
  let gesetzt = await feldSetzen(page, `${leer ? "" : ".addweek "}input[type=date]`, montag);
  if (gesetzt !== true) gesetzt = await feldSetzen(page, "input[type=date]", montag);
  if (gesetzt !== true) return { ok: false, wie: "aucun champ de date pour créer la semaine", kopf };
  await o.attendre(400);
  const geklickt = leer
    ? await klickSelektor(page, "button", { text: "Woche anlegen" })
    : await klickSelektor(page, "button", { wurzel, text: "Woche" });
  await o.attendre(2500);
  kopf = await wochenKopf(page);
  if (passt(kopf)) return { ok: true, wie: `semaine créée (lundi ${montag})`, kopf, geklickt };
  return { ok: false, wie: `semaine ${montag} ni trouvée ni créée`, kopf, geklickt };
}

// ------------------------------------------------------------
//  CE QUE LA MOSAÏQUE REND, POUR UN JOUR. Rien n'est déduit : le titre,
//  l'heure, le client, l'A-Nr et l'équipe se lisent chacun dans son propre
//  élément (App.jsx l.3588-3606).
// ------------------------------------------------------------
export const kartenLesen = (page, d) => page.evaluate((d) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const cols = [...document.querySelectorAll(".wm .wm-grid > .wm-col")];
  const col = cols[d];
  if (!col) return { spalten: cols.length, fehlt: true, karten: [] };
  return {
    spalten: cols.length,
    kopf: t(col.querySelector(".wm-dh")),
    karten: [...col.querySelectorAll(".wm-card")].map((c, i) => ({
      i,
      titel: t(c.querySelector(".wm-name")),
      zustand: t(c.querySelector(".wm-state")),
      uhrzeit: t(c.querySelector(".wm-meta b")),
      kunde: t(c.querySelector(".wm-kunde")),
      anr: t(c.querySelector(".wm-anr")),
      team: [...c.querySelectorAll(".wm-crow")].map((r) => ({
        nm: t(r.querySelector(".wm-ci b")), fn: t(r.querySelector(".wm-ci em")),
      })),
    })),
  };
}, d);

/** Ouvre le Kasten de la carte d'index `i` dans la colonne `d` (clic sur le
 *  NOM, jamais sur le « × » de suppression — App.jsx l.3595). */
export const karteOeffnen = (page, d, i) => page.evaluate(({ d, i }) => {
  const col = [...document.querySelectorAll(".wm .wm-grid > .wm-col")][d];
  const c = col ? [...col.querySelectorAll(".wm-card")][i] : null;
  if (!c) return false;
  const ziel = c.querySelector(".wm-name") || c.querySelector(".wm-meta") || c;
  ziel.scrollIntoView({ block: "center", behavior: "instant" });
  ziel.click();
  return true;
}, { d, i });

/** Crée un Kasten sur le jour `d` : la tuile « ＋ Baustelle » de la colonne,
 *  ou son bouton « + Schicht » quand la colonne porte déjà trois cartes. */
export const kastenAnlegen = (page, d) => page.evaluate((d) => {
  const col = [...document.querySelectorAll(".wm .wm-grid > .wm-col")][d];
  if (!col) return { ok: false, grund: "colonne du jour absente" };
  const slot = [...col.querySelectorAll("button.wm-slot")].find((b) => !b.disabled && b.getClientRects().length > 0);
  const add = [...col.querySelectorAll("button.wm-add")].find((b) => !b.disabled && b.getClientRects().length > 0);
  const b = slot || add;
  if (!b) return { ok: false, grund: "ni tuile « ＋ Baustelle » ni bouton « + Schicht » dans la colonne", karten: col.querySelectorAll(".wm-card").length };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, wie: slot ? "tuile ＋ Baustelle" : "bouton + Schicht" };
}, d);

// ------------------------------------------------------------
//  LE JOUR DANS LE KASTEN. Un Kasten n'est pas un jour : App.jsx l.5665
//  (`b.days.map`) rend UNE section `.k2-day` par jour ALLUMÉ du Kasten, et
//  saute les autres. Chaque section porte SON heure (`input.k2-in.t`), SA
//  table d'équipe, SON bouton « + Mitarbeiter » et SON statut
//  (`select.k2-in.st-sel`, dans `.k2-foot` de la section, l.6424). Lire « le
//  premier » de chaque suffit tant qu'un Kasten ne porte qu'un jour ; dès
//  qu'il en porte deux, c'est le mauvais jour qu'on écrit.
//
//  L'ordre des sections est celui des jours allumés, et les puces
//  `.k2-days .daychip` (l.5661) portent exactement la même information,
//  dans le même ordre, par une CLASSE (`on`) : rien à traduire, rien à
//  deviner. On compte donc les puces allumées avant le jour cherché.
// ------------------------------------------------------------
export const tagAbschnitt = (page, d) => page.evaluate((d) => {
  const w = document.querySelector("#k2-detail");
  if (!w) return { ok: false, grund: "aucun Kasten ouvert (#k2-detail absent)" };
  const chips = [...w.querySelectorAll(".k2-days .daychip")];
  if (chips.length !== 7) return { ok: false, grund: `le Kasten rend ${chips.length} puce(s) de jour au lieu de sept` };
  if (!chips[d].classList.contains("on")) return { ok: false, grund: "le jour du geste n'est pas allumé dans ce Kasten" };
  let n = 0;
  for (let i = 0; i < d; i++) if (chips[i].classList.contains("on")) n++;
  const abschnitte = [...w.querySelectorAll(".k2-day")];
  if (!abschnitte[n]) return { ok: false, grund: `le Kasten rend ${abschnitte.length} section(s) de jour, pas ${n + 1}` };
  return { ok: true, index: n, abschnitte: abschnitte.length, tageAn: chips.map((c, i) => (c.classList.contains("on") ? i : -1)).filter((x) => x >= 0) };
}, d);

/** Ce que le Kasten OUVERT rend. `abschnitt` est l'index de la section de jour
 *  (celui que rend `tagAbschnitt`) : le titre reste celui du KASTEN, tout le
 *  reste — heure, client, A-Nr, statut, lignes d'équipe — se lit dans CE jour.
 *  Sans `abschnitt`, la lecture est celle d'avant : le premier de chaque champ.
 *
 *  `table.k2-team:not(.k2-mat)` : la table du MATÉRIEL porte la même classe
 *  `k2-team` (App.jsx l.6398, `table.k2-team.k2-mat`). Sans l'exclure, une
 *  Schicht qui porte du matériel rendait des « lignes d'équipe » qui sont des
 *  positions de matériel — et la dernière ligne, celle qu'on écrit, n'était
 *  plus celle d'un homme. */
export const kastenLesen = (page, abschnitt = null) => page.evaluate((abschnitt) => {
  const k = document.querySelector("#k2-detail .bcard.k2") || document.querySelector("#k2-detail");
  if (!k) return { offen: false };
  const tage = [...k.querySelectorAll(".k2-day")];
  const w = abschnitt == null ? k : tage[abschnitt];
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const titel = (() => { const e = k.querySelector("input.k2-name"); return e ? e.value : null; })();
  const tageAn = [...k.querySelectorAll(".k2-days .daychip.on")].map((b) => t(b));
  if (!w) return { offen: true, id: k.id || "", titel, tageAn, zeilen: [], fehlt: `la section de jour n° ${abschnitt} manque (le Kasten en rend ${tage.length})` };
  const v = (sel) => { const e = w.querySelector(sel); return e ? e.value : null; };
  // 01.10.2026 (clause 310) : le Kunde est une NamensWahl depuis le 30.09
  // (App.jsx l.8341, `data-anker="k2-kunde-feld"`) ; la datalist k2-kunden
  // n existe plus, et cette lecture rendait `null` sur un jour qui en porte un.
  const kunde = w.querySelector('input[data-anker="k2-kunde-feld"]')
    || [...w.querySelectorAll("input.k2-in")].find((e) => e.getAttribute("list") === "k2-kunden");
  const anr = [...w.querySelectorAll("input.k2-in.s")].filter((e) => !e.closest(".k2-rech"))[0];
  return {
    offen: true,
    id: k.id || "",
    abschnitt,
    titel,
    uhrzeit: v("input.k2-in.t"),
    kunde: kunde ? kunde.value : null,
    anr: anr ? anr.value : null,
    status: v("select.k2-in.st-sel"),
    tageAn,
    zeilen: [...w.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")].map((tr) => {
      const sel = tr.querySelector("select.k2-in.cell");
      const inp = [...tr.querySelectorAll("input.k2-in.cell")];
      return {
        funktion: sel ? sel.value : "",
        gemeldet: inp[0] ? inp[0].value : "",
        abgerechnet: inp[1] ? inp[1].value : "",
        marken: [...tr.querySelectorAll(".wchip")].map((c) => t(c)).slice(0, 6),
      };
    }),
  };
}, abschnitt);

/** Referme le détail du Kasten (« ✕ Zuklappen », App.jsx l.5630). */
export const kastenSchliessen = (page) => klickSelektor(page, "#k2-detail button.k2-close");

/** L'A-Nr. du jour : le champ `input.k2-in.s` qui vit HORS de `.k2-rech`
 *  (les trois autres — Projekt-Nr., Share-ID, SAP-Nr. — y vivent, l.5835). */
export const anrSetzen = (page, wert) => page.evaluate((wert) => {
  const k = document.querySelector("#k2-detail");
  if (!k) return false;
  const el = [...k.querySelectorAll("input.k2-in.s")].filter((e) => !e.closest(".k2-rech"))[0];
  if (!el) return false;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  el.focus();
  setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, wert);

export { warten, norm };
