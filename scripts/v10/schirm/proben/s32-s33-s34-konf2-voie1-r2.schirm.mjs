// ============================================================
//  06.09.2026 (KONF2, voie1) — RONDE 2 : confirmation des DEUX correctifs
//  poses APRES le premier passage (s32-s33-s34-konf2-voie1[.-suite/-mat3]) :
//
//   (A) docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S33.fix.json
//       (correcteur, 22h12) — la branche Material de S33 reconnait desormais
//       une Ausgabe faite AU NOM du partant (repli sur le nom si l'id manque)
//       ET l'ecran « eingeplant » lit l'IDENTIFIANT de la cellule du plan
//       (geplanteNamenAuf), au lieu de son seul texte : un temoin VRAIMENT
//       planifie ne tombe plus dans « Andere (Grund Pflicht) ».
//   (B) docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S34.fix.json
//       (correcteur, 22h17) — la boite de retrait des Stammdaten compte
//       desormais les Schichten GARDEES et JAMAIS confirmees
//       (austrittOffeneZusagen) et le dit AVANT le clic (« N Schichten
//       nicht bestätigt — Lohn vorläufig »), le redit dans un toast APRES,
//       et la ligne de Verlauf mitarbeiter_entfernt porte desormais
//       `unbestaetigt: N` a cote de `austritt: date`.
//
//  UN SEUL TEMOIN sert les deux : une fiche neuve, un Kasten Wochenplan
//  neuf (jour NON precise a l'avance : on lit tous les .daychip offerts et
//  on clique le DERNIER — le plus proche d'aujourd'hui si la semaine
//  affichee est la courante ; le nom du jour choisi est consigne), une
//  Ausgabe de materiel avec la Baustelle DU KASTEN (pour retomber sous
//  « Eingeplant », sans dependre du champ optionnel « Warum NICHT... » et
//  de son piege de timing deja mesure deux fois dans ce lot). Un SEUL
//  retrait (Stammdaten > x > LOESCHEN) sert de declencheur aux deux
//  correctifs a la fois : la boite se lit AVANT le mot « LOESCHEN », le
//  toast et le CSV du Verlauf s'exportent APRES.
//
//  BONUS (n'appartient a AUCUNE ligne repariert[] des deux fix.json — donc
//  n'entre dans AUCUN verdict s'il echoue) : fermer la boucle jusqu'a la
//  ligne "ausgeschieden" du Lohn-Monat, promesse ORIGINALE de
//  34.fix.json/repariert[0] (04.09), en jouant le "chemin de mesure" que le
//  correcteur du 05.09 a lui-meme ecrit dans offen[] — role Einsatzleiter,
//  KOMMUNIKATION > Bestätigungen, "Rückmeldung erfassen" puis "Ganze Woche
//  bestätigt" (stellvertretend), puis "Validieren & übernehmen" — sans quoi
//  aucune Schicht ne compte au Lohn-Monat (Bestätigungs-Tor, woche.js).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const WITNESS = "P-KETTE-KONF2-V1-R2";
const WITNESS_EMAIL = "p-kette-konf2-v1-r2@josan-test.invalid";
// 2e nom de Kasten : le premier essai (KW32, semaine par defaut hors-cause)
// a laisse une carte "P-KETTE-KONF2-V1-R2-BAU" avec une affectation FAUSSE
// (querySelector global sur `input[list=k2-manames]`, corrige ci-dessous) —
// un nom neuf evite toute ambiguite avec ce reste, jamais nettoye a la main.
const BAU = "P-KETTE-KONF2-V1-R2-BAU2";

