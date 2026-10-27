// ============================================================
//  V10 · R07 — A12 (LE TEMPS), suite de K-0380.
//
//  K-0380 a tente TEST 38/39 A12 (« elle juge les documents a la date
//  de la SCHICHT, pas a aujourd'hui », entree 165, confirme au code
//  src/modules/einsatzsteuerung/logic.js l.404) et s'est arrete NET sur
//  un manque d'INFRASTRUCTURE : le WeekPicker porte deja 17 semaines,
//  mais P-R08-BAUSTELLE (territoire tiers vette par K-0079/K-0097/
//  K-0104/K-0274/K-0284) n'a AUCUNE carte dans la semaine suivante —
//  et sortir de ce territoire pour une Baustelle reelle aurait quitte
//  la discipline etablie. K-0380 nommait sa propre suite : « (a) un
//  semis Woche/Kasten DEDIE a R07 (Woche future creee via 'Woche
//  anlegen' + un Kasten P-R07-* jetable dedans, jamais touche par un
//  autre dossier — geste de MESURE possible, non tente cette main
//  faute de temps) ».
//
//  CE SCRIPT LEVE CETTE LACUNE : la Woche future existe deja (17
//  options au WeekPicker, K-0380 l'a mesure) — il ne manquait qu'un
//  KASTEN dans cette semaine-la. Cree UNE FOIS (P-R07-A12-KASTEN, via
//  le slot vide « Baustelle hinzufugen » puis le champ Baustellen-Name),
//  il RESTE ensuite comme fixture de campagne (doctrine des Mitarbeiter-
//  test P-*, Wortlaut 174/175 : cree une fois, jamais touche par un
//  autre dossier, reutilisable). Le reste de la methode est IDENTIQUE
//  a r07-a12-datum-schicht-probe.mjs : document Arbeitserlaubnis de
//  P-R01-TZ80-OHNE-Z edite vers une echeance entre les deux Kasten,
//  Zuweisung tentee sur le Kasten d'aujourd'hui (P-R08-BAUSTELLE,
//  ACCEPTE attendu) puis sur le Kasten futur dedie (P-R07-A12-KASTEN,
//  REFUSE attendu).
//
//  ------------------------------------------------------------
//  03.09.2026 — ADAPTATION (tick oeil-30, apres les 32 agents de mesure
//  et les 45 agents de reparation du 02.09, registre K-1452..K-1542).
//  Les MEMES sept defauts d'INSTRUMENT que dans sa sonde jumelle
//  r07-a12-datum-schicht-probe.mjs, corriges de la meme main — aucun
//  n'etait un verdict sur l'app :
//
//   1. LE SOL N'ETAIT PAS RENDU. La restauration de l'ablaufAm vivait
//      dans le corps du `try` : la moindre erreur posterieure a
//      l'edition laissait le document de P-R01-TZ80-OHNE-Z PERIME en
//      production. Elle vit desormais dans le `finally`, gardee par un
//      drapeau.
//
//   2. CECITE DE LANGUE. Le refus etait lu sur "kann nicht eingeplant
//      werden" et son motif sur "abgelaufen" : les deux passent par
//      tt() (six langues, i18n.auto.js). Le refus se lit maintenant sur
//      "⛔ " + le NOM du candidat (App.jsx l.2732 : ni l'un ni l'autre
//      ne passe par tt()), le motif sur le nom du type de document
//      ("Arbeitserlaubnis", 0 occurrence dans i18n.auto.js). Meme cause
//      pour "+ Mitarbeiter", vise par sa classe `.btn-addp`.
//
//   3. LA SONDE POUVAIT MANGER UNE ZUWEISUNG REELLE : elle reutilisait
//      la premiere ligne du Kasten si elle existait — sur
//      P-R08-BAUSTELLE, un Kasten de production. Q25 (02.09) :
//      "+ Mitarbeiter" ne pre-remplit plus la ligne (la carte affiche
//      "(offen)") ; la sonde ajoute donc TOUJOURS la sienne, la vise par
//      son index et refuse de supprimer une ligne qui porte un autre nom.
//
//   4. LA DATE SE LISAIT DANS UN TEXTE LOCALISE. `.wm-range` est rendu
//      par `toLocaleDateString(activeLocale())` (App.jsx l.2084/2098) :
//      "01.09 – 07.09.2026" en allemand, "01/09 – …" en francais,
//      "09/01 – …" en anglais (MOIS EN PREMIER). Le gabarit
//      `/(\d{2})\.(\d{2})/` n'y voyait rien hors allemand, ou pire y
//      lisait le mois pour le jour. La date se calcule desormais A
//      L'HORLOGE et se VERIFIE contre les sept `.wm-n` affiches : aucune
//      date en dur, et un WeekPicker qui n'aurait pas bouge se DIT.
//
//   5. `assurerKastenDedie` CLIQUAIT UN SLOT SANS SAVOIR LEQUEL, et un
//      filtre de recherche encore pose masque TOUS les `.wm-slot`
//      (`hasFilter`, App.jsx l.2133) : la creation echouait alors sur
//      "aucun slot trouve" sans dire pourquoi. La recherche est fermee
//      avant, le slot est choisi dans une colonne NOMMEE (mardi, pour
//      qu'il ne tombe jamais sur un jour deja plein), et son jour est
//      rapporte.
//
//   6. LE KASTEN DEDIE EST UNE FIXTURE : creation IDEMPOTENTE, jamais
//      supprimee — et la sonde le RE-LIT apres creation au lieu de
//      supposer qu'il est la.
//
//   7. Les navigations `klick("PLANUNG") && klick("Wochenplan")` jetaient
//      leur resultat, et le dossier du rapport n'etait pas cree.
//
//  RESTE VRAI ET INCHANGE : ABLAUF_ORIGINAL est une CONSTANTE SOLL
//  canonique, pas un "avant" lu localement (K-0475/n431).
//
//  Usage : node scripts/v10/oeil/r07-a12-kasten-dedie-probe.mjs
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, text, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const CANDIDAT = "P-R01-TZ80-OHNE-Z";
const TYP_CIBLE = "Arbeitserlaubnis";
const ABLAUF_ORIGINAL = "2031-12-31";
const BAUSTELLE_AUJOURDHUI = "P-R08-BAUSTELLE";
const KASTEN_FUTUR = "P-R07-A12-KASTEN";
// Le slot se prend dans une colonne NOMMEE : 1 = mardi (lundi=0). Un jour
// choisi au hasard tombe tot ou tard sur une colonne deja pleine — et
// `.wm-slot` n'y est plus rendu (App.jsx l.2133 : trois cartes suffisent).
const COLONNE_SLOT = 1;

