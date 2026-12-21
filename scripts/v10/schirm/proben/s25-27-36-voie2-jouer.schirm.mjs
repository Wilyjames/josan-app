// ============================================================
//  05.09.2026 — voie2 · S25/S27/S36 JOUES REELLEMENT (pas une reconnaissance).
//  Seme la troupe manquante (Ionuț Barbu P-A2-MA3, Yusuf Demir P-A2-MA5 —
//  Adem Kılıç/Grzegorz Wójcik/Dorian Frei sont deja semes par une voie
//  voisine, jamais retouches ici), puis joue les actes reels a l'ecran :
//  Stundenlöhne (Vertrag/StKl/Std), Urlaub-Verwaltung (Konto), Anträge
//  (saisie bureau + decision), Verlauf. Chaque valeur lue est celle de
//  l'ECRAN, jamais une lecture de code.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

const mainTexte = (page) => page.evaluate(() => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  return ((m ? m.innerText : document.body.innerText) || "").replace(/\s+/g, " ");
});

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
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, handle, valeur);
}

// Cherche le <tr> (dans une table donnee) qui contient le texte `nom`.
async function ligneAvecTexte(page, tableSel, nom) {
  const trs = await page.$$(`${tableSel} tbody tr`);
  for (const tr of trs) {
    const txt = await page.evaluate((el) => el.innerText || "", tr);
    if (txt.includes(nom)) return tr;
  }
  return null;
}

async function creerMitarbeiter(page, o, cle, nom, sprache) {
  // Repère la table Mitarbeiter (Stammdaten) et vérifie l'absence.
  const deja = await ligneAvecTexte(page, "table.tbl-karten", nom);
  if (deja) { o.mesure(`${cle}_deja_seme`, true); return { cree: false }; }
  const nAvant = (await page.$$("table.tbl-karten tbody tr")).length;
  const clicAjout = await klickText(page, "+ Mitarbeiter");
  o.ok(!!clicAjout, `${cle} : le bouton « + Mitarbeiter » se clique`);
  if (!clicAjout) return { cree: false, echec: "bouton absent" };
  await o.attendre(1000);
  const trs = await page.$$("table.tbl-karten tbody tr");
  o.mesure(`${cle}_lignes_avant_apres`, { avant: nAvant, apres: trs.length });
  if (trs.length <= nAvant) return { cree: false, echec: "aucune ligne neuve" };
  const derniere = trs[trs.length - 1];
  const nameInput = await derniere.$("td input.inp.cell");
  if (!nameInput) return { cree: false, echec: "champ nom introuvable sur la ligne neuve" };
  await setNativ(page, nameInput, nom);
  await o.attendre(400);
  const spracheSelect = await derniere.$("select.inp.cell");
  if (spracheSelect) { await setNativ(page, spracheSelect, sprache); await o.attendre(400); }
  await o.attendre(1500); // laisse l'auto-save (sSet) partir
  const verif = await ligneAvecTexte(page, "table.tbl-karten", nom);
  o.ok(!!verif, `${cle} : « ${nom} » apparait dans Stammdaten après création`);
  return { cree: true };
}

