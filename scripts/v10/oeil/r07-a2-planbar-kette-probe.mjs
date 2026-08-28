// ============================================================
//  V10 · R07 — A2 : LE CHIFFRE "WER IST NICHT PLANBAR" SUIVI DE BOUT EN BOUT.
//
//  Entree 165 (la chaine documents Pflicht -> planbarkeit -> refus a la
//  Zuweisung), volet A2 de la batterie du dossier R07 : "les documents
//  d'un homme, ses motifs un a un, le refus du planning, le deblocage,
//  le compteur qui redescend." Joue entierement, en PRODUCTION, avec le
//  pilote officiel (fahrer.mjs) :
//    1) etat AVANT : P-R01-TZ80-OHNE-Z (fixture permanente R01, jamais
//       touchee ailleurs par ce dossier) planbar, "WER IST NICHT PLANBAR"
//       ne le liste pas ;
//    2) BLOQUE : son document "Arbeitserlaubnis" (Pflicht) edite a
//       l'ecran (ablaufAm -> 2026-06-01, la seule chose qui change ; la
//       pruefung "geprueft" reste intacte, dokumentSpeichern ne la touche
//       pas quand le formulaire ne la porte pas) ;
//    3) l'ECRAN releve le motif un a un : le candidat apparait dans
//       "WER IST NICHT PLANBAR", le compteur +1, le motif "(abgelaufen)" ;
//    4) le REFUS A L'ECRITURE : sur le Kasten Samstag deja etabli de
//       P-R08-BAUSTELLE (reutilise, meme discipline que K-0079/K-0083),
//       le nom ecrit dans gemeldet est REFUSE, toast cite le meme motif,
//       le champ revient vide (rien ecrit au state) ;
//    5) le DEBLOCAGE : le document restaure (ablaufAm -> 2031-12-31,
//       exactement la valeur d'origine, R07-PREALABLE.json) ;
//    6) le COMPTEUR REDESCEND : le candidat sort de "WER IST NICHT
//       PLANBAR", et la MEME ecriture, rejouee, est ACCEPTEE cette fois.
//  Nettoyage a chaque etape (ligne .edp-del supprimee), sol P-R08-
//  BAUSTELLE reverifie identique a la fin.
//
//  Usage : node scripts/v10/oeil/r07-a2-planbar-kette-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, text, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const CANDIDAT = "P-R01-TZ80-OHNE-Z";
const TYP_CIBLE = "Arbeitserlaubnis";
const ABLAUF_ORIGINAL = "2031-12-31";
// Doit rester >= ausgestelltAm (2026-01-02, R01-PREALABLE) — dokumentFehler
// refuse un Ablaufdatum avant l'Ausstellungsdatum (logic.js l.279+) ; sinon
// le Speichern echoue en silence (toast err, formulaire reste ouvert).
const ABLAUF_BLOQUE = "2026-06-01";
const BAUSTELLE = "P-R08-BAUSTELLE";

const rapport = { am: new Date().toISOString(), etapes: [] };

function setzeInput(page, selector, wert) {
  return page.evaluate((sel, w) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, w);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, selector, wert);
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

// Editer le document cible : ouvrir l'Unterlagenkasten du candidat (clic
// sur sa ligne dans l'UEBERSICHT), cliquer le crayon du type cible, ecrire
// une nouvelle date d'echeance, Speichern.
async function editerAblaufAm(page, nouvelleDate) {
  const ligneOk = await page.evaluate((nom) => {
    const tr = [...document.querySelectorAll("table.tbl tbody tr")]
      .find((r) => (r.querySelector("td.b") || {}).innerText === "👤 " + nom
        || ((r.querySelector("td.b") || {}).innerText || "").includes(nom));
    if (!tr) return false;
    tr.click();
    return true;
  }, CANDIDAT);
  if (!ligneOk) throw new Error("ligne UEBERSICHT introuvable pour " + CANDIDAT);
  await stabil(page, { minMs: 400 });

  // ATTENTION : "📄 {typName}" apparait AUSSI, sans bouton, dans le radar
  // "LAEUFT DEMNAECHST AB" (qui liste aussi les documents deja abgelaufen) —
  // seul l'item de l'UNTERLAGENKASTEN porte un bouton crayon/poubelle.
  const crayonOk = await page.evaluate((typCible) => {
    const items = [...document.querySelectorAll(".kf-item")]
      .filter((it) => (it.querySelector(".kf-item-t") || {}).innerText === "📄 " + typCible)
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
  if (formEncoreOuvert) {
    const t = await text(page);
    throw new Error("le formulaire d'edition est reste ouvert apres Speichern — echec silencieux probable. Texte visible: "
      + t.slice(t.indexOf("Ablaufdatum") - 50, t.indexOf("Ablaufdatum") + 150));
  }
}

async function bildSur(nom, page) {
  try { await bild(nom, page); } catch (e) { rapport["bild_echec_" + nom] = String((e && e.message) || e); }
}

async function lireGesperrtPanel(page) {
  return page.evaluate((nom) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) =>
      (s.innerText || "").includes("WER IST NICHT PLANBAR"));
    if (!sec) return { section_trouvee: false };
    const titre = (sec.querySelector(".sec-t") || {}).innerText || "";
    const item = [...sec.querySelectorAll(".kf-item")].find((it) => (it.innerText || "").includes(nom));
    return {
      section_trouvee: true,
      titre,
      candidat_liste: !!item,
      candidat_motif: item ? item.innerText.replace(/\n/g, " · ") : null,
    };
  }, CANDIDAT);
}

