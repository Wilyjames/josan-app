// 05.09.2026 — voie4 · diagnostic rapide : combien de cartes BS-KETTE-NORD
// vivent sur la semaine affichee par defaut, et leur contenu (pour reperer
// un doublon cree par erreur pendant la confirmation).
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s01-voie4-diag-doublon",
  braucht: "sitzung",
  origine: "diagnostic voie4 — doublon BS-KETTE-NORD",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, "Wochenplan atteint");
    if (!nav.ok) return;
    await o.attendre(2500);
    const semaine = await page.evaluate(() => (document.body.innerText.match(/KW\s?\d{1,2}[^0-9]{0,20}\d{2}\.\d{2}\.2026/) || [])[0] || null);
    const cartes = await page.evaluate(() => [...document.querySelectorAll(".wm-card")]
      .filter((c) => (c.innerText || "").includes("BS-KETTE-NORD"))
      .map((c) => (c.innerText || "").replace(/\s+/g, " ").slice(0, 200)));
    o.mesure("diag_semaine_affichee", semaine);
    o.mesure("diag_cartes_bs_kette_nord", cartes);
    o.mesure("diag_nb_cartes", cartes.length);
    o.ok(cartes.length <= 1, `au plus une carte BS-KETTE-NORD sur cette semaine (lu : ${cartes.length})`);
  },
};
