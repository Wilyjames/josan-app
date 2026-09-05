// ============================================================
//  05.09.2026 — voie1, lot S10-S12 · reconnaissance du SOL avant jeu.
//  Lecture seule (aucune ecriture) : la troupe P-KETTE est-elle deja
//  semee dans Stammdaten (noms + Grundlohn) ? BS-KETTE-NORD porte-t-il
//  deja des Einsaetze confirmes pour Hasan Yilmaz (S10, 36h attendues)
//  et Piotr Kowal (S11, 54h a 15 EUR/h attendues, cf S08) ? Ali Demir
//  porte-t-il deja un Ausfallschicht paye le 22.09 (S12) ?
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const HOMMES = ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal", "Elena Marin", "Ionut Rusu", "Sabine Klar"];

async function corpsComplet(page) {
  return page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
}

export const probe = {
  nom: "s10-12-recon-sol",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md lot S10-S12 — reconnaissance du sol avant semis",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `ecran Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    if (navStamm.ok) {
      await o.attendre(1800);
      const corps = await corpsComplet(page);
      const trouves = HOMMES.filter((n) => corps.includes(n));
      o.mesure("recon_stammdaten_troupe_trouvee", trouves);
      // recherche du champ Stundenlohn a cote de chaque nom trouve — on lit
      // les lignes de tableau brutes pour la trace, sans interpretation.
      const lignes = await page.evaluate(() => [...document.querySelectorAll(".tbl.tbl-karten tbody tr")]
        .map((r) => (r.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
      o.mesure("recon_stammdaten_lignes", lignes.slice(0, 40));
    }

    const navLohn = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(navLohn.ok, `ecran Lohn atteint${navLohn.ok ? "" : ` — ${navLohn.grund}`}`);
    if (navLohn.ok) {
      await o.attendre(2200);
      const corps = await corpsComplet(page);
      o.mesure("recon_lohn_corps_1500", corps.slice(0, 1500));
      const boutons = await page.evaluate(() => [...document.querySelectorAll("button")]
        .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
      o.mesure("recon_lohn_boutons", [...new Set(boutons)].slice(0, 60));
    }

    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `ecran Wochenplan atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (navWp.ok) {
      await o.attendre(2200);
      const corps = await corpsComplet(page);
      o.mesure("recon_wochenplan_corps_1200", corps.slice(0, 1200));
    }
  },
};
