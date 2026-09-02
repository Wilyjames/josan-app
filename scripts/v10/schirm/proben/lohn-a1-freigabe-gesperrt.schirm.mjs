// ============================================================
//  SCHIRM · R01 · A1 (LES DROITS DU LIEU) — LA LOHN-FREIGABE
//  VERROUILLÉE PAR LES DOCUMENTS, JAMAIS MESURÉE.
//
//  Dossier R01 (K-0107, « RESTE OUVERT dans A1 ») : la matrice des
//  rôles est close, mais deux volets d'A1 restaient à jouer — « la
//  Lohn-Freigabe verrouillée (bandeau documents/Klärung, indépendant
//  du rôle, jamais mesurée) ». Le volet Klärung est déjà prouvé par
//  TEST 51 (le même bandeau, autre motif). CETTE sonde prend le volet
//  DOCUMENTS : `lohnSperren` (LohnBereich.jsx l.279-284, nourri par
//  `nichtPlanbar` — la MÊME porte qui bloque la planification,
//  Wortlaut 165) qui (a) affiche le bandeau rouge « Lohn-Freigabe
//  gesperrt » dans LOHN-MONAT — AUTOMATISCH, ET (b) BLOQUE VRAIMENT
//  l'écriture — la case « abgerechnet » de l'écran legacy LOHN-MONAT
//  refuse de se cocher pour un Mitarbeiter bloqué (App.jsx#toggleAb
//  l.7033-7051, AUDIT 06.08 JOSAN-P1-047 : « un texte rouge n'est pas
//  un verrou »).
//
//  LE GESTE, SÛR ET RÉVERSIBLE : un document RÉEL (Arbeitserlaubnis)
//  d'un compte P-R01-* est édité par le VRAI formulaire de la
//  Verwaltung (crayon ✎, champ Ablaufdatum) pour porter une échéance
//  PASSÉE — exactement la même technique, déjà prouvée sûre par le
//  dossier R07 (r07-a2-planbar-kette-probe.mjs) sur UN AUTRE compte
//  (P-R01-TZ80-OHNE-Z, sa fixture à lui). Cette sonde utilise
//  P-R01-WERKSTUDENT pour ne jamais toucher à la fixture d'un autre
//  dossier. La pruefung (`geprüft`) n'est PAS touchée par ce
//  formulaire — seul l'Ablaufdatum change, donc le motif du blocage
//  est « abgelaufen », jamais « nicht kontrolliert ». État AVANT lu
//  (jamais supposé) et restauré à l'IDENTIQUE en fin de sonde.
//
//  CE QUI EST HORS PÉRIMÈTRE : le volet RÉSEAU d'A1 (une écriture
//  refusée par l'écran mais acceptée par la base) reste à son propre
//  tick, même prudence que TEST 43/n370 — cette sonde ne parle qu'à
//  l'écran.
// ============================================================
import { klickText, menueBereit } from "../../gemeinsam.mjs";

const CANDIDAT = "P-R01-WERKSTUDENT";
const TYP_CIBLE = "Arbeitserlaubnis";
const ABLAUF_BLOQUE = "2026-06-01"; // après l'ausgestelltAm du prealable (2026-01-xx), avant "aujourd'hui" (28.08.2026)

const lireDok = (page) => page.evaluate(async (nomCible, typCible) => {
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
    ausgestelltAm: dok ? dok.ausgestelltAm : null,
    pruefStatus: dok && dok.pruefung ? dok.pruefung.status : null,
  };
}, CANDIDAT, TYP_CIBLE);

async function versDokumente(page, o) {
  await klickText(page, "PERSONAL & KOSTEN");
  await o.attendre(400);
  await klickText(page, "Dokumente & Scheine", { genau: true });
  let sur = false;
  for (let i = 0; i < 15 && !sur; i++) {
    await o.attendre(500);
    sur = await page.evaluate(() => document.body.innerText.includes("UNTERLAGENKASTEN — JE MITARBEITER"));
  }
  return sur;
}

/** Choisit le Mitarbeiter dans le <select> de l'UNTERLAGENKASTEN — bien
 *  plus fiable qu'un clic de ligne dans l'ÜBERSICHT (aucune ambiguïté de
 *  nom partiel, aucune dépendance à l'ordre de tri de la table). */
const choisirMa = (page, nom) => page.evaluate((n) => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => (s.querySelector(".sec-t") || {}).innerText === "UNTERLAGENKASTEN — JE MITARBEITER");
  if (!sec) return false;
  const sel = sec.querySelector("select.inp");
  if (!sel) return false;
  const opt = [...sel.options].find((o) => o.textContent === n);
  if (!opt) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, nom);

