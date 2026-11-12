// ============================================================
//  05.09.2026 (KONF2, voie1) — CONFIRMATION A L'ECRAN des correctifs S32,
//  S33, S34 (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/{32,33,34}.fix.json).
//
//  Ordre de le propriétaire (19 h 50) : NE PAS rejouer les scenarios, NE PAS lire
//  leur tableau d'impact entier — seulement construire, pour CHAQUE ligne
//  repariert[], la situation MINIMALE qui la declenche, et lire la surface
//  qu'elle promet.
//
//  S32 (src/legacy/App.jsx + src/lib/kontenFehler.js) — AUCUNE construction :
//  la porte admin-accounts REND ACTUELLEMENT 401 a chaque appel sur cette
//  base (fait deja nomme par la session — decision D28 des ENTSCHEIDUNGEN,
//  « la fonction repond 401 au master (S32) » — et re-confirme ce soir de
//  facon independante par S25/S28/S29/S30.confirm.json, meme lot KONF2).
//  Naviguer sur TEAM>Mein Konto et VERWALTUNG>Stammdaten sous Administrator
//  suffit a FAIRE ARRIVER loadKonten() sur cette porte deja cassee : on lit
//  ce que l'ecran en dit MAINTENANT (un `response` listener capture aussi
//  le VRAI statut HTTP, independamment du rendu).
//
//  S33+S34 — UN SEUL temoin P-KETTE-KONF2-V1-S33, construit avec :
//    · une fiche Stammdaten (nom seul, email de forme)
//    · un Führerschein valide (Fuhrpark>Führerscheine) — sans lui la porte
//      Fahrgemeinschaft REFUSE tout Fahrer (n°151/Wortlaut 170, lu au depot)
//    · un Kasten Wochenplan (baustelle P-KETTE-KONF2-V1-S33-BAU), jour actif,
//      temoin "Gemeldet als" — arme a la fois le Fuhrpark-plan (Baustelle
//      connue des selects) et la ligne Lohn-Monat de S34
//    · une Fahrt Fahrgemeinschaft ou le temoin est FAHRER
//    · une Belegung Unterkunft (+ einquartieren, bis vide = ouverte)
//    · une Ausgabe Material (Artikel > Ausgeben / Zurücknehmen > Ausgabe
//      verbindlich buchen) au nom du temoin
//  PUIS un seul retrait (VERWALTUNG>Stammdaten, × > "LÖSCHEN"), et la
//  lecture des CINQ surfaces que S33+S34 promettent : Fahrgemeinschaft
//  (chip "Fahrer fehlt"), Material (chip "Empfänger entfernt"), Unterkunft
//  (Belegung fermee, pas supprimee), Verlauf (libelles des 4 codes neufs),
//  Lohn-Monat (puce "ausgeschieden JJ.MM.AAAA"). Les cloches par domaine
//  (dispo:fahrgemeinschaft/unterkunft/material) sont lues en best-effort
//  via "Profil wechseln" APRES ces lectures.
//
//  Chaque phase est isolee dans son propre try/catch : un accident sur une
//  phase n'empeche pas les suivantes d'etre tentees et consignees. Aucune
//  ligne n'est rendue VERTE sans une lecture reelle a l'ecran.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const WITNESS = "P-KETTE-KONF2-V1-S33";
const WITNESS_EMAIL = "p-kette-konf2-v1-s33@josan-test.invalid";
const BAU = "P-KETTE-KONF2-V1-S33-BAU";

// ---------- primitives generiques (reprises/adaptees des sondes voisines) ----------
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

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

async function toastTexte(page) {
  return page.evaluate(() => {
    const el = document.querySelector(".toast, .toasts, [class*=toast]");
    return el ? (el.innerText || "").trim() : "";
  });
}

/** Clique le PREMIER bouton dont le texte (norme, espaces reduits) est
 *  EXACTEMENT `texte` ou se TERMINE par lui — tolere les emoji en tete
 *  ("📷 QR-Verfolgung" pour la cible "QR-Verfolgung") sans risquer un
 *  faux-positif sur un mot plus court contenu ailleurs. */
