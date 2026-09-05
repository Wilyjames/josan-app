import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const texteEcran = (page, n=3000) => page.evaluate((n2) => {
  const nav = document.querySelector(".side-nav");
  const ancien = nav ? nav.style.display : null;
  if (nav) nav.style.display = "none";
  const t = (document.body.innerText||"").replace(/\s+/g," ").trim();
  if (nav) nav.style.display = ancien||"";
  return t.slice(0, n2);
}, n);

export const probe = {
  nom: "s16-etat-partage",
  braucht: "sitzung",
  origine: "etat courant du sol partage BS-KETTE-NORD (seme par une autre voie), avant de jouer S16/S17/S18",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    await naviZu(page, o, "STEUERUNG", "Kosten & Erlöse");
    await o.attendre(1500);
    o.mesure("etat_kosten_erloese", await texteEcran(page, 2500));

    await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
    await o.attendre(1500);
    o.mesure("etat_rentabilitaet", await texteEcran(page, 2500));

    await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    await o.attendre(1500);
    o.mesure("etat_verlauf", await texteEcran(page, 3000));

    o.ok(true, "etat du sol partage releve");
  },
};
