import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const TEXTE_COMPLET = `(document.body.innerText||"")`;

export const probe = {
  nom: "s06-recon7-mots-cles",
  braucht: "sitzung",
  origine: "reconnaissance voie 2 — presence de mots-cles precis sur Anträge / Lohn-Monat (Vorschuss, Pruefassistent) sans dependre du decoupage bouton",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    const navAn = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(navAn.ok, "Anträge atteint");
    if (navAn.ok) {
      await o.attendre(2000);
      const texte = await page.evaluate(TEXTE_COMPLET);
      o.mesure("antraege_texte_longueur", texte.length);
      o.mesure("antraege_vorschuss_mot", /Vorschuss/i.test(texte));
      o.mesure("antraege_sonstige_mot", /Sonstige/i.test(texte));
      o.mesure("antraege_texte_fin", texte.replace(/\s+/g, " ").slice(-1500));
    }

    const navLm = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navLm.ok, "Lohn-Monat atteint");
    if (navLm.ok) {
      await o.attendre(2000);
      const texte2 = await page.evaluate(TEXTE_COMPLET);
      o.mesure("lohnmonat_texte_longueur", texte2.length);
      o.mesure("lohnmonat_pruefassistent_mot", /Pr[üu]fassistent/i.test(texte2));
      o.mesure("lohnmonat_abzuege_mot", /Abz[üu]ge/i.test(texte2));
      o.mesure("lohnmonat_texte_fin", texte2.replace(/\s+/g, " ").slice(-1500));
    }

    o.ok(true, "recherche mots-cles terminee");
  },
};