async function klickBoutonExact(page, texte) {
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

/** Stammdaten (table.tbl-karten) est une grille D'INPUTS EDITABLES : le nom
 *  vit dans <input class="inp cell">.value, jamais dans tr.innerText.
 *  (meme lecon que scripts/v10/schirm/proben/s25-s26-s28-konf2-voie4.schirm.mjs) */
async function ligneParValeurInput(page, tableSel, valeur) {
  const trs = await page.$$(`${tableSel} tbody tr`);
  for (const tr of trs) {
    const v = await page.evaluate((el) => { const i = el.querySelector("td input.inp.cell"); return i ? i.value : null; }, tr);
    if (v === valeur) return tr;
  }
  return null;
}

async function clocheLire(page, o) {
  const ouvert = await page.evaluate(() => {
    const b = document.querySelector("button.nbell");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!ouvert) return { ouvert: false, titres: [], textes: [] };
  await o.attendre(1200);
  const lu = await page.evaluate(() => {
    const panneau = document.querySelector(".nbell-panel");
    if (!panneau) return { present: false };
    const titres = [...panneau.querySelectorAll(".nc-t")].map((e) => (e.innerText || "").trim());
    const textes = [...panneau.querySelectorAll(".nc-x")].map((e) => (e.innerText || "").trim());
    return { present: true, titres, textes, brut: (panneau.innerText || "").replace(/\s+/g, " ").trim().slice(0, 900) };
  });
  await page.keyboard.press("Escape").catch(() => {});
  await o.attendre(300);
  return { ouvert: !!lu.present, titres: lu.titres || [], textes: lu.textes || [], brut: lu.brut || "" };
}

// ---------- S32 : AUCUN semis — la porte admin-accounts est deja cassee ----------
async function phaseS32(page, o) {
  const bilan = {};
  await naviZu(page, o, "TEAM", "Mein Konto");
  await o.attendre(3000); // laisse loadKonten() (et son eventuel echec) se resoudre
  const konto = await page.evaluate(() => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll(".sec-t, b")].find((e) => /TEAM & ROLLEN/i.test(e.textContent || ""));
    const table = document.querySelector("table.tbl");
    let ligneVide = null;
    if (table) ligneVide = [...table.querySelectorAll("tbody tr")].find((tr) => tr.querySelectorAll("td").length === 1);
    return {
      sectionPresente: !!sec,
      texteLigneVide: ligneVide ? norm(ligneVide.innerText) : null,
      nbLignesReelles: table ? table.querySelectorAll("tbody tr").length - (ligneVide ? 1 : 0) : null,
      chargeEncore: /Lädt/i.test(document.body.innerText || ""),
    };
  });
  o.mesure("s32_konto_table_etat", konto);
  bilan.konto = konto;

  await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  await o.attendre(3000);
  const stamm = await page.evaluate(() => {
    const boutons = [...document.querySelectorAll("button")].filter((b) => /Einladen/i.test(b.innerText || ""));
    const echantillon = boutons.slice(0, 4).map((b) => ({ disabled: b.disabled, title: b.getAttribute("title") }));
    return { nbBoutonsEinladen: boutons.length, echantillon };
  });
  o.mesure("s32_stammdaten_einladen_etat", stamm);
  bilan.stammdaten = stamm;
  return bilan;
}

// ---------- S33/S34 : construction du temoin ----------
async function assurerWitness(page, o) {
  await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  await o.attendre(2000);
  const deja = await ligneParValeurInput(page, "table.tbl-karten", WITNESS);
  if (deja) { o.mesure("s33_fiche_deja_presente", true); return { cree: false, deja: true }; }
  const nAvant = (await page.$$("table.tbl-karten tbody tr")).length;
  const clic = await klickText(page, "+ Mitarbeiter");
  o.ok(!!clic, "s33 : bouton « + Mitarbeiter » (Stammdaten) se clique");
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
  o.ok(!!verif, `s33 : « ${WITNESS} » apparait dans Stammdaten apres creation (lu via input.value)`);
  return { cree: true, verifie: !!verif };
}

