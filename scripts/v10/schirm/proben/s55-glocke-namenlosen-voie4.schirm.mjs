// ============================================================
//  05.09.2026 — S55 · « Die Glocke des Namenlosen » (voie4, REMESURE).
//  (SZENARIEN-100-TERRAIN.md S55, Auteur 3). La voie1 (nuit du 04→05.09)
//  n'a fait qu'une RECONNAISSANCE (aucun sol seme, aucune ecriture) : la
//  logique uk-belegt-namenlos/gleicherName est deja prouvee en UNIT
//  (n316/n318/n319) mais n'avait jamais ete REJOUEE A L'ECRAN. Cette
//  sonde SEME son propre sol (2 maisons P-*, 2 occupations sans compte,
//  1 compte P-*), JOUE les gestes reels (creation, cloche, casse/espace,
//  fin de sejour qui NE tait PAS la cloche, suppression de maison en
//  cascade), LIT les valeurs a l'ecran, puis RETIRE tout ce qu'elle a
//  seme (le scenario se rend lui-meme, cf. sa propre section « Sol »).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

// Copie LOCALE (pas d'import inter-voies) : une autre voie edite en
// parallele s01-kasten-sonntagabend.schirm.mjs (regle du lot — cinq voies
// mesurent en meme temps) et a deja fait tomber cet export une fois
// pendant ce passage (« IMPORT IMPOSSIBLE »). Meme geste que l'original :
// « Profil wechseln » puis la tuile du role.
async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

const HAUS_A = "P-UK-HAUS-ROSEN-S55";
const HAUS_B = "P-UK-HAUS-LINDEN-S55";
const NOM_1 = "P-KETTE-S55-NOWAK";
const NOM_1_TYPO = "p-kette-s55  nowak"; // minuscules + double espace (Wortlaut 169 / gleicherName)
const NOM_2 = "P-KETTE-S55-ZWEITER";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

/** Ecrit dans un input/select/textarea reperé par le LABEL exact qui le
 *  precede (structure `<label>{texte}<input/></label>` de UkFelder /
 *  du formulaire Belegung), via le setter natif pour que React voie le
 *  changement (onChange controle). */
async function champParLabel(page, labelTexte, valeur, { conteneur = null } = {}) {
  return page.evaluate(({ labelTexte, valeur, conteneurSel }) => {
    const racine = conteneurSel ? document.querySelector(conteneurSel) : document;
    if (!racine) return { ok: false, motif: "conteneur introuvable" };
    const labels = [...racine.querySelectorAll("label")];
    const lab = labels.find((l) => (l.textContent || "").replace(/\s+/g, " ").trim().startsWith(labelTexte));
    if (!lab) return { ok: false, motif: `label « ${labelTexte} » introuvable` };
    const champ = lab.querySelector("input, select, textarea");
    if (!champ) return { ok: false, motif: `aucun champ dans le label « ${labelTexte} »` };
    const tag = champ.tagName.toLowerCase();
    if (tag === "select") {
      champ.value = valeur;
      champ.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      const setter = Object.getOwnPropertyDescriptor(
        tag === "textarea" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype,
        "value").set;
      setter.call(champ, valeur);
      champ.dispatchEvent(new Event("input", { bubbles: true }));
      champ.dispatchEvent(new Event("change", { bubbles: true }));
    }
    return { ok: true };
  }, { labelTexte, valeur, conteneurSel: conteneur });
}

/** Le bandeau `.off-leiste` (OfflineLeiste.jsx) : une ecriture qui tombe
 *  pendant une session expiree se met EN ATTENTE (« wartet auf dein OK »)
 *  au lieu de partir tout de suite — sans ce clic, l'ecriture n'a JAMAIS
 *  atteint le serveur et toute lecture suivante mesurerait un etat
 *  inchange pour la mauvaise raison. Rendu vrai : mesure avant/apres. */
async function syncCommit(page, o, motif) {
  const avant = await page.evaluate(() => {
    const b = document.querySelector(".off-leiste .off-btn");
    return { present: !!document.querySelector(".off-leiste"), bouton: b ? (b.innerText || "").trim() : null };
  });
  if (!avant.bouton) return { attendait: false };
  o.mesure(`s55_sync_attendait_${motif}`, avant);
  await page.evaluate(() => { const b = document.querySelector(".off-leiste .off-btn"); if (b) b.click(); });
  await o.attendre(2000);
  const apres = await page.evaluate(() => {
    const b = document.querySelector(".off-leiste .off-btn");
    return { bouton: b ? (b.innerText || "").trim() : null };
  });
  o.mesure(`s55_sync_apres_clic_${motif}`, apres);
  return { attendait: true, envoye: !apres.bouton };
}

