import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s06-recon5-stamm-boutons",
  braucht: "sitzung",
  origine: "reconnaissance voie 2 — boutons de creation sur Stammdaten (recherche cible +/neu)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, "Stammdaten atteint");
    if (!navSt.ok) return;
    await o.attendre(2000);

    const boutonsCreation = await page.evaluate(() => [...document.querySelectorAll("button")]
      .filter((b) => b.getBoundingClientRect().width > 0)
      .map((b) => (b.innerText || b.title || "").replace(/\s+/g, " ").trim())
      .filter((t) => t && /\+|neu|anlegen|hinzuf/i.test(t)));
    o.mesure("boutons_creation_stammdaten", boutonsCreation);

    const tabsOuSections = await page.evaluate(() => [...document.querySelectorAll("[role=tab], .tab, .tabs button, h1,h2,h3")]
      .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 40));
    o.mesure("tabs_sections_stammdaten", tabsOuSections);

    await page.screenshot({ path: "s06-recon5-stammdaten.png", fullPage: false });
    o.ok(true, "recherche boutons creation terminee");
  },
};
