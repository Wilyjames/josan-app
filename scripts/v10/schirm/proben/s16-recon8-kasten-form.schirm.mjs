import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const snap = (page) => page.evaluate(() => {
  const nav = document.querySelector(".side-nav");
  if (nav) nav.style.display = "none";
  const inputs = [...document.querySelectorAll("input, textarea, select")]
    .map((x, i) => ({ i, tag: x.tagName, type: x.type, placeholder: x.placeholder, value: x.value, name: x.name }));
  const buttons = [...new Set([...document.querySelectorAll("button")].map((b) => (b.innerText||"").replace(/\s+/g," ").trim()).filter(Boolean))];
  const texte = (document.body.innerText||"").replace(/\s+/g," ").trim().slice(0,2500);
  if (nav) nav.style.display = "";
  return { inputs, buttons, texte };
});

export const probe = {
  nom: "s16-recon8-kasten-form",
  braucht: "sitzung",
  origine: "reconnaissance voie2 — formulaire de creation d'un Kasten (Baustelle) au Wochenplan",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    await naviZu(page, o, "PLANUNG", "Wochenplan");
    await o.attendre(1500);

    const clic = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => !x.closest(".side-nav") && (x.innerText||"").trim() === "Baustelle");
      if (b) { b.click(); return true; }
      return false;
    });
    o.mesure("r8_clic_baustelle", clic);
    await o.attendre(1200);
    o.mesure("r8_apres_clic", await snap(page));

    o.ok(clic, "bouton « Baustelle » du Wochenplan clique");
  },
};
