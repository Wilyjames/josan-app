// ============================================================
//  LAUF 3 · AUDIT LOT 7 (08.10.2026) · CE QUE LES RECETTES rz-uk, rz-vw,
//  rz-stat, rz-tl ET rz-fp PARTAGENT DEPUIS L'AUDIT.
//
//  POURQUOI CE MODULE. L'audit statique du lot 7 a suivi chaque sélecteur
//  de ces vingt-sept recettes jusqu'au composant qui le rend. Trois fautes
//  revenaient partout, et les écrire une fois ici vaut mieux que vingt fois
//  dans chaque recette :
//
//  ① LES LISTES DE CHOIX NE SONT PLUS DES <select>. Depuis la clause 459,
//     presque toutes sont des JosanWahl (un bouton `.jw-knopf`, une feuille
//     posée par portail dans body). Les recettes cherchaient
//     `querySelector("select")` et rendaient « 0 select(s) » ou un faux
//     « option introuvable » : Kfz-Kosten, Ereignisse, Kosten-Zuordnung,
//     Kostenmodell, Schulungen, Aufgabe zuweisen, Unterlagenkasten,
//     einquartieren, Neuer Vertrag. `labelWaehlen` passe par `waehlen()` de
//     _hauswahl.mjs, la seule voie de la maison.
//
//  ② UN CHAMP SE CHERCHE PAR LE TEXTE PROPRE DE SON ÉTIQUETTE, JAMAIS PAR
//     UNE SOUS-CHAÎNE. `feld(page, "von")` attrape « Vertrag von », « bis »
//     attrape tout libellé qui contient ces trois lettres, et l'ordre du
//     document décide alors à la place de la recette. `labelFeld` compare le
//     texte PROPRE du <label> (ses nœuds texte directs, sans l'astérisque du
//     Pflicht, sans le texte de la liste ou du calque de date qu'il porte),
//     dans un conteneur nommé quand il y en a un, et RELIT la valeur posée.
//
//  ③ UNE CARTE OU UNE LIGNE D'UN AUTRE LAUF NE PROUVE RIEN. Le staging
//     garde le monde des LAUF 1 et 2 : une carte au même libellé et au même
//     montant y existe souvent. Une relecture filtre donc sur la fenêtre du
//     LAUF 3 (26.11 au 09.12.2026), ou sur la date du geste, et un montant se
//     compare entier (« 80,00 € » n'est pas contenu dans « 180,00 € »).
//
//  Ce module ne modifie aucun helper partagé (_vt2609-*, _a9-*, _hauswahl) :
//  il les APPELLE. Ce qu'il faudrait y changer est écrit dans le rapport du
//  lot 7, pas ici.
// ============================================================
import { warten } from "./_vt2609-kampagne.mjs";
import { waehlen, lireWahl } from "./_hauswahl.mjs";

/** La fenêtre du LAUF 3 (KONZEPT LAUF 3, Drehbuch v3 `periode`). */
export const LAUF3_VON = "2026-11-26";
export const LAUF3_BIS = "2026-12-09";

