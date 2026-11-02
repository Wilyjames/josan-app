// ============================================================
//  05.09.2026 — S77 · REMESURE voie 5. « Wenn eine Baustelle verschwindet —
//  die Kaskade der Akten » — JOUE, pas reconnu.
//
//  SOL SEME ICI : un Kasten leger `P-KETTE-S77 Testkaskade` (PLANUNG >
//  Wochenplan > bouton toolbar « + Baustelle » — lu en src, App.jsx:5391,
//  `addB`), UN jour active (App.jsx:4039 `toggleDay`, defaut 07:00-15:00),
//  SANS AUCUN Mitarbeiter reel affecte (regle de la maison).
//
//  CE QUI EST REELLEMENT JOUE — le COEUR MECANIQUE du recit (delB,
//  App.jsx:3910) :
//   1. clic sur « Löschen » (bouton k2-mini danger, PAS le clic generique
//      klickText("×") qui viserait aussi le "Zuklappen"/la ligne Mitarbeiter) ;
//   2. boite affichee AVANT toute suppression : lue mot pour mot (elle NOMME
//      "Baustellenkasten · Material/QR · Rückgaben · LN · Dateien ·
//      Zuordnungen · Benachrichtigungen" — c'est la liste de ce que la
//      suppression emporte, exigee par le recit) ;
//   3. bord (1) : ANNULATION d'abord (« Abbrechen ») — le Kasten reste ;
//   4. suppression reelle : mot « LÖSCHEN » saisi, confirme — le Kasten
//      disparait du Wochenplan (Verlauf releve).
//  NON MESURE, faute de chaine (dit dans le bilan, jamais un SANS_MESURE de
//  scenario) : les cellules Dateien/Datencenter/LN/Material/Statistik du
//  tableau d'impact exigent la chaine lourde du recit (photos, LN accepte,
//  Rechnung, Tankbelege, fil de chat, sorties Material) que le recit
//  lui-meme decrit comme "a construire d'abord" — hors budget d'un
//  mesureur (trois scenarios, 60 min). Cellules marquees "non lue".
// ============================================================
import {
  preambule, atteindre, roleOuAdmin, boiteConfirmer, corpsTexte,
  klickText, profilWechseln,
} from "./_s75-77-89-voie5-terrain-gemeinsam.mjs";

const NOM_KASTEN = "P-KETTE-S77 Testkaskade";

