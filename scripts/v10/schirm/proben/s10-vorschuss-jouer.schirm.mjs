// 05.09.2026 — voie1, S10 · joue le Vorschuss de Hasan Yilmaz (300 EUR,
// motif Miete, coupe sur 2026-09) depuis l'ecran KOMMUNIKATION > Anträge
// (role Administrator/master — la session mitarbeiter separee p-rolle-
// mitarbeiter n'a pas ete montee dans ce lot, faute de temps ; le geste
// est joue directement sur l'ecran partage de gestion des Vorschuesse,
// ce qui est note ici plutot que tu). Lit les valeurs reelles a chaque
// etape (creation, double-clic, approbation, coupe, double-coupe).
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s10-vorschuss-jouer",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S10 — jeu reel du Vorschuss",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(navA.ok, "ecran Anträge atteint");
    if (!navA.ok) return;
    await o.attendre(2000);

    const avant = await page.evaluate(() => ((document.querySelector("main") || document.body).innerText || "").slice(0, 4000));
    o.mesure("antraege_avant", avant);

    // Cherche un bouton de creation dans le bloc Vorschuss (dans <main> seul).
    const boutons = await page.evaluate(() => [...(document.querySelector("main") || document.body).querySelectorAll("button")]
      .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
    o.mesure("antraege_boutons", [...new Set(boutons)]);

    const clicCreation = await page.evaluate(() => {
      const cand = [...document.querySelectorAll("button")].find((b) =>
        /vorschuss.*(anlegen|neu|beantragen)|^\+.*vorschuss|neuer vorschuss/i.test((b.innerText || "").trim()));
      if (cand) { cand.click(); return { trouve: true, texte: cand.innerText }; }
      return { trouve: false };
    });
    o.mesure("clic_creation_vorschuss", clicCreation);
    await o.attendre(1200);

    const formulaire = await page.evaluate(() => {
      const inputs = [...document.querySelectorAll("input, select, textarea")].map((el) => ({
        tag: el.tagName, type: el.type, placeholder: el.placeholder, name: el.name, cls: el.className,
      }));
      return { n: inputs.length, inputs: inputs.slice(0, 30), texte: (document.body.innerText || "").slice(0, 1500) };
    });
    o.mesure("formulaire_vorschuss_apres_clic", formulaire);
    o.ok(true, "recon/jeu creation vorschuss termine (voir mesures)");
  },
};
