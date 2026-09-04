// ============================================================
//  04.09.2026 — RECON voie 2 (lot S06-S10) · avant de jouer S06, on lit
//  ce que le sol de S01-S05 (troupe P-KETTE / BS-KETTE-NORD, KW37) porte
//  DEJA dans la base d'exploitation partagee (meme DB que les autres
//  voies). Une sonde de reconnaissance n'ecrit rien : elle nomme ce
//  qu'elle a trouve, pour que la campagne S06-S10 sache sur quel sol
//  elle se pose.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s06-recon-etat-sol",
  braucht: "sitzung",
  origine: "reconnaissance voie 2 (lot S06-S10), prealable a S06",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.mesure("recon_navigation_wochenplan", navWp);
    if (navWp.ok) {
      await o.attendre(2000);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 4000));
      o.mesure("recon_wochenplan_corps", corps);
      o.mesure("recon_bs_kette_nord_present", /BS-KETTE-NORD|Gleis 4|Hannover-Linden/i.test(corps));
      o.mesure("recon_kw37_present", /KW\s*37|07\.09|13\.09/.test(corps));
    }

    const navDc = await naviZu(page, o, "DATENCENTER", "Stammdaten");
    o.mesure("recon_navigation_stammdaten", navDc);
    if (navDc.ok) {
      await o.attendre(2000);
      const corps2 = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 4000));
      o.mesure("recon_stammdaten_corps", corps2);
      o.mesure("recon_p_kette_present", /P-KETTE|Ali Demir|Marek Nowak|Hasan Yilmaz|Piotr Kowal|Elena Marin|Ionut Rusu|Sabine Klar/i.test(corps2));
    }

    const navLohn = await naviZu(page, o, "LOHN", "Lohn-Monat");
    o.mesure("recon_navigation_lohn_monat", navLohn);
    if (navLohn.ok) {
      await o.attendre(2000);
      const corps3 = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 4000));
      o.mesure("recon_lohn_monat_corps", corps3);
    }

    const navLn = await naviZu(page, o, "LOHN", "Leistungsnachweise");
    o.mesure("recon_navigation_ln", navLn);
    if (navLn.ok) {
      await o.attendre(2000);
      const corps4 = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 4000));
      o.mesure("recon_ln_corps", corps4);
    }

    o.ok(true, "reconnaissance terminee — voir les mesures recon_*");
  },
};
