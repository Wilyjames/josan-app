import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s25-27-36-voie2-diag",
  braucht: "sitzung",
  origine: "diagnostic voie2 — etat reel de Stammdaten et Urlaub-Verwaltung apres le passage precedent",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(nav.ok, "Stammdaten atteint");
    if (nav.ok) {
      await o.attendre(1500);
      const noms = await page.evaluate(() => [...document.querySelectorAll("table.tbl-karten tbody tr td input.inp.cell")]
        .filter((_, i, arr) => true)
        .map((el) => el.value));
      o.mesure("diag_toutes_les_valeurs_premiere_colonne", noms.length);
      const tousLesNoms = await page.evaluate(() => [...document.querySelectorAll("table.tbl-karten tbody tr")]
        .map((tr) => { const inp = tr.querySelector("td input.inp.cell"); return inp ? inp.value : null; }));
      o.mesure("diag_noms_colonne1", tousLesNoms);
      const cherche = ["Ionuț Barbu", "Ionut Barbu", "Yusuf Demir", "Adem K"];
      const corpsBrut = await page.evaluate(() => (document.querySelector("main.main") || document.body).innerText);
      o.mesure("diag_presence_texte_brut", Object.fromEntries(cherche.map((c) => [c, corpsBrut.includes(c)])));
    }

    const navU = await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
    o.ok(navU.ok, "Urlaub-Verwaltung atteint");
    if (navU.ok) {
      await o.attendre(1500);
      const corps = await page.evaluate(() => (document.querySelector("main.main") || document.body).innerText.replace(/\s+/g, " "));
      o.mesure("diag_urlaubverw_corps_complet", corps.slice(0, 3000));
    }
  },
};