function klickBoutonExact(page, texte) {
  return page.evaluate((t) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const btns = [...document.querySelectorAll("button")]
      .filter((b) => { const n = norm(b.innerText); return n === t || n.endsWith(t); });
    const b = btns.find((x) => !x.disabled) || btns[0];
    if (!b) return { ok: false };
    b.scrollIntoView({ block: "center" }); b.click();
    return { ok: true, disabled: !!b.disabled };
  }, texte);
}
async function setNativ(page, handle, valeur) {
  await page.evaluate((el, v) => {
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype
      : el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, handle, valeur);
}
async function ligneParValeurInput(page, tableSel, valeur) {
  const trs = await page.$$(`${tableSel} tbody tr`);
  for (const tr of trs) {
    const v = await page.evaluate((el) => { const i = el.querySelector("td input.inp.cell"); return i ? i.value : null; }, tr);
    if (v === valeur) return tr;
  }
  return null;
}
async function toastTexte(page) {
  return page.evaluate(() => {
    const el = document.querySelector(".toast, .toasts, [class*=toast]");
    return el ? (el.innerText || "").trim() : "";
  });
}
async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

// ---------- construction : fiche + Kasten (jour NON suppose, lu) ----------
async function assurerWitness(page, o) {
  await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  await o.attendre(2000);
  const deja = await ligneParValeurInput(page, "table.tbl-karten", WITNESS);
  if (deja) { o.mesure("r2_fiche_deja_presente", true); return { cree: false, deja: true }; }
  const nAvant = (await page.$$("table.tbl-karten tbody tr")).length;
  const clic = await klickText(page, "+ Mitarbeiter");
  o.ok(!!clic, "r2 : bouton « + Mitarbeiter » (Stammdaten) se clique");
  if (!clic) return { cree: false, motif: "bouton absent" };
  await o.attendre(1200);
  const trs = await page.$$("table.tbl-karten tbody tr");
  if (trs.length <= nAvant) return { cree: false, motif: "aucune ligne neuve" };
  const derniere = trs[trs.length - 1];
  const nameInput = await derniere.$("td input.inp.cell");
  if (!nameInput) return { cree: false, motif: "input nom introuvable" };
  await setNativ(page, nameInput, WITNESS);
  await o.attendre(300);
  const emailInput = await derniere.$("td input[type=email]");
  if (emailInput) { await setNativ(page, emailInput, WITNESS_EMAIL); await o.attendre(300); }
  await o.attendre(1200);
  const verif = await ligneParValeurInput(page, "table.tbl-karten", WITNESS);
  o.ok(!!verif, `r2 : « ${WITNESS} » apparait dans Stammdaten apres creation (lu via input.value)`);
  return { cree: true, verifie: !!verif };
}

// 06.09 (ronde 2, 2e essai) — LE 1er ESSAI CIBLAIT `document.querySelector`
// GLOBAL sur `input[list="k2-manames"]` : CE datalist est partage par TOUTES
// les cellules "gemeldet"/"abgerechnet" de TOUS les Kasten actifs de la
// semaine affichee (App.jsx l.5965-5966) — le querySelector global attrape
// la PREMIERE cellule de la PREMIERE carte de la page, jamais forcement la
// mienne. Preuve lue : "0 geplante Schicht(en) betroffen" au retrait ET
// classement "Andere" au Material malgre une Baustelle choisie EXPLICITEMENT
// — la cellule ecrite n'etait web-vraisemblablement pas celle de mon Kasten.
// Correction : tout se scope desormais DANS la carte `.bcard.k2` dont
// `.k2-name` porte le TITRE exact, puis dans le bloc `.k2-day` actif qu'elle
// contient — jamais un selecteur nu sur tout le document.
async function assigneTemoinScope(page, o, titreKasten, nom) {
  // App.jsx l.6040 : `+ Mitarbeiter` (addP(bi,d)) cree la PREMIERE position
  // du jour — sans ce clic, `.k2-day` existe mais est VIDE (b.pers ne
  // contient encore aucune ligne, donc aucun input « gemeldet »/« abgerechnet »
  // n'a de raison d'exister). Scope au jour actif de MA carte, jamais un
  // `document.querySelectorAll("button.btn-addp")` global (memes classes
  // partagees par Material/Zuschlag/Artikel ailleurs sur l'ecran).
  const addPersonneClic = await page.evaluate((titre) => {
    const carte = [...document.querySelectorAll(".bcard.k2")].find((c) => { const n = c.querySelector(".k2-name"); return n && n.value === titre; });
    if (!carte) return { ok: false, motif: "carte introuvable" };
    const jour = carte.querySelector(".k2-day");
    if (!jour) return { ok: false, motif: "aucun .k2-day actif" };
    if (jour.querySelector('input[list="k2-manames"]')) return { ok: true, dejaLa: true };
    const btn = [...jour.querySelectorAll("button.btn-addp")].find((b) => /Mitarbeiter/.test(b.innerText || ""));
    if (!btn) return { ok: false, motif: "bouton « + Mitarbeiter » absent du jour" };
    btn.scrollIntoView({ block: "center" }); btn.click();
    return { ok: true, dejaLa: false };
  }, titreKasten);
  o.mesure("r2_assigne_addp_clic", addPersonneClic);
  await o.attendre(1500);

  let champTrouve = false;
  let diag = null;
  for (let i = 0; i < 12 && !champTrouve; i++) {
    diag = await page.evaluate((titre) => {
      const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
      const cartes = [...document.querySelectorAll(".bcard.k2")];
      const titres = cartes.map((c) => { const n = c.querySelector(".k2-name"); return n ? n.value : null; });
      const carte = cartes.find((c) => { const n = c.querySelector(".k2-name"); return n && n.value === titre; });
      if (!carte) return { carteTrouvee: false, titres };
      const jours = [...carte.querySelectorAll(".k2-day")];
      const champs = jours.length ? [...jours[0].querySelectorAll('input[list="k2-manames"]')].length : 0;
      const chips = [...carte.querySelectorAll(".k2-days .daychip")].map((b) => ({ txt: norm(b.innerText), on: b.className.includes(" on") }));
      return { carteTrouvee: true, nbJours: jours.length, champsDansPremierJour: champs, chips, empty: !!carte.querySelector(".k2-empty") };
    }, titreKasten);
    champTrouve = !!(diag.carteTrouvee && diag.nbJours > 0 && diag.champsDansPremierJour > 0);
    if (!champTrouve) await o.attendre(700);
  }
  o.mesure("r2_assigne_diag", diag);
  if (!champTrouve) return { ok: false, motif: "aucun « .bcard.k2[.k2-name=titre] .k2-day input[list=k2-manames] » apres 8.4s", diag };
  const pose = await page.evaluate(({ titre, n }) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const cartes = [...document.querySelectorAll(".bcard.k2")];
    const carte = cartes.find((c) => { const nm = c.querySelector(".k2-name"); return nm && nm.value === titre; });
    if (!carte) return { ok: false, motif: "carte disparue" };
    const jour = carte.querySelector(".k2-day");
    if (!jour) return { ok: false, motif: "bloc .k2-day disparu" };
    // « gemeldet » (StabilesFeld) vient AVANT « abgerechnet » dans le JSX
    // (App.jsx l.5965 puis l.5966) : le PREMIER input du datalist, dans le
    // scope du jour, est donc « gemeldet » — jamais un choix au hasard.
    const champs = [...jour.querySelectorAll('input[list="k2-manames"]')];
    const champ = champs[0];
    if (!champ) return { ok: false, motif: "aucun champ dans le jour" };
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, n);
    champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.dispatchEvent(new Event("change", { bubbles: true }));
    champ.dispatchEvent(new Event("blur", { bubbles: true }));
    champ.blur();
    return { ok: champ.value === n, nbChampsDatalistDansLeJour: champs.length, valeurRelueImmediat: norm(champ.value) };
  }, { titre: titreKasten, n: nom });
  await o.attendre(1800);
  // Persistance : on quitte le Kasten (Zuklappen) puis on re-scope a froid —
  // une valeur qui ne tient que dans le DOM qu'on vient d'ecrire n'est pas
  // une preuve, une valeur relue apres un aller-retour l'est.
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
  await o.attendre(900);
  const relu = await page.evaluate((titre) => {
    const carte = [...document.querySelectorAll(".bcard.k2")].find((c) => { const n = c.querySelector(".k2-name"); return n && n.value === titre; });
    if (!carte) return null;
    const jour = carte.querySelector(".k2-day");
    if (!jour) return null;
    const champ = [...jour.querySelectorAll('input[list="k2-manames"]')][0];
    return champ ? (champ.value || "").trim() : null;
  }, titreKasten);
  return { ok: pose.ok && relu === nom, pose, relu_apres_zuklappen: relu };
}

