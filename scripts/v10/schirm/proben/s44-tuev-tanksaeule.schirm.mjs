// ============================================================
//  05.09.2026 — S44 · « Der abgelaufene TÜV sagt nein bis an die
//  Tanksäule » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, lot S41-S45,
//  voie 4). Recon d'ecran. Aucune ecriture reelle a ce passage.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

export const probe = {
  nom: "s44-tuev-tanksaeule",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S44 — Der abgelaufene TÜV sagt nein bis an die Tanksäule",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // (1) role Fuhrpark — fzliste (marquage TÜV), fzkosten, fzversicherung, fzereignis.
    const roleFP = await profilWechseln(page, o, "Fuhrpark");
    o.ok(roleFP.ok, `role « Fuhrpark » actif${roleFP.ok ? "" : ` — ${roleFP.grund}`}`);
    const vues = ["Fahrzeugliste", "TÜV & Wartung", "Kfz-Kosten", "Versicherung", "Ereignisse", "Übergabe-Protokolle", "Fahrzeugpostfach"];
    const constats = [];
    if (roleFP.ok) {
      for (const v of vues) {
        const nav = await naviZu(page, o, "FUHRPARK", v);
        constats.push({ vue: v, ok: nav.ok, grund: nav.grund });
        o.ok(nav.ok, `ecran « FUHRPARK > ${v} » atteint (role Fuhrpark)${nav.ok ? "" : ` — ${nav.grund}`}`);
        if (nav.ok) await o.attendre(600);
      }
      // marquage TÜV expire — vocabulaire attendu quelque part sur fzliste/fzwartung.
      const navListe = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
      if (navListe.ok) {
        await o.attendre(1200);
        const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500));
        o.mesure("s44_fzliste_corps", corps);
        o.ok(/t[üu]v/i.test(corps), `le vocabulaire TÜV est present sur la Fahrzeugliste (corps lu : « ${corps.slice(0, 150)} »)`);
      }
    }
    o.mesure("s44_fuhrpark_vues", constats);

    // (2) role Mitarbeiter — scan QR vehicule (Übernahme self-service).
    const roleMA = await profilWechseln(page, o, "Mitarbeiter");
    o.ok(roleMA.ok, `role « Mitarbeiter » actif${roleMA.ok ? "" : ` — ${roleMA.grund}`}`);
    if (roleMA.ok) {
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await o.attendre(1000);
      const domMa = await page.evaluate(() => ({
        boutons: [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 40),
        corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300),
      }));
      o.mesure("s44_mitarbeiter_accueil", domMa);
      const boutonScanVehicule = domMa.boutons.find((b) => /fahrzeug|auto.*scan|scan.*auto|[üu]bernahme/i.test(b));
      o.mesure("s44_bouton_scan_vehicule_accueil", boutonScanVehicule || null);
      await page.setViewport({ width: 1280, height: 900 });
    }

    // (3) role Kraftstoff — KraftstoffLeitstand / LeitstandAnfragen.
    const roleKS = await profilWechseln(page, o, "Kraftstoff");
    o.ok(roleKS.ok, `role « Kraftstoff » actif${roleKS.ok ? "" : ` — ${roleKS.grund}`}`);
    if (roleKS.ok) {
      const navFuel = await naviZu(page, o, "PLANUNG", "Kraftstoff");
      o.ok(navFuel.ok, `ecran « PLANUNG > Kraftstoff » atteint (role Kraftstoff)${navFuel.ok ? "" : ` — ${navFuel.grund}`}`);
      if (navFuel.ok) {
        await o.attendre(1500);
        const onglets = await page.evaluate(() => [...document.querySelectorAll("button,[role=tab]")].map((b) => (b.innerText || "").trim()).filter((t) => t && t.length < 40).slice(0, 40));
        o.mesure("s44_kraftstoff_onglets", onglets);
      }
    }

    // (4) role Fahrgemeinschaft — nicht aktuell / motif TÜV.
    const roleFG = await profilWechseln(page, o, "Fahrgemeinschaft");
    o.ok(roleFG.ok, `role « Fahrgemeinschaft » actif${roleFG.ok ? "" : ` — ${roleFG.grund}`}`);
    if (roleFG.ok) {
      const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      o.ok(navFg.ok, `ecran « UNTERKUNFT & FAHRTEN > Fahrgemeinschaft » atteint${navFg.ok ? "" : ` — ${navFg.grund}`}`);
    }

    // (5) Wochenplan inchange + gfcockpit (Direction, notification haute).
    const roleEL = await profilWechseln(page, o, "Einsatzleitung");
    if (roleEL.ok) {
      const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navWp.ok, `ecran « PLANUNG > Wochenplan » atteint (role Einsatzleitung)${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    }

    // (6) Verlauf.
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    o.ok(roleAdmin.ok, `retour role Administrator${roleAdmin.ok ? "" : ` — ${roleAdmin.grund}`}`);
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);

    o.mesure("s44_bilan", { sol_seme: false, motif: "recon d'ecran seulement a ce passage — voir notes du rendu" });
  },
};
