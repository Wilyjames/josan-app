// ============================================================
//  05.09.2026 — S43 · « Verlust, Schaden und der Abzug am 2. des Monats »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, lot S41-S45, voie 4).
//  Recon d'ecran. Aucune ecriture reelle a ce passage.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, groupes } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

export const probe = {
  nom: "s43-verlust-schaden-abzug",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S43 — Verlust, Schaden und der Abzug am 2. des Monats (Material→Lohnart 2000, mois clos)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // (1) role Material — remise defekt / Verlust.
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role « Material » actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (roleMat.ok) {
      const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
      o.ok(navQr.ok, `ecran « PLANUNG > Material-QR » atteint (role Material)${navQr.ok ? "" : ` — ${navQr.grund}`}`);
      if (navQr.ok) {
        await o.attendre(1500);
        const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400));
        const aVerlustSchaden = /verlust|defekt|schaden/i.test(corps);
        o.mesure("s43_material_verlust_schaden_texte", { corps, aVerlustSchaden });
        o.ok(aVerlustSchaden, `le vocabulaire Verlust/Defekt/Schaden est present sur l'ecran Material-QR (corps lu : « ${corps.slice(0, 150)} »)`);
      }
    }

    // (2) role Chefin — la surface des retenues (Kraftstoff-Leitstand porte
    // LeitstandRueckzahlungen : on cherche l'onglet, on ne le devine pas).
    const roleChefin = await profilWechseln(page, o, "Chefin");
    o.ok(roleChefin.ok, `role « Chefin » actif${roleChefin.ok ? "" : ` — ${roleChefin.grund} (tuiles : ${JSON.stringify(roleChefin.tuiles || [])})`}`);
    if (roleChefin.ok) {
      const navFuel = await naviZu(page, o, "PLANUNG", "Kraftstoff");
      o.ok(navFuel.ok, `ecran « PLANUNG > Kraftstoff » atteint (role Chefin)${navFuel.ok ? "" : ` — ${navFuel.grund}`}`);
      if (navFuel.ok) {
        await o.attendre(1500);
        const onglets = await page.evaluate(() => [...document.querySelectorAll("button,[role=tab]")].map((b) => (b.innerText || "").trim()).filter((t) => t && t.length < 40).slice(0, 40));
        o.mesure("s43_chefin_kraftstoff_onglets", onglets);
        const ongletRueck = onglets.find((t) => /r[üu]ckzahl|abzug|retenue/i.test(t));
        o.mesure("s43_onglet_rueckzahlungen", ongletRueck || null);
        o.ok(!!ongletRueck, `un onglet « Rückzahlungen/Abzüge » existe sous Kraftstoff pour la Chefin (onglets lus : ${JSON.stringify(onglets)})`);
      }
    }

    // (3) role Lohn — Lohn-Monat, bloc Abzüge (Lohnart 2000) et le verrou.
    const roleLohn = await profilWechseln(page, o, "Lohn");
    o.ok(roleLohn.ok, `role « Lohn » actif${roleLohn.ok ? "" : ` — ${roleLohn.grund}`}`);
    if (roleLohn.ok) {
      const navLm = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
      o.ok(navLm.ok, `ecran « VERWALTUNG > Lohn-Monat » atteint (role Lohn)${navLm.ok ? "" : ` — ${navLm.grund}`}`);
      if (navLm.ok) {
        await o.attendre(1500);
        const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400));
        o.mesure("s43_lohnmonat_corps", corps);
        const aAbzuege = /abz[üu]ge/i.test(corps);
        o.ok(aAbzuege, `le bloc « Abzüge » est nomme sur l'ecran Lohn-Monat (corps lu : « ${corps.slice(0, 150)} »)`);
      }
    }

    // (4) role Mitarbeiter — konto (Mein Konto), notification.
    const roleMA = await profilWechseln(page, o, "Mitarbeiter");
    o.ok(roleMA.ok, `role « Mitarbeiter » actif${roleMA.ok ? "" : ` — ${roleMA.grund}`}`);
    if (roleMA.ok) {
      const clicKonto = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button,a")].find((x) => (x.innerText || "").trim() === "Mein Konto");
        if (!b) return false; b.click(); return true;
      });
      o.ok(clicKonto, "l'entree « Mein Konto » se clique sous Mitarbeiter");
      if (clicKonto) await o.attendre(1200);
    }

    // (5) KOMMUNIKATION > Anträge — la voie de contestation.
    const navAntr = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(navAntr.ok, `ecran « KOMMUNIKATION > Anträge » atteint${navAntr.ok ? "" : ` — ${navAntr.grund}`}`);

    // (6) role LNB — LN inchange.
    const roleLnb = await profilWechseln(page, o, "LNB");
    o.mesure("s43_role_lnb_bascule", roleLnb);
    if (!roleLnb.ok) o.mesure("s43_role_lnb_tuiles", roleLnb.tuiles || []);
    if (roleLnb.ok) {
      const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
      o.ok(navLn.ok, `ecran « PLANUNG > Leistungsnachweise » atteint (role LNB)${navLn.ok ? "" : ` — ${navLn.grund}`}`);
    }

    // (7) Verlauf.
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    o.ok(roleAdmin.ok, `retour role Administrator${roleAdmin.ok ? "" : ` — ${roleAdmin.grund}`}`);
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);

    o.mesure("s43_bilan", { sol_seme: false, motif: "recon d'ecran seulement a ce passage — voir notes du rendu" });
  },
};
