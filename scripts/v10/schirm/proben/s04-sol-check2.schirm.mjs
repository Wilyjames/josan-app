// ============================================================
//  05.09.2026 — voie1 · S04/S05/S06 — verification ciblee du sol :
//  le Kasten BS-KETTE-NORD porte-t-il deja Donnerstag 10.09 et
//  Freitag 11.09 avec des Schichten pour Marek/Ali/Hasan/Piotr,
//  et sont-elles deja bestaetigt ?
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export const probe = {
  nom: "s04-sol-check2",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md — verification ciblee Do/Fr avant S04/S05/S06",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `ecran Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(2000);

    // Cherche la carte du Donnerstag 10.09 dans le Kasten BS-KETTE-NORD.
    const do10 = await page.evaluate(() => {
      const body = document.body.innerText || "";
      const i = body.indexOf("10");
      return body.replace(/\s+/g, " ").slice(0, 8000);
    });
    o.mesure("s04_sol_full_dump_apres_nord", do10.slice(0, 6000));

    const navB = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
    o.ok(navB.ok, `ecran Bestaetigungen atteint${navB.ok ? "" : ` — ${navB.grund}`}`);
    await o.attendre(2000);
    const bo = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 4000));
    o.mesure("s04_sol_bestaetigung_dump", bo);

    const navD = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.ok(navD.ok, `ecran Durchfuehrung atteint${navD.ok ? "" : ` — ${navD.grund}`}`);
    await o.attendre(2000);
    const du = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 4000));
    o.mesure("s04_sol_durchfuehrung_dump", du);
  },
};