async function fuehrerscheinSetzen(page, o) {
  await naviZu(page, o, "FUHRPARK", "Führerscheine");
  await o.attendre(2000);
  await page.evaluate((witness) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const s = document.querySelector("input.inp.search");
    if (s) { setter.call(s, witness); s.dispatchEvent(new Event("input", { bubbles: true })); }
  }, WITNESS);
  await o.attendre(900);
  const clicEdit = await page.evaluate((witness) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const row = [...document.querySelectorAll("table.tbl tbody tr")].find((tr) => norm(tr.innerText).includes(witness));
    if (!row) return { ok: false, motif: "ligne introuvable apres recherche" };
    const btn = row.querySelector("button.linkbtn");
    if (!btn) return { ok: false, motif: "bouton ✎ introuvable sur la ligne" };
    btn.click();
    return { ok: true };
  }, WITNESS);
  o.mesure("s33_fuehrerschein_ligne_click", clicEdit);
  if (!clicEdit.ok) return clicEdit;
  await o.attendre(900);
  const rempli = await page.evaluate(() => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const box = document.querySelector(".kf-item.blau .fp-form") || document.querySelector(".fp-form");
    if (!box) return { ok: false, motif: "formulaire d'edition introuvable" };
    const nr = box.querySelector("input.inp");
    if (nr) { setter.call(nr, "PKETTE-TEST-FS"); nr.dispatchEvent(new Event("input", { bubbles: true })); }
    const datum = box.querySelector("input[type=date]");
    if (datum) {
      setter.call(datum, "2030-06-30");
      datum.dispatchEvent(new Event("input", { bubbles: true }));
      datum.dispatchEvent(new Event("change", { bubbles: true }));
    }
    return { ok: true, nrTrouve: !!nr, datumTrouve: !!datum };
  });
  o.mesure("s33_fuehrerschein_rempli", rempli);
  await o.attendre(400);
  await klickText(page, "Speichern");
  await o.attendre(1200);
  const toast = await toastTexte(page);
  o.mesure("s33_fuehrerschein_toast", toast);
  return { ...rempli, toast };
}

async function assigneTemoin(page, o, nom) {
  let champTrouve = await page.evaluate(() => !!document.querySelector('input[list="k2-manames"]'));
  if (!champTrouve) {
    const ajoute = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button.btn-addp")].find((x) => /Mitarbeiter/.test(x.innerText || ""));
      if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
    });
    if (ajoute) await o.attendre(1200);
  }
  for (let i = 0; i < 8 && !champTrouve; i++) {
    champTrouve = await page.evaluate(() => !!document.querySelector('input[list="k2-manames"]'));
    if (!champTrouve) await o.attendre(500);
  }
  if (!champTrouve) return { ok: false, motif: "aucun input[list=k2-manames] apres 4s" };
  const pose = await page.evaluate((n) => {
    const champ = document.querySelector('input[list="k2-manames"]');
    if (!champ) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, n);
    champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.dispatchEvent(new Event("change", { bubbles: true }));
    champ.dispatchEvent(new Event("blur", { bubbles: true }));
    champ.blur();
    return champ.value === n;
  }, nom);
  await o.attendre(1500);
  const relu = await page.evaluate(() => {
    const c = document.querySelector('input[list="k2-manames"]');
    return c ? (c.value || "").trim() : null;
  });
  return { ok: pose && relu === nom, pose, relu };
}

