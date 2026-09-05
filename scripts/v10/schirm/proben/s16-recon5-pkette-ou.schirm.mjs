import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s16-recon5-pkette-ou",
  braucht: "sitzung",
  origine: "reconnaissance voie2 — localiser P-KETTE et les onglets de Stammdaten",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    await o.attendre(1500);

    const onglets = await page.evaluate(() => {
      const nav = document.querySelector(".side-nav");
      if (nav) nav.style.display = "none";
      // chercher des boutons/tabs visibles distincts des side-grp
      const boutons = [...document.querySelectorAll("button, [role=tab], .tab")]
        .filter((b) => !b.closest(".side-nav"))
        .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim())
        .filter(Boolean);
      const uniq = [...new Set(boutons)];
      const texte = (document.body.innerText || "").replace(/\s+/g, " ");
      if (nav) nav.style.display = "";
      const idx = texte.indexOf("P-KETTE");
      const idxAli = texte.indexOf("Ali Demir");
      return {
        boutonsUniques: uniq.slice(0, 80),
        textLen: texte.length,
        pKetteContexte: idx >= 0 ? texte.slice(Math.max(0, idx - 150), idx + 150) : null,
        aliContexte: idxAli >= 0 ? texte.slice(Math.max(0, idxAli - 150), idxAli + 150) : null,
      };
    });
    o.mesure("r5_onglets", onglets);
    o.ok(true, "recon5 terminee");
  },
};
