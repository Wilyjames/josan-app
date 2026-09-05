// ============================================================
//  05.09.2026 — S58 · « Eine Rechnung, eine Baustelle » (voie4, REMESURE).
//  La voie2 (nuit du 04→05.09) n'a fait qu'une RECONNAISSANCE (aucune
//  facture P-* semee). Cette sonde SEME deux vrais Kasten (P-KETTE-S58-
//  BAHNHOF, P-KETTE-S58-BRUECKE, meme geste « + Baustelle » que S56),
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

const B1 = "P-KETTE-S58-BAHNHOF";
const B2 = "P-KETTE-S58-BRUECKE";
const RECHNR = "P-S58-0001";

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

async function kastenCreer(page, o, titre, bilan) {
  const corpsAvant = await corpsTexte(page);
  if (corpsAvant.includes(titre)) return true;
  const addBtn = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
    if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
  o.ok(addBtn, `bouton « + Baustelle » cliquable (pour ${titre})${addBtn ? "" : " — ABSENT"}`);
  if (!addBtn) return false;
  await o.attendre(1200);
  const nomEcrit = await page.evaluate((nom) => {
    const champ = document.querySelector(".k2-name");
    if (!champ) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, nom); champ.dispatchEvent(new Event("input", { bubbles: true })); champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
    return true;
  }, titre);
  o.ok(nomEcrit, `champ « Baustellen-Name » ecrit avec « ${titre} »${nomEcrit ? "" : " — ABSENT"}`);
  await o.attendre(800);
  const jourActive = await page.evaluate(() => { const b = document.querySelector(".k2-days .daychip"); if (!b) return false; b.click(); return true; });
  o.ok(jourActive, `jour actif pose sur ${titre}${jourActive ? "" : " — ABSENT"}`);
  await o.attendre(1000);
  // Ferme le detail pour retrouver la liste (Zuklappen), avant le prochain « + Baustelle ».
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
  await o.attendre(600);
  if (nomEcrit && jourActive) bilan.sol_seme.push(`Kasten Wochenplan « ${titre} » (1 jour actif)`);
  return nomEcrit && jourActive;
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
async function kastenOeffnen(page, o, titre) {
  const clic = await page.evaluate((titre) => {
    const carte = [...document.querySelectorAll(".wm-card")]
      .find((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim() === titre);
    if (!carte) return false;
    carte.scrollIntoView({ block: "center" }); carte.click(); return true;
  }, titre);
  if (!clic) return false;
  await o.attendre(1200);
  return page.evaluate((titre) => {
    const d = document.getElementById("k2-detail");
    return !!(d && (d.innerText || "").includes(titre));
  }, titre);
}

/** Pose la Rechnungs-Nr. dans le detail OUVERT et rend ce que l'ecran dit
 *  a cet endroit-la (la puce `.k2-rechnr-doppelt`, posee le 05.09). */
async function rechnrPosen(page, o, titre, nr) {
  const ouvert = await kastenOeffnen(page, o, titre);
  if (!ouvert) return { ok: false, grund: `Kasten « ${titre} » non rouvert (carte .wm-card absente)` };
  const pose = await page.evaluate((nr) => {
    const champ = document.querySelector("#k2-detail .k2-rechnr");
    if (!champ) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, nr); champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
    return true;
  }, nr);
  if (!pose) return { ok: false, grund: "champ .k2-rechnr absent du detail ouvert" };
  await o.attendre(1200);
  const dit = await page.evaluate(() => {
    const p = document.querySelector("#k2-detail .k2-rechnr-doppelt");
    const champ = document.querySelector("#k2-detail .k2-rechnr");
    return { puce: p ? (p.innerText || "").trim() : null, valeur: champ ? champ.value : null };
  });
  return { ok: true, ...dit };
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

    const c1 = await kastenCreer(page, o, B1, bilan);
    const c2 = await kastenCreer(page, o, B2, bilan);
    o.mesure("s58_sol_kasten_crees", { c1, c2 });

    // ============================================================
    // (1) ACTE — la MEME Rechnungs-Nr. sur les deux Kasten (champ
    //     `.k2-rechnr` de chaque carte, valeur RE=P-S58-0001).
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

    // ============================================================
    // (4) NETTOYAGE — supprime les deux Kasten (cascade).
    // ============================================================
    const rEl2 = await profilWechseln(page, o, "Einsatzleitung");
    if (rEl2.ok) {
      await naviZu(page, o, "PLANUNG", "Wochenplan");
      await o.attendre(1500);
      for (const titre of [B1, B2]) {
        // Le « × » de suppression vit dans `#k2-detail` : on rouvre d'abord.
        const detailOuvert = await kastenOeffnen(page, o, titre);
        if (!detailOuvert) { o.mesure(`s58_nettoyage_${titre}_detail_non_ouvert`, true); continue; }
        const ouvre = await page.evaluate(() => {
          const b = document.querySelector("#k2-detail button.k2-mini.danger");
          if (!b || b.disabled) return false; b.click(); return true;
        });
        if (!ouvre) { o.mesure(`s58_nettoyage_${titre}_bouton_absent`, true); continue; }
        const suppr = await boiteFrageRemplir(page, o, { mot: "LÖSCHEN", motif: "nettoyage S58" });
        o.mesure(`s58_nettoyage_${titre}`, suppr);
        if (suppr.ok) bilan.sol_rendu.push(`Kasten « ${titre} » supprime (cascade)`);
        await o.attendre(800);
      }
    }

    o.mesure("s58_bilan", bilan);
  },
};