/** Nettoyage d'un residu du 1er essai (KW32, semaine hors-cause) : le
 *  querySelector GLOBAL de l'ancien `assigneTemoin` a pu ecrire le nom du
 *  temoin dans la premiere cellule "gemeldet" venue, sur N'IMPORTE QUEL
 *  Kasten de cette semaine — jamais sur un des 66 reels comme ACTEUR, mais
 *  potentiellement dans la case d'une Baustelle etrangere. On le CHERCHE et
 *  on l'EFFACE, sans supposer qu'il y soit — un « rien trouve » est aussi
 *  une lecture valable. */
async function nettoyageResidu1erEssai(page, o) {
  await naviZu(page, o, "PLANUNG", "Wochenplan");
  await o.attendre(1800);
  const semaine = await page.evaluate(() => (document.body.innerText || "").match(/KW\s?\d{1,2}[^\n]{0,40}/)?.[0] || null);
  o.mesure("r2_nettoyage_semaine_vue", semaine);
  const trouveEtEfface = await page.evaluate((witness) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const champs = [...document.querySelectorAll('input[list="k2-manames"]')].filter((i) => norm(i.value) === witness);
    const details = champs.map((c) => {
      const carte = c.closest(".bcard.k2");
      const titre = carte ? (carte.querySelector(".k2-name") || {}).value : null;
      const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      s.call(c, "");
      c.dispatchEvent(new Event("input", { bubbles: true }));
      c.dispatchEvent(new Event("change", { bubbles: true }));
      c.dispatchEvent(new Event("blur", { bubbles: true }));
      return { carteTitre: titre };
    });
    return { nbTrouves: champs.length, details };
  }, WITNESS);
  o.mesure("r2_nettoyage_residu", trouveEtEfface);
  await o.attendre(800);
  return trouveEtEfface;
}

/** Le WeekPicker (App.jsx l.1791-1806, aria-label ajoute par S60 le 05.09) :
 *  `<select aria-label="Woche wählen">` + options `weekLabel(w)` du type
 *  "KW 32 · 03.08-09.08.26". On y choisit la semaine qui CONTIENT
 *  aujourd'hui — jamais celle par defaut (KW32 s'est revelee etre une
 *  semaine ANCIENNE, sans rapport avec la date du jour). */
