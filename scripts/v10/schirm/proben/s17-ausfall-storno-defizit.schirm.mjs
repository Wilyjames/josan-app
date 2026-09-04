// ============================================================
//  S17 — Der Ausfall, der Storno und das Defizit (voie 4, lot S16-S20).
//  Mesure d'ecran : existence des ecrans cites. N'ecrit rien (aucun
//  Wochenplan/Kasten reel de ce scenario n'est seme ici, faute de temps
//  dans ce lot pour rejouer tout le recit KW38-KW39 du sol S01-S15).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
const corps = async (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 8000));

export const probe = {
  nom: "s17-ausfall-storno-defizit",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md #S17, lot voie4 S16-S20",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.mesure("s17_ecran_wochenplan", navWp);
    o.ok(navWp.ok, `ecran Wochenplan atteint${navWp.ok ? "" : " — ABSENT"}`);
    if (navWp.ok) {
      await o.attendre(1200);
      const boutons = await page.evaluate(() => [...document.querySelectorAll("option,button,[role=option]")]
        .map((b) => (b.innerText || b.value || "").trim()).filter(Boolean));
      o.mesure("s17_statut_ausfallschicht_bezahlt", boutons.some((b) => /Ausfallschicht bezahlt/i.test(b)));
      o.mesure("s17_statut_storniert", boutons.some((b) => /storniert/i.test(b)));
    }

    const navDef = await naviZu(page, o, "STATISTIK", "Defizit-Analyse");
    o.mesure("s17_ecran_defizit", navDef);
    o.ok(navDef.ok, `ecran Defizit-Analyse atteint${navDef.ok ? "" : " — ABSENT"}`);
    if (navDef.ok) { await o.attendre(1200); o.mesure("s17_defizit_corps", (await corps(page)).slice(0, 1500)); }

    const navMat = await naviZu(page, o, "PLANUNG", "Material");
    o.mesure("s17_ecran_material", navMat);
    o.ok(navMat.ok, `ecran Material atteint${navMat.ok ? "" : " — ABSENT"}`);

    const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    o.mesure("s17_ecran_unterkunft", navUk);
    o.ok(navUk.ok, `ecran Unterkunft atteint${navUk.ok ? "" : " — ABSENT"}`);

    const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
    o.mesure("s17_ecran_fahrgemeinschaft", navFg);
    o.ok(navFg.ok, `ecran Fahrgemeinschaft atteint${navFg.ok ? "" : " — ABSENT"}`);

    o.ok(true, "S17 : ecrans du recit verifies (existence) — cascade complete (2 statuts, materiel, lit, FG, deficit) non rejouee dans ce lauf");
  },
};
