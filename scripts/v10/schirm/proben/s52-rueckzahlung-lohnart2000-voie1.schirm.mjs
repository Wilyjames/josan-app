// ============================================================
//  05.09.2026 — S52 · « Rückzahlung, Lohnart 2000 und der geschlossene
//  Monat » (voie1) (SZENARIEN-100-TERRAIN.md, lot S51-S55, Auteur 3).
//  Recon d'ecran seulement — aucune ecriture reelle a ce passage.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

export const probe = {
  nom: "s52-rueckzahlung-lohnart2000-voie1",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S52 — Rückzahlung, Lohnart 2000 und der geschlossene Monat (Kraftstoff/Lohn/Abschluss)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // (1) role Kraftstoff — LeitstandRueckzahlungen + LeitstandBericht (fuelModus tag/woche).
    const roleKr = await profilWechseln(page, o, "Kraftstoff");
    o.ok(roleKr.ok, `role « Kraftstoff » actif${roleKr.ok ? "" : ` — ${roleKr.grund}`}`);
    if (roleKr.ok) {
      const navFuel = await naviZu(page, o, "PLANUNG", "Kraftstoff");
      o.ok(navFuel.ok, `ecran « PLANUNG > Kraftstoff » atteint (role Kraftstoff)${navFuel.ok ? "" : ` — ${navFuel.grund}`}`);
      if (navFuel.ok) {
        await o.attendre(1500);
        const clicRueck = await page.evaluate(() => {
          const b = [...document.querySelectorAll('[role="tab"],button')].find((x) => /R[üu]ckzahlung/i.test(x.innerText || ""));
          if (b) { b.click(); return true; } return false;
        });
        o.ok(clicRueck, `onglet « Rückzahlungen » cliquable (LeitstandRueckzahlungen)${clicRueck ? "" : " — ABSENT"}`);
        if (clicRueck) {
          await o.attendre(1200);
          const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
          o.mesure("s52_rueckzahlungen_corps_extrait", corps.slice(0, 500));
          const aBoutonAnfordern = /Rückzahlung anfordern|Keine offene Rückzahlung/.test(corps);
          o.ok(aBoutonAnfordern, `l'ecran Rückzahlungen rend soit le bouton « Rückzahlung anfordern » soit « Keine offene Rückzahlung »${aBoutonAnfordern ? "" : " — ni l'un ni l'autre, texte inattendu"}`);
        }
        const clicBericht = await page.evaluate(() => {
          const b = [...document.querySelectorAll('[role="tab"],button')].find((x) => /^Σ?\s*Bericht/i.test((x.innerText || "").trim()));
          if (b) { b.click(); return true; } return false;
        });
        o.ok(clicBericht, `onglet « Bericht » cliquable (LeitstandBericht, fuelModus tag/woche)${clicBericht ? "" : " — ABSENT"}`);
        if (clicBericht) {
          await o.attendre(1200);
          const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
          o.mesure("s52_bericht_corps_extrait", corps.slice(0, 400));
          const aTagWoche = /Tag|Woche/.test(corps);
          o.ok(aTagWoche, `le selecteur de maille (tag/woche) est visible dans Bericht${aTagWoche ? "" : " — texte « Tag »/« Woche » absent"}`);
        }
      }
    }

    // (2) role Lohnbuchhaltung — lohnmonat 09/2026, bandeau de verrou.
    const roleLohn = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.ok(roleLohn.ok, `role « Lohnbuchhaltung » actif${roleLohn.ok ? "" : ` — ${roleLohn.grund}`}`);
    if (roleLohn.ok) {
      const navLohnMonat = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
      o.ok(navLohnMonat.ok, `ecran « VERWALTUNG > Lohn-Monat » atteint (role Lohnbuchhaltung)${navLohnMonat.ok ? "" : ` — ${navLohnMonat.grund}`}`);
      if (navLohnMonat.ok) {
        await o.attendre(1500);
        const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
        o.mesure("s52_lohnmonat_corps_extrait", corps.slice(0, 400));
        const aMoisBarre = /09\/2026|September 2026|09\.2026/.test(corps);
        o.mesure("s52_lohnmonat_mois_09_2026_visible", aMoisBarre);
      }
      const navExport = await naviZu(page, o, "VERWALTUNG", "Stundenlöhne");
      o.ok(navExport.ok, `ecran « VERWALTUNG > Stundenlöhne » (loehne, export DATEV) atteint${navExport.ok ? "" : ` — ${navExport.grund}`}`);
    }

    // (3) role Geschäftsführung (chefin) — confirmation.
    const roleChefin = await profilWechseln(page, o, "Geschäftsführung");
    o.ok(roleChefin.ok, `role « Geschäftsführung » (chefin) actif${roleChefin.ok ? "" : ` — ${roleChefin.grund}`}`);

    // (4) role Mitarbeiter — Anträge (sonstiger Antrag, PL).
    const roleMA = await profilWechseln(page, o, "Mitarbeiter");
    o.ok(roleMA.ok, `role « Mitarbeiter » actif${roleMA.ok ? "" : ` — ${roleMA.grund}`}`);
    if (roleMA.ok) {
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await o.attendre(1000);
      const navAntr = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      o.ok(navAntr.ok, `ecran « KOMMUNIKATION > Anträge » (antr) atteint sous Mitarbeiter (telephone)${navAntr.ok ? "" : ` — ${navAntr.grund}`}`);
      await page.setViewport({ width: 1280, height: 900 });
    }

    // (5) Verlauf.
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    o.ok(roleAdmin.ok, `retour role Administrator${roleAdmin.ok ? "" : ` — ${roleAdmin.grund}`}`);
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);

    o.mesure("s52_bilan", { sol_seme: false, motif: "recon d'ecran — voir notes du rendu" });
  },
};