async function creerKasten(page, o, titre, temoin) {
  await naviZu(page, o, "PLANUNG", "Wochenplan");
  await o.attendre(1800);
  const dejaLa = await page.evaluate((t) => [...document.querySelectorAll(".wm-name, .k2-name")]
    .some((e) => (e.value || e.textContent || "").trim() === t), titre);
  if (dejaLa) {
    const viaWm = await page.evaluate((t) => {
      const carte = [...document.querySelectorAll(".wm-card")]
        .find((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim() === t);
      if (!carte) return false;
      const top = carte.querySelector(".wm-top") || carte;
      top.scrollIntoView({ block: "center" }); top.click(); return true;
    }, titre);
    if (viaWm) await o.attendre(1200);
    const temoinAssigne = await assigneTemoin(page, o, temoin);
    return { ok: true, deja_la: true, temoin_assigne: temoinAssigne };
  }
  const addBtn = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
    if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
  if (!addBtn) return { ok: false, motif: "bouton « + Baustelle » introuvable" };
  await o.attendre(1200);
  const nomEcrit = await page.evaluate((nom) => {
    const champ = document.querySelector(".k2-name");
    if (!champ) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, nom); champ.dispatchEvent(new Event("input", { bubbles: true })); champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
    return true;
  }, titre);
  if (!nomEcrit) return { ok: false, motif: "champ .k2-name introuvable" };
  await o.attendre(700);
  const jourActive = await page.evaluate(() => { const b = document.querySelector(".k2-days .daychip"); if (!b) return false; b.click(); return true; });
  if (!jourActive) return { ok: false, motif: "aucun .daychip activable" };
  await o.attendre(1200);
  const temoinAssigne = await assigneTemoin(page, o, temoin);
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
  await o.attendre(600);
  return { ok: true, deja_la: false, temoin_assigne: temoinAssigne };
}

async function fahrtAnlegen(page, o) {
  await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
  await o.attendre(1800);
  await klickBoutonExact(page, "Fahrten");
  await o.attendre(1500);
  const dejaLa = await page.evaluate((bau) => (document.body.innerText || "").includes(bau) && /Fahrer fehlt|👥/i.test(document.body.innerText || ""), BAU);
  const res = await page.evaluate(({ witness, bau }) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const card = [...document.querySelectorAll(".uk-karte")].find((c) => norm(c.innerText).includes("Neue Fahrt"));
    if (!card) return { ok: false, motif: "carte «+ Neue Fahrt» introuvable" };
    const setNativeValue = (el, value) => {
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
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      setter.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const baustelleInput = card.querySelector('input[list="fg-baustellen"]');
    if (baustelleInput) setNativeValue(baustelleInput, bau);
    const selects = [...card.querySelectorAll("select")];
    const fahrerSel = selects[0] || null;
    const fahrzeugSel = selects[1] || null;
    let fahrerOk = false; let fahrerOptions = [];
    if (fahrerSel) {
      fahrerOptions = [...fahrerSel.options].map((op) => norm(op.textContent));
      const opt = [...fahrerSel.options].find((op) => norm(op.textContent) === witness);
      if (opt) { fahrerSel.value = opt.value; fahrerSel.dispatchEvent(new Event("change", { bubbles: true })); fahrerOk = true; }
    }
    let fahrzeugOk = false; let fahrzeugTexte = null;
    if (fahrzeugSel) {
      const opt = [...fahrzeugSel.options].find((op) => op.value && !op.disabled);
      if (opt) { fahrzeugSel.value = opt.value; fahrzeugSel.dispatchEvent(new Event("change", { bubbles: true })); fahrzeugOk = true; fahrzeugTexte = norm(opt.textContent); }
    }
    const texteInputs = [...card.querySelectorAll("input:not([list]):not([type=number])")];
    if (texteInputs[0]) setNativeValue(texteInputs[0], "08:00");
    if (texteInputs[1]) setNativeValue(texteInputs[1], "Basis Josan");
    if (texteInputs[2]) setNativeValue(texteInputs[2], bau);
    const plaetzeInput = card.querySelector("input[type=number]");
    if (plaetzeInput) setNativeValue(plaetzeInput, "3");
    return { ok: true, fahrerOk, fahrerOptionsEchantillon: fahrerOptions.slice(0, 6), fahrerWitnessPresent: fahrerOptions.includes(witness), fahrzeugOk, fahrzeugTexte };
  }, { witness: WITNESS, bau: BAU });
  o.mesure("s33_fahrt_form_rempli", { dejaLa, ...res });
  if (res.ok && res.fahrerOk) {
    const clicAnlegen = await klickBoutonExact(page, "Anlegen");
    o.mesure("s33_fahrt_clic_anlegen", clicAnlegen);
    await o.attendre(2000);
  }
  const toast = await toastTexte(page);
  o.mesure("s33_fahrt_toast", toast);
  return { ...res, toast };
}

