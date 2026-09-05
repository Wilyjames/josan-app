// RECON JETABLE — etat actuel de STEUERUNG > Kosten & Erloese (Baustellen) :
// quelles cartes .bst-card existent, avec quel Erloes/heures, pour choisir la
// cible du passage de confirmation S16 sans perturber le sol partage.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s16-recon-rowsb",
  braucht: "sitzung",
  origine: "RECON jetable",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    if (!maison.ok) { o.ok(false, "session"); return; }
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const nav = await naviZu(page, o, "STEUERUNG", "Kosten & Erlöse");
    o.ok(nav.ok, `Kosten & Erlöse atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(2200);
    const dump = await page.evaluate(() => {
      const cartes = [...document.querySelectorAll(".bst-card")].map((c) => ({
        titre: ((c.querySelector(".bst-h .b") || {}).textContent || "").trim(),
        entete: (c.querySelector(".bst-h") || {}).innerText || "",
        rechnrValeur: (c.querySelector('input[style*="130"]') || c.querySelector(".bst-r input") || {}).value || null,
      }));
      const kpis = (document.querySelector(".kpis") || {}).innerText || null;
      return { total: cartes.length, cartes: cartes.slice(0, 20), kpis };
    });
    o.mesure("recon_rowsb", dump);
    o.ok(true, "recon jouee");
  },
};
