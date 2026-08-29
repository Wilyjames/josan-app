// ============================================================
//  V10 · R07 — A5 (LES BORDS), volet TEST 39 (Schulungen) — jamais joue
//  jusqu'ici (K-0263/K-0265 : "TEST 39 A5 (bords Schulung, jamais joue)").
//
//  Deux bords :
//   1) BIS < VON a la saisie : rejet attendu par schulungFehler
//      (logic.js l.306, "Bis liegt vor Von") — verifie A L'ECRAN (toast
//      d'erreur, rien cree), pas seulement par le test unitaire deja vert.
//   2) LA GRUPPENSCHULUNG ("Mitarbeiter (leer = alle)", option UI
//      explicite en verwaltung/components/VerwaltungBereich.jsx l.541-544)
//      VERROUILLE-T-ELLE LA PLANIFICATION DE QUICONQUE ? Lecture de code
//      prealable (logic.js) : schulungsSperren() ignore toute Schulung
//      dont mitarbeiterId est vide (l.330 : `if (!s.mitarbeiterId ...)
//      continue`), et le meme filtre exact existe dans
//      einsatzsteuerung/logic.js l.311. Hypothese : une Schulung "alle"
//      ne bloque PERSONNE, contrairement a l'intention du Wortlaut 72
//      ("pendant cette periode, le Mitarbeiter n'est PAS programmable")
//      et a ce que l'UI annonce ("Gruppenschulung"). Prouve ici en
//      tentant une Zuweisung reelle sur le Kasten Samstag de
//      P-R08-BAUSTELLE (meme discipline que K-0079/A2 : territoire d'un
//      autre dossier, jamais touche autrement) pendant la periode de
//      cette Gruppenschulung.
//
//  Nettoyage complet a chaque etape (contre-epreuve incluse).
//
//  Usage : node scripts/v10/oeil/r07-a5-schulung-bords-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, text, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const BAUSTELLE = "P-R08-BAUSTELLE";
const CANDIDAT = "P-R01-GERING36";
const THEMA_BISVON = "P-R07-A5-BISVONFEHLER";
const THEMA_GRUPPE = "P-R07-A5-GRUPPENSCHULUNG";

const rapport = { am: new Date().toISOString(), etapes: [] };

function setterEvent(page, el, val, evt) {
  return page.evaluate((sel, v, e) => {
    const node = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!node) return false;
    const proto = node.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(node, v);
    node.dispatchEvent(new Event(e, { bubbles: true }));
    return true;
  }, el, val, evt);
}

async function bildSur(nom, page) {
  try { await bild(nom, page); } catch (e) { rapport["bild_echec_" + nom] = String((e && e.message) || e); }
}

async function lireVerwaltung(page) {
  return page.evaluate(async () => {
    const rep = await window.storage.get("state:verwaltung", true);
    return rep && rep.value ? JSON.parse(rep.value) : {};
  });
}

function ouvrirFormSchulung(page) {
  return klick("＋ Schulung", { genau: true, p: page });
}

async function remplirThemaVonBis(page, thema, von, bis) {
  const inputs = await page.evaluate(() => [...document.querySelectorAll(".kf-item.blau input.inp")].length);
  if (!inputs) throw new Error("formulaire Schulung introuvable");
  const themaEl = await page.evaluateHandle(() => [...document.querySelectorAll(".kf-item.blau input.inp")][0]);
  await setterEvent(page, themaEl, thema, "input");
  const dates = await page.evaluate(() => [...document.querySelectorAll('.kf-item.blau input[type="date"]')].length);
  if (dates < 2) throw new Error("champs von/bis introuvables");
  const vonEl = await page.evaluateHandle(() => [...document.querySelectorAll('.kf-item.blau input[type="date"]')][0]);
  const bisEl = await page.evaluateHandle(() => [...document.querySelectorAll('.kf-item.blau input[type="date"]')][1]);
  await setterEvent(page, vonEl, von, "input");
  await setterEvent(page, bisEl, bis, "input");
}

function isoDansNJours(n) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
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

// La carte n'affiche pas de date complete : elle vit dans une colonne
// .wm-col dont l'en-tete (.wm-dh .wm-n) porte le jour du mois, et
// l'entete de semaine .wm-range ("Montag 24.08 – Sonntag 30.08.2026")
// porte le mois/annee des deux bords. A lire AVANT d'ouvrir le detail
// (la carte et sa colonne restent dans le DOM, le modal s'ajoute par
// dessus, mais on la lit tot pour rester simple).
async function lireDateKastenIso(page, nomBaustelle) {
  const range = await page.evaluate(() => (document.querySelector(".wm-range") || {}).innerText || null);
  const info = await page.evaluate((nom) => {
    const cartes = [...document.querySelectorAll(".wm-card")].filter((c) => (c.innerText || "").includes(nom));
    const avecHeure = cartes.find((c) => /\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}/.test(c.innerText || ""));
    const cible = avecHeure || cartes[0];
    const col = cible ? cible.closest(".wm-col") : null;
    const n = col ? (col.querySelector(".wm-dh .wm-n") || {}).innerText : null;
    return n ? +n : null;
  }, nomBaustelle);
  if (!range || !info) return null;
  const dates = [...range.matchAll(/(\d{2})\.(\d{2})(?:\.(\d{4}))?/g)];
  if (dates.length < 2) return null;
  const [, startDayS, startMonthS] = dates[0];
  const [, , endMonthS, endYearS] = dates[1];
  const startDay = +startDayS, startMonth = +startMonthS, endMonth = +endMonthS, endYear = +endYearS;
  const month = info >= startDay ? startMonth : endMonth;
  const year = month > endMonth ? endYear - 1 : endYear;
  return `${year}-${String(month).padStart(2, "0")}-${String(info).padStart(2, "0")}`;
}

