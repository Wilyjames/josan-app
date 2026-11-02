import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
async function mainTexte(page) { return ((await page.evaluate(() => ((document.querySelector("main")||document.body).innerText||""))) || "").slice(0,2500); }
export const probe = {
  nom: "s11-12-recon-final",
  braucht: "sitzung",
  origine: "recon finale voie1 S11 (Kraftstoff/Fuhrpark) et S12 (Klaerung)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "connecte");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    const navF = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(navF.ok, "Fahrzeugliste atteinte");
    if (navF.ok) { await o.attendre(1800); o.mesure("s11_fahrzeugliste", await mainTexte(page)); }

    const navK = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.ok(navK.ok, "Kraftstoff atteint");
    if (navK.ok) {
      await o.attendre(1800);
      o.mesure("s11_kraftstoff", await mainTexte(page));
      const boutons = await page.evaluate(() => [...(document.querySelector("main")||document.body).querySelectorAll("button")].map(b=>(b.innerText||"").trim()).filter(Boolean));
      o.mesure("s11_kraftstoff_boutons", [...new Set(boutons)]);
    }

    const navL = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(navL.ok, "Lohn atteint");
    if (navL.ok) {
      await o.attendre(1800);
      const clicK = await page.evaluate(() => {
        const t = [...document.querySelectorAll("main button")].find(b=>/^Klärung$/i.test((b.innerText||"").trim()));
        if (t) { t.click(); return true; } return false;
      });
      o.mesure("s12_clic_klaerung", clicK);
      await o.attendre(1500);
      o.mesure("s12_klaerung_texte", await mainTexte(page));
      const boutonsK = await page.evaluate(() => [...(document.querySelector("main")||document.body).querySelectorAll("button")].map(b=>(b.innerText||"").trim()).filter(Boolean));
      o.mesure("s12_klaerung_boutons", [...new Set(boutonsK)]);
    }
    o.ok(true, "recon terminee");
  },
};
