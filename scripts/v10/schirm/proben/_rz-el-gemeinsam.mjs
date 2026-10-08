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
//   · le plan EN LIGNES (Wortlaut 374 à 379 et 411, relu le 08.10.2026) :
//     `.wm-grid.wm-zeilen` porte une `section.wm-linie` par Baustelle, et
//     chaque ligne porte ses sept cases `.wm-fach[data-tag="<jour>"]`
//     (lundi = 0) ; une case porte ses `.wm-zelle`, et une `.wm-zelle` sa
//     `.wm-card` : une carte = un (bloc, jour), son titre `.wm-name`, son
//     heure `.wm-meta b`, son équipe `.wm-crow`. Les quantièmes sont dans
//     `.wm-kopfzeile > .wm-dh[data-tag] > .wm-n`. La tuile de création
//     `button.wm-slot` vit dans la dernière ligne, `.wm-linie-neu`, dont les
//     cases `.wm-zelle.wm-neu` se distinguent par leur RANG. Il n'y a plus ni
//     `.wm-col` ni `button.wm-add` dans l'app ;
//   · le Kasten ouvert : `#k2-detail` > `.bcard.k2` d'id `kasten-<wi>-<bi>`
//     (l.5560), son nom `input.k2-name` (l.5564) — qui appartient au KASTEN,
//     pas au jour — puis UNE SECTION `.k2-day` PAR JOUR ALLUMÉ (l.5665),
//     portant chacune son heure `input.k2-in.t` (l.5807), son client
//     `input[list=k2-kunden]` (l.5813), sa table d'équipe
//     `table.k2-team:not(.k2-mat)` (l.6207 ; le MATÉRIEL porte la même classe
//     `k2-team`, l.6398), son bouton `button.btn-addp` (l.6344, dans
//     `.k2-teamwrap`) et son statut `select.k2-in.st-sel` (l.6424) ;
//   · la liste des semaines : `.wp .jw-knopf`, une JosanWahl (clause 459),
//     dont les options n'existent que feuille ouverte (`.jw-blatt .jw-zeile`,
//     posée en portail dans `body`) ; la création d'une semaine
//     `.addweek input[type=date]` + son bouton « + Woche », et sur l'écran
//     vide « Noch keine Woche vorhanden » le bouton « Woche anlegen ».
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
// LAUF 3, jour 2026-11-26 : la liste des semaines est une JosanWahl
// (clause 459), jamais un <select> natif — voir le bloc « LA SEMAINE
// AFFICHÉE » plus bas.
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
/** Pose `wert` dans l'élément n° `nth` qui répond à `selektor` (dans
 *  `wurzel`, par défaut le document). Rend true, false (absent) ou
 *  "option-absente" pour un `<select>` sans cette valeur. */