async function unterkunftEinquartieren(page, o) {
  await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
  await o.attendre(1800);
  await klickBoutonExact(page, "Unterkünfte");
  await o.attendre(1500);
  const ouverture = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").includes("einquartieren"));
    if (!btn) return { ok: false };
    btn.scrollIntoView({ block: "center" }); btn.click();
    return { ok: true };
  });
  o.mesure("s33_uk_bouton_einquartieren", ouverture);
  if (!ouverture.ok) return ouverture;
  await o.attendre(900);
  const rempli = await page.evaluate((witness) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const nameInput = document.querySelector('input[list="uk-manames"]');
    if (nameInput) {
      setter.call(nameInput, witness);
      nameInput.dispatchEvent(new Event("input", { bubbles: true }));
      nameInput.dispatchEvent(new Event("change", { bubbles: true }));
    }
    return { ok: !!nameInput };
  }, WITNESS);
  o.mesure("s33_uk_nom_rempli", rempli);
  await o.attendre(400);
  const clicSoumettre = await klickBoutonExact(page, "Einquartieren");
  o.mesure("s33_uk_clic_einquartieren", clicSoumettre);
  await o.attendre(1800);
  const toast = await toastTexte(page);
  o.mesure("s33_uk_toast", toast);
  return { ...rempli, toast };
}

async function materialAusgeben(page, o) {
  await naviZu(page, o, "PLANUNG", "Material");
  await o.attendre(1800);
  await klickBoutonExact(page, "QR-Verfolgung");
  await o.attendre(1500);
  await klickBoutonExact(page, "Artikel");
  await o.attendre(1500);
  const ouverture = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").includes("Ausgeben"));
    if (!btn) return { ok: false, motif: "aucun bouton « Ausgeben / Zurücknehmen »" };
    if (btn.disabled) return { ok: false, motif: "bouton desactive (premier article essaye)" };
    btn.scrollIntoView({ block: "center" }); btn.click();
    const carte = btn.closest(".mat-qr-karte");
    return { ok: true, artikel: carte ? (carte.innerText || "").replace(/\s+/g, " ").slice(0, 80) : null };
  });
  o.mesure("s33_mat_artikel_ouvert", ouverture);
  if (!ouverture.ok) return ouverture;
  await o.attendre(900);
  const starten = await klickBoutonExact(page, "Materialausgabe starten");
  o.mesure("s33_mat_starten", starten);
  await o.attendre(1000);
  const baustelleEtMenge = await page.evaluate((bau) => {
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
    const selects = [...modal.querySelectorAll("select")];
    const baustelleSel = selects[0] || null;
    let baustelleOk = false; let baustelleChoisie = null; const baustelleOptions = baustelleSel ? [...baustelleSel.options].map((op) => norm(op.textContent)) : [];
    if (baustelleSel) {
      let opt = [...baustelleSel.options].find((op) => norm(op.textContent) === bau);
      if (!opt) opt = [...baustelleSel.options].find((op) => op.value);
      if (opt) { setV(baustelleSel, opt.value); baustelleOk = true; baustelleChoisie = norm(opt.textContent); }
    }
    const menge = modal.querySelector('input[type=number]');
    if (menge && !menge.value) setV(menge, "1");
    return { ok: true, baustelleOk, baustelleChoisie, baustelleOptions: baustelleOptions.slice(0, 12), mengeValeur: menge ? menge.value : null };
  }, BAU);
  o.mesure("s33_mat_baustelle_menge", baustelleEtMenge);
  await o.attendre(700);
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
    let fait = false; let mode = null;
    for (const sel of [...modal.querySelectorAll("select")]) {
      const opt = [...sel.options].find((op) => norm(op.textContent) === witness);
      if (opt) { setV(sel, opt.value); fait = true; mode = "select"; break; }
    }
    if (!fait) {
      const inp = modal.querySelector('input[list="mat-empfaenger"]');
      if (inp) { setV(inp, witness); fait = true; mode = "input"; }
    }
    return { ok: fait, mode };
  }, WITNESS);
  o.mesure("s33_mat_empfaenger", empf);
  await o.attendre(700);
  await page.evaluate(() => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const modal = document.querySelector(".mat-aktion-sheet");
    if (!modal) return;
    const lab = [...modal.querySelectorAll("label.lbl")].find((l) => (l.innerText || "").includes("Warum NICHT"));
    if (lab) { const inp = lab.querySelector("input"); if (inp) { setter.call(inp, "P-KETTE Testfall — armement de la cascade Austritt"); inp.dispatchEvent(new Event("input", { bubbles: true })); } }
  });
  await o.attendre(400);
  const etatBouton = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".mat-aktion-sheet button")].find((x) => (x.innerText || "").includes("Ausgabe verbindlich buchen"));
    return b ? { present: true, disabled: b.disabled, title: b.getAttribute("title") } : { present: false };
  });
  o.mesure("s33_mat_bouton_buchen_etat", etatBouton);
  const buchen = await klickBoutonExact(page, "Ausgabe verbindlich buchen");
  o.mesure("s33_mat_buchen_klick", buchen);
  await o.attendre(1800);
  const toast = await toastTexte(page);
  o.mesure("s33_mat_toast", toast);
  return { ouverture, starten, baustelleEtMenge, empf, etatBouton, buchen, toast };
}

