import { assurerAdministrator, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s16-menu-dom",
  braucht: "sitzung",
  origine: "reconnaissance voie2 — comprendre la structure DOM du menu",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const structure = await page.evaluate(() => {
      const groupes = [...document.querySelectorAll(".side-grp-h")];
      return groupes.map((h) => {
        const sib = h.nextElementSibling;
        const items = sib ? [...sib.querySelectorAll("button")] : [];
        return {
          nom: (h.innerText || "").replace(/\s+/g, " ").trim(),
          sibClass: sib ? sib.className : null,
          sibStyle: sib ? sib.getAttribute("style") : null,
          sibDisplay: sib ? getComputedStyle(sib).display : null,
          itemsCount: items.length,
          itemsVisibles: items.filter((b) => b.getClientRects().length > 0 && b.offsetParent !== null).length,
        };
      });
    });
    o.mesure("s16_structure_groupes", structure);

    // Ouvrir un seul groupe (STATISTIK) et relire les items filtres par offsetParent
    const ouvert = await page.evaluate(() => {
      const h = [...document.querySelectorAll(".side-grp-h")]
        .find((b) => (b.innerText || "").toUpperCase().includes("STATISTIK"));
      if (!h) return false;
      h.scrollIntoView({ block: "center" });
      h.click();
      return true;
    });
    await o.attendre(700);
    const apres = await page.evaluate(() => {
      const groupes = [...document.querySelectorAll(".side-grp-h")];
      return groupes.map((h) => {
        const sib = h.nextElementSibling;
        const items = sib ? [...sib.querySelectorAll("button")] : [];
        return {
          nom: (h.innerText || "").replace(/\s+/g, " ").trim(),
          itemsVisibles: items.filter((b) => b.offsetParent !== null).length,
          libellesVisibles: items.filter((b) => b.offsetParent !== null).map((b) => (b.innerText || "").trim()).slice(0, 40),
        };
      });
    });
    o.mesure("s16_apres_ouverture_statistik", apres);
    o.ok(ouvert, "groupe STATISTIK ouvert pour l'essai");
  },
};