async function ouvrirKastenBaustelle(page) {
  const okSearch = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", BAUSTELLE);
  if (!okSearch) throw new Error("champ de recherche Baustelle introuvable");
  await stabil(page, { minMs: 600 });

  const ouverte = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    if (!cible) return false;
    cible.click();
    return true;
  }, BAUSTELLE);
  if (!ouverte) throw new Error("impossible d'ouvrir le detail de " + BAUSTELLE);
  await stabil(page, { minMs: 400 });
}

async function tenterZuweisung(page) {
  const dejaLigne = await page.evaluate(() => !!document.querySelector('#k2-detail input[list="k2-manames"]'));
  let ligneAjoutee = false;
  if (!dejaLigne) {
    ligneAjoutee = await klick("+ Mitarbeiter", { p: page });
    await stabil(page, { minMs: 400 });
  }
  const nomOk = await setzeInput(page, '#k2-detail input[list="k2-manames"]', CANDIDAT);
  if (!nomOk) throw new Error("champ Gemeldet als (k2-manames) introuvable");
  await stabil(page, { minMs: 500 });

  const valeurRestee = await page.evaluate(() =>
    document.querySelector('#k2-detail input[list="k2-manames"]')?.value || null);
  const t = await text(page);
  const toastRefus = /kann nicht eingeplant werden/.test(t);

  return { ligne_ajoutee: ligneAjoutee, valeur_apres_saisie: valeurRestee,
    accepte: valeurRestee === CANDIDAT, toast_refus_vu: toastRefus,
    toast_extrait: toastRefus ? (t.match(/⛔[^\n]*kann nicht eingeplant werden[^\n]*/) || [null])[0] : null };
}

async function nettoyerLigne(page) {
  const supprime = await page.evaluate(() => {
    const row = document.querySelector('#k2-detail input[list="k2-manames"]')?.closest("tr");
    const bouton = row ? row.querySelector(".edp-del") : null;
    if (!bouton) return false;
    bouton.click();
    return true;
  });
  await stabil(page, { minMs: 400 });
  return supprime;
}

