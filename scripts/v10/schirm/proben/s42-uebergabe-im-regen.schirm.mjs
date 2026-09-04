// ============================================================
//  05.09.2026 — S42 · « Die Übergabe im Regen: A → B und ein Fehlschlag »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, lot S41-S45, voie 4).
//  Recon d'ecran : atteint-on, sous le bon role, les surfaces nommees
//  par le tableau d'impact ? Aucune ecriture reelle a ce passage.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, groupes } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

export const probe = {
  nom: "s42-uebergabe-im-regen",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S42 — Die Übergabe im Regen (Material transfer A→B, remise partielle, Fehlschlag)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // (1) role Teamleiter — Material-QR (tablette fourgon, transfert A→B).
    const roleTL = await profilWechseln(page, o, "Teamleiter");
    o.ok(roleTL.ok, `role « Teamleiter » actif${roleTL.ok ? "" : ` — ${roleTL.grund} (tuiles : ${JSON.stringify(roleTL.tuiles || [])})`}`);
    if (roleTL.ok) {
      const navMat = await naviZu(page, o, "PLANUNG", "Material-QR");
      o.ok(navMat.ok, `ecran « PLANUNG > Material-QR » atteint (role Teamleiter)${navMat.ok ? "" : ` — ${navMat.grund}`}`);
      if (navMat.ok) {
        await o.attendre(1500);
        const onglets = await page.evaluate(() => [...document.querySelectorAll("button,[role=tab]")].map((b) => (b.innerText || "").trim()).filter((t) => t && t.length < 40).slice(0, 40));
        o.mesure("s42_teamleiter_matverfolgung_onglets", onglets);
        const boutonTransfert = await page.evaluate(() => [...document.querySelectorAll("button")].some((b) => /transfer|verlegung|von.*nach/i.test(b.innerText || "")));
        o.mesure("s42_bouton_transfert_visible_sans_ouverture_onglet", boutonTransfert);
      }
    }

    // (2) role Mitarbeiter — MaterialAktionSheet (les trois issues voll/
    // teilweise/abgelehnt) : tab « Prüfung » sous Material-QR, telephone.
    const roleMA = await profilWechseln(page, o, "Mitarbeiter");
    o.ok(roleMA.ok, `role « Mitarbeiter » actif${roleMA.ok ? "" : ` — ${roleMA.grund}`}`);
    if (roleMA.ok) {
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await o.attendre(1000);
      let navMaQr = await naviZu(page, o, "PLANUNG", "Material-QR");
      if (!navMaQr.ok) {
        const g = await groupes(page);
        o.mesure("s42_mitarbeiter_groupes_menu", g);
        for (const grp of g) { const t = await naviZu(page, o, grp, "Material-QR"); if (t.ok) { navMaQr = t; navMaQr.groupe_reel = grp; break; } }
      }
      o.ok(navMaQr.ok, `ecran Material-QR atteint sous Mitarbeiter (telephone)${navMaQr.ok ? "" : ` — ${navMaQr.grund}`}`);
      if (navMaQr.ok) {
        await o.attendre(1500);
        const onglets = await page.evaluate(() => [...document.querySelectorAll("button,[role=tab]")].map((b) => (b.innerText || "").trim()).filter((t) => t && t.length < 40).slice(0, 40));
        o.mesure("s42_mitarbeiter_matverfolgung_onglets", onglets);
        const ongletPruefung = onglets.find((t) => /pr[üu]fung/i.test(t));
        o.ok(!!ongletPruefung, `un onglet « Prüfung » (les issues voll/teilweise/abgelehnt) existe pour le Mitarbeiter (onglets lus : ${JSON.stringify(onglets)})`);
      }
      await page.setViewport({ width: 1280, height: 900 });
    }

    // (3) role Material — MaterialVerfolgung, filtre par Baustelle.
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `role « Material » actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (roleMat.ok) {
      const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
      o.ok(navQr.ok, `ecran « PLANUNG > Material-QR » atteint (role Material)${navQr.ok ? "" : ` — ${navQr.grund}`}`);
    }

    // (4) Baustellen-Postfach, Mitteilungen (chat), Fahrgemeinschaft (inchange).
    const navPost = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
    o.ok(navPost.ok, `ecran « PLANUNG > Baustellen-Postfach » atteint${navPost.ok ? "" : ` — ${navPost.grund}`}`);
    const navMsgs = await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen");
    o.ok(navMsgs.ok, `ecran « KOMMUNIKATION > Mitteilungen » (chat) atteint${navMsgs.ok ? "" : ` — ${navMsgs.grund}`}`);
    const navDurch = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.ok(navDurch.ok, `ecran « KOMMUNIKATION > Durchführung » atteint${navDurch.ok ? "" : ` — ${navDurch.grund}`}`);
    const roleFG = await profilWechseln(page, o, "Fahrgemeinschaft");
    o.ok(roleFG.ok, `role « Fahrgemeinschaft » actif${roleFG.ok ? "" : ` — ${roleFG.grund}`}`);
    if (roleFG.ok) {
      const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      o.ok(navFg.ok, `ecran « UNTERKUNFT & FAHRTEN > Fahrgemeinschaft » atteint${navFg.ok ? "" : ` — ${navFg.grund}`}`);
    }

    // (5) Verlauf.
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    o.ok(roleAdmin.ok, `retour role Administrator${roleAdmin.ok ? "" : ` — ${roleAdmin.grund}`}`);
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);

    o.mesure("s42_bilan", { sol_seme: false, motif: "recon d'ecran seulement a ce passage — voir notes du rendu" });
  },
};
