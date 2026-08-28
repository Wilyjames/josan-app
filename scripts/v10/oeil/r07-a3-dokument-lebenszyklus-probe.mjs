// ============================================================
//  V10 · R07 — A3 : LE CYCLE DE VIE D'UN DOCUMENT, ETALON n180.
//
//  "Un document : depose, controle, expire, remplace (le n180 garde :
//  le remplace ne punit plus), supprime." Ce tick rejoue a l'ecran, en
//  PRODUCTION, la regle deja corrigee au code le 16.08 (logic.js
//  laeuftAbListe/maPlanbar, commentaire n180) : "on juge PAR TYPE, on
//  retient l'exemplaire dont la couverture va le PLUS LOIN — l'historique
//  n'a pas a punir — mais si les DEUX exemplaires sont perimes, c'est le
//  PLUS RECENT des deux qui parle, jamais silence total."
//
//  Candidat : P-R01-BUERO (fixture permanente R01, jamais touchee par ce
//  dossier). Type cible : "Arbeitserlaubnis" (Pflicht, valable 2031-12-31,
//  geprueft — R07-PREALABLE.json ; PAS medizinisch — le crayon d'edition
//  existe sur cet ecran, deja prouve par K-0097/r07-a2 sur un autre
//  candidat ; "Bahnarzt-Untersuchung" est ecarte ici : c'est un type
//  medizinisch, sans crayon sur CET ecran — K-0090 l'a montre).
//
//  Geste :
//    1) AVANT : planbar, absent de "WER IST NICHT PLANBAR" et de
//       "LAEUFT DEMNAECHST AB".
//    2) DEPOSER un 2e exemplaire du MEME type, un "historique" deja
//       perime (ausgestelltAm/ablaufAm bien avant aujourd'hui) — a cote
//       de l'exemplaire valable d'origine, jamais a sa place.
//    3) VERIFIER le silence : ni "WER IST NICHT PLANBAR" ni "LAEUFT
//       DEMNAECHST AB" ne citent le candidat — l'historique perime ne
//       punit pas tant qu'un exemplaire valable couvre.
//    4) VERIFIER l'Unterlagenkasten : les DEUX exemplaires du meme type
//       restent visibles distinctement (l'historique n'est pas efface,
//       juste tu).
//    5) EXPIRER l'exemplaire d'origine (edition du crayon), avec une
//       date PLUS RECENTE que l'historique depose en (2) — les deux
//       exemplaires sont desormais perimes.
//    6) VERIFIER l'alarme : le candidat apparait dans "WER IST NICHT
//       PLANBAR" ET dans "LAEUFT DEMNAECHST AB", et c'est la date DE
//       L'EXEMPLAIRE LE PLUS RECENT (celui edite en 5) qui est citee —
//       jamais celle de l'historique, plus ancien.
//    7) DEBLOCAGE : l'exemplaire d'origine restaure a sa valeur (meme
//       geste que 5), l'historique supprime (bouton loeschen, boite de
//       confirmation frage() sans mot a saisir — le contrat general,
//       different du gate DSGVO du medical).
//    8) CONTRE-EPREUVE : retour a l'etat AVANT (planbar, un seul
//       exemplaire, silence des deux radars).
//
//  Usage : node scripts/v10/oeil/r07-a3-dokument-lebenszyklus-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, text, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const CANDIDAT = "P-R01-BUERO";
const TYP_CIBLE = "Arbeitserlaubnis";
const ABLAUF_ORIGINAL = "2031-12-31";
const HIST_AUSGESTELLT = "2018-01-01";
const HIST_ABLAUF = "2019-06-01";       // historique, deja bien perime

const rapport = { am: new Date().toISOString(), etapes: [] };

function bildSur(nom, page) { return bild(nom, page).catch((e) => { rapport["bild_echec_" + nom] = String((e && e.message) || e); }); }