// sperrText (logic.js l.440-445) rend « <typName> (<etat>) ». Le typName est
// une DONNEE (elle traverse tt() intacte) ; l'etat, lui, est traduit. Les six
// rendus de "abgelaufen" servent de confirmation, jamais de seul juge.
const ABGELAUFEN_6 = ["abgelaufen", "expiré", "expired", "süresi doldu", "wygasło", "expirat"];

const rapport = { am: new Date().toISOString(), etapes: [] };

async function bildSur(nom, page) {
  try { await bild(nom, page); } catch (e) { rapport["bild_echec_" + nom] = String((e && e.message) || e); }
}

// ---------- LE TEMPS SE LIT A L'HORLOGE, JAMAIS DANS UN TEXTE ----------
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Lundi de la semaine courante (+ offset semaines), a l'horloge du poste.
 *  L'app calcule ses colonnes de la meme facon (`isoDay`/`todayISO`,
 *  App.jsx l.2107), en heure LOCALE — donc pas d'UTC ici. */
function montagIso(offsetWochen = 0) {
  const d = new Date();
  const depuisLundi = (d.getDay() + 6) % 7;
  d.setHours(12, 0, 0, 0);                       // a l'abri des sauts d'heure
  d.setDate(d.getDate() - depuisLundi + offsetWochen * 7);
  return iso(d);
}

