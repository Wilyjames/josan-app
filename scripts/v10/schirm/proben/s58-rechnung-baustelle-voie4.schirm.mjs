// ============================================================
//  05.09.2026 — S58 · « Eine Rechnung, eine Baustelle » (voie4, REMESURE).
//  La voie2 (nuit du 04→05.09) n'a fait qu'une RECONNAISSANCE (aucune
//  facture P-* semee). Cette sonde SEME deux vrais Kasten (06.09 : sur
//  SON sol suffixe P-KETTE-S58KOR-BAHNHOF / -BRUECKE — voir le bloc du
//  correcteur plus bas ; meme geste « + Baustelle » que S56),
//  pose la MEME Rechnungs-Nr. sur les deux (champ `.k2-rechnr` du Kasten,
//  App.jsx renderKasten — c'est le champ que `doppeltMitFuer` compare),
//  puis LIT a l'ecran STATISTIK > Rentabilitat je Baustelle si la maison
//  REFUSE (attendu par le scenario) ou AVERTIT en partageant pro-rata
//  (lu dans App.jsx l.9878 : « Betrag wird pro-rata geteilt » — pas un
//  refus). Le reste du tableau d'impact (Kostenmodell, Kosten-Zuordnung,
//  Projekte, LN, Zahlen-Cockpit, Unterkunft/Leerstand) est mesure par
//  navigation reelle ; les cinq postes de cout narratifs (9812,40 EUR de
//  Lohn etc.) exigent la chaine complete Kasten+Durchfuehrung+Lohn+
//  Kraftstoff+Unterkunft-Vertrag que les scenarios S41-S57 sont censes
//  avoir semee ailleurs — hors de portee de ce passage sur 3 scenarios,
//  consigne « non lue » plutot que fabrique.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

// ============================================================
//  06.09.2026, correcteur — LE SECOND DEFAUT D'INSTRUMENT, celui que la
//  CONFIRMATION KONF2 (voie4, 5 passages) a fait rougir : « Kasten
//  « P-KETTE-S58-BAHNHOF » non rouvert (carte .wm-card absente) ».
//
//  LA PREUVE EST DANS LE RAPPORT, elle n'est pas devinee. Le meme lauf
//  (docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE4.json) rend
//  `s58_sol_kasten_crees = {c1:true, c2:true}` ET `s58_bilan.sol_seme =
//  []` : les deux `kastenCreer` ont rendu VRAI par leur RETOUR ANTICIPE
//  (`corpsAvant.includes(titre)`) — le seul chemin qui ne pousse rien
//  dans `sol_seme` — sans qu'aucun Kasten soit cree. La sonde a donc
//  declare « deja la » un nom qu'elle etait ensuite incapable d'ouvrir.
//
//  TROIS CAUSES, DANS L'INSTRUMENT, PAS DANS L'APP.
//
//  (1) LA PORTE MENTAIT — deux surfaces differentes pour une seule
//      question. Le dedoublonnage interrogeait `document.body.innerText`
//      (TOUT l'ecran : listes, `<option>` des menus de destination,
//      bandeaux), la reouverture interrogeait `.wm-card > .wm-name` (la
//      SEULE mosaique montee). La premiere surface contient strictement
//      la seconde : « present » n'a jamais voulu dire « ouvrable ». On
//      pose desormais LA MEME question aux MEMES cellules, et
//      `kastenCreer` ne rend VRAI que si la carte est reellement la.
//
//  (2) LE SOL FUYAIT — le semis n'avait pas de `finally`. Trois retours
//      anticipes (`maison`, `roleEl`, `navWp`) et la moindre exception
//      laissaient les deux Kasten dans le plan PARTAGE, pour toujours.
//      C'est ainsi qu'un meme nom a fini par exister a DEUX dates
//      (31.08.26 et 07.09.26, vu au meme lauf par le menu de destination
//      de S56) : une semaine par passage abandonne. Le semis et les
//      actes vivent maintenant dans un `try { … } finally { … }`.
//
//  (3) LE NOM ETAIT PARTAGE — `P-KETTE-S58-{BAHNHOF,BRUECKE}`, sans
//      suffixe de voie, est la TROUPE PARTAGEE : `s58-konf-voie4` la
//      reutilise explicitement « sans resemis ». Cette sonde la creait
//      puis la SUPPRIMAIT en cascade a chaque fin — elle rendait un sol
//      qui n'etait pas le sien. Pire pour la mesure : deux cartes du
//      MEME nom rendent `.find()` arbitraire, et si les deux poses
//      tombent sur la meme carte, `doppeltMitFuer` a RAISON de ne rien
//      dire (n°274 : un seul chantier, meme sur plusieurs semaines) — la
//      sonde aurait accuse l'app d'un defaut qu'elle n'a pas. Elle
//      travaille donc sur SON sol suffixe, et se contente de LIRE les
//      deux noms partages pour que le residu reste dit.
// ============================================================
const B1 = "P-KETTE-S58KOR-BAHNHOF";
const B2 = "P-KETTE-S58KOR-BRUECKE";
const RECHNR = "P-S58-KOR-0001";
/** La troupe PARTAGEE des vagues precedentes : lue, jamais creee, jamais
 *  supprimee (« le sol propre a un element se rend ; la troupe partagee
 *  ne se rend PAS »). */
