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
//  AUDIT DU 08.10.2026 (lot 2). CE RELEVÉ DATE DU 11.09, L'ÉCRAN A BOUGÉ.
//  Relu dans src/legacy/App.jsx le 08.10 : la grille est en LIGNES (clause
//  374, `.wm-linie` > `.wm-woche` > `.wm-fach[data-tag]` > `.wm-zelle` >
//  `.wm-card`, id de case `wp-k-<bi>-<d>`), le sélecteur de semaine, le
//  statut du jour et toutes les listes sont des JosanWahl (clause 459, plus
//  de `<select>` sauf la fonction de la ligne), le Kunde et les deux noms
//  d'une ligne sont des NamensWahl qui n'écrivent qu'à la SORTIE du champ,
//  l'heure et l'A-Nr sont des GeduldigesFeld qui n'écrivent qu'au blur ou à
//  Entrée, une carte ouvre son Kasten sur ce seul jour (`.k2-nurtag`), et les
//  suppressions du plan demandent un mot tapé (« LÖSCHEN »). Les lecteurs
//  ci-dessous suivent cet écran ; chaque endroit dit ce qu'il a corrigé.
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
import { wahlOptionen, wahlSetzen } from "./_josan-wahl.mjs";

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
/** Le décalage de Berlin pour une heure LOCALE donnée : « +02:00 » entre le
 *  dernier dimanche de mars et le dernier dimanche d'octobre (01:00 UTC),
 *  « +01:00 » le reste de l'année.
 *
 *  AUDIT DU 08.10.2026 (lot 2). `endeIso` écrivait « +02:00 » en dur. Le
 *  LAUF 3 se joue du 26.11 au 09.12, en heure d'HIVER : une fin de Schicht
 *  à 18:00 devenait 17:00 à Berlin, et l'horloge de la page se posait une
 *  heure AVANT la fin. `istFaellig` voyait alors une Schicht pas encore
 *  terminée, et la liste « BEENDETE SCHICHTEN » restait vide : un rouge
 *  d'instrument. Le calcul se fait en UTC pur, sans dépendre du fuseau de
 *  la machine qui joue la recette. */
export function berlinVersatz(y, m, d, h = 12, mi = 0) {
  const letzterSonntag = (jahr, monat0) => {
    const ende = new Date(Date.UTC(jahr, monat0 + 1, 0));
    return ende.getUTCDate() - ende.getUTCDay();
  };
  const t = Date.UTC(y, m - 1, d, h - 1, mi);   // l'heure locale lue comme si c'était l'hiver
  const start = Date.UTC(y, 2, letzterSonntag(y, 2), 1, 0);
  const ende = Date.UTC(y, 9, letzterSonntag(y, 9), 1, 0);
  return t >= start && t < ende ? "+02:00" : "+01:00";
}

/** L'instant de FIN d'une Schicht, en ISO Berlin : « bis » le jour même, ou
 *  le LENDEMAIN quand la Schicht franchit minuit (22:00-06:00) — la règle est
 *  celle d'`istFaellig` (src/modules/durchfuehrung/logic.js l.201). Le
 *  décalage est celui de la DATE (voir `berlinVersatz`), jamais « +02:00 »
 *  d'office. */