// Reproduit tag()/dateLabel() (src/lib/dates.js) : jour, mois, ANNEE SUR 2
// CHIFFRES, separes par des points — c'est ce que l'ecran affiche reellement
// ("⏳ bis: 01.06.26"), jamais l'annee sur 4 chiffres.
function deDatum(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y.slice(2)}`;
}

async function lireStorage(page) {
  return page.evaluate(async (nomCible, typCible) => {
    const repV = await window.storage.get("state:verwaltung", true);
    const v = repV && repV.value ? JSON.parse(repV.value) : {};
    const repS = await window.storage.get("app:stammdaten", true);
    const s = repS && repS.value ? JSON.parse(repS.value) : {};
    const ma = (s.mitarbeiter || []).find((m) => m.name === nomCible);
    const typById = new Map((v.dokumentTypen || []).map((t) => [t.id, t]));
    const typ = (v.dokumentTypen || []).find((t) => t.name === typCible);
    const docs = (v.maDokumente || []).filter((d) => !d.deletedAt && ma && d.mitarbeiterId === ma.id
      && (typById.get(d.typId) || {}).name === typCible);
    return {
      maId: ma ? ma.id : null,
      typId: typ ? typ.id : null,
      typKategorie: typ ? typ.kategorie : null,
      exemplairesAnzahl: docs.length,
      exemplaires: docs.map((d) => ({ id: d.id, ausgestelltAm: d.ausgestelltAm, ablaufAm: d.ablaufAm,
        pruefStatus: d.pruefung ? d.pruefung.status : null })),
    };
  }, CANDIDAT, TYP_CIBLE);
}

async function ouvrirUnterlagenkasten(page) {
  const ligneOk = await page.evaluate((nom) => {
    const tr = [...document.querySelectorAll("table.tbl tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nom));
    if (!tr) return false;
    tr.click();
    return true;
  }, CANDIDAT);
  if (!ligneOk) throw new Error("ligne UEBERSICHT introuvable pour " + CANDIDAT);
  await stabil(page, { minMs: 400 });
}

/** Depose un NOUVEL exemplaire du type cible (formulaire "+ Dokument hinzufuegen"). */
async function deposerExemplaire(page, ausgestelltAm, ablaufAm, notiz) {
  const okOuvrir = await klick("Dokument hinzufügen", { p: page });
  if (!okOuvrir) throw new Error("clic '+ Dokument hinzufuegen' a echoue");
  await stabil(page, { minMs: 300 });

  const typOk = await page.evaluate((typCible) => {
    const sel = [...document.querySelectorAll("select")].find((s) =>
      [...s.options].some((o) => o.textContent.trim().startsWith(typCible)));
    if (!sel) return false;
    const opt = [...sel.options].find((o) => o.textContent.trim().startsWith(typCible));
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, TYP_CIBLE);
  if (!typOk) throw new Error("selection du Dokumenttyp a echoue");

  const datesOk = await page.evaluate((ausg, abl) => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[0], ausg); dates[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(dates[1], abl); dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, ausgestelltAm, ablaufAm);
  if (!datesOk) throw new Error("saisie des dates a echoue");

  const notizOk = await page.evaluate((n) => {
    const inputs = [...document.querySelectorAll(".kf-item.blau input.inp")];
    const inp = inputs.find((i) => i.type !== "date");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, n);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, notiz);

  const saveOk = await klick("Speichern", { p: page });
  if (!saveOk) throw new Error("clic 'Speichern' (depot) a echoue");
  await stabil(page, { minMs: 400 });
  const formEncoreOuvert = await page.evaluate(() => !!document.querySelector('input[type="date"]'));
  if (formEncoreOuvert) throw new Error("le formulaire de depot est reste ouvert apres Speichern");
  return { notiz_saisie: notizOk };
}

/** Edite l'exemplaire dont l'ecran affiche ENCORE `ablaufActuel` (le DOM ne
 *  porte pas l'id du document — on retrouve l'item par la date affichee,
 *  qui reste unique tant que les deux exemplaires ont des echeances
 *  distinctes, verifie par construction dans ce scenario). */
async function editerExemplaire(page, ablaufActuel, nouvelAblaufAm) {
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
  }, TYP_CIBLE, deDatum(ablaufActuel));
  if (!trouveOk) throw new Error("crayon de l'exemplaire " + ablaufActuel + " introuvable (recherche par date affichee)");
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

async function lirePanneaux(page) {
  return page.evaluate((nom) => {
    const lire = (titreBit) => {
      const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes(titreBit));
      if (!sec) return { section_trouvee: false };
      const item = [...sec.querySelectorAll(".kf-item")].find((it) => (it.innerText || "").includes(nom));
      return { section_trouvee: true, candidat_liste: !!item,
        candidat_detail: item ? item.innerText.replace(/\n/g, " · ") : null };
    };
    return { nicht_planbar: lire("WER IST NICHT PLANBAR"), laeuft_ab: lire("LÄUFT DEMNÄCHST AB") };
  }, CANDIDAT);
}

async function lireKfListe(page) {
  return page.evaluate((typCible) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible);
    return items.map((it) => it.innerText.replace(/\n/g, " · "));
  }, TYP_CIBLE);
}

async function supprimerHistorique(page) {
  const clicOk = await page.evaluate((typCible, ablaufHist) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible)
      .filter((it) => (it.innerText || "").includes(ablaufHist));
    const item = items[0];
    if (!item) return false;
    const btn = [...item.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_CIBLE, deDatum(HIST_ABLAUF));
  if (!clicOk) throw new Error("bouton loeschen de l'historique introuvable");
  await stabil(page, { minMs: 400 });

  const boite = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    if (!modal) return null;
    const btnOk = [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    return { titre: (modal.querySelector(".modal-h b") || {}).innerText || null,
      texte: (modal.querySelector("p") || {}).innerText || null,
      exige_un_mot: !!modal.querySelector("input[placeholder]"),
      bouton_disponible: !!btnOk, bouton_desactive: btnOk ? btnOk.disabled : null };
  });
  rapport.boite_confirmation_suppression = boite;
  if (!boite || !boite.bouton_disponible) throw new Error("boite de confirmation de suppression introuvable");

  const confirmeOk = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
  if (!confirmeOk) throw new Error("clic sur le bouton de confirmation de suppression impossible");
  await stabil(page, { minMs: 400 });
}

try {
  const page = await ecran();
  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  // -------- 1) ETAT AVANT --------
  const avantStorage = await lireStorage(page);
  if (!avantStorage.maId) throw new Error(CANDIDAT + " introuvable dans app:stammdaten");
  if (avantStorage.exemplairesAnzahl !== 1 || (avantStorage.exemplaires[0] || {}).ablaufAm !== ABLAUF_ORIGINAL)
    throw new Error("etat de depart inattendu : " + JSON.stringify(avantStorage));
  if (avantStorage.typKategorie === "medizinisch")
    throw new Error(TYP_CIBLE + " est medizinisch — pas de crayon sur cet ecran, mauvais choix de type pour A3");
  rapport.avant_storage = avantStorage;
  const AUSGESTELLT_ORIGINAL = avantStorage.exemplaires[0].ausgestelltAm;

  const okNav1 = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Scheine");
  if (!okNav1) throw new Error("navigation 'Dokumente & Scheine' a echoue");
  await ouvrirUnterlagenkasten(page);
  await bildSur("r07-a3-01-avant.jpeg", page);
  const panneauxAvant = await lirePanneaux(page);
  rapport.panneaux_avant = panneauxAvant;
  if (panneauxAvant.nicht_planbar.candidat_liste || panneauxAvant.laeuft_ab.candidat_liste)
    throw new Error(CANDIDAT + " deja cite dans un radar avant tout geste");
  rapport.etapes.push({ pas: "etat_avant", ok: true });

  // -------- 2) DEPOSER L'HISTORIQUE (2e exemplaire, deja perime) --------
  await deposerExemplaire(page, HIST_AUSGESTELLT, HIST_ABLAUF, "R07 TEST A3 — historique perime");
  await bildSur("r07-a3-02-apres-depot-historique.jpeg", page);
  const apresDepotStorage = await lireStorage(page);
  rapport.apres_depot_storage = apresDepotStorage;
  rapport.etapes.push({ pas: "depot_historique", ok: apresDepotStorage.exemplairesAnzahl === 2 });

  // -------- 3) LE SILENCE : l'historique perime ne punit pas --------
  const panneauxApresDepot = await lirePanneaux(page);
  rapport.panneaux_apres_depot_historique = panneauxApresDepot;
  rapport.etapes.push({ pas: "silence_historique_seul", ok: !panneauxApresDepot.nicht_planbar.candidat_liste
    && !panneauxApresDepot.laeuft_ab.candidat_liste });

  // -------- 4) LES DEUX EXEMPLAIRES RESTENT VISIBLES DISTINCTEMENT --------
  const kfListeApresDepot = await lireKfListe(page);
  rapport.kf_liste_apres_depot = kfListeApresDepot;
  rapport.etapes.push({ pas: "deux_exemplaires_visibles", ok: kfListeApresDepot.length === 2
    && kfListeApresDepot.some((s) => /abgelaufen/i.test(s)) && kfListeApresDepot.some((s) => /gültig|unbefristet/i.test(s)) });

  // -------- 5) EXPIRER L'ORIGINAL, PLUS RECEMMENT QUE L'HISTORIQUE --------
  // Doit rester >= ausgestelltAm original (dokumentFehler, logic.js), et
  // posterieur a HIST_ABLAUF pour devenir "le plus recent" des deux perimes.
  const ABLAUF_ORIGINAL_EXPIRE = AUSGESTELLT_ORIGINAL && AUSGESTELLT_ORIGINAL > "2024-06-01" ? "2026-08-01" : "2024-06-01";
  rapport.ablauf_original_expire_choisi = ABLAUF_ORIGINAL_EXPIRE;
  await editerExemplaire(page, ABLAUF_ORIGINAL, ABLAUF_ORIGINAL_EXPIRE);
  await bildSur("r07-a3-03-original-expire.jpeg", page);
  const apresExpirationStorage = await lireStorage(page);
  rapport.apres_expiration_storage = apresExpirationStorage;
  rapport.etapes.push({ pas: "expiration_original", ok: apresExpirationStorage.exemplaires
    .some((d) => d.ablaufAm === ABLAUF_ORIGINAL_EXPIRE) });

  // -------- 6) L'ALARME, ET C'EST LE PLUS RECENT DES DEUX QUI PARLE --------
  const panneauxApresExpiration = await lirePanneaux(page);
  rapport.panneaux_apres_expiration_double = panneauxApresExpiration;
  const dateAffichee = deDatum(ABLAUF_ORIGINAL_EXPIRE);
  rapport.etapes.push({ pas: "alarme_double_perime", ok:
    panneauxApresExpiration.nicht_planbar.candidat_liste
    && panneauxApresExpiration.laeuft_ab.candidat_liste
    && (panneauxApresExpiration.laeuft_ab.candidat_detail || "").includes(dateAffichee) });
  await bildSur("r07-a3-04-alarme-double-perime.jpeg", page);

  // -------- 7) DEBLOCAGE : restaurer l'original, supprimer l'historique --------
  await editerExemplaire(page, ABLAUF_ORIGINAL_EXPIRE, ABLAUF_ORIGINAL);
  await bildSur("r07-a3-05-original-restaure.jpeg", page);
  await supprimerHistorique(page);
  await bildSur("r07-a3-06-historique-supprime.jpeg", page);

  // -------- 8) CONTRE-EPREUVE --------
  const finalStorage = await lireStorage(page);
  rapport.final_storage = finalStorage;
  const panneauxFinal = await lirePanneaux(page);
  rapport.panneaux_final = panneauxFinal;
  rapport.etapes.push({ pas: "contre_epreuve", ok:
    finalStorage.exemplairesAnzahl === 1
    && (finalStorage.exemplaires[0] || {}).ablaufAm === ABLAUF_ORIGINAL
    && !panneauxFinal.nicht_planbar.candidat_liste
    && !panneauxFinal.laeuft_ab.candidat_liste });

  rapport.verdict = rapport.etapes.every((e) => e.ok) ? "VERT" : "A_EXAMINER";
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A3-DOKUMENT-LEBENSZYKLUS.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  await schliessen();
}
