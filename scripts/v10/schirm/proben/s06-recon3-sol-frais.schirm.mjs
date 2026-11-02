// ============================================================
//  04.09.2026 — RECON FRAICHE voie 2 (lot S06-S10), avant de jouer.
//  Verifie l'etat ACTUEL (pas celui d'il y a deux heures) du sol
//  attendu de S01-S05 : troupe P-KETTE-*, BS-KETTE-NORD, KW37.
//  N'ecrit rien.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s06-recon3-sol-frais",
  braucht: "sitzung",
  origine: "reconnaissance voie 2 (lot S06-S10), etat frais avant de jouer",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    // Datencenter/Stammdaten : la troupe P-KETTE-* est-elle deja posee ?
    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.mesure("nav_stammdaten", navSt);
    if (navSt.ok) {
      await o.attendre(2000);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 6000));
      o.mesure("stammdaten_corps", corps);
      o.mesure("troupe_ali_present", /Ali Demir/i.test(corps));
      o.mesure("troupe_marek_present", /Marek Nowak/i.test(corps));
      o.mesure("troupe_ionut_present", /Ionut Rusu/i.test(corps));
      o.mesure("troupe_hasan_present", /Hasan Yilmaz/i.test(corps));
      o.mesure("troupe_elena_present", /Elena Marin/i.test(corps));
      o.mesure("troupe_piotr_present", /Piotr Kowal/i.test(corps));
      o.mesure("troupe_sabine_present", /Sabine Klar/i.test(corps));
    }

    // Wochenplan KW37 : BS-KETTE-NORD y est-il ?
    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.mesure("nav_wochenplan", navWp);
    if (navWp.ok) {
      await o.attendre(2000);
      const corps2 = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 4000));
      o.mesure("wochenplan_corps", corps2);
      o.mesure("bs_kette_nord_present", /BS-KETTE-NORD|Gleis 4|Hannover-Linden/i.test(corps2));
    }

    // Leistungsnachweise : ecran atteint, contenu ?
    const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.mesure("nav_leistungsnachweise", navLn);
    if (navLn.ok) {
      await o.attendre(2000);
      const corps3 = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 3000));
      o.mesure("ln_corps", corps3);
    }

    // Lohn-Monat : ecran atteint, mois 2026-09 selectionnable ?
    const navLm = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.mesure("nav_lohn_monat", navLm);
    if (navLm.ok) {
      await o.attendre(2000);
      const corps4 = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 3000));
      o.mesure("lohn_monat_corps", corps4);
    }

    // Antraege : ecran atteint ?
    const navAn = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.mesure("nav_antraege", navAn);
    if (navAn.ok) {
      await o.attendre(2000);
      const corps5 = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 3000));
      o.mesure("antraege_corps", corps5);
    }

    o.ok(true, "reconnaissance fraiche terminee — voir les mesures");
  },
};
