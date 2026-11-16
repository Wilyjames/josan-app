// ============================================================
//  V10 · R07 — A4 (declencheurs) : LES ECHEANCES SONT DES DECLENCHEURS
//  DATES, ET LE COMPTEUR COMPTE LE FAIT ENTIER (ETALON n256).
//
//  "Les echeances SONT des declencheurs dates : la machine a annees les
//  joue (60, 30, 7 jours, frontiere R17 pour ce que la cloche en dit) ;
//  le KPI compte le fait entier (n256)." Lecture du code AVANT tout
//  geste (dokumentStatus, verwaltung/logic.js l.49) : le seuil REEL est
//  UN seul cutover, Math.max(warnungTage) — pour [30,7] (WARNUNG_STANDARD,
//  seule valeur atteignable : le formulaire de creation d'un type
//  n'expose PAS warnungTage, verifie a la source, verwaltung/components/
//  VerwaltungBereich.jsx, DokumentTypen — form ne porte que
//  {name,kategorie,pflicht}) c'est 30. Le "60" du dossier n'a pas de
//  prise ici : il releve de la cloche (R17), frontiere nommee, jamais
//  testee par ce tick. Ce que CE tick prouve : le declencheur QUI EXISTE
//  reellement dans ce module (le seuil a 30 jours, DOKUMENT_STATUS
//  gueltig -> laeuft_ab -> abgelaufen) bascule EXACTEMENT a la bonne
//  date, et le compteur "LAEUFT DEMNAECHST AB (n)" (baldAb.length,
//  VerwaltungBereich.jsx l.116) reste TOUJOURS egal au nombre reel
//  d'elements listes en dessous — jamais une moitie du fait (n256).
//
//  Type jetable P-R07-A4-KETTE-PRUEFTYP (kategorie=sonstiges,
//  pflicht=false : AUCUN mitarbeiter ne doit tomber gesperrt, ce tick
//  ne mesure QUE l'echeancier, jamais le blocage — deja prouve par A5).
//  Candidat porteur : P-R01-BUERO (fixture permanente R01), un
//  exemplaire depose puis edite a travers quatre dates :
//    31j (gueltig, hors radar) -> 30j (laeuft_ab, jour EXACT du seuil)
//    -> 7j (laeuft_ab, Tage=7) -> -1j/hier (abgelaufen, "Tage ueberfaellig").
//
//  29.08 · LECON PAYEE DEUX FOIS (K-0297 seizieme main, puis ce tick) :
//  LÄUFT DEMNÄCHST AB est un radar PARTAGE par tous les Mitarbeiter/types
//  de la campagne, pas une donnee privee de ce banc. Sur un arbre ou
//  d'autres ticks ecrivent en meme temps, son total ABSOLU peut bouger
//  sans aucun geste d'ici (mesure : 1 -> 0 entre "avant" et le premier
//  depot, sans action de ce script qui l'explique). Comparer ce total a
//  sa valeur "avant" fait donc echouer le banc sur un fait qui ne le
//  concerne pas. Ce que A4/n256 verifie REELLEMENT — le compteur affiche
//  = le nombre d'items rendus, ET notre propre candidat porte le bon
//  libelle au bon seuil — ne depend PAS du total ambiant : c'est ce que
//  les etapes verifient desormais, plus aucune ne compare a "avant".
//
//  03.09.2026 — DEFAUTS DE L'INSTRUMENT REPARES DANS CE FICHIER (nuit des
//  agents : 245 defauts mesures, 73 graves, K-1452..K-1524 ; dossier des
//  regles K-1525 clos par K-1542) :
//   · le nettoyage (exemplaire + type jetable) vivait dans le SEUL fil
//     heureux. Une panne apres le depot laissait l'exemplaire ET le type
//     dans l'arbre partage — et le radar LAEUFT DEMNAECHST AB, qui est
//     PARTAGE (lecon du 29.08 ci-dessus), s'en trouvait fausse pour tous
//     les ticks suivants. Le sol se rend maintenant TOUJOURS, dans le
//     finally, et le rapport dit ce que le nettoyage de secours a fait.
//   · le rapport etait imprime dans le fil heureux ET dans le catch ; il
//     l'est une seule fois, dans le finally, APRES le nettoyage — sans
//     quoi la trace du nettoyage n'atteignait jamais la sortie standard.
//   · aucune date en dur ici : les quatre echeances se calculent a
//     l'horloge (isoDansNJours), comme l'exige le banc
//     v10.keine-sonde-friert-ein-datum-ein.
//
//  03.09.2026, MATIN — RELU CONTRE L'APP APRES LES 31 DECISIONS.
//  Les quatre faits sur lesquels ce tick repose ont ete reverifies dans
//  src/ ce matin, apres que les 15 agents d'implementation ont pose les
//  31 regles ; AUCUN n'a bouge :
//   · `WARNUNG_STANDARD = [30, 7]` (verwaltung/logic.js l.32) et le seuil
//     REEL `Math.max(...)` = 30 (l.54-55) ;
//   · `DOKUMENT_STATUS = ["unbefristet","gueltig","laeuft_ab","abgelaufen"]`
//     (l.48), et `dokumentStatus` rend "abgelaufen" des `tage < 0` (l.53) ;
//   · le formulaire de creation d'un type n'expose TOUJOURS pas
//     `warnungTage` — `setForm({ name, kategorie, pflicht })`
//     (VerwaltungBereich.jsx l.293, champs l.306/l.310) : 30 reste la
//     seule valeur atteignable a l'ecran ;
//   · le chip lit `StatusChip` (l.41-47) : `tt(st.label)` puis
//     ` · <n> Tage` en laeuft_ab et ` · <n> Tage überfällig` en
//     abgelaufen — exactement ce que cherchent les quatre etapes.
//
//  CE QUE Q28 NE CHANGE PAS ICI, ET QU'IL FAUT SAVOIR POUR NE PAS
//  REOUVRIR CE TICK POUR RIEN. La regle Q28 tranchee ce matin —
//  « gueltigBis sur les documents qui expirent », un document perime se
//  lit « abgelaufen » — a ete posee dans le DATENCENTER
//  (modules/datencenter/logic.js l.146/154/259/303/370, l'ecran
//  DokumentPruefung.jsx l.62/94-101/l.144). Elle donne au §12.2 une
//  peremption qu'il n'avait pas. Le module VERWALTUNG mesure ici, lui,
//  n'a pas de `gueltigBis` : sa peremption s'appelle `ablaufAm` et elle
//  existait deja. Deux surfaces voisines, un seul mot ; ce tick reste sur
//  `ablaufAm`, et c'est un tick du territoire datencenter qui doit
//  mesurer `gueltigBis` a l'ecran.
//
//  Usage : node scripts/v10/oeil/r07-a4-echeance-declencheur-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, text, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const TYP_NOM = "P-R07-A4-KETTE-PRUEFTYP";
const CANDIDAT = "P-R01-BUERO";

