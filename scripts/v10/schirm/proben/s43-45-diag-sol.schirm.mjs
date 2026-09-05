// ============================================================
//  05.09.2026 — lot voie3, S43-S45 — DIAGNOSTIC DU SOL (lecture seule,
//  aucune ecriture). Verifie si la troupe necessaire aux trois
//  scenarios (P-MA-LEROY, P-S41-TUNNEL-OST, P-FZ-HAN-JS-207/412/88,
//  P-ART-ROTLICHT, P-S41-BAHNHOF-NORD) est deja semee par le lot
//  precedent (S41/S42, meme voie) ou reste a semer.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s43-45-diag-sol",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S43-S45 — diagnostic du sol avant jeu",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `ecran VERWALTUNG > Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    if (navStamm.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      o.mesure("diag_troupe_stammdaten", {
        "P-MA-KOWALSKI": c.includes("P-MA-KOWALSKI"),
        "P-MA-YILMAZ": c.includes("P-MA-YILMAZ"),
        "P-MA-DUMITRU": c.includes("P-MA-DUMITRU"),
        "P-MA-BRAUN": c.includes("P-MA-BRAUN"),
        "P-MA-LEROY": c.includes("P-MA-LEROY"),
        "P-MA-NOWAK": c.includes("P-MA-NOWAK"),
      });
    }

    const navPlan = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navPlan.ok, `ecran PLANUNG > Wochenplan atteint${navPlan.ok ? "" : ` — ${navPlan.grund}`}`);
    if (navPlan.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      o.mesure("diag_baustellen_plan", {
        "P-S41-BAHNHOF-NORD": c.includes("P-S41-BAHNHOF-NORD"),
        "P-S41-BRUECKE-SUED": c.includes("P-S41-BRUECKE-SUED"),
        "P-S41-TUNNEL-OST": c.includes("P-S41-TUNNEL-OST"),
      });
    }

    const navFz = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(navFz.ok, `ecran FUHRPARK > Fahrzeugliste atteint${navFz.ok ? "" : ` — ${navFz.grund}`}`);
    if (navFz.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      o.mesure("diag_fahrzeuge", {
        "P-FZ-HAN-JS-412": c.includes("P-FZ-HAN-JS-412"),
        "P-FZ-HAN-JS-207": c.includes("P-FZ-HAN-JS-207"),
        "P-FZ-HAN-JS-88": c.includes("P-FZ-HAN-JS-88"),
      });
      o.mesure("diag_fahrzeuge_groupes_menu", await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")].map((b) => (b.innerText || "").trim())));
    } else {
      o.mesure("diag_fahrzeuge_groupes_menu_absent", await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")].map((b) => (b.innerText || "").trim())));
    }

    const navMat = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navMat.ok, `ecran PLANUNG > Material-QR atteint${navMat.ok ? "" : ` — ${navMat.grund}`}`);
    if (navMat.ok) {
      await o.attendre(1200);
      const clicArtikel = await klickText(page, "📦 Artikel") || await klickText(page, "Artikel");
      await o.attendre(1000);
      const c = await corps(page);
      const mBestand = c.match(/P-ART-ROTLICHT[^0-9]*?(\d+(?:[.,]\d+)?)\s*Stück/);
      o.mesure("diag_material_rotlicht", { present: c.includes("P-ART-ROTLICHT"), bestand_lu: mBestand ? mBestand[1] : null });
    }
  },
};