export async function feldSetzen(page, selektor, wert, { wurzel = null, nth = 0 } = {}) {
  return page.evaluate(({ selektor, wert, wurzel, nth }) => {
    const w = wurzel ? document.querySelector(wurzel) : document;
    if (!w) return false;
    const el = [...w.querySelectorAll(selektor)][nth];
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
      : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    if (el.tagName === "SELECT") {
      const opt = [...el.options].find((o) => o.value === String(wert) || (o.text || "").trim() === String(wert));
      if (!opt) return "option-absente";
      setter.call(el, opt.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { selektor, wert, wurzel, nth });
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
//  différemment. On lit les QUANTIÈMES rendus par les en-têtes de jours
//  (`.wm-dh .wm-n`) : des chiffres, dans toutes les langues.
//
//  LAUF 3, jour 2026-11-26 — DEUX LECTURES QUI NE TROUVAIENT PLUS RIEN, ET
//  UN JOUR ENTIER BLOQUÉ DERRIÈRE. Les seize Schichten du 26.11 sont toutes
//  sorties en BLOCKED « la semaine du 2026-11-26 n'est ni affichée ni
//  créable », et les quinze Mitarbeiter derrière elles aussi : deux sélecteurs
//  de ce module visaient un écran qui n'existe plus.
//    ① les quantièmes se lisaient sur `.wm .wm-grid > .wm-col`. Le Wochenplan
//       est passé EN LIGNES (Wortlaut 374 à 379, puis 411 : « la colonne
//       baustelle n a pas sa place ») : il n'y a plus une seule `.wm-col`
//       dans l'app, et les jours vivent dans `.wm-kopfzeile > .wm-dh > .wm-n`.
//       `tage` rendait donc toujours [], et `passt()` ne pouvait JAMAIS être
//       vrai — même la semaine déjà affichée était déclarée absente.
//    ② la liste des semaines se lisait sur `.wp select`. Clause 459 : toute
//       liste de choix est une JosanWahl, dont les options n'existent dans le
//       DOM que feuille OUVERTE. `wochen` rendait [] et la boucle du
//       sélecteur ne tournait pas une fois.
//  Le commentaire de ce bloc nommait déjà `.wm-dh .wm-n` ; c'est le CODE qui
//  avait dérivé de lui. Les options ne sont plus lues ici (une lecture pure du
//  DOM ne peut pas ouvrir la feuille) : `wocheSichern` les demande à
//  `wahlOptionen`, et `gewaehlt` devient le TEXTE du bouton, le seul état que
//  la liste de la maison montre fermée.
// ------------------------------------------------------------
export const wochenKopf = (page) => page.evaluate(() => {
  const kopf = document.querySelector(".wm .wm-head");
  const tage = [...document.querySelectorAll(".wm .wm-kopfzeile .wm-dh .wm-n")];
  return {
    da: !!kopf,
    kw: kopf ? ((kopf.querySelector(".wm-kw") || {}).innerText || "").replace(/\s+/g, " ").trim() : "",
    spanne: kopf ? ((kopf.querySelector(".wm-range") || {}).innerText || "").replace(/\s+/g, " ").trim() : "",
    tage: tage.map((n) => Number((n.innerText || "").trim())),
    gewaehlt: (() => { const b = document.querySelector(".wp .jw-knopf .jw-wert"); return b ? (b.innerText || "").replace(/\s+/g, " ").trim() : null; })(),
    leer: /Noch keine Woche/i.test(document.body.innerText || ""),
  };
});

/** Amène le plan sur la semaine du jour `tag`. Crée la semaine si elle
 *  n'existe pas encore (`.addweek`, ou l'écran vide « Woche anlegen »). */
export async function wocheSichern(page, o, tag) {
  const soll = wochenTage(tag);
  const montag = montagVon(tag);
  const passt = (k) => k.da && k.tage.length === 7 && k.tage.every((n, i) => n === soll[i]);

  let kopf = await wochenKopf(page);
  if (passt(kopf)) return { ok: true, wie: "déjà affichée", kopf };

  // 1) La semaine existe-t-elle dans la liste ? Les options d'une JosanWahl
  //    (clause 459) n'existent que feuille ouverte : `wahlOptionen` l'ouvre,
  //    les lit et la referme. On essaie ensuite option par option, par son
  //    RANG, et on VÉRIFIE sur les quantièmes — un label ne prouve rien.
  const optionen = (await wahlOptionen(page, ".wp .jw-knopf")) || [];
  for (let i = 0; i < optionen.length; i++) {
    const r = await wahlSetzen(page, ".wp .jw-knopf", i);
    if (!r || r.ok !== true) break;
    await o.attendre(1200);
    kopf = await wochenKopf(page);
    if (passt(kopf)) return { ok: true, wie: `liste des semaines, option ${i}`, kopf, optionen: optionen.length };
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
//  CE QUE LE PLAN REND, POUR UN JOUR. Rien n'est déduit : le titre, l'heure,
//  le client, l'A-Nr et l'équipe se lisent chacun dans son propre élément.
//
//  LAUF 3, jour 2026-11-26 — LE PLAN N'A PLUS DE COLONNES. Wortlaut 374 à
//  379 puis 411 : le Wochenplan est EN LIGNES, une par Baustelle. La case
//  d'un jour n'est plus `.wm-grid > .wm-col` (qui n'existe nulle part dans
//  l'app) mais `.wm-fach[data-tag="<d>"]`, une par ligne, et le « jour »
//  d'un plan est donc la RÉUNION de ces cases, dans l'ordre des lignes. Les
//  trois fonctions ci-dessous lisent cette réunion ; l'ordre des cartes d'un
//  jour reste celui du document, donc stable d'une lecture à l'autre.
// ------------------------------------------------------------
export const kartenLesen = (page, d) => page.evaluate((d) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const faecher = [...document.querySelectorAll(`.wm .wm-grid .wm-fach[data-tag="${d}"]`)];
  const tageDa = document.querySelectorAll(".wm .wm-kopfzeile .wm-dh").length;
  if (!faecher.length) return { spalten: tageDa, fehlt: true, karten: [] };
  const karten = faecher.flatMap((f) => [...f.querySelectorAll(".wm-card")]);
  return {
    spalten: tageDa,
    kopf: t(document.querySelector(`.wm .wm-kopfzeile .wm-dh[data-tag="${d}"]`)),
    // LAUF 3, 2026-11-26 — LA CARTE NE PORTE PLUS LE NOM DE SA BAUSTELLE.
    // Wortlaut 411 : « la colonne baustelle n a pas sa place » — le nom est
    // passé sur le BANDEAU DE LA LIGNE (`.wm-zl-name`), une fois, et la carte
    // ne garde que son heure (`b.wm-zeit`, Wortlaut 412), son statut en
    // PASTILLE SANS TEXTE (le mot n'est que dans `title`/`aria-label`), son
    // Kunde et son A-Nr dans `.wm-meta` SEULEMENT quand ils diffèrent de la
    // ligne, et son équipe en `.wm-crow` (`em.wm-fn` la fonction, `b` le nom,
    // plus de `.wm-ci`). Lire `titel` sur la carte rendait donc "" pour
    // TOUTES les cartes, et `istDerKasten` ne reconnaissait plus un Kasten
    // qu'elle venait elle-même de poser : chaque geste en créait un de plus.
    // Le nom se lit maintenant là où il vit, sur la ligne qui porte la carte,
    // et les deux valeurs de `.wm-meta` reviennent de la ligne quand la carte
    // les lui laisse.
    karten: karten.map((c, i) => {
      const linie = c.closest(".wm-linie");
      const meta = t(c.querySelector(".wm-meta"));
      const zlMeta = t(linie && linie.querySelector(".wm-zl-meta"));
      const st = c.querySelector(".wm-state");
      return {
        i,
        titel: t(linie && linie.querySelector(".wm-zl-name")),
        zustand: st ? String(st.getAttribute("aria-label") || st.getAttribute("title") || "").trim() : "",
        uhrzeit: t(c.querySelector(".wm-k1 .wm-zeit")),
        meta: meta || zlMeta,
        team: [...c.querySelectorAll(".wm-crow")].map((r) => ({
          nm: t(r.querySelector("b")), fn: t(r.querySelector("em.wm-fn")),
        })),
      };
    }),
  };
}, d);

/** Ouvre le Kasten de la carte d'index `i` dans la colonne `d` (clic sur le
 *  NOM, jamais sur le « × » de suppression — App.jsx l.3595). */
export const karteOeffnen = (page, d, i) => page.evaluate(({ d, i }) => {
  const faecher = [...document.querySelectorAll(`.wm .wm-grid .wm-fach[data-tag="${d}"]`)];
  const c = faecher.flatMap((f) => [...f.querySelectorAll(".wm-card")])[i] || null;
  if (!c) return false;
  // LAUF 3, 2026-11-26 : la carte n'a plus de `.wm-name`. C'est LA CARTE qui
  // est le bouton (`role="button"`, `onClick` → `onOpen(c.bi,d)`) ; on vise
  // son heure, qui est au milieu d'elle, et jamais le « × » ni le « ⧉ », qui
  // arrêtent la propagation et font autre chose.
  const ziel = c.querySelector(".wm-k1 .wm-zeit") || c;
  ziel.scrollIntoView({ block: "center", behavior: "instant" });
  ziel.click();
  return true;
}, { d, i });

/** Crée un Kasten sur le jour `d` : la tuile « ＋ Baustelle » de la ligne
 *  « Neue Baustelle ».
 *
 *  LAUF 3, jour 2026-11-26 — LA TUILE A CHANGÉ DE MAISON, ET LE REPLI
 *  N'EXISTE PLUS. En lignes, la tuile ne vit plus dans la colonne du jour
 *  mais dans la DERNIÈRE ligne du plan (`.wm-linie-neu`), dont les sept
 *  cases `.wm-zelle.wm-neu` ne portent PAS de `data-tag` : elles se
 *  distinguent par leur RANG, lundi = 0. Le repli `button.wm-add`
 *  (« + Schicht ») a disparu de l'app ; on ne le cherche donc plus, et le
 *  refus NOMME ce qui manque au lieu de chercher un bouton mort. La ligne
 *  n'est rendue que sans filtre : c'est le motif qu'on rend si elle manque. */
export const kastenAnlegen = (page, d) => page.evaluate((d) => {
  const zellen = [...document.querySelectorAll(".wm .wm-linie-neu .wm-zelle.wm-neu")];
  if (!zellen.length) return { ok: false, grund: "ligne « Neue Baustelle » absente du plan (un filtre est-il actif ?)" };
  const zelle = zellen[d];
  if (!zelle) return { ok: false, grund: `case du jour ${d} absente de la ligne « Neue Baustelle » (${zellen.length} case(s))` };
  const b = [...zelle.querySelectorAll("button.wm-slot")].find((x) => !x.disabled && x.getClientRects().length > 0);
  if (!b) return { ok: false, grund: "tuile « ＋ Baustelle » absente ou désactivée dans la case du jour" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, wie: "tuile ＋ Baustelle" };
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