export function endeIso(tag, von, bis, plusMinuten = 0) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tag || "").trim());
  const mv = /^(\d{1,2})[:.](\d{2})$/.exec(String(von || "").trim());
  const mb = /^(\d{1,2})[:.](\d{2})$/.exec(String(bis || "").trim());
  if (!m || !mb) return null;
  let tagPlus = 0;
  if (mv && (+mb[1] * 60 + +mb[2]) <= (+mv[1] * 60 + +mv[2])) tagPlus = 1;
  // Une heure « naïve » (sans fuseau), normalisée par Date.UTC : minuit et le
  // changement de mois se règlent seuls.
  const n = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + tagPlus, +mb[1], +mb[2] + plusMinuten, 0));
  const z = (x) => String(x).padStart(2, "0");
  const y = n.getUTCFullYear(), mo = n.getUTCMonth() + 1, dd = n.getUTCDate(), hh = n.getUTCHours(), mi = n.getUTCMinutes();
  return `${y}-${z(mo)}-${z(dd)}T${z(hh)}:${z(mi)}:00${berlinVersatz(y, mo, dd, hh, mi)}`;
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
//
//  AUDIT DU 08.10.2026 (lot 2). DEUX LECTURES MORTES DEPUIS LES CLAUSES 374
//  ET 459. ① La grille n'est plus faite de sept colonnes `.wm-col` : elle est
//  faite de LIGNES (une par Baustelle, `.wm-linie`), et les sept en-têtes de
//  jour vivent dans `.wm-kopfzeile > .wm-dh[data-tag]` (App.jsx, Wochen-
//  boardGrid). `tage` rendait donc une liste vide, et aucune semaine ne
//  « passait ». ② Le sélecteur de semaine est une JosanWahl (WeekPicker,
//  `aria-label="Woche wählen"`) : `.wp select` n'existe plus, ses options ne
//  vivent dans le DOM que feuille ouverte. `wochen` est donc lu à la demande
//  (`wochenOptionen`), plus à chaque relevé.
export const wochenKopf = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const kopf = document.querySelector(".wm .wm-head");
  let koepfe = [...document.querySelectorAll(".wm .wm-kopfzeile .wm-dh")];
  if (!koepfe.length) koepfe = [...document.querySelectorAll(".wm .wm-grid > .wm-col")];
  const nativ = document.querySelector(".wp select");
  const wahl = document.querySelector(".wp .jw-knopf");
  return {
    da: !!kopf,
    kw: kopf ? t(kopf.querySelector(".wm-kw")) : "",
    spanne: kopf ? t(kopf.querySelector(".wm-range")) : "",
    tage: koepfe.map((c) => Number(t(c.querySelector(".wm-n")))),
    wochen: nativ ? [...nativ.options].map((op) => t(op)) : [],
    gewaehlt: nativ ? nativ.selectedIndex : null,
    gewaehltText: nativ ? t(nativ.selectedOptions[0]) : (wahl ? t(wahl.querySelector(".jw-wert")) : ""),
    wahlArt: nativ ? "select" : (wahl ? "josanwahl" : null),
    leer: /Noch keine Woche/i.test(document.body.innerText || ""),
  };
});

/** Ferme la feuille d'une JosanWahl si elle est restée ouverte : la touche
 *  Échap ne l'atteint pas quand le focus n'est pas sur elle, un second clic
 *  sur son bouton la referme (`basculer`). */
export const wahlZu = (page, sel) => page.evaluate((s) => {
  const k = document.querySelector(s);
  if (k && k.getAttribute("aria-expanded") === "true") k.click();
  return true;
}, sel);

/** Les semaines offertes par le sélecteur (texte de chaque ligne). */
export async function wochenOptionen(page) {
  const kopf = await wochenKopf(page);
  if (kopf.wahlArt === "select") return kopf.wochen;
  if (kopf.wahlArt !== "josanwahl") return [];
  const opts = await wahlOptionen(page, ".wp .jw-knopf");
  await wahlZu(page, ".wp .jw-knopf");
  return (opts || []).map((x) => x.text);
}

/** Le numéro ISO de la semaine d'un lundi « 2026-11-23 », sur deux chiffres. */
function kwVon(montag) {
  const d = alsDatum(montag);
  if (!d) return "";
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const j1 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return String(Math.ceil(((t - j1) / 86400000 + 1) / 7)).padStart(2, "0");
}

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

