// ============================================================
//  SCHIRM · R01 · A10 (ORPHELINS ET CASCADES) — REVIERE.md, verbatim :
//  « … supprimer une règle de Zuschlag : les mois FIGÉS ne bougent pas
//  (identité du n°292), la réserve d'écran héritée se joue sur une
//  règle P-*. »
//
//  LA RÉSERVE, ÉCRITE AU REGISTRE (RETEST-QUEUE P1, défaut n°292,
//  CLOSED) : « Le retrait/ajout d'une règle est prouvé au BANC (UNIT :
//  désactivation, suppression, réordonnancement, règle neuve) parce
//  qu'il n'est pas jouable à l'écran sans détruire une règle de paie
//  RÉELLE — la porte de suppression demande confirmation et efface la
//  règle : RESERVE(r) posée pour la suppression À L'ÉCRAN, à jouer sur
//  une règle P-* créée pour ça. »
//
//  CE QUE CETTE SONDE FAIT, ET POURQUOI C'EST SÛR : elle crée, à
//  l'écran, UNE règle de Zuschlag neuve (bouton « + Zuschlag-Regel »,
//  src/legacy/App.jsx `add`, l.7046 — relu le 03.09.2026, l'ancien
//  en-tête disait encore l.6723) — posée INACTIVE par construction
//  (`aktiv:false`) et JAMAIS activée par cette sonde : elle ne peut
//  donc calculer aucun euro pour aucun Mitarbeiter, réel ou P-*,
//  pendant tout le temps où elle existe. Renommée en `P-R01-A10-*`
//  pour se désigner sans équivoque au registre et à l'écran. Puis
//  supprimée par le VRAI bouton × et la VRAIE boîte de confirmation
//  (`src/components/Bestaetigen.jsx`, titre « Zuschlag-Regel löschen? »
//  posé par `del` en App.jsx l.7048, bouton « OK, löschen » de classe
//  `btn-prim`).
//
//  CE QUI EST MESURÉ, AVANT / APRÈS AJOUT / APRÈS SUPPRESSION : le
//  numéro de Lohnart (`lohnartFuerRegel`) de CHAQUE règle RÉELLE
//  existante. L'identité du n°292 (Wortlaut 159 ④ : « une fois posé,
//  le numéro ne bouge plus jamais ») dit qu'ajouter puis retirer une
//  règle ne doit déplacer AUCUN survivant — cette sonde le lit, elle
//  ne le suppose pas.
//
//  CE QUE CETTE SONDE NE PROUVE PAS, ET POURQUOI (honnêteté du
//  constat) : « les mois FIGÉS ne bougent pas » exige un mois RÉELLEMENT
//  clôturé — TEST 53 (28.08) a déjà établi qu'aucun mois observable en
//  production n'est clos aujourd'hui (état d'exploitation). Cette
//  sonde ne le simule pas : la clôture est un droit financier (R5),
//  hors mandat d'un tick de mesure. La clause reste donc ouverte pour
//  la même raison, notée une fois, pas répétée par TEST 53 puis ici.
// ============================================================
//  03.09.2026 — POURQUOI CETTE SONDE NE CHOISIT PAS SON MOIS, ET
//  POURQUOI CE N'EST PAS LA CÉCITÉ DE K-1414.
//
//  La règle de K-1414 (`lohn-monat-suchen.mjs`) vise les sondes qui
//  lisent `tr.lm-row` : ces lignes-là appartiennent à UN mois, et une
//  sonde qui ne choisit pas le sien lit le témoin d'un autre. Ici, non :
//  les ZUSCHLAG-REGELN sont des STAMMDATEN (`sd.zuschlaege.regeln`,
//  App.jsx l.7062), pas des lignes de mois. L'application le dit
//  elle-même à l'écran — dans la barre d'outils du Lohn-Monat, le
//  sélecteur de mois est rendu sous la condition `seg!=="regeln"`
//  (App.jsx l.7505) : sur l'onglet « Zuschläge & Feiertage », il n'y a
//  PAS de barre des mois à reculer. Aucune date en dur ici, donc, et
//  aucun appel à `monatMitZeileSuchen` : en ajouter un serait une
//  cécité inverse — un geste sur un sélecteur absent.
// ============================================================
//  03.09.2026 — LE SOL SE REND DANS UN `finally`, ET LE GESTE NE PART
//  PAS À L'AVEUGLE. Trois défauts d'INSTRUMENT relevés à la relecture,
//  tous les trois portant sur des données de paie RÉELLES :
//
//  ① LE SOL N'ÉTAIT PAS RENDU EN CAS D'ÉCHEC. Entre l'ajout de la règle
//     témoin et sa suppression, cette sonde tenait une écriture VIVANTE
//     en production. La moindre exception au milieu (une lecture qui
//     rend `null`, un `screenshot` qui échoue, le plafond de navigation
//     de K-0395) laissait `P-R01-A10-ZUSCHLAG-TEST` DANS les règles de
//     paie du client — et rendait rouge, à chaque tour suivant,
//     l'assertion « aucune trace résiduelle ». La doctrine du sol rendu
//     est écrite depuis le n°431 / K-0475 (`semis-soll.mjs`) : on rend
//     le sol SANS CONDITION, et un résidu TROUVÉ se répare et se mesure
//     au lieu de rougir. Elle s'applique ici mot pour mot.
//
//  ② UN CLIC « + » MANQUÉ FAISAIT RENOMMER UNE VRAIE RÈGLE. `idxNeuf`
//     valait `longueur - 1` sans vérifier que la longueur avait bougé :
//     si le bouton n'avait pas pris, la sonde écrivait son nom de témoin
//     dans la DERNIÈRE RÈGLE RÉELLE, puis la supprimait. Le geste ne
//     part plus sans que les trois signes du neuf soient lus : une
//     règle de plus, le nom d'usine « Neuer Zuschlag », et `aktiv:false`.
//
//  ③ LA BOÎTE POUVAIT NOMMER UNE AUTRE RÈGLE ET ON CONFIRMAIT QUAND
//     MÊME. L'assertion sur `modal.text` virait au rouge, et le clic sur
//     « OK, löschen » suivait tout de même. Une mesure qui constate
//     qu'elle vise la mauvaise règle ne tire pas : la confirmation est
//     désormais CONDITIONNÉE au nom lu dans la boîte.
//
//  Rien de tout cela ne change ce qui est MESURÉ (l'identité du n°292) :
//  ce sont des gardes d'instrument, pas des assertions neuves sur l'app.
// ============================================================
import { klickText, menueBereit } from "../../gemeinsam.mjs";

