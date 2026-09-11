import { texte, warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
async function projektOuvrirParNom(page, nomPartiel) {
  return page.evaluate((nomPartiel) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const items = [...document.querySelectorAll(".kf-item.klickbar")];
    const el = items.find((e) => n(e.innerText).includes(nomPartiel));
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, nomPartiel);
}
export const probe = {
  nom: "rz-diag-pm2",
  braucht: "sitzung",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectée");
    if (!maison.ok) return;
    await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
    await warten(1000);
    await projektOuvrirParNom(page, "VT2609-B04");
    await warten(1000);
    const t = await texte(page);
    const idx = t.search(/NACHTR[ÄA]GE\s*\(/);
    o.mesure("autour_nachtraege", t.slice(Math.max(0, idx - 20), idx + 900));
    const boutons = await page.evaluate(() => [...document.querySelectorAll("button")]
      .map((b) => (b.innerText || "").trim()).filter(Boolean));
    o.mesure("tous_les_boutons", boutons);
    await page.screenshot({ path: "v10-diag-pm2-b04-detail.jpeg" });
    o.ok(true, "diag2 fini");
  },
};
