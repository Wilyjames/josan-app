// ============================================================
//  S16 — Eine Rechnung, eine Baustelle (voie 4, lot S16-S20).
//  Mesure d'ecran : existence des ecrans/portes cites par le scenario,
//  sous le role Administrator (qui voit tout). N'ecrit rien : les
//  valeurs financieres exactes du recit (11 305,08 EUR, marge 43,45 %…)
//  dependent du sol des scenarios S01-S15 (facture, Kraftstoff net,
//  mois clos), hors de ce lot — non semees ici, donc non mesurees ici.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const corps = async (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 8000));

export const probe = {
  nom: "s16-eine-rechnung-eine-baustelle",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md #S16, lot voie4 S16-S20",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    // Rechnungen (rechnreg) — le module cite comme "Rechnungen" au scenario
    // vit en realite dans STEUERUNG > Kosten & Erlöse (rechnreg, Register).
    const navFin = await naviZu(page, o, "STEUERUNG", "Kosten & Erlöse");
    o.mesure("s16_ecran_rechnungen", navFin);
    o.ok(navFin.ok, `ecran Rechnungen/rechnreg (Kosten & Erlöse) atteint${navFin.ok ? "" : " — ABSENT"}`);
    if (navFin.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      o.mesure("s16_rechnungen_corps", c.slice(0, 1500));
    }

    // Statistik > Rentabilität je Baustelle
    const navRent = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
    o.mesure("s16_ecran_rentabilitaet", navRent);
    o.ok(navRent.ok, `ecran Rentabilitaet je Baustelle atteint${navRent.ok ? "" : " — ABSENT"}`);
    if (navRent.ok) { await o.attendre(1200); o.mesure("s16_rentabilitaet_corps", (await corps(page)).slice(0, 1500)); }

    // Statistik > Kosten-Zuordnung — la proposition/refus du scenario
    const navKz = await naviZu(page, o, "STATISTIK", "Kosten-Zuordnung");
    o.mesure("s16_ecran_kosten_zuordnung", navKz);
    o.ok(navKz.ok, `ecran Kosten-Zuordnung atteint${navKz.ok ? "" : " — ABSENT"}`);
    if (navKz.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      o.mesure("s16_kosten_zuordnung_corps", c.slice(0, 2000));
      const boutons = await page.evaluate(() => [...document.querySelectorAll("button")]
        .map((b) => (b.innerText || "").trim()).filter(Boolean));
      o.mesure("s16_kz_vorschlag_bouton", boutons.some((b) => /vorschlag|annehmen/i.test(b)));
      o.mesure("s16_kz_ablehnen_bouton", boutons.some((b) => /ablehnen/i.test(b)));
    }

    // Projektmanagement > Projekte & Nachträge
    const navPr = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
    o.mesure("s16_ecran_projekte", navPr);
    o.ok(navPr.ok, `ecran Projekte & Nachträge atteint${navPr.ok ? "" : " — ABSENT"}`);

    // Planung > Baustellen-Postfach
    const navPf = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
    o.mesure("s16_ecran_postfach", navPf);
    o.ok(navPf.ok, `ecran Baustellen-Postfach atteint${navPf.ok ? "" : " — ABSENT"}`);

    o.ok(true, "S16 : ecrans du recit verifies (existence) — narration financiere non rejouee, hors sol de ce lot");
  },
};
