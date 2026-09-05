import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s16-recon4-selectors",
  braucht: "sitzung",
  origine: "reconnaissance voie2 — trouver le conteneur de contenu (hors sidebar)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    await o.attendre(1500);

    const info = await page.evaluate(() => {
      const nav = document.querySelector(".side-nav");
      // liste les enfants directs du body / du conteneur racine
      const app = document.querySelector("#root") || document.body;
      const enfants = [...app.children].map((c) => ({
        tag: c.tagName, cls: c.className, id: c.id,
        estNav: c.classList && c.classList.contains("side-nav"),
        textLen: (c.innerText || "").length,
      }));
      return { enfants, bodyChildren: [...document.body.children].map((c) => c.tagName + "." + c.className) };
    });
    o.mesure("r4_structure", info);

    // Texte SANS sidebar, en cachant visuellement .side-nav (visibility ne
    // supprime pas le texte d'innerText si display reste ; on utilise display:none).
    const texte = await page.evaluate(() => {
      const nav = document.querySelector(".side-nav");
      const ancien = nav ? nav.style.display : null;
      if (nav) nav.style.display = "none";
      const t = (document.body.innerText || "").replace(/\s+/g, " ").trim();
      if (nav) nav.style.display = ancien || "";
      return t;
    });
    o.mesure("r4_texte_stammdaten", texte.slice(0, 2500));
    o.mesure("r4_p_kette", /P-KETTE/i.test(texte));
    o.mesure("r4_ali_demir", /Ali Demir/i.test(texte));
    o.ok(true, "recon4 terminee");
  },
};
