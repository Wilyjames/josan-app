// ============================================================
//  SCHIRM · R01, RUBRIQUE A5 (LES BORDS) — les cas laissés en réserve par
//  le banc génératif (« mois vide, taux à zéro, casse des décimales »,
//  KAMPAGNE-STAND.json, A5). Le banc génératif (UNIT/KETTE) prouve le
//  MÉCANISME sur 120 mois synthétiques ; cette sonde prouve que l'ÉCRAN,
//  en production, tient les MÊMES bords sans se casser — deux comptes
//  P-R01-* seulement, aucun Mitarbeiter réel touché.
//
//  CE QUE CETTE SONDE PROUVE :
//    · MOIS VIDE : P-R01-TZ80-OHNE-Z n'a jamais reçu d'Einsatz ni de
//      catégorie d'absence DANS LE MOIS COURANT (TEST 43/45/46/48/49/50/51
//      l'ont tous laissé de côté). Son Nachweis du MOIS COURANT doit se
//      rendre SANS ERREUR et porter Lohnkosten-Gesamt = 0,00 € — pas de
//      NaN, pas de ligne fantôme.
//      02.09.2026 — CE QUE L'EN-TÊTE DISAIT ET QUI EST FAUX : il annonçait
//      « une seule option, le mois courant, aucun mois avec données ». Le
//      lauf du 02.09 a lu TROIS mois futurs porteurs d'Einsätze sur ce
//      compte (2026-12, 2027-01, 2027-02, semis d'origine antérieure). La
//      phrase est corrigée, pas effacée : le bord mesuré n'a jamais été
//      « le compte est vide », c'est « LE MOIS OÙ L'ON EST est vide ».
//    · TAUX EXPLICITE = 0 : un « 0 » saisi dans STUNDENLÖHNE (BRUTTO €/H) —
//      JE MITARBEITER & FUNKTION (écran legacy) est une VALEUR, pas une
//      absence de valeur — src/lib/lohn.js#rateFor teste
//      `l[fn]!=null && l[fn]!==""`, donc « 0 » doit rester « 0 » à l'écran,
//      PAS retomber sur le placeholder hérité. Posé sur P-R01-WERKSTUDENT,
//      code 100 SI — jamais touché par un semis antérieur (100 est le
//      PREMIER code du catalogue ; TEST 43/44 ont utilisé 325 et 375).
//
//  02.09.2026 — POURQUOI CETTE SONDE N'IMPORTE PAS lohn-monat-suchen.mjs :
//  l'outil partagé (monatMitZeileSuchen / monatSuchenNachLabel) recule dans
//  la BARRE des mois `.mp` du Lohn-Monat, qui n'existe pas ici. L'onglet
//  Nachweis choisit son mois par un <select> (NachweisTab.jsx, 2ᵉ select de
//  `.kf-lt-akt`), dont les `value` sont des clés `AAAA-MM`. La sonde
//  applique la MÊME loi (K-1414 : choisir son mois AVANT de lire) avec le
//  geste de cet écran-là — ce n'est pas un helper dupliqué.
//
//  ------------------------------------------------------------
//  03.09.2026 — CE QUE LA NUIT DU 02 AU 03.09, PUIS LE MATIN DES 31
//  DÉCISIONS, ONT CHANGÉ SOUS CETTE SONDE (245 défauts mesurés le 02.09 :
//  112 graves — 73 confirmés, 39 réfutés — et 133 moyens/bas ; 194 réparés
//  par 45 agents, 37 refusés comme « scénario sans producteur » ; puis 42
//  agents un par banc ; registre : 69 des 73 clefs FERMÉES, 4 ouvertes
//  — K-1462, K-1463, K-1468, K-1469 ; suite : 790 fichiers, ~10 975 tests
//  verts, 7 « expected fail »). On met à jour, on n'efface pas.
//
//  · LE « 0,00 € » DU MOIS VIDE RESTE UNE LOI — ET Q11 EST TRANCHÉE.
//    L'EN-TÊTE DISAIT « tant qu'il n'a pas répondu » : le propriétaire A RÉPONDU
//    (en bloc, ce matin — « toutes les questions ont comme réponse ta
//    recommandation »). Q11 : un homme sans AUCUNE heure du mois mais
//    qu'une retenue vise OUVRE sa ligne — Brutto 0,00 €, Abzüge 300,00 €,
//    Auszahlung −300,00 €. La règle est posée dans `mitAbzuegen`
//    (src/modules/lohn/logic.js l.630-695, banc
//    agenten-lohnkern-monat-ohne-stunden) et dans le Mitarbeiter-Verlauf
//    (banc lohnkern-abzug-ohne-zeile). CET ÉCRAN-CI N'EST TOUJOURS PAS
//    CONCERNÉ, et c'est mesuré, pas deviné : src/modules/lohn/nachweis.js
//    ne connaît AUCUNE retenue (zéro occurrence de `abzug` dans le
//    fichier) — le panneau Lohnkosten du Stundenzettel additionne des
//    heures et des catégories, jamais des coupes. La décision de le propriétaire a
//    déplacé l'écran D'À CÔTÉ (Lohn-Monat), pas celui-ci : le 0,00 € reste
//    la réponse juste ici, et il redevient une assertion pleine.
//
//  · monthKey REFUSE UNE DATE ILLISIBLE et rend "" au lieu de « NaN-NaN »
//    (src/lib/dates.js l.162, banc zeit-datumsautoritaet ④/⑤). Conséquence
//    DIRECTE sur cet écran : NachweisTab l.239-243 sème sa liste de mois
//    avec `monthKey(e.date)` — un Einsatz dont le `date` EXISTE mais ne se
//    lit pas (le garde `if (e.date)` de la l.241 ne le retient pas) y pose
//    une option de VALEUR VIDE, muette (monthLabel rend "" aussi, l.273).
//    Le repérage du <select> exigeait que TOUTES les options soient des
//    clés `AAAA-MM` : depuis la garde, il ne trouvait plus AUCUN sélecteur
//    et la sonde rougissait sur la RÉPARATION. Il tolère l'option vide,
//    exige au moins une vraie clé, et MESURE les vides.
//    03.09.2026, MATIN — LEUR SORT N'EST PLUS UNE QUESTION OUVERTE : Q1 est
//    tranchée. Un Einsatz à date illisible remonte dans Lohn ▸ Klärung avec
//    la mention « Datum unlesbar » (src/modules/lohn/klaerung.js,
//    `GRUND_DATUM_UNLESBAR`) — il est donc RAMASSÉ ailleurs, et l'option
//    muette d'ici n'est pas un défaut mais la trace du même fait. La sonde
//    voisine lohn-klaerung.schirm.mjs mesure l'autre bout ; ici on compte,
//    on n'accuse pas, et l'on NOMME où le fait est traité.
//  ------------------------------------------------------------
//
//  RÉ-EXÉCUTION (Wortlaut 174+175, doctrine TEST 43) : le semis du taux à
//  zéro RESTE d'un lauf à l'autre — la sonde LIT l'état avant de poser
//  (comme TEST 43/46), jamais ne suppose un champ vierge. Rien n'est donc
//  à restaurer dans un `finally` : la seule écriture est ce semis, voulu et
//  posé sur un compte P-R01-*.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