function plusJours(isoTag, n) {
  const [a, m, j] = isoTag.split("-").map(Number);
  const d = new Date(a, m - 1, j, 12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return iso(d);
}

async function grilleLesen(page, nomCarte) {
  return page.evaluate((nom) => {
    const cols = [...document.querySelectorAll(".wm-col")];
    const tage = cols.map((c) => {
      const n = (c.querySelector(".wm-dh .wm-n") || {}).innerText;
      return n ? Number(n) : null;
    });
    let idx = -1;
    for (let i = 0; i < cols.length; i++) {
      if ([...cols[i].querySelectorAll(".wm-card")].some((c) => (c.innerText || "").includes(nom))) { idx = i; break; }
    }
    return { tage, index_carte: idx, colonnes: cols.length, heute_spalte: cols.findIndex((c) => c.classList.contains("today")) };
  }, nomCarte);
}

/** Date ISO du Kasten `nomCarte` dans la semaine affichee, DEDUITE DE
 *  L'HORLOGE et VERIFIEE contre les numeros de jour rendus. Un ecart entre
 *  l'horloge et l'ecran n'est pas avale : il sort dans le rapport, pour
 *  qu'un WeekPicker fige (famille K-1417) se voie. */
async function dateKastenIso(page, nomCarte, offsetWochen) {
  const g = await grilleLesen(page, nomCarte);
  const lundi = montagIso(offsetWochen);
  const attendus = Array.from({ length: g.colonnes }, (_, i) => Number(plusJours(lundi, i).slice(8, 10)));
  const coherent = g.tage.length === attendus.length && g.tage.every((t, i) => t === attendus[i]);
  if (!coherent) return { iso: null, grille: g, attendus, coherent, motif: "la semaine affichee ne correspond pas a l'horloge (offset " + offsetWochen + ")" };
  if (g.index_carte < 0) return { iso: null, grille: g, coherent, motif: "aucune carte « " + nomCarte + " » dans la semaine affichee" };
  return { iso: plusJours(lundi, g.index_carte), grille: g, coherent, motif: null };
}

async function lireStorage(page) {
  return page.evaluate(async (nomCible, typCible) => {
    const repV = await window.storage.get("state:verwaltung", true);
    const v = repV && repV.value ? JSON.parse(repV.value) : {};
    const repS = await window.storage.get("app:stammdaten", true);
    const s = repS && repS.value ? JSON.parse(repS.value) : {};
    const ma = (s.mitarbeiter || []).find((m) => m.name === nomCible);
    const typById = new Map((v.dokumentTypen || []).map((t) => [t.id, t]));
    const dok = (v.maDokumente || []).find((d) => !d.deletedAt && ma && d.mitarbeiterId === ma.id
      && (typById.get(d.typId) || {}).name === typCible);
    return {
      maId: ma ? ma.id : null,
      dokId: dok ? dok.id : null,
      ablaufAm: dok ? dok.ablaufAm : null,
      pruefStatus: dok && dok.pruefung ? dok.pruefung.status : null,
    };
  }, CANDIDAT, TYP_CIBLE);
}

async function allerDokumente(page) {
  const ok = await klick("PERSONAL & KOSTEN", { p: page }) && await klick("Dokumente & Befähigungen", { p: page });
  if (!ok) throw new Error("navigation 'Dokumente & Scheine' a echoue");
  await stabil(page, { minMs: 400 });
}

async function allerWochenplan(page) {
  const ok = await klick("PLANUNG", { p: page }) && await klick("Wochenplan", { p: page });
  if (!ok) throw new Error("navigation 'Wochenplan' a echoue");
  await stabil(page, { minMs: 400 });
}

async function editerAblaufAm(page, nouvelleDate) {
  const ligneOk = await page.evaluate((nom) => {
    const tr = [...document.querySelectorAll("table.tbl tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nom));
    if (!tr) return false;
    tr.click();
    return true;
  }, CANDIDAT);
  if (!ligneOk) throw new Error("ligne UEBERSICHT introuvable pour " + CANDIDAT);
  await stabil(page, { minMs: 400 });

  const crayonOk = await page.evaluate((typCible) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => ((it.querySelector(".kf-item-t") || {}).innerText || "").includes(typCible))
      .filter((it) => it.querySelector("button"));
    const item = items[0];
    if (!item) return false;
    const btn = [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "✎");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_CIBLE);
  if (!crayonOk) throw new Error("crayon d'edition introuvable pour " + TYP_CIBLE);
  await stabil(page, { minMs: 300 });

  const dateOk = await page.evaluate((val) => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[1], val);
    dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    dates[1].dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, nouvelleDate);
  if (!dateOk) throw new Error("champ Ablaufdatum introuvable dans le formulaire d'edition");

  const saveOk = await klick("Speichern", { p: page });
  if (!saveOk) throw new Error("clic 'Speichern' a echoue");
  await stabil(page, { minMs: 400 });
  const formEncoreOuvert = await page.evaluate(() => !!document.querySelector('input[type="date"]'));
  if (formEncoreOuvert) throw new Error("le formulaire d'edition est reste ouvert apres Speichern");
}

async function lireWeekPicker(page) {
  return page.evaluate(() => {
    const boutons = [...document.querySelectorAll("button")].filter((b) => ["‹", "›"].includes((b.innerText || "").trim()));
    const suivant = boutons.find((b) => (b.innerText || "").trim() === "›");
    const precedent = boutons.find((b) => (b.innerText || "").trim() === "‹");
    const conteneur = suivant ? suivant.parentElement : null;
    const sel = conteneur ? conteneur.querySelector("select") : null;
    return {
      options_total: sel ? sel.options.length : null,
      index_actuel: sel ? sel.selectedIndex : null,
      option_actuelle_texte: sel ? (sel.options[sel.selectedIndex] || {}).textContent : null,
      bouton_suivant_present: !!suivant,
      bouton_suivant_disabled: suivant ? !!suivant.disabled : null,
      bouton_precedent_disabled: precedent ? !!precedent.disabled : null,
    };
  });
}

async function cliquerSemaine(page, sens) {
  const fleche = sens === "suivant" ? "›" : "‹";
  const ok = await page.evaluate((f) => {
    const btn = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === f && !b.disabled);
    if (!btn) return false;
    btn.click();
    return true;
  }, fleche);
  await stabil(page, { minMs: 500 });
  return ok;
}