async function allerVersSemaineDaujourdhui(page, o) {
  for (let i = 0; i < 6; i++) {
    const trouve = await page.evaluate(() => !!document.querySelector('select[aria-label="Woche wählen"]'));
    if (trouve) break;
    await o.attendre(500);
  }
  const res = await page.evaluate(() => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const sel = document.querySelector('select[aria-label="Woche wählen"]');
    if (!sel) return { ok: false, motif: "select absent" };
    const options = [...sel.options].map((op) => ({ value: op.value, texte: norm(op.textContent) }));
    const auj = new Date(); const ajd = auj.getFullYear() * 10000 + (auj.getMonth() + 1) * 100 + auj.getDate();
    let choisi = null;
    for (const op of options) {
      const m = op.texte.match(/(\d{1,2})\.(\d{1,2})-(\d{1,2})\.(\d{1,2})\.(\d{2})/);
      if (!m) continue;
      const [, d1, m1, d2, m2, yy] = m.map(Number);
      const annee = 2000 + yy;
      const debut = annee * 10000 + m1 * 100 + d1;
      const fin = annee * 10000 + m2 * 100 + d2;
      if (ajd >= debut && ajd <= fin) { choisi = op; break; }
    }
    if (!choisi) return { ok: false, motif: "aucune option ne contient la date du jour", options: options.slice(0, 20), ajd };
    const s = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    s.call(sel, choisi.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, choisi, ajd, nbOptions: options.length };
  });
  o.mesure("r2_semaine_courante_choisie", res);
  await o.attendre(1500);
  return res;
}

async function creerKastenJourLu(page, o, titre, temoin) {
  await naviZu(page, o, "PLANUNG", "Wochenplan");
  await o.attendre(1800);
  const semaineAvant = await page.evaluate(() => (document.body.innerText || "").match(/KW\s?\d{1,2}[^\n]{0,40}/)?.[0] || null);
  o.mesure("r2_semaine_affichee_avant_choix", semaineAvant);
  const semaine = await allerVersSemaineDaujourdhui(page, o);
  const dejaLa = await page.evaluate((t) => [...document.querySelectorAll(".bcard.k2 .k2-name")].some((n) => n.value === t), titre);
  if (!dejaLa) {
    const addBtn = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
      if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
    });
    if (!addBtn) return { ok: false, motif: "bouton « + Baustelle » introuvable", semaine };
    await o.attendre(1200);
    const nomEcrit = await page.evaluate((nom) => {
      const champ = document.querySelector(".k2-name");
      if (!champ) return false;
      const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      s.call(champ, nom); champ.dispatchEvent(new Event("input", { bubbles: true })); champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
      return true;
    }, titre);
    if (!nomEcrit) return { ok: false, motif: "champ .k2-name introuvable", semaine };
    await o.attendre(1200);
  }
  o.mesure("r2_kasten_deja_la", dejaLa);
  // Le jour clique est celui d'AUJOURD'HUI (lu depuis l'horloge du systeme,
  // Lundi=0 comme DAYS_S), PLUS JAMAIS "le dernier .daychip au hasard" : la
  // semaine affichee est desormais celle du jour, donc l'index du jour de la
  // semaine designe sans ambiguite la vraie date d'aujourd'hui.
  const jourActive = await page.evaluate((titreKasten) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const carte = [...document.querySelectorAll(".bcard.k2")].find((c) => { const n = c.querySelector(".k2-name"); return n && n.value === titreKasten; });
    if (!carte) return { ok: false, motif: "carte introuvable apres creation" };
    const chips = [...carte.querySelectorAll(".k2-days .daychip")];
    const idx = (new Date().getDay() + 6) % 7; // Lundi=0 … Dimanche=6, comme DAYS_S
    const chip = chips[idx];
    if (!chip) return { ok: false, motif: "daychip d'index " + idx + " introuvable", nbChips: chips.length };
    const texte = norm(chip.innerText);
    chip.click();
    return { ok: true, idx, texte, tousLesChips: chips.map((c) => norm(c.innerText)) };
  }, titre);
  o.mesure("r2_daychip_choisi", jourActive);
  if (!jourActive.ok) return { ok: false, motif: jourActive.motif, semaine };
  await o.attendre(1400);
  const temoinAssigne = await assigneTemoinScope(page, o, titre, temoin);
  o.mesure("r2_temoin_assigne_kasten", temoinAssigne);
  return { ok: true, semaine, jourActive, temoin_assigne: temoinAssigne };
}

