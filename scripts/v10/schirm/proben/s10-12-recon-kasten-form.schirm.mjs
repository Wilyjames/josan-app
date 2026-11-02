// 05.09.2026 — voie1, lot S10-S12 · recon du formulaire de creation de
// Kasten (Wochenplan) pour semer des Ist-Zeiten precises (Hasan 36h, Piotr
// 54h, Ali 162h + 1 Ausfallschicht). Lecture seule + un clic d'ouverture.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s10-12-recon-kasten-form",
  braucht: "sitzung",
  origine: "recon voie1 lot S10-S12 avant semis Ist-Zeiten",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, "Wochenplan atteint");
    if (!navW.ok) return;
    await o.attendre(2200);

    const entete = await page.evaluate(() => (document.body.innerText || "").slice(0, 600));
    o.mesure("entete_semaine", entete);

    const boutons = await page.evaluate(() => [...document.querySelectorAll("button")]
      .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
    o.mesure("wochenplan_boutons", boutons.slice(0, 60));

    // Cherche le Kasten BS-KETTE-NORD deja pose et l'ouvre (comme s07).
    const ouvert = await page.evaluate(() => {
      const feuilles = [...document.querySelectorAll("*")].filter((el) =>
        el.children.length === 0 && (el.textContent || "").trim() === "BS-KETTE-NORD");
      if (!feuilles.length) return { trouve: false };
      feuilles[0].click();
      return { trouve: true, n: feuilles.length };
    });
    o.mesure("ouverture_kasten_nord", ouvert);
    await o.attendre(1500);

    const panneau = await page.evaluate(() => {
      const body = document.body.innerText || "";
      const tables = document.querySelectorAll("table.k2-team").length;
      const inputs = [...document.querySelectorAll("input, select")].map((el) => ({
        tag: el.tagName, type: el.type, cls: el.className, name: el.name, value: el.value,
      })).slice(0, 60);
      return { tables, texte: body.slice(0, 2500), inputs };
    });
    o.mesure("panneau_kasten_ouvert", panneau);

    // Cherche un bouton de creation d'un NOUVEAU Kasten (pas celui deja pose).
    const creationBtn = await page.evaluate(() => [...document.querySelectorAll("button")]
      .map((b) => (b.innerText || "").trim())
      .filter((t) => /baustelle|kasten|neu|hinzuf|\+/i.test(t)));
    o.mesure("boutons_creation_candidats", [...new Set(creationBtn)]);

    o.ok(true, "recon kasten form terminee");
  },
};