const MOIS_VIDE_MA = "P-R01-TZ80-OHNE-Z";
const TAUX_ZERO_MA = "P-R01-WERKSTUDENT";
const TAUX_ZERO_CODE = "100";

// 02.09.2026 — LE MOIS COURANT SE LIT A L'HORLOGE, JAMAIS EN DUR, ET DANS LE
// MEME FUSEAU QUE L'APP. L'assertion portait « 2026-08 » écrit à la main :
// vraie le jour où elle a été écrite, fausse le 1er septembre à minuit. Sa
// première réparation lisait `new Date().toISOString().slice(0,7)` — de l'UTC,
// alors que l'app calcule sa clé en heure LOCALE (src/lib/dates.js#monthKey :
// getFullYear/getMonth). Entre 00 h et 02 h le 1er d'un mois (CEST = UTC+2),
// les deux ne disent pas le même mois et la sonde rougit sur un fuseau
// horaire, pas sur un défaut de l'application. Même faute que la cécité du
// mois (K-1414), vue par l'autre bout.
const monatSchluessel = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

async function versNachweis(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1500);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    await o.attendre(1500);
    await klickText(page, "Nachweis", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

// 02.09.2026 — CÉCITÉ DU TÉMOIN : le geste posait le nom dans le <select>
// sans jamais vérifier que ce nom y figure. Si le semis P-R01-* a disparu,
// `value = nom` laisse le select sur « — Mitarbeiter wählen — », aucun
// panneau Lohnkosten n'est rendu, et la sonde rougissait sur
// « Lohnkosten-Gesamt = null » — c'est-à-dire sur SA propre cécité, pas sur
// l'application. Le geste rend maintenant ce qu'il a vu.
async function waehleMitarbeiter(page, name) {
  return page.evaluate((name) => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return { pose: false, grund: "section STUNDENZETTEL absente" };
    const sel = s.querySelector(".kf-lt-akt select");
    if (!sel) return { pose: false, grund: "aucun <select> Mitarbeiter dans .kf-lt-akt" };
    const noms = [...sel.querySelectorAll("option")].map((o) => o.value);
    if (!noms.includes(name)) return { pose: false, grund: "témoin absent de la liste", noms: noms.length };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, name);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { pose: sel.value === name, grund: null, noms: noms.length };
  }, name);
}

