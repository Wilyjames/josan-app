// ============================================================
//  06.09.2026 — voie3 · CONFIRMATION A L'ECRAN (KONF2), S65.
//  Rejoue UNIQUEMENT les six lignes repariert[] de 65.fix.json
//  (correcteur Opus, 05.09) : la reponse du Mitarbeiter dans l'affaire,
//  la fermeture automatique quand plus personne n'est attendu, la trace
//  Verlauf stellungnahme_beantwortet, les 2 cloches (jamais 4), le chip
//  + formulaire « Antwort erfassen » dans StellungnahmeBereich.jsx, et
//  la symetrie du retrait d'un verursacher sur sa reponse.
//  NE REJOUE PAS le scenario S65 entier (acte central puenktlichkeit —
//  decision 20, hors mandat de cette confirmation) : construit la SEULE
//  affaire minimale necessaire (1 Stellungnahme, 1 verursacher nomme,
//  Tomasz Wójcik — deja seme par une vague precedente, P-KETTE, jamais
//  un des 66 reels), la joue au geste reel, lit, et RETIRE son propre
//  semis en fin de sonde (troupe DEDIEE, pas partagee).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const BETREFF = "P-KETTE-S65-KONF2-V3 — Verspätung 38 Min";
const BAUSTELLE = "P-KETTE-S65-KONF2-V3";
const MA_NOM = "Tomasz Wójcik";
const ANTWORT_TXT = "Pociąg z Hanau odwołany, następny o 7:10. To nie moja wina.";

const corps = (page) => page.evaluate(() => ((document.querySelector("main.main") || document.querySelector(".main") || document.body).innerText || "").replace(/\s+/g, " "));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

/** Cree Tomasz Wójcik dans Stammdaten s'il n'existe pas deja (meme geste
 *  que s65-confirm-voie5.schirm.mjs — semis P-KETTE partage entre vagues). */
