// ============================================================
//  05.09.2026 — S45 · « Kein Schein, keine Zuordnung »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, lot S41-S45, voie 4).
//  Recon d'ecran. Aucune ecriture reelle a ce passage.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

export const probe = {
  nom: "s45-kein-schein-keine-zuordnung",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S45 — Kein Schein, keine Zuordnung (Führerschein, Fuhrpark, Fahrgemeinschaft, droits en session vivante)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // (1) role Fuhrpark — fzzuord (Auto ↔ Mitarbeiter), fzfuehrerschein.
    const roleFP = await profilWechseln(page, o, "Fuhrpark");
    o.ok(roleFP.ok, `role « Fuhrpark » actif${roleFP.ok ? "" : ` — ${roleFP.grund}`}`);
    if (roleFP.ok) {
      const navZuord = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
      o.ok(navZuord.ok, `ecran « FUHRPARK > Auto ↔ Mitarbeiter » atteint (role Fuhrpark)${navZuord.ok ? "" : ` — ${navZuord.grund}`}`);
      const navFs = await naviZu(page, o, "FUHRPARK", "Führerscheine");
      o.ok(navFs.ok, `ecran « FUHRPARK > Führerscheine » atteint${navFs.ok ? "" : ` — ${navFs.grund}`}`);
      if (navFs.ok) {
        await o.attendre(1500);
        const dom = await page.evaluate(() => ({
          corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400),
          compteurMatch: ((document.body.innerText || "").match(/\d+\s*\/\s*\d+/) || [])[0] || null,
          lignesTable: document.querySelectorAll("table tbody tr").length,
        }));
        o.mesure("s45_fzfuehrerschein_ecran", dom);
        o.ok(!!dom.compteurMatch, `un compteur « n/m » (permis) est affiche sur l'ecran Führerscheine (corps lu : « ${dom.corps.slice(0, 150)} »)`);
      }
    }

    // (2) role Verwaltung — dokumente (Führerschein en Personalakte).
    const roleVW = await profilWechseln(page, o, "Verwaltung");
    o.ok(roleVW.ok, `role « Verwaltung » actif${roleVW.ok ? "" : ` — ${roleVW.grund}`}`);
    if (roleVW.ok) {
      const navDok = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      o.ok(navDok.ok, `ecran « PERSONAL & KOSTEN > Dokumente & Scheine » atteint (role Verwaltung)${navDok.ok ? "" : ` — ${navDok.grund}`}`);
      if (navDok.ok) {
        await o.attendre(1500);
        const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400));
        o.mesure("s45_dokumente_corps", corps);
        o.ok(/f[üu]hrerschein/i.test(corps), `le vocabulaire Führerschein est present sur Dokumente & Scheine (corps lu : « ${corps.slice(0, 150)} »)`);
      }
    }

    // (3) role Fahrgemeinschaft — conducteur refuse, passager accepte.
    const roleFG = await profilWechseln(page, o, "Fahrgemeinschaft");
    o.ok(roleFG.ok, `role « Fahrgemeinschaft » actif${roleFG.ok ? "" : ` — ${roleFG.grund}`}`);
    if (roleFG.ok) {
      const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      o.ok(navFg.ok, `ecran « UNTERKUNFT & FAHRTEN > Fahrgemeinschaft » atteint${navFg.ok ? "" : ` — ${navFg.grund}`}`);
      if (navFg.ok) {
        await o.attendre(1200);
        const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300));
        o.mesure("s45_fahrgemeinschaft_corps", corps);
      }
    }

    // (4) Wochenplan inchange.
    const roleEL = await profilWechseln(page, o, "Einsatzleitung");
    if (roleEL.ok) {
      const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navWp.ok, `ecran « PLANUNG > Wochenplan » atteint (role Einsatzleitung)${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    }

    // (5) role master — Stammdaten > droits (retrait d'un droit en session vivante).
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    o.ok(roleAdmin.ok, `role « Administrator » actif${roleAdmin.ok ? "" : ` — ${roleAdmin.grund}`}`);
    if (roleAdmin.ok) {
      const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(navStamm.ok, `ecran « VERWALTUNG > Stammdaten » atteint (role Administrator)${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
      if (navStamm.ok) {
        await o.attendre(1500);
        const domRoles = await page.evaluate(() => ({
          onglets: [...document.querySelectorAll("button,[role=tab]")].map((b) => (b.innerText || "").trim()).filter((t) => t && t.length < 40).slice(0, 40),
          corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300),
        }));
        o.mesure("s45_stammdaten_onglets", domRoles);
        const ongletDroits = domRoles.onglets.find((t) => /recht|rolle|droit/i.test(t));
        o.mesure("s45_onglet_droits", ongletDroits || null);
      }
    }

    // (6) Verlauf.
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);

    o.mesure("s45_bilan", { sol_seme: false, motif: "recon d'ecran seulement a ce passage — voir notes du rendu" });
  },
};
