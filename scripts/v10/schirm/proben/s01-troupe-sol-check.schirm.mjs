// ============================================================
//  04.09.2026 (nuit) — voie1, lot S01-S05 · verification RAPIDE et
//  fiable (recherche plein texte, pas de troncature a 300 car.) de
//  l'etat du sol AVANT de jouer S01 : la troupe P-KETTE-* est-elle
//  deja semee (Stammdaten) ? le Kasten BS-KETTE-NORD KW37 existe-t-il
//  deja (Wochenplan) ? Lecture seule — aucune ecriture.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const NOMS = ["Ali Demir", "Marek Nowak", "Ionut Rusu", "Ionuț Rusu", "Hasan Yilmaz", "Elena Marin", "Piotr Kowal", "Sabine Klar"];
const CHANTIERS = ["BS-KETTE-NORD", "BS-KETTE-SUED", "BS-KETTE-NACHT", "BS-KETTE-BUERO", "Hannover-Linden", "Gleis 4"];

async function corpsComplet(page) {
  return page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
}

export const probe = {
  nom: "s01-troupe-sol-check",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md lot S01-S05 — verification du sol avant jeu (troupe deja semee ? Kasten deja pose ?)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ---- Stammdaten : recherche plein texte des 8 hommes de la troupe.
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `ecran « VERWALTUNG > Stammdaten » atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    let hommesTrouves = [];
    if (navStamm.ok) {
      await o.attendre(2000);
      // Certains ecrans Stammdaten paginent/filtrent par liste deroulante : on
      // lit d'abord le corps brut, puis on tente une recherche texte si un
      // champ de recherche existe.
      const champRecherche = await page.evaluate(() => {
        const inp = document.querySelector('input[type="search"], input[placeholder*="such" i], input[placeholder*="Such" i]');
        return !!inp;
      });
      o.mesure("s01_stamm_champ_recherche_present", champRecherche);
      for (const nom of NOMS) {
        if (champRecherche) {
          await page.evaluate((n) => {
            const inp = document.querySelector('input[type="search"], input[placeholder*="such" i], input[placeholder*="Such" i]');
            if (inp) {
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              setter.call(inp, n);
              inp.dispatchEvent(new Event("input", { bubbles: true }));
            }
          }, nom);
          await o.attendre(900);
        }
        const corps = await corpsComplet(page);
        if (corps.includes(nom)) hommesTrouves.push(nom);
      }
      if (champRecherche) {
        await page.evaluate(() => {
          const inp = document.querySelector('input[type="search"], input[placeholder*="such" i], input[placeholder*="Such" i]');
          if (inp) {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, "");
            inp.dispatchEvent(new Event("input", { bubbles: true }));
          }
        });
        await o.attendre(600);
      }
      o.mesure("s01_troupe_trouvee_stammdaten", { cherches: NOMS, trouves: hommesTrouves });
    }

    // ---- Wochenplan : le chantier / Kasten BS-KETTE-NORD existe-t-il deja (KW37) ?
    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `ecran « PLANUNG > Wochenplan » atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    let chantiersTrouves = [];
    let boutons = [];
    if (navWp.ok) {
      await o.attendre(2500);
      const corps = await corpsComplet(page);
      chantiersTrouves = CHANTIERS.filter((c) => corps.includes(c));
      boutons = await page.evaluate(() => [...document.querySelectorAll("button")]
        .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
      const semaine = await page.evaluate(() => {
        const m = (document.body.innerText || "").match(/KW\s?3[6-9]|0[1-9]\.09\.2026/);
        return m ? m[0] : null;
      });
      o.mesure("s01_wochenplan_chantiers_trouves", chantiersTrouves);
      o.mesure("s01_wochenplan_semaine_lue", semaine);
      o.mesure("s01_wochenplan_tous_boutons", boutons.slice(0, 80));
      // cible large : tout bouton court susceptible d'ouvrir une creation
      const candidatsCreation = boutons.filter((b) => /^\+|neu|anlegen|hinzuf/i.test(b));
      o.mesure("s01_wochenplan_candidats_creation", candidatsCreation);
    }

    o.mesure("s01_bilan_sol", {
      troupe_semee: hommesTrouves.length > 0,
      hommes_trouves: hommesTrouves,
      chantier_deja_pose: chantiersTrouves.length > 0,
      chantiers_trouves: chantiersTrouves,
    });
  },
};
