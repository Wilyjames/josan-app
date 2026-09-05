// ============================================================
//  05.09.2026 — voie1 · S01 : lecture des cellules du tableau d'impact
//  qui restent lisibles malgre le defaut de persistance du champ Name
//  (mesure par s01-diag-name-persist / -persist2) : Bestaetigung,
//  Notifications, Verlauf, Nachweis/LN, Lohn-Monat. Lecture seule.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s01-lecture-impact",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S01 — lecture du tableau d'impact (Bestaetigung, Notifications, Verlauf, LN, Lohn-Monat)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    const navBest = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
    o.ok(navBest.ok, `ecran Bestätigungen atteint${navBest.ok ? "" : ` — ${navBest.grund}`}`);
    if (navBest.ok) {
      await o.attendre(2000);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1500));
      o.mesure("s01_impact_bestaetigung_corps", corps);
      const contientNord = corps.includes("BS-KETTE-NORD");
      o.mesure("s01_impact_bestaetigung_contient_nord", contientNord);
    }

    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran Verlauf atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(2000);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1200));
      o.mesure("s01_impact_verlauf_corps", corps);
      const contientKastenAngelegt = corps.includes("BS-KETTE-NORD") || /kasten.*angelegt|angelegt.*kasten/i.test(corps);
      o.mesure("s01_impact_verlauf_contient_kasten", contientKastenAngelegt);
    }

    const navLN = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.ok(navLN.ok, `ecran Leistungsnachweise atteint${navLN.ok ? "" : ` — ${navLN.grund}`}`);
    if (navLN.ok) {
      await o.attendre(1800);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 800));
      o.mesure("s01_impact_ln_corps", corps);
      const contientNord = corps.includes("BS-KETTE-NORD");
      o.mesure("s01_impact_ln_contient_nord", contientNord);
      o.ok(!contientNord, "aucun LN cree pour BS-KETTE-NORD (planifier ne cree pas de LN — la preuve attendue)");
    }

    const navLohn = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navLohn.ok, `ecran Lohn-Monat atteint${navLohn.ok ? "" : ` — ${navLohn.grund}`}`);
    if (navLohn.ok) {
      await o.attendre(2000);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 800));
      o.mesure("s01_impact_lohnmonat_corps", corps);
      const contientTroupe = ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal"].filter((n) => corps.includes(n));
      o.mesure("s01_impact_lohnmonat_contient_troupe", contientTroupe);
      o.ok(contientTroupe.length === 0, `aucun des 4 hommes n'apparait au Lohn-Monat 2026-09 (planifier ne paie personne — preuve attendue, lu: ${JSON.stringify(contientTroupe)})`);
    }

    const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.ok(navUk.ok, `ecran Unterkunft atteint${navUk.ok ? "" : ` — ${navUk.grund}`}`);
    if (navUk.ok) {
      await o.attendre(1800);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1000));
      o.mesure("s01_impact_unterkunft_corps", corps);
    }
  },
};
