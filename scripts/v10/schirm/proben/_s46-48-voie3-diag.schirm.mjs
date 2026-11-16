// ============================================================
//  05.09.2026 — S46/S47/S48 (voie3) — DIAGNOSTIC DU SOL avant de jouer.
//  Lit l'etat reel de l'ecran (aucune ecriture) pour savoir ce qui est
//  deja seme par d'autres voies partageant la meme troupe Auteur 3
//  (P-S41-*, P-FZ-HAN-JS-*, P-MA-*, P-UK-*, P-FG-*) avant de semer quoi
//  que ce soit en double.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s46-48-diag-sol-voie3",
  braucht: "sitzung",
  origine: "diagnostic prealable S46/S47/S48",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `diag : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "diag : Administrator actif au depart");

    // (1) Fahrzeugliste — P-FZ-HAN-JS-412 present ?
    const rF = await profilWechseln(page, o, "Fuhrpark");
    const navFz = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(navFz.ok, `diag : Fahrzeugliste atteint${navFz.ok ? "" : ` — ${navFz.grund}`}`);
    if (navFz.ok) {
      await o.attendre(1000);
      const c = await corps(page);
      o.mesure("diag_fz412_present", c.includes("HAN-JS-412") || c.includes("JS-412"));
      o.mesure("diag_fz_liste_corps", c.slice(0, 2000));
    }

    // (2) Wochenplan — Kasten KW37 sur P-S41-BAHNHOF-NORD ?
    await profilWechseln(page, o, "Administrator");
    const rE = await profilWechseln(page, o, "Einsatzleitung");
    const navPlan = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navPlan.ok, `diag : Wochenplan atteint${navPlan.ok ? "" : ` — ${navPlan.grund}`}`);
    if (navPlan.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      o.mesure("diag_bahnhof_nord_present", c.includes("BAHNHOF-NORD"));
      o.mesure("diag_kw_visible", (c.match(/KW\s?\d{2}/g) || []).slice(0, 10));
      o.mesure("diag_plan_corps", c.slice(0, 1500));
    }

    // (3) Fahrgemeinschaft — Vorschlaege / equipages existants ?
    await profilWechseln(page, o, "Administrator");
    const rFg = await profilWechseln(page, o, "Fahrgemeinschaft");
    const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
    o.ok(navFg.ok, `diag : Fahrgemeinschaft atteint${navFg.ok ? "" : ` — ${navFg.grund}`}`);
    if (navFg.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      o.mesure("diag_fg_corps", c.slice(0, 2500));
      o.mesure("diag_fg_bahnhof_present", c.includes("BAHNHOF-NORD"));
      const onglets = await page.evaluate(() => [...document.querySelectorAll("button, .tab, [role=tab]")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 40));
      o.mesure("diag_fg_onglets", onglets);
    }

    // (4) Verwaltung > Dokumente & Scheine — Braun deja seme ? compteur permis ?
    await profilWechseln(page, o, "Administrator");
    const rV = await profilWechseln(page, o, "Verwaltung");
    const navDok = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
    o.ok(navDok.ok, `diag : Dokumente & Scheine atteint${navDok.ok ? "" : ` — ${navDok.grund}`}`);
    if (navDok.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      o.mesure("diag_braun_present", c.includes("BRAUN") || c.includes("Braun"));
      o.mesure("diag_dokumente_corps", c.slice(0, 1500));
    }

    // (5) FUHRPARK > Führerscheine — compteur global
    await profilWechseln(page, o, "Administrator");
    await profilWechseln(page, o, "Fuhrpark");
    const navFs = await naviZu(page, o, "FUHRPARK", "Führerscheine");
    if (navFs.ok) {
      await o.attendre(1000);
      const c = await corps(page);
      const m = c.match(/\(\s*\d+\s*\/\s*\d+\s*\)/);
      o.mesure("diag_fuehrerschein_compteur", m ? m[0] : c.slice(0, 200));
      o.mesure("diag_fuehrerschein_braun", c.includes("BRAUN") || c.includes("Braun"));
    }

    // (6) Unterkunft — P-UK-HAUS-LINDEN present ?
    await profilWechseln(page, o, "Administrator");
    const rU = await profilWechseln(page, o, "Unterkunft");
    const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    if (navUk.ok) {
      await o.attendre(1000);
      const c = await corps(page);
      o.mesure("diag_uk_linden_present", c.includes("LINDEN"));
    }

    // (7) PLANUNG > Material-QR — P-ART-LEITER / P-LT-03 present ?
    await profilWechseln(page, o, "Administrator");
    const navMat = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navMat.ok, `diag : Material-QR atteint${navMat.ok ? "" : ` — ${navMat.grund}`}`);
    if (navMat.ok) {
      await o.attendre(1000);
      const c = await corps(page);
      o.mesure("diag_leiter_present", c.includes("LEITER") || c.includes("LT-03"));
      o.mesure("diag_material_corps", c.slice(0, 1000));
    }
  },
};