// 02.09.2026 — LE 2ᵉ <select> N'EST PAS UNE LOI. `sels[1]` supposait l'ordre
// des champs de la barre d'actions ; un champ inséré devant faisait lire le
// mauvais élément en silence. On reconnaît le sélecteur de mois à ce qu'il
// EST : celui dont toutes les options portent une clé `AAAA-MM`
// (NachweisTab.jsx l.272-274 : `value={m}`, libellé traduit par monthLabel —
// donc on lit la VALEUR, jamais le libellé, qui change avec la langue).
// Le geste tient en trois lignes et vit DEUX fois dans ce fichier (lecture et
// pose) : le passer au navigateur comme une chaîne à `eval` serait pire — la
// page peut interdire eval, et l'outil de style le refuse.
// 03.09.2026 — `every` NE PEUT PLUS ÊTRE LA LOI. Depuis la garde de
// monthKey (dates.js l.162, banc zeit-datumsautoritaet ④), un Einsatz à date
// illisible pose une option de valeur VIDE dans cette liste (NachweisTab
// l.241, `s.add(monthKey(e.date))`). Le `every` faisait alors dire « aucun
// <select> de mois » et la sonde rougissait sur la réparation. On exige donc
// au moins UNE vraie clé, et l'on tolère les vides — que l'on MESURE.
const lireEtatMois = (page) => page.evaluate(() => {
  const moisSelect = (s) => [...s.querySelectorAll(".kf-lt-akt select")]
    .find((el) => {
      const v = [...el.querySelectorAll("option")].map((o) => o.value);
      return v.some((x) => /^\d{4}-\d{2}$/.test(x))
        && v.every((x) => x === "" || /^\d{4}-\d{2}$/.test(x));
    });
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const monatSel = moisSelect(s);
  const options = monatSel ? [...monatSel.querySelectorAll("option")].map((o) => o.value) : null;
  const panel = [...s.querySelectorAll(".ln-panel")]
    .find((p) => /^Lohnkosten$/.test(((p.querySelector(".ln-panel-t") || {}).innerText || "").trim()));
  const rows = panel ? [...panel.querySelectorAll("tbody tr")] : [];
  const tr = rows.find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === "Lohnkosten-Gesamt");
  const tds = tr ? tr.querySelectorAll("td") : null;
  const gesamt = tds && tds.length ? tds[tds.length - 1].innerText.trim() : null;
  const lignes = panel ? rows.map((r) => (r.querySelector("td") || {}).innerText || "") : null;
  return { monatCourant: monatSel ? monatSel.value : null, options, panneau: !!panel, gesamt, lignes };
});

// 02.09.2026 — CHOISIR SON MOIS AVANT DE LIRE (K-1414). L'écran ouvre sur le
// mois courant (K-1417 : la barre le porte TOUJOURS, et NachweisTab initialise
// `monat = monthKey(new Date())`), mais la sonde ne compte plus là-dessus :
// elle CONSTATE d'abord (c'est l'assertion K-1417), puis POSE le mois courant.
// Sans ce geste, un atterrissage sur un mois porteur de données faisait rougir
// « Lohnkosten-Gesamt = 0,00 € » pour un mois qui n'est pas celui du bord.
// (03.09.2026 : même tolérance à l'option vide que `lireEtatMois` — voir le
// commentaire au-dessus ; les deux gestes doivent reconnaître LE MÊME select.)
const monatWaehlen = (page, monat) => page.evaluate((monat) => {
  const moisSelect = (s) => [...s.querySelectorAll(".kf-lt-akt select")]
    .find((el) => {
      const v = [...el.querySelectorAll("option")].map((o) => o.value);
      return v.some((x) => /^\d{4}-\d{2}$/.test(x))
        && v.every((x) => x === "" || /^\d{4}-\d{2}$/.test(x));
    });
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return { pose: false, grund: "section STUNDENZETTEL absente" };
  const sel = moisSelect(s);
  if (!sel) return { pose: false, grund: "aucun <select> de mois (options AAAA-MM)" };
  const dispo = [...sel.querySelectorAll("option")].map((o) => o.value);
  if (!dispo.includes(monat)) return { pose: false, grund: "mois absent de la liste", dispo };
  if (sel.value === monat) return { pose: true, deja: true, dispo };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, monat);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { pose: sel.value === monat, deja: false, dispo };
}, monat);