// ============================================================
//  LAUF 3 · jour 1 (09.10.2026) — POURQUOI IL N'Y A PAS DE CHAMP DE DATE.
//
//  Le 26.11, onze gestes sur seize ont rendu le MÊME refus : « la colonne du
//  2026-11-26 n'est plus affichée : aucun champ de date pour créer la
//  semaine ». Ce motif ne dit pas sa cause, et elles sont au moins quatre,
//  qui ne se corrigent pas du tout de la même façon :
//    · on n'est plus sur l'écran du plan (`.wp` absent) — la navigation a
//      emporté la recette, c'est un défaut d'INSTRUMENT ;
//    · le plan est en lecture seule (`.addweek` n'est rendu que
//      `{!nurLesen}`, App.jsx l.10791) — mois clos ou droit manquant, c'est
//      un défaut de MONDE ;
//    · une feuille de JosanWahl est restée OUVERTE : elle se pose en fixe
//      au-dessus de la page ([[une-feuille-absolue-dans-une-section-a-
//      overflow-cache-se-coupe]]) et couvre la barre du plan — INSTRUMENT ;
//    · le champ est là mais un dialogue le couvre.
//  Un refus qui ne distingue pas ces quatre-là envoie chercher la faute au
//  hasard ([[refus-motif-obligatoire]], [[cause-de-l-inconnu-se-distingue]]).
//
//  Ce relevé ne touche à rien : il REGARDE, et nomme ce qu'il voit.
// ============================================================
export const wocheWarumKeinFeld = (page) => page.evaluate(() => {
  const vu = (s) => document.querySelector(s);
  const sichtbar = (e) => {
    if (!e) return false;
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const st = getComputedStyle(e);
    return st.visibility !== "hidden" && st.display !== "none" && Number(st.opacity) > 0.01;
  };
  const feld = vu(".addweek input[type=date]") || vu("input[type=date]");
  // Ce qui occupe le point du champ : si ce n'est pas lui ni un de ses
  // parents, quelque chose le couvre — on NOMME le couvreur.
  let couvreur = null;
  if (feld) {
    const r = feld.getBoundingClientRect();
    const dessus = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (dessus && dessus !== feld && !feld.contains(dessus) && !dessus.contains(feld)) {
      couvreur = (dessus.tagName.toLowerCase() + (dessus.className ? "." + String(dessus.className).split(/\s+/).slice(0, 3).join(".") : ""));
    }
  }
  const feuilleOuverte = [...document.querySelectorAll('.jw-knopf[aria-expanded="true"]')]
    .map((k) => (k.closest("[class]") || k).className).slice(0, 4);
  // LA SESSION PERDUE SE RECONNAÎT, et ne se raconte pas comme un écran
  // manquant : l'app a rendu l'écran de CONNEXION. Deux marques qui ne vivent
  // que là : un champ de mot de passe, et le bouton « Anmelden ».
  const passwort = !!vu('input[type="password"]');
  const anmelden = [...document.querySelectorAll("button, a")]
    .some((b) => /^\s*(anmelden|se connecter|log in|sign in)\s*$/i.test(b.textContent || ""));
  return {
    angemeldet: !(passwort && anmelden),
    plan: !!vu(".wp"),                       // l'écran du plan est-il là ?
    kopfzeile: !!vu(".wm .wm-kopfzeile"),
    addweek: !!vu(".addweek"),               // absent ⇒ nurLesen (lecture seule)
    feld: !!feld,
    feldSichtbar: sichtbar(feld),
    couvreur,
    feuilleOuverte,
    dialog: [...document.querySelectorAll('[role="dialog"], .modal, .sheet')].filter(sichtbar).length,
    nurLesenIndice: !vu(".addweek") && !!vu(".wp"),
  };
});

