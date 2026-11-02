import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s25-diag-qui",
  braucht: "sitzung",
  origine: "diagnostic voie1 — qui porte réellement les Anträge 25-26.09/26-27.09 après le passage precedent",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(nav.ok, "Anträge atteint");
    await o.attendre(1500);
    const lignes = await page.evaluate(() => [...document.querySelectorAll(".antrag-row")]
      .map((r) => (r.innerText || "").replace(/\s+/g, " "))
      .filter((t) => /Dumitru|Barbu/i.test(t)));
    o.mesure("diag_lignes_dumitru_barbu", lignes);

    // Options du select mitarbeiter autour de l'index 78-86, plus recherche
    // exhaustive de toute option contenant "Ionu".
    const ouvrir = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Abwesenheit erfassen/i.test(x.innerText || ""));
      if (b) { b.click(); return true; }
      return false;
    });
    await o.attendre(800);
    const options = await page.evaluate(() => {
      const sel = document.querySelector(".tel-form select");
      if (!sel) return null;
      return [...sel.options].map((op, i) => ({ i, t: op.textContent, v: op.value }));
    });
    const ionutOptions = options ? options.filter((x) => /Ionu/i.test(x.t)) : null;
    o.mesure("diag_ouvrir_form", ouvrir);
    o.mesure("diag_toutes_options_ionut", ionutOptions);
    o.mesure("diag_total_options", options ? options.length : null);
  },
};