async function ouvrirKastenBaustelle(page, nomBaustelle) {
  const okSearch = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", nomBaustelle);
  if (!okSearch) throw new Error("champ de recherche Baustelle introuvable");
  await stabil(page, { minMs: 600 });
  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click();
    return true;
  }, nomBaustelle);
  if (!ouverte) return false;
  await stabil(page, { minMs: 400 });
  return true;
}

/** Le filtre de recherche est une ECRITURE D'ECRAN — il se rend. Tant qu'il
 *  est pose, `hasFilter` masque les `.wm-slot` et la grille ne montre plus la
 *  semaine, seulement ses correspondances. */
async function fermerRecherche(page) {
  await page.evaluate((placeholderBit) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp || !inp.value) return;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, "");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, "Suchen — Baustelle");
  await stabil(page, { minMs: 300 });
}

/** Cree le Kasten dedie P-R07-A12-KASTEN dans la semaine COURANTE du
 *  WeekPicker s'il n'existe pas deja — via le slot vide « Baustelle
 *  hinzufugen » (onAddDay) puis le champ inline Baustellen-Name
 *  (k2-name, StabilesFeld). Fixture PERMANENTE : jamais supprimee.
 *  03.09 : la recherche est fermee d'abord (un filtre pose masque TOUS les
 *  slots), et le slot est pris dans une colonne NOMMEE — un slot au hasard
 *  posait le Kasten un jour different a chaque rejeu. */