/** Pure : la phrase du refus, à partir du relevé ci-dessus. */
export function motifKeinDatumFeld(d) {
  if (!d) return "aucun champ de date pour créer la semaine (relevé indisponible)";
  // La session d'abord : sans elle, tout le reste du relevé est vide pour une
  // raison qui n'a rien à voir avec l'écran du plan, et un verdict rendu ici
  // parlerait au nom de l'app ([[un-verdict-ne-parle-pas-au-nom-de-l-app]]).
  if (d.angemeldet === false) {
    return "SESSION PERDUE : l'app affiche l'écran de connexion (champ de mot de passe et bouton « Anmelden »)."
      + " Ce geste ne dit rien de la fonction : il est à rejouer sur une session vivante,"
      + " et la cause se cherche hors de l'app (second navigateur sur le même profil, ou mémoire épuisée)";
  }
  if (!d.plan) return "aucun champ de date : on n'est plus sur l'écran du plan (`.wp` absent) — la navigation a emporté la recette";
  if (d.feuilleOuverte && d.feuilleOuverte.length) {
    return `aucun champ de date : une feuille de JosanWahl est restée ouverte (${d.feuilleOuverte.join(", ")}) et couvre la barre du plan`;
  }
  if (!d.addweek) return "aucun champ de date : la barre `.addweek` n'est pas rendue — le plan est en LECTURE SEULE (nurLesen : mois clos, ou droit manquant), ce n'est pas la recette qui manque";
  if (d.feld && d.couvreur) return `le champ de date existe mais « ${d.couvreur} » le couvre`;
  if (d.feld && !d.feldSichtbar) return "le champ de date existe mais n'est pas visible (largeur ou hauteur nulle)";
  if (!d.feld) return "la barre `.addweek` est là mais ne porte aucun input[type=date]";
  return "le champ de date est là et visible, et pourtant il ne se remplit pas";
}

export async function wocheSichern(page, o, tag) {
  const soll = wochenTage(tag);
  const montag = montagVon(tag);
  const passt = (k) => k.da && k.tage.length === 7 && k.tage.every((n, i) => n === soll[i]);

  let kopf = await wochenKopfVoll(page);
  if (passt(kopf)) return { ok: true, wie: "déjà affichée", kopf };

  // 1) La semaine existe-t-elle dans le sélecteur ? On l'essaie option par
  //    option et on VÉRIFIE sur les quantièmes — un label ne prouve rien. Les
  //    lignes qui portent le numéro de la semaine et le jour du lundi
  //    (« KW 48 · 23.11-29.11.26 ») passent d'abord : c'est l'ordre, pas le
  //    verdict, que le libellé décide.
  const wochen = await wochenOptionen(page);
  const kw = kwVon(montag);
  const lundi = montag ? `${montag.slice(8, 10)}.${montag.slice(5, 7)}` : "";
  const reihe = wochen.map((text, i) => ({ text, i }))
    .sort((a, b) => Number(!(a.text.includes(kw) && a.text.includes(lundi))) - Number(!(b.text.includes(kw) && b.text.includes(lundi))));
  for (const { text, i } of reihe) {
    if (kopf.wahlArt === "select" ? i === kopf.gewaehlt : text === kopf.gewaehltText) continue;
    let ok = false;
    if (kopf.wahlArt === "select") ok = (await feldSetzen(page, ".wp select", String(i))) === true;
    else ok = !!((await wahlSetzen(page, ".wp .jw-knopf", i)) || {}).ok;
    if (!ok) { await wahlZu(page, ".wp .jw-knopf"); break; }
    await o.attendre(1200);
    kopf = await wochenKopf(page);
    if (passt(kopf)) return { ok: true, wie: `sélecteur, option ${i} (${text})`, kopf };
  }

  // 2) Elle n'existe pas : on la crée. Le champ est un input[type=date],
  //    donc « 2026-09-21 » (DatumFeld.jsx l.85). Deux écrans le portent :
  //    la barre du plan (`.addweek`) et l'écran vide « Noch keine Woche ».
  //
  //    09.10.2026 (LAUF 3, jour 1) — LA FEUILLE SE REFERME D'ABORD. La boucle
  //    ci-dessus ouvre la feuille du sélecteur à chaque essai et ne la referme
  //    que sur un échec de `wahlSetzen` (le `break`). Quand elle a épuisé
  //    toutes les options sans trouver la semaine, on arrivait ici feuille
  //    OUVERTE : posée en fixe au-dessus de la page, elle couvre la barre du
  //    plan, et le champ de date devenait introuvable alors qu'il était là.
  await wahlZu(page, ".wp .jw-knopf");
  await o.attendre(200);
  kopf = await wochenKopf(page);
  if (passt(kopf)) return { ok: true, wie: "feuille du sélecteur refermée", kopf };

  const leer = kopf.leer;
  const wurzel = leer ? null : ".addweek";
  let gesetzt = await feldSetzen(page, `${leer ? "" : ".addweek "}input[type=date]`, montag);
  if (gesetzt !== true) gesetzt = await feldSetzen(page, "input[type=date]", montag);
  if (gesetzt !== true) {
    // Le refus DIT sa cause : écran, lecture seule, feuille ouverte, couvreur.
    const d = await wocheWarumKeinFeld(page);
    return { ok: false, wie: motifKeinDatumFeld(d), kopf, diagnose: d };
  }
  await o.attendre(400);
  const geklickt = leer
    ? await klickSelektor(page, "button", { text: "Woche anlegen" })
    : await klickSelektor(page, "button", { wurzel, text: "Woche" });
  await o.attendre(2500);
  kopf = await wochenKopf(page);
  if (passt(kopf)) return { ok: true, wie: `semaine créée (lundi ${montag})`, kopf, geklickt };
  // 09.10.2026 — le refus porte les QUANTIÈMES LUS contre les attendus : sans
  // eux, « ni trouvée ni créée » ne distingue pas un en-tête vide (lecture
  // morte) d'un en-tête qui montre une AUTRE semaine (mauvaise sélection).
  return {
    ok: false,
    wie: `semaine ${montag} ni trouvée ni créée — en-tête ${kopf.da ? "présent" : "ABSENT"},`
      + ` quantièmes lus [${(kopf.tage || []).join(", ")}] au lieu de [${soll.join(", ")}]`
      + `, semaine affichée « ${kopf.gewaehltText || ""} »`,
    kopf,
    geklickt,
  };
}