const rapport = { am: new Date().toISOString(), etapes: [] };

function bildSur(nom, page) { return bild(nom, page).catch((e) => { rapport["bild_echec_" + nom] = String((e && e.message) || e); }); }

function isoDansNJours(n) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
// Reproduit tag()/dateLabel() (src/lib/dates.js) tel qu'affiche a l'ecran.
function deDatum(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y.slice(2)}`;
}

async function lireStorage(page) {
  return page.evaluate(async (nomTyp, nomCible) => {
    const repV = await window.storage.get("state:verwaltung", true);
    const v = repV && repV.value ? JSON.parse(repV.value) : {};
    const repS = await window.storage.get("app:stammdaten", true);
    const s = repS && repS.value ? JSON.parse(repS.value) : {};
    const typ = (v.dokumentTypen || []).find((t) => t.name === nomTyp);
    const ma = (s.mitarbeiter || []).find((m) => m.name === nomCible);
    const docs = typ && ma ? (v.maDokumente || []).filter((d) => !d.deletedAt && d.mitarbeiterId === ma.id && d.typId === typ.id) : [];
    return {
      typPresent: !!typ, typPflicht: typ ? !!typ.pflicht : null,
      warnungTage: typ ? typ.warnungTage || null : null,
      maId: ma ? ma.id : null,
      exemplairesAnzahl: docs.length,
      exemplaire: docs[0] ? { ablaufAm: docs[0].ablaufAm, pruefStatus: docs[0].pruefung ? docs[0].pruefung.status : null } : null,
    };
  }, TYP_NOM, CANDIDAT);
}

async function lireEcran(page) {
  return page.evaluate((nomTyp, nomCible) => {
    const sec = (titreBit) => [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes(titreBit));
    const secGesperrt = sec("WER IST NICHT PLANBAR");
    const secBaldAb = sec("LÄUFT DEMNÄCHST AB");
    const gesperrtTitre = secGesperrt ? (secGesperrt.querySelector(".sec-t") || {}).innerText || "" : "";
    const baldAbTitre = secBaldAb ? (secBaldAb.querySelector(".sec-t") || {}).innerText || "" : "";
    const baldAbItems = secBaldAb ? [...secBaldAb.querySelectorAll(".kf-item")] : [];
    const candidatItems = baldAbItems.filter((it) => (it.innerText || "").includes(nomCible) && (it.innerText || "").includes(nomTyp));
    const nCompteur = (baldAbTitre.match(/\((\d+)\)/) || [])[1];
    return {
      gesperrt_titre: gesperrtTitre,
      gesperrt_total: (gesperrtTitre.match(/\((\d+)\)/) || [])[1] ? Number((gesperrtTitre.match(/\((\d+)\)/) || [])[1]) : null,
      baldab_titre: baldAbTitre,
      baldab_compteur: nCompteur != null ? Number(nCompteur) : null,
      baldab_items_reels: baldAbItems.length,
      candidat_present: candidatItems.length > 0,
      candidat_detail: candidatItems[0] ? candidatItems[0].innerText.replace(/\n/g, " · ") : null,
    };
  }, TYP_NOM, CANDIDAT);
}

async function creerTyp(page) {
  const okOuvrir = await klick("＋ Typ", { genau: true });
  if (!okOuvrir) throw new Error("clic '＋ Typ' a echoue");
  await stabil(page, { minMs: 300 });
  const nomOk = await page.evaluate((nom) => {
    const inp = [...document.querySelectorAll(".kf-item.blau input.inp")][0];
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, TYP_NOM);
  if (!nomOk) throw new Error("saisie du nom du type a echoue");
  const katOk = await page.evaluate(() => {
    const sel = [...document.querySelectorAll(".kf-item.blau select")][0];
    if (!sel) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, "sonstiges");
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  });
  if (!katOk) throw new Error("selection Kategorie 'sonstiges' a echoue");
  const saveOk = await klick("Speichern", { genau: true });
  if (!saveOk) throw new Error("clic 'Speichern' (creation type) a echoue");
  await stabil(page, { minMs: 400 });
}

async function supprimerTyp(page) {
  const clicOk = await page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    if (!sec) return false;
    const tr = [...sec.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
    if (!tr) return false;
    const btn = [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_NOM);
  if (!clicOk) throw new Error("bouton loeschen (type) introuvable");
  await stabil(page, { minMs: 400 });
  const confirmeOk = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
  if (!confirmeOk) throw new Error("clic sur le bouton de confirmation de suppression (type) impossible");
  await stabil(page, { minMs: 400 });
}

async function ouvrirUnterlagenkasten(page) {
  const ligneOk = await page.evaluate((nom) => {
    const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nom));
    if (!tr) return false;
    tr.click();
    return true;
  }, CANDIDAT);
  if (!ligneOk) throw new Error("ligne UEBERSICHT introuvable pour " + CANDIDAT);
  await stabil(page, { minMs: 400 });
}

async function deposerExemplaire(page, ablaufAm) {
  const okOuvrir = await klick("Dokument hinzufügen", { p: page });
  if (!okOuvrir) throw new Error("clic '+ Dokument hinzufuegen' a echoue");
  await stabil(page, { minMs: 300 });
  const typOk = await page.evaluate((typCible) => {
    const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => o.textContent.trim().startsWith(typCible)));
    if (!sel) return false;
    const opt = [...sel.options].find((o) => o.textContent.trim().startsWith(typCible));
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, TYP_NOM);
  if (!typOk) throw new Error("selection du Dokumenttyp a echoue");
  // ausgestelltAm loin dans le passe : les quatre echeances jouees (31j,
  // 30j, 7j, hier) doivent toutes rester >= ausgestelltAm (dokumentFehler,
  // logic.js — meme contrainte que r07-a3), sans quoi Speichern se tait
  // (form reste ouvert, aucune erreur) au lieu de sauver.
  const ausgestellt = isoDansNJours(-400);
  const datesOk = await page.evaluate((ausg, abl) => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[0], ausg); dates[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(dates[1], abl); dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, ausgestellt, ablaufAm);
  if (!datesOk) throw new Error("saisie des dates a echoue");
  const saveOk = await klick("Speichern", { p: page });
  if (!saveOk) throw new Error("clic 'Speichern' (depot) a echoue");
  await stabil(page, { minMs: 400 });
  const formEncoreOuvert = await page.evaluate(() => !!document.querySelector('input[type="date"]'));
  if (formEncoreOuvert) throw new Error("le formulaire de depot est reste ouvert apres Speichern");
}

/** Retrouve l'exemplaire par la date AFFICHEE actuelle et l'edite. */
async function editerExemplaire(page, ablaufActuelIso, nouvelAblaufAm) {
  const trouveOk = await page.evaluate((typCible, ablaufAAffiner) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible)
      .filter((it) => it.querySelector("button") && (it.innerText || "").includes(ablaufAAffiner));
    const item = items[0];
    if (!item) return false;
    const btn = [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "✎");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_NOM, deDatum(ablaufActuelIso));
  if (!trouveOk) throw new Error("crayon de l'exemplaire " + ablaufActuelIso + " introuvable (recherche par date affichee)");
  await stabil(page, { minMs: 300 });
  const dateOk = await page.evaluate((val) => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[1], val);
    dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    dates[1].dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, nouvelAblaufAm);
  if (!dateOk) throw new Error("champ Ablaufdatum (edition) introuvable");
  const saveOk = await klick("Speichern", { p: page });
  if (!saveOk) throw new Error("clic 'Speichern' (edition) a echoue");
  await stabil(page, { minMs: 400 });
  const formEncoreOuvert = await page.evaluate(() => !!document.querySelector('input[type="date"]'));
  if (formEncoreOuvert) throw new Error("le formulaire d'edition est reste ouvert apres Speichern");
}

async function supprimerExemplaire(page, ablaufActuelIso) {
  // Deux .kf-item portent ce texte : l'item du radar LAEUFT DEMNAECHST AB
  // (lecture seule, aucun bouton) ET la ligne reelle de l'Unterlagenkasten
  // (avec ses boutons) — filtrer par la PRESENCE d'un bouton avant le
  // texte, meme garde que editerExemplaire/A3 supprimerHistorique.
  const clicOk = await page.evaluate((typCible, ablaufAAffiner) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible)
      .filter((it) => it.querySelector("button") && (it.innerText || "").includes(ablaufAAffiner));
    const item = items[0];
    if (!item) return false;
    const btn = [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_NOM, deDatum(ablaufActuelIso));
  if (!clicOk) throw new Error("bouton loeschen de l'exemplaire introuvable");
  await stabil(page, { minMs: 400 });
  const confirmeOk = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
  if (!confirmeOk) throw new Error("clic sur le bouton de confirmation de suppression (exemplaire) impossible");
  await stabil(page, { minMs: 400 });
}

// 03.09.2026 — ce que la sonde POSE vit hors du fil heureux : le finally
// doit pouvoir le retirer meme si le tick meurt au milieu.
let page = null;
let typPose = false;
let exemplairePose = null; // ISO de l'echeance actuellement portee par l'exemplaire

try {
  page = await ecran();
  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  const okNav1 = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Befähigungen");
  if (!okNav1) throw new Error("navigation 'Dokumente & Scheine' a echoue");
  await stabil(page, { minMs: 400 });

  // -------- 0) ETAT AVANT (sonde jetable, jamais vue) --------
  const avantStorage = await lireStorage(page);
  if (avantStorage.typPresent) throw new Error(TYP_NOM + " existe deja — sonde non jetable");
  const avantEcran = await lireEcran(page);
  rapport.avant = { storage: avantStorage, ecran: avantEcran };
  if (avantEcran.baldab_compteur !== avantEcran.baldab_items_reels)
    throw new Error("AVANT tout geste, le compteur LAEUFT DEMNAECHST AB (" + avantEcran.baldab_compteur + ") ne correspond deja pas au nombre d'items rendus (" + avantEcran.baldab_items_reels + ") — hors scope de ce type jetable, mais a noter");
  rapport.etapes.push({ pas: "etat_avant", ok: true });

  // -------- 1) CREER LE TYPE JETABLE (pflicht=false) --------
  await creerTyp(page);
  typPose = true;
  const s1 = await lireStorage(page);
  rapport.apres_creation_type = s1;
  rapport.etapes.push({ pas: "type_cree", ok: s1.typPresent && !s1.typPflicht });

  await ouvrirUnterlagenkasten(page);

  // -------- 2) DEPOSER A 31 JOURS : GUELTIG, HORS RADAR --------
  const J31 = isoDansNJours(31);
  await deposerExemplaire(page, J31);
  exemplairePose = J31;
  await bildSur("r07-a4-01-depot-31j.jpeg", page);
  const e1 = await lireEcran(page);
  rapport.j31 = { ablaufAm: J31, ecran: e1 };
  rapport.etapes.push({ pas: "31j_gueltig_hors_radar", ok:
    !e1.candidat_present && e1.baldab_compteur === e1.baldab_items_reels });

  // -------- 3) EDITER A 30 JOURS EXACT : LE SEUIL, LAEUFT_AB --------
  const J30 = isoDansNJours(30);
  await editerExemplaire(page, J31, J30);
  exemplairePose = J30;
  await bildSur("r07-a4-02-edit-30j-seuil.jpeg", page);
  const e2 = await lireEcran(page);
  rapport.j30 = { ablaufAm: J30, ecran: e2 };
  rapport.etapes.push({ pas: "30j_seuil_exact_declenche", ok:
    e2.candidat_present && /läuft ab/i.test(e2.candidat_detail || "") && /\b30\s*Tage/i.test(e2.candidat_detail || "")
    && e2.baldab_compteur === e2.baldab_items_reels });

  // -------- 4) EDITER A 7 JOURS : TOUJOURS LAEUFT_AB, TAGE=7 --------
  const J7 = isoDansNJours(7);
  await editerExemplaire(page, J30, J7);
  exemplairePose = J7;
  await bildSur("r07-a4-03-edit-7j.jpeg", page);
  const e3 = await lireEcran(page);
  rapport.j7 = { ablaufAm: J7, ecran: e3 };
  rapport.etapes.push({ pas: "7j_laeuft_ab_tage_exact", ok:
    e3.candidat_present && /läuft ab/i.test(e3.candidat_detail || "") && /\b7\s*Tage\b(?!\s*ü)/i.test(e3.candidat_detail || "")
    && e3.baldab_compteur === e3.baldab_items_reels });

  // -------- 5) EDITER A HIER : ABGELAUFEN, TOUJOURS DANS LE RADAR --------
  const HIER = isoDansNJours(-1);
  await editerExemplaire(page, J7, HIER);
  exemplairePose = HIER;
  await bildSur("r07-a4-04-edit-hier-abgelaufen.jpeg", page);
  const e4 = await lireEcran(page);
  rapport.hier = { ablaufAm: HIER, ecran: e4 };
  rapport.etapes.push({ pas: "abgelaufen_toujours_dans_radar", ok:
    e4.candidat_present && /abgelaufen/i.test(e4.candidat_detail || "") && /\b1\s*Tage\s*überfällig/i.test(e4.candidat_detail || "")
    && e4.baldab_compteur === e4.baldab_items_reels });

  // -------- 6) DEBLOCAGE --------
  await supprimerExemplaire(page, HIER);
  exemplairePose = null;
  await bildSur("r07-a4-05-exemplaire-supprime.jpeg", page);
  await supprimerTyp(page);
  typPose = false;
  await bildSur("r07-a4-06-type-supprime.jpeg", page);

  // -------- 7) CONTRE-EPREUVE --------
  const finalStorage = await lireStorage(page);
  const finalEcran = await lireEcran(page);
  rapport.final = { storage: finalStorage, ecran: finalEcran };
  rapport.etapes.push({ pas: "contre_epreuve", ok:
    !finalStorage.typPresent && !finalEcran.candidat_present
    && finalEcran.baldab_compteur === finalEcran.baldab_items_reels });

  rapport.verdict = rapport.etapes.every((e) => e.ok) ? "VERT" : "A_EXAMINER";
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.verdict = "A_EXAMINER";
  process.exitCode = 1;
} finally {
  // 03.09.2026 — LE SOL SE REND TOUJOURS. Le type jetable et son exemplaire
  // sont visibles de TOUS les ticks (le radar LAEUFT DEMNAECHST AB est
  // partage) : les laisser derriere, c'est fausser les mesures des autres.
  // L'exemplaire d'abord (il vit DANS le type), le type ensuite.
  if (page && (exemplairePose || typPose)) {
    rapport.nettoyage_de_secours = {};
    try {
      if (exemplairePose) {
        await supprimerExemplaire(page, exemplairePose);
        rapport.nettoyage_de_secours.exemplaire = "supprime";
      }
    } catch (e2) { rapport.nettoyage_de_secours.exemplaire = "ECHEC — " + String((e2 && e2.message) || e2); }
    try {
      if (typPose) {
        const okNav = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Befähigungen");
        if (!okNav) throw new Error("retour a 'Dokumente & Scheine' impossible");
        await stabil(page, { minMs: 400 });
        await supprimerTyp(page);
        const s = await lireStorage(page);
        rapport.nettoyage_de_secours.typ = s.typPresent ? "ECHEC — encore au dossier" : "supprime";
      }
    } catch (e2) { rapport.nettoyage_de_secours.typ = "ECHEC — " + String((e2 && e2.message) || e2); }
  }
  rapport.erreurs_console = fehler.slice();
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A4-ECHEANCE-DECLENCHEUR.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  console.log(JSON.stringify(rapport, null, 2));
  await schliessen();
}