// ---------- (A) Material : Baustelle = celle du Kasten -> "Eingeplant" ----------
async function materialAusgebenEingeplant(page, o) {
  await naviZu(page, o, "PLANUNG", "Material");
  await o.attendre(1800);
  await klickBoutonExact(page, "QR-Verfolgung");
  await o.attendre(1500);
  await klickBoutonExact(page, "Artikel");
  await o.attendre(1500);
  const ouverture = await page.evaluate(() => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const cards = [...document.querySelectorAll(".mat-qr-karte")];
    for (const c of cards) {
      const txt = norm(c.innerText || "");
      const mm = txt.match(/(\d+)\s*im Lager/);
      const n = mm ? parseInt(mm[1], 10) : 0;
      if (n > 0) {
        const btn = [...c.querySelectorAll("button")].find((b) => (b.innerText || "").includes("Ausgeben"));
        if (btn && !btn.disabled) { btn.scrollIntoView({ block: "center" }); btn.click(); return { ok: true, artikel: txt.slice(0, 90), stock: n }; }
      }
    }
    return { ok: false, motif: "aucun article avec « im Lager » > 0 trouve parmi " + cards.length + " cartes" };
  });
  o.mesure("r2_mat_artikel_ouvert", ouverture);
  if (!ouverture.ok) return ouverture;
  await o.attendre(900);
  const starten = await klickBoutonExact(page, "Materialausgabe starten");
  o.mesure("r2_mat_starten", starten);
  await o.attendre(1000);
  const baustelle = await page.evaluate((bau) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const modal = document.querySelector(".mat-aktion-sheet");
    if (!modal) return { ok: false, motif: "sheet introuvable" };
    const setV = (el, value) => {
      // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
      // HTMLInputElement y poserait une propriete "value" que personne ne lit,
      // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
      // avec le motif et le bon outil (_hauswahl.mjs).
      if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
        throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
          + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
          + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
      }
      const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const sel = modal.querySelector("select");
    if (!sel) return { ok: false, motif: "select Baustelle introuvable" };
    let opt = [...sel.options].find((op) => norm(op.textContent) === bau);
    const viaKasten = !!opt;
    if (!opt) opt = [...sel.options].find((op) => op.value);
    if (opt) setV(sel, opt.value);
    const menge = modal.querySelector('input[type=number]');
    if (menge && !menge.value) setV(menge, "1");
    return { ok: !!opt, viaKasten, choisie: opt ? norm(opt.textContent) : null };
  }, BAU);
  o.mesure("r2_mat_baustelle", baustelle);
  await o.attendre(1000);
  const empf = await page.evaluate((witness) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const modal = document.querySelector(".mat-aktion-sheet");
    if (!modal) return { ok: false };
    const setV = (el, value) => {
      // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
      // HTMLInputElement y poserait une propriete "value" que personne ne lit,
      // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
      // avec le motif et le bon outil (_hauswahl.mjs).
      if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
        throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
          + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
          + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
      }
      const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    let fait = false; let mode = null; let optgroup = null; let optionsEchantillon = [];
    for (const sel of [...modal.querySelectorAll("select")]) {
      const opts = [...sel.options];
      const withGroup = opts.map((op) => ({ txt: norm(op.textContent), grp: op.closest("optgroup") ? op.closest("optgroup").getAttribute("label") : null }));
      if (withGroup.some((x) => x.txt === witness)) optionsEchantillon = withGroup.slice(0, 20);
      const opt = opts.find((op) => norm(op.textContent) === witness);
      if (opt) {
        setV(sel, opt.value); fait = true; mode = "select";
        optgroup = opt.closest("optgroup") ? opt.closest("optgroup").getAttribute("label") : null;
        break;
      }
    }
    if (!fait) {
      const inp = modal.querySelector('input[list="mat-empfaenger"]');
      if (inp) { setV(inp, witness); fait = true; mode = "input"; }
    }
    return { ok: fait, mode, optgroup, optionsEchantillon };
  }, WITNESS);
  o.mesure("r2_mat_empfaenger", empf);
  // laisser React re-rendre (istGeplant/andere) avant de chercher le champ conditionnel —
  // poll plutot qu'une seule attente fixe (piege de timing deja mesure 2x dans ce lot).
  let grundLabel = null;
  for (let i = 0; i < 6 && !grundLabel; i++) {
    await o.attendre(400);
    grundLabel = await page.evaluate(() => {
      const modal = document.querySelector(".mat-aktion-sheet");
      if (!modal) return null;
      const lab = [...modal.querySelectorAll("label")].find((l) => (l.innerText || "").includes("Warum NICHT"));
      return lab ? true : null;
    });
  }
  o.mesure("r2_mat_grund_label_apparu", !!grundLabel);
  let grundRempli = { present: !!grundLabel };
  if (grundLabel) {
    grundRempli = await page.evaluate(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      const modal = document.querySelector(".mat-aktion-sheet");
      const lab = [...modal.querySelectorAll("label")].find((l) => (l.innerText || "").includes("Warum NICHT"));
      const inp = lab ? lab.querySelector("input") : null;
      if (!inp) return { present: true, inputTrouve: false };
      setter.call(inp, "P-KETTE Testfall — ronde 2 (au cas ou le temoin retomberait quand meme dans Andere)");
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      return { present: true, inputTrouve: true };
    });
  }
  o.mesure("r2_mat_grund_champ", grundRempli);
  await o.attendre(500);
  const etatBouton = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".mat-aktion-sheet button")].find((x) => (x.innerText || "").includes("Ausgabe verbindlich buchen"));
    return b ? { present: true, disabled: b.disabled, title: b.getAttribute("title") } : { present: false };
  });
  o.mesure("r2_mat_bouton_buchen_etat", etatBouton);
  const buchen = await klickBoutonExact(page, "Ausgabe verbindlich buchen");
  o.mesure("r2_mat_buchen_klick", buchen);
  await o.attendre(1800);
  const toast = await toastTexte(page);
  o.mesure("r2_mat_toast", toast);
  return { ouverture, starten, baustelle, empf, grundLabelApparu: !!grundLabel, grundRempli, etatBouton, buchen, toast };
}

