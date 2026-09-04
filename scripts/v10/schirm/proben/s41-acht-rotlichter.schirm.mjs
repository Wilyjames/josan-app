// ============================================================
//  04.09.2026 (nuit) — S41 · « Acht Rotlichter am Sonntagabend »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, lot S41-S45, phase
//  scenarios terrain hors V10, voie 4).
//
//  Le compte MAITRE porte tous les droles via « Profil wechseln »
//  (fait etabli par s01-kasten-sonntagabend, reutilise ici — voir
//  profilWechseln importe de ce fichier).
//
//  CE QUE CETTE SONDE MESURE : les ecrans nommes par le tableau
//  d'impact de S41 sont-ils atteints, sous le bon role, avec les
//  colonnes/boutons attendus ? Aucune ecriture reelle n'est tentee a
//  ce passage (recon) : la creation du Kasten P-S41-BAHNHOF-NORD et
//  des 8 unites QP-RL-00xx suppose un geste de creation d'Artikel/QR
//  qui n'existe qu'en Stammdaten — mesure d'abord si la troupe existe.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, groupes, eintraege, ARBEITSPLATZ, HANDY } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

export const probe = {
  nom: "s41-acht-rotlichter",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S41 — Acht Rotlichter am Sonntagabend (Material, radar 7 jours, QR)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // (0) La troupe P-S41-* est-elle deja semee ? Stammdaten (lecture seule).
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `ecran « VERWALTUNG > Stammdaten » atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    let corpsStamm = "";
    if (navStamm.ok) {
      await o.attendre(1500);
      corpsStamm = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      o.mesure("s41_troupe_stammdaten", {
        kowalski: corpsStamm.includes("Kowalski"),
        yilmaz: corpsStamm.includes("Yılmaz") || corpsStamm.includes("Yilmaz"),
        bahnhof_nord: corpsStamm.includes("BAHNHOF-NORD") || corpsStamm.includes("Bahnhof"),
      });
    }

    // (1) PLANUNG > Material — role material (Lagerlage/Bestand, l'article
    // rotlicht et ses unites QR, colonne Bestand).
    const roleMaterial = await profilWechseln(page, o, "Material");
    o.ok(roleMaterial.ok, `role « Material » actif${roleMaterial.ok ? "" : ` — ${roleMaterial.grund} (tuiles : ${JSON.stringify(roleMaterial.tuiles || [])})`}`);
    if (roleMaterial.ok) {
      const navMat = await naviZu(page, o, "PLANUNG", "Material");
      o.ok(navMat.ok, `ecran « PLANUNG > Material » atteint (role Material)${navMat.ok ? "" : ` — ${navMat.grund}`}`);
      if (navMat.ok) {
        await o.attendre(1500);
        const corpsMat = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300));
        o.mesure("s41_material_planung_ecran", { corps: corpsMat, note: "vue hebdomadaire (KW), pas le Bestand — le Bestand vit sous Material-QR > Artikel" });
      }

      // (1b) Material-QR (matverfolgung) : onglet « 📦 Artikel » porte le
      // Bestand par article ; « 🤖 Vorschläge » porte le radar de retour.
      const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
      o.ok(navQr.ok, `ecran « PLANUNG > Material-QR » (matverfolgung) atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
      if (navQr.ok) {
        await o.attendre(1500);
        const onglets = await page.evaluate(() => [...document.querySelectorAll("button,[role=tab]")].map((b) => (b.innerText || "").trim()).filter((t) => t && t.length < 40).slice(0, 40));
        o.mesure("s41_matverfolgung_onglets", onglets);
        const ongletArtikel = onglets.find((t) => /artikel/i.test(t));
        const ongletVorschlaege = onglets.find((t) => /vorschl[äa]ge/i.test(t));
        o.ok(!!ongletArtikel, `un onglet « Artikel » (Bestand) existe sous Material-QR (onglets lus : ${JSON.stringify(onglets)})`);
        if (ongletArtikel) {
          const clicArtikel = await page.evaluate((label) => {
            const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === label);
            if (!b) return false; b.click(); return true;
          }, ongletArtikel);
          if (clicArtikel) {
            await o.attendre(1500);
            const domArt = await page.evaluate(() => ({
              entetes: [...document.querySelectorAll("table thead th, table tr:first-child th")].map((h) => (h.innerText || "").trim()).filter(Boolean).slice(0, 20),
              rotlicht: (document.body.innerText || "").includes("Rotlicht") || (document.body.innerText || "").includes("ROTLICHT"),
              corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400),
            }));
            o.mesure("s41_artikel_bestand_ecran", domArt);
            o.ok(domArt.entetes.some((h) => /bestand/i.test(h)), `la colonne « Bestand » existe sous Material-QR > Artikel (entetes lus : ${JSON.stringify(domArt.entetes)})`);
          }
        }
        o.mesure("s41_onglet_radar_retour", ongletVorschlaege || null);
        o.ok(!!ongletVorschlaege, `un onglet « Vorschläge » (radar de retour) existe sous Material-QR (onglets lus : ${JSON.stringify(onglets)})`);
      }
    }

    // (2) PLANUNG > Wochenplan — inchange, sous einsatzleiter.
    const roleEL = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEL.ok, `role « Einsatzleitung » actif${roleEL.ok ? "" : ` — ${roleEL.grund}`}`);
    if (roleEL.ok) {
      const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navWp.ok, `ecran « PLANUNG > Wochenplan » atteint (role Einsatzleitung)${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    }

    // (3) KOMMUNIKATION > Bestätigungen — inchange (le scan de materiel
    // n'est pas une confirmation de Schicht).
    const navUnbest = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
    o.ok(navUnbest.ok, `ecran « KOMMUNIKATION > Bestätigungen » atteint${navUnbest.ok ? "" : ` — ${navUnbest.grund}`}`);

    // (4) PLANUNG > Baustellen-Postfach — la photo du depot.
    const navPost = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach");
    o.ok(navPost.ok, `ecran « PLANUNG > Baustellen-Postfach » atteint${navPost.ok ? "" : ` — ${navPost.grund}`}`);

    // (5) FUHRPARK > Auto ↔ Mitarbeiter — inchange (aucune Zuordnung nee
    // d'une sortie Lager).
    const roleFP = await profilWechseln(page, o, "Fuhrpark");
    o.ok(roleFP.ok, `role « Fuhrpark » actif${roleFP.ok ? "" : ` — ${roleFP.grund}`}`);
    if (roleFP.ok) {
      const navFz = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
      o.ok(navFz.ok, `ecran « FUHRPARK > Auto ↔ Mitarbeiter » (fzzuord) atteint${navFz.ok ? "" : ` — ${navFz.grund}`}`);
    }

    // (6) le profil mitarbeiter — MaterialMaBereich (le scan cote homme).
    const roleMA = await profilWechseln(page, o, "Mitarbeiter");
    o.ok(roleMA.ok, `role « Mitarbeiter » actif${roleMA.ok ? "" : ` — ${roleMA.grund} (tuiles : ${JSON.stringify(roleMA.tuiles || [])})`}`);
    if (roleMA.ok) {
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await o.attendre(1200);
      let navMaMat = await naviZu(page, o, "PLANUNG", "Material-QR");
      if (!navMaMat.ok) {
        const g = await groupes(page);
        o.mesure("s41_mitarbeiter_groupes_menu", g);
        // Le menu du Mitarbeiter peut porter Material-QR sous un autre
        // groupe (ou un libelle different) : on cherche l'entree partout
        // avant de conclure a un ecran manquant.
        for (const grp of g) {
          const tent = await naviZu(page, o, grp, "Material-QR");
          if (tent.ok) { navMaMat = tent; navMaMat.groupe_reel = grp; break; }
        }
      }
      o.ok(navMaMat.ok, `ecran « Material-QR » (MaterialMaBereich, telephone) atteint sous Mitarbeiter${navMaMat.ok ? ` (groupe : ${navMaMat.groupe_reel || "PLANUNG"})` : ` — ${navMaMat.grund}`}`);
      if (navMaMat.ok) {
        await o.attendre(1500);
        const domMa = await page.evaluate(() => ({
          scanBouton: [...document.querySelectorAll("button")].some((b) => /scan|qr/i.test(b.innerText || "")),
          corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300),
        }));
        o.mesure("s41_mitarbeiter_material_ecran", domMa);
      }
      await page.setViewport({ width: 1280, height: 900 });
    }

    // (7) PROTOKOLL > Verlauf — sous Administrator.
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    o.ok(roleAdmin.ok, `retour role Administrator${roleAdmin.ok ? "" : ` — ${roleAdmin.grund}`}`);
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);

    o.mesure("s41_bilan", { troupe_bahnhof_nord_semee: corpsStamm.includes("BAHNHOF-NORD"), sol_seme: false, motif: "recon d'ecran seulement a ce passage — voir notes du rendu" });
  },
};