async function witnessEntfernen(page, o) {
  await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  await o.attendre(2000);
  const ligne = await ligneParValeurInput(page, "table.tbl-karten", WITNESS);
  if (!ligne) { o.mesure("s33_retrait_ligne_absente", true); return { ok: false }; }
  const clicX = await page.evaluate((tr) => {
    const btn = tr.querySelector("button.edp-del");
    if (!btn) return false; btn.scrollIntoView({ block: "center" }); btn.click(); return true;
  }, ligne);
  o.mesure("s33_retrait_clic_x", clicX);
  await o.attendre(1000);
  const dialogue = await page.evaluate(() => {
    const box = document.querySelector(".modal-bg .frage-box, .modal-bg .modal");
    return box ? (box.innerText || "").replace(/\s+/g, " ").trim().slice(0, 500) : null;
  });
  o.mesure("s33_retrait_dialogue_texte", dialogue);
  const rempli = await page.evaluate(() => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const inp = document.querySelector(".modal-bg input.frage-voll");
    if (!inp) return false;
    setter.call(inp, "LÖSCHEN");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  });
  o.mesure("s33_retrait_mot_rempli", rempli);
  await o.attendre(400);
  const confirmClic = await page.evaluate(() => {
    const btn = document.querySelector(".modal-bg .m-actions button.btn-prim");
    if (!btn || btn.disabled) return { ok: false, disabled: !!(btn && btn.disabled) };
    btn.click(); return { ok: true };
  });
  o.mesure("s33_retrait_confirm_clic", confirmClic);
  await o.attendre(1500);
  const toast = await toastTexte(page);
  o.mesure("s33_retrait_toast", toast);
  // la cascade (verwaltungRepository.mitarbeiterEntfernt) part en fire-and-forget
  // (App.jsx .then()/.catch()) : on laisse le temps aux imports dynamiques et
  // aux ecritures des trois branches (fahrgemeinschaft/unterkunft/material) de finir.
  await o.attendre(4500);
  return { ok: !!(clicX && rempli && confirmClic.ok), dialogue, toast };
}