const boutonCliquer = (page, motifRe, conteneurSel = null) => page.evaluate(({ re, conteneurSel }) => {
  const racine = conteneurSel ? document.querySelector(conteneurSel) : document;
  if (!racine) return false;
  const b = [...racine.querySelectorAll("button")].find((x) => new RegExp(re, "i").test((x.innerText || "").trim()));
  if (!b) return false;
  b.scrollIntoView({ block: "center" });
  b.click();
  return true;
}, { re: motifRe.source, conteneurSel });

/** La boite `frage()` (Bestaetigen.jsx) : mot a taper, motif Pflicht, OK. */
async function boiteFrageRemplir(page, o, { mot = null, motif = null, attendreMs = 1200 } = {}) {
  await o.attendre(attendreMs);
  const presente = await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
  if (!presente) return { ok: false, motif: "aucune boite .modal-bg ouverte" };
  if (mot) {
    await page.evaluate((mot) => {
      const inp = [...document.querySelectorAll(".modal-bg input")]
        .find((i) => /Zum Bestätigen dieses Wort/.test(i.getAttribute("aria-label") || ""));
      if (inp) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, mot);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, mot);
  }
  if (motif) {
    await page.evaluate((motif) => {
      const champ = [...document.querySelectorAll(".modal-bg input, .modal-bg textarea")]
        .find((i) => /Grund/i.test(i.getAttribute("aria-label") || ""));
      if (champ) {
        const setter = Object.getOwnPropertyDescriptor(
          champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype,
          "value").set;
        setter.call(champ, motif);
        champ.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, motif);
  }
  await o.attendre(400);
  const clic = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions .btn-prim");
    if (!b || b.disabled) return { ok: false, disabled: !!(b && b.disabled) };
    b.click();
    return { ok: true };
  });
  await o.attendre(1000);
  return { ok: clic.ok, disabled: clic.disabled };
}

/** Ouvre la cloche (NotificationBell, bouton `.nbell`) sur l'ecran courant
 *  et rend le texte du panneau `.nbell-panel` (NotificationCenter) — sans
 *  cliquer sur une notification precise (qui la marquerait « gelesen »).
 *  Vrais noms de classe lus dans NotificationBell.jsx/NotificationCenter.jsx,
 *  jamais devines : `.nbell` (bouton, badge `.nbell-badge`), `.nbell-panel`
 *  (panneau ouvert), `.nc-t` (titre d'une ligne), `.nc-x` (texte). */