async function assurerKastenDedie(page) {
  await fermerRecherche(page);
  const dejaLa = await page.evaluate((nom) =>
    [...document.querySelectorAll(".wm-card")].some((c) => (c.innerText || "").includes(nom)), KASTEN_FUTUR);
  if (dejaLa) return { cree: false, deja_present: true };

  const slot = await page.evaluate((colIdx) => {
    const cols = [...document.querySelectorAll(".wm-col")];
    // la colonne voulue d'abord ; a defaut, la premiere colonne qui en porte un
    const col = (cols[colIdx] && cols[colIdx].querySelector(".wm-slot")) ? cols[colIdx]
      : cols.find((c) => c.querySelector(".wm-slot"));
    if (!col) return { ok: false, motif: "aucune colonne ne porte de slot « Baustelle hinzufugen »" };
    col.querySelector(".wm-slot").click();
    return { ok: true, colonne: cols.indexOf(col), jour_affiche: (col.querySelector(".wm-dh .wm-n") || {}).innerText || null };
  }, COLONNE_SLOT);
  if (!slot.ok) throw new Error(slot.motif + " (un filtre de recherche encore pose les masquerait tous — il a ete ferme)");
  await stabil(page, { minMs: 500 });

  const nameOk = await page.evaluate((titel) => {
    const el = document.querySelector(".k2-name");
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(el, titel);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.blur();
    return true;
  }, KASTEN_FUTUR);
  if (!nameOk) throw new Error("champ Baustellen-Name (.k2-name) introuvable apres creation du slot");
  await stabil(page, { minMs: 600 });

  const fermeOk = await page.evaluate(() => {
    const btn = document.querySelector(".k2-close");
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (fermeOk) await stabil(page, { minMs: 400 });

  // On ne SUPPOSE pas que le Kasten est la : on le relit.
  const visible = await page.evaluate((nom) =>
    [...document.querySelectorAll(".wm-card")].some((c) => (c.innerText || "").includes(nom)), KASTEN_FUTUR);
  if (!visible) throw new Error("le Kasten " + KASTEN_FUTUR + " n'apparait pas dans la grille apres sa creation");
  return { cree: true, deja_present: false, colonne: slot.colonne, jour_affiche: slot.jour_affiche, detail_referme: fermeOk };
}

// LES LIGNES DU KASTEN. La colonne `gemeldet` est le PREMIER
// input[list=k2-manames] de la ligne ; `abgerechnet` est le second (App.jsx
// l.3954/3955) — les confondre ferait ecrire dans la mauvaise colonne. Le
// selecteur est repete dans chaque `page.evaluate` : il vit DANS la page, et
// un `eval` de source serialisee serait un tour de passe-passe.

/** Q25 (02.09) : « + Mitarbeiter » ne pre-remplit plus la ligne — la carte
 *  affiche « (offen) ». La sonde AJOUTE donc sa propre ligne et ne reutilise
 *  JAMAIS une ligne deja posee : P-R08-BAUSTELLE est un Kasten de
 *  production, ses Zuweisungen appartiennent a l'app. */
async function tenterZuweisung(page) {
  const avant = await page.evaluate(() => [...document.querySelectorAll("#k2-detail tr")]
    .filter((tr) => tr.querySelector('input[list="k2-manames"]')).length);
  const ajout = await page.evaluate(() => {
    const b = document.querySelector("#k2-detail button.btn-addp");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!ajout) throw new Error("bouton '+ Mitarbeiter' (#k2-detail button.btn-addp) introuvable");
  await stabil(page, { minMs: 500 });

  const pose = await page.evaluate((nom, nAvant) => {
    const lignes = [...document.querySelectorAll("#k2-detail tr")]
      .map((tr) => ({ tr, champ: tr.querySelector('input[list="k2-manames"]') })).filter((x) => x.champ);
    if (lignes.length <= nAvant) return { ok: false, motif: "aucune ligne neuve apres '+ Mitarbeiter'" };
    const idx = lignes.length - 1;                 // la ligne neuve, et elle est VIDE (Q25)
    const champ = lignes[idx].champ;
    if ((champ.value || "").trim()) return { ok: false, motif: "la ligne neuve n'est pas vide : " + champ.value, index: idx };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(champ, nom);
    champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, index: idx };
  }, CANDIDAT, avant);
  if (!pose.ok) throw new Error("pose du nom impossible : " + pose.motif);
  await stabil(page, { minMs: 500 });

  const valeurRestee = await page.evaluate((idx) => {
    const lignes = [...document.querySelectorAll("#k2-detail tr")]
      .map((tr) => ({ tr, champ: tr.querySelector('input[list="k2-manames"]') })).filter((x) => x.champ);
    return lignes[idx] ? (lignes[idx].champ.value || null) : null;
  }, pose.index);

  const t = await text(page);
  // ⛔ et le NOM ne passent pas par tt() (App.jsx l.2732) : c'est le seul
  // ancrage qui tienne dans les six langues.
  const marqueur = "⛔ " + CANDIDAT;
  const toastRefus = t.includes(marqueur);
  const extrait = toastRefus ? (t.split("\n").find((l) => l.includes(marqueur)) || null) : null;
  return {
    index_ligne: pose.index, valeur_apres_saisie: valeurRestee,
    accepte: valeurRestee === CANDIDAT, toast_refus_vu: toastRefus, toast_extrait: extrait,
    motif_nomme_le_document: !!extrait && extrait.includes(TYP_CIBLE),
    motif_dit_abgelaufen: !!extrait && ABGELAUFEN_6.some((w) => extrait.toLowerCase().includes(w.toLowerCase())),
  };
}

/** Ne supprime QUE la ligne que la sonde a posee, et seulement si elle porte
 *  encore son nom (ou rien). Une ligne qui porte quelqu'un d'autre n'est pas
 *  a nous : on la LAISSE et on le dit. */
async function nettoyerLigne(page, index) {
  const r = await page.evaluate((idx, nom) => {
    const lignes = [...document.querySelectorAll("#k2-detail tr")]
      .map((tr) => ({ tr, champ: tr.querySelector('input[list="k2-manames"]') })).filter((x) => x.champ);
    const l = lignes[idx];
    if (!l) return { supprime: false, motif: "ligne " + idx + " absente" };
    const v = (l.champ.value || "").trim();
    if (v && v !== nom) return { supprime: false, motif: "la ligne porte « " + v + " » — pas a nous, laissee en place" };
    const bouton = l.tr.querySelector(".edp-del");
    if (!bouton) return { supprime: false, motif: "bouton de suppression absent (ecran en lecture seule ?)" };
    bouton.click();
    return { supprime: true, motif: null };
  }, index, CANDIDAT);
  await stabil(page, { minMs: 400 });
  return r;
}

let page = null;
let ablaufPose = false;             // une ecriture faite et pas encore rendue
const lignesEnSuspens = [];

try {
  page = await ecran();
  // La coquille de l'app se lit par sa STRUCTURE : "Mein Konto"/"Showroom"
  // passent par tt() (six langues) — nav.side-nav, non (gemeinsam.mjs).
  rapport.session_ok = await page.evaluate(() => !!document.querySelector("nav.side-nav"));
  if (!rapport.session_ok) throw new Error("la coquille de l'app (nav.side-nav) n'est pas rendue — session absente");

  await allerWochenplan(page);
  await fermerRecherche(page);

  const auj = await dateKastenIso(page, BAUSTELLE_AUJOURDHUI, 0);
  rapport.kasten_aujourdhui = auj;
  const dateAujourdhui = auj.iso;
  if (!dateAujourdhui) throw new Error(BAUSTELLE_AUJOURDHUI + " : " + auj.motif);
  const wpAvant = await lireWeekPicker(page);
  rapport.week_picker_avant = wpAvant;
  if (!wpAvant.bouton_suivant_present || wpAvant.bouton_suivant_disabled)
    throw new Error("le WeekPicker ne permet plus d'avancer — infrastructure toujours insuffisante");

  if (!await cliquerSemaine(page, "suivant")) throw new Error("clic '›' (semaine suivante) a echoue");
  rapport.week_picker_semaine_future = await lireWeekPicker(page);

  rapport.kasten_dedie = await assurerKastenDedie(page);
  await bildSur("r07-a12-kd-00-kasten-cree.jpeg", page);

  const fut = await dateKastenIso(page, KASTEN_FUTUR, 1);
  rapport.kasten_futur = fut;
  const dateFutureIso = fut.iso;
  if (!dateFutureIso || dateFutureIso === dateAujourdhui)
    throw new Error("date du Kasten dedie illisible ou identique a aujourd'hui — " + (fut.motif || dateFutureIso));

  // -------- ETAT AVANT --------
  const avantStorage = await lireStorage(page);
  if (!avantStorage.maId) throw new Error(CANDIDAT + " introuvable dans app:stammdaten");
  if (avantStorage.ablaufAm !== ABLAUF_ORIGINAL)
    throw new Error("etat de depart inattendu : ablaufAm=" + avantStorage.ablaufAm + " (attendu " + ABLAUF_ORIGINAL + ")");
  rapport.avant_storage = avantStorage;
  rapport.etapes.push({ pas: "etat_avant", ok: true });

  // L'echeance se calcule sur les DEUX dates lues, jamais en dur.
  const ecart = Math.round((new Date(dateFutureIso + "T12:00:00") - new Date(dateAujourdhui + "T12:00:00")) / 86400000);
  if (ecart < 2) throw new Error("les deux Kasten sont trop proches (" + ecart + " j) pour loger une echeance entre eux");
  const ABLAUF_ENTRE_DEUX = plusJours(dateAujourdhui, Math.floor(ecart / 2));
  rapport.ablauf_entre_deux = ABLAUF_ENTRE_DEUX;
  if (!(ABLAUF_ENTRE_DEUX > dateAujourdhui && ABLAUF_ENTRE_DEUX < dateFutureIso))
    throw new Error("l'echeance calculee n'est pas strictement entre les deux Kasten : " + ABLAUF_ENTRE_DEUX);

  await allerDokumente(page);
  await editerAblaufAm(page, ABLAUF_ENTRE_DEUX);
  ablaufPose = true;                              // a partir d'ici, le sol se doit
  await bildSur("r07-a12-kd-01-apres-edition.jpeg", page);
  const apresEdition = await lireStorage(page);
  rapport.apres_edition_storage = apresEdition;
  rapport.etapes.push({ pas: "edition_ablaufAm_entre_deux", ok: apresEdition.ablaufAm === ABLAUF_ENTRE_DEUX && apresEdition.pruefStatus === "geprueft" });

  // -------- KASTEN D'AUJOURD'HUI : document encore valable -> ACCEPTE attendu --------
  await allerWochenplan(page);
  await fermerRecherche(page);
  const wpRetour = await lireWeekPicker(page);
  if ((wpRetour.index_actuel || 0) > (wpAvant.index_actuel || 0)) await cliquerSemaine(page, "precedent");
  const ouvert1 = await ouvrirKastenBaustelle(page, BAUSTELLE_AUJOURDHUI);
  if (!ouvert1) throw new Error("impossible d'ouvrir " + BAUSTELLE_AUJOURDHUI + " (semaine du jour)");
  const tentativeAujourdhui = await tenterZuweisung(page);
  lignesEnSuspens.push({ kasten: BAUSTELLE_AUJOURDHUI, semaine: "jour", index: tentativeAujourdhui.index_ligne });
  rapport.tentative_kasten_aujourdhui = tentativeAujourdhui;
  await bildSur("r07-a12-kd-02-tentative-aujourdhui.jpeg", page);
  rapport.etapes.push({ pas: "zuweisung_kasten_aujourdhui_acceptee", ok: tentativeAujourdhui.accepte && !tentativeAujourdhui.toast_refus_vu });
  rapport.nettoyage_ligne_aujourdhui = await nettoyerLigne(page, tentativeAujourdhui.index_ligne);
  if (rapport.nettoyage_ligne_aujourdhui.supprime) lignesEnSuspens.pop();
  await fermerRecherche(page);

  // -------- KASTEN FUTUR DEDIE : document perime a CETTE date -> REFUS attendu --------
  if (!await cliquerSemaine(page, "suivant")) throw new Error("clic '›' (semaine suivante) a echoue");
  rapport.date_future_reconfirmee = await dateKastenIso(page, KASTEN_FUTUR, 1);
  const ouvert2 = await ouvrirKastenBaustelle(page, KASTEN_FUTUR);
  if (!ouvert2) throw new Error("impossible d'ouvrir " + KASTEN_FUTUR + " (semaine future)");
  const tentativeFuture = await tenterZuweisung(page);
  lignesEnSuspens.push({ kasten: KASTEN_FUTUR, semaine: "future", index: tentativeFuture.index_ligne });
  rapport.tentative_kasten_futur = tentativeFuture;
  await bildSur("r07-a12-kd-03-tentative-futur.jpeg", page);
  rapport.etapes.push({ pas: "zuweisung_kasten_futur_refusee",
    ok: !tentativeFuture.accepte && tentativeFuture.toast_refus_vu && tentativeFuture.motif_nomme_le_document });
  rapport.nettoyage_ligne_future = await nettoyerLigne(page, tentativeFuture.index_ligne);
  if (rapport.nettoyage_ligne_future.supprime) lignesEnSuspens.pop();
  await fermerRecherche(page);
  await cliquerSemaine(page, "precedent");

  rapport.verdict = rapport.etapes.every((e) => e.ok) ? "VERT" : "A_EXAMINER";
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  process.exitCode = 1;
} finally {
  // ---------- LE SOL SE REND, TOUJOURS (03.09) ----------
  if (ablaufPose && page) {
    try {
      await fermerRecherche(page);
      await allerDokumente(page);
      await editerAblaufAm(page, ABLAUF_ORIGINAL);
      const finalStorage = await lireStorage(page);
      rapport.final_storage = finalStorage;
      const rendu = finalStorage.ablaufAm === ABLAUF_ORIGINAL;
      rapport.etapes.push({ pas: "restauration_ablaufAm", ok: rendu && finalStorage.pruefStatus === "geprueft" });
      await bildSur("r07-a12-kd-04-restauration.jpeg", page);
      if (!rendu) rapport.verdict = "SOL_NON_RENDU";
    } catch (e2) {
      rapport.restauration_echouee = String((e2 && e2.message) || e2);
      rapport.verdict = "SOL_NON_RENDU";
      rapport.a_faire_a_la_main = CANDIDAT + " · " + TYP_CIBLE + " · ablaufAm doit revenir a " + ABLAUF_ORIGINAL;
      process.exitCode = 1;
    }
  }
  if (lignesEnSuspens.length) rapport.lignes_zuweisung_non_nettoyees = lignesEnSuspens;
  rapport.erreurs_console = fehler.slice();
  const dossier = join(repo, "docs", "AUTOPILOT", "V10");
  try { mkdirSync(dossier, { recursive: true }); } catch (e3) { rapport.dossier_rapport = String((e3 && e3.message) || e3); }
  writeFileSync(join(dossier, "R07-A12-KASTEN-DEDIE.json"), JSON.stringify(rapport, null, 1), "utf8");
  console.log(JSON.stringify(rapport, null, 2));
  await schliessen();
}
