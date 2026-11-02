// Verifie la presence des elements d'ecran precis dont S06-S10 ont besoin :
// Sonstige Antraege/Vorschuss (S10), Pruefassistent + Abzuege (S08/S10),
// Nachweis/AZK (S07), Koordination (S06), Projekte&Nachtraege (S06).
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const BOUTONS = `[...document.querySelectorAll("button, [role=tab], .tab")].filter(b=>b.getBoundingClientRect().width>0).map(b=>(b.innerText||"").replace(/\\s+/g," ").trim()).filter(Boolean).slice(0,60)`;

export const probe = {
  nom: "s06-recon6-ecrans-cibles",
  braucht: "sitzung",
  origine: "reconnaissance voie 2 — ecrans precis requis par S06-S10 (Vorschuss, Pruefassistent, AZK, Koordination, Nachtraege)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    // Anträge : chercher l'onglet Sonstige/Vorschuss
    const navAn = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(navAn.ok, "Anträge atteint");
    if (navAn.ok) {
      await o.attendre(1800);
      o.mesure("antraege_boutons", await page.evaluate(BOUTONS));
      const clicSonst = await klickText(page, "Sonstige") || await klickText(page, "Sonstige Anträge");
      o.mesure("clic_sonstige_antraege", clicSonst);
      if (clicSonst) {
        await o.attendre(1500);
        o.mesure("sonstige_antraege_boutons", await page.evaluate(BOUTONS));
        o.mesure("vorschuss_mot_present", await page.evaluate(() => /Vorschuss/i.test(document.body.innerText || "")));
      }
    }

    // Lohn-Monat : Prüfassistent, Abzüge
    const navLm = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navLm.ok, "Lohn-Monat atteint");
    if (navLm.ok) {
      await o.attendre(1800);
      o.mesure("lohnmonat_boutons", await page.evaluate(BOUTONS));
      o.mesure("pruefassistent_present", await page.evaluate(() => /Pr[üu]fassistent/i.test(document.body.innerText || "")));
    }
    const navAbz = await naviZu(page, o, "VERWALTUNG", "Lohnabrechnungen");
    o.mesure("nav_lohnabrechnungen", navAbz);

    // Koordination
    const navKo = await naviZu(page, o, "KOORDINATION", "Koordination");
    o.ok(navKo.ok, "Koordination atteint");
    if (navKo.ok) {
      await o.attendre(1500);
      o.mesure("koordination_boutons", await page.evaluate(BOUTONS));
    }

    // Projekte & Nachträge
    const navPr = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
    o.ok(navPr.ok, "Projekte & Nachträge atteint");
    if (navPr.ok) {
      await o.attendre(1500);
      o.mesure("nachtraege_boutons", await page.evaluate(BOUTONS));
    }

    o.ok(true, "recon ecrans cibles terminee");
  },
};