// ---------- lectures apres retrait ----------
async function liesFahrgemeinschaft(page, o) {
  await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
  await o.attendre(1800);
  await klickBoutonExact(page, "Fahrten");
  await o.attendre(1800);
  const res = await page.evaluate((bau, witness) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const chips = [...document.querySelectorAll(".wchip.red")]
      .filter((c) => /Fahrer fehlt/i.test(c.innerText || "") || /Fahrer fehlt/i.test(c.getAttribute("title") || ""));
    const bodyTxt = norm(document.body.innerText);
    return {
      chipTrouve: chips.length > 0,
      chipTexte: chips[0] ? norm(chips[0].innerText) : null,
      chipTitle: chips[0] ? chips[0].getAttribute("title") : null,
      baustelleVisible: bodyTxt.includes(bau),
      fahrerNomVisible: bodyTxt.includes(witness),
    };
  }, BAU, WITNESS);
  o.mesure("s33_fg_apres_retrait", res);
  return res;
}

async function liesMaterial(page, o) {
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
  o.mesure("s33_mat_apres_retrait", { uebersicht, bericht });
  return { uebersicht, bericht };
}

async function liesUnterkunft(page, o) {
  await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
  await o.attendre(1800);
  await klickBoutonExact(page, "Unterkünfte");
  await o.attendre(1800);
  const res = await page.evaluate((witness) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const row = [...document.querySelectorAll("tr")].find((tr) => norm(tr.innerText).includes(witness));
    if (!row) return { trouve: false };
    return { trouve: true, texteLigne: norm(row.innerText).slice(0, 300) };
  }, WITNESS);
  o.mesure("s33_uk_apres_retrait", res);
  return res;
}

async function liesVerlauf(page, o) {
  await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
  await o.attendre(2500);
  await page.evaluate((witness) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const s = document.querySelector("input.inp.search");
    if (s) { setter.call(s, witness); s.dispatchEvent(new Event("input", { bubbles: true })); }
  }, WITNESS);
  await o.attendre(1500);
  const LABELS = ["Fahrer entfallen — Mitarbeiter entfernt", "Mitfahrer entfallen — Mitarbeiter entfernt",
    "Belegung beendet", "Ausgabe offen nach Austritt", "Mitarbeiter entfernt"];
  const res = await page.evaluate((witness, labels) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const lignes = [...document.querySelectorAll("tr")].filter((tr) => norm(tr.innerText).includes(witness))
      .map((tr) => norm(tr.innerText).slice(0, 260));
    const labelsTrouves = labels.filter((l) => lignes.some((ln) => ln.includes(l)));
    return { nbLignesTemoin: lignes.length, lignesEchantillon: lignes.slice(0, 15), labelsTrouves };
  }, WITNESS, LABELS);
  o.mesure("s33_verlauf_temoin", res);
  return res;
}

async function liesLohnMonat(page, o) {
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
  const ligne = await page.evaluate((witness) => {
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const row = [...document.querySelectorAll("tr.lm-row")].find((tr) => norm(tr.innerText).includes(witness));
    if (!row) return { trouve: false, corpsEcran: norm(document.body.innerText).slice(0, 800) };
    const chip = [...row.querySelectorAll(".wchip")].find((c) => (c.innerText || "").includes("ausgeschieden"));
    return { trouve: true, texteLigne: norm(row.innerText).slice(0, 220), chipTexte: chip ? norm(chip.innerText) : null, chipTitle: chip ? chip.getAttribute("title") : null };
  }, WITNESS);
  o.mesure("s34_lohnmonat_ligne", ligne);
  return ligne;
}

async function liesGlochenDomaines(page, o) {
  const domaines = [["Fahrgemeinschaft", "s33_glocke_fg"], ["Unterkunft", "s33_glocke_uk"], ["Material", "s33_glocke_mat"]];
  const res = {};
  for (const [label, cle] of domaines) {
    try {
      const r = await profilWechseln(page, o, label);
      if (!r.ok) { res[cle] = { ok: false, motif: r.grund }; o.mesure(cle, res[cle]); continue; }
      await o.attendre(1200);
      const cloche = await clocheLire(page, o);
      res[cle] = { ok: true, ...cloche };
      o.mesure(cle, res[cle]);
    } catch (e) {
      res[cle] = { ok: false, motif: String((e && e.message) || e) };
      o.mesure(cle, res[cle]);
    }
  }
  await profilWechseln(page, o, "Administrator");
  return res;
}

