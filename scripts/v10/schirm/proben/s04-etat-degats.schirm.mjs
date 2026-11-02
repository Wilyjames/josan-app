import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s04-etat-degats",
  braucht: "sitzung",
  origine: "S04 — constat precis des degats sur le Kasten (nom Baustelle change par erreur) avant reparation",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(2500);
    const dump = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
    o.mesure("s04_degats_dump_complet", dump);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04-degats-wochenplan.png", fullPage: true }).catch(() => {});
  },
};
