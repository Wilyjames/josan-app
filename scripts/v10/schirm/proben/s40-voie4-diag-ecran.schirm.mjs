// 05.09.2026 — voie4 · diagnostic S40 : que montre VERWALTUNG > Lohn
// (automatisch) IMMEDIATEMENT, avant tout clic sur un libelle ambigu
// ("Lohn-Monat" existe a la fois comme entree de menu ET, pretendument,
// comme segment interne) ?
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

export const probe = {
  nom: "s40-voie4-diag-ecran",
  braucht: "sitzung",
  origine: "diagnostic voie4 — S40, ambiguite Lohn-Monat",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");
    const roleL = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.ok(roleL.ok, "role Lohnbuchhaltung actif");
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, "ecran Lohn (automatisch) atteint");
    if (!nav.ok) return;
    await o.attendre(1500);
    const btns = await page.evaluate(() => [...document.querySelectorAll("button")]
      .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
    const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
    o.mesure("diag_boutons_immediats", btns);
    o.mesure("diag_corps_immediat", corps.slice(0, 1500));
    o.ok(btns.some((b) => /freigeben/i.test(b)), `Freigeben present DES L'ARRIVEE sur l'ecran (lu parmi ${btns.length})`);
    o.ok(btns.some((b) => /Monat schließen|Trotzdem schließen/i.test(b)), `Monat schließen/Trotzdem schließen present DES L'ARRIVEE (lu parmi ${btns.length})`);
  },
};