const GETEILT = ["P-KETTE-S58-BAHNHOF", "P-KETTE-S58-BRUECKE"];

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
async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel})` };
}
const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function boiteFrageRemplir(page, o, { mot = null, motif = null } = {}) {
  await o.attendre(1200);
  const presente = await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
  if (!presente) return { ok: false, motif: "aucune boite .modal-bg ouverte" };
  if (mot) await page.evaluate((mot) => {
    const inp = [...document.querySelectorAll(".modal-bg input")].find((i) => /Zum Bestätigen dieses Wort/.test(i.getAttribute("aria-label") || ""));
    if (inp) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(inp, mot); inp.dispatchEvent(new Event("input", { bubbles: true })); }
  }, mot);
  if (motif) await page.evaluate((motif) => {
    const c = [...document.querySelectorAll(".modal-bg input, .modal-bg textarea")].find((i) => /Grund/i.test(i.getAttribute("aria-label") || ""));
    if (c) { const s = Object.getOwnPropertyDescriptor(c.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype, "value").set; s.call(c, motif); c.dispatchEvent(new Event("input", { bubbles: true })); }
  }, motif);
  await o.attendre(400);
  const clic = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions .btn-prim");
    if (!b || b.disabled) return { ok: false, disabled: !!(b && b.disabled) };
    b.click(); return { ok: true };
  });
  await o.attendre(1200);
  return clic;
}

/** LA SEULE SURFACE QUI COMPTE — les noms des cartes de la mosaique
 *  MONTEE (`.wm-card > .wm-name`). C'est elle que `kastenOeffnen` sait
 *  cliquer : c'est donc elle, et rien d'autre, qui repond a « ce Kasten
 *  est-il la ? ». Rendue en LISTE (pas en booleen) : un nom porte parfois
 *  DEUX cartes, et ce nombre-la est une mesure. */
const mosaikNamen = (page) => page.evaluate(() =>
  [...document.querySelectorAll(".wm-card")]
    .map((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim()));

async function kastenCreer(page, o, titre, bilan) {
  // LA PORTE, D'ABORD : on demande a la mosaique, pas au texte de la page.
  const avant = await mosaikNamen(page);
  const dejaLa = avant.filter((n) => n === titre).length;
  if (dejaLa > 0) {
    // Present ET ouvrable : c'est la meme cellule que `kastenOeffnen` ira
    // chercher. On le DIT (l'ancien retour anticipe ne disait rien, et
    // `sol_seme` restait vide en mentant sur ce qui existait).
    o.mesure(`s58_kasten_reutilise_${titre}`, { cartes_du_meme_nom: dejaLa, total_cartes: avant.length });
    bilan.sol_seme.push(`Kasten Wochenplan « ${titre} » — DEJA en mosaique (${dejaLa} carte(s)), reutilise sans resemis`);
    return true;
  }
  const addBtn = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
    if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
  o.ok(addBtn, `bouton « + Baustelle » cliquable (pour ${titre})${addBtn ? "" : " — ABSENT"}`);
  if (!addBtn) return false;
  await o.attendre(1200);
  // `.k2-name` et `.k2-days` ne vivent QUE dans `#k2-detail` (App.jsx :
  // `renderKasten` n'est rendu que si `openBi!=null`). On le dit dans le
  // selecteur : un jour ou un autre ecran portera la meme classe, et ce
  // `querySelector` nu renommerait un Kasten du plan PARTAGE.
  const nomEcrit = await page.evaluate((nom) => {
    const champ = document.querySelector("#k2-detail .k2-name");
    if (!champ) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, nom); champ.dispatchEvent(new Event("input", { bubbles: true })); champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
    return true;
  }, titre);
  o.ok(nomEcrit, `champ « Baustellen-Name » ecrit avec « ${titre} »${nomEcrit ? "" : " — ABSENT"}`);
  await o.attendre(800);
  const jourActive = await page.evaluate(() => { const b = document.querySelector("#k2-detail .k2-days .daychip"); if (!b) return false; b.click(); return true; });
  o.ok(jourActive, `jour actif pose sur ${titre}${jourActive ? "" : " — ABSENT"}`);
  await o.attendre(1000);
  // Ferme le detail pour retrouver la liste (Zuklappen), avant le prochain « + Baustelle ».
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
  await o.attendre(600);
  // CREE N'EST PAS SEME : le Kasten n'existe pour cette sonde que si sa
  // carte parait dans la mosaique — la cellule meme que la suite ira
  // rouvrir. C'est ce controle qui manquait, et qui a laisse la sonde
  // repartir avec un « vrai » qu'elle ne pouvait pas honorer.
  const apres = await mosaikNamen(page);
  const visible = apres.filter((n) => n === titre).length;
  o.ok(visible > 0, `le Kasten « ${titre} » parait en carte .wm-card apres creation`
    + (visible > 0 ? ` (${visible})` : ` — AUCUNE carte ; la mosaique montee porte ${apres.length} carte(s)`));
  if (visible > 0) bilan.sol_seme.push(`Kasten Wochenplan « ${titre} » (1 jour actif)`);
  return nomEcrit && jourActive && visible > 0;
}

