import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const DUMP = `(() => ({
  buttons: [...document.querySelectorAll("button")].filter(b=>b.getBoundingClientRect().width>0)
    .map(b=>(b.innerText||b.title||"").replace(/\\s+/g," ").trim()).filter(Boolean).slice(0,100),
  inputs: [...document.querySelectorAll("input,select,textarea")].map(i=>({tag:i.tagName,type:i.type||"",name:i.name||i.id||"",placeholder:i.placeholder||"",label: (i.closest("label")||{}).innerText||""})).slice(0,100),
  corps: (document.body.innerText||"").replace(/\\s+/g," ").slice(0,1500),
}))()`;

export const probe = {
  nom: "s06-recon4-neuer-ma",
  braucht: "sitzung",
  origine: "reconnaissance voie 2 — formulaire de creation d'un Mitarbeiter (Stammdaten)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, "Stammdaten atteint");
    if (!navSt.ok) return;
    await o.attendre(2000);
    o.mesure("stammdaten_avant", await page.evaluate(DUMP));

    const clicNeu = await klickText(page, "Neuer Mitarbeiter")
      || await klickText(page, "+ Mitarbeiter")
      || await klickText(page, "Mitarbeiter anlegen")
      || await klickText(page, "＋ Mitarbeiter");
    o.mesure("clic_neuer_mitarbeiter", clicNeu);
    if (clicNeu) {
      await o.attendre(1500);
      o.mesure("formulaire_neuer_ma", await page.evaluate(DUMP));
    }
    o.ok(true, "reconnaissance formulaire terminee");
  },
};