// ---------- retrait UNIQUE : dialogue LU AVANT "LÖSCHEN", puis toast ----------
async function witnessEntfernerLireDialogue(page, o) {
  await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  await o.attendre(2000);
  const ligne = await ligneParValeurInput(page, "table.tbl-karten", WITNESS);
  if (!ligne) { o.mesure("r2_retrait_ligne_absente", true); return { ok: false }; }
  const clicX = await page.evaluate((tr) => {
    const btn = tr.querySelector("button.edp-del");
    if (!btn) return false; btn.scrollIntoView({ block: "center" }); btn.click(); return true;
  }, ligne);
  o.mesure("r2_retrait_clic_x", clicX);
  await o.attendre(1200);
  // LA LECTURE-CLE de (B) : le texte de la boite AVANT tout mot tape.
  const dialogue = await page.evaluate(() => {
    const box = document.querySelector(".modal-bg .frage-box, .modal-bg .modal");
    return box ? (box.innerText || "").replace(/\s+/g, " ").trim().slice(0, 900) : null;
  });
  o.mesure("r2_retrait_dialogue_texte", dialogue);
  const rempli = await page.evaluate(() => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const inp = document.querySelector(".modal-bg input.frage-voll");
    if (!inp) return false;
    setter.call(inp, "LÖSCHEN");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  });
  o.mesure("r2_retrait_mot_rempli", rempli);
  await o.attendre(400);
  const confirmClic = await page.evaluate(() => {
    const btn = document.querySelector(".modal-bg .m-actions button.btn-prim");
    if (!btn || btn.disabled) return { ok: false, disabled: !!(btn && btn.disabled) };
    btn.click(); return { ok: true };
  });
  o.mesure("r2_retrait_confirm_clic", confirmClic);
  await o.attendre(1500);
  const toast = await toastTexte(page);
  o.mesure("r2_retrait_toast", toast);
  await o.attendre(4500); // la cascade (fire-and-forget) ecrit ses trois branches
  return { ok: !!(clicX && rempli && confirmClic.ok), dialogue, toast };
}

async function liesMaterialApres(page, o) {
  await naviZu(page, o, "PLANUNG", "Material");
  await o.attendre(1800);
  await klickBoutonExact(page, "QR-Verfolgung");
  await o.attendre(1800);
  const lireTab = async (tabTexte) => {
    await klickBoutonExact(page, tabTexte);
    await o.attendre(1500);
    return page.evaluate((witness) => {
      const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
      const chips = [...document.querySelectorAll(".kf-chip.rot")]
        .filter((c) => /Empfänger entfernt/i.test(c.innerText || "") || /Empfänger entfernt/i.test(c.getAttribute("title") || ""));
      const bodyTxt = norm(document.body.innerText);
      return { chipTrouve: chips.length > 0, chipTexte: chips[0] ? norm(chips[0].innerText) : null,
        chipTitle: chips[0] ? chips[0].getAttribute("title") : null, temoinVisible: bodyTxt.includes(witness) };
    }, WITNESS);
  };
  const uebersicht = await lireTab("Übersicht");
  const bericht = await lireTab("Bericht");
  o.mesure("r2_mat_apres_retrait", { uebersicht, bericht });
  return { uebersicht, bericht };
}

