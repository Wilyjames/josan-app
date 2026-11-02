import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";
const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
export const probe = {
  nom: "s43-verif-bestand-final",
  braucht: "sitzung",
  origine: "verification independante du Bestand P-ART-ROTLICHT apres l'Ausgabe complete",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role Material${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (!roleMat.ok) return;
    const nav = await naviZu(page, o, "PLANUNG", "Material");
    o.ok(nav.ok, `Material${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (nav.ok) {
      await o.attendre(1200);
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Bestand & Radar/i.test(x.innerText || "")); if (b) b.click(); });
      await o.attendre(1200);
      const c = await corps(page);
      const i = c.indexOf("P-ART-ROTLICHT");
      o.mesure("bestand_radar", i >= 0 ? c.slice(i, i + 200) : "ABSENT");
    }
    const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr.ok, `Material-QR${navQr.ok ? "" : ` — ${navQr.grund}`}`);
    if (navQr.ok) {
      await o.attendre(1200);
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
      await o.attendre(1200);
      const c = await corps(page);
      const i = c.indexOf("P-ART-ROTLICHT");
      o.mesure("material_qr_artikel", i >= 0 ? c.slice(i, i + 200) : "ABSENT");
    }
    // Journal des mouvements
    const navJournal = await naviZu(page, o, "PLANUNG", "Material-QR");
    if (navJournal.ok) {
      await o.attendre(800);
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Journal/i.test(x.innerText || "")); if (b) b.click(); });
      await o.attendre(1200);
      const c = await corps(page);
      o.mesure("journal_corps", c.slice(0, 1500));
    }
  },
};
