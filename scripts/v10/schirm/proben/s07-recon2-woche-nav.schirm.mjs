import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s07-recon2-woche-nav",
  braucht: "sitzung",
  origine: "recon voie1 — navigation semaine Wochenplan, avant semis",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");
    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, "Wochenplan atteint");
    if (!navW.ok) return;
    await o.attendre(2000);
    const dump = await page.evaluate(() => {
      const top = document.querySelector("main") || document.body;
      // find nodes with ‹ or › text near top
      const cands = [...top.querySelectorAll("div,header,section")].filter(d => {
        const t = (d.innerText || "");
        return t.includes("‹") && t.includes("›") && t.length < 200;
      });
      return {
        candidats: cands.slice(0, 5).map(d => ({ cls: d.className, txt: d.innerText, html: d.outerHTML.slice(0, 1500) })),
        premiereLigneCorps: (document.body.innerText || "").split("\n").slice(0, 40),
      };
    });
    o.mesure("woche_nav_dump", dump);
    // Also grab BS-KETTE presence anywhere on the current week.
    const kw = await page.evaluate(() => (document.body.innerText || "").match(/KW\s?\d{1,2}/g));
    o.mesure("kw_labels_vus", kw);
    const bsPresent = await page.evaluate(() => (document.body.innerText || "").includes("BS-KETTE"));
    o.mesure("bs_kette_present", bsPresent);
    o.ok(true, "recon2 terminee");
  },
};