async function verlaufParCsv(page, o) {
  await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
  await o.attendre(2500);
  const dossier = mkdtempSync(join(tmpdir(), "r2-verlauf-csv-"));
  const cdp = await page.createCDPSession();
  let csvTexte = null;
  try {
    await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dossier });
    const csvOk = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /CSV/.test(x.innerText || ""));
      if (!b) return false; b.click(); return true;
    });
    o.mesure("r2_verlauf_csv_bouton_clique", csvOk);
    if (csvOk) {
      let noms = [];
      for (let i = 0; i < 24 && noms.length === 0; i++) {
        await o.attendre(500);
        noms = readdirSync(dossier).filter((f) => !/\.crdownload$/i.test(f) && statSync(join(dossier, f)).size > 0);
      }
      if (noms.length) csvTexte = readFileSync(join(dossier, noms[0]), "utf8");
    }
  } finally {
    try { await cdp.send("Page.setDownloadBehavior", { behavior: "default" }); } catch { /* rendu au mieux */ }
    try { await cdp.detach(); } catch { /* rendu au mieux */ }
    try { rmSync(dossier, { recursive: true, force: true }); } catch { /* rendu au mieux */ }
  }
  if (!csvTexte) { o.mesure("r2_verlauf_csv_absent", true); return { ok: false }; }
  const lignes = csvTexte.split(/\r?\n/).filter(Boolean);
  const lignesTemoin = lignes.filter((l) => l.includes(WITNESS));
  const LABELS = ["Ausgabe offen nach Austritt", "Mitarbeiter entfernt"];
  const labelsTrouves = LABELS.filter((lab) => lignesTemoin.some((l) => l.includes(lab)));
  const ligneMitarbeiterEntfernt = lignesTemoin.find((l) => l.includes("Mitarbeiter entfernt") && !l.includes("Ausgabe offen"));
  const unbestaetigtMatch = ligneMitarbeiterEntfernt ? ligneMitarbeiterEntfernt.match(/unbestaetigt[:\s]*([0-9]+)/i) : null;
  const austrittMatch = ligneMitarbeiterEntfernt ? ligneMitarbeiterEntfernt.match(/austritt[:\s]*([0-9]{4}-[0-9]{2}-[0-9]{2})/i) : null;
  const res = { ok: true, entete: lignes[0] || "", nbLignesTotal: lignes.length, nbLignesTemoin: lignesTemoin.length,
    lignesTemoinEchantillon: lignesTemoin.slice(0, 12), labelsTrouves,
    ligneMitarbeiterEntfernt: ligneMitarbeiterEntfernt || null,
    unbestaetigtLu: unbestaetigtMatch ? unbestaetigtMatch[1] : null,
    austrittLu: austrittMatch ? austrittMatch[1] : null };
  o.mesure("r2_verlauf_csv_resultat", res);
  return res;
}