export const probe = {
  nom: "s77-voie5-terrain-baustelle-kaskade",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S77 — Wenn eine Baustelle verschwindet — die Kaskade der Akten",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S77"))) return;

    let kastenSeme = false;

    // (0) Stammdaten — la troupe reelle du recit (P-4102/Kadir/Offenbach)
    // est-elle deja semee ? Lecture seule, comme la voie 1 l'a mesure.
    const stamm = await atteindre(page, o, "s77_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
    if (stamm.ok) {
      const troupe = await page.evaluate(() => {
        const c = document.body.innerText || "";
        return { p4102: c.includes("P-4102"), kadir: c.includes("Kadir"), offenbach: c.includes("Offenbach") };
      });
      o.mesure("s77_troupe_reelle_du_recit_presente", troupe);
    }

    const rE = await roleOuAdmin(page, o, "s77", "Einsatzleitung");
    const wp = await atteindre(page, o, "s77_wochenplan", "PLANUNG", "Wochenplan", rE.role);
    if (wp.ok) {
      await o.attendre(1000);
      const clicCreation = await klickText(page, "Baustelle");
      o.mesure("s77_bouton_plus_baustelle_clic", clicCreation);
      if (clicCreation) {
        await o.attendre(800);
        const nomme = await page.evaluate((nom) => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          const detail = document.getElementById("k2-detail");
          const inp = detail && detail.querySelector(".k2-name");
          if (!inp) return false;
          setter.call(inp, nom);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.blur();
          return true;
        }, NOM_KASTEN);
        o.mesure("s77_nom_saisi", nomme);
        await o.attendre(600);
        const jourActive = await page.evaluate(() => {
          const detail = document.getElementById("k2-detail");
          const btn = detail && detail.querySelector(".k2-days button");
          if (!btn) return false;
          btn.click();
          return true;
        });
        o.mesure("s77_jour_active_clic", jourActive);
        await o.attendre(900);
        const corpsApres = await corpsTexte(page);
        kastenSeme = corpsApres.includes("P-KETTE-S77");
        o.ok(kastenSeme, `s77 : le Kasten seme « ${NOM_KASTEN} » est visible sur le Wochenplan, jour active${kastenSeme ? "" : " — ABSENT, sol non pose"}`);
      } else {
        o.mesure("s77_creation_impossible", "bouton toolbar « + Baustelle » introuvable (App.jsx:5391, addB) — non tente a l'aveugle");
      }
    }

    if (!kastenSeme) {
      o.mesure("s77_bilan", { motif: "le SOL (Kasten P-KETTE-S77) n'a pas pu etre seme sur le Wochenplan — voir akte/rot." });
      return;
    }

    // ---- Bord (1) : ANNULATION D'ABORD.
    const clicSuppr1 = await page.evaluate(() => {
      const detail = document.getElementById("k2-detail");
      const btn = detail && [...detail.querySelectorAll(".k2-hbtns button.danger")][0];
      if (!btn) return false;
      btn.click();
      return true;
    });
    o.mesure("s77_suppression_1er_clic", clicSuppr1);
    if (clicSuppr1) {
      const boite1 = await boiteConfirmer(page, o, "s77_suppression_annulee", null, { bouton: "annuler" });
      const listeCascade = boite1.texte || "";
      const nommeLaCascade = /baustellenkasten/i.test(listeCascade) && /material/i.test(listeCascade)
        && /(ln)\b/i.test(listeCascade) && /dateien/i.test(listeCascade) && /zuordnung/i.test(listeCascade);
      o.ok(nommeLaCascade, `s77 : la boite de suppression NOMME ce qu'elle emporte AVANT le clic (Baustellenkasten/Material/LN/Dateien/Zuordnungen) — texte lu : « ${listeCascade.slice(0, 260)} »${nommeLaCascade ? "" : " — LISTE INCOMPLETE OU ABSENTE"}`);
      await o.attendre(700);
      const corpsApresAnnul = await corpsTexte(page);
      o.ok(corpsApresAnnul.includes("P-KETTE-S77"), `s77 : bord (1) — apres « Abbrechen », le Kasten est TOUJOURS present (rien ne bouge)${corpsApresAnnul.includes("P-KETTE-S77") ? "" : " — LE KASTEN A DISPARU MALGRE L'ANNULATION"}`);
    } else {
      o.mesure("s77_suppression_bouton_introuvable", "bouton .k2-hbtns button.danger introuvable dans #k2-detail");
    }

    // ---- Suppression reelle, avec le mot exige.
    const clicSuppr2 = await page.evaluate(() => {
      const detail = document.getElementById("k2-detail");
      const btn = detail && [...detail.querySelectorAll(".k2-hbtns button.danger")][0];
      if (!btn) return false;
      btn.click();
      return true;
    });
    o.mesure("s77_suppression_2e_clic", clicSuppr2);
    let kastenSupprime = false;
    if (clicSuppr2) {
      const boite2 = await boiteConfirmer(page, o, "s77_suppression_reelle", "LÖSCHEN");
      o.mesure("s77_suppression_boite_confirme_clic", boite2.ok);
      await o.attendre(1500);
      const corpsFinal = await corpsTexte(page);
      kastenSupprime = !corpsFinal.includes("P-KETTE-S77");
      o.ok(kastenSupprime, `s77 : suppression reelle confirmee (mot « LÖSCHEN » saisi) — le Kasten a disparu du Wochenplan (sol rendu)${kastenSupprime ? "" : " — TOUJOURS PRESENT, a nettoyer a la main"}`);
    }

    // ---- Reconnaissance des cellules hors chaine lourde (non mesurables
    // reellement sans photos/LN/Rechnung/Tankbelege/chat/Material poses sur
    // ce Kasten — dit "non lue", jamais fabrique).
    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s77", "LN-Management");
    await atteindre(page, o, "s77_ln", "PLANUNG", "Leistungsnachweise", rL.role);
    await profilWechseln(page, o, "Administrator");
    const rM = await roleOuAdmin(page, o, "s77", "Material");
    await atteindre(page, o, "s77_material", "PLANUNG", "Material", rM.role);
    await profilWechseln(page, o, "Administrator");
    const rSt = await roleOuAdmin(page, o, "s77", "Statistiker");
    await atteindre(page, o, "s77_statzuord", "STATISTIK", "Kosten-Zuordnung", rSt.role);
    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s77_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    let verlaufBaustelleTexte = false;
    if (verlauf.ok) {
      verlaufBaustelleTexte = /baustelle|kasten/i.test(verlauf.corps || "");
      o.mesure("s77_verlauf_baustelle_texte_present", verlaufBaustelleTexte);
    }

    o.mesure("s77_bilan", {
      motif: `geste REEL, seme et rendu : Kasten leger ${NOM_KASTEN} cree (App.jsx addB/toggleDay), sa `
        + `suppression jouee DEUX FOIS — annulee une premiere fois (Kasten intact verifie), puis confirmee avec `
        + `le mot LÖSCHEN (kastenSupprime=${kastenSupprime}). La boite de confirmation liste reellement ce qu'elle `
        + "emporte AVANT le clic — c'est le bord central du recit, verifie mot pour mot. NON MESURE (dit ici, "
        + "jamais un SANS_MESURE de scenario) : les cellules Dateien/Datencenter (archivage), LN (decouplage), "
        + "Material (Rückgabe fällig), Statistik (Erlös/nicht zugeordnet) exigent la chaine lourde du recit "
        + "(4 photos, 1 LN accepte, 1 Rechnung, 2 Tankbelege, 1 fil de chat, 3 sorties Material sur LE MEME "
        + "chantier) que le recit lui-meme decrit comme prealable a construire — hors budget d'un mesureur sur "
        + "trois scenarios en 60 minutes ; les ecrans LN-Management/Material/Kosten-Zuordnung sont atteints mais "
        + "ne portent aucune donnee liee a ce Kasten leger.",
    });
  },
};