const NOM_TEST = "P-R01-A10-ZUSCHLAG-TEST";
//  Le nom d'usine posé par `add` (App.jsx l.7046). Il est le seul signe qui
//  distingue « la règle que je viens de créer » de « la dernière règle réelle ».
const NOM_USINE = "Neuer Zuschlag";
//  Bornes : aucune boucle de cette sonde ne tourne sans plafond.
const TOURS_ECRAN = 10;
const TOURS_NETTOYAGE = 3;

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
  for (let i = 0; i < TOURS_ECRAN && !sur; i++) {
    await o.attendre(600);
    sur = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => /LOHN-GRUNDLAGE/.test((s.querySelector(".sec-t") || {}).innerText || "")));
  }
  return sur;
}

async function versZuschlagRegeln(page, o) {
  await klickText(page, "Zuschläge & Feiertage", { genau: true });
  let sur = false;
  for (let i = 0; i < TOURS_ECRAN && !sur; i++) {
    await o.attendre(500);
    sur = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || "")));
  }
  return sur;
}

//  03.09.2026 — UNE LECTURE NE JETTE PLUS DEPUIS LE NAVIGATEUR. L'ancienne
//  version faisait `tds[0].querySelector(...).checked` : une cellule sans
//  case (une ligne d'en-tête, un rendu à moitié posé) levait une TypeError
//  DANS la page, remontée au runner comme « exception: … » sans dire quelle
//  règle ni quelle colonne. Chaque cellule se lit désormais avec son défaut,
//  et l'absence de section se DIT (`null`) au lieu de se propager.
const liesRegeln = (page) => page.evaluate(() => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return null;
  return [...sec.querySelectorAll("table.tbl tbody tr")].map((tr) => {
    const tds = [...tr.querySelectorAll("td")];
    const champ = (i, sel) => {
      const el = tds[i] && tds[i].querySelector(sel);
      return el || null;
    };
    const boite = champ(0, "input[type=checkbox]");
    const nom = champ(1, "input");
    const la = champ(7, "input");
    return {
      aktiv: boite ? boite.checked : null,
      name: nom ? nom.value : null,
      lohnart: la ? la.value : null,
    };
  });
});