// ---------- BONUS (hors repariert[] des deux fix.json) : fermer jusqu'au Lohn-Monat ----------
async function stellvertretendBestaetigenEtLireLohnMonat(page, o) {
  const bilan = {};
  const bascule = await profilWechseln(page, o, "Einsatzleiter");
  o.mesure("r2_bonus_bascule_einsatzleiter", bascule);
  if (!bascule.ok) return { ok: false, etape: "bascule", bascule };

  const nav = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
  o.mesure("r2_bonus_navi_bestaetigungen", nav);
  await o.attendre (2000);
  if (!nav.ok) return { ok: false, etape: "navigation", nav };

  const ligneOuverte = await page.evaluate((witness) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const row = [...document.querySelectorAll(".ub-row")].find((r) => {
      const b = r.querySelector(".ub-name b");
      return b && norm(b.innerText) === witness;
    });
    if (!row) return { ok: false, motif: "aucune ligne .ub-row pour ce nom" };
    const btn = row.querySelector("button.btn-ghost.sm");
    if (!btn) return { ok: false, motif: "bouton « Rückmeldung erfassen » introuvable sur la ligne" };
    if (btn.disabled) return { ok: false, motif: `bouton desactive — ${btn.getAttribute("title") || "sans motif"}` };
    btn.scrollIntoView({ block: "center" }); btn.click();
    return { ok: true };
  }, WITNESS);
  o.mesure("r2_bonus_ligne_ouverte", ligneOuverte);
  bilan.ligneOuverte = ligneOuverte;
  if (!ligneOuverte.ok) return { ok: false, etape: "ligne", ...bilan };
  await o.attendre(900);

  const grundRempli = await page.evaluate(() => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    const ta = document.querySelector(".ub-erf textarea.inp.ta");
    if (!ta) return { ok: false };
    setter.call(ta, "P-KETTE Testfall — confirmation stellvertretend (ronde 2, chemin de mesure du correctif S34 KONF2)");
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  });
  o.mesure("r2_bonus_grund_rempli", grundRempli);
  await o.attendre(400);

  const clicSemaine = await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".ub-erf-row button.bst-ok")].find((b) => !b.className.includes("mini"));
    if (!btn) return { ok: false, motif: "bouton « Ganze Woche bestätigt » introuvable" };
    if (btn.disabled) return { ok: false, motif: "bouton desactive" };
    btn.click(); return { ok: true };
  });
  o.mesure("r2_bonus_clic_ganze_woche", clicSemaine);
  bilan.clicSemaine = clicSemaine;
  if (!clicSemaine.ok) return { ok: false, etape: "erfassen", ...bilan };
  await o.attendre(1800);

  const validation = await page.evaluate((witness) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const cards = [...document.querySelectorAll("section")].filter((s) => /VALIDIERUNG EINSATZLEITUNG/i.test(s.innerText || ""));
    const zone = cards[0] || document;
    const bloc = [...zone.querySelectorAll("*")].find((e) => e.children.length === 0 && norm(e.textContent).includes(witness));
    const conteneur = bloc ? (bloc.closest(".sec-b") || zone) : zone;
    const btn = [...conteneur.querySelectorAll("button")].find((b) => (b.innerText || "").includes("Validieren"));
    if (!btn) return { ok: false, motif: "bouton « Validieren & übernehmen » introuvable pres du nom du temoin" };
    btn.scrollIntoView({ block: "center" }); btn.click();
    return { ok: true };
  }, WITNESS);
  o.mesure("r2_bonus_validation", validation);
  bilan.validation = validation;
  await o.attendre(1800);
  const toastValidation = await toastTexte(page);
  o.mesure("r2_bonus_toast_validation", toastValidation);
  bilan.toastValidation = toastValidation;

  const retourAdmin = await profilWechseln(page, o, "Administrator");
  o.mesure("r2_bonus_retour_administrator", retourAdmin);
  if (!retourAdmin.ok) return { ok: false, etape: "retour_admin", ...bilan };

  await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
  await o.attendre(2500);
  await klickBoutonExact(page, "Alle Mitarbeiter");
  await o.attendre(1500);
  await page.evaluate((witness) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const s = document.querySelector("input.inp.search");
    if (s) { setter.call(s, witness); s.dispatchEvent(new Event("input", { bubbles: true })); }
  }, WITNESS);
  await o.attendre(1500);
  const ligneLohn = await page.evaluate((witness) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const row = [...document.querySelectorAll("tr.lm-row")].find((tr) => norm(tr.innerText).includes(witness));
    if (!row) return { trouve: false, corpsEcran: norm(document.body.innerText).slice(0, 500) };
    const chip = [...row.querySelectorAll(".wchip")].find((c) => (c.innerText || "").includes("ausgeschieden"));
    return { trouve: true, texteLigne: norm(row.innerText).slice(0, 240), chipTexte: chip ? norm(chip.innerText) : null, chipTitle: chip ? chip.getAttribute("title") : null };
  }, WITNESS);
  o.mesure("r2_bonus_lohnmonat_ligne", ligneLohn);
  bilan.ligneLohn = ligneLohn;
  return { ok: true, ...bilan };
}

export const probe = {
  nom: "s32-s33-s34-konf2-voie1-r2",
  braucht: "sitzung",
  origine: "RONDE 2 — confirme S33.fix.json (KONF2, 22h12, branche Material) et S34.fix.json (KONF2, 22h17, compte de Bestätigung) — corrections posees APRES le premier passage de ce lot",
  joue: async (page, o) => {
    const bilan = {};
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("bilan", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif au depart");

    try { bilan.fiche = await assurerWitness(page, o); } catch (e) { bilan.fiche = { erreur: String((e && e.message) || e) }; }
    // Nettoyage du residu possible du 1er essai (selecteur global, KW32) —
    // AVANT toute nouvelle construction, jamais apres.
    try { bilan.nettoyage = await nettoyageResidu1erEssai(page, o); } catch (e) { bilan.nettoyage = { erreur: String((e && e.message) || e) }; }
    try { bilan.kasten = await creerKastenJourLu(page, o, BAU, WITNESS); } catch (e) { bilan.kasten = { erreur: String((e && e.message) || e) }; }
    try { bilan.material = await materialAusgebenEingeplant(page, o); } catch (e) { bilan.material = { erreur: String((e && e.message) || e) }; }
    try { bilan.retrait = await witnessEntfernerLireDialogue(page, o); } catch (e) { bilan.retrait = { erreur: String((e && e.message) || e) }; }
    try { bilan.mat_apres = await liesMaterialApres(page, o); } catch (e) { bilan.mat_apres = { erreur: String((e && e.message) || e) }; }
    try { bilan.verlauf_csv = await verlaufParCsv(page, o); } catch (e) { bilan.verlauf_csv = { erreur: String((e && e.message) || e) }; }

    // BONUS : n'affecte AUCUN verdict repariert[] — chaque etape se lit pour
    // elle-meme si elle est atteinte, mais n'appartient a aucune ligne des
    // deux fix.json de cette ronde.
    try { bilan.bonus_lohnmonat = await stellvertretendBestaetigenEtLireLohnMonat(page, o); }
    catch (e) { bilan.bonus_lohnmonat = { erreur: String((e && e.message) || e) }; }

    o.mesure("bilan_r2", bilan);
  },
};