async function versStundenloehne(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Stundenlöhne", { genau: true });
    let ok = false;
    for (let i = 0; i < 8 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /(STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

// 02.09.2026 — DEUX PLANTAGES QUI NE DISAIENT RIEN. (1) `secS.querySelectorAll`
// sur une section introuvable jetait un TypeError que le coureur consigne en
// « exception: … » et qui arrêtait le reste de la sonde. (2) Le repérage de la
// ligne lisait `(r.querySelector("td.b") || {}).innerText.startsWith(ma)` : la
// ligne dépliée des Zusätze (`tr.lm-det`, App.jsx — son 1ᵉʳ td est
// `td.fns colSpan=5`, sans `td.b`) donne `undefined.startsWith` dès qu'un
// Mitarbeiter est déplié avant le témoin. Les deux rendent maintenant un motif
// nommé au lieu de casser.
const lireCelluleTaux = (page, ma, code) => page.evaluate((ma, code) => {
  const secS = [...document.querySelectorAll("section.sec")]
    .find((s) => /(STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!secS) return { idx: -1, grund: "section STUNDENLÖHNE absente" };
  // Quatre colonnes fixes avant les fonctions (Mitarbeiter · Vertrag · StKl. ·
  // Std.) — App.jsx, thead de la table `tbl loehne`.
  const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
  const idx = headCodes.indexOf(code);
  if (idx < 0) return { idx, grund: "code absent de l'en-tête", codes: headCodes.length };
  const tr = [...secS.querySelectorAll("tbody tr")]
    .find((r) => (((r.querySelector("td.b") || {}).innerText) || "").startsWith(ma));
  if (!tr) return { idx, grund: "ligne du témoin introuvable" };
  const tds = tr.querySelectorAll("td");
  const stdIn = tds[3] ? tds[3].querySelector("input") : null;
  const cell = tds[4 + idx] ? tds[4 + idx].querySelector("input") : null;
  if (!cell) return { idx, grund: "cellule de la fonction introuvable", std: stdIn ? stdIn.value : null };
  return { idx, grund: null, std: stdIn ? stdIn.value : null, valeur: cell.value, placeholder: cell.placeholder };
}, ma, code);

export const probe = {
  nom: "lohn-bord-mois-vide-taux-null",
  braucht: "sitzung",
  origine: "R01 · A5 (LES BORDS)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // La ligne ci-dessous est celle que le banc v10.keine-sonde-friert-ein-
    // datum-ein exige mot pour mot (il la lit dans le TEXTE de ce fichier) —
    // elle reste. Mais `toISOString()` est de l'UTC, et l'app clé son mois en
    // heure LOCALE : entre 00 h et 02 h le 1ᵉʳ d'un mois (CEST = UTC+2) les
    // deux ne disent pas le même mois. La sonde tolère donc les DEUX pendant
    // cette fenêtre, et pose ensuite le mois LOCAL — celui que l'écran a
    // réellement mis dans sa liste.
    const monatJetzt = new Date().toISOString().slice(0, 7);
    const monatLokal = monatSchluessel();
    o.mesure("monat_jetzt", { utc: monatJetzt, lokal: monatLokal });

    // ---------- 1. MOIS VIDE ----------
    let pret = await versNachweis(page, o);
    o.ok(pret, "l'onglet Nachweis (Lohn automatisch) se rend");
    if (pret) {
      const choixMa = await waehleMitarbeiter(page, MOIS_VIDE_MA);
      o.mesure("mois_vide_choix_ma", choixMa);
      o.ok(choixMa.pose, `le témoin ${MOIS_VIDE_MA} est choisissable dans le Nachweis (${choixMa.grund || "posé"})`);
      if (choixMa.pose) {
        await o.attendre(1800);
        const atterrissage = await lireEtatMois(page);
        o.mesure("mois_vide_atterrissage", atterrissage);
        // K-1417 : la barre des mois porte TOUJOURS le mois courant, et
        // l'onglet y atterrit. C'est cela que l'on constate — pas une date.
        o.ok(!!atterrissage && (atterrissage.monatCourant === monatJetzt || atterrissage.monatCourant === monatLokal),
          `${MOIS_VIDE_MA} : le Nachweis atterrit sur le mois courant ${monatLokal} (lu: ${atterrissage && atterrissage.monatCourant})`);

        // Puis on POSE le mois, pour que la mesure du bord porte bien sur lui.
        const choixMois = await monatWaehlen(page, monatLokal);
        o.mesure("mois_vide_choix_mois", choixMois);
        o.ok(choixMois.pose, `le mois courant ${monatLokal} est sélectionnable dans le Nachweis (${choixMois.grund || "posé"})`);
        await o.attendre(1500);

        const etat = await lireEtatMois(page);
        o.mesure("mois_vide_etat", etat);
        // 03.09.2026 — UNE OPTION VIDE SE NOMME, ELLE NE SE JUGE PAS. Depuis
        // la garde de monthKey (dates.js l.162), un Einsatz à date illisible
        // entre dans cette liste avec une valeur "" (NachweisTab l.241).
        // MATIN DU 03.09 — Q1 EST TRANCHÉE : ces Einsätze ne sont plus
        // invisibles, ils remontent dans Lohn ▸ Klärung avec la mention
        // « Datum unlesbar » (klaerung.js, `GRUND_DATUM_UNLESBAR`). L'option
        // muette d'ici n'est donc pas un défaut : c'est la trace du MÊME fait,
        // traité sur l'écran d'à côté. On compte, on nomme où il est ramassé,
        // et l'on ne rougit pas.
        const optionsVides = ((etat && etat.options) || []).filter((x) => x === "").length;
        o.mesure("mois_vide_options_sans_cle", {
          nombre: optionsVides,
          statut: optionsVides
            ? "Q1 tranchee (03.09) — un Einsatz a date illisible pose ici une option muette et remonte dans Lohn > Klaerung (« Datum unlesbar ») : mesure, PAS un rouge"
            : "aucune",
        });
        o.ok(!!etat && etat.panneau, "le panneau Lohnkosten se rend sur un mois vide (pas d'écran blanc)");
        o.ok(!!etat && etat.monatCourant === monatLokal,
          `la lecture porte bien sur ${monatLokal} (lu: ${etat && etat.monatCourant})`);
        // 03.09.2026 — CE 0,00 € RESTE UNE LOI, ET Q11 NE LA DÉPLACE PAS : le
        // Stundenzettel ne connaît aucune retenue (nachweis.js n'a pas une
        // seule occurrence de `abzug`). La règle tranchée par le propriétaire ce matin
        // (Q11 : un mois sans heures MAIS avec une coupe ouvre sa ligne à
        // Brutto 0,00 € / Auszahlung négative) vit dans `mitAbzuegen`
        // (logic.js) — donc au Lohn-Monat, au CSV et au DATEV, pas dans ce
        // panneau-ci.
        o.ok(!!etat && etat.gesamt === "0,00 €",
          `${MOIS_VIDE_MA}, mois vide : Lohnkosten-Gesamt = 0,00 € — lu ${JSON.stringify(etat && etat.gesamt)}`
          + " (le Stundenzettel ignore les retenues : Q11 ouvre sa ligne au Lohn-Monat, pas sur cet écran)");
        o.ok(!!etat && !(etat.lignes || []).some((l) => /NaN|undefined/.test(l)),
          "aucune ligne du panneau Lohnkosten ne porte NaN ni undefined");
        await page.screenshot({ path: "v10-r01-a5-mois-vide.jpeg", type: "jpeg", quality: 70 });
      }
    }

    // ---------- 2. TAUX EXPLICITE = 0 ----------
    pret = await versStundenloehne(page, o);
    o.ok(pret, "la section STUNDENLÖHNE (BRUTTO €/H) — JE MITARBEITER & FUNKTION est rendue");
    if (!pret) return;

    const avant = await lireCelluleTaux(page, TAUX_ZERO_MA, TAUX_ZERO_CODE);
    o.mesure("taux_zero_avant", avant);
    o.ok(avant.idx >= 0 && !avant.grund,
      `le code ${TAUX_ZERO_CODE} et la ligne ${TAUX_ZERO_MA} sont lisibles (${avant.grund || "lus"})`);
    if (avant.idx < 0 || avant.grund) return;

    const dejaPose = avant.valeur === "0";
    o.mesure("taux_zero_deja_pose", dejaPose);
    if (!dejaPose) {
      o.ok(avant.valeur === "", `${TAUX_ZERO_MA}, code ${TAUX_ZERO_CODE} : aucun taux explicite saisi avant ce tick (lu: "${avant.valeur}")`);
      // 02.09.2026 — ASSERTION FAUSSE, CORRIGÉE. Elle exigeait
      // `placeholder === std`. Deux raisons de ne jamais l'être : (a) le
      // placeholder d'un champ vide vaut `eurKurz(rateFor(...))` = GRUNDLOHN
      // + FUNKTIONS-ZUSATZ, pas le Grundlohn seul (App.jsx, n°133) ; (b)
      // `eurKurz` rend une écriture allemande à VIRGULE (« 18,5 ») là où
      // l'input `type=number` du Grundlohn rend « 18.5 ». La sonde rougissait
      // donc sur sa propre arithmétique. On mesure la RÈGLE de l'écran : sans
      // Grundlohn le placeholder est le point « · », sinon un montant hérité.
      const grundlohn = Number(avant.std || 0);
      o.ok(grundlohn > 0 ? /^-?\d+(,\d+)?$/.test(avant.placeholder || "") : avant.placeholder === "·",
        `avant semis, le placeholder dit ce qu'un champ vide hériterait (Grundlohn=${avant.std}, placeholder="${avant.placeholder}")`);

      const pose = await page.evaluate((ma, code) => {
        const secS = [...document.querySelectorAll("section.sec")]
          .find((s) => /(STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
        if (!secS) return { ok: false, grund: "section STUNDENLÖHNE absente" };
        const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
        const idx = headCodes.indexOf(code);
        if (idx < 0) return { ok: false, grund: "code absent de l'en-tête" };
        const tr = [...secS.querySelectorAll("tbody tr")]
          .find((r) => (((r.querySelector("td.b") || {}).innerText) || "").startsWith(ma));
        const cell = tr && tr.querySelectorAll("td")[4 + idx]
          ? tr.querySelectorAll("td")[4 + idx].querySelector("input") : null;
        if (!cell) return { ok: false, grund: "cellule introuvable" };
        const setI = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setI.call(cell, "0");
        cell.dispatchEvent(new Event("input", { bubbles: true }));
        cell.dispatchEvent(new Event("change", { bubbles: true }));
        cell.dispatchEvent(new Event("blur", { bubbles: true }));
        return { ok: true, grund: null, valeurEcrite: cell.value };
      }, TAUX_ZERO_MA, TAUX_ZERO_CODE);
      o.mesure("pose_taux_zero", pose);
      o.ok(pose.ok && pose.valeurEcrite === "0", `« 0 » s'écrit dans la cellule (${pose.grund || `lu: "${pose.valeurEcrite}"`})`);
      await o.attendre(2500);
    }

    const apres = await lireCelluleTaux(page, TAUX_ZERO_MA, TAUX_ZERO_CODE);
    o.mesure("taux_zero_apres", apres);
    o.ok(apres.valeur === "0",
      `LE BORD : « 0 » reste « 0 » à l'écran après écriture/rechargement du calcul — PAS un retour au placeholder hérité (lu valeur="${apres.valeur}", placeholder="${apres.placeholder}")`);
    // 02.09.2026 — L'ASSERTION D'À CÔTÉ NE MESURAIT RIEN : elle disait
    // `placeholder !== valeur || placeholder === std`, vraie quoi qu'il
    // arrive. La règle de l'écran est nette (App.jsx) : dès que le champ
    // porte une valeur, `gesetzt` est vrai, `erbt` vaut null, et le
    // placeholder retombe sur le point « · ». C'est CELA qui prouve que
    // « 0 » est traité comme une valeur et non comme un vide.
    o.ok(apres.placeholder === "·",
      `un champ qui porte « 0 » n'hérite plus : le placeholder est le point « · » (lu "${apres.placeholder}")`);

    await page.screenshot({ path: "v10-r01-a5-taux-zero.jpeg", type: "jpeg", quality: 70 });
  },
};