const setzeInput = (page, selecteurLigne, valeur) => page.evaluate((selecteurLigne, valeur) => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return false;
  const tr = [...sec.querySelectorAll("table.tbl tbody tr")].at(selecteurLigne);
  const input = tr && tr.querySelectorAll("td")[1] && tr.querySelectorAll("td")[1].querySelector("input");
  if (!input) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(input, valeur);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}, selecteurLigne, valeur);

//  03.09.2026 — LA SUPPRESSION VISE UN NOM, JAMAIS UN RANG MÉMORISÉ. Un rang
//  lu il y a trois gestes peut désigner une AUTRE règle si la table a bougé
//  entre-temps (cinq Reviere tournent contre la même production,
//  lohn-transversal-konkurrenz.schirm.mjs:137). Le nom, lui, ne se déplace pas.
const rangDuNom = (regeln, nom) => (regeln || []).findIndex((r) => r && r.name === nom);

//  Clique le × de la ligne de rang `idx`. Rend le nom que la ligne portait,
//  pour que l'appelant vérifie qu'il a bien visé — au lieu de le supposer.
const clicSupprimer = (page, idx) => page.evaluate((idx) => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return { clique: false, nom: null };
  const tr = [...sec.querySelectorAll("table.tbl tbody tr")].at(idx);
  if (!tr) return { clique: false, nom: null };
  const cellule = tr.querySelectorAll("td")[1];
  const nom = cellule && cellule.querySelector("input") ? cellule.querySelector("input").value : null;
  const btn = tr.querySelector("button.edp-del");
  if (!btn) return { clique: false, nom };
  btn.click();
  return { clique: true, nom };
}, idx);

const liesModal = (page) => page.evaluate(() => {
  const m = document.querySelector(".modal-bg .modal");
  if (!m) return null;
  return {
    titel: (m.querySelector(".modal-h b") || {}).innerText || "",
    text: (m.querySelector(".modal-h + div p") || {}).innerText || "",
  };
});

const clicModal = (page, quoi) => page.evaluate((quoi) => {
  const sel = quoi === "ok" ? ".modal-bg .modal .m-actions button.btn-prim" : ".modal-bg .modal .modal-h button.m-x";
  const btn = document.querySelector(sel);
  if (!btn || btn.disabled) return false;
  btn.click();
  return true;
}, quoi);

// ============================================================
//  RENDRE LE SOL — n°431 / K-0475, appliqué à la règle témoin.
//
//  Idempotent PAR CONSTRUCTION : si le témoin n'est plus là, la fonction ne
//  touche à rien et le dit. Elle ne supprime QUE ce qui porte EXACTEMENT
//  `P-R01-A10-ZUSCHLAG-TEST` — un nom que seule cette sonde écrit. Elle ferme
//  d'abord une boîte restée ouverte : une modale posée par l'échec précédent
//  masque le × de toutes les lignes.
//  Ce même geste sert AUX DEUX BOUTS (résidu d'entrée, sol de sortie) : le
//  dupliquer aurait fait deux vérités pour un seul acte.
// ============================================================
async function temoinEntfernen(page, o, praefix) {
  const journal = { tours: 0, fermetures: 0, gestes: [], reste: null };
  for (let tour = 0; tour < TOURS_NETTOYAGE; tour++) {
    if (await liesModal(page)) {
      await clicModal(page, "abbrechen");
      journal.fermetures++;
      await o.attendre(400);
    }
    const regeln = await liesRegeln(page);
    if (regeln === null) { journal.gestes.push("section ZUSCHLAG-REGELN absente : rien à rendre ici"); break; }
    const idx = rangDuNom(regeln, NOM_TEST);
    if (idx < 0) { journal.reste = 0; break; }
    journal.tours++;

    const clic = await clicSupprimer(page, idx);
    if (!clic.clique) { journal.gestes.push(`rang ${idx} : aucun bouton × trouvé`); break; }
    if (clic.nom !== NOM_TEST) { journal.gestes.push(`rang ${idx} : la ligne porte ${JSON.stringify(clic.nom)} — geste abandonné`); break; }
    await o.attendre(600);

    const modal = await liesModal(page);
    //  On ne confirme QUE si la boîte nomme le témoin. Sinon on l'annule :
    //  une suppression qui ne sait pas ce qu'elle efface ne s'exécute pas.
    if (!modal) { journal.gestes.push("aucune boîte de confirmation après le ×"); break; }
    if (modal.text !== NOM_TEST) {
      await clicModal(page, "abbrechen");
      journal.gestes.push(`la boîte nomme ${JSON.stringify(modal.text)}, pas le témoin — annulée`);
      break;
    }
    if (!(await clicModal(page, "ok"))) { journal.gestes.push("le bouton « OK, löschen » n'a pas pris"); break; }
    await o.attendre(800);
  }
  const fin = await liesRegeln(page);
  journal.reste = fin === null ? null : fin.filter((r) => r && r.name === NOM_TEST).length;
  o.mesure(praefix, journal);
  return journal;
}