async function assurerTomasz(page, o) {
  const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  o.ok(nav.ok, `S65 : VERWALTUNG > Stammdaten atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
  if (!nav.ok) return false;
  await o.attendre(1500);
  let c = await corps(page);
  if (c.includes(MA_NOM)) { o.mesure("s65k2_tomasz_deja_present", true); return true; }
  o.mesure("s65k2_tomasz_deja_present", false);
  const r = await page.evaluate((nom) => {
    const b = [...document.querySelectorAll("button")].find((x) => /^\+\s*mitarbeiter$/i.test((x.innerText || "").trim()));
    if (!b) return { ok: false, grund: "bouton + Mitarbeiter absent" };
    b.click();
    return { ok: true };
  }, MA_NOM);
  if (!r.ok) { o.mesure("s65k2_creation_tomasz", r); return false; }
  await o.attendre(1200);
  const ecrit = await page.evaluate((nom) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const candidats = [...document.querySelectorAll("table.tbl input")].filter((i) => (i.value || "") === "Neuer Mitarbeiter");
    const champ = candidats[candidats.length - 1];
    if (!champ) return false;
    setter.call(champ, nom);
    champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, MA_NOM);
  o.mesure("s65k2_creation_tomasz_ecrit", ecrit);
  await o.attendre(1200);
  c = await corps(page);
  return c.includes(MA_NOM);
}

/** Supprime TOUTES les cartes (offen ou erledigt) dont le texte contient
 *  `betreff` — pre-nettoyage (laufs precedents interrompus) ET nettoyage
 *  final. Best-effort, boucle bornee : chaque suppression fait disparaitre
 *  une carte, donc une carte qui resiste n'en bloque pas une autre. */
async function supprimerCartesCorrespondantes(page, o, betreff) {
  const resultats = [];
  for (let tour = 0; tour < 5; tour++) {
    const trouve = await page.evaluate((betreff) => {
      let carte = [...document.querySelectorAll(".kf-item.rot")].find((c) => (c.innerText || "").includes(betreff));
      let etat = "offen";
      if (!carte) {
        carte = [...document.querySelectorAll("details.st-erledigt")].find((d) => (d.innerText || "").includes(betreff));
        etat = "erledigt";
        if (carte) carte.open = true;
      }
      if (!carte) return { ok: false };
      const btn = [...carte.querySelectorAll("button")].find((b) => /🗑/.test(b.innerText || ""));
      if (!btn) return { ok: false, motif: "bouton 🗑 absent", etat };
      btn.click();
      return { ok: true, etat };
    }, betreff);
    if (!trouve.ok) { resultats.push(trouve); break; }
    await o.attendre(700);
    const frageOk = await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
    if (!frageOk) { resultats.push({ ...trouve, frage: false }); break; }
    await page.evaluate((grundTxt) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      const mot = [...document.querySelectorAll(".modal-bg input")].find((i) => /Zum Bestätigen dieses Wort/.test(i.getAttribute("aria-label") || ""));
      if (mot) { setter.call(mot, "LÖSCHEN"); mot.dispatchEvent(new Event("input", { bubbles: true })); }
      const grundEls = [...document.querySelectorAll(".modal-bg input, .modal-bg textarea")].filter((i) => /Grund/i.test(i.getAttribute("aria-label") || ""));
      const grund = grundEls[grundEls.length - 1];
      if (grund) {
        const s2 = Object.getOwnPropertyDescriptor(grund.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype, "value").set;
        s2.call(grund, grundTxt);
        grund.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, "P-KETTE mesureur (voie3, KONF2) — nettoyage du sol dedie (S65)");
    await o.attendre(500);
    const valide = await page.evaluate(() => {
      const b = document.querySelector(".modal-bg .m-actions .btn-prim");
      if (!b || b.disabled) return { ok: false, disabled: !!(b && b.disabled) };
      b.click(); return { ok: true };
    });
    resultats.push({ ...trouve, valide });
    await o.attendre(1200);
  }
  return resultats;
}

const champDefinir = (sel, valeur) => `(() => {
  const el = ${sel};
  if (!el) return { ok: false };
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype
    : el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, ${JSON.stringify(valeur)});
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, relu: el.value };
})()`;

export const probe = {
  nom: "s65-stellungnahme-antwort-konf2-voie3",
  braucht: "sitzung",
  origine: "65.fix.json (correcteur Opus, 05.09) — confirmation KONF2 (voie3), lignes repariert[] UNIQUEMENT",
  joue: async (page, o) => {
    const bilan = { creation: null, avant: null, apres: null, cloche: null, verlauf: null, nettoyage: null };
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `S65k2 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s65k2_bilan", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "S65k2 : role Administrator actif au depart");

    const tomaszOk = await assurerTomasz(page, o);
    o.ok(tomaszOk, `S65k2 : Mitarbeiter « ${MA_NOM} » disponible dans Stammdaten (${tomaszOk})`);
    if (!tomaszOk) { o.mesure("s65k2_bilan", bilan); return; }

    // ---- Role : Teamleiter si la tuile existe, sinon Administrator substitue.
    const rT = await profilWechseln(page, o, "Teamleiter");
    o.mesure("s65k2_role_teamleiter", rT);
    const roleActif = rT.ok ? "Teamleiter" : "Administrator (substitue)";
    if (!rT.ok) await assurerAdministrator(page, o);
    o.ok(true, `S65k2 : role actif pour la Notation = ${roleActif}`);

    const nav = await naviZu(page, o, "PLANUNG", "Notation & Stellungnahme");
    o.ok(nav.ok, `S65k2 : PLANUNG > Notation & Stellungnahme atteint sous ${roleActif}${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) { o.mesure("s65k2_bilan", bilan); return; }
    await o.attendre(1500);

    // ---- PRE-NETTOYAGE : un lauf precedent de CETTE MEME sonde (mise au
    //      point de l'instrument) a pu laisser une carte homonyme — jamais
    //      un objet partage avec une autre voie (betreff/baustelle prefixes
    //      P-KETTE-S65-KONF2-V3, proteges nulle part ailleurs).
    const preNettoyage = await supprimerCartesCorrespondantes(page, o, BETREFF);
    o.mesure("s65k2_pre_nettoyage", preNettoyage);
    if (preNettoyage.length) await o.attendre(1000);

    // ---- ETAPE 0 : releve de la cloche AVANT tout (baseline).
    const clocheOuvrir = () => page.evaluate(() => {
      const b = document.querySelector("button.nbell");
      if (!b) return { ok: false };
      b.click(); return { ok: true };
    });
    const clocheLire = () => page.evaluate(() => {
      const p = document.querySelector(".nbell-panel");
      return p ? (p.innerText || "").replace(/\s+/g, " ").slice(0, 1500) : null;
    });
    const clocheFermer = () => page.evaluate(() => { document.querySelector(".nbell")?.click(); });
    await clocheOuvrir(); await o.attendre(800);
    const clocheAvant = await clocheLire();
    o.mesure("s65k2_cloche_avant", clocheAvant);
    await clocheFermer(); await o.attendre(400);

    // ============================================================
    // (1) CREATION DE L'AFFAIRE — ＋ Erfassen, baustelle+betreff+text,
    //     verursacher = Tomasz Wójcik (P-KETTE, seul nomme).
    // ============================================================
    const offenAvant = (await corps(page)).match(/STELLUNGNAHMEN[^(]*\((\d+)/);
    o.mesure("s65k2_offen_avant", offenAvant ? offenAvant[1] : null);

    const clicErfassen = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Erfassen/.test(x.innerText || "") && x.closest(".sec-h"));
      if (!b) return false; b.click(); return true;
    });
    o.ok(clicErfassen, `S65k2 : bouton « ＋ Erfassen » cliqué (formulaire « Stellungnahme erfassen » ouvert)${clicErfassen ? "" : " — ABSENT"}`);
    if (!clicErfassen) { o.mesure("s65k2_bilan", bilan); return; }
    await o.attendre(800);

    const rBaustelle = await page.evaluate(champDefinir(`document.querySelectorAll(".st-formular .fp-form input.inp")[0]`, BAUSTELLE));
    const rBetreff = await page.evaluate(champDefinir(`document.querySelectorAll(".st-formular .fp-form input.inp")[1]`, BETREFF));
    const rText = await page.evaluate(champDefinir(`document.querySelector(".st-formular .fp-form textarea.inp")`, "Ankunft 07:38 statt 07:00 — 38 Min. Verspätung (Zug ausgefallen)."));
    o.mesure("s65k2_form_champs", { rBaustelle, rBetreff, rText });
    await o.attendre(400);

    const rVerursacher = await page.evaluate((nom) => {
      const sel = document.querySelector(".st-formular .st-verursacher select.inp");
      if (!sel) return { ok: false, grund: "select verursacher absent" };
      const opt = [...sel.options].find((o2) => (o2.textContent || "").trim() === nom);
      if (!opt) return { ok: false, grund: `option « ${nom} » absente`, options: [...sel.options].map((o2) => o2.textContent) };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    }, MA_NOM);
    o.mesure("s65k2_verursacher_choisi", rVerursacher);
    await o.attendre(500);
    const chipVerursacher = await page.evaluate((nom) => {
      const chips = [...document.querySelectorAll(".st-formular .st-chips button")].map((b) => (b.innerText || "").trim());
      return chips.find((t) => t.includes(nom)) || null;
    }, MA_NOM);
    o.ok(!!chipVerursacher, `S65k2 : pastille verursacher « ${chipVerursacher}» presente dans le formulaire (nomme != coupable — decision 08.08)${chipVerursacher ? "" : " — ABSENTE"}`);

    const clicSpeichern = await page.evaluate(() => {
      const b = [...document.querySelectorAll(".st-formular .st-akt button.btn-prim")].find((x) => /Speichern/.test(x.innerText || ""));
      if (!b) return false; b.click(); return true;
    });
    o.ok(clicSpeichern, `S65k2 : « Speichern » cliqué${clicSpeichern ? "" : " — bouton absent"}`);
    await o.attendre(1500);
    const corpsApresCreation = await corps(page);
    const toastCreation = /Stellungnahme gespeichert/.test(corpsApresCreation);
    o.mesure("s65k2_toast_creation", toastCreation);
    const offenApresCreation = (corpsApresCreation.match(/STELLUNGNAHMEN[^(]*\((\d+)/) || [])[1];
    o.mesure("s65k2_offen_apres_creation", offenApresCreation);
    bilan.creation = { toastCreation, offenAvant: offenAvant ? offenAvant[1] : null, offenApresCreation };

    // ---- Localiser la carte + la SchuldZeile de Tomasz.
    const carteTrouvee = await page.evaluate((betreff) => {
      const cartes = [...document.querySelectorAll(".kf-item.rot")];
      const carte = cartes.find((c) => (c.innerText || "").includes(betreff));
      if (!carte) return { ok: false, cartes: cartes.length };
      carte.setAttribute("data-s65k2", "carte");
      return { ok: true, texte: (carte.innerText || "").replace(/\s+/g, " ").slice(0, 600) };
    }, BETREFF);
    o.ok(carteTrouvee.ok, `S65k2 : carte de l'affaire « ${BETREFF} » localisee dans STELLUNGNAHMEN (offen)${carteTrouvee.ok ? "" : " — ABSENTE"}`);
    o.mesure("s65k2_carte_creee", carteTrouvee);
    if (!carteTrouvee.ok) { o.mesure("s65k2_bilan", bilan); return; }

    // ============================================================
    // (2) AVANT REPONSE — chip « Antwort steht aus », ordre des boutons,
    //     et REPARIERT #6 : aucune UI d'edition du verursacher.
    // ============================================================
    const avantReponse = await page.evaluate((nom) => {
      const carte = document.querySelector('[data-s65k2="carte"]');
      const ligne = carte && [...carte.querySelectorAll(".st-schuld")].find((z) => (z.innerText || "").includes(nom));
      if (!ligne) return { ok: false };
      const enfants = [...ligne.children].map((e) => (e.className || "") + "::" + (e.innerText || e.textContent || "").trim().slice(0, 40));
      const chipAntwort = [...ligne.querySelectorAll("span.kf-chip")].map((s) => s.innerText.trim()).find((t) => /Antwort/i.test(t));
      const boutons = [...ligne.querySelectorAll("button")].map((b) => b.innerText.trim());
      const idxAntwortBtn = boutons.findIndex((t) => /Antwort erfassen/.test(t));
      const idxSchuldBtn = boutons.findIndex((t) => /Schuldfrage entscheiden/.test(t));
      // #6 : aucun bouton d'edition/retrait du verursacher sur la carte entiere.
      const boutonsCarte = [...carte.querySelectorAll("button")].map((b) => b.innerText.trim());
      const editUiPresente = boutonsCarte.some((t) => /bearbeiten|edit|entfernen|verursacher/i.test(t));
      return { ok: true, enfants, chipAntwort, boutons, idxAntwortBtn, idxSchuldBtn, boutonsCarte, editUiPresente };
    }, MA_NOM);
    o.mesure("s65k2_avant_reponse", avantReponse);
    // Chrome REEL (non headless) rend `innerText` APRES `text-transform`
    // CSS (.kf-chip est mis en capitales a l'ecran) : comparaison
    // insensible a la casse, le TEXTE SOURCE (via tt()) restant le seul
    // qui compte pour la ligne repariert#5.
    o.ok(avantReponse.ok && /^💬\s*antwort steht aus$/i.test(avantReponse.chipAntwort || ""),
      `S65k2 repariert#5 : chip AVANT reponse = « ${avantReponse.chipAntwort} » (source « 💬 Antwort steht aus », rendu en capitales par le CSS .kf-chip — texte identique)`);
    o.ok(avantReponse.ok && avantReponse.idxAntwortBtn >= 0 && (avantReponse.idxSchuldBtn < 0 || avantReponse.idxAntwortBtn < avantReponse.idxSchuldBtn),
      `S65k2 repariert#5 : bouton « 💬 Antwort erfassen » present et avant « ⚖ Schuldfrage entscheiden » dans la ligne (idxAntwort=${avantReponse.idxAntwortBtn}, idxSchuld=${avantReponse.idxSchuldBtn})`);
    o.ok(avantReponse.ok && !avantReponse.editUiPresente,
      `S65k2 repariert#6 : AUCUN bouton d'edition/retrait du verursacher sur la carte (attendu — aucune UI d'edition d'une Stellungnahme existante n'existe dans StellungnahmeBereich.jsx) : boutons de la carte = ${JSON.stringify(avantReponse.boutonsCarte)}`);

    // ---- Garde #2 : bouton « Antwort speichern » desactive tant que le texte est vide.
    const clicAntwortErfassen = await page.evaluate((nom) => {
      const carte = document.querySelector('[data-s65k2="carte"]');
      const ligne = carte && [...carte.querySelectorAll(".st-schuld")].find((z) => (z.innerText || "").includes(nom));
      const btn = ligne && [...ligne.querySelectorAll("button")].find((b) => /Antwort erfassen/.test(b.innerText || ""));
      if (!btn) return { ok: false };
      btn.click(); return { ok: true };
    }, MA_NOM);
    o.ok(clicAntwortErfassen.ok, `S65k2 : « 💬 Antwort erfassen » cliqué${clicAntwortErfassen.ok ? "" : " — bouton absent"}`);
    await o.attendre(600);
    const formVideDisabled = await page.evaluate(() => {
      const btn = [...document.querySelectorAll(".st-antwort button.btn-ghost.sm")].find((b) => /Antwort speichern/.test(b.innerText || ""));
      return btn ? btn.disabled : null;
    });
    o.ok(formVideDisabled === true, `S65k2 repariert#1 (garde texte) : « ✓ Antwort speichern » DESACTIVE quand le texte est vide (disabled=${formVideDisabled})`);

    // ---- Ecrire la reponse + une date de SAISIE distincte (Eingegangen am).
    const rTexte = await page.evaluate(champDefinir(`document.querySelector(".st-antwort textarea.inp")`, ANTWORT_TXT));
    o.mesure("s65k2_reponse_texte_ecrit", rTexte);
    const DATE_SAISIE = "2026-09-22";
    const rDate = await page.evaluate(champDefinir(`document.querySelector(".st-antwort input[type=date]")`, DATE_SAISIE));
    o.mesure("s65k2_reponse_date_ecrite", rDate);
    await o.attendre(400);
    const boutonActifApresTexte = await page.evaluate(() => {
      const btn = [...document.querySelectorAll(".st-antwort button.btn-ghost.sm")].find((b) => /Antwort speichern/.test(b.innerText || ""));
      return btn ? !btn.disabled : null;
    });
    o.ok(boutonActifApresTexte === true, `S65k2 repariert#1 (garde texte) : « ✓ Antwort speichern » REACTIVE des que le texte est rempli (actif=${boutonActifApresTexte})`);

    const clicAntwortSpeichern = await page.evaluate(() => {
      const btn = [...document.querySelectorAll(".st-antwort button.btn-ghost.sm")].find((b) => /Antwort speichern/.test(b.innerText || ""));
      if (!btn || btn.disabled) return { ok: false, disabled: !!(btn && btn.disabled) };
      btn.click(); return { ok: true };
    });
    o.ok(clicAntwortSpeichern.ok, `S65k2 : « ✓ Antwort speichern » cliqué${clicAntwortSpeichern.ok ? "" : ` — ${JSON.stringify(clicAntwortSpeichern)}`}`);

    // ============================================================
    //  ON SONDE LE FAIT, PAS UNE DUREE (meme regle que la sonde S67
    //  corrigee, 05.09) : `stellungnahmeAntworten` part sur un VRAI
    //  aller-retour reseau (base d'exploitation reelle), et son
    //  invalidation de cache ("notation") + re-rendu peuvent depasser
    //  1-2 s. On attend jusqu'a 25 s que le compteur « offen » BOUGE.
    // ============================================================
    let corpsApresReponse = "";
    let offenApresReponse = null;
    let toastReponse = false;
    for (let i = 0; i < 25; i++) {
      corpsApresReponse = await corps(page);
      if (!toastReponse) toastReponse = /Stellungnahme beantwortet/.test(corpsApresReponse);
      offenApresReponse = (corpsApresReponse.match(/STELLUNGNAHMEN[^(]*\((\d+)/) || [])[1];
      if (offenApresReponse != null && offenApresCreation != null && +offenApresReponse !== +offenApresCreation) break;
      await o.attendre(1000);
    }

    // ============================================================
    // (3) APRES REPONSE — repariert #1 (texte/date conserves), #2 (fermeture
    //     automatique), #5 (chip + texte relus, y compris sous ERLEDIGT).
    // ============================================================
    o.mesure("s65k2_toast_reponse", toastReponse);
    o.mesure("s65k2_offen_apres_reponse", offenApresReponse);
    o.ok(offenApresReponse != null && offenApresCreation != null && +offenApresReponse === +offenApresCreation - 1,
      `S65k2 repariert#2 : le compteur « offen » descend de 1 SANS clic sur « Erledigt » (avant reponse ${offenApresCreation}, apres ${offenApresReponse}) — fermeture automatique quand plus personne n'est attendu`);

    const carteEncoreOuverte = await page.evaluate((betreff) => [...document.querySelectorAll(".kf-item.rot")].some((c) => (c.innerText || "").includes(betreff)), BETREFF);
    o.mesure("s65k2_carte_encore_dans_offen", carteEncoreOuverte);

    // ---- Ouvrir la section ERLEDIGT, deplier la carte, relire (sonde le
    //      fait : le re-rendu de la section peut suivre le compteur d'un tick).
    let detailsOuvert = { ok: false };
    for (let i = 0; i < 15; i++) {
      detailsOuvert = await page.evaluate((betreff) => {
        const det = [...document.querySelectorAll("details.st-erledigt")].find((d) => (d.innerText || "").includes(betreff));
        if (!det) return { ok: false };
        det.open = true;
        return { ok: true, texte: (det.innerText || "").replace(/\s+/g, " ") };
      }, BETREFF);
      if (detailsOuvert.ok) break;
      await o.attendre(1000);
    }
    o.ok(detailsOuvert.ok, `S65k2 repariert#2 : l'affaire est retrouvee sous ERLEDIGT (fermee automatiquement, jamais par un clic manuel)${detailsOuvert.ok ? "" : " — ABSENTE de ERLEDIGT"}`);
    o.mesure("s65k2_erledigt_texte", detailsOuvert.texte || null);

    const lectureFinale = await page.evaluate((nom, betreff) => {
      const zone = [...document.querySelectorAll("details.st-erledigt")].find((d) => (d.innerText || "").includes(betreff) && (d.innerText || "").includes(nom));
      if (!zone) return { ok: false };
      const chip = [...zone.querySelectorAll(".kf-chip")].map((s) => s.innerText.trim());
      const antwortLigne = [...zone.querySelectorAll(".st-antwort-lang")].map((s) => (s.innerText || "").trim())[0] || null;
      return { ok: true, chips: chip, antwortLigne };
    }, MA_NOM, BETREFF);
    o.mesure("s65k2_lecture_finale_erledigt", lectureFinale);
    const texteConserve = lectureFinale.ok && lectureFinale.antwortLigne && lectureFinale.antwortLigne.includes(ANTWORT_TXT);
    o.ok(texteConserve, `S65k2 repariert#1+#5 : sous ERLEDIGT, la reponse de ${MA_NOM} est relue mot pour mot sous sa decision — ligne lue : « ${lectureFinale.antwortLigne} »`);
    const dateConservee = lectureFinale.ok && lectureFinale.antwortLigne && /22\.09\.2?6?/.test(lectureFinale.antwortLigne);
    o.mesure("s65k2_date_saisie_conservee", { attendu: DATE_SAISIE, dateConservee, ligne: lectureFinale.antwortLigne });

    bilan.avant = avantReponse; bilan.apres = { toastReponse, offenApresReponse, detailsOuvert: detailsOuvert.ok, lectureFinale };

    // ============================================================
    // (4) LA CLOCHE DE RETOUR — repariert #4 : « 2, jamais 4 ».
    //     Lue SANS changer de role (dispo:<role actif> = erstelltVon).
    // ============================================================
    let clocheApres = null;
    for (let i = 0; i < 10; i++) {
      await clocheFermer(); await o.attendre(300);
      await clocheOuvrir(); await o.attendre(800);
      clocheApres = await clocheLire();
      if (clocheApres && clocheApres.includes(BETREFF)) break;
      await o.attendre(700);
    }
    o.mesure("s65k2_cloche_apres", clocheApres);
    await clocheFermer();
    const clocheWidgetMontre = !!(clocheApres && clocheApres.includes(BETREFF) && /Stellungnahme beantwortet/.test(clocheApres));

    // ---- LECTURE DIRECTE du sidecar state:notifv2 qui alimente CETTE
    //      MEME cloche — fait AUSSI quand le widget l'a deja montree (pour
    //      compter les occurrences avec certitude, texte exact et cible).
    //      06.09, FAIT NOUVEAU : `no.antworten` (hooks.js) n'invalide QUE
    //      la query "notation" apres une reponse, jamais "notifications" —
    //      la cloche ouverte AVANT la reponse reste donc sur son cache
    //      React Query et ne se rafraichit pas dans LE MEME onglet tant
    //      qu'aucune navigation/rechargement ne force un refetch. Ce n'est
    //      PAS ce que promet la ligne repariert#4 (elle promet un COMPTE et
    //      un CONTENU, pas un rafraichissement live sans rechargement) —
    //      consigne ici comme observation distincte, honnete, pas cachee.
    // Plusieurs laufs de MISE AU POINT de cette meme sonde reutilisent le
    // MEME texte (BETREFF) : filtrer sur le texte seul compterait un lauf
    // precedent comme un doublon de CETTE affaire. On isole donc la
    // notification la plus RECENTE portant ce texte, on en extrait son
    // propre `stId` (id derive « stellungnahme-antwort:<stId>:<maId> »), et
    // on compte UNIQUEMENT les entrees de CE stId-la — la portee exacte de
    // la garde « repondre deux fois ne fait pas deux cloches ».
    const diag = await page.evaluate(async (betreff) => {
      const rep = await window.storage.get("state:notifv2");
      const v = rep && rep.value ? JSON.parse(rep.value) : null;
      const liste = Array.isArray(v) ? v : [];
      const betreffMatches = liste.filter((n) => n && n.typ === "stellungnahme_beantwortet" && n.text && n.text.includes(betreff));
      betreffMatches.sort((a, b) => String(a.created_at || "").localeCompare(String(b.created_at || "")));
      const derniere = betreffMatches[betreffMatches.length - 1] || null;
      const stId = derniere ? String(derniere.id || "").split(":")[1] : null;
      const memeAffaire = stId ? liste.filter((n) => n && String(n.id || "").startsWith("stellungnahme-antwort:" + stId + ":")) : [];
      return { taillePleine: liste.length, betreffMatchesTotal: betreffMatches.length, derniere, stId, occurrencesCetteAffaire: memeAffaire.length };
    }, BETREFF);
    o.mesure("s65k2_diag_notifv2", diag);
    const derniere = diag.derniere;
    const occurrences = diag.occurrencesCetteAffaire;
    const roleCle = roleActif.toLowerCase().replace(/\s*\(.*/, "");
    const cibleCorrecte = derniere && derniere.an === "dispo:" + roleCle;
    const contenuSansNote = derniere && !/\b(96|100)\b/.test(derniere.text || "") && !/\bnote\b|\bbewertung\b/i.test(derniere.text || "");
    o.ok(occurrences === 1 && !!derniere,
      `S65k2 repariert#4 : EXACTEMENT ${occurrences} notification(s) « stellungnahme_beantwortet » pour CETTE affaire (stId=${diag.stId}) dans le sidecar state:notifv2 (attendu 1, jamais 2/4 pour une seule reponse) — cloche-widget l'affichait${clocheWidgetMontre ? " AUSSI" : " PAS dans le meme onglet (query « notifications » non invalidee par no.antworten, seule « notation » l'est — lue en direct dans son propre sidecar a la place, meme donnee que la cloche sert)"}`);
    o.ok(!!cibleCorrecte, `S65k2 repariert#4 (cible) : notification adressee « an: ${derniere && derniere.an} » (attendu dispo:${roleCle}, le role qui a cree l'affaire)`);
    o.ok(!!contenuSansNote, `S65k2 repariert#4 (Wortlaut 32) : le texte de la cloche (« ${derniere && derniere.text} ») ne contient ni note ni valeur de bewertung`);
    bilan.cloche = { clocheAvant, clocheApres, clocheWidgetMontre, diag, occurrences };

    // ============================================================
    // (5) VERLAUF — repariert #3 : stellungnahme_beantwortet, avant/apres,
    //     jamais le texte de la reponse (Wortlaut 32).
    // ============================================================
    await assurerAdministrator(page, o);
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `S65k2 : PROTOKOLL > Verlauf atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(1500);
      const recherche = await page.evaluate((terme) => {
        const inp = document.querySelector("input.vlf-such");
        if (!inp) return { ok: false };
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, terme);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        return { ok: true };
      }, BETREFF.split(" — ")[0]);
      o.mesure("s65k2_verlauf_recherche", recherche);
      await o.attendre(1200);
      const ligneVerlauf = await page.evaluate((mot) => {
        const lignes = [...document.querySelectorAll(".ln-verlauf > div, .vlf-liste > div, main.main .kf-item-z")];
        const trouvee = lignes.find((l) => (l.innerText || "").includes("beantwortet") || (l.innerText || "").toLowerCase().includes("stellungnahme"));
        return trouvee ? (trouvee.innerText || "").replace(/\s+/g, " ").slice(0, 400) : null;
      }, ANTWORT_TXT);
      o.mesure("s65k2_verlauf_ligne", ligneVerlauf);
      const corpsVerlauf = await corps(page);
      const contientAction = /stellungnahme.?beantwortet|Stellungnahme beantwortet/i.test(corpsVerlauf);
      const contientTexteReponse = corpsVerlauf.includes(ANTWORT_TXT) || corpsVerlauf.includes("Pociąg");
      o.ok(contientAction, `S65k2 repariert#3 : ligne Verlauf « stellungnahme_beantwortet » trouvee (recherche « ${BETREFF.split(" — ")[0]} »)`);
      o.ok(!contientTexteReponse, `S65k2 repariert#3 (Wortlaut 32) : le Verlauf NE contient PAS le texte de la reponse (contientTexteReponse=${contientTexteReponse})`);
      bilan.verlauf = { contientAction, contientTexteReponse, ligneVerlauf, extrait: corpsVerlauf.slice(0, 1200) };
    }

    // ============================================================
    // (6) NETTOYAGE — sol DEDIE (pas partage), tente PAR L'ECRAN uniquement
    //     (jamais par une porte du depot pour un RETRAIT — seul un SEMIS
    //     l'utilise ailleurs dans cette sonde). FAIT LU CE 06.09, hors
    //     mandat des repariert[] mais consigne pour l'hygiene : une fois
    //     ERLEDIGT (repariert#2, confirme ci-dessus), StellungnahmeBereich.jsx
    //     ne pose plus AUCUN bouton 🗑/reouverture (§ « LECTURE SEULE — aucun
    //     geste de decision n'est recopie ici », l.849) — seule une affaire
    //     encore OFFEN porte 🗑. Le succes meme de repariert#2 ferme donc la
    //     seule porte-ecran de nettoyage. Consigne en gesaet, pas forcee.
    // ============================================================
    await assurerAdministrator(page, o);
    const rT2 = await profilWechseln(page, o, "Teamleiter");
    if (!rT2.ok) await assurerAdministrator(page, o);
    const nav2 = await naviZu(page, o, "PLANUNG", "Notation & Stellungnahme");
    let suppr = [];
    if (nav2.ok) {
      await o.attendre(1500);
      suppr = await supprimerCartesCorrespondantes(page, o, BETREFF);
      o.mesure("s65k2_nettoyage_suppr_ecran", suppr);
    }
    const corpsFinal = await corps(page);
    const disparue = !corpsFinal.includes(BETREFF);
    bilan.nettoyage = { tentative_ecran: suppr, disparue,
      motif: disparue ? null : "aucun bouton de suppression/reouverture n'existe sur une affaire ERLEDIGT — StellungnahmeBereich.jsx (lecture seule) ; laisse en place (P-KETTE, aucun des 66 reels touche, aucun reglage global)." };
    o.mesure("s65k2_nettoyage", bilan.nettoyage);

    o.mesure("s65k2_bilan", bilan);
  },
};
