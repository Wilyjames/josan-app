// ============================================================
//  04.09.2026 — RECON voie 4 (lot S16-S20) · avant de jouer S16, on lit
//  ce que le sol de S01-S15 (troupe P-KETTE / BS-KETTE-NORD, mois clos
//  2026-09, facture RE-2026-0912...) porte DEJA dans la base
//  d'exploitation partagee. Une sonde de reconnaissance n'ecrit rien.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s16-recon-etat-sol",
  braucht: "sitzung",
  origine: "reconnaissance voie 4 (lot S16-S20), prealable a S16",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const navDc = await naviZu(page, o, "DATENCENTER", "Stammdaten");
    o.mesure("recon_navigation_stammdaten", navDc);
    if (navDc.ok) {
      await o.attendre(1500);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 6000));
      o.mesure("recon_p_kette_present", /P-KETTE|Ali Demir|Marek Nowak|Hasan Yilmaz|Piotr Kowal|Elena Marin|Ionut Rusu|Sabine Klar/i.test(corps));
    }

    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.mesure("recon_navigation_wochenplan", navWp);
    if (navWp.ok) {
      await o.attendre(1500);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 6000));
      o.mesure("recon_bs_kette_present", /BS-KETTE/i.test(corps));
    }

    const navRe = await naviZu(page, o, "LOHN", "Rechnungen");
    o.mesure("recon_navigation_rechnungen", navRe);
    if (navRe.ok) {
      await o.attendre(1500);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 6000));
      o.mesure("recon_re_2026_0912_present", /RE-2026-0912/i.test(corps));
      o.mesure("recon_rechnungen_corps", corps.slice(0, 2000));
    }

    const navStat = await naviZu(page, o, "STATISTIK", "Rentabilitaet");
    o.mesure("recon_navigation_statistik", navStat);
    if (!navStat.ok) {
      const navStat2 = await naviZu(page, o, "STATISTIK", "Rentabilität");
      o.mesure("recon_navigation_statistik2", navStat2);
    }

    const navAb = await naviZu(page, o, "LOHN", "Monatsabschluss");
    o.mesure("recon_navigation_abschluss", navAb);
    if (navAb.ok) {
      await o.attendre(1500);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 4000));
      o.mesure("recon_abschluss_corps", corps.slice(0, 1500));
      o.mesure("recon_2026_09_geschlossen", /2026-09|September 2026/i.test(corps) && /geschlossen/i.test(corps));
    }

    const navDz = await naviZu(page, o, "DATENCENTER", "Zugaenge");
    o.mesure("recon_navigation_zugaenge", navDz);

    o.ok(true, "reconnaissance terminee — voir les mesures recon_*");
  },
};
