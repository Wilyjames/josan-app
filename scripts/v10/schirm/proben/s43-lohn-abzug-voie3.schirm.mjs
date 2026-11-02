// ============================================================
//  05.09.2026 — S43, volet Lohn : la Verlust bookee (voir
//  s43-schaden-verlust-voie3) declenche-t-elle une proposition de
//  retenue cote Chefin (lohnabzugVorschlagen), visible sous Kraftstoff/
//  Rückzahlungen ? Puis lecture de Lohn-Monat 09/2026 (role Lohn).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s43-lohn-abzug-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S43 — volet Lohn (retenue, Lohn-Monat, DATEV)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s43 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s43 : Administrator actif au depart");

    // (1) Chefin — tuile reelle "Geschäftsführung" (verifie dans les lots
    // voisins du meme soir, _s61-65-kommunikation-voie3-gemeinsam.mjs).
    let roleChefin = await profilWechseln(page, o, "Geschäftsführung");
    if (!roleChefin.ok) { o.mesure("s43_chefin_tuiles_offertes", roleChefin.tuiles || roleChefin.grund); await profilWechseln(page, o, "Administrator"); roleChefin = await profilWechseln(page, o, "Chefin"); }
    o.ok(roleChefin.ok, `s43 : role Chefin/Geschäftsführung actif${roleChefin.ok ? "" : ` — ${roleChefin.grund}`}`);
    o.mesure("s43_groupes_menu_chefin", await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")].map((b) => (b.innerText || "").trim())));
    if (roleChefin.ok) {
      const navKraft = await naviZu(page, o, "PLANUNG", "Kraftstoff");
      o.ok(navKraft.ok, `s43 : ecran Kraftstoff atteint sous Chefin${navKraft.ok ? "" : ` — ${navKraft.grund}`}`);
      if (navKraft.ok) {
        await o.attendre(1200);
        o.mesure("s43_kraftstoff_onglets", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 30)));
        const clicRueck = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /R.ckzahlung/i.test(x.innerText || "")); if (b) { b.click(); return true; } return false; });
        o.mesure("s43_clic_onglet_rueckzahlungen", clicRueck);
        if (clicRueck) {
          await o.attendre(1200);
          const c = await corps(page);
          o.mesure("s43_rueckzahlungen_corps", c.slice(0, 1500));
          const contientVerlust = /verlust|zwischen zwei schwellen|148,50/i.test(c);
          o.mesure("s43_rueckzahlung_contient_verlust_kowalski", contientVerlust);
          if (contientVerlust) {
            o.mesure("s43_boutons_rueckzahlung", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 30)));
            const clicConfirmer = await page.evaluate(() => {
              const ligne = [...document.querySelectorAll("tr,li,div")].find((e) => /148,50/.test(e.textContent || "") && (e.querySelector && e.querySelector("button")));
              if (!ligne) return "ligne_absente";
              const btn = [...ligne.querySelectorAll("button")].find((b) => /best.tigen|annehmen|freigeben|genehmigen/i.test(b.innerText || ""));
              if (!btn) return "bouton_confirmer_absent : " + [...ligne.querySelectorAll("button")].map((b) => b.innerText.trim()).join(" | ");
              btn.click();
              return "clique : " + btn.innerText.trim();
            });
            o.mesure("s43_clic_confirmer_retenue", clicConfirmer);
            await o.attendre(1500);
            o.mesure("s43_corps_apres_confirmation", (await corps(page)).slice(0, 900));
          }
        }
      }
      // Antraege — la voie de contestation existe-t-elle ?
      const navAntr = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      o.ok(navAntr.ok, `s43 : ecran Anträge atteint${navAntr.ok ? "" : ` — ${navAntr.grund}`}`);
      if (navAntr.ok) {
        await o.attendre(1000);
        o.mesure("s43_antraege_bouton_sonstiger", await page.evaluate(() => [...document.querySelectorAll("button")].some((b) => /sonstig/i.test(b.innerText || ""))));
      }
    }

    // (2) Lohn — Lohn-Monat 09/2026, fiche Kowalski.
    await profilWechseln(page, o, "Administrator");
    let roleLohn = await profilWechseln(page, o, "Lohnbuchhaltung");
    if (!roleLohn.ok) { o.mesure("s43_lohn_tuiles_offertes_1", roleLohn.tuiles || roleLohn.grund); await profilWechseln(page, o, "Administrator"); roleLohn = await profilWechseln(page, o, "Lohn"); }
    o.mesure("s43_role_lohn_tentative", roleLohn);
    if (!roleLohn.ok) { await profilWechseln(page, o, "Administrator"); }
    const navLohn = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navLohn.ok, `s43 : ecran Lohn-Monat atteint${navLohn.ok ? "" : ` — ${navLohn.grund}`}`);
    if (navLohn.ok) {
      await o.attendre(1500);
      const c = await corps(page);
      const iK = c.indexOf("Kowalski");
      o.mesure("s43_lohnmonat_ligne_kowalski", iK >= 0 ? c.slice(Math.max(0, iK - 100), iK + 400) : "ABSENT : " + c.slice(0, 400));
      o.mesure("s43_lohnmonat_2000_present", /2000/.test(c));
      o.mesure("s43_lohnmonat_161_present", /161[.,]07|148,50/.test(c));
    }

    // (3) Verlauf — trace de la retenue.
    await profilWechseln(page, o, "Administrator");
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `s43 : ecran Verlauf atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      o.mesure("s43_verlauf_corps_debut", c.slice(0, 900));
      o.mesure("s43_verlauf_contient_verlust_ou_schaden", /verlust|schaden|rotlicht/i.test(c));
    }
  },
};
