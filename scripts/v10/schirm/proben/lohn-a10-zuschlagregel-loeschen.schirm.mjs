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
//  src/legacy/App.jsx#add, l.6723) — posée INACTIVE par construction
//  (`aktiv:false`) et JAMAIS activée par cette sonde : elle ne peut
//  donc calculer aucun euro pour aucun Mitarbeiter, réel ou P-*,
//  pendant tout le temps où elle existe. Renommée en `P-R01-A10-*`
//  pour se désigner sans équivoque au registre et à l'écran. Puis
//  supprimée par le VRAI bouton × et la VRAIE boîte de confirmation
//  (`Bestaetigen.jsx`, titre « Zuschlag-Regel löschen? »).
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
import { klickText, menueBereit } from "../../gemeinsam.mjs";

const NOM_TEST = "P-R01-A10-ZUSCHLAG-TEST";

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
  for (let i = 0; i < 10 && !sur; i++) {
    await o.attendre(600);
    sur = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => /LOHN-GRUNDLAGE/.test((s.querySelector(".sec-t") || {}).innerText || "")));
  }
  return sur;
}

async function versZuschlagRegeln(page, o) {
  await klickText(page, "Zuschläge & Feiertage", { genau: true });
  let sur = false;
  for (let i = 0; i < 10 && !sur; i++) {
    await o.attendre(500);
    sur = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || "")));
  }
  return sur;
}

const liesRegeln = (page) => page.evaluate(() => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return null;
  return [...sec.querySelectorAll("table.tbl tbody tr")].map((tr) => {
    const tds = [...tr.querySelectorAll("td")];
    return {
      aktiv: tds[0].querySelector("input[type=checkbox]").checked,
      name: tds[1].querySelector("input").value,
      lohnart: tds[7].querySelector("input").value,
    };
  });
});

const setzeInput = (page, selecteurLigne, valeur) => page.evaluate((selecteurLigne, valeur) => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  const tr = [...sec.querySelectorAll("table.tbl tbody tr")].at(selecteurLigne);
  const input = tr.querySelectorAll("td")[1].querySelector("input");
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(input, valeur);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}, selecteurLigne, valeur);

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

    // ---------- ÉTAT AVANT : aucune trace du témoin, numéros de référence ----------
    const avant = await liesRegeln(page);
    o.mesure("regeln_avant", avant);
    o.ok(!avant.some((r) => r.name === NOM_TEST),
      `AUCUNE trace résiduelle d'un run précédent avant le geste (lu: ${JSON.stringify(avant.map((r) => r.name))})`);

    // ---------- GESTE 1 : + Zuschlag-Regel (posée INACTIVE par construction) ----------
    await klickText(page, "+ Zuschlag-Regel", { genau: true });
    await o.attendre(600);
    const apresAjoutBrut = await liesRegeln(page);
    const idxNeuf = apresAjoutBrut.length - 1;
    o.ok(apresAjoutBrut.length === avant.length + 1,
      `UNE règle de plus après le clic (lu: ${apresAjoutBrut.length}, attendu: ${avant.length + 1})`);
    o.ok(apresAjoutBrut[idxNeuf] && apresAjoutBrut[idxNeuf].aktiv === false,
      `LA RÈGLE NEUVE EST INACTIVE PAR DÉFAUT — jamais calculée pour personne tant qu'elle vit (lu aktiv: ${apresAjoutBrut[idxNeuf] && apresAjoutBrut[idxNeuf].aktiv})`);

    await setzeInput(page, idxNeuf, NOM_TEST);
    await o.attendre(400);

    // ---------- MESURE 1 : ajouter ne déplace AUCUN survivant ----------
    const apresAjout = await liesRegeln(page);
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
    const clicSuppr = await page.evaluate((idx) => {
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => /ZUSCHLAG-REGELN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
      const tr = [...sec.querySelectorAll("table.tbl tbody tr")].at(idx);
      const btn = tr.querySelector("button.edp-del");
      if (!btn) return false;
      btn.click();
      return true;
    }, idxNeuf);
    o.ok(clicSuppr, "le bouton × de la règle témoin est cliqué");
    await o.attendre(600);

    const modal = await page.evaluate(() => {
      const m = document.querySelector(".modal-bg .modal");
      if (!m) return null;
      return {
        titel: (m.querySelector(".modal-h b") || {}).innerText || "",
        text: (m.querySelector(".modal-h + div p") || {}).innerText || "",
      };
    });
    o.mesure("modal_confirmation", modal);
    o.ok(!!modal && /Zuschlag-Regel löschen/.test(modal.titel),
      `LA BOÎTE DE CONFIRMATION RÉELLE S'AFFICHE, TITRE EXACT (lu: ${JSON.stringify(modal && modal.titel)})`);
    o.ok(!!modal && modal.text === NOM_TEST,
      `LA BOÎTE NOMME LA RÈGLE CONCERNÉE, PAS UNE AUTRE (lu: ${JSON.stringify(modal && modal.text)}, attendu: ${NOM_TEST})`);

    const clicOk = await page.evaluate(() => {
      const btn = document.querySelector(".modal-bg .modal .m-actions button.btn-prim");
      if (!btn) return false;
      btn.click();
      return true;
    });
    o.ok(clicOk, "le bouton « OK, löschen » de la boîte est cliqué");
    await o.attendre(800);

    // ---------- MESURE 2 : supprimer ne déplace AUCUN survivant (le cœur de la RESERVE) ----------
    const apresSuppr = await liesRegeln(page);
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
  },
};
