// ============================================================
//  05.09.2026 — S54 · « Teilzahlung, Restsoll und das „je Kopf" ohne
//  Nenner » (voie1) (SZENARIEN-100-TERRAIN.md, lot S51-S55, Auteur 3).
//  Recon d'ecran seulement — aucune ecriture reelle a ce passage.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

export const probe = {
  nom: "s54-teilzahlung-restsoll-voie1",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S54 — Teilzahlung, Restsoll und das „je Kopf\" ohne Nenner (Unterkunft/Statistik/Abschluss)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // (1) role Unterkunft — Verträge & Zahlungen (versement partiel/reste),
    //     Unterkünfte (carte prix+periode), Übersicht (je Kopf, LEERSTAND).
    const roleUk = await profilWechseln(page, o, "Unterkunft");
    o.ok(roleUk.ok, `role « Unterkunft » actif${roleUk.ok ? "" : ` — ${roleUk.grund}`}`);
    if (roleUk.ok) {
      const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      o.ok(navUk.ok, `ecran « UNTERKUNFT & FAHRTEN > Unterkunft » atteint (role Unterkunft)${navUk.ok ? "" : ` — ${navUk.grund}`}`);
      if (navUk.ok) {
        await o.attendre(1500);
        const onglets = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter((t) => t && t.length < 40));
        o.mesure("s54_unterkunft_onglets", onglets.slice(0, 30));
        const aVertraege = onglets.some((t) => /Vertr[äa]ge/.test(t));
        o.ok(aVertraege, `onglet « Verträge & Zahlungen » present (UnterkunftVertraege)${aVertraege ? "" : " — ABSENT"}`);
        if (aVertraege) {
          const clic = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /Vertr[äa]ge/.test(x.innerText || ""));
            if (b) { b.click(); return true; } return false;
          });
          if (clic) {
            await o.attendre(1200);
            const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
            o.mesure("s54_vertraege_corps_extrait", corps.slice(0, 400));
            const voitLinden = /Lindenweg|V-2026-014/.test(corps);
            o.mesure("s54_vertraege_linden_visible_sans_sol", voitLinden);
          }
        }
        const aUnterkuenfte = onglets.some((t) => /Unterk[üu]nfte/.test(t));
        o.ok(aUnterkuenfte, `onglet « Unterkünfte » present (UnterkunftHaeuser, carte prix+periode, « je Kopf »)${aUnterkuenfte ? "" : " — ABSENT"}`);
        const aUebersicht = onglets.some((t) => /[ÜU]bersicht/.test(t));
        o.ok(aUebersicht, `onglet « Übersicht » present (KPI « je Kopf », LEERSTAND)${aUebersicht ? "" : " — ABSENT"}`);
        if (aUebersicht) {
          const clic = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /[ÜU]bersicht/.test(x.innerText || ""));
            if (b) { b.click(); return true; } return false;
          });
          if (clic) {
            await o.attendre(1200);
            const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
            o.mesure("s54_uebersicht_corps_extrait", corps.slice(0, 500));
            const mentionneKpi = /je Kopf|LEERSTAND/i.test(corps);
            o.mesure("s54_uebersicht_terminologie_je_kopf_leerstand_visible_sans_sol", mentionneKpi);
          }
        }
      }
    }

    // (2) role Statistiker — statkosten (export dépenses ET recettes).
    const roleSt = await profilWechseln(page, o, "Statistiker");
    o.ok(roleSt.ok, `role « Statistiker » actif${roleSt.ok ? "" : ` — ${roleSt.grund}`}`);
    if (roleSt.ok) {
      const navStat = await naviZu(page, o, "STATISTIK", "Kostenmodell");
      o.ok(navStat.ok, `ecran « STATISTIK > Kostenmodell » (statkosten) atteint (role Statistiker)${navStat.ok ? "" : ` — ${navStat.grund}`}`);
    }

    // (3) role Geschäftsführung (chefin) — gfcockpit.
    const roleChefin = await profilWechseln(page, o, "Geschäftsführung");
    o.ok(roleChefin.ok, `role « Geschäftsführung » (chefin) actif${roleChefin.ok ? "" : ` — ${roleChefin.grund}`}`);
    if (roleChefin.ok) {
      const navGf = await naviZu(page, o, "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit");
      o.ok(navGf.ok, `ecran « GESCHÄFTSFÜHRUNG > Zahlen-Cockpit » (gfcockpit) atteint${navGf.ok ? "" : ` — ${navGf.grund}`}`);
    }

    // (4) role Verwaltung — Stammdaten (Datencenter, statut du contrat), Lohn-Monat inchange.
    const roleVw = await profilWechseln(page, o, "Verwaltung");
    o.ok(roleVw.ok, `role « Verwaltung » actif${roleVw.ok ? "" : ` — ${roleVw.grund}`}`);
    if (roleVw.ok) {
      const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(navStamm.ok, `ecran « VERWALTUNG > Stammdaten » atteint (role Verwaltung)${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
      const navLohnMonat = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
      o.ok(navLohnMonat.ok, `ecran « VERWALTUNG > Lohn-Monat » (inchangé attendu) atteint${navLohnMonat.ok ? "" : ` — ${navLohnMonat.grund}`}`);
    }

    // (5) Verlauf.
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    o.ok(roleAdmin.ok, `retour role Administrator${roleAdmin.ok ? "" : ` — ${roleAdmin.grund}`}`);
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);

    o.mesure("s54_bilan", { sol_seme: false, motif: "recon d'ecran — voir notes du rendu" });
  },
};