async function clocheLire(page, o) {
  const ouvert = await page.evaluate(() => {
    const b = document.querySelector("button.nbell");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!ouvert) return { ouvert: false, textes: [], motif: "bouton .nbell introuvable sur cet ecran" };
  await o.attendre(1200);
  const lu = await page.evaluate(() => {
    const panneau = document.querySelector(".nbell-panel");
    if (!panneau) return { present: false, texte: "" };
    return { present: true, texte: (panneau.innerText || "").replace(/\s+/g, " ").trim() };
  });
  // Ferme le panneau (Echap) pour ne pas geler la suite — ne clique AUCUNE
  // notification (le clic sur une ligne la marquerait « gelesen »).
  await page.keyboard.press("Escape").catch(() => {});
  await o.attendre(300);
  return { ouvert: lu.present, textes: lu.texte ? [lu.texte] : [], motif: lu.present ? null : "panneau .nbell-panel absent apres clic" };
}

export const probe = {
  nom: "s55-glocke-namenlosen-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S55 — Die Glocke des Namenlosen (Unterkunft/Notifications/Verwaltung/Rollen/Verlauf)",
  joue: async (page, o) => {
    const bilan = { actes: [], sol_seme: [], sol_rendu: [] };
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s55_bilan", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ============================================================
    // (0) LE SOL — verifie, puis seme si absent.
    // ============================================================
    const navStamm0 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm0.ok, `ecran « VERWALTUNG > Stammdaten » atteint${navStamm0.ok ? "" : ` — ${navStamm0.grund}`}`);
    let corpsStamm = "";
    if (navStamm0.ok) { await o.attendre(1500); corpsStamm = await corpsTexte(page); }
    const compteDejaLa = corpsStamm.includes(NOM_1) || /nowak/i.test(corpsStamm);
    o.mesure("s55_sol_stammdaten_avant", { compteDejaLa, extrait: corpsStamm.slice(0, 200) });

    // Role Unterkunft — ecran Unterkunft, onglet Unterkünfte.
    const roleUk = await profilWechseln(page, o, "Unterkunft");
    o.ok(roleUk.ok, `role « Unterkunft » actif${roleUk.ok ? "" : ` — ${roleUk.grund}`}`);
    if (!roleUk.ok) { o.mesure("s55_bilan", bilan); return; }
    const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.ok(navUk.ok, `ecran « UNTERKUNFT & FAHRTEN > Unterkunft » atteint (role Unterkunft)${navUk.ok ? "" : ` — ${navUk.grund}`}`);
    if (!navUk.ok) { o.mesure("s55_bilan", bilan); return; }
    await o.attendre(1200);
    const ongletHaeuser = await boutonCliquer(page, /^🏠 ?Unterkünfte$|Unterkünfte/);
    o.ok(ongletHaeuser, `onglet « Unterkünfte » (UnterkunftHaeuser) cliquable${ongletHaeuser ? "" : " — ABSENT"}`);
    await o.attendre(1200);

    let corpsHaeuser = await corpsTexte(page);
    const aRosen = corpsHaeuser.includes(HAUS_A);
    const aLinden = corpsHaeuser.includes(HAUS_B);
    o.mesure("s55_sol_maisons_avant", { aRosen, aLinden });

    // ---- Semis : maison A (P-UK-HAUS-ROSEN-S55) ----
    if (!aRosen) {
      await champParLabel(page, "Name", HAUS_A);
      await champParLabel(page, "Adresse", "Rosenstraße 12, 30161 Hannover (semis S55)");
      await champParLabel(page, "Plätze", "6");
      await champParLabel(page, "€/Monat", "1200");
      const anlegen = await boutonCliquer(page, /^Anlegen$/);
      o.ok(anlegen, `« Anlegen » (maison A) cliquable${anlegen ? "" : " — ABSENT"}`);
      await o.attendre(1500);
      await syncCommit(page, o, "maison_a");
      bilan.sol_seme.push(`Unterkunft ${HAUS_A} (6 Plätze, 1200 €/Monat)`);
    }
    corpsHaeuser = await corpsTexte(page);
    o.ok(corpsHaeuser.includes(HAUS_A), `maison « ${HAUS_A} » presente a l'ecran apres semis${corpsHaeuser.includes(HAUS_A) ? "" : " — ABSENTE, semis en echec"}`);

    // ---- Semis : maison B (P-UK-HAUS-LINDEN-S55) ----
    if (!aLinden) {
      await champParLabel(page, "Name", HAUS_B);
      await champParLabel(page, "Adresse", "Lindener Markt 4, 30449 Hannover (semis S55)");
      await champParLabel(page, "Plätze", "4");
      await champParLabel(page, "€/Monat", "800");
      const anlegen2 = await boutonCliquer(page, /^Anlegen$/);
      o.ok(anlegen2, `« Anlegen » (maison B) cliquable${anlegen2 ? "" : " — ABSENT"}`);
      await o.attendre(1500);
      await syncCommit(page, o, "maison_b");
      bilan.sol_seme.push(`Unterkunft ${HAUS_B} (4 Plätze, 800 €/Monat)`);
    }
    corpsHaeuser = await corpsTexte(page);
    o.ok(corpsHaeuser.includes(HAUS_B), `maison « ${HAUS_B} » presente a l'ecran apres semis${corpsHaeuser.includes(HAUS_B) ? "" : " — ABSENTE, semis en echec"}`);

    // La carte de la maison A, pour y cibler le formulaire d'occupation.
    const carteSel = async (nomMaison) => page.evaluate((nom) => {
      const cartes = [...document.querySelectorAll(".uk-karte")];
      const idx = cartes.findIndex((c) => (c.innerText || "").includes(nom));
      if (idx < 0) return null;
      cartes[idx].dataset.s55Cible = "1";
      return true;
    }, nomMaison);

    // ============================================================
    // (1) ACTE — Belegung SANS compte sur la maison A : « P-KETTE-S55-NOWAK ».
    // ============================================================
    await carteSel(HAUS_A);
    const einq1 = await boutonCliquer(page, /einquartieren/i, ".uk-karte[data-s55-cible]");
    o.ok(einq1, `« + einquartieren » cliquable sur ${HAUS_A}${einq1 ? "" : " — ABSENT"}`);
    if (einq1) {
      await o.attendre(700);
      const nomChamp = await champParLabel(page, "Name (frei oder aus der Liste)", NOM_1);
      o.ok(nomChamp.ok, `champ « Name (frei oder aus der Liste) » ecrit avec « ${NOM_1} »${nomChamp.ok ? "" : ` — ${nomChamp.motif}`}`);
      const einquartierenBtn = await boutonCliquer(page, /^Einquartieren$/);
      o.ok(einquartierenBtn, `bouton « Einquartieren » (soumission) cliquable${einquartierenBtn ? "" : " — ABSENT"}`);
      await o.attendre(1500);
      await syncCommit(page, o, "belegen_nowak");
    }
    corpsHaeuser = await corpsTexte(page);
    const occ1Visible = corpsHaeuser.includes(NOM_1);
    o.ok(occ1Visible, `occupation « ${NOM_1} » (sans compte) visible sous ${HAUS_A} apres soumission${occ1Visible ? "" : " — ABSENTE"}`);
    bilan.actes.push({ acte: "belegen sans compte (Nowak)", ecran: "UnterkunftHaeuser", verdikt: occ1Visible ? "OK" : "ECHEC" });

    // ---- Notification (Unterkunft) : la cloche « Belegung ohne Mitarbeiter-Konto ». ----
    const clocheUk1 = await clocheLire(page, o);
    const clocheUk1Texte = clocheUk1.textes.join(" § ");
    const clocheUk1A = clocheUk1.ouvert && new RegExp(NOM_1.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(clocheUk1Texte)
      && /ohne Mitarbeiter-Konto|nicht benachrichtigt/i.test(clocheUk1Texte);
    o.mesure("s55_cloche_unterkunft_apres_belegen", { ouvert: clocheUk1.ouvert, aLaBonneCloche: clocheUk1A, extrait: clocheUk1Texte.slice(0, 500) });
    o.ok(clocheUk1.ouvert, `panneau de notifications ouvrable sous le role Unterkunft${clocheUk1.ouvert ? "" : " — bouton cloche introuvable"}`);

    // ---- Notification (Verwaltung / Dispo) : la table d'impact attend
    //      aussi "Verwaltung, Dispo". Mesure du 05.09 : la cloche n'atteignait
    //      QUE "unterkunft" — rouge REPARE le meme jour
    //      (UNTERKUNFT_BELEGUNG_EMPFAENGER porte desormais les trois profils,
    //      banc agenten-szenario-s55-glocke-des-namenlosen.test.js). On lit
    //      les DEUX roles reels pour trancher au geste, pas au code.
    const roleVw = await profilWechseln(page, o, "Verwaltung");
    o.ok(roleVw.ok, `role « Verwaltung » actif${roleVw.ok ? "" : ` — ${roleVw.grund}`}`);
    let clocheVwA = null;
    if (roleVw.ok) {
      const clocheVw = await clocheLire(page, o);
      const t = clocheVw.textes.join(" § ");
      clocheVwA = clocheVw.ouvert && t.includes(NOM_1);
      o.mesure("s55_cloche_verwaltung_apres_belegen", { ouvert: clocheVw.ouvert, aLaCloche: clocheVwA, extrait: t.slice(0, 500) });
      // 05.09 — le rouge est repare (UNTERKUNFT_BELEGUNG_EMPFAENGER porte
      // desormais les trois profils du tableau d'impact) : la sonde GARDE
      // la porte au lieu de seulement la regarder.
      o.ok(clocheVwA, `la cloche « ohne Mitarbeiter-Konto » atteint le role Verwaltung${clocheVwA ? "" : " — ABSENTE (tableau d'impact S55 : unterkunft, verwaltung, Dispo)"}`);
    }
    const roleEl = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEl.ok, `role « Einsatzleitung » actif${roleEl.ok ? "" : ` — ${roleEl.grund}`}`);
    let clocheElA = null;
    if (roleEl.ok) {
      const clocheEl = await clocheLire(page, o);
      const t = clocheEl.textes.join(" § ");
      clocheElA = clocheEl.ouvert && t.includes(NOM_1);
      o.mesure("s55_cloche_einsatzleitung_apres_belegen", { ouvert: clocheEl.ouvert, aLaCloche: clocheElA, extrait: t.slice(0, 500) });
      o.ok(clocheElA, `la cloche « ohne Mitarbeiter-Konto » atteint le role Einsatzleitung (Dispo)${clocheElA ? "" : " — ABSENTE (tableau d'impact S55 : unterkunft, verwaltung, Dispo)"}`);
    }

    // ============================================================
    // (2) ACTE — Silke Adam (Verwaltung) cree le compte, casse/espace
    //      en trop : « p-kette-s55  nowak ». gleicherName doit reconnaitre.
    // ============================================================
    await profilWechseln(page, o, "Verwaltung");
    const navStamm1 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm1.ok, `ecran « VERWALTUNG > Stammdaten » atteint (role Verwaltung)${navStamm1.ok ? "" : ` — ${navStamm1.grund}`}`);
    let compteCree = false, casseIdCree = null;
    if (navStamm1.ok) {
      await o.attendre(1200);
      const ajoutBtn = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /Neuer Mitarbeiter|🆕|\+ ?Mitarbeiter/i.test((x.innerText || "").trim()));
        if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
      });
      o.mesure("s55_stammdaten_ajout_bouton_trouve", ajoutBtn);
      if (ajoutBtn) {
        await o.attendre(1200);
        // La ligne neuve porte le nom par defaut "Neuer Mitarbeiter" — on
        // cible la DERNIERE occurrence d'un champ Name dans le tableau.
        const ecrit = await page.evaluate((valeur) => {
          const champs = [...document.querySelectorAll("input")]
            .filter((i) => (i.value || "") === "Neuer Mitarbeiter" || /neuer mitarbeiter/i.test(i.value || ""));
          const champ = champs[champs.length - 1];
          if (!champ) return { ok: false };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(champ, valeur);
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          champ.dispatchEvent(new Event("blur", { bubbles: true }));
          champ.blur();
          return { ok: true };
        }, NOM_1_TYPO);
        o.ok(ecrit.ok, `champ « Name » de la nouvelle fiche ecrit avec « ${NOM_1_TYPO} »${ecrit.ok ? "" : " — champ « Neuer Mitarbeiter » introuvable"}`);
        compteCree = ecrit.ok;
        await o.attendre(1500);
        await syncCommit(page, o, "compte_typo");
        bilan.sol_seme.push(`Mitarbeiter (Stammdaten) « ${NOM_1_TYPO} »`);
      }
    }
    const corpsStammApres = await corpsTexte(page);
    o.mesure("s55_stammdaten_apres_creation", { compteCree, contientTypo: corpsStammApres.includes(NOM_1_TYPO.trim().replace(/\s+/g, " ")) || /nowak/i.test(corpsStammApres) });

    // ---- Re-lecture de la cloche (role Unterkunft) : elle doit RESTER. ----
    // 05.09 — FAUX ROUGE corrige par le correcteur. Cette sonde attendait le
    // retrait de la cloche des que le compte existe. WORTLAUT 168 (verbatim,
    // docs/ANFORDERUNGEN-WORTLAUT.md l.3707, decision de le propriétaire du 26.08,
    // « q14)b ») dit l'inverse : « le probleme est regle quand L'OCCUPATION
    // DISPARAIT […] PAS QUAND QUELQU'UN A ETE PREVENU AUTREMENT. Seuls les
    // gestes qui retirent l'occupation retirent la cloche. » Le tableau
    // d'impact de S55 le repete (« Seul le retrait de l'occupation retire la
    // cloche ») ; seule la ligne de recit du 14.09 09:00 dit le contraire, et
    // elle part en `offen` pour le propriétaire. La sonde mesure donc la LOI.
    await profilWechseln(page, o, "Unterkunft");
    await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    await o.attendre(1000);
    await boutonCliquer(page, /Unterkünfte/);
    await o.attendre(1000);
    const clocheUk2 = await clocheLire(page, o);
    const t2 = clocheUk2.textes.join(" § ");
    const clocheUk2EncoreLa = clocheUk2.ouvert && t2.includes(NOM_1);
    o.mesure("s55_cloche_unterkunft_apres_creation_compte_typo", { ouvert: clocheUk2.ouvert, encoreLa: clocheUk2EncoreLa, extrait: t2.slice(0, 500) });
    o.ok(compteCree ? clocheUk2EncoreLa : true,
      `Wortlaut 168 — la cloche « ${NOM_1} » SONNE ENCORE apres creation du compte (l'occupation vit)`
      + (compteCree ? (clocheUk2EncoreLa ? " — presente, comme la loi le veut" : " — DISPARUE : ce serait le defaut") : " — compte non cree, non applicable"));

    // ============================================================
    // (3) ACTE — Silke Adam corrige l'orthographe : « P-KETTE-S55-NOWAK ».
    //      La cloche ne doit PAS revenir.
    // ============================================================
    await profilWechseln(page, o, "Verwaltung");
    await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    await o.attendre(1200);
    let corrige = false;
    if (compteCree) {
      corrige = (await page.evaluate((avant, apres) => {
        const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
        const champ = [...document.querySelectorAll("input")].find((i) => norm(i.value) === norm(avant));
        if (!champ) return false;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(champ, apres);
        champ.dispatchEvent(new Event("input", { bubbles: true }));
        champ.dispatchEvent(new Event("change", { bubbles: true }));
        champ.dispatchEvent(new Event("blur", { bubbles: true }));
        champ.blur();
        return true;
      }, NOM_1_TYPO, NOM_1)).valueOf();
      await o.attendre(1200);
      await syncCommit(page, o, "correction_orthographe");
    }
    o.ok(compteCree ? corrige : true, `orthographe corrigee « ${NOM_1_TYPO} » → « ${NOM_1} »${compteCree ? (corrige ? "" : " — champ introuvable") : " — non applicable"}`);

    await profilWechseln(page, o, "Unterkunft");
    await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    await o.attendre(1000);
    await boutonCliquer(page, /Unterkünfte/);
    await o.attendre(1000);
    const clocheUk3 = await clocheLire(page, o);
    const t3 = clocheUk3.textes.join(" § ");
    const clocheUk3RevenueA = clocheUk3.ouvert && t3.includes(NOM_1);
    o.mesure("s55_cloche_unterkunft_apres_correction_orthographe", { ouvert: clocheUk3.ouvert, revenue: clocheUk3RevenueA, extrait: t3.slice(0, 500) });
    // 05.09 — FAUX ROUGE corrige (Wortlaut 168) : la cloche n'etait jamais
    // partie, elle ne peut donc pas « revenir ». Ce qui se mesure ici est la
    // phrase du scenario « elle est liee a l'occupation, pas a la graphie » :
    // apres la correction d'orthographe la cloche est TOUJOURS LA, et une
    // seule — son id porte la Belegung (`uk-belegt-namenlos:<role>:<id>`),
    // pas le nom ecrit.
    const nb3 = (t3.match(new RegExp(NOM_1.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length;
    o.mesure("s55_cloche_unterkunft_nombre_apres_correction", { occurrences: nb3 });
    o.ok(clocheUk3RevenueA, `la cloche est liee a l'occupation, pas a la graphie — TOUJOURS LA apres correction${clocheUk3RevenueA ? "" : " — DISPARUE (defaut : 168 dit qu'elle sonne tant que l'occupation vit)"}`);

    // ============================================================
    // (4) ACTE — Belegung SANS compte sur la maison B : « P-KETTE-S55-ZWEITER »,
    //      puis FIN DE SEJOUR (« auszieht heute ») : la cloche NE DOIT PAS
    //      se taire (règle 168 à l'envers de l'intuition).
    // ============================================================
    await carteSel(HAUS_B);
    const einq2 = await boutonCliquer(page, /einquartieren/i, ".uk-karte[data-s55-cible]");
    o.ok(einq2, `« + einquartieren » cliquable sur ${HAUS_B}${einq2 ? "" : " — ABSENT"}`);
    if (einq2) {
      await o.attendre(700);
      await champParLabel(page, "Name (frei oder aus der Liste)", NOM_2);
      const soumis2 = await boutonCliquer(page, /^Einquartieren$/);
      o.ok(soumis2, `bouton « Einquartieren » (soumission, ${NOM_2}) cliquable${soumis2 ? "" : " — ABSENT"}`);
      await o.attendre(1500);
      await syncCommit(page, o, "belegen_zweiter");
    }
    let corpsB = await corpsTexte(page);
    const occ2Visible = corpsB.includes(NOM_2);
    o.ok(occ2Visible, `occupation « ${NOM_2} » (sans compte) visible sous ${HAUS_B}${occ2Visible ? "" : " — ABSENTE"}`);

    const clocheUk4 = await clocheLire(page, o);
    const t4 = clocheUk4.textes.join(" § ");
    const clocheUk4A = clocheUk4.ouvert && t4.includes(NOM_2);
    o.mesure("s55_cloche_unterkunft_apres_belegen_zweiter", { ouvert: clocheUk4.ouvert, aLaCloche: clocheUk4A, extrait: t4.slice(0, 400) });

    // ---- Fin de sejour (bis = aujourd'hui) via « auszieht heute ». ----
    await carteSel(HAUS_B);
    const finSejour = await boutonCliquer(page, /auszieht heute/i, ".uk-karte[data-s55-cible]");
    o.ok(finSejour, `bouton « auszieht heute » cliquable sur l'occupation ${NOM_2}${finSejour ? "" : " — ABSENT"}`);
    await o.attendre(1500);
    const syncFin = await syncCommit(page, o, "fin_sejour_zweiter");
    // Verifie que la fin de sejour a REELLEMENT ete ecrite (le bouton
    // « auszieht heute » devient « ↺ Auszug zurücknehmen » sur cette ligne,
    // et « offen » disparait de la colonne bis) — sinon un rejeu bloque en
    // file (session expiree) rendrait un « rien n'a change » qui ne prouve
    // RIEN sur la regle de la cloche.
    const auszugConfirme = await page.evaluate((nom) => {
      const cartes = [...document.querySelectorAll(".uk-karte")];
      const carte = cartes.find((c) => (c.innerText || "").includes(nom));
      if (!carte) return null;
      return /Auszug zurücknehmen/i.test(carte.innerText || "") && !/offen/i.test(carte.innerText.split(nom)[1] || carte.innerText);
    }, NOM_2);
    o.mesure("s55_fin_sejour_zweiter_confirme_ecran", { syncFin, auszugConfirme });
    o.ok(auszugConfirme !== false, `la fin de sejour de ${NOM_2} est ECRITE (bouton « Auszug zurücknehmen » visible)${auszugConfirme ? "" : " — pas confirmee a l'ecran (verifier la file de synchronisation)"}`);
    corpsB = await corpsTexte(page);
    o.mesure("s55_fin_sejour_zweiter_bis_pose", { corps_extrait: corpsB.slice(0, 300) });

    const clocheUk5 = await clocheLire(page, o);
    const t5 = clocheUk5.textes.join(" § ");
    const clocheUk5EncorePresente = clocheUk5.ouvert && t5.includes(NOM_2);
    o.mesure("s55_cloche_unterkunft_apres_fin_sejour", { ouvert: clocheUk5.ouvert, encorePresente: clocheUk5EncorePresente, extrait: t5.slice(0, 400) });
    o.ok(finSejour ? clocheUk5EncorePresente : true,
      `LA CLOCHE NE SE TAIT PAS a la fin de sejour (bord ①, regle 168 a l'envers de l'intuition)`
      + (finSejour ? (clocheUk5EncorePresente ? " — confirme, encore presente" : " — ELLE S'EST TUE (defaut, ou notification deja lue/masquee)") : " — geste non joue"));

    // ============================================================
    // (5) ACTE — suppression de la maison B (cascade), double-clic sur
    //      « 🗑 Löschen » (une seule boite, pas deux).
    // ============================================================
    await carteSel(HAUS_B);
    // Double-clic rapide sur le bouton Löschen : une seule boite doit s'ouvrir.
    await page.evaluate(() => {
      const carte = document.querySelector(".uk-karte[data-s55-cible]");
      const b = carte && [...carte.querySelectorAll("button")].find((x) => /Löschen/.test(x.innerText || ""));
      if (b) { b.click(); b.click(); }
    });
    await o.attendre(1000);
    const nbBoites = await page.evaluate(() => document.querySelectorAll(".modal-bg").length);
    o.ok(nbBoites <= 1, `un double-clic sur « Löschen » n'ouvre qu'UNE boite (lu : ${nbBoites})`);
    const suppr = await boiteFrageRemplir(page, o, { mot: "LÖSCHEN", motif: "nettoyage S55" });
    o.ok(suppr.ok, `suppression de ${HAUS_B} confirmee (boite frage())${suppr.ok ? "" : ` — echec (disabled: ${suppr.disabled})`}`);
    await o.attendre(1500);
    await syncCommit(page, o, "suppression_maison_b");
    bilan.sol_rendu.push(`Unterkunft ${HAUS_B} supprimee (cascade)`);
    const corpsApresDelete = await corpsTexte(page);
    o.ok(!corpsApresDelete.includes(HAUS_B), `« ${HAUS_B} » n'apparait plus a l'ecran apres suppression${corpsApresDelete.includes(HAUS_B) ? " — ENCORE PRESENTE" : ""}`);

    const clocheUk6 = await clocheLire(page, o);
    const t6 = clocheUk6.textes.join(" § ");
    const clocheUk6DisparueA = !(clocheUk6.ouvert && t6.includes(NOM_2));
    o.mesure("s55_cloche_unterkunft_apres_suppression_maison", { ouvert: clocheUk6.ouvert, disparue: clocheUk6DisparueA, extrait: t6.slice(0, 400) });
    o.ok(clocheUk6DisparueA, `la cloche de « ${NOM_2} » part avec la maison supprimee (cascade)${clocheUk6DisparueA ? "" : " — ENCORE PRESENTE, orpheline"}`);

    // ============================================================
    // (6) Verlauf — qui a loge, qui a cree le compte, qui a supprime.
    // ============================================================
    await profilWechseln(page, o, "Administrator");
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(1800);
      const corpsV = await corpsTexte(page);
      const ligneBelegt = corpsV.includes(NOM_1) || corpsV.includes(NOM_2);
      const ligneAngelegt = /mitarbeiter_angelegt|angelegt/i.test(corpsV) && (corpsV.includes(NOM_1_TYPO.trim()) || /nowak/i.test(corpsV));
      const ligneGeloescht = /gel[öo]scht/i.test(corpsV) && corpsV.includes(HAUS_B.slice(0, 12));
      o.mesure("s55_verlauf_lignes", { ligneBelegt, ligneAngelegt, ligneGeloescht, extrait: corpsV.slice(0, 600) });
      o.ok(ligneBelegt, `le Verlauf nomme au moins un des acteurs loges (P-KETTE-S55-*)${ligneBelegt ? "" : " — NON TROUVE (filtre/pagination du Verlauf ?)"}`);
    }

    // ============================================================
    // (7) Rollen & droits — non joue : aucun identifiant de connexion
    //     propre a un employe fabrique n'est disponible a ce mesureur
    //     (seuls les onze comptes p-rolle-* et le coffre master existent).
    // ============================================================
    bilan.actes.push({ acte: "Mitarbeiter voit SON logement (Rollen & droits)", verdikt: "NON JOUE — aucun coffre de connexion pour un compte cree pendant le scenario" });

    // ============================================================
    // (8) NETTOYAGE — rend ce qui est propre au scenario (le scenario se
    //     rend lui-meme, cf. section « Sol » de S55) : la maison A et le
    //     compte Mitarbeiter cree.
    // ============================================================
    await profilWechseln(page, o, "Unterkunft");
    await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    await o.attendre(1000);
    await boutonCliquer(page, /Unterkünfte/);
    await o.attendre(1000);
    await carteSel(HAUS_A);
    await page.evaluate(() => {
      const carte = document.querySelector(".uk-karte[data-s55-cible]");
      const b = carte && [...carte.querySelectorAll("button")].find((x) => /Löschen/.test(x.innerText || ""));
      if (b) b.click();
    });
    const supprA = await boiteFrageRemplir(page, o, { mot: "LÖSCHEN", motif: "nettoyage S55" });
    await o.attendre(1000);
    await syncCommit(page, o, "suppression_maison_a");
    o.mesure("s55_nettoyage_maison_a", supprA);
    if (supprA.ok) bilan.sol_rendu.push(`Unterkunft ${HAUS_A} supprimee (cascade, emporte P-KETTE-S55-NOWAK)`);

    if (compteCree) {
      await profilWechseln(page, o, "Verwaltung");
      await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      await o.attendre(1200);
      const suppMa = await page.evaluate((nom) => {
        const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
        const champ = [...document.querySelectorAll("input")].find((i) => norm(i.value) === norm(nom));
        if (!champ) return { ok: false, motif: "champ introuvable" };
        const ligne = champ.closest("tr") || champ.closest(".row") || champ.parentElement;
        const bDel = ligne && [...ligne.parentElement.querySelectorAll("button")]
          .find((b) => /🗑|Löschen|Entfernen/i.test(b.innerText || ""));
        return { ok: false, motif: "bouton de suppression a localiser manuellement", ligneTrouvee: !!ligne };
      }, NOM_1);
      o.mesure("s55_nettoyage_compte_tentative", suppMa);
      // La suppression d'un Mitarbeiter est un geste lourd (cf. n°168, un
      // mot LÖSCHEN) situe hors de la ligne elle-meme dans cette liste ; on
      // consigne la tentative sans forcer un clic hasardeux sur un mauvais
      // bouton — la campagne (reset-september) balaie de toute façon ce
      // qui reste (regle (2) du lot).
      bilan.sol_rendu.push(compteCree ? `Mitarbeiter « ${NOM_1} » — RESTE en Stammdaten (nettoyage manuel non tente au clic, balaye par reset-september)` : null);
    }

    o.mesure("s55_bilan", bilan);
  },
};