// ============================================================
export const probe = {
  nom: "s32-s33-s34-konf2-voie1",
  braucht: "sitzung",
  origine: "S32.fix.json + S33.fix.json + S34.fix.json (2026-09-04/05) — CONFIRMATION A L'ECRAN, ordre de le propriétaire 19h50 (lignes repariert[] uniquement, lot voie1)",
  joue: async (page, o) => {
    const bilan = { s32: {}, s33: {}, s34: {} };

    // capture INDEPENDANTE du vrai statut HTTP d'admin-accounts, sans
    // dependre de comment l'ecran le restitue.
    const adminAccountsReponses = [];
    page.on("response", (res) => {
      try { if (/admin-accounts/.test(res.url())) adminAccountsReponses.push({ status: res.status(), url: res.url() }); } catch { /* ignore */ }
    });

    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("bilan", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif au depart");

    // ================= S32 =================
    try { bilan.s32 = await phaseS32(page, o); }
    catch (e) { bilan.s32 = { erreur: String((e && e.message) || e) }; o.mesure("s32_erreur", bilan.s32); }
    o.mesure("s32_admin_accounts_reponses", adminAccountsReponses.slice(0, 10));
    bilan.s32.admin_accounts_reponses = adminAccountsReponses.slice(0, 10);

    // ================= S33 / S34 : construction =================
    try { bilan.s33.fiche = await assurerWitness(page, o); } catch (e) { bilan.s33.fiche = { erreur: String((e && e.message) || e) }; }
    try { bilan.s33.fuehrerschein = await fuehrerscheinSetzen(page, o); } catch (e) { bilan.s33.fuehrerschein = { erreur: String((e && e.message) || e) }; }
    try { bilan.s33.kasten = await creerKasten(page, o, BAU, WITNESS); } catch (e) { bilan.s33.kasten = { erreur: String((e && e.message) || e) }; }
    try { bilan.s33.fahrt = await fahrtAnlegen(page, o); } catch (e) { bilan.s33.fahrt = { erreur: String((e && e.message) || e) }; }
    try { bilan.s33.unterkunft_avant = await unterkunftEinquartieren(page, o); } catch (e) { bilan.s33.unterkunft_avant = { erreur: String((e && e.message) || e) }; }
    try { bilan.s33.material_avant = await materialAusgeben(page, o); } catch (e) { bilan.s33.material_avant = { erreur: String((e && e.message) || e) }; }

    // ================= retrait unique =================
    try { bilan.s33.retrait = await witnessEntfernen(page, o); } catch (e) { bilan.s33.retrait = { erreur: String((e && e.message) || e) }; }

    // ================= lectures apres retrait =================
    try { bilan.s33.fg_apres = await liesFahrgemeinschaft(page, o); } catch (e) { bilan.s33.fg_apres = { erreur: String((e && e.message) || e) }; }
    try { bilan.s33.mat_apres = await liesMaterial(page, o); } catch (e) { bilan.s33.mat_apres = { erreur: String((e && e.message) || e) }; }
    try { bilan.s33.uk_apres = await liesUnterkunft(page, o); } catch (e) { bilan.s33.uk_apres = { erreur: String((e && e.message) || e) }; }
    try { bilan.s33.verlauf = await liesVerlauf(page, o); } catch (e) { bilan.s33.verlauf = { erreur: String((e && e.message) || e) }; }
    try { bilan.s34.lohnmonat = await liesLohnMonat(page, o); } catch (e) { bilan.s34.lohnmonat = { erreur: String((e && e.message) || e) }; }
    try { bilan.s33.cloches = await liesGlochenDomaines(page, o); } catch (e) { bilan.s33.cloches = { erreur: String((e && e.message) || e) }; }

    o.mesure("bilan", bilan);
  },
};