// ------------------------------------------------------------
//  05.09.2026, correcteur — LE DEFAUT D'INSTRUMENT DU PASSAGE PRECEDENT.
//  `kastenCreer` termine par « Zuklappen » : le detail est REFERME. Or le
//  champ `.k2-rechnr` (et le « × » de suppression, et la puce de double
//  affectation) ne vivent QUE dans `#k2-detail` — App.jsx ne rend
//  `renderKasten` que si `openBi != null`. La sonde cherchait ensuite un
//  `.k2` inexistant : d'ou les deux « champ non trouve » et le « bouton de
//  suppression non retrouve » du rendu, qui n'etaient pas des defauts de
//  l'app. On ROUVRE donc le Kasten par sa carte de la mosaique
//  (`.wm-card` / `.wm-name`, `onOpen` de WochenboardGrid) avant chaque
//  geste qui vit dans le detail.
// ------------------------------------------------------------
//  06.09.2026, correcteur — ET IL DOIT DIRE CE QU'IL A LU. Les cinq
//  passages de la confirmation KONF2 n'ont rendu qu'une phrase, « carte
//  .wm-card absente », cinq fois : pas de quoi nommer une cause. Une
//  mesure qui echoue doit rendre SA LECTURE — combien de cartes portait
//  la mosaique, lesquelles, et si le nom trainait ailleurs dans le texte
//  de la page (l'ancienne surface de dedoublonnage). Rendu en OBJET :
//  `ok` pour le geste, le reste pour l'enquete.
async function kastenOeffnen(page, o, titre) {
  const vu = await page.evaluate((titre) => {
    const noms = [...document.querySelectorAll(".wm-card")]
      .map((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim());
    return {
      cartes: noms.length,
      memeNom: noms.filter((n) => n === titre).length,
      noms: noms.slice(0, 40),
      corpsContient: (document.body.innerText || "").includes(titre),
    };
  }, titre);
  if (vu.memeNom === 0) {
    return { ok: false, ...vu,
      grund: `Kasten « ${titre} » non rouvert (aucune carte .wm-card de ce nom ; `
        + `${vu.cartes} carte(s) dans la mosaique montee, le texte de la page `
        + `${vu.corpsContient ? "PORTE" : "ne porte pas"} ce nom)` };
  }
  // Plusieurs cartes d'un meme nom : on prend la premiere, mais on le DIT —
  // deux poses tombees sur la meme carte ne prouveraient rien (n°274).
  const clic = await page.evaluate((titre) => {
    const carte = [...document.querySelectorAll(".wm-card")]
      .find((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim() === titre);
    if (!carte) return false;
    carte.scrollIntoView({ block: "center" }); carte.click(); return true;
  }, titre);
  if (!clic) return { ok: false, ...vu, grund: `carte « ${titre} » disparue entre la lecture et le clic` };
  await o.attendre(1200);
  const ouvert = await page.evaluate((titre) => {
    const d = document.getElementById("k2-detail");
    return !!(d && (d.innerText || "").includes(titre));
  }, titre);
  return { ok: ouvert, ...vu,
    grund: ouvert ? null : `#k2-detail ouvert mais ne nomme pas « ${titre} »` };
}

/** Pose la Rechnungs-Nr. dans le detail OUVERT et rend ce que l'ecran dit
 *  a cet endroit-la (la puce `.k2-rechnr-doppelt`, posee le 05.09). */
async function rechnrPosen(page, o, titre, nr) {
  const ouvert = await kastenOeffnen(page, o, titre);
  if (!ouvert.ok) return { ok: false, grund: ouvert.grund, lecture: ouvert };
  const pose = await page.evaluate((nr) => {
    const champ = document.querySelector("#k2-detail .k2-rechnr");
    if (!champ) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, nr); champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
    return true;
  }, nr);
  if (!pose) return { ok: false, grund: "champ .k2-rechnr absent du detail ouvert", lecture: ouvert };
  await o.attendre(1200);
  const dit = await page.evaluate(() => {
    const p = document.querySelector("#k2-detail .k2-rechnr-doppelt");
    const champ = document.querySelector("#k2-detail .k2-rechnr");
    return { puce: p ? (p.innerText || "").trim() : null, valeur: champ ? champ.value : null };
  });
  // `cartes_du_meme_nom` voyage avec la lecture : une puce absente sur un
  // nom porte par DEUX cartes ne dit rien de l'app (n°274), et le rapport
  // doit pouvoir le montrer sans qu'on y retourne.
  return { ok: true, ...dit, cartes_du_meme_nom: ouvert.memeNom };
}

/** REND LE SOL — et seulement le sien. Deux gardes que l'ancienne version
 *  n'avait pas : (a) elle ne supprime QUE les noms suffixes de cette sonde
 *  (`GETEILT` n'est jamais touche) ; (b) elle boucle tant qu'une carte du
 *  meme nom reste, parce qu'un passage precedent interrompu a pu en laisser
 *  plus d'une — c'est exactement le residu qu'on ne veut plus fabriquer.
 *  Le `finally` ne doit jamais masquer l'echec des actes : tout ce qui se
 *  passe ici est enferme dans son propre `try`. */
async function solRendre(page, o, bilan) {
  try {
    const rEl2 = await profilWechseln(page, o, "Einsatzleitung");
    if (!rEl2.ok) { o.mesure("s58_nettoyage_role_absent", rEl2.grund || true); return; }
    await naviZu(page, o, "PLANUNG", "Wochenplan");
    await o.attendre(1500);
    for (const titre of [B1, B2]) {
      for (let tour = 1; tour <= 3; tour += 1) {
        // Le « × » de suppression vit dans `#k2-detail` : on rouvre d'abord.
        const detail = await kastenOeffnen(page, o, titre);
        if (!detail.ok) {
          // Plus aucune carte de ce nom = sol rendu, ce n'est pas un echec.
          if (detail.memeNom === 0 && tour > 1) break;
          o.mesure(`s58_nettoyage_${titre}_detail_non_ouvert`, { tour, grund: detail.grund, cartes: detail.cartes });
          break;
        }
        const ouvre = await page.evaluate(() => {
          const b = document.querySelector("#k2-detail button.k2-mini.danger");
          if (!b || b.disabled) return false; b.click(); return true;
        });
        if (!ouvre) { o.mesure(`s58_nettoyage_${titre}_bouton_absent`, { tour }); break; }
        const suppr = await boiteFrageRemplir(page, o, { mot: "LÖSCHEN", motif: "nettoyage S58" });
        o.mesure(`s58_nettoyage_${titre}${tour > 1 ? `_tour${tour}` : ""}`, suppr);
        if (suppr.ok) bilan.sol_rendu.push(`Kasten « ${titre} » supprime (cascade)`);
        await o.attendre(800);
        if (!suppr.ok) break;
      }
    }
  } catch (e) {
    o.mesure("s58_nettoyage_exception", String(e).slice(0, 200));
  }
}

export const probe = {
  nom: "s58-rechnung-baustelle-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S58 — Eine Rechnung, eine Baustelle (Statistik/Rechnungen, Kostenmodell, Projekte, LN, Unterkunft)",
  joue: async (page, o) => {
    const bilan = { actes: [], sol_seme: [], sol_rendu: [] };
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s58_bilan", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ============================================================
    // (0) SOL — deux Kasten reels sur le Wochenplan courant.
    // ============================================================
    const roleEl = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEl.ok, `role « Einsatzleitung » actif${roleEl.ok ? "" : ` — ${roleEl.grund}`}`);
    if (!roleEl.ok) { o.mesure("s58_bilan", bilan); return; }
    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `ecran « PLANUNG > Wochenplan » atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (!navWp.ok) { o.mesure("s58_bilan", bilan); return; }
    await o.attendre(1500);

    // LE RESIDU PARTAGE, LU — jamais cree, jamais supprime par cette
    // sonde. C'est la trace qui manquait aux cinq passages de la
    // confirmation : combien de cartes portent aujourd'hui les deux noms
    // sans suffixe des vagues precedentes.
    const nomsAuDepart = await mosaikNamen(page);
    o.mesure("s58_residu_troupe_partagee", {
      cartes_dans_la_mosaique_montee: nomsAuDepart.length,
      par_nom_partage: Object.fromEntries(GETEILT.map((n) => [n, nomsAuDepart.filter((x) => x === n).length])),
      note: "lecture seule — la troupe partagee des vagues precedentes ne se rend pas ; sa purge est un geste de le propriétaire (voir offen).",
    });

    const c1 = await kastenCreer(page, o, B1, bilan);
    const c2 = await kastenCreer(page, o, B2, bilan);
    o.mesure("s58_sol_kasten_crees", { c1, c2, sol_seme: [...bilan.sol_seme] });

    // LE SOL EST SEME : a partir d'ici plus rien ne doit pouvoir le
    // laisser derriere. Les actes (1)(2)(3) se jouent DANS un `try` dont
    // le `finally` rend le sol quoi qu'il arrive — c'est l'absence de ce
    // `finally` qui a couvert le plan PARTAGE de Kasten abandonnes, une
    // semaine par passage interrompu.
    try {
      // ============================================================
      // (1) ACTE — la MEME Rechnungs-Nr. sur les deux Kasten (champ
      //     `.k2-rechnr` de chaque carte, valeur RE=P-S58-KOR-0001).
      // ============================================================
      const pose1 = c1 ? await rechnrPosen(page, o, B1, RECHNR) : { ok: false, grund: "Kasten non cree" };
      o.ok(pose1.ok, `Rechnungs-Nr. « ${RECHNR} » posee sur le Kasten ${B1} (.k2-rechnr)${pose1.ok ? "" : ` — ECHEC : ${pose1.grund}`}`);
      const pose2 = c2 ? await rechnrPosen(page, o, B2, RECHNR) : { ok: false, grund: "Kasten non cree" };
      o.ok(pose2.ok, `Rechnungs-Nr. « ${RECHNR} » posee sur le Kasten ${B2} (.k2-rechnr)${pose2.ok ? "" : ` — ECHEC : ${pose2.grund}`}`);
      // Le bord ① se lit D'ABORD ICI, a l'endroit meme de la saisie : la
      // seconde pose doit nommer le premier chantier (puce .k2-rechnr-doppelt).
      o.mesure("s58_bord1_au_lieu_de_la_saisie", {
        apres_1re_pose: pose1.puce || null,
        apres_2e_pose: pose2.puce || null,
        cartes_du_meme_nom: { [B1]: pose1.cartes_du_meme_nom ?? null, [B2]: pose2.cartes_du_meme_nom ?? null },
        lecture_si_echec: { [B1]: pose1.ok ? null : (pose1.lecture || pose1.grund || null), [B2]: pose2.ok ? null : (pose2.lecture || pose2.grund || null) },
        attendu: "la 2e pose nomme le 1er chantier (« Dieselbe Rechnung liegt auch auf … Betrag wird pro-rata geteilt »)",
      });
      o.ok(!!(pose2.puce && pose2.puce.includes(B1)),
        `le Kasten ${B2} nomme ${B1} des la saisie${pose2.puce ? ` : « ${pose2.puce} »` : " — AUCUNE PUCE"}`);
      // La saisie NE DOIT PAS etre refusee : la maison nomme, elle ne tranche pas.
      o.ok(pose2.valeur === RECHNR, `la saisie reste posee (pas de refus) : valeur lue « ${pose2.valeur} »`);
      await o.attendre(600);

      // ============================================================
      // (2) LECTURE — STATISTIK > Rentabilitat je Baustelle : refus nomme,
      //     ou avertissement pro-rata (App.jsx l.9878, « doppeltMit ») ?
      // ============================================================
      await profilWechseln(page, o, "Administrator");
      const rS = await roleOuAdmin(page, o, "s58", "Statistiker");
      const navRentab = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
      o.ok(navRentab.ok, `ecran « STATISTIK > Rentabilität je Baustelle » atteint sous ${rS.role}${navRentab.ok ? "" : ` — ${navRentab.grund}`}`);
      let corpsRentab = "";
      if (navRentab.ok) {
        await o.attendre(1800);
        corpsRentab = await corpsTexte(page);
        const voitB1 = corpsRentab.includes(B1);
        const voitB2 = corpsRentab.includes(B2);
        const voitRefus = /nicht.*zwei|zwei baustellen|abgelehnt|refus/i.test(corpsRentab);
        const voitDoppelt = /Dieselbe Rechnung liegt auch auf|pro-rata|pro rata/i.test(corpsRentab);
        o.mesure("s58_rentab_lecture", { voitB1, voitB2, voitRefus, voitDoppelt, extrait_autour_rechnr: (() => {
          const i = corpsRentab.indexOf(RECHNR); return i >= 0 ? corpsRentab.slice(Math.max(0, i - 150), i + 250) : null;
        })() });
        // Ce n'est PAS un verdict : « Erlös je Baustelle » ne liste que les
        // chantiers qui ont des Einsätze dans la periode (rowsB vient des
        // Schichten). Deux Kasten sans un seul homme n'y paraissent pas — et
        // c'est exactement pourquoi la puce a ete posee sur le Kasten meme.
        o.mesure("s58_rentab_visibilite_des_kasten", {
          voitB1, voitB2,
          raison_si_absent: "aucun Einsatz planifie sur ces Kasten — la carte Erlös ne liste que les chantiers avec Schichten",
        });
        // Le verdict du bord ① se lit ICI, sur ce qui EST affiche — jamais devine :
        o.mesure("s58_bord1_une_facture_deux_chantiers", {
          attendu_par_le_scenario: "la porte refuse et dit pourquoi ; facture affectee entierement au Bahnhof",
          lu_a_l_ecran: voitDoppelt ? "AUCUN REFUS — avertissement « Dieselbe Rechnung liegt auch auf … Betrag wird pro-rata geteilt » (partage automatique, pas de decision demandee)"
            : (voitRefus ? "un refus explicite est visible" : "ni refus ni avertissement detecte dans le texte lu — a verifier manuellement"),
        });
      }

      // ============================================================
      // (3) Le reste du tableau d'impact — navigation reelle.
      // ============================================================
      await naviZu(page, o, "STATISTIK", "Kostenmodell");
      await o.attendre(1200);
      const corpsKm = await corpsTexte(page);
      o.mesure("s58_kostenmodell_lecture", { extrait: corpsKm.slice(0, 400), non_mesurable: "5 postes narratifs (Lohn 9812,40 / Material 148,50 / Kraftstoff 151,63 / Unterkunft 1000,00 / Kfz 236,00 EUR) exigent la chaine Kasten+Durchfuehrung+Lohn+Kraftstoff+Unterkunft-Vertrag deja posee par S41-S57 — non semee a ce passage (hors de portee de 3 scenarios) : NON LUE, pas fabriquee" });

      const navZuord = await naviZu(page, o, "STATISTIK", "Kosten-Zuordnung");
      o.ok(navZuord.ok, `ecran « STATISTIK > Kosten-Zuordnung » atteint${navZuord.ok ? "" : ` — ${navZuord.grund}`}`);
      if (navZuord.ok) {
        await o.attendre(1200);
        const vorschlagenPresent = await page.evaluate(() => [...document.querySelectorAll("button")].some((b) => /vorschlagen/i.test(b.innerText || "")));
        o.mesure("s58_statzuord_vorschlagen_bouton", vorschlagenPresent);
      }

      await profilWechseln(page, o, "Administrator");
      const rP = await roleOuAdmin(page, o, "s58", "Projektmanager");
      const navProj = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
      o.ok(navProj.ok, `ecran « PROJEKTMANAGEMENT > Projekte & Nachträge » atteint sous ${rP.role}${navProj.ok ? "" : ` — ${navProj.grund}`}`);
      if (navProj.ok) { await o.attendre(1200); const c = await corpsTexte(page); o.mesure("s58_projekte_lecture", { contientNachtrag: /nachtrag/i.test(c), contientB1: c.includes(B1) }); }

      await profilWechseln(page, o, "Administrator");
      const rL = await roleOuAdmin(page, o, "s58", "LN-Management");
      const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
      o.ok(navLn.ok, `ecran « PLANUNG > Leistungsnachweise » atteint sous ${rL.role}${navLn.ok ? "" : ` — ${navLn.grund}`}`);

      await profilWechseln(page, o, "Administrator");
      const rC = await roleOuAdmin(page, o, "s58", "Geschäftsführung");
      const navGf = await naviZu(page, o, "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit");
      o.ok(navGf.ok, `ecran « GESCHÄFTSFÜHRUNG > Zahlen-Cockpit » atteint sous ${rC.role}${navGf.ok ? "" : ` — ${navGf.grund}`}`);

      await profilWechseln(page, o, "Administrator");
      const rU = await roleOuAdmin(page, o, "s58", "Unterkunft");
      const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      o.ok(navUk.ok, `ecran « UNTERKUNFT & FAHRTEN > Unterkunft » atteint sous ${rU.role}${navUk.ok ? "" : ` — ${navUk.grund}`}`);
      if (navUk.ok) { await o.attendre(1200); const c = await corpsTexte(page); o.mesure("s58_unterkunft_leerstand_texte", /leerstand/i.test(c)); }

      await profilWechseln(page, o, "Administrator");
      const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    } finally {
      // ============================================================
      // (4) NETTOYAGE — rend le sol PROPRE a cette sonde (B1/B2 suffixes),
      //     et lui seul. Dans un `finally` : une exception au milieu des
      //     actes ne laisse plus un Kasten dans le plan partage.
      // ============================================================
      await solRendre(page, o, bilan);
      o.mesure("s58_bilan", bilan);
    }
  },
};
