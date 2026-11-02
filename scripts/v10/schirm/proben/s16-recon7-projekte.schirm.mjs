import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const btns = (page) => page.evaluate(() => {
  const nav = document.querySelector(".side-nav");
  if (nav) nav.style.display = "none";
  const r = [...document.querySelectorAll("button")]
    .filter((b) => !b.closest(".side-nav"))
    .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (nav) nav.style.display = "";
  return [...new Set(r)];
});
const texte = (page, n=3000) => page.evaluate((n2) => {
  const nav = document.querySelector(".side-nav");
  const ancien = nav ? nav.style.display : null;
  if (nav) nav.style.display = "none";
  const t = (document.body.innerText||"").replace(/\s+/g," ").trim();
  if (nav) nav.style.display = ancien||"";
  return t.slice(0,n2);
}, n);

export const probe = {
  nom: "s16-recon7-projekte",
  braucht: "sitzung",
  origine: "reconnaissance voie2 — Projekte & Nachtraege, Kosten & Erloese : creation de chantier ?",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
    await o.attendre(1500);
    o.mesure("r7_projekte_boutons", await btns(page));
    o.mesure("r7_projekte_texte", await texte(page));

    await naviZu(page, o, "STEUERUNG", "Kosten & Erlöse");
    await o.attendre(1500);
    o.mesure("r7_kosten_boutons", await btns(page));
    o.mesure("r7_kosten_texte", await texte(page));

    o.ok(true, "recon7 terminee");
  },
};
