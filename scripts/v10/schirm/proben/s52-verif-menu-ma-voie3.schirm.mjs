// ============================================================
//  05.09.2026 — VERIFICATION S52 : dresse la carte COMPLETE du menu
//  sous role Mitarbeiter (tous les groupes, toutes les entrees) pour
//  savoir si « Kraftstoff »/« Anfrage » vit ailleurs que sous PLANUNG
//  avant de conclure a un ecran manquant.
// ============================================================
import { assurerAdministrator, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s52-54-gemeinsam-voie3.mjs";

export const probe = {
  nom: "s52-verif-menu-ma-voie3",
  braucht: "sitzung",
  origine: "verification finale S52 — carte complete du menu Mitarbeiter",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maisonOk = await aufDerMaison(page, o);
    o.ok(maisonOk.ok, `session connectee${maisonOk.ok ? "" : ` — ${maisonOk.grund}`}`);
    if (!maisonOk.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");
    const rMA = await profilWechseln(page, o, "Mitarbeiter");
    o.ok(rMA.ok, `role Mitarbeiter actif${rMA.ok ? "" : ` — ${rMA.grund}`}`);
    if (!rMA.ok) return;
    await o.attendre(1200);
    const carteMenu = await page.evaluate(() => {
      return [...document.querySelectorAll(".side-grp-h")].map((h) => {
        const items = h.nextElementSibling ? [...h.nextElementSibling.querySelectorAll("button")].map((b) => (b.innerText || "").trim()) : [];
        return { groupe: (h.innerText || "").trim(), items };
      });
    });
    o.mesure("verif_menu_mitarbeiter_complet", carteMenu);
    const aKraftstoffQqPart = JSON.stringify(carteMenu).toLowerCase().includes("kraftstoff");
    o.ok(true, `carte du menu Mitarbeiter dressee — « kraftstoff » trouve quelque part : ${aKraftstoffQqPart}`);

    // Egalement : "Mein Konto" -> section carburant/Kraftstoff eventuelle (autre voie d'acces)
    await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /Mein Konto/i.test(x.innerText || ""));
      if (b) b.click();
    });
    await o.attendre(1200);
    const texteKonto = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1500));
    o.mesure("verif_konto_texte", texteKonto);
  },
};
