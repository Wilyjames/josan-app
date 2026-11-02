import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s07-verif-apres-semis",
  braucht: "sitzung",
  origine: "verif voie1 apres semis des noms (crash console constate) — l'ecriture a-t-elle tenu ?",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");
    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, "Wochenplan atteint");
    if (!navW.ok) return;
    await o.attendre(2500);
    const txt = await page.evaluate(() => (document.querySelector("main") || document.body).innerText.slice(0, 6000));
    o.mesure("board_apres_reload", txt);
    const noms = await page.evaluate(() => {
      const c = document.body.innerText || "";
      return { Ali: (c.match(/Ali Demir/g) || []).length, Marek: (c.match(/Marek Nowak/g) || []).length,
        Hasan: (c.match(/Hasan Yilmaz/g) || []).length, Piotr: (c.match(/Piotr Kowal/g) || []).length };
    });
    o.mesure("comptage_noms", noms);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/voie1-apres-semis.png", fullPage: true }).catch(()=>{});
    o.ok(true, "verif terminee");
  },
};