// ------------------------------------------------------------
//  CE QUE LA GRILLE REND, POUR UN JOUR. Rien n'est déduit : le titre,
//  l'heure, le client, l'A-Nr et l'équipe se lisent chacun dans son propre
//  élément.
//
//  AUDIT DU 08.10.2026 (lot 2). LA GRILLE EST FAITE DE LIGNES DEPUIS LA
//  CLAUSE 374 (App.jsx, WochenboardGrid, `karteVon`). Une ligne `.wm-linie`
//  par Baustelle, son nom dans le bandeau (`.wm-zl-name`), et sept cases
//  `.wm-fach[data-tag=d]` dont chaque `.wm-zelle` porte au plus UNE carte
//  `.wm-card` (une par Kasten de la ligne, Früh, Spät, Nacht). La carte ne
//  porte plus le nom du chantier : il se lit sur la ligne. L'heure est
//  `.wm-zeit` (« ohne Uhrzeit » quand elle manque), l'équipe `.wm-crow`
//  (`em.wm-fn` la fonction abrégée, son `title` la fonction entière, `b` le
//  nom, classe `offen` quand la case est vide), le client et l'A-Nr ne se
//  répètent sur la carte que s'ils diffèrent de la ligne. La case porte
//  l'identité du Kasten dans son `id` : `wp-k-<bi>-<d>` (smart/beifahrerPlan
//  .js#kastenAnker). L'ancienne lecture, `.wm-grid > .wm-col`, rendait une
//  colonne absente sur chaque jour. Le texte se lit par `textContent` : la
//  densité « Übersicht » cache l'équipe, et `innerText` d'un élément caché
//  ne dit rien de sûr.
//
//  La forme rendue ne change pas : { spalten, kopf, karten: [{ i, titel,
//  zustand, uhrzeit, kunde, anr, team: [{ nm, fn }] }] }, plus `bi`.
// ------------------------------------------------------------
export const kartenLesen = (page, d) => page.evaluate((d) => {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const koepfe = [...document.querySelectorAll(".wm .wm-kopfzeile .wm-dh")];
  const kopf = document.querySelector(`.wm .wm-kopfzeile .wm-dh[data-tag="${d}"]`) || koepfe[d] || null;
  if (!kopf) return { spalten: koepfe.length, fehlt: true, karten: [] };
  const out = [];
  for (const L of document.querySelectorAll(".wm .wm-linie:not(.wm-linie-neu)")) {
    const fach = L.querySelector(`.wm-woche > .wm-fach[data-tag="${d}"]`);
    if (!fach) continue;
    for (const zelle of fach.querySelectorAll(".wm-zelle")) {
      const c = zelle.querySelector(".wm-card");
      if (c) out.push({ L, zelle, c });
    }
  }
  const ohneName = (s) => (/^\(.*\)$/.test(s) ? "" : s);
  return {
    spalten: koepfe.length,
    kopf: t(kopf),
    karten: out.map(({ L, zelle, c }, i) => {
      const m = /^wp-k-(\d+)-(\d+)$/.exec(zelle.id || "");
      const zeit = t(c.querySelector(".wm-zeit"));
      const zust = c.querySelector(".wm-state");
      const meta = t(c.querySelector(".wm-meta")) || t(L.querySelector(".wm-zl-meta"));
      const teile = meta ? meta.split(" · ") : [];
      const letzte = teile.length > 1 ? teile[teile.length - 1] : "";
      const istAnr = /\d{4,}/.test(letzte);
      return {
        i,
        bi: m ? Number(m[1]) : null,
        titel: ohneName(t(L.querySelector(".wm-zl-name"))),
        zustand: zust ? (zust.getAttribute("title") || zust.getAttribute("aria-label") || "") : "",
        uhrzeit: /\d{1,2}[:.]\d{2}/.test(zeit) ? zeit : "",
        kunde: istAnr ? teile.slice(0, -1).join(" · ") : meta,
        anr: istAnr ? letzte : "",
        meta,
        team: [...c.querySelectorAll(".wm-crow")].map((r) => ({
          nm: r.classList.contains("offen") ? "" : t(r.querySelector("b")),
          fn: (r.querySelector("em.wm-fn") && r.querySelector("em.wm-fn").getAttribute("title")) || t(r.querySelector("em.wm-fn")),
        })),
      };
    }),
  };
}, d);

