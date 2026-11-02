// ============================================================
//  05.09.2026 — S53 · « Das Bett folgt dem Plan » (voie1)
//  (SZENARIEN-100-TERRAIN.md, lot S51-S55, Auteur 3). Recon d'ecran
//  seulement — aucune ecriture reelle a ce passage.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

export const probe = {
  nom: "s53-bett-folgt-plan-voie1",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S53 — Das Bett folgt dem Plan (Unterkunft/Wochenplan/Fahrgemeinschaft/Kraftstoff)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // (1) role Einsatzleitung — Wochenplan KW38.
    const roleEl = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEl.ok, `role « Einsatzleitung » actif${roleEl.ok ? "" : ` — ${roleEl.grund}`}`);
    if (roleEl.ok) {
      const navPlan = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navPlan.ok, `ecran « PLANUNG > Wochenplan » atteint (role Einsatzleitung)${navPlan.ok ? "" : ` — ${navPlan.grund}`}`);
    }

    // (2) role Unterkunft — Übersicht (bannière capacité, Fälle andere_baustelle),
    //     Baustellen (UnterkunftZuordnungen).
    const roleUk = await profilWechseln(page, o, "Unterkunft");
    o.ok(roleUk.ok, `role « Unterkunft » actif${roleUk.ok ? "" : ` — ${roleUk.grund}`}`);
    if (roleUk.ok) {
      const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      o.ok(navUk.ok, `ecran « UNTERKUNFT & FAHRTEN > Unterkunft » atteint (role Unterkunft)${navUk.ok ? "" : ` — ${navUk.grund}`}`);
      if (navUk.ok) {
        await o.attendre(1500);
        const onglets = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter((t) => t && t.length < 40));
        o.mesure("s53_unterkunft_onglets", onglets.slice(0, 30));
        const aUebersicht = onglets.some((t) => /[ÜU]bersicht/.test(t));
        const aBaustellen = onglets.some((t) => /Baustellen/.test(t));
        o.ok(aUebersicht, `onglet « Übersicht » present (UnterkunftUebersicht, bannière capacité)${aUebersicht ? "" : " — ABSENT"}`);
        o.ok(aBaustellen, `onglet « Baustellen » present (UnterkunftZuordnungen)${aBaustellen ? "" : " — ABSENT"}`);
        if (aBaustellen) {
          const clic = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /Baustellen/.test(x.innerText || ""));
            if (b) { b.click(); return true; } return false;
          });
          if (clic) {
            await o.attendre(1200);
            const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
            o.mesure("s53_unterkunft_zuordnungen_corps_extrait", corps.slice(0, 400));
            const voitTroupe = /Rosenstraße|Lindenweg|Dumitru/.test(corps);
            o.mesure("s53_unterkunft_troupe_rosen_linden_visible", voitTroupe);
          }
        }
        // bannière überplant / Unterkunft-Fälle : recherche generale du mot, hors sol semé.
        const corpsUeb = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
        const mentionneFaelle = /berplant|Fälle|andere Baustelle/i.test(corpsUeb);
        o.mesure("s53_bannieres_capacite_terminologie_visible_sans_sol", mentionneFaelle);
      }
    }

    // (3) role Mitarbeiter — konto (Mein Konto), Unterkunft affichee (RO).
    const roleMA = await profilWechseln(page, o, "Mitarbeiter");
    o.ok(roleMA.ok, `role « Mitarbeiter » actif${roleMA.ok ? "" : ` — ${roleMA.grund}`}`);
    if (roleMA.ok) {
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await o.attendre(1000);
      const navKonto = await naviZu(page, o, "TEAM", "Mein Konto");
      o.ok(navKonto.ok, `ecran « TEAM > Mein Konto » (konto) atteint sous Mitarbeiter (telephone)${navKonto.ok ? "" : ` — ${navKonto.grund}`}`);
      await page.setViewport({ width: 1280, height: 900 });
    }

    // (4) role Fahrgemeinschaft — Vorschläge (recalcul du Startpunkt).
    const roleFg = await profilWechseln(page, o, "Fahrgemeinschaft");
    o.ok(roleFg.ok, `role « Fahrgemeinschaft » actif${roleFg.ok ? "" : ` — ${roleFg.grund}`}`);
    if (roleFg.ok) {
      const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      o.ok(navFg.ok, `ecran « UNTERKUNFT & FAHRTEN > Fahrgemeinschaft » atteint (role Fahrgemeinschaft)${navFg.ok ? "" : ` — ${navFg.grund}`}`);
    }

    // (5) Abwesenheiten (inchange), Statistik/Kosten, Verlauf.
    const navAbw = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
    o.ok(navAbw.ok, `ecran « KOMMUNIKATION > Abwesenheiten » atteint${navAbw.ok ? "" : ` — ${navAbw.grund}`}`);
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    o.ok(roleAdmin.ok, `retour role Administrator${roleAdmin.ok ? "" : ` — ${roleAdmin.grund}`}`);
    const navStat = await naviZu(page, o, "STATISTIK", "Kostenmodell");
    o.ok(navStat.ok, `ecran « STATISTIK > Kostenmodell » (statkosten) atteint${navStat.ok ? "" : ` — ${navStat.grund}`}`);
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);

    o.mesure("s53_bilan", { sol_seme: false, motif: "recon d'ecran — voir notes du rendu" });
  },
};