async function editerAblaufAm(page, o, nouvelleDate) {
  await o.attendre(500);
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
  if (!crayonOk) return false;
  await o.attendre(300);
  const dateOk = await page.evaluate((val) => {
    const dates = [...document.querySelectorAll('input[type="date"]')];
    if (dates.length < 2) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(dates[1], val);
    dates[1].dispatchEvent(new Event("input", { bubbles: true }));
    dates[1].dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, nouvelleDate);
  if (!dateOk) return false;
  const saveOk = await klickText(page, "Speichern", { genau: true });
  await o.attendre(500);
  return saveOk;
}

const lireGesperrtPanel = (page, nom) => page.evaluate((n) => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => (s.innerText || "").includes("WER IST NICHT PLANBAR"));
  if (!sec) return { section_trouvee: false };
  const item = [...sec.querySelectorAll(".kf-item")].find((it) => (it.innerText || "").includes(n));
  return { section_trouvee: true, candidat_liste: !!item,
    candidat_motif: item ? item.innerText.replace(/\n/g, " · ") : null };
}, nom);

async function versLohnAutoMonat(page, o) {
  await klickText(page, "Lohn (automatisch)", { genau: true });
  let surAuto = false;
  for (let i = 0; i < 15 && !surAuto; i++) {
    await o.attendre(500);
    surAuto = await page.evaluate(() => !!document.querySelector(".seg2"));
  }
  if (!surAuto) return false;
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".seg2 button")].find((b) => (b.innerText || "").trim() === "Lohn-Monat");
    if (btn) btn.click();
  });
  let surMonat = false;
  for (let i = 0; i < 15 && !surMonat; i++) {
    await o.attendre(500);
    surMonat = await page.evaluate(() => document.body.innerText.includes("LOHN-MONAT — AUTOMATISCH"));
  }
  return surMonat;
}

const lireBandeauGesperrt = (page) => page.evaluate(() => {
  const hint = [...document.querySelectorAll(".hint")].find((h) => (h.innerText || "").includes("Lohn-Freigabe gesperrt"));
  return { vorhanden: !!hint, text: hint ? hint.innerText : null };
});

async function versLegacyLohnMonat(page, o) {
  const ok = await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".side-nav .side-grp-items button")]
      .find((b) => (b.innerText || "").trim() === "Lohn-Monat");
    if (!btn) return false;
    btn.click();
    return true;
  });
  if (!ok) return false;
  let sur = false;
  for (let i = 0; i < 15 && !sur; i++) {
    await o.attendre(500);
    sur = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => /LOHN-GRUNDLAGE/.test((s.querySelector(".sec-t") || {}).innerText || "")));
  }
  return sur;
}

const suchenMa = (page, nom) => page.evaluate((n) => {
  const inp = [...document.querySelectorAll("input.search")].find((i) => (i.placeholder || "").includes("Mitarbeiter suchen"));
  if (!inp) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(inp, n);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}, nom);

const lireLigneEtCase = (page, nom) => page.evaluate((n) => {
  const tr = [...document.querySelectorAll("tr.lm-row")].find((t) => (t.querySelector("td.b") || {}).innerText.includes(n));
  if (!tr) return null;
  const box = tr.querySelector('td label.chk input[type="checkbox"]');
  return { ligne_trouvee: true, checked: box ? box.checked : null };
}, nom);

