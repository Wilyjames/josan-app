// ============================================================
//  05.09.2026 — voie4, lot S71/S73/S74 · RECONNAISSANCE D'ECRAN AVANT
//  SEMIS (regle (1) de l'ordre : verifier a l'ecran si la troupe/le sol
//  existent avant de semer). Ne seme rien, ne detruit rien : lecture et
//  captures seules.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s71-73-74-recon-voie4",
  braucht: "sitzung",
  origine: "reconnaissance voie4 avant semis S71/S73/S74",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // (1) Wochenplan — Baustellen existantes.
    const nav1 = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.mesure("recon_wochenplan_nav", nav1.ok);
    if (nav1.ok) {
      await o.attendre(2000);
      await page.screenshot({ path: "voie4-recon-01-wochenplan.jpeg" });
      const dump = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 3000));
      o.mesure("recon_wochenplan_corps", dump);
      const boutons = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 60));
      o.mesure("recon_wochenplan_boutons", boutons);
    }

    // (2) Stammdaten — Mitarbeiter existants.
    const nav2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.mesure("recon_stammdaten_nav", nav2.ok);
    if (nav2.ok) {
      await o.attendre(2000);
      await page.screenshot({ path: "voie4-recon-02-stammdaten.jpeg" });
      const dump = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 3000));
      o.mesure("recon_stammdaten_corps", dump);
    }

    // (3) Kraftstoff Leitstand.
    const nav3 = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.mesure("recon_kraftstoff_nav", nav3.ok);
    if (nav3.ok) {
      await o.attendre(2000);
      await page.screenshot({ path: "voie4-recon-03-kraftstoff.jpeg" });
      const dump = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 3000));
      o.mesure("recon_kraftstoff_corps", dump);
    }

    // (4) Fuhrpark TÜV.
    const nav4 = await naviZu(page, o, "FUHRPARK", "TÜV & Wartung");
    o.mesure("recon_fuhrpark_nav", nav4.ok);
    if (nav4.ok) {
      await o.attendre(2000);
      await page.screenshot({ path: "voie4-recon-04-fuhrpark.jpeg" });
      const dump = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 3000));
      o.mesure("recon_fuhrpark_corps", dump);
    }

    // (5) Koordination Ziele.
    const nav5 = await naviZu(page, o, "KOORDINATION", "Ziele");
    o.mesure("recon_ziele_nav", nav5.ok);
    if (nav5.ok) {
      await o.attendre(2000);
      await page.screenshot({ path: "voie4-recon-05-ziele.jpeg" });
      const dump = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 3000));
      o.mesure("recon_ziele_corps", dump);
    }

    o.ok(true, "reconnaissance terminee");
  },
};
