import { klickText } from "../../gemeinsam.mjs";

export const probe = {
  nom: "zz-voie5-diag-tiles",
  braucht: "sitzung",
  origine: "diagnostic ponctuel voie5 — pourquoi PROTOKOLL n'apparait plus apres la tuile couronne",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(1500);
    const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile")].map((t) => ({
      icone: (t.querySelector(".pw-ic") || {}).textContent || null,
      role: (t.querySelector(".pw-role") || {}).textContent || null,
      html: t.outerHTML.slice(0, 200),
    })));
    o.mesure("diag_tuiles", tuiles);
    o.ok(tuiles.length > 0, `diag : ${tuiles.length} tuiles trouvees`);

    const clic = await page.evaluate(() => {
      const tuiles2 = [...document.querySelectorAll(".pw-tile")];
      const t = tuiles2.find((b) => (b.querySelector(".pw-ic")?.textContent || "").includes("👑"));
      if (!t) return false;
      t.scrollIntoView({ block: "center" });
      t.click();
      return true;
    });
    o.mesure("diag_clic_couronne", clic);
    await o.attendre(3000);
    const groupes = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")].map((b) => b.innerText.trim()));
    o.mesure("diag_groupes_apres_clic", groupes);
    const corps = await page.evaluate(() => (document.body.innerText || "").slice(0, 800));
    o.mesure("diag_corps_apres_clic", corps);
    o.ok(groupes.some((g) => /PROTOKOLL/i.test(g)), `diag : PROTOKOLL ${groupes.some((g) => /PROTOKOLL/i.test(g)) ? "present" : "ABSENT"} — groupes lus : ${JSON.stringify(groupes)}`);
  },
};