// ============================================================
//  02.09 — LE MOIS QUE LA SONDE N'AVAIT JAMAIS CHOISI.
//
//  Mesuré en production ce jour : l'écran LOHN-GRUNDLAGE s'ouvrait sur
//  « Februar 2027 » et ne portait QU'UNE ligne (T4-MA-STORNO) ; la
//  recherche « P-R01-WERKSTUDENT » rendait ZÉRO ligne, et les trois
//  assertions de la case « abgerechnet » lisaient `null`. Reculer de
//  trois mois au sélecteur rendait AOÛT 2026, ses HUIT lignes, et la
//  cible parmi elles — les Einsätze du semis sont intacts.
//
//  La cause n'est pas dans l'application : `mk` s'initialise sur le
//  mois COURANT s'il porte des Einsätze, sinon sur le DERNIER connu
//  (App.jsx l.7004). Le 28.08 (K-0120, 26/26 vertes) le mois courant
//  ÉTAIT août, celui du semis : la sonde tombait juste par hasard du
//  calendrier. Depuis, des mois postérieurs (déc. 2026, janv./févr.
//  2027) sont entrés dans les données, le « dernier connu » est passé
//  à février 2027, et la sonde a continué de chercher sa ligne là où
//  elle ne pouvait plus être.
//
//  Une sonde ne déduit pas un verrou cassé de sa propre cécité (leçon
//  du n°435). On CHOISIT donc le mois qui porte la ligne, et l'absence
//  de ce mois devient une assertion NOMMÉE — jamais plus un « refus
//  d'écriture » imaginaire imputé à l'application.
// ============================================================
const versMonatMitZeile = async (page, o, nom) => {
  const etat = () => page.evaluate((n) => {
    const lab = document.querySelector(".mp .mp-l");
    const prec = [...document.querySelectorAll(".mp button")][0];
    return {
      mois: lab ? lab.innerText.trim() : null,
      recul_possible: !!prec && !prec.disabled,
      cible: [...document.querySelectorAll("tr.lm-row")]
        .some((t) => ((t.querySelector("td.b") || {}).innerText || "").includes(n)),
    };
  }, nom);
  const reculer = () => page.evaluate(() => {
    const b = [...document.querySelectorAll(".mp button")][0];
    if (!b || b.disabled) return false;
    b.click(); return true;
  });

  const visites = [];
  let e = await etat();
  visites.push(e.mois);
  // 14 reculs : plus d'un an de mois connus, borné pour ne jamais tourner.
  for (let i = 0; i < 14 && !e.cible && e.recul_possible; i++) {
    if (!(await reculer())) break;
    await o.attendre(700);
    e = await etat();
    visites.push(e.mois);
  }
  return { trouve: e.cible, mois: e.mois, visites };
};

const cliquerCase = (page, nom) => page.evaluate((n) => {
  const tr = [...document.querySelectorAll("tr.lm-row")].find((t) => (t.querySelector("td.b") || {}).innerText.includes(n));
  const box = tr ? tr.querySelector('td label.chk input[type="checkbox"]') : null;
  if (!box) return false;
  box.click();
  return true;
}, nom);

const dernierToast = (page) => page.evaluate(() => {
  const toasts = [...document.querySelectorAll(".toasts .toast")];
  const t = toasts[toasts.length - 1];
  return t ? { classe: t.className, texte: t.innerText } : null;
});

