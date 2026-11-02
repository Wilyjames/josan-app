import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s10-verif-hasan",
  braucht: "sitzung",
  origine: "verification precise du semis Hasan Yilmaz sur BS-KETTE-NORD KW37",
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
    await page.evaluate(() => {
      const sel = document.querySelector('select[aria-label="Woche wählen"], select[title="Woche wählen"]');
      const opt = sel && [...sel.options].find((o) => /KW\s?37/.test(o.textContent || ""));
      if (opt) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, opt.value);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
    await o.attendre(2000);
    const ouvert = await page.evaluate(() => {
      const feuilles = [...document.querySelectorAll("*")].filter((el) =>
        el.children.length === 0 && (el.textContent || "").trim() === "BS-KETTE-NORD");
      if (!feuilles.length) return { trouve: false };
      feuilles[0].click();
      return { trouve: true };
    });
    o.mesure("ouverture_kasten", ouvert);
    await o.attendre(1500);
    const detail = await page.evaluate(() => {
      const tables = [...document.querySelectorAll("table.k2-team")];
      return tables.map((tbl, i) => {
        const rows = [...tbl.querySelectorAll("tbody tr")].map((row) => {
          const funkSel = row.querySelector("select.k2-in.cell");
          const nameInp = row.querySelector("input.k2-in.cell");
          return { funk: funkSel && funkSel.value, nom: nameInp && nameInp.value };
        });
        return { table: i, rows };
      });
    });
    o.mesure("detail_5_tables", detail);
    const totalHasan = detail.reduce((n, t) => n + t.rows.filter((r) => r.nom === "Hasan Yilmaz").length, 0);
    o.mesure("total_lignes_hasan", totalHasan);
    o.ok(true, `lecture terminee, ${totalHasan} ligne(s) Hasan Yilmaz sur 5 tables`);

    // etat de la Bestaetigung / Durchfuehrung sur ce Kasten.
    const boutons = await page.evaluate(() => [...document.querySelectorAll("button")]
      .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
    o.mesure("boutons_wochenplan_apres_semis", [...new Set(boutons)].filter(b => /bestät|durchgef|LN|RE|LO/i.test(b)));
  },
};