/** Ouvre le Kasten de la carte d'index `i` dans la colonne `d`. La carte
 *  entière est le bouton (`role="button"`, `onClick` → `onOpen(bi,d)`) ; on
 *  clique la CARTE, jamais ses petits boutons « ⧉ » et « × » qui vivent
 *  dedans. Le Kasten s'ouvre alors sur CE jour seul (« Nur dieser Tag »). */
export const karteOeffnen = (page, d, i) => page.evaluate(({ d, i }) => {
  const out = [];
  for (const L of document.querySelectorAll(".wm .wm-linie:not(.wm-linie-neu)")) {
    const fach = L.querySelector(`.wm-woche > .wm-fach[data-tag="${d}"]`);
    if (!fach) continue;
    for (const zelle of fach.querySelectorAll(".wm-zelle")) {
      const c = zelle.querySelector(".wm-card");
      if (c) out.push(c);
    }
  }
  const c = out[i];
  if (!c) return false;
  c.scrollIntoView({ block: "center", behavior: "instant" });
  c.click();
  return true;
}, { d, i });

/** Crée un Kasten sur le jour `d` : la tuile « ＋ Baustelle » de la ligne
 *  « Neue Baustelle » (la dernière de la grille, `.wm-linie-neu`), case du
 *  jour. L'ancienne grille en colonnes portait aussi un « + Schicht »
 *  (`.wm-add`) : il n'existe plus. */