/** « 30.11.26 » ou « 30.11.2026 » en « 2026-11-30 » ; null si illisible. */
export function isoVonDe(t) {
  const m = /(\d{2})\.(\d{2})\.(\d{4}|\d{2})(?!\d)/.exec(String(t || ""));
  if (!m) return null;
  return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2]}-${m[1]}`;
}

/** Toutes les dates allemandes d'un texte, en ISO. */
export function alleDaten(t) {
  const re = /(\d{2})\.(\d{2})\.(\d{4}|\d{2})(?!\d)/g;
  const r = [];
  let m;
  while ((m = re.exec(String(t || "")))) r.push(`${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2]}-${m[1]}`);
  return r;
}

/** Une date ISO tombe-t-elle dans la fenêtre du LAUF 3 ? */
export const imLauf3 = (iso) => !!iso && iso >= LAUF3_VON && iso <= LAUF3_BIS;

/** Les deux écritures d'une date que l'écran emploie (`dateLabel` rend
 *  l'année sur deux chiffres, `tsLabel` sur quatre). */
export function datumsFormen(iso) {
  const [y, m, d] = String(iso || "").split("-");
  if (!d) return [];
  return [`${d}.${m}.${y}`, `${d}.${m}.${String(y).slice(2)}`];
}

/** Le motif d'un montant ENTIER tel que `euro()` l'écrit (« 80,00 € »), sans
 *  qu'un « 180,00 € » ou un « 80,005 » le contienne. Source d'une RegExp,
 *  transportable dans `page.evaluate`. */
export function betragQuelle(betrag) {
  const t = Number(betrag).toFixed(2).replace(".", ",");
  return `(^|[^0-9.,])${t.replace(/[.]/g, "\\.")}(?![0-9])`;
}

/** Pose une valeur dans le champ de saisie (input ou textarea) du <label>
 *  dont le texte PROPRE vaut `label` (casse ignorée, astérisque du Pflicht
 *  retiré), puis la RELIT. `innerhalb` est un sélecteur CSS de conteneur.
 *  Rend { ok, grund, relu }. Une étiquette qui porte une liste de choix et
 *  pas de champ est refusée avec son motif : elle se joue par labelWaehlen. */
export async function labelFeld(page, label, wert, { innerhalb = null, nth = 0 } = {}) {
  const pose = await page.evaluate(({ label, wert, innerhalb, nth }) => {
    const n = (s) => String(s === undefined || s === null ? "" : s).replace(/\s+/g, " ").trim();
    const eigen = (l) => n([...l.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join(" ")).replace(/\s*\*$/, "");
    let wurzel = document;
    if (innerhalb) {
      wurzel = document.querySelector(innerhalb);
      if (!wurzel) return { ok: false, grund: `conteneur ${innerhalb} absent de la page` };
    }
    const alle = [...wurzel.querySelectorAll("label")];
    const treffer = alle.filter((l) => eigen(l).toLowerCase() === n(label).toLowerCase());
    const l = treffer[nth];
    if (!l) return { ok: false, grund: `aucune étiquette « ${label} »${innerhalb ? " dans " + innerhalb : ""} (vues : ${alle.map(eigen).filter(Boolean).slice(0, 16).join(" | ")})` };
    const el = l.querySelector("input:not([type=file]):not([type=checkbox]):not([type=radio]), textarea");
    if (!el) return { ok: false, grund: `l'étiquette « ${label} » ne porte aucun champ de saisie${l.querySelector(".jw-knopf") ? " : c'est une liste de choix de la maison (JosanWahl)" : ""}` };
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { label, wert, innerhalb, nth });
  if (!pose.ok) return pose;
  // Deux champs écrits coup sur coup peuvent perdre le premier (état React
  // pas encore commité quand le second part) : une vraie pause, puis la
  // relecture dit si la valeur a tenu.
  await warten(300);
  const relu = await labelLesen(page, label, { innerhalb, nth });
  if (relu !== String(wert)) return { ok: false, relu, grund: `« ${label} » relit « ${relu} » après la pose de « ${wert} » : la valeur n'a pas tenu` };
  return { ok: true, relu };
}

