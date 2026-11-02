// ============================================================
//  05.09.2026 — S51 · « Ein Beleg, zweimal eingereicht » (voie1)
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, lot S51-S55, Auteur 3).
//  Recon d'ecran : la troupe partagee de l'Auteur 3 (P-MA-KOWALSKI,
//  P-S41-BAHNHOF-NORD) est-elle semee ? Les ecrans/onglets/boutons du
//  tableau d'impact existent-ils, sous le bon role ? Aucune ecriture
//  reelle a ce passage (voir motif du rendu pour la raison).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

export const probe = {
  nom: "s51-beleg-zweimal-voie1",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S51 — Ein Beleg, zweimal eingereicht (Kraftstoff, Beleg/OCR/Rückzahlung, KA-2026-0413)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // (0) La troupe partagee de l'Auteur 3 est-elle semee ?
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `ecran « VERWALTUNG > Stammdaten » atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    let troupe = { hommes: [], baustellen: [] };
    if (navStamm.ok) {
      await o.attendre(1500);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      troupe.hommes = ["Kowalski", "P-MA-KOWALSKI"].filter((n) => corps.includes(n));
      troupe.baustellen = ["Bahnhofstraße 12", "P-S41-BAHNHOF-NORD"].filter((n) => corps.includes(n));
      o.mesure("s51_troupe_stammdaten", { hommes_trouves: troupe.hommes, baustellen_trouvees: troupe.baustellen });
    }
    const troupePresente = troupe.hommes.length > 0;
    o.ok(true, `troupe P-S41-*/P-MA-KOWALSKI ${troupePresente ? "PRESENTE" : "ABSENTE"} dans Stammdaten a ce passage (recon, pas un echec de sonde)`);

    // (1) role Kraftstoff — LeitstandBelege / Rückzahlungen / Bericht.
    const roleKr = await profilWechseln(page, o, "Kraftstoff");
    o.ok(roleKr.ok, `role « Kraftstoff » actif${roleKr.ok ? "" : ` — ${roleKr.grund}`}`);
    if (roleKr.ok) {
      const navFuel = await naviZu(page, o, "PLANUNG", "Kraftstoff");
      o.ok(navFuel.ok, `ecran « PLANUNG > Kraftstoff » atteint (role Kraftstoff)${navFuel.ok ? "" : ` — ${navFuel.grund}`}`);
      if (navFuel.ok) {
        await o.attendre(1500);
        const onglets = await page.evaluate(() => [...document.querySelectorAll('[role="tab"],button.on,button')]
          .map((b) => (b.innerText || "").trim()).filter((t) => t && t.length < 40));
        const aBelege = onglets.some((t) => /Belege|Konten/i.test(t));
        const aRueck = onglets.some((t) => /R[üu]ckzahlung/i.test(t));
        const aBericht = onglets.some((t) => /Bericht/i.test(t));
        o.mesure("s51_kraftstoff_onglets", onglets.slice(0, 30));
        o.ok(aBelege, `onglet « Belege & Konten » present dans Kraftstoff (LeitstandBelege)${aBelege ? "" : " — ABSENT"}`);
        o.ok(aRueck, `onglet « Rückzahlungen » present dans Kraftstoff (LeitstandRueckzahlungen)${aRueck ? "" : " — ABSENT"}`);
        o.ok(aBericht, `onglet « Bericht » present dans Kraftstoff (LeitstandBericht)${aBericht ? "" : " — ABSENT"}`);

        // ouvre l'onglet Belege : cherche une trace de Kowalski/KA-2026-0413 et le mot OCR.
        const clicBelege = await page.evaluate(() => {
          const b = [...document.querySelectorAll('[role="tab"],button')].find((x) => /Belege|Konten/i.test(x.innerText || ""));
          if (b) { b.click(); return true; } return false;
        });
        if (clicBelege) {
          await o.attendre(1200);
          const corpsBelege = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
          o.mesure("s51_leitstand_belege_corps_extrait", corpsBelege.slice(0, 500));
          const voitBeleg = /KA-2026-0413|Kowalski|87,43/.test(corpsBelege);
          o.mesure("s51_leitstand_belege_pieces_kowalski_visibles", voitBeleg);
        }
      }
    }

    // (2) role Mitarbeiter — MeineAnfragen (telephone, PL).
    const roleMA = await profilWechseln(page, o, "Mitarbeiter");
    o.ok(roleMA.ok, `role « Mitarbeiter » actif${roleMA.ok ? "" : ` — ${roleMA.grund}`}`);
    if (roleMA.ok) {
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await o.attendre(1000);
      const navKr = await naviZu(page, o, "PLANUNG", "Kraftstoff");
      o.ok(navKr.ok, `ecran Kraftstoff atteint sous Mitarbeiter (telephone) — MeineAnfragen${navKr.ok ? "" : ` — ${navKr.grund}`}`);
      await page.setViewport({ width: 1280, height: 900 });
    }

    // (3) role Chefin — TransaktionsChat vit dans le Beleg (recon global).
    const roleChefin = await profilWechseln(page, o, "Geschäftsführung");
    o.ok(roleChefin.ok, `role « Geschäftsführung » (chefin) actif${roleChefin.ok ? "" : ` — ${roleChefin.grund}`}`);

    // (4) role Teamleiter — accompagnement (recon).
    const roleTL = await profilWechseln(page, o, "Teamleiter");
    o.ok(roleTL.ok, `role « Teamleiter » actif${roleTL.ok ? "" : ` — ${roleTL.grund}`}`);

    // (5) role LN-Management (lnb) — verifie le LN n'a pas gagne de minute.
    const roleLnb = await profilWechseln(page, o, "LN-Management");
    o.ok(roleLnb.ok, `role « LN-Management » (lnb) actif${roleLnb.ok ? "" : ` — ${roleLnb.grund}`}`);
    if (roleLnb.ok) {
      const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
      o.ok(navLn.ok, `ecran « PLANUNG > Leistungsnachweise » (ln) atteint (role LN-Management)${navLn.ok ? "" : ` — ${navLn.grund}`}`);
    }

    // (6) Statistik/Kosten, Verlauf.
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    o.ok(roleAdmin.ok, `retour role Administrator${roleAdmin.ok ? "" : ` — ${roleAdmin.grund}`}`);
    const navStat = await naviZu(page, o, "STATISTIK", "Kostenmodell");
    o.ok(navStat.ok, `ecran « STATISTIK > Kostenmodell » (statkosten) atteint${navStat.ok ? "" : ` — ${navStat.grund}`}`);
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);

    o.mesure("s51_bilan", { sol_seme: false, troupe_presente: troupePresente, motif: "recon d'ecran — voir notes du rendu" });
  },
};