async function tenterZuweisung(page) {
  const dejaLigne = await page.evaluate(() => !!document.querySelector('#k2-detail input[list="k2-manames"]'));
  let ligneAjoutee = false;
  if (!dejaLigne) {
    ligneAjoutee = await klick("+ Mitarbeiter", { p: page });
    await stabil(page, { minMs: 400 });
  }
  const nomOk = await setterEvent(page, '#k2-detail input[list="k2-manames"]', CANDIDAT, "input");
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

function supprimerSchulungParThema(page, thema) {
  return page.evaluate((t) => {
    const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(t));
    if (!tr) return false;
    const btn = [...tr.querySelectorAll("button.linkbtn")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, thema);
}

function confirmerModal(page, motTexte) {
  return page.evaluate((mot) => {
    const modal = document.querySelector(".modal-bg .modal");
    if (!modal) return false;
    const btn = [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes(mot));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  }, motTexte);
}

try {
  const page = await ecran();
  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  // ============================================================
  //  BORD 1 — BIS < VON EST REJETE A L'ECRAN
  // ============================================================
  const okNavSch = await klick("PERSONAL & KOSTEN", { p: page }) && await klick("Schulungen", { p: page });
  if (!okNavSch) throw new Error("navigation 'Schulungen' a echoue");
  await stabil(page, { minMs: 400 });

  const avantVw = await lireVerwaltung(page);
  if ((avantVw.schulungen || []).some((s) => s.thema === THEMA_BISVON || s.thema === THEMA_GRUPPE))
    throw new Error("un theme jetable de cette sonde existe deja — sonde non jetable");

  if (!await ouvrirFormSchulung(page)) throw new Error("clic '+ Schulung' a echoue");
  await stabil(page, { minMs: 300 });
  const von1 = isoDansNJours(20), bis1 = isoDansNJours(15); // bis AVANT von
  await remplirThemaVonBis(page, THEMA_BISVON, von1, bis1);
  await bildSur("r07-a5-01-bisvon-formulaire.jpeg", page);
  if (!await klick("Speichern", { genau: true, p: page })) throw new Error("clic 'Speichern' a echoue");
  await stabil(page, { minMs: 500 });

  const t1 = await text(page);
  const vwApresBisVon = await lireVerwaltung(page);
  const bisVonCree = (vwApresBisVon.schulungen || []).some((s) => s.thema === THEMA_BISVON);
  const formEncoreOuvert = await page.evaluate(() => [...document.querySelectorAll(".kf-item.blau input.inp")].length > 0);
  await bildSur("r07-a5-02-bisvon-resultat.jpeg", page);
  rapport.bord_bisvon = {
    rejete_toast: /Bis liegt vor Von/.test(t1),
    cree_en_storage: bisVonCree,
    formulaire_reste_ouvert: formEncoreOuvert,
  };
  rapport.etapes.push({ pas: "bord_bis_avant_von_rejete", ok: !bisVonCree && (/Bis liegt vor Von/.test(t1) || formEncoreOuvert) });

  // fermer/annuler proprement le formulaire s'il est reste ouvert
  if (formEncoreOuvert) { await klick("Abbrechen", { p: page }); await stabil(page, { minMs: 300 }); }

  // ============================================================
  //  BORD 2 — LA GRUPPENSCHULUNG ("alle") VERROUILLE-T-ELLE QUELQU'UN ?
  // ============================================================
  const okNav2 = await klick("PLANUNG") && await klick("Wochenplan");
  if (!okNav2) throw new Error("navigation 'Wochenplan' a echoue");
  const okSearchDate = await page.evaluate((placeholderBit, valeur) => {
    const inp = [...document.querySelectorAll("input")].find((i) => (i.placeholder || "").includes(placeholderBit));
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, valeur);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, "Suchen — Baustelle", BAUSTELLE);
  if (!okSearchDate) throw new Error("champ de recherche Baustelle introuvable (lecture date)");
  await stabil(page, { minMs: 600 });
  const dateKastenIso = await lireDateKastenIso(page, BAUSTELLE);
  if (!dateKastenIso) throw new Error("date du Kasten Baustelle illisible (wm-range/wm-n)");
  rapport.date_kasten_baustelle = { iso: dateKastenIso };

  await ouvrirKastenBaustelle(page);
  const solAvant = await page.evaluate(() => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("P-R08-BAUSTELLE"));
    return carte ? carte.innerText.slice(0, 200) : null;
  });
  rapport.sol_baustelle_avant = solAvant;

  await klick("PERSONAL & KOSTEN", { p: page }) && await klick("Schulungen", { p: page });
  await stabil(page, { minMs: 400 });
  if (!await ouvrirFormSchulung(page)) throw new Error("clic '+ Schulung' a echoue (volet Gruppenschulung)");
  await stabil(page, { minMs: 300 });
  // Mitarbeiter reste sur "— alle / Gruppenschulung —" (valeur "" par defaut) : ne pas toucher au select.
  await remplirThemaVonBis(page, THEMA_GRUPPE, dateKastenIso, dateKastenIso);
  const maSelValeur = await page.evaluate(() => {
    const sel = [...document.querySelectorAll(".kf-item.blau select")].find((s) => [...s.options].some((o) => o.value === ""));
    return sel ? sel.value : "INTROUVABLE";
  });
  rapport.gruppenschulung_mitarbeiter_select = maSelValeur;
  await bildSur("r07-a5-03-gruppenschulung-formulaire.jpeg", page);
  if (!await klick("Speichern", { genau: true, p: page })) throw new Error("clic 'Speichern' (Gruppenschulung) a echoue");
  await stabil(page, { minMs: 500 });

  const vwApresGruppe = await lireVerwaltung(page);
  const gruppeCreee = (vwApresGruppe.schulungen || []).find((s) => s.thema === THEMA_GRUPPE);
  await bildSur("r07-a5-04-gruppenschulung-creee.jpeg", page);
  rapport.gruppenschulung_creation = gruppeCreee
    ? { mitarbeiterId: gruppeCreee.mitarbeiterId, von: gruppeCreee.von, bis: gruppeCreee.bis }
    : null;
  rapport.etapes.push({ pas: "gruppenschulung_creee_sans_mitarbeiterId", ok: !!gruppeCreee && !gruppeCreee.mitarbeiterId });

  // Tenter la Zuweisung du CANDIDAT sur le Kasten, exactement le jour de la Gruppenschulung.
  await klick("PLANUNG") && await klick("Wochenplan");
  await ouvrirKastenBaustelle(page);
  const tentative = await tenterZuweisung(page);
  rapport.tentative_zuweisung_pendant_gruppenschulung = tentative;
  await bildSur("r07-a5-05-zuweisung-pendant-gruppenschulung.jpeg", page);
  // Attendu par Wortlaut 72 : REFUS ("in Schulung"). Constate ici ce qui se passe reellement.
  rapport.etapes.push({
    pas: "zuweisung_pendant_gruppenschulung",
    attendu: "refus (in Schulung)",
    constate: tentative.accepte ? "ACCEPTE (aucun verrou)" : "refuse",
    ok_conforme_wortlaut_72: !tentative.accepte,
  });

  // Nettoyage : retirer la ligne (qu'elle ait ete acceptee ou refusee-vide), verifier sol identique.
  await nettoyerLigne(page);
  const solApresNettoyage = await page.evaluate(() => {
    const carte = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes("P-R08-BAUSTELLE"));
    return carte ? carte.innerText.slice(0, 200) : null;
  });
  rapport.sol_baustelle_apres_nettoyage = solApresNettoyage;
  rapport.sol_identique = solApresNettoyage === solAvant;

  // Supprimer la Gruppenschulung.
  await klick("PERSONAL & KOSTEN", { p: page }) && await klick("Schulungen", { p: page });
  await stabil(page, { minMs: 400 });
  if (!await supprimerSchulungParThema(page, THEMA_GRUPPE)) throw new Error("bouton loeschen (Gruppenschulung) introuvable");
  await stabil(page, { minMs: 300 });
  if (!await confirmerModal(page, "entfernen") && !await confirmerModal(page, "löschen") && !await confirmerModal(page, "OK"))
    throw new Error("confirmation de suppression (Gruppenschulung) impossible");
  await stabil(page, { minMs: 400 });

  const vwFinal = await lireVerwaltung(page);
  await bildSur("r07-a5-06-nettoyage-final.jpeg", page);
  rapport.contre_epreuve_finale = {
    bisvon_absente: !(vwFinal.schulungen || []).some((s) => s.thema === THEMA_BISVON),
    gruppe_absente: !(vwFinal.schulungen || []).some((s) => s.thema === THEMA_GRUPPE),
    sol_baustelle_identique: rapport.sol_identique,
  };
  rapport.etapes.push({ pas: "contre_epreuve_finale", ok: Object.values(rapport.contre_epreuve_finale).every(Boolean) });

  const toutesEtapesTechniquesOk = rapport.etapes.filter((e) => e.pas !== "zuweisung_pendant_gruppenschulung").every((e) => e.ok);
  rapport.verdict = toutesEtapesTechniquesOk ? (rapport.tentative_zuweisung_pendant_gruppenschulung.accepte ? "DEFAUT_CONSTATE" : "VERT") : "A_EXAMINER";
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A5-SCHULUNG-BORDS.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  await schliessen();
}
