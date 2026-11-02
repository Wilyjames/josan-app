import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s16-semis2-verifier-etat",
  braucht: "sitzung",
  origine: "verifier si le clic precedent (5 jours) a laisse un residu au rechargement",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, "Wochenplan atteint");
    await o.attendre(1800);

    const etat = await page.evaluate(() => {
      const navEl = document.querySelector(".side-nav");
      if (navEl) navEl.style.display = "none";
      const texte = (document.body.innerText||"").replace(/\s+/g," ").trim();
      const inputs = [...document.querySelectorAll("input[type=text], input:not([type])")]
        .filter((x) => !x.closest(".side-nav"))
        .map((x) => ({ placeholder: x.placeholder, value: x.value }));
      if (navEl) navEl.style.display = "";
      return { bs_kette_present: /BS-KETTE/.test(texte), textFragment: texte.slice(0, 1500), inputs };
    });
    o.mesure("s2_etat", etat);
    o.ok(true, "etat releve");
  },
};
