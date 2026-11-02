import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";
const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
export const probe = {
  nom: "s44-diag-fahrzeugliste",
  braucht: "sitzung",
  origine: "diagnostic — tous les boutons de FUHRPARK > Fahrzeugliste, sans troncature",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const roleFuhrpark = await profilWechseln(page, o, "Fuhrpark");
    o.ok(roleFuhrpark.ok, `role Fuhrpark${roleFuhrpark.ok ? "" : ` — ${roleFuhrpark.grund}`}`);
    if (!roleFuhrpark.ok) return;
    const nav = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(nav.ok, `Fahrzeugliste${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(1500);
    o.mesure("tous_boutons", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean)));
    o.mesure("corps_complet", (await corps(page)).slice(0, 2000));
  },
};
