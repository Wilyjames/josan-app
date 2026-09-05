// ============================================================
//  05.09.2026 — voie1 · S04/S05/S06 — verification du sol AVANT de jouer.
//  Lecture seule : verifie si la troupe P-KETTE-* et le chantier
//  BS-KETTE-NORD (KW37) existent deja (semes par une autre voie sur
//  S01-S03) avant de decider s'il faut semer.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s04-sol-check",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md — verification du sol partage avant S04/S05/S06",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `ecran Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(2000);
    const wp = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 4000));
    o.mesure("s04_sol_wochenplan_dump", wp);
    o.mesure("s04_sol_bs_kette_nord_present", wp.includes("BS-KETTE-NORD"));

    const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.ok(navLn.ok, `ecran Leistungsnachweise atteint${navLn.ok ? "" : ` — ${navLn.grund}`}`);
    await o.attendre(2000);
    const ln = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 2000));
    o.mesure("s04_sol_ln_dump", ln);

    // Stammdaten : la troupe P-KETTE existe-t-elle ?
    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, `ecran Stammdaten atteint${navSt.ok ? "" : ` — ${navSt.grund}`}`);
    await o.attendre(2000);
    const st = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 6000));
    const hommes = ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal", "Ionut Rusu", "Elena Marin", "Sabine Klar"];
    const presents = hommes.filter((h) => st.includes(h));
    o.mesure("s04_sol_troupe_presente", presents);
    o.mesure("s04_sol_stammdaten_dump", st.slice(0, 3000));
  },
};