try {
  const page = await ecran();
  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  // -------- 1) ETAT AVANT --------
  const avantStorage = await lireStorage(page);
  if (!avantStorage.maId) throw new Error(CANDIDAT + " introuvable dans app:stammdaten");
  if (avantStorage.ablaufAm !== ABLAUF_ORIGINAL)
    throw new Error("etat de depart inattendu : ablaufAm=" + avantStorage.ablaufAm + " (attendu " + ABLAUF_ORIGINAL + ")");
  rapport.avant_storage = avantStorage;

  const okNav1 = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Scheine");
  if (!okNav1) throw new Error("navigation 'Dokumente & Scheine' a echoue");
  await bildSur("r07-a2-01-dokumente-avant.jpeg", page);
  const gesperrtAvant = await lireGesperrtPanel(page);
  rapport.gesperrt_panel_avant = gesperrtAvant;
  if (gesperrtAvant.candidat_liste) throw new Error(CANDIDAT + " deja liste dans WER IST NICHT PLANBAR avant tout geste");
  rapport.etapes.push({ pas: "etat_avant", ok: true });

  // -------- 2) BLOQUER : editer ablaufAm --------
  await editerAblaufAm(page, ABLAUF_BLOQUE);
  await bildSur("r07-a2-02-apres-edition-bloque.jpeg", page);
  const apresBlocageStorage = await lireStorage(page);
  rapport.apres_blocage_storage = apresBlocageStorage;
  rapport.etapes.push({ pas: "edition_ablaufAm_bloque", ok: apresBlocageStorage.ablaufAm === ABLAUF_BLOQUE,
    pruef_intacte: apresBlocageStorage.pruefStatus === "geprueft" });

  // -------- 3) LE MOTIF UN A UN, A L'ECRAN --------
  const gesperrtApresBlocage = await lireGesperrtPanel(page);
  rapport.gesperrt_panel_apres_blocage = gesperrtApresBlocage;
  await bildSur("r07-a2-03-panel-gesperrt.jpeg", page);
  rapport.etapes.push({ pas: "panel_gesperrt_motif", ok: gesperrtApresBlocage.candidat_liste
    && /abgelaufen/.test(gesperrtApresBlocage.candidat_motif || "") });

  // -------- 4) LE REFUS A L'ECRITURE --------
  const okNav2 = await klick("PLANUNG") && await klick("Wochenplan");
  if (!okNav2) throw new Error("navigation 'Wochenplan' a echoue");
  await ouvrirKastenBaustelle(page);
  const solAvantEcriture = await page.evaluate(() => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("P-R08-BAUSTELLE"));
    return carte ? carte.innerText.slice(0, 200) : null;
  });
  rapport.sol_baustelle_avant_ecriture = solAvantEcriture;

  const refus = await tenterZuweisung(page);
  rapport.refus_ecriture = refus;
  await bildSur("r07-a2-04-refus-ecriture.jpeg", page);
  rapport.etapes.push({ pas: "refus_ecriture", ok: !refus.accepte && refus.toast_refus_vu
    && /Arbeitserlaubnis/.test(refus.toast_extrait || "") && /abgelaufen/.test(refus.toast_extrait || "") });

  const nettoye1 = await nettoyerLigne(page);
  rapport.nettoyage_apres_refus = { ligne_supprimee: nettoye1 };

  const solApresNettoyage1 = await page.evaluate(() => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("P-R08-BAUSTELLE"));
    return carte ? carte.innerText.slice(0, 200) : null;
  });
  rapport.sol_baustelle_apres_nettoyage1 = solApresNettoyage1;
  rapport.sol_identique_apres_refus = solApresNettoyage1 === solAvantEcriture;

  // -------- 5) LE DEBLOCAGE : restaurer ablaufAm --------
  await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Scheine");
  await editerAblaufAm(page, ABLAUF_ORIGINAL);
  await bildSur("r07-a2-05-apres-deblocage.jpeg", page);
  const apresDeblocageStorage = await lireStorage(page);
  rapport.apres_deblocage_storage = apresDeblocageStorage;
  rapport.etapes.push({ pas: "restauration_ablaufAm", ok: apresDeblocageStorage.ablaufAm === ABLAUF_ORIGINAL,
    pruef_intacte: apresDeblocageStorage.pruefStatus === "geprueft" });

  // -------- 6) LE COMPTEUR REDESCEND + L'ECRITURE ACCEPTEE --------
  const gesperrtApresDeblocage = await lireGesperrtPanel(page);
  rapport.gesperrt_panel_apres_deblocage = gesperrtApresDeblocage;
  rapport.etapes.push({ pas: "panel_gesperrt_redescend", ok: !gesperrtApresDeblocage.candidat_liste });

  await klick("PLANUNG") && await klick("Wochenplan");
  await ouvrirKastenBaustelle(page);
  const acceptation = await tenterZuweisung(page);
  rapport.acceptation_ecriture = acceptation;
  await bildSur("r07-a2-06-acceptation-ecriture.jpeg", page);
  rapport.etapes.push({ pas: "acceptation_ecriture", ok: acceptation.accepte && !acceptation.toast_refus_vu });

  const nettoye2 = await nettoyerLigne(page);
  rapport.nettoyage_final = { ligne_supprimee: nettoye2 };
  const solFinal = await page.evaluate(() => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("P-R08-BAUSTELLE"));
    return carte ? carte.innerText.slice(0, 200) : null;
  });
  rapport.sol_baustelle_final = solFinal;
  rapport.sol_identique_final = solFinal === solAvantEcriture;

  rapport.verdict = rapport.etapes.every((e) => e.ok) && rapport.sol_identique_apres_refus && rapport.sol_identique_final
    ? "VERT" : "A_EXAMINER";

  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A2-PLANBAR-KETTE.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  await schliessen();
}
