// ============================================================
//  05.09.2026 — S66/S67/S70 (voie4) · VERIFICATION DU SOL AVANT JEU.
//  Lit l'etat REEL de la production (Stammdaten Mitarbeiter, Wochenplan
//  KW36-KW40) pour savoir ce qui existe deja (troupe P-KETTE-* semee par
//  d'autres voies cette nuit) avant de semer quoi que ce soit de neuf.
//  Ne seme rien, ne detruit rien.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => {
  const m = document.querySelector("main.main") || document.body;
  return (m.innerText || "").replace(/\s+/g, " ").slice(0, 6000);
});
const boutonsMain = (page) => page.evaluate(() => [...document.querySelectorAll("main.main button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 60));

export const probe = {
  nom: "s66-67-70-sol-check-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S66/S67/S70 — verification du sol avant jeu",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif au depart");

    // ---- Stammdaten (VERWALTUNG) : chercher les noms P-KETTE / P-4 deja semes.
    const navSD = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.mesure("sol_nav_stammdaten", navSD);
    if (navSD.ok) {
      await o.attendre(1500);
      const c = await corps(page);
      o.mesure("sol_stammdaten_corps", c);
      o.mesure("sol_stammdaten_pkette_present", /P-KETTE/.test(c));
      o.mesure("sol_stammdaten_p4_present", /P-4\d{3}/.test(c));
    }

    // ---- Wochenplan : semaines disponibles + recherche P-4101/P-4102/P-4103/P-KETTE-S66/67/70.
    const navWP = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.mesure("sol_nav_wochenplan", navWP);
    if (navWP.ok) {
      await o.attendre(1500);
      const semaines = await page.evaluate(() => [...document.querySelectorAll("button, .wtab, [class*=woche]")]
        .map((b) => (b.innerText || "").trim()).filter((t) => /^\d{2}\.\d{2}/.test(t) || /KW\d/.test(t)).slice(0, 30));
      o.mesure("sol_wochenplan_semaines", semaines);
      const c = await corps(page);
      o.mesure("sol_wochenplan_corps", c.slice(0, 3000));
      o.mesure("sol_wochenplan_p4_present", /P-4\d{3}|4101|4102|4103|4104|4105/.test(c));
      o.mesure("sol_wochenplan_pkette_s66_present", /P-KETTE-S6[67]|P-KETTE-S70/.test(c));
    }

    // ---- STEUERUNG > Kosten & Erlöse (FinanzenView) — lire les onglets reels.
    const navFin = await naviZu(page, o, "STEUERUNG", "Kosten & Erlöse");
    o.mesure("sol_nav_finanzen", navFin);
    if (navFin.ok) {
      await o.attendre(1500);
      const tabs = await boutonsMain(page);
      o.mesure("sol_finanzen_boutons", tabs);
      const c = await corps(page);
      o.mesure("sol_finanzen_corps", c.slice(0, 3000));
    }

    // ---- LN-Management (role) > Rechnungen — RechnungAbgleich reel.
    const rLn = await klickText(page, "Profil wechseln");
    o.mesure("sol_pw_clic", rLn);
    if (rLn) {
      await o.attendre(1200);
      const clicLn = await klickText(page, "LN-Management");
      o.mesure("sol_role_ln_clic", clicLn);
      await o.attendre(1500);
      const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
      o.mesure("sol_nav_ln", navLn);
      if (navLn.ok) {
        await o.attendre(1500);
        const segTabs = await boutonsMain(page);
        o.mesure("sol_ln_boutons", segTabs);
        const clicRechnung = await klickText(page, "Rechnungen");
        o.mesure("sol_ln_clic_rechnungen", clicRechnung);
        if (clicRechnung) {
          await o.attendre(1200);
          const c = await corps(page);
          o.mesure("sol_ln_rechnungen_corps", c.slice(0, 3000));
        }
      }
    }

    o.ok(true, "verification du sol terminee, rien seme, rien detruit");
  },
};
