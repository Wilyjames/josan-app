import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";
const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
export const probe = {
  nom: "s44-diag-verif-207",
  braucht: "sitzung",
  origine: "diagnostic — le vehicule P-FZ-HAN-JS-207 a-t-il ete cree ? (rechargement complet, recherche)",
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
    const c = await corps(page);
    const mCompte = c.match(/FAHRZEUGE\s*\((\d+)\)/);
    o.mesure("compte_fahrzeuge", mCompte ? mCompte[1] : null);
    o.mesure("contient_207", c.includes("P-FZ-HAN-JS-207"));
    // Utilise le champ de recherche 🔎 si present pour filtrer directement.
    const rechercheOk = await page.evaluate((terme) => {
      const inp = document.querySelector("input[type=search], input[placeholder*=uch]");
      if (!inp) return "champ_absent";
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, terme);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      return "ok";
    }, "P-FZ-HAN-JS-207");
    o.mesure("recherche_tentative", rechercheOk);
    await o.attendre(1000);
    const c2 = await corps(page);
    o.mesure("corps_apres_recherche", c2.slice(0, 600));
    o.mesure("contient_207_apres_recherche", c2.includes("P-FZ-HAN-JS-207"));
  },
};
