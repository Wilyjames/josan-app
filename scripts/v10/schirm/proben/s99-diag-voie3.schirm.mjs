// ============================================================
//  05.09.2026 — voie3 · DIAGNOSTIC rapide avant le passage de
//  confirmation S50/S12/S49 : etat du sol (troupe, semaines, Kraftstoff).
//  Jetable — sera supprime ou remplace par les sondes finales.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s99-diag-voie3",
  braucht: "sitzung",
  origine: "diagnostic mesureur voie3 (jetable)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    // ---- Wochen-Übersicht : premiere colonne + KW proposee
    const nav1 = await naviZu(page, o, "PLANUNG", "Wochen-Übersicht");
    o.ok(nav1.ok, `Wochen-Übersicht atteint${nav1.ok ? "" : ` — ${nav1.grund}`}`);
    if (nav1.ok) {
      await o.attendre(1500);
      const cols = await page.evaluate(() => [...document.querySelectorAll("th.kwcol")]
        .map((th) => (th.innerText || "").replace(/\s+/g, " ").trim()));
      o.mesure("diag_wochen_uebersicht_colonnes", cols);
    }

    // ---- Wochenplan : semaine par defaut, presence BAHNHOF/KOWALSKI, ruban semaines
    await naviZu(page, o, "PLANUNG", "Wochenplan");
    await o.attendre(1500);
    const planCorps = await corpsTexte(page);
    o.mesure("diag_plan_corps", planCorps.slice(0, 600));
    o.mesure("diag_plan_bahnhof", planCorps.includes("BAHNHOF"));
    o.mesure("diag_plan_kowalski", planCorps.includes("KOWALSKI"));
    o.mesure("diag_plan_kette", planCorps.includes("P-KETTE"));

    // ---- Kraftstoff Leitstand : compter les KA existantes
    await klickText(page, "Profil wechseln");
    await o.attendre(1000);
    await klickText(page, "Administrator");
    await o.attendre(1000);
    const navK = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.ok(navK.ok, `Kraftstoff atteint${navK.ok ? "" : ` — ${navK.grund}`}`);
    if (navK.ok) {
      await o.attendre(1200);
      const kCorps = await corpsTexte(page);
      o.mesure("diag_kraftstoff_corps", kCorps.slice(0, 900));
      const kaIds = [...new Set((kCorps.match(/KA-2026-\d+/g) || []))];
      o.mesure("diag_ka_ids", kaIds);
    }

    // ---- Lohn (automatisch) > Klärung : cas existants
    await klickText(page, "Profil wechseln");
    await o.attendre(1000);
    await klickText(page, "Administrator");
    await o.attendre(1000);
    const navL = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(navL.ok, `Lohn atteint${navL.ok ? "" : ` — ${navL.grund}`}`);
    if (navL.ok) {
      await o.attendre(1200);
      await page.evaluate(() => {
        const t = [...document.querySelectorAll("main button")]
          .find((b) => /^Klärung$/i.test((b.innerText || "").trim()));
        if (t) t.click();
      });
      await o.attendre(1200);
      const klCorps = await corpsTexte(page);
      o.mesure("diag_klaerung_corps", klCorps.slice(0, 900));
      o.mesure("diag_klaerung_kette_present", klCorps.includes("P-KETTE-S12"));
    }
  },
};