export const probe = {
  nom: "lohn-a1-freigabe-gesperrt",
  braucht: "sitzung",
  origine: "R01 · A1 (Les droits du lieu) — la Lohn-Freigabe verrouillée par les documents (bandeau ET refus d'écriture), jamais mesurée",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;
    await menueBereit(page, 45);

    // ---------- ÉTAT AVANT, LU JAMAIS SUPPOSÉ ----------
    const avant = await lireDok(page);
    o.mesure("dok_avant", avant);
    o.ok(!!avant.maId && !!avant.dokId, `${CANDIDAT} et son document ${TYP_CIBLE} existent (lu maId=${avant.maId}, dokId=${avant.dokId})`);
    if (!avant.maId || !avant.dokId) return;
    o.ok(avant.pruefStatus === "geprueft", `le document part CONTRÔLÉ (geprüft) — lu: ${avant.pruefStatus}`);

    // ---------- BASELINE : ni bandeau ni blocage avant tout geste ----------
    const surAutoAvant = await versLohnAutoMonat(page, o);
    o.ok(surAutoAvant, "LOHN-MONAT — AUTOMATISCH (Lohn automatisch) se rend, AVANT tout blocage");
    const bandeauAvant = await lireBandeauGesperrt(page);
    o.mesure("bandeau_avant", bandeauAvant);
    o.ok(!bandeauAvant.vorhanden || !bandeauAvant.text.includes(CANDIDAT),
      `le bandeau « Lohn-Freigabe gesperrt » ne cite PAS encore ${CANDIDAT} (lu: ${JSON.stringify(bandeauAvant)})`);

    // ---------- GESTE 1 : bloquer, par le VRAI formulaire de la Verwaltung ----------
    const surDok1 = await versDokumente(page, o);
    o.ok(surDok1, "l'écran « Dokumente & Scheine » se rend");
    if (!surDok1) return;
    const choisi1 = await choisirMa(page, CANDIDAT);
    o.ok(choisi1, `${CANDIDAT} est choisi dans le sélecteur UNTERLAGENKASTEN`);
    await o.attendre(500);
    const gesperrtAvantBlocage = await lireGesperrtPanel(page, CANDIDAT);
    o.mesure("gesperrt_panel_avant", gesperrtAvantBlocage);
    o.ok(!gesperrtAvantBlocage.candidat_liste, `${CANDIDAT} n'est PAS listé dans WER IST NICHT PLANBAR avant le geste`);

    const editeOk = await editerAblaufAm(page, o, ABLAUF_BLOQUE);
    o.ok(editeOk, `le formulaire (crayon ✎ sur ${TYP_CIBLE}, champ Ablaufdatum, Speichern) a été utilisé`);

    const apresBlocage = await lireDok(page);
    o.mesure("dok_apres_blocage", apresBlocage);
    o.ok(apresBlocage.ablaufAm === ABLAUF_BLOQUE, `l'Ablaufdatum porte la date bloquée (lu: ${apresBlocage.ablaufAm}, attendu: ${ABLAUF_BLOQUE})`);
    o.ok(apresBlocage.pruefStatus === "geprueft", `la pruefung (geprüft) reste INTACTE — seul l'Ablaufdatum a changé (lu: ${apresBlocage.pruefStatus})`);

    const gesperrtApresBlocage = await lireGesperrtPanel(page, CANDIDAT);
    o.mesure("gesperrt_panel_apres_blocage", gesperrtApresBlocage);
    o.ok(gesperrtApresBlocage.candidat_liste && /abgelaufen/.test(gesperrtApresBlocage.candidat_motif || ""),
      `${CANDIDAT} apparaît maintenant dans WER IST NICHT PLANBAR, motif « abgelaufen » (lu: ${gesperrtApresBlocage.candidat_motif})`);

    await page.screenshot({ path: "v10-r01-a1-freigabe-01-document-bloque.jpeg", type: "jpeg", quality: 70 });

    // ---------- MESURE (a) : LE BANDEAU DANS LOHN-MONAT — AUTOMATISCH ----------
    const surAuto2 = await versLohnAutoMonat(page, o);
    o.ok(surAuto2, "LOHN-MONAT — AUTOMATISCH se rend, APRÈS blocage");
    const bandeauApres = await lireBandeauGesperrt(page);
    o.mesure("bandeau_apres_blocage", bandeauApres);
    o.ok(bandeauApres.vorhanden && bandeauApres.text.includes(CANDIDAT) && bandeauApres.text.includes(TYP_CIBLE),
      `LE BANDEAU ROUGE « Lohn-Freigabe gesperrt » CITE ${CANDIDAT} ET ${TYP_CIBLE} (lu: ${JSON.stringify(bandeauApres.text)})`);
    await page.screenshot({ path: "v10-r01-a1-freigabe-02-bandeau-lohn-monat.jpeg", type: "jpeg", quality: 70 });

    // ---------- MESURE (b) : LE REFUS D'ÉCRITURE, ÉCRAN LEGACY LOHN-MONAT ----------
    let surLegacy = await versLegacyLohnMonat(page, o);
    if (!surLegacy) { await klickText(page, "Lohn"); await o.attendre(1000); surLegacy = await versLegacyLohnMonat(page, o); }
    o.ok(surLegacy, "l'écran legacy LOHN-GRUNDLAGE (Lohn-Monat) se rend");
    if (surLegacy) {
      const chercheOk = await suchenMa(page, CANDIDAT);
      o.ok(chercheOk, "le champ « Mitarbeiter suchen » existe et la recherche est posée");
      await o.attendre(600);
      const moisAvant = await versMonatMitZeile(page, o, CANDIDAT);
      o.mesure("mois_porteur_avant", moisAvant);
      o.ok(moisAvant.trouve,
        `LE MOIS QUI PORTE LES EINSÄTZE DE ${CANDIDAT} EST OUVERT (lu: ${JSON.stringify(moisAvant)})`);
      const ligneAvant = await lireLigneEtCase(page, CANDIDAT);
      o.mesure("case_abgerechnet_avant_clic", ligneAvant);
      o.ok(!!ligneAvant && ligneAvant.checked === false, `la ligne de ${CANDIDAT} existe, case « abgerechnet » DÉCOCHÉE avant le clic (lu: ${JSON.stringify(ligneAvant)})`);

      if (ligneAvant && ligneAvant.checked === false) {
        const cliqueOk = await cliquerCase(page, CANDIDAT);
        o.ok(cliqueOk, "la case « abgerechnet » est cliquée pendant que le document est bloqué");
        await o.attendre(500);
        const ligneApres = await lireLigneEtCase(page, CANDIDAT);
        o.mesure("case_abgerechnet_apres_clic_bloque", ligneApres);
        o.ok(!!ligneApres && ligneApres.checked === false,
          `LA CASE RESTE DÉCOCHÉE — LE REFUS EST RÉEL, PAS SEULEMENT UN TEXTE ROUGE (lu: ${JSON.stringify(ligneApres)})`);
        const toast = await dernierToast(page);
        o.mesure("toast_refus", toast);
        o.ok(!!toast && /err/.test(toast.classe) && toast.texte.includes(CANDIDAT) && toast.texte.includes("gesperrt") && toast.texte.includes(TYP_CIBLE),
          `LE TOAST DE REFUS NOMME ${CANDIDAT} ET ${TYP_CIBLE} (lu: ${JSON.stringify(toast)})`);
      }
      await page.screenshot({ path: "v10-r01-a1-freigabe-03-refus-abgerechnet.jpeg", type: "jpeg", quality: 70 });
    }

    // ---------- GESTE 2 : DÉBLOCAGE — restaurer l'Ablaufdatum d'ORIGINE ----------
    const surDok2 = await versDokumente(page, o);
    o.ok(surDok2, "retour sur « Dokumente & Scheine » pour restaurer");
    if (surDok2) {
      await choisirMa(page, CANDIDAT);
      await o.attendre(500);
      const restaureOk = await editerAblaufAm(page, o, avant.ablaufAm);
      o.ok(restaureOk, "le formulaire a restauré l'Ablaufdatum d'origine");
      const apresRestauration = await lireDok(page);
      o.mesure("dok_apres_restauration", apresRestauration);
      o.ok(apresRestauration.ablaufAm === avant.ablaufAm && apresRestauration.pruefStatus === "geprueft",
        `L'ÉTAT D'ORIGINE EST RESTAURÉ AU CENTIME PRÈS — SOL RENDU (lu: ${JSON.stringify(apresRestauration)}, attendu ablaufAm: ${avant.ablaufAm})`);
      const gesperrtApresDeblocage = await lireGesperrtPanel(page, CANDIDAT);
      o.mesure("gesperrt_panel_apres_deblocage", gesperrtApresDeblocage);
      o.ok(!gesperrtApresDeblocage.candidat_liste, `${CANDIDAT} a QUITTÉ WER IST NICHT PLANBAR (lu: ${JSON.stringify(gesperrtApresDeblocage)})`);
    }

    // ---------- MESURE FINALE : le bandeau retombe, la case redevient cliquable ----------
    const surAuto3 = await versLohnAutoMonat(page, o);
    if (surAuto3) {
      const bandeauFinal = await lireBandeauGesperrt(page);
      o.mesure("bandeau_final", bandeauFinal);
      o.ok(!bandeauFinal.vorhanden || !bandeauFinal.text.includes(CANDIDAT),
        `LE BANDEAU NE CITE PLUS ${CANDIDAT} APRÈS DÉBLOCAGE (lu: ${JSON.stringify(bandeauFinal)})`);
    }

    let surLegacy2 = await versLegacyLohnMonat(page, o);
    if (!surLegacy2) { await klickText(page, "Lohn"); await o.attendre(1000); surLegacy2 = await versLegacyLohnMonat(page, o); }
    if (surLegacy2) {
      const chercheOk2 = await suchenMa(page, CANDIDAT);
      o.ok(chercheOk2, "le champ « Mitarbeiter suchen » répond encore après le déblocage");
      await o.attendre(600);
      const moisApres = await versMonatMitZeile(page, o, CANDIDAT);
      o.mesure("mois_porteur_apres", moisApres);
      o.ok(moisApres.trouve,
        `LE MOIS PORTEUR EST ROUVERT APRÈS DÉBLOCAGE (lu: ${JSON.stringify(moisApres)})`);
      await cliquerCase(page, CANDIDAT);
      await o.attendre(500);
      const coche = await lireLigneEtCase(page, CANDIDAT);
      o.mesure("case_abgerechnet_apres_deblocage", coche);
      o.ok(!!coche && coche.checked === true, `UNE FOIS LE DOCUMENT VALIDE, LA CASE SE COCHE (lu: ${JSON.stringify(coche)})`);
      // Décocher reste permis (App.jsx#toggleAb) — sol rendu, aucune libération résiduelle sur ce compte P-*.
      await cliquerCase(page, CANDIDAT);
      await o.attendre(500);
      const decoche = await lireLigneEtCase(page, CANDIDAT);
      o.mesure("case_abgerechnet_sol_rendu", decoche);
      o.ok(!!decoche && decoche.checked === false, `SOL RENDU — la case redevient DÉCOCHÉE (lu: ${JSON.stringify(decoche)})`);
      await page.screenshot({ path: "v10-r01-a1-freigabe-04-debloque-case-cliquable.jpeg", type: "jpeg", quality: 70 });
    }
  },
};