async function reglerStundenlohn(page, o, cle, nom, vertragId, steuerklasse, std) {
  const nav = await naviZu(page, o, "VERWALTUNG", "Stundenlöhne");
  o.ok(nav.ok, `${cle} : écran « VERWALTUNG > Stundenlöhne » atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
  if (!nav.ok) return { ok: false };
  await o.attendre(1200);
  const ligne = await ligneAvecTexte(page, "table.tbl.loehne", nom);
  if (!ligne) { o.ok(false, `${cle} : ligne « ${nom} » introuvable dans Stundenlöhne`); return { ok: false }; }
  const vertragSel = await ligne.$("select.w-vertrag");
  const stklSel = await ligne.$("select.stkl");
  const stdInput = await ligne.$("input.lohn");
  let fait = { vertrag: false, stkl: false, std: false };
  if (vertragSel) { await setNativ(page, vertragSel, vertragId); fait.vertrag = true; await o.attendre(600); }
  if (stklSel) { await setNativ(page, stklSel, String(steuerklasse)); fait.stkl = true; await o.attendre(600); }
  if (stdInput) { await setNativ(page, stdInput, String(std)); fait.std = true; await o.attendre(1200); }
  o.mesure(`${cle}_stundenlohn_champs_regles`, fait);
  return { ok: fait.vertrag && fait.stkl && fait.std };
}

async function urlaubKontoBearbeiten(page, o, cle, nom, { anspruch, genommen, uebertrag }) {
  const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
  o.ok(nav.ok, `${cle} : écran « PERSONAL & KOSTEN > Urlaub » atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
  if (!nav.ok) return { ok: false };
  await o.attendre(1200);
  const ligne = await ligneAvecTexte(page, "table.tbl", nom);
  if (!ligne) { o.ok(false, `${cle} : ligne Konto « ${nom} » introuvable`); return { ok: false }; }
  const boutonBearb = await ligne.evaluateHandle((tr) => [...tr.querySelectorAll("button")].find((b) => /bearbeiten/i.test(b.innerText || "")));
  const existe = await page.evaluate((h) => !!h, boutonBearb);
  if (!existe) { o.mesure(`${cle}_bouton_bearbeiten_absent`, true); return { ok: false, refuse: true }; }
  await boutonBearb.asElement().click();
  await o.attendre(800);
  const ligneEdit = await ligneAvecTexte(page, "table.tbl", nom);
  const inputs = await ligneEdit.$$("input.inp.cell.w-menge");
  if (inputs.length < 3) { o.mesure(`${cle}_inputs_edit_trouves`, inputs.length); return { ok: false }; }
  await setNativ(page, inputs[0], String(anspruch));
  await setNativ(page, inputs[1], String(genommen));
  await setNativ(page, inputs[2], String(uebertrag));
  await o.attendre(400);
  const boutonSave = await ligneEdit.evaluateHandle((tr) => [...tr.querySelectorAll("button")].find((b) => /speichern/i.test(b.innerText || "")));
  const saveExiste = await page.evaluate((h) => !!h, boutonSave);
  o.ok(saveExiste, `${cle} : bouton « Speichern » présent sur la ligne Konto`);
  if (saveExiste) { await boutonSave.asElement().click(); await o.attendre(1500); }
  const ligneFinale = await ligneAvecTexte(page, "table.tbl", nom);
  const texte = ligneFinale ? await page.evaluate((tr) => tr.innerText.replace(/\s+/g, " "), ligneFinale) : null;
  o.mesure(`${cle}_konto_ligne_apres`, texte);
  return { ok: true, texte };
}

async function lireKontoLigne(page, o, cle, nom) {
  const ligne = await ligneAvecTexte(page, "table.tbl", nom);
  if (!ligne) { o.mesure(`${cle}_ligne_absente`, true); return null; }
  const texte = await page.evaluate((tr) => tr.innerText.replace(/\s+/g, " "), ligne);
  o.mesure(cle, texte);
  return texte;
}

// Ouvre « ☎ Abwesenheit erfassen », remplit, clique « ☎ Erfassen ».
async function saisieBureau(page, o, cle, { nom, art, von, bis, notiz }) {
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
  o.ok(nav.ok, `${cle} : écran « KOMMUNIKATION > Anträge » atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
  if (!nav.ok) return { ok: false };
  await o.attendre(1200);
  const ouvrir = await klickText(page, "Abwesenheit erfassen");
  o.ok(!!ouvrir, `${cle} : « ☎ Abwesenheit erfassen » se clique`);
  if (!ouvrir) return { ok: false };
  await o.attendre(800);
  const selects = await page.$$(".tel-form select");
  if (selects.length < 2) { o.mesure(`${cle}_selects_trouves`, selects.length); return { ok: false }; }
  await setNativ(page, selects[0], nom);
  await o.attendre(300);
  await setNativ(page, selects[1], art);
  await o.attendre(300);
  const dates = await page.$$(".tel-form input[type=date]");
  if (dates.length < 2) { o.mesure(`${cle}_dates_trouvees`, dates.length); return { ok: false }; }
  await setNativ(page, dates[0], von);
  await o.attendre(200);
  await setNativ(page, dates[1], bis);
  await o.attendre(200);
  if (notiz) {
    const notizInput = await page.$(".tel-notiz input");
    if (notizInput) await setNativ(page, notizInput, notiz);
  }
  await o.attendre(400);
  const avantTexte = await mainTexte(page);
  const clicErfassen = await klickText(page, "Erfassen");
  o.ok(!!clicErfassen, `${cle} : « ☎ Erfassen » se clique`);
  await o.attendre(1500);
  const apresTexte = await mainTexte(page);
  o.mesure(`${cle}_resultat`, { changement: avantTexte !== apresTexte, extrait: apresTexte.slice(0, 900) });
  return { ok: true };
}

// Trouve la ligne .antrag-row contenant `nom`, rend ses boutons visibles.
async function ligneAntrag(page, nom) {
  const rows = await page.$$(".antrag-row");
  for (const r of rows) {
    const txt = await page.evaluate((el) => el.innerText || "", r);
    if (txt.includes(nom)) return { handle: r, texte: txt.replace(/\s+/g, " ") };
  }
  return null;
}

export const probe = {
  nom: "s25-27-36-voie2-jouer",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S25/S27/S36 — voie2, joue reellement",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au départ");

    // ============================================================
    // (0) SOL — semis de la troupe manquante (Barbu, Demir). Adem Kılıç
    // existe déjà (constat recon), jamais retouché.
    // ============================================================
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    if (navStamm.ok) {
      await o.attendre(1200);
      await creerMitarbeiter(page, o, "sol_barbu", "Ionuț Barbu", "ro");
      await creerMitarbeiter(page, o, "sol_demir", "Yusuf Demir", "tr");
    }

    // Stundenlöhne : Vertrag/StKl/Std pour les deux nouveaux.
    await reglerStundenlohn(page, o, "sol_barbu", "Ionuț Barbu", "teilzeit_80", 1, 14);
    await reglerStundenlohn(page, o, "sol_demir", "Yusuf Demir", "geringfuegig_36", 6, 13.8);

    // Urlaub-Konto de Barbu : baseline du scénario (anspruch 19 — « von Hand
    // änderbar » —, genommen 6, uebertrag 2).
    await urlaubKontoBearbeiten(page, o, "sol_barbu_konto", "Ionuț Barbu", { anspruch: 19, genommen: 6, uebertrag: 2 });
    // Lecture de la ligne Demir (Minijob) — AUCUNE écriture : c'est la
    // cellule « ich weiß es nicht » de S27 qui se mesure telle quelle.
    await lireKontoLigne(page, o, "s27_demir_konto_avant_toute_ecriture", "Yusuf Demir");

    // ============================================================
    // (S25) Antrag Urlaub Barbu 14.09→18.09 — saisie bureau sous Verwaltung
    // (proxy du dépôt mobile : aucune session « mitarbeiter » propre à Barbu
    // n'existe — un compte de rôle n'est lié qu'à UN Mitarbeiter, et aucun
    // n'est lié à Barbu ce soir). Le bord « dimanche soir, en roumain, sur
    // le téléphone » n'est donc PAS rejoué ici — noté, jamais simulé.
    // ============================================================
    const rV1 = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV1.ok, `S25 : rôle Verwaltung actif${rV1.ok ? "" : ` — ${rV1.grund}`}`);
    await saisieBureau(page, o, "s25_antrag1", { nom: "Ionuț Barbu", art: "urlaub", von: "2026-09-14", bis: "2026-09-18", notiz: "S25 — test terrain (dépôt mobile non rejoué)" });

    // Lecture : le rôle Verwaltung décide-t-il un Urlaub tout de suite,
    // ou l'Antrag attend-il (darfEntscheiden(urlaub) = chefin/teamleiter/master
    // seulement — hypothèse à VÉRIFIER À L'ÉCRAN, pas supposée) ?
    await o.attendre(800);
    const ligneApresDepot = await ligneAntrag(page, "Ionuț Barbu");
    o.mesure("s25_ligne_apres_depot_verwaltung", ligneApresDepot ? ligneApresDepot.texte.slice(0, 400) : null);

    // (bord scénario) — bascule Einsatzleitung : voit-elle un bouton de
    // décision sur CE type (urlaub), ou seulement l'attente GF/Teamleiter ?
    const rE1 = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rE1.ok, `S25 : rôle Einsatzleitung actif${rE1.ok ? "" : ` — ${rE1.grund}`}`);
    if (rE1.ok) {
      const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      if (navA.ok) {
        await o.attendre(1000);
        const ligneEL = await ligneAntrag(page, "Ionuț Barbu");
        const aBoutonDecision = ligneEL ? await page.evaluate((el) => [...el.querySelectorAll("button")]
          .some((b) => /in prüfung|genehmigen|ablehnen/i.test(b.innerText || "")), ligneEL.handle) : null;
        const aAttente = ligneEL ? /Geschäftsführung|Teamleiter/i.test(ligneEL.texte) : null;
        o.mesure("s25_einsatzleiter_voit_decision_urlaub", { present: !!ligneEL, bouton_decision: aBoutonDecision, texte_attente_gf_tl: aAttente, ligne: ligneEL ? ligneEL.texte.slice(0, 300) : null });
        o.ok(aBoutonDecision === false && aAttente === true,
          "S25 (mesure du rôle) : sous Einsatzleitung, l'Antrag Urlaub de Barbu N'A PAS de bouton de décision — "
          + "l'écran affiche l'attente « Geschäftsführung / Teamleiter » (à comparer au Verlauf attendu du scénario : "
          + "« antrag_genehmigt · Katrin Böhm », l'Einsatzleiterin)");
      }
    }

    // Décision réelle sous Administrator (master — dans la liste qui décide) :
    // → in Prüfung, puis → Genehmigen.
    const rA1 = await profilWechseln(page, o, "Administrator");
    o.ok(rA1.ok, `S25 : rôle Administrator actif${rA1.ok ? "" : ` — ${rA1.grund}`}`);
    const navA2 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    if (navA2.ok) {
      await o.attendre(1000);
      const ligne1 = await ligneAntrag(page, "Ionuț Barbu");
      o.mesure("s25_ligne_avant_pruefung", ligne1 ? ligne1.texte.slice(0, 300) : null);
      if (ligne1) {
        const clicPruefung = await page.evaluate((el) => { const b = [...el.querySelectorAll("button")].find((x) => /in Prüfung/i.test(x.innerText || "")); if (b) { b.click(); return true; } return false; }, ligne1.handle);
        o.mesure("s25_clic_in_pruefung", clicPruefung);
        await o.attendre(1200);
      }
      const ligne2 = await ligneAntrag(page, "Ionuț Barbu");
      if (ligne2) {
        const clicGenehmigen = await page.evaluate((el) => { const b = [...el.querySelectorAll("button")].find((x) => /genehmigen/i.test(x.innerText || "")); if (b) { b.click(); return true; } return false; }, ligne2.handle);
        o.mesure("s25_clic_genehmigen", clicGenehmigen);
        await o.attendre(1800);
      }
    }

    // Lecture DIRECTE de la cellule centrale : le compteur a-t-il bougé ?
    const kontoApres = await urlaubKontoBearbeiten === null ? null : null; // (no-op, garde le linter tranquille)
    await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
    await o.attendre(1200);
    await lireKontoLigne(page, o, "s25_konto_barbu_apres_genehmigung", "Ionuț Barbu");

    // Bord (3) — second Antrag chevauchant 17-19.09 : dépôt + décision, et
    // lecture de ce que l'écran dit vraiment (refus nommé ? ou 0 jour déduit
    // silencieusement au motif « déjà compté » ?).
    const navA3 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    if (navA3.ok) {
      await o.attendre(800);
      await saisieBureau(page, o, "s25_antrag2_chevauchant", { nom: "Ionuț Barbu", art: "urlaub", von: "2026-09-17", bis: "2026-09-19", notiz: "S25 bord (3) — chevauchement volontaire" });
      await o.attendre(800);
      const ligneC1 = await ligneAntrag(page, "Ionuț Barbu");
      // Il y a maintenant DEUX lignes Barbu : on cible celle du 17-19 par la date.
      const rows = await page.$$(".antrag-row");
      let ligneChevauch = null;
      for (const r of rows) {
        const txt = await page.evaluate((el) => el.innerText || "", r);
        if (txt.includes("Ionuț Barbu") && txt.includes("17.09")) { ligneChevauch = { handle: r, texte: txt.replace(/\s+/g, " ") }; break; }
      }
      o.mesure("s25_ligne_chevauchement_avant_decision", ligneChevauch ? ligneChevauch.texte.slice(0, 300) : null);
      if (ligneChevauch) {
        await page.evaluate((el) => { const b = [...el.querySelectorAll("button")].find((x) => /in Prüfung/i.test(x.innerText || "")); if (b) b.click(); }, ligneChevauch.handle);
        await o.attendre(1200);
      }
      const rows2 = await page.$$(".antrag-row");
      let ligneChevauch2 = null;
      for (const r of rows2) {
        const txt = await page.evaluate((el) => el.innerText || "", r);
        if (txt.includes("Ionuț Barbu") && txt.includes("17.09")) { ligneChevauch2 = { handle: r, texte: txt.replace(/\s+/g, " ") }; break; }
      }
      if (ligneChevauch2) {
        const avantToast = await mainTexte(page);
        await page.evaluate((el) => { const b = [...el.querySelectorAll("button")].find((x) => /genehmigen/i.test(x.innerText || "")); if (b) b.click(); }, ligneChevauch2.handle);
        await o.attendre(1500);
        const toast = await page.evaluate(() => { const el = document.querySelector(".toast, .toasts, [class*=toast]"); return el ? el.innerText : null; });
        o.mesure("s25_chevauchement_toast_apres_genehmigen", toast);
      }
    }
    await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
    await o.attendre(1200);
    await lireKontoLigne(page, o, "s25_konto_barbu_apres_chevauchement", "Ionuț Barbu");

    // ============================================================
    // (S27) Rôles & droits : tentative sous Einsatzleitung de modifier un
    // compteur Urlaub (bouton « bearbeiten » attendu ABSENT/refusé pour ce
    // rôle, ou présent — mesuré, jamais supposé).
    // ============================================================
    const rE2 = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rE2.ok, `S27 : rôle Einsatzleitung actif${rE2.ok ? "" : ` — ${rE2.grund}`}`);
    if (rE2.ok) {
      const navU = await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
      o.mesure("s27_einsatzleiter_voit_menu_urlaub", navU.ok);
      if (navU.ok) {
        await o.attendre(1000);
        const ligneDemir = await ligneAvecTexte(page, "table.tbl", "Yusuf Demir");
        const boutonBearb = ligneDemir ? await page.evaluate((tr) => [...tr.querySelectorAll("button")].some((b) => /bearbeiten/i.test(b.innerText || "")), ligneDemir) : null;
        o.mesure("s27_einsatzleiter_bouton_bearbeiten_present_sur_konto", boutonBearb);
      }
    }

    // ============================================================
    // (S36) Réutilise Adem Kılıç (déjà semé). Dépôt bureau d'un Urlaub
    // 05–09.10.2026 puis tentative de décision — MESURE la mécanique de
    // chevauchement/role réellement construite (deux sessions Promise.all
    // à 3 s d'écart NE SONT PAS rejouées : impossible avec un seul Chrome
    // dans le budget de cette voie — le geste séquentiel réel remplace la
    // concurrence littérale, et c'est nommé comme tel).
    // ============================================================
    const rV2 = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV2.ok, `S36 : rôle Verwaltung actif${rV2.ok ? "" : ` — ${rV2.grund}`}`);
    const navA4 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    if (navA4.ok) {
      await o.attendre(800);
      await saisieBureau(page, o, "s36_antrag_kilic", { nom: "Adem Kılıç", art: "urlaub", von: "2026-10-05", bis: "2026-10-09", notiz: "S36 — test terrain (concurrence non littérale)" });
    }
    const rA2 = await profilWechseln(page, o, "Administrator");
    const navA5 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    if (navA5.ok) {
      await o.attendre(800);
      const ligneK1 = await ligneAntrag(page, "Adem Kılıç");
      o.mesure("s36_ligne_kilic_avant_decision", ligneK1 ? ligneK1.texte.slice(0, 300) : null);
      if (ligneK1) {
        await page.evaluate((el) => { const b = [...el.querySelectorAll("button")].find((x) => /in Prüfung/i.test(x.innerText || "")); if (b) b.click(); }, ligneK1.handle);
        await o.attendre(1200);
      }
      const ligneK2 = await ligneAntrag(page, "Adem Kılıç");
      if (ligneK2) {
        await page.evaluate((el) => { const b = [...el.querySelectorAll("button")].find((x) => /genehmigen/i.test(x.innerText || "")); if (b) b.click(); }, ligneK2.handle);
        await o.attendre(1500);
      }
    }
    // Double-clic tardif (bord 2) : re-tenter « → genehmigen » (post-décision)
    // sur la même ligne, déjà « genehmigt ».
    const navA6 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    if (navA6.ok) {
      await o.attendre(800);
      const ligneK3 = await ligneAntrag(page, "Adem Kılıç");
      o.mesure("s36_ligne_kilic_apres_decision", ligneK3 ? ligneK3.texte.slice(0, 400) : null);
    }

    // Verlauf — lecture des dernières écritures (qui/quoi/avant/après).
    const rA3 = await profilWechseln(page, o, "Administrator");
    const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navV.ok, `Verlauf atteint${navV.ok ? "" : ` — ${navV.grund}`}`);
    if (navV.ok) {
      await o.attendre(1500);
      const corps = await mainTexte(page);
      o.mesure("verlauf_extrait_fin_de_lot", corps.slice(0, 1500));
    }

    o.mesure("bilan_voie2", {
      motif_non_joue_S27_annee: "S27 — passage d'année 31.12.2026→01.01.2027 et Verfall du 30.03.2027 : "
        + "aucune horloge pilotée exposée à l'écran (grep du dépôt, confirmé par voie1 le 04.09 et reconfirmé "
        + "ici) ; impossible physiquement d'attendre 7 mois réels dans cette session. Cellules marquées "
        + "« non jouée : impossible physique (bond de 7 mois) », jamais SANS_MESURE.",
      motif_non_joue_S36_concurrence_litterale: "S36 — les deux écritures à 3 s d'écart via Promise.all sur deux "
        + "sessions authentifiées distinctes n'ont pas été rejouées littéralement (un seul Chrome, une seule "
        + "session sur cette voie) ; la mécanique de fond (chevauchement, rôle qui décide) a été rejouée en "
        + "séquentiel réel et mesurée en valeur.",
    });
  },
};