export const kastenAnlegen = (page, d) => page.evaluate((d) => {
  const neu = document.querySelector(".wm .wm-linie-neu");
  if (neu) {
    const zelle = [...neu.querySelectorAll(".wm-woche > .wm-zelle")][d];
    const b = zelle ? zelle.querySelector("button.wm-slot") : null;
    if (!b || b.disabled || !b.getClientRects().length) {
      return { ok: false, grund: "la tuile « ＋ Baustelle » du jour est absente ou désactivée (droit d'écriture du plan ?)" };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, wie: "tuile ＋ Baustelle (ligne Neue Baustelle)" };
  }
  const col = [...document.querySelectorAll(".wm .wm-grid > .wm-col")][d];
  if (!col) return { ok: false, grund: "ni ligne « Neue Baustelle » ni colonne du jour (un filtre est-il posé ?)" };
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
//
//  AUDIT DU 08.10.2026 (lot 2). « NUR DIESER TAG ». Depuis la clause 404,
//  un clic sur une CARTE ouvre le Kasten sur ce seul jour (`openKasten(bi,d)`
//  pose `kastenTag`) : une seule section `.k2-day` est rendue, et le bandeau
//  `.k2-nurtag` le dit. Compter les puces allumées donnait alors l'index n
//  d'une section qui n'existe pas dès que le jour n'était pas le premier du
//  Kasten. Dans ce mode, la section unique EST celle du jour de la carte.
export const tagAbschnitt = (page, d) => page.evaluate((d) => {
  const w = document.querySelector("#k2-detail");
  if (!w) return { ok: false, grund: "aucun Kasten ouvert (#k2-detail absent)" };
  const chips = [...w.querySelectorAll(".k2-days .daychip")];
  if (chips.length !== 7) return { ok: false, grund: `le Kasten rend ${chips.length} puce(s) de jour au lieu de sept` };
  if (!chips[d].classList.contains("on")) return { ok: false, grund: "le jour du geste n'est pas allumé dans ce Kasten" };
  const tageAn = chips.map((c, i) => (c.classList.contains("on") ? i : -1)).filter((x) => x >= 0);
  const abschnitte = [...w.querySelectorAll(".k2-day")];
  const nurTag = !!w.querySelector(".k2-nurtag");
  if (nurTag && abschnitte.length === 1) return { ok: true, index: 0, abschnitte: 1, tageAn, nurTag: true };
  let n = 0;
  for (let i = 0; i < d; i++) if (chips[i].classList.contains("on")) n++;
  if (!abschnitte[n]) return { ok: false, grund: `le Kasten rend ${abschnitte.length} section(s) de jour, pas ${n + 1}` };
  return { ok: true, index: n, abschnitte: abschnitte.length, tageAn, nurTag };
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
  // AUDIT DU 08.10.2026 (lot 2) : le statut du jour est une JosanWahl depuis
  // la clause 459 (`<JosanWahl className="k2-in st-sel">`, dans `.k2-foot`).
  // `select.k2-in.st-sel` n'existe plus : la lecture rendait `null` et la
  // recette de la Schicht ne posait jamais « Erfolgreich ». La valeur se lit
  // dans le bouton (`.jw-wert`) ; l'option vide « Status » entre deux traits
  // (classe `jw-leer`, ou le texte encadré de deux tirets cadratins) vaut vide.
  const status = (() => {
    const nativ = w.querySelector("select.k2-in.st-sel");
    if (nativ) return nativ.value;
    const jw = w.querySelector(".jw.k2-in.st-sel");
    if (!jw) return null;
    const wert = jw.querySelector(".jw-wert");
    if (!wert || wert.classList.contains("jw-leer")) return "";
    const txt = (wert.textContent || "").replace(/\s+/g, " ").trim();
    const strich = String.fromCharCode(0x2014);
    return txt.startsWith(strich) && txt.endsWith(strich) ? "" : txt;
  })();
  // Les deux cellules de nom se visent par leur ANCRE (NamensWahl, W3/W5) ;
  // l'ordre des `input.k2-in.cell` reste le repli.
  const nameIn = (tr, anker, idx) => tr.querySelector(`input[data-anker="${anker}"]`)
    || [...tr.querySelectorAll("input.k2-in.cell")][idx] || null;
  return {
    offen: true,
    id: k.id || "",
    abschnitt,
    titel,
    uhrzeit: v("input.k2-in.t"),
    kunde: kunde ? kunde.value : null,
    anr: anr ? anr.value : null,
    status,
    tageAn,
    zeilen: [...w.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")].map((tr) => {
      const sel = tr.querySelector("select.k2-in.cell");
      const gm = nameIn(tr, "k2-gemeldet-feld", 0);
      const ab = nameIn(tr, "k2-abgerechnet-feld", 1);
      const refus = tr.querySelector('[data-anker="k2-gemeldet-refus"], [data-anker="k2-abgerechnet-refus"]');
      return {
        funktion: sel ? sel.value : "",
        gemeldet: gm ? gm.value : "",
        abgerechnet: ab ? ab.value : "",
        refus: refus ? t(refus) : "",
        marken: [...tr.querySelectorAll(".wchip")].map((c) => t(c)).slice(0, 6),
      };
    }),
  };
}, abschnitt);

/** La boîte de confirmation de la maison (`frage()`, components/Bestaetigen
 *  .jsx), validée. AUDIT DU 08.10.2026 (lot 2) : les suppressions du plan
 *  (« Diese Zeile wirklich löschen? », « Baustelle wirklich vollständig
 *  löschen? ») demandent de TAPER un mot (`wort`, « LÖSCHEN ») avant que
 *  `btn-prim` ne s'ouvre. Un simple clic sur le bouton tombait sur un bouton
 *  `disabled` et le Kasten d'essai restait au plan. Le mot se lit dans la
 *  boîte (`.frage-lbl b`, traduit) et se pose dans `input.frage-voll`, puis
 *  on laisse React rendre le bouton avant de cliquer. Rend { da, ok, grund }. */
export async function frageBestaetigen(page, { sekunden = 7 } = {}) {
  const lage = await frageWortSetzen(page, { sekunden });
  if (!lage.da) return { da: false, ok: false, grund: "aucune boîte de confirmation" };
  await warten(400);
  const klick = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .frage-box .m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "bouton de validation absent" };
    if (b.disabled) return { ok: false, grund: `bouton de validation fermé (${b.getAttribute("title") || "motif non dit"})` };
    b.click();
    return { ok: true };
  });
  return { da: true, ...lage, ...klick };
}

