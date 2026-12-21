// ============================================================
//  05.09.2026 — voie2 · S37/S38/S39 (AUTEUR 2, S21-S40) — SOL-CHECK.
//  Verifie a l'ecran ce qui existe deja de la troupe P-A2-* apres le
//  reset du 04.09 avant de jouer les trois scenarios. Ne seme rien
//  lui-meme si tout est deja present ; sinon note precisement ce qui
//  manque pour que le play les seme.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const HOMMES = ["Adem Kılıç", "Ionuț Barbu", "Dorian Frei", "Yusuf Demir", "Grzegorz Wójcik", "Elena Popa"];
const CHANTIERS = ["B-A2-01", "B-A2-02", "B-A2-03", "B-A2-04"];

export const probe = {
  nom: "s37-38-39-solcheck-voie2",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S37/S38/S39 (AUTEUR 2) — verification du sol P-A2-* avant jeu",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `solcheck : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "solcheck : le role Administrator est actif au depart");

    const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navS.ok, `solcheck : ecran Stammdaten atteint${navS.ok ? "" : ` — ${navS.grund}`}`);
    if (navS.ok) {
      await o.attendre(1800);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      const presents = HOMMES.filter((n) => corps.includes(n));
      o.mesure("solcheck_hommes_presents", presents);
      o.mesure("solcheck_hommes_absents", HOMMES.filter((n) => !presents.includes(n)));
    }

    const navB = await naviZu(page, o, "PLANUNG", "Baustellen");
    o.ok(navB.ok, `solcheck : ecran Baustellen atteint${navB.ok ? "" : ` — ${navB.grund}`}`);
    if (navB.ok) {
      await o.attendre(1800);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      const presents = CHANTIERS.filter((n) => corps.includes(n));
      o.mesure("solcheck_chantiers_presents", presents);
      o.mesure("solcheck_chantiers_absents", CHANTIERS.filter((n) => !presents.includes(n)));
      o.mesure("solcheck_baustellen_corps", corps.slice(0, 1500));
    }

    // Schreibrechte — etat de depart du domaine bestaetigung (S38).
    const navR = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    if (navR.ok) {
      await o.attendre(1000);
      const onglet = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button, [role=tab]")].find((x) => /Schreibrecht/i.test(x.innerText || ""));
        if (b) { b.click(); return true; }
        return false;
      });
      o.mesure("solcheck_onglet_schreibrechte_clique", onglet);
      await o.attendre(1200);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      o.mesure("solcheck_schreibrechte_bestaetigung_zone", /Bestätigung/i.test(corps) ? corps.slice(corps.search(/Bestätigung/i), corps.search(/Bestätigung/i) + 400) : null);
    }

    // Personal & Kosten — Medizin. Unterlagen visible sous Administrator ?
    const navM = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
    o.ok(navM.ok, `solcheck : ecran Medizin. Unterlagen atteint sous Administrator${navM.ok ? "" : ` — ${navM.grund}`}`);
    if (navM.ok) {
      await o.attendre(1200);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1200));
      o.mesure("solcheck_medizin_corps", corps);
    }
  },
};
