// ============================================================
//  05.09.2026 — voie4, RECON avant lot S63-S65 (docs/AUTOPILOT/
//  SZENARIEN-100-TERRAIN.md, Auteur 4). Ne seme rien : lit l'etat de
//  Stammdaten (troupe P-4101../M-201..) et le geste de creation d'une
//  Baustelle, pour batir la sonde de jeu reelle juste apres.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { privatLesen } from "../../../privat/namen.mjs";

const corps = (page) => page.evaluate(() => ((document.querySelector(".main") || document.body).innerText || "").replace(/\s+/g, " ").slice(0, 8000));
const boutonsLire = (page) => page.evaluate(() => [...(document.querySelector(".main") || document.body).querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 300));

export const probe = {
  nom: "s63-65-recon-voie4",
  braucht: "sitzung",
  origine: "recon avant S63/S64/S65",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, `VERWALTUNG > Stammdaten atteint${navSt.ok ? "" : ` — ${navSt.grund}`}`);
    if (navSt.ok) {
      await o.attendre(1500);
      const c = await corps(page);
      //  16.11.2026 · NOMS-3f : la liste vit hors dépôt (privat/noms/s63-recon-hommes.json).
      const hommes = privatLesen("s63-recon-hommes").filter((n) => c.includes(n));
      const chantiers = ["P-4101", "P-4102", "P-4103", "P-4104", "P-4105", "Hanau-Nord", "Offenbach Süd", "Frankfurt Ost", "Aschaffenburg Brücke"].filter((n) => c.includes(n));
      o.mesure("recon_hommes_presents", hommes);
      o.mesure("recon_chantiers_presents", chantiers);
      const boutons = await boutonsLire(page);
      o.mesure("recon_boutons_stammdaten", boutons);
      const onglets = await page.evaluate(() => [...document.querySelectorAll("[class*=tab],[class*=Tab]")]
        .map((e) => (e.innerText || "").trim()).filter(Boolean).slice(0, 40));
      o.mesure("recon_onglets", onglets);
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-65-recon-01-stammdaten.jpeg", type: "jpeg", quality: 70, fullPage: true }).catch(() => {});
      const boutonBaustelle = boutons.find((b) => /neue baustelle|baustelle anlegen|\+ ?baustelle/i.test(b));
      o.mesure("recon_bouton_neue_baustelle", boutonBaustelle || null);
      if (boutonBaustelle) {
        await klickText(page, boutonBaustelle);
        await o.attendre(1200);
        const forme = await page.evaluate(() => ({
          inputs: [...document.querySelectorAll("input,select,textarea")].map((i) => ({
            tag: i.tagName, type: i.type || "", name: i.name || i.id || "", placeholder: i.placeholder || "",
            label: (i.closest("label") || {}).innerText || "",
          })).slice(0, 40),
        }));
        o.mesure("recon_formulaire_baustelle", forme);
        await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-65-recon-02-baustelle-form.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      }
    }

    // Wochenplan : le bouton de creation d'un Kasten (source d'une nouvelle Baustelle ?)
    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `PLANUNG > Wochenplan atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (navWp.ok) {
      await o.attendre(1800);
      const boutons2 = await boutonsLire(page);
      o.mesure("recon_wochenplan_boutons", boutons2.slice(0, 40));
      const c2 = await corps(page);
      o.mesure("recon_wochenplan_corps", c2.slice(0, 600));
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s63-65-recon-03-wochenplan.jpeg", type: "jpeg", quality: 70, fullPage: true }).catch(() => {});
    }
  },
};