/** La valeur du champ de saisie d'une étiquette (même règle que labelFeld). */
export async function labelLesen(page, label, { innerhalb = null, nth = 0 } = {}) {
  return page.evaluate(({ label, innerhalb, nth }) => {
    const n = (s) => String(s === undefined || s === null ? "" : s).replace(/\s+/g, " ").trim();
    const eigen = (l) => n([...l.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join(" ")).replace(/\s*\*$/, "");
    const wurzel = innerhalb ? document.querySelector(innerhalb) : document;
    if (!wurzel) return null;
    const l = [...wurzel.querySelectorAll("label")].filter((x) => eigen(x).toLowerCase() === n(label).toLowerCase())[nth];
    const el = l && l.querySelector("input:not([type=file]):not([type=checkbox]):not([type=radio]), textarea");
    return el ? el.value : null;
  }, { label, innerhalb, nth });
}

/** Marque d'un `data-sonde` le <label> dont le texte propre vaut `label`
 *  (une seule marque de ce nom dans la page), pour que `waehlen()` vise SA
 *  liste et pas une autre. */
async function labelMarkieren(page, label, marke, { innerhalb = null, nth = 0 } = {}) {
  return page.evaluate(({ label, marke, innerhalb, nth }) => {
    const n = (s) => String(s === undefined || s === null ? "" : s).replace(/\s+/g, " ").trim();
    const eigen = (l) => n([...l.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join(" ")).replace(/\s*\*$/, "");
    for (const x of document.querySelectorAll(`[data-sonde="${marke}"]`)) x.removeAttribute("data-sonde");
    const wurzel = innerhalb ? document.querySelector(innerhalb) : document;
    if (!wurzel) return { ok: false, grund: `conteneur ${innerhalb} absent de la page` };
    const alle = [...wurzel.querySelectorAll("label")];
    const l = alle.filter((x) => eigen(x).toLowerCase() === n(label).toLowerCase())[nth];
    if (!l) return { ok: false, grund: `aucune étiquette « ${label} »${innerhalb ? " dans " + innerhalb : ""} (vues : ${alle.map(eigen).filter(Boolean).slice(0, 16).join(" | ")})` };
    l.setAttribute("data-sonde", marke);
    return { ok: true };
  }, { label, marke, innerhalb, nth });
}

/** Choisit `text` dans la liste de choix (JosanWahl ou <select>) portée par
 *  l'étiquette `label`, par `waehlen()` de _hauswahl.mjs, puis relit ce que
 *  la liste affiche. `genau` (vrai par défaut) refuse un homonyme plus long. */
export async function labelWaehlen(page, o, label, text, { innerhalb = null, nth = 0, genau = true } = {}) {
  const marke = "lot7-" + String(label).toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const mk = await labelMarkieren(page, label, marke, { innerhalb, nth });
  if (!mk.ok) return mk;
  const r = await waehlen(page, o, `[data-sonde="${marke}"]`, text, { genau, marke });
  if (!r.ok) return r;
  await warten(250);
  const l = await lireWahl(page, `[data-sonde="${marke}"]`);
  return { ...r, relu: l && l.ok ? l.text : null };
}

/** Choisit `text` dans la liste de choix qu'un sélecteur CSS désigne (un
 *  conteneur qui la porte, ou le bouton lui-même). */
export async function selWaehlen(page, o, sel, text, { genau = true, marke = null } = {}) {
  const r = await waehlen(page, o, sel, text, { genau, marke: marke || sel });
  if (!r.ok) return r;
  await warten(250);
  const l = await lireWahl(page, sel);
  return { ...r, relu: l && l.ok ? l.text : null };
}

/** Pose une marque `data-sonde` sur le PREMIER élément de `sel` dont le
 *  texte normalisé contient tous les `fragments` (et aucun des `ohne`). Rend
 *  le sélecteur de la marque, ou null. Sert à viser UNE carte sans ancre. */
export async function karteMarkieren(page, sel, fragments, marke, { ohne = [], muster = null } = {}) {
  return page.evaluate(({ sel, fragments, marke, ohne, muster }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    for (const x of document.querySelectorAll(`[data-sonde="${marke}"]`)) x.removeAttribute("data-sonde");
    const re = muster ? new RegExp(muster, "i") : null;
    // Casse ignorée : une feuille de style peut mettre un titre de carte en
    // capitales, et innerText rend alors le texte tel que PEINT.
    const k = [...document.querySelectorAll(sel)].find((c) => {
      const t = n(c.innerText).toLowerCase();
      return fragments.every((f) => t.includes(String(f).toLowerCase())) && !ohne.some((f) => t.includes(String(f).toLowerCase())) && (!re || re.test(t));
    });
    if (!k) return null;
    k.setAttribute("data-sonde", marke);
    return `[data-sonde="${marke}"]`;
  }, { sel, fragments, marke, ohne, muster });
}

/** Clique, dans le conteneur `sel`, le bouton dont le texte normalisé vaut
 *  `text` exactement (ou le contient si `genau` est faux), visible et actif. */
export async function knopfIn(page, sel, text, { genau = false } = {}) {
  return page.evaluate(({ sel, text, genau }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const w = document.querySelector(sel);
    if (!w) return { ok: false, grund: `conteneur ${sel} absent` };
    const alle = [...w.querySelectorAll("button")];
    const b = alle.filter((x) => (genau ? n(x.innerText) === text : n(x.innerText).includes(text)) && !x.disabled && x.getBoundingClientRect().width > 0)
      .sort((a, c) => n(a.innerText).length - n(c.innerText).length)[0];
    if (!b) return { ok: false, grund: `bouton « ${text} » absent ou fermé dans ${sel} (vus : ${alle.map((x) => n(x.innerText)).filter(Boolean).slice(0, 14).join(" | ") || "aucun"})` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, { sel, text, genau });
}

// ------------------------------------------------------------
//  UNTERKUNFT · LES MAISONS (UnterkunftHaeuser.jsx)
//
//  La carte d'une maison se reconnaît par son NOM (`.uk-name`), jamais par
//  tout son texte : le chip « ⚠ auch VT2609-U01 » d'une AUTRE maison porte
//  le même marqueur. Le formulaire « + einquartieren » a ses ancres
//  (`unterkunft.haeuser.karte.einquartieren`, `.belegen.speichern`) ; le
//  lit est une JosanWahl dont le BOUTON porte `data-testid="uk-bett-<id>"`
//  (la cellule de chaque séjour porte `uk-bett-zeile-<id>`, d'où le
//  `.jw-knopf` qui les sépare).
// ------------------------------------------------------------
const HAUS_KARTE = '[data-anker="unterkunft.haeuser.karte"]';

/** Marque la carte de la maison dont le nom porte `marker`. */
export async function hausMarkieren(page, marker) {
  return page.evaluate(({ sel, marker }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    for (const x of document.querySelectorAll('[data-sonde="lot7-haus"]')) x.removeAttribute("data-sonde");
    const karten = [...document.querySelectorAll(sel)];
    const k = karten.filter((c) => n((c.querySelector(".uk-name") || {}).innerText).includes(marker));
    if (k.length !== 1) return { ok: false, grund: `${k.length} carte(s) dont le nom porte « ${marker} » (${karten.length} maison(s) lues) : une seule était attendue` };
    k[0].setAttribute("data-sonde", "lot7-haus");
    return { ok: true, sel: '[data-sonde="lot7-haus"]' };
  }, { sel: HAUS_KARTE, marker });
}

const belegFormDa = (page) => page.evaluate(() => {
  const k = document.querySelector('[data-sonde="lot7-haus"]');
  return !!(k && k.querySelector('[data-anker="unterkunft.haeuser.belegen.speichern"]'));
});

/** Pose UN séjour d'essai par « + einquartieren » dans la maison `marker`.
 *  Ouvre le formulaire de CETTE carte, pose nom, von, bis (étiquettes
 *  exactes), le lit par la liste de la maison si demandé, RELIT les quatre
 *  valeurs, envoie, et attend que le formulaire se referme (90 s, la charge
 *  du LAUF 2 l'a demandé). */
export async function einquartierenL3(page, o, marker, { nom, von, bis = "", bett = "" }) {
  const h = await hausMarkieren(page, marker);
  if (!h.ok) return h;
  if (!(await belegFormDa(page))) {
    const auf = await page.evaluate(() => {
      const k = document.querySelector('[data-sonde="lot7-haus"]');
      const b = k && k.querySelector('[data-anker="unterkunft.haeuser.karte.einquartieren"]');
      if (!b) return { ok: false, grund: "bouton « + einquartieren » absent de la carte (droit d'écriture ?)" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
    });
    if (!auf.ok) return auf;
  }
  let da = false;
  for (let i = 0; i < 20 && !da; i++) { await warten(300); da = await belegFormDa(page); }
  if (!da) return { ok: false, grund: "le formulaire « + einquartieren » ne s'est pas ouvert dans la carte en 6 s" };
  // Le formulaire LUI-MÊME (la grille qui porte « Einquartieren »), pas la
  // carte : si « ✏️ Ändern » est ouvert, ses étiquettes « bis » et « Vertrag
  // von » vivent dans la même carte, avant lui.
  await page.evaluate(() => {
    for (const x of document.querySelectorAll('[data-sonde="lot7-beleg"]')) x.removeAttribute("data-sonde");
    const b = document.querySelector('[data-sonde="lot7-haus"] [data-anker="unterkunft.haeuser.belegen.speichern"]');
    const f = b && b.closest(".fgrid");
    if (f) f.setAttribute("data-sonde", "lot7-beleg");
  });
  const scope = '[data-sonde="lot7-beleg"]';
  const r1 = await labelFeld(page, "Name (frei oder aus der Liste)", nom, { innerhalb: scope });
  if (!r1.ok) return { ok: false, grund: `nom : ${r1.grund}` };
  const r2 = await labelFeld(page, "von", von, { innerhalb: scope });
  if (!r2.ok) return { ok: false, grund: `von : ${r2.grund}` };
  const r3 = await labelFeld(page, "bis", bis, { innerhalb: scope });
  if (!r3.ok) return { ok: false, grund: `bis : ${r3.grund}` };
  let betePose = null;
  if (bett) {
    const w = await selWaehlen(page, o, `${scope} .jw-knopf[data-testid^="uk-bett-"]`, `🛏 ${bett}`, { marke: "uk-bett" });
    if (!w.ok) return { ok: false, grund: `lit « ${bett} » : ${w.grund}` };
    betePose = w.relu;
  }
  // La relecture d'avant l'envoi : c'est LE séjour attendu qui part, ou rien.
  const vor = {
    nom: await labelLesen(page, "Name (frei oder aus der Liste)", { innerhalb: scope }),
    von: await labelLesen(page, "von", { innerhalb: scope }),
    bis: await labelLesen(page, "bis", { innerhalb: scope }),
  };
  if (vor.nom !== nom || vor.von !== von || (vor.bis || "") !== (bis || "")) {
    return { ok: false, grund: `le formulaire relit ${JSON.stringify(vor)} au lieu de ${JSON.stringify({ nom, von, bis })} : rien n'est envoyé` };
  }
  const envoi = await page.evaluate(() => {
    const k = document.querySelector('[data-sonde="lot7-haus"]');
    const b = k && k.querySelector('[data-anker="unterkunft.haeuser.belegen.speichern"]');
    if (!b || b.disabled) return { ok: false, grund: "bouton « Einquartieren » absent ou fermé" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
  });
  if (!envoi.ok) return envoi;
  let ferme = false;
  for (let i = 0; i < 225 && !ferme; i++) { await warten(400); ferme = !(await belegFormDa(page)); }
  if (!ferme) return { ok: false, grund: "le formulaire est resté ouvert plus de 90 s après l'envoi : l'écriture n'a pas abouti (refus en toast, ou charge)" };
  return { ok: true, betePose };
}

/** Les lignes de séjour de la maison `marker` qui portent `personMarker`. */
export async function zeilenInHausL3(page, marker, personMarker) {
  const h = await hausMarkieren(page, marker);
  if (!h.ok) return { gefunden: false, grund: h.grund };
  return page.evaluate((personMarker) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = document.querySelector('[data-sonde="lot7-haus"]');
    const rows = [...k.querySelectorAll("tbody tr")].filter((tr) => n(tr.innerText).includes(personMarker));
    return { gefunden: rows.length > 0, lignes: rows.map((tr) => n(tr.innerText).slice(0, 300)) };
  }, personMarker);
}

/** Clique, dans la DERNIÈRE ligne de séjour de `personMarker` qui le porte
 *  encore, le bouton dont le texte contient `textTeil`. */
export async function klickEnLigneL3(page, marker, personMarker, textTeil) {
  const h = await hausMarkieren(page, marker);
  if (!h.ok) return h;
  return page.evaluate(({ personMarker, textTeil }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = document.querySelector('[data-sonde="lot7-haus"]');
    const rows = [...k.querySelectorAll("tbody tr")].filter((tr) => n(tr.innerText).includes(personMarker));
    if (!rows.length) return { ok: false, grund: `aucune ligne « ${personMarker} » dans la maison` };
    const c = rows.map((tr) => [...tr.querySelectorAll("button")].find((b) => n(b.innerText).includes(textTeil) && !b.disabled)).filter(Boolean);
    if (!c.length) return { ok: false, grund: `aucune des ${rows.length} ligne(s) « ${personMarker} » ne porte « ${textTeil} »` };
    const b = c[c.length - 1];
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, lignes_candidates: rows.length };
  }, { personMarker, textTeil });
}

// ------------------------------------------------------------
//  UNTERKUNFT · VERTRÄGE & ZAHLUNGEN (UnterkunftVertraege.jsx)
//
//  L'échéancier se lit dans la carte de CE contrat (son `.uk-name` porte le
//  partenaire), jamais dans le premier `table.tbl` de l'écran : un autre
//  contrat a ses propres mois 2026-07, 2026-08 ; « 🗑 löschen » sur la
//  mauvaise carte retirerait une échéance réelle.
// ------------------------------------------------------------

/** Marque la carte ACTIVE du contrat dont le nom porte `partner`. */
export async function vertragMarkieren(page, partner) {
  return page.evaluate((partner) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    for (const x of document.querySelectorAll('[data-sonde="lot7-vertrag"]')) x.removeAttribute("data-sonde");
    const karten = [...document.querySelectorAll(".uk-karte")]
      .filter((c) => n((c.querySelector(".uk-name") || {}).innerText).includes(partner));
    const aktiv = karten.filter((c) => !c.classList.contains("uk-karte-dim"));
    if (aktiv.length !== 1) return { ok: false, anzahl: aktiv.length, beendet: karten.length - aktiv.length, grund: `${aktiv.length} contrat(s) actif(s) « ${partner} » (${karten.length - aktiv.length} beendet) : un seul était attendu` };
    aktiv[0].setAttribute("data-sonde", "lot7-vertrag");
    return { ok: true };
  }, partner);
}

/** Assure le contrat d'essai : le retrouve, ou le crée par « Neuer Vertrag »
 *  (Unterkunft par la liste de la maison, partenaire, von, Miete), puis le
 *  relit. Rend { present, cree, grund }. */
export async function vertragSicherstellenL3(page, o, { hausMarker, partner, von, betrag }) {
  const da = await vertragMarkieren(page, partner);
  if (da.ok) { o.mesure("uk_vertrag_deja_present", { partner }); return { present: true, cree: false }; }
  if (da.anzahl > 1) return { present: false, cree: false, grund: da.grund };
  const neu = await karteMarkieren(page, ".uk-karte", ["+ Neuer Vertrag"], "lot7-neuvertrag");
  if (!neu) return { present: false, cree: false, grund: "carte « + Neuer Vertrag » absente (droit d'écriture ?)" };
  const w = await labelWaehlen(page, o, "Unterkunft", hausMarker, { innerhalb: neu, genau: false });
  if (!w.ok) return { present: false, cree: false, grund: `Unterkunft : ${w.grund}` };
  if (!String(w.relu || "").includes(hausMarker)) return { present: false, cree: false, grund: `la liste Unterkunft affiche « ${w.relu} », pas « ${hausMarker} »` };
  for (const [l, v] of [["Vertragspartner", partner], ["von", von], ["Miete €/Monat", String(betrag)]]) {
    const r = await labelFeld(page, l, v, { innerhalb: neu });
    if (!r.ok) return { present: false, cree: false, grund: `${l} : ${r.grund}` };
  }
  const k = await knopfIn(page, neu, "Anlegen", { genau: true });
  if (!k.ok) return { present: false, cree: false, grund: k.grund };
  for (let i = 0; i < 20; i++) {
    await warten(500);
    if ((await vertragMarkieren(page, partner)).ok) return { present: true, cree: true };
  }
  return { present: false, cree: false, grund: "le contrat ne se relit pas 10 s après « Anlegen »" };
}

/** La ligne d'échéance `monat` du contrat marqué : cellules (Monat, Soll,
 *  Ist, Differenz, Stand) et boutons. `stand` est la cellule du statut. */
export async function echeanceLireL3(page, partner, monat) {
  const v = await vertragMarkieren(page, partner);
  if (!v.ok) return { gefunden: false, vertrag: false, grund: v.grund };
  return page.evaluate((monat) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = document.querySelector('[data-sonde="lot7-vertrag"]');
    const rows = [...k.querySelectorAll("table.tbl tbody tr")];
    const row = rows.find((tr) => n((tr.querySelector("td") || {}).innerText) === monat);
    if (!row) return { gefunden: false, vertrag: true, mois_vus: rows.map((tr) => n((tr.querySelector("td") || {}).innerText)) };
    const tds = [...row.querySelectorAll("td")].map((td) => n(td.innerText));
    return { gefunden: true, vertrag: true, cellules: tds, stand: (tds[4] || "").toLowerCase(), boutons: [...row.querySelectorAll("button")].map((b) => n(b.innerText)) };
  }, monat);
}

/** Clique, dans la ligne `monat` du contrat marqué, le bouton qui porte `textTeil`. */
export async function echeanceKlickL3(page, partner, monat, textTeil) {
  const v = await vertragMarkieren(page, partner);
  if (!v.ok) return { ok: false, grund: v.grund };
  return page.evaluate(({ monat, textTeil }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = document.querySelector('[data-sonde="lot7-vertrag"]');
    const row = [...k.querySelectorAll("table.tbl tbody tr")].find((tr) => n((tr.querySelector("td") || {}).innerText) === monat);
    if (!row) return { ok: false, grund: `ligne du mois « ${monat} » introuvable dans le contrat` };
    const bs = [...row.querySelectorAll("button")];
    const b = bs.find((x) => n(x.innerText).includes(textTeil) && !x.disabled);
    if (!b) return { ok: false, grund: `bouton « ${textTeil} » absent ou fermé sur « ${monat} » (vus : ${bs.map((x) => n(x.innerText)).join(" | ") || "aucun"})` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  }, { monat, textTeil });
}

/** Assure que le mois `monat` a son échéance dans CE contrat : sinon
 *  « 📅 Zahlungsplan bis heute » de CETTE carte, puis relecture (20 s). Un
 *  seul mois demandé : un mois clos qui refuse sa génération ne bloque plus
 *  les recettes qui jouent sur un AUTRE mois. Rend { ok, toasts?, grund? }. */
export async function planSicherstellenL3(page, o, partner, monat, toastsLesen) {
  let e = await echeanceLireL3(page, partner, monat);
  if (e.gefunden) return { ok: true, deja: true };
  if (!e.vertrag) return { ok: false, grund: e.grund };
  const k = await knopfIn(page, '[data-sonde="lot7-vertrag"]', "Zahlungsplan bis heute");
  if (!k.ok) return { ok: false, grund: k.grund };
  const fin = Date.now() + 20000;
  let toasts = [];
  for (;;) {
    await warten(500);
    if (toastsLesen) { const t = await toastsLesen(page); if (t && t.length) toasts = t; }
    e = await echeanceLireL3(page, partner, monat);
    if (e.gefunden) return { ok: true, toasts };
    if (Date.now() > fin) { o.mesure("uk_zahlungsplan_jamais_rendu", { monat, e, toasts }); return { ok: false, toasts, grund: `l'échéance ${monat} ne paraît pas 20 s après « Zahlungsplan bis heute »${toasts.length ? " ; la porte a répondu : " + toasts.map((t) => t.texte).join(" · ") : ""}` }; }
  }
}

// ------------------------------------------------------------
//  STATISTIK · « EIGENE KOSTEN ERFASSEN » (StatistikBereich.jsx#KostenTab)
//
//  Kategorie, Baustelle, Verteilung et la Baustelle de chaque ligne
//  d'aufteilung sont des JosanWahl ; Bezeichnung et « Betrag (€) » des
//  champs. Les libellés viennent de leur producteur, recopiés ici mot pour
//  mot : `kostenKategorieLabel` (verwaltung/logic.js) et `WIRKUNG_META`
//  (statistik/logic.js). « fremdleistung » et « verwaltung » s'écrivent avec
//  leur majuscule depuis le 11.09 : les recettes les cherchaient en
//  minuscules et ne relisaient jamais leur carte.
// ------------------------------------------------------------
export const STAT_KAT_LABEL = {
  steuern: "Steuern & Versicherung (Kfz)", psa_kleidung: "PSA & Kleidung", verpflegung: "Verpflegung",
  ausbildung: "Ausbildung", leasing: "Leasing (Fahrzeuge)", unterkunft: "Unterkunft",
  material: "Material", fremdleistung: "Fremdleistung", verwaltung: "Verwaltung", frei: "Freie Kategorie",
};
export const WIRKUNG_LABEL = {
  pro_kopf_tag: "Pauschal auf alle Baustellen (nach Einsatztagen)",
  umsatzanteil: "Pauschal auf alle Baustellen (nach Umsatz)",
  schichtenanteil: "Pauschal auf alle Baustellen (nach Schichten)",
  gleichverteilung: "Pauschal auf alle Baustellen (gleichmäßig)",
  direkt: "Direkt auf EINE Baustelle (A-Nr. oder Name)",
  aufteilen: "Auf mehrere Baustellen verteilen (%)",
  nicht_umlegen: "Nicht umlegen (Gemeinkosten, keine Baustelle)",
};

/** Remplit « EIGENE KOSTEN ERFASSEN » dans l'ordre que le formulaire impose
 *  (la catégorie d'abord : « frei » ajoute un champ « Freie Kategorie » dont
 *  le placeholder dit « Bezeichnung »), relit chaque valeur, puis enregistre.
 *  `teile` : [{ baustelleVoll, prozent }] pour la Verteilung « aufteilen ».
 *  Rend { ok, grund, detail }. */
export async function eigeneKostenErfassen(page, o, { kategorie, bezeichnung, betrag, baustelleVoll = null, regel, teile = [] }) {
  const F = ".st-form";
  const detail = {};
  const schritt = async (nom, fn) => { const r = await fn(); detail[nom] = r.ok ? (r.relu ?? true) : r.grund; return r; };
  let r = await schritt("kategorie", () => labelWaehlen(page, o, "Kategorie", STAT_KAT_LABEL[kategorie] || kategorie, { innerhalb: F }));
  if (!r.ok) return { ok: false, grund: `Kategorie : ${r.grund}`, detail };
  r = await schritt("bezeichnung", () => labelFeld(page, "Bezeichnung", bezeichnung, { innerhalb: F }));
  if (!r.ok) return { ok: false, grund: `Bezeichnung : ${r.grund}`, detail };
  r = await schritt("betrag", () => labelFeld(page, "Betrag (€)", String(betrag), { innerhalb: F }));
  if (!r.ok) return { ok: false, grund: `Betrag : ${r.grund}`, detail };
  if (baustelleVoll) {
    r = await schritt("baustelle", () => labelWaehlen(page, o, "Baustelle", baustelleVoll, { innerhalb: F }));
    if (!r.ok) return { ok: false, baustelleFehlt: true, grund: `Baustelle « ${baustelleVoll} » : ${r.grund}`, detail };
  }
  r = await schritt("verteilung", () => labelWaehlen(page, o, "Verteilung", WIRKUNG_LABEL[regel] || regel, { innerhalb: F }));
  if (!r.ok) return { ok: false, grund: `Verteilung : ${r.grund}`, detail };
  detail.teile = [];
  for (const t of teile) {
    const plus = await knopfIn(page, ".st-aufteilung", "+ Baustelle", { genau: true });
    if (!plus.ok) return { ok: false, grund: `« + Baustelle » : ${plus.grund}`, detail };
    await warten(400);
    const zeile = await page.evaluate(() => {
      for (const x of document.querySelectorAll('[data-sonde="lot7-aufteil"]')) x.removeAttribute("data-sonde");
      const z = [...document.querySelectorAll(".st-aufteilung .st-aufteilung-z")].pop();
      if (!z) return false;
      z.setAttribute("data-sonde", "lot7-aufteil");
      return true;
    });
    if (!zeile) return { ok: false, grund: "aucune ligne d'aufteilung après « + Baustelle »", detail };
    const w = await selWaehlen(page, o, '[data-sonde="lot7-aufteil"] .jw-knopf', t.baustelleVoll, { marke: "stat-aufteil" });
    if (!w.ok) return { ok: false, grund: `ligne ${t.baustelleVoll} : ${w.grund}`, detail };
    const pz = await page.evaluate((v) => {
      const inp = document.querySelector('[data-sonde="lot7-aufteil"] input');
      if (!inp) return null;
      inp.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(inp, String(v));
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, t.prozent);
    if (!pz) return { ok: false, grund: `ligne ${t.baustelleVoll} : champ % absent`, detail };
    await warten(300);
    const pzRelu = await page.evaluate(() => { const i = document.querySelector('[data-sonde="lot7-aufteil"] input'); return i ? i.value : null; });
    detail.teile.push({ baustelle: w.relu, prozent: pzRelu });
    if (pzRelu !== String(t.prozent)) return { ok: false, grund: `ligne ${t.baustelleVoll} : le champ % relit « ${pzRelu} »`, detail };
  }
  const s = await knopfIn(page, F, "Speichern", { genau: true });
  if (!s.ok) return { ok: false, grund: `Speichern : ${s.grund}`, detail };
  return { ok: true, detail };
}

/** Les cartes de la liste « EIGENE KOSTEN » : titre (sans 💶), montant de
 *  la pastille, catégorie, date (ISO) et ligne de Verteilung ; plus le
 *  compteur de l'en-tête. */
export async function eigeneKostenLesen(page) {
  return page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const iso = (t) => { const m = /(\d{2})\.(\d{2})\.(\d{2,4})/.exec(t || ""); return m ? `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2]}-${m[1]}` : null; };
    const sek = [...document.querySelectorAll("section.sec")].find((s) => /^EIGENE KOSTEN \(\d+\)$/i.test(n((s.querySelector(".sec-t") || {}).innerText)));
    if (!sek) return { nb: null, karten: [] };
    const nb = Number((/\((\d+)\)/.exec(n((sek.querySelector(".sec-t") || {}).innerText)) || [])[1]);
    const karten = [...sek.querySelectorAll(".kf-item")].map((k) => {
      const z = [...k.querySelectorAll(".kf-item-z > span")].map((s) => n(s.innerText));
      return { titel: n((k.querySelector(".kf-item-t") || {}).innerText).replace(/^💶\s*/, ""), betrag: n((k.querySelector(".kf-chip") || {}).innerText),
        kategorie: z[0] || "", datum: iso(z.find((s) => s.startsWith("📅"))), wirkung: z[2] || "" };
    });
    return { nb: Number.isFinite(nb) ? nb : null, karten };
  });
}
