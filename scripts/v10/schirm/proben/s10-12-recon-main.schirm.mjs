import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s10-12-recon-main",
  braucht: "sitzung",
  origine: "recon voie1 lot S10-S12 — contenu de main, pas de la sidebar",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");
    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, "Wochenplan atteint");
    if (!navW.ok) return;
    await o.attendre(2500);
    const semaine = await page.evaluate(() => {
      const sel = document.querySelector('select[aria-label="Woche wählen"], select[title="Woche wählen"]');
      if (!sel) return { trouve: false, motif: "select Woche wählen introuvable" };
      const opt = [...sel.options].find((o) => /KW\s?37\s?·\s?07\.09-13\.09\.26/.test(o.textContent || ""));
      if (!opt) return { trouve: false, motif: "option KW37 introuvable", options: [...sel.options].map(o=>o.textContent) };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { trouve: true, value: opt.value };
    });
    o.mesure("semaine_select_kw37", semaine);
    await o.attendre(2000);
    const info = await page.evaluate(() => {
      const main = document.querySelector("main") || document.body;
      const texte = (main.innerText || "").slice(0, 3000);
      const bsKette = [...document.querySelectorAll("*")].filter((el) =>
        el.children.length === 0 && /BS-KETTE/.test((el.textContent || "").trim()))
        .map((el) => el.textContent.trim());
      return { texte, bsKette };
    });
    o.mesure("main_texte", info.texte);
    o.mesure("bsKette_feuilles", info.bsKette);
    o.ok(true, "recon main terminee");
  },
};