/** La moitié de `frageBestaetigen` qui ne clique pas : attend la boîte et y
 *  tape le mot demandé, s'il y en a un. Pour les recettes qui valident
 *  ensuite par `bestaetigenBoite` (_vt2609-antraege-gemeinsam.mjs). Rend
 *  { da, wort, titel }. */
export async function frageWortSetzen(page, { sekunden = 7 } = {}) {
  const fin = Date.now() + sekunden * 1000;
  let lage = null;
  for (;;) {
    lage = await page.evaluate(() => {
      const box = document.querySelector(".modal-bg .frage-box");
      if (!box) return { da: false };
      const wortEl = [...box.querySelectorAll(".frage-lbl b")].pop();
      const wort = wortEl ? (wortEl.textContent || "").trim() : "";
      const feld = wort ? [...box.querySelectorAll("input.frage-voll")].find((i) => (i.getAttribute("placeholder") || "") === wort) : null;
      if (feld && feld.value !== wort) {
        feld.focus();
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(feld, wort);
        feld.dispatchEvent(new Event("input", { bubbles: true }));
      }
      return { da: true, wort, titel: ((box.querySelector(".modal-h") || {}).textContent || "").replace(/\s+/g, " ").trim().slice(0, 120) };
    });
    if (lage.da || Date.now() > fin) break;
    await warten(400);
  }
  return lage;
}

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
