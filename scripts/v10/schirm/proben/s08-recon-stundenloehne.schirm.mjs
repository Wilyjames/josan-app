import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s08-recon-stundenloehne",
  braucht: "sitzung",
  origine: "recon voie1 (lecture seule) — Stundenloehne + Lohn-Monat + Pruefassistent, apres l'incident Wochenplan",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    const navS = await naviZu(page, o, "VERWALTUNG", "Stundenlöhne");
    o.ok(navS.ok, "Stundenloehne atteint");
    if (navS.ok) {
      await o.attendre(2000);
      const lignes = await page.evaluate(() => {
        const noms = ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal", "Elena Marin", "Ionut Rusu", "Sabine Klar"];
        const out = {};
        for (const n of noms) {
          const tr = [...document.querySelectorAll("table.tbl.loehne tbody tr")].find(r => (r.cells[0]?.textContent || "").trim().startsWith(n));
          if (!tr) { out[n] = null; continue; }
          out[n] = {
            vertrag: tr.querySelector("select.w-vertrag")?.value,
            stkl: tr.querySelector("select.stkl")?.value,
            std: tr.cells[3]?.querySelector("input")?.value,
          };
        }
        return out;
      });
      o.mesure("stundenloehne_lignes", lignes);
    }

    const navL = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navL.ok, "Lohn-Monat atteint");
    if (navL.ok) {
      await o.attendre(2200);
      const contenu = await page.evaluate(() => {
        const main = document.querySelector("main") || document.body;
        const t = main.innerText || "";
        return {
          keineEinsaetze: /Keine Einsätze/.test(t),
          pruefassistentPresent: /Pr[üu]fassistent/i.test(t),
          extraitMontantsCourt: t.slice(0, 2500),
        };
      });
      o.mesure("lohnmonat_contenu", contenu);
    }
    o.ok(true, "recon stundenloehne terminee");
  },
};
