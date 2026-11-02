import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const DUMP = `(() => ({
  buttons: [...document.querySelectorAll("button")].filter(b=>b.getBoundingClientRect().width>0)
    .map(b=>(b.innerText||b.title||"").replace(/\\s+/g," ").trim()).filter(Boolean).slice(0,80),
  inputs: [...document.querySelectorAll("input,select,textarea")].map(i=>({tag:i.tagName,type:i.type||"",name:i.name||i.id||"",placeholder:i.placeholder||""})).slice(0,80),
  corps: (document.body.innerText||"").replace(/\\s+/g," ").slice(0,2500),
}))()`;

export const probe = {
  nom: "s06-recon2-formulaires",
  braucht: "sitzung",
  origine: "reconnaissance voie 2 — formulaires Stammdaten/Wochenplan",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.mesure("nav_stammdaten", navSt);
    if (navSt.ok) {
      await o.attendre(2000);
      o.mesure("stammdaten_dump", await page.evaluate(DUMP));
      await page.screenshot({ path: "s06-recon-stammdaten.png" });
    }

    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.mesure("nav_wochenplan", navWp);
    if (navWp.ok) {
      await o.attendre(2000);
      o.mesure("wochenplan_dump", await page.evaluate(DUMP));
      await page.screenshot({ path: "s06-recon-wochenplan.png" });
    }
    o.ok(true, "dump termine");
  },
};
