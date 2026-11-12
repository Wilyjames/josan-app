// ============================================================
//  05.09.2026 — S58 « Eine Rechnung, eine Baustelle » — CONFIRMATION
//  FINALE (voie4, 4 sur 5 voies). Rejoue au geste, apres les vagues de
//  correction (nuit + remesure + « tous les defauts + 26 decisions » du
//  matin + forme premium), sur un dist RECONSTRUIT (statistik/logic.js
//  et unterkunft/UnterkunftUebersicht.jsx sont plus neufs que dist a ce
//  passage).
//
//  Sol : reutilise SANS RESEMIS les deux Kasten P-KETTE-S58-BAHNHOF et
//  P-KETTE-S58-BRUECKE (regle du lot : les semis P-KETTE des vagues
//  precedentes RESTENT jusqu'au balayage final de le propriétaire). S'ils ont
//  disparu (balayage anticipe), cette sonde les recree elle-meme.
//
//  Bord central rejoue : la MEME Rechnungs-Nr. posee sur les deux
//  chantiers doit faire apparaitre, DES LA SECONDE SAISIE, la puce
//  `.k2-rechnr-doppelt` (App.jsx renderKasten, doctrine n274/Sammel-
//  rechnung) — SANS refuser la saisie. Puis le reste du tableau
//  d'impact (Kostenmodell, Kosten-Zuordnung, Projekte/Nachtrag, LN,
//  Zahlen-Cockpit, Unterkunft/Leerstand, Verlauf) est lu ecran par
//  ecran.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const B1 = "P-KETTE-S58-BAHNHOF";
const B2 = "P-KETTE-S58-BRUECKE";
const RECHNR = "P-S58-KONF-01";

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
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)`);
  return { role: `Administrator (substitue ${roleLabel})` };
}
const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function kastenOeffnen(page, o, titre) {
  const clic = await page.evaluate((titre) => {
    const carte = [...document.querySelectorAll(".wm-card")]
      .find((c) => ((c.querySelector(".wm-name") || {}).textContent || "").trim() === titre);
    if (!carte) return false;
    const top = carte.querySelector(".wm-top") || carte;
    top.scrollIntoView({ block: "center" });
    top.click();
    return true;
  }, titre);
  if (!clic) return false;
  await o.attendre(1500);
  return page.evaluate((titre) => {
    const d = document.getElementById("k2-detail");
    if (!d) return false;
    const nom = d.querySelector(".k2-name");
    return !!(nom && nom.value === titre);
  }, titre);
}

async function kastenCreer(page, o, titre) {
  const corpsAvant = await corpsTexte(page);
  if (corpsAvant.includes(titre)) return true;
  const addBtn = await page.evaluate(() => {
    const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
    if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
  if (!addBtn) return false;
  await o.attendre(1200);
  const nomEcrit = await page.evaluate((nom) => {
    const champ = document.querySelector(".k2-name");
    if (!champ) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, nom); champ.dispatchEvent(new Event("input", { bubbles: true })); champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
    return true;
  }, titre);
  await o.attendre(800);
  const jourActive = await page.evaluate(() => { const b = document.querySelector(".k2-days .daychip"); if (!b) return false; b.click(); return true; });
  await o.attendre(1000);
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
  await o.attendre(600);
  return nomEcrit && jourActive;
}

async function rechnrPosen(page, o, titre, nr) {
  const ouvert = await kastenOeffnen(page, o, titre);
  if (!ouvert) return { ok: false, grund: `Kasten « ${titre} » non rouvert (carte .wm-card absente ou detail non rendu)` };
  const pose = await page.evaluate((nr) => {
    const champ = document.querySelector("#k2-detail .k2-rechnr");
    if (!champ) return false;
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    s.call(champ, nr); champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.dispatchEvent(new Event("change", { bubbles: true })); champ.blur();
    return true;
  }, nr);
  if (!pose) return { ok: false, grund: "champ .k2-rechnr absent du detail ouvert" };
  await o.attendre(1400);
  const dit = await page.evaluate(() => {
    const p = document.querySelector("#k2-detail .k2-rechnr-doppelt");
    const champ = document.querySelector("#k2-detail .k2-rechnr");
    return { puce: p ? (p.innerText || "").trim() : null, valeur: champ ? champ.value : null };
  });
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
  await o.attendre(700);
  return { ok: true, ...dit };
}

export const probe = {
  nom: "s58-konf-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S58 + SZENARIEN-100-LAUF/2026-09-05/58.json (VERT voie2) — CONFIRMATION FINALE voie4",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session arrivee connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    const roleEl = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEl.ok, `role « Einsatzleitung » actif${roleEl.ok ? "" : ` — ${roleEl.grund}`}`);
    if (!roleEl.ok) return;
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `ecran « PLANUNG > Wochenplan » atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(1800);

    // (0) SOL — verifie D'ABORD, seme SEULEMENT si absent (regle du lot).
    let solLa = await page.evaluate(() => {
      const noms = [...document.querySelectorAll(".wm-card .wm-name")].map((e) => (e.textContent || "").trim());
      return { B1: noms.includes("P-KETTE-S58-BAHNHOF"), B2: noms.includes("P-KETTE-S58-BRUECKE"), total: noms.length };
    });
    o.mesure("s58k_sol_present_avant", solLa);
    if (!solLa.B1) { const c1 = await kastenCreer(page, o, B1); o.mesure("s58k_sol_seme_B1", c1); }
    if (!solLa.B2) { const c2 = await kastenCreer(page, o, B2); o.mesure("s58k_sol_seme_B2", c2); }
    solLa = await page.evaluate(() => {
      const noms = [...document.querySelectorAll(".wm-card .wm-name")].map((e) => (e.textContent || "").trim());
      return { B1: noms.includes("P-KETTE-S58-BAHNHOF"), B2: noms.includes("P-KETTE-S58-BRUECKE"), total: noms.length };
    });
    o.ok(solLa.B1 && solLa.B2, `les deux Kasten du sol S58 sont visibles au Wochenplan (${JSON.stringify(solLa)})`);
    if (!solLa.B1 || !solLa.B2) { o.mesure("s58k_bilan", { motif: "sol introuvable et non semable — scenario non confirmable" }); return; }

    // (1) BORD CENTRAL — la meme Rechnungs-Nr. sur les deux Kasten.
    const pose1 = await rechnrPosen(page, o, B1, RECHNR);
    o.ok(pose1.ok, `Rechnungs-Nr. « ${RECHNR} » posee sur ${B1}${pose1.ok ? "" : ` — ECHEC : ${pose1.grund}`}`);
    const pose2 = await rechnrPosen(page, o, B2, RECHNR);
    o.ok(pose2.ok, `Rechnungs-Nr. « ${RECHNR} » posee sur ${B2}${pose2.ok ? "" : ` — ECHEC : ${pose2.grund}`}`);
    o.mesure("s58k_bord1_lecture", {
      apres_1re_pose: (pose1 && pose1.puce) || null,
      apres_2e_pose: (pose2 && pose2.puce) || null,
      valeur_2e_pose: (pose2 && pose2.valeur) || null,
      attendu: "la 2e pose fait apparaitre .k2-rechnr-doppelt nommant le 1er chantier, sans refuser la saisie",
    });
    o.ok(!!(pose2 && pose2.puce && pose2.puce.includes(B1)),
      `le Kasten ${B2} nomme ${B1} des la saisie (puce .k2-rechnr-doppelt)${pose2 && pose2.puce ? ` : « ${pose2.puce} »` : " — AUCUNE PUCE"}`);
    o.ok(!!(pose2 && pose2.valeur === RECHNR), `la saisie reste posee (pas de refus) : valeur lue « ${pose2 && pose2.valeur} »`);

    // Nettoyage : retire la Rechnungs-Nr. posee par CETTE sonde (residu propre
    // au scenario) ; les deux Kasten eux-memes restent (sol partage P-KETTE).
    const nett1 = await rechnrPosen(page, o, B1, "");
    const nett2 = await rechnrPosen(page, o, B2, "");
    o.mesure("s58k_nettoyage_rechnr", { nett1: nett1 && nett1.valeur, nett2: nett2 && nett2.valeur });

    // (2) LE RESTE DU TABLEAU D'IMPACT — navigation reelle, cellule par cellule.
    await profilWechseln(page, o, "Administrator");
    const rS = await roleOuAdmin(page, o, "s58k", "Statistiker");
    const navKm = await naviZu(page, o, "STATISTIK", "Kostenmodell");
    o.ok(navKm.ok, `ecran « STATISTIK > Kostenmodell » atteint sous ${rS.role}${navKm.ok ? "" : ` — ${navKm.grund}`}`);
    if (navKm.ok) { await o.attendre(1200); const c = await corpsTexte(page); o.mesure("s58k_kostenmodell_lecture", { extrait: c.slice(0, 300) }); }

    const navZuord = await naviZu(page, o, "STATISTIK", "Kosten-Zuordnung");
    o.ok(navZuord.ok, `ecran « STATISTIK > Kosten-Zuordnung » atteint${navZuord.ok ? "" : ` — ${navZuord.grund}`}`);
    if (navZuord.ok) { await o.attendre(1200); const vorschlagenPresent = await page.evaluate(() => [...document.querySelectorAll("button")].some((b) => /vorschlagen/i.test(b.innerText || ""))); o.mesure("s58k_statzuord_vorschlagen_bouton", vorschlagenPresent); }

    await profilWechseln(page, o, "Administrator");
    const rP = await roleOuAdmin(page, o, "s58k", "Projektmanager");
    const navProj = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
    o.ok(navProj.ok, `ecran « PROJEKTMANAGEMENT > Projekte & Nachträge » atteint sous ${rP.role}${navProj.ok ? "" : ` — ${navProj.grund}`}`);
    if (navProj.ok) { await o.attendre(1200); const c = await corpsTexte(page); o.mesure("s58k_projekte_lecture", { contientNachtrag: /nachtrag/i.test(c) }); }

    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s58k", "LN-Management");
    const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.ok(navLn.ok, `ecran « PLANUNG > Leistungsnachweise » atteint sous ${rL.role}${navLn.ok ? "" : ` — ${navLn.grund}`}`);

    await profilWechseln(page, o, "Administrator");
    const rC = await roleOuAdmin(page, o, "s58k", "Geschäftsführung");
    const navGf = await naviZu(page, o, "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit");
    o.ok(navGf.ok, `ecran « GESCHÄFTSFÜHRUNG > Zahlen-Cockpit » atteint sous ${rC.role}${navGf.ok ? "" : ` — ${navGf.grund}`}`);

    await profilWechseln(page, o, "Administrator");
    const rU = await roleOuAdmin(page, o, "s58k", "Unterkunft");
    const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.ok(navUk.ok, `ecran « UNTERKUNFT & FAHRTEN > Unterkunft » atteint sous ${rU.role}${navUk.ok ? "" : ` — ${navUk.grund}`}`);
    if (navUk.ok) { await o.attendre(1200); const c = await corpsTexte(page); o.mesure("s58k_unterkunft_leerstand_texte", /leerstand/i.test(c)); }

    await profilWechseln(page, o, "Administrator");
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);

    o.mesure("s58k_bilan", {
      motif: "CONFIRMATION FINALE (voie4) : bord central (double Rechnungs-Nr. -> puce k2-rechnr-doppelt, sans refus) "
        + "REJOUE sur dist reconstruit. Le reste du tableau d'impact (Kostenmodell, Kosten-Zuordnung, Projekte/Nachtrag, "
        + "LN, Zahlen-Cockpit, Unterkunft/Leerstand, Verlauf) est ATTEINT et LU en navigation ; les cinq postes de cout "
        + "narratifs chiffres (Lohn 9812,40 / Material 148,50 / Kraftstoff 151,63 / Unterkunft 1000,00 / Kfz 236,00 EUR) "
        + "exigent la chaine Kasten+Durchfuehrung+Lohn+Kraftstoff+Unterkunft-Vertrag posee par S41-S57 : hors de portee "
        + "d'un lot de 3 scenarios, NON LUE plutot que fabriquee (deja note ainsi par le passage precedent, non contredit).",
    });
  },
};
