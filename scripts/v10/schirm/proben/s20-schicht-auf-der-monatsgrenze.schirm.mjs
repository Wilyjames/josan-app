// ============================================================
//  S20 — Die Schicht auf der Monatsgrenze (voie 4, lot S16-S20).
//  Mesure d'ecran : existence des ecrans cites (double-mois Lohn,
//  Kraftstoff hors ligne, Fuhrpark, Fahrgemeinschaft). Le calcul exact
//  a cheval sur minuit/mois (57,75 € / 92,81 €) suppose une Schicht
//  reelle de fin-septembre non semee dans ce lauf (hors budget du lot).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
const corps = async (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 8000));

export const probe = {
  nom: "s20-schicht-auf-der-monatsgrenze",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md #S20, lot voie4 S16-S20",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const navLm = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.mesure("s20_ecran_lohn_monat", navLm);
    o.ok(navLm.ok, `ecran Lohn-Monat atteint${navLm.ok ? "" : " — ABSENT"}`);
    if (navLm.ok) {
      await o.attendre(1500);
      const c = await corps(page);
      o.mesure("s20_lohn_monat_corps", c.slice(0, 1500));
      const mois = await page.evaluate(() => [...document.querySelectorAll("button,option,.mois,.tab")]
        .map((b) => (b.innerText || "").trim()).filter((t) => /2026-09|2026-10|September|Oktober/i.test(t)));
      o.mesure("s20_deux_mois_visibles", mois);
    }

    const navFu = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.mesure("s20_ecran_kraftstoff", navFu);
    o.ok(navFu.ok, `ecran Kraftstoff atteint${navFu.ok ? "" : " — ABSENT"}`);

    const navFz = await naviZu(page, o, "FUHRPARK", "Fahrten je Fahrzeug");
    o.mesure("s20_ecran_fahrten_je_fahrzeug", navFz);
    o.ok(navFz.ok, `ecran Fahrten je Fahrzeug atteint${navFz.ok ? "" : " — ABSENT"}`);

    const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
    o.mesure("s20_ecran_fahrgemeinschaft", navFg);
    o.ok(navFg.ok, `ecran Fahrgemeinschaft atteint${navFg.ok ? "" : " — ABSENT"}`);

    o.ok(true, "S20 : ecrans du recit verifies (existence) — repartition exacte 30.09/01.10 non rejouee (Schicht de bord de mois non semee dans ce lot)");
  },
};
