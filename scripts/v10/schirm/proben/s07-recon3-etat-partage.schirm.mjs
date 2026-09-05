import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s07-recon3-etat-partage",
  braucht: "sitzung",
  origine: "recon voie1 — etat du sol partage (autres voies actives) avant semis minimal",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, "Wochenplan atteint");
    if (navW.ok) {
      await o.attendre(2500);
      const blocks = await page.evaluate(() => {
        return [...document.querySelectorAll(".bcard.k2, .k2")].map(k => ({
          nom: (k.querySelector(".k2-name")?.value) || (k.querySelector(".k2-name-label")?.parentElement?.innerText) || null,
          txt: (k.innerText || "").replace(/\s+/g, " ").slice(0, 2000),
        }));
      });
      o.mesure("kw37_blocks", blocks);
    }

    const navL = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navL.ok, "Lohn-Monat atteint");
    if (navL.ok) {
      await o.attendre(2200);
      const txt = await page.evaluate(() => (document.body.innerText || "").replace(/\n+/g, " | ").slice(0, 3000));
      o.mesure("lohnmonat_texte", txt);
    }

    const navB = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
    o.ok(navB.ok, "Bestätigungen atteint");
    if (navB.ok) {
      await o.attendre(2000);
      const txt = await page.evaluate(() => (document.body.innerText || "").replace(/\n+/g, " | ").slice(0, 3000));
      o.mesure("bestaetigungen_texte", txt);
    }
    o.ok(true, "recon3 terminee");
  },
};
