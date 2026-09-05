import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s04-play2",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S04 — recherche du selecteur de semaine sur Durchfuehrung",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    const nav2 = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.ok(nav2.ok, `Durchfuehrung atteint${nav2.ok ? "" : ` — ${nav2.grund}`}`);
    await o.attendre(2000);

    const full = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
    o.mesure("s04_durchfuehrung_full_len", full.length);
    o.mesure("s04_durchfuehrung_full_tail", full.slice(1500, 5000));

    const inputs = await page.evaluate(() => [...document.querySelectorAll("input")].map((i) => ({ type: i.type, value: i.value, name: i.name, cls: i.className })).slice(0, 30));
    o.mesure("s04_durchfuehrung_inputs", inputs);

    const boutonsTous = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean));
    o.mesure("s04_durchfuehrung_boutons_tous", boutonsTous);

    // Clique "Alle" pour voir si une semaine apparait.
    const clicAlle = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Alle");
      if (b) { b.click(); return true; }
      return false;
    });
    o.mesure("s04_clic_alle", clicAlle);
    await o.attendre(1500);
    const apresAlle = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(1500, 5500));
    o.mesure("s04_apres_alle", apresAlle);
  },
};
