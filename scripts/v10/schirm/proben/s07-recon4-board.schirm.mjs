import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s07-recon4-board",
  braucht: "sitzung",
  origine: "recon voie1 — contenu reel du board KW37",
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
      const dump = await page.evaluate(() => {
        const main = document.querySelector("main") || document.body;
        const txt = (main.innerText || "").replace(/\n{2,}/g, "\n");
        return txt.slice(0, 6000);
      });
      o.mesure("board_texte", dump);
      const kastenNamen = await page.evaluate(() => {
        return [...document.querySelectorAll("input.k2-name")].map(i => i.value);
      });
      o.mesure("kasten_noms", kastenNamen);
    }
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/voie1-recon-wochenplan.png", fullPage: true }).catch(()=>{});
    o.ok(true, "recon4 terminee");
  },
};
