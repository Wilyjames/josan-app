// ============================================================
//  05.09.2026 — S43, diagnostic (lecture seule) : ou en est
//  P-ART-ROTLICHT apres le lot precedent (S41) ? Le Bestand a-t-il
//  bouge (defaut Ausgabe corrige par le rebuild de ce passage) ?
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s43-diag-material-etat",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S43 — etat de P-ART-ROTLICHT avant jeu",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (!roleMat.ok) return;

    const nav = await naviZu(page, o, "PLANUNG", "Material");
    o.ok(nav.ok, `ecran PLANUNG > Material atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (nav.ok) {
      await o.attendre(1000);
      await klickText(page, "Bestand & Radar");
      await o.attendre(1200);
      const c = await corps(page);
      const i = c.indexOf("P-ART-ROTLICHT");
      o.mesure("s43_bestand_radar_extrait", i >= 0 ? c.slice(i, i + 250) : "ABSENT");
    }

    const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr.ok, `ecran PLANUNG > Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
    if (navQr.ok) {
      await o.attendre(1000);
      await klickText(page, "📦 Artikel") || await klickText(page, "Artikel");
      await o.attendre(1200);
      const c = await corps(page);
      const i = c.indexOf("P-ART-ROTLICHT");
      o.mesure("s43_material_qr_artikel_extrait", i >= 0 ? c.slice(i, i + 400) : "ABSENT");
      // Ouvre la carte pour voir le detail des unites QR (im Lager / draussen)
      const clicCarte = await klickText(page, "P-ART-ROTLICHT");
      await o.attendre(1000);
      const c2 = await corps(page);
      o.mesure("s43_material_qr_carte_ouverte", { clic: clicCarte, extrait: c2.slice(0, 900) });
      o.mesure("s43_boutons_carte", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 40)));
    }
  },
};