export const probe = {
  nom: "lohn-a10-zuschlagregel-loeschen",
  braucht: "sitzung",
  origine: "R01 · A10 (Orphelins et cascades — la réserve d'écran du n°292, une règle P-* créée pour ça)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    await menueBereit(page, 45);
    await klickText(page, "Lohn");
    await o.attendre(1200);
    let sur = await versLegacyLohnMonat(page, o);
    if (!sur) { await klickText(page, "Lohn"); await o.attendre(1200); sur = await versLegacyLohnMonat(page, o); }
    o.ok(sur, "l'écran LOHN-GRUNDLAGE (legacy) se rend");
    if (!sur) return;

    const surRegeln = await versZuschlagRegeln(page, o);
    o.ok(surRegeln, "l'onglet « Zuschläge & Feiertage » (ZUSCHLAG-REGELN) se rend");
    if (!surRegeln) return;

    // ---------- ÉTAT AVANT : un résidu se RÉPARE, il ne rougit pas ----------
    //  03.09.2026 (doctrine `basisHerstellen`, n°431) : une trace laissée par
    //  un run précédent qui a échoué n'est PAS un défaut de l'application, et
    //  la rendre rouge ferait porter à ce tour-ci la faute du tour d'avant.
    //  Elle est donc MESURÉE, puis effacée. Seul un résidu qui RÉSISTE au
    //  nettoyage est un vrai fait : la base n'est pas établie, et rien de ce
    //  qui suivrait ne se mesurerait sur du solide.
    const brut = await liesRegeln(page);
    if (brut === null) {
      o.ok(false, "la table des ZUSCHLAG-REGELN se lit (section trouvée, corps rendu)");
      return;
    }
    if (brut.some((r) => r.name === NOM_TEST)) {
      o.mesure("residu_dun_run_precedent", brut.filter((r) => r.name === NOM_TEST));
      const menage = await temoinEntfernen(page, o, "residu_nettoyage");
      o.ok(menage.reste === 0,
        `le résidu d'un run précédent est EFFACÉ avant la mesure — pas adopté comme sol (reste: ${menage.reste})`);
      if (menage.reste !== 0) return;
    }

    const avant = await liesRegeln(page);
    if (avant === null) { o.ok(false, "la table des ZUSCHLAG-REGELN se relit après le ménage d'entrée"); return; }
    o.mesure("regeln_avant", avant);
    o.ok(!avant.some((r) => r.name === NOM_TEST),
      `AUCUNE trace du témoin au moment du geste (lu: ${JSON.stringify(avant.map((r) => r.name))})`);

    // ---------- GESTE 1 : + Zuschlag-Regel (posée INACTIVE par construction) ----------
    await klickText(page, "+ Zuschlag-Regel", { genau: true });
    await o.attendre(600);
    const apresAjoutBrut = await liesRegeln(page);
    if (apresAjoutBrut === null) { o.ok(false, "la table se relit après le clic « + Zuschlag-Regel »"); return; }
    const idxNeuf = apresAjoutBrut.length - 1;
    const neuf = apresAjoutBrut[idxNeuf] || {};

    const compteMonte = apresAjoutBrut.length === avant.length + 1;
    o.ok(compteMonte,
      `UNE règle de plus après le clic (lu: ${apresAjoutBrut.length}, attendu: ${avant.length + 1})`);
    o.ok(neuf.aktiv === false,
      `LA RÈGLE NEUVE EST INACTIVE PAR DÉFAUT — jamais calculée pour personne tant qu'elle vit (lu aktiv: ${neuf.aktiv})`);

    //  ② du 03.09 : les TROIS signes du neuf, avant d'écrire quoi que ce soit.
    //  Sans eux, un « + » qui n'a pas pris faisait renommer puis supprimer la
    //  DERNIÈRE RÈGLE DE PAIE RÉELLE. Un doute ici arrête la sonde net.
    const cestBienLaNeuve = compteMonte && neuf.name === NOM_USINE && neuf.aktiv === false;
    o.ok(cestBienLaNeuve,
      `LA LIGNE VISÉE EST BIEN LA RÈGLE NEUVE, pas une règle de paie réelle `
      + `(rang: ${idxNeuf}, nom d'usine attendu: ${JSON.stringify(NOM_USINE)}, lu: ${JSON.stringify(neuf.name)}, aktiv: ${neuf.aktiv})`);
    if (!cestBienLaNeuve) return;

    // ============================================================
    //  À PARTIR D'ICI UNE ÉCRITURE EST VIVANTE EN PRODUCTION.
    //  Tout ce qui suit est sous `finally` : quoi qu'il arrive — exception,
    //  plafond de navigation, écran qui ne se rend pas — le témoin est retiré
    //  et le sol est rendu. C'est le ① du 03.09 (n°431 / K-0475).
    // ============================================================
    try {
      const nomPose = await setzeInput(page, idxNeuf, NOM_TEST);
      o.ok(nomPose, "le nom du témoin s'écrit dans la ligne neuve (champ Name trouvé)");
      await o.attendre(400);

      // ---------- MESURE 1 : ajouter ne déplace AUCUN survivant ----------
      const apresAjout = await liesRegeln(page);
      if (apresAjout === null) { o.ok(false, "la table se relit après la pose du nom du témoin"); return; }
      o.mesure("regeln_apres_ajout", apresAjout);
      const survivantsIdentiquesApresAjout = avant.every((r, i) =>
        apresAjout[i] && apresAjout[i].name === r.name && apresAjout[i].lohnart === r.lohnart);
      o.ok(survivantsIdentiquesApresAjout,
        `IDENTITÉ (n°292) TIENT APRÈS AJOUT — chaque règle existante garde EXACTEMENT son numéro de Lohnart `
        + `(avant: ${JSON.stringify(avant.map((r) => [r.name, r.lohnart]))}, `
        + `après: ${JSON.stringify(apresAjout.slice(0, avant.length).map((r) => [r.name, r.lohnart]))})`);
      o.ok(apresAjout[idxNeuf] && apresAjout[idxNeuf].name === NOM_TEST,
        `LA RÈGLE NEUVE PORTE SON NOM DE TÉMOIN (lu: ${apresAjout[idxNeuf] && apresAjout[idxNeuf].name})`);

      await page.screenshot({ path: "v10-r01-a10-zuschlagregel-avant-suppression.jpeg", type: "jpeg", quality: 70 });

      // ---------- GESTE 2 : × puis la VRAIE boîte de confirmation ----------
      //  Le rang se RELIT au nom : entre la pose et le clic, une sonde voisine
      //  a pu ajouter ou retirer une règle au-dessus de la nôtre.
      const rangTemoin = rangDuNom(apresAjout, NOM_TEST);
      o.ok(rangTemoin >= 0, `la ligne du témoin se retrouve PAR SON NOM avant le × (rang: ${rangTemoin})`);
      if (rangTemoin < 0) return;

      const clic = await clicSupprimer(page, rangTemoin);
      o.ok(clic.clique && clic.nom === NOM_TEST,
        `le bouton × de la règle témoin est cliqué, et la ligne visée portait bien son nom (lu: ${JSON.stringify(clic.nom)})`);
      if (!clic.clique) return;
      await o.attendre(600);

      const modal = await liesModal(page);
      o.mesure("modal_confirmation", modal);
      o.ok(!!modal && /Zuschlag-Regel löschen/.test(modal.titel),
        `LA BOÎTE DE CONFIRMATION RÉELLE S'AFFICHE, TITRE EXACT (lu: ${JSON.stringify(modal && modal.titel)})`);
      const boiteNommeLeTemoin = !!modal && modal.text === NOM_TEST;
      o.ok(boiteNommeLeTemoin,
        `LA BOÎTE NOMME LA RÈGLE CONCERNÉE, PAS UNE AUTRE (lu: ${JSON.stringify(modal && modal.text)}, attendu: ${NOM_TEST})`);
      //  ③ du 03.09 : on ne confirme pas une suppression dont on vient de lire
      //  qu'elle vise autre chose. Le `finally` reprendra le ménage proprement.
      if (!boiteNommeLeTemoin) return;

      const clicOk = await clicModal(page, "ok");
      o.ok(clicOk, "le bouton « OK, löschen » de la boîte est cliqué");
      if (!clicOk) return;
      await o.attendre(800);

      // ---------- MESURE 2 : supprimer ne déplace AUCUN survivant (le cœur de la RESERVE) ----------
      const apresSuppr = await liesRegeln(page);
      if (apresSuppr === null) { o.ok(false, "la table se relit après la suppression"); return; }
      o.mesure("regeln_apres_suppression", apresSuppr);
      o.ok(apresSuppr.length === avant.length,
        `LE COMPTE DE RÈGLES REVIENT EXACTEMENT À AVANT (lu: ${apresSuppr.length}, attendu: ${avant.length})`);
      o.ok(!apresSuppr.some((r) => r.name === NOM_TEST),
        "LA RÈGLE TÉMOIN A DISPARU DE L'ÉCRAN");
      const survivantsIdentiquesApresSuppr = avant.every((r, i) =>
        apresSuppr[i] && apresSuppr[i].name === r.name && apresSuppr[i].lohnart === r.lohnart);
      o.ok(survivantsIdentiquesApresSuppr,
        `LA RÉSERVE DU N°292 EST TENUE À L'ÉCRAN — supprimer une règle ne déplace AUCUN numéro de Lohnart survivant `
        + `(avant: ${JSON.stringify(avant.map((r) => [r.name, r.lohnart]))}, `
        + `après suppression: ${JSON.stringify(apresSuppr.map((r) => [r.name, r.lohnart]))})`);

      await page.screenshot({ path: "v10-r01-a10-zuschlagregel-apres-suppression.jpeg", type: "jpeg", quality: 70 });
    } finally {
      //  SANS CONDITION, comme `solZurueckgeben` : le chemin nominal a déjà
      //  retiré le témoin et ce passage ne fait alors rien (reste = 0). Le
      //  chemin qui a échoué, lui, ne laisse pas une règle de paie derrière
      //  lui. Le verdict porte le décompte lu, pas une intention.
      //  Ce `catch` n'AVALE rien : il empêche seulement le ménage de MASQUER
      //  l'exception qui l'a déclenché (une erreur levée dans un `finally`
      //  remplace celle du `try`, et le runner n'aurait plus rapporté que
      //  « la page est fermée » au lieu du vrai défaut). Il la NOMME au
      //  verdict, puis laisse l'originale remonter au runner.
      try {
        const solRendu = await temoinEntfernen(page, o, "sol_rendu");
        o.ok(solRendu.reste === 0,
          `SOL RENDU — aucune règle « ${NOM_TEST} » ne survit à cette sonde en production `
          + `(reste: ${solRendu.reste}, tours de ménage: ${solRendu.tours}`
          + `${solRendu.gestes.length ? `, incidents: ${JSON.stringify(solRendu.gestes)}` : ""})`);
      } catch (e) {
        o.ok(false,
          `SOL NON RENDU — le ménage du témoin « ${NOM_TEST} » a lui-même échoué : ${String(e).slice(0, 200)}. `
          + "La règle peut SURVIVRE en production : à vérifier à l'écran (onglet « Zuschläge & Feiertage »).");
      }
    }
  },
};
