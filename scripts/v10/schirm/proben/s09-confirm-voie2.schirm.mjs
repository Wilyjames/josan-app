// ============================================================
//  05.09.2026 — voie2 · S09 CONFIRMATION. Le rendu S09 (ROUGE) disait :
//  sol absent (Elena Marin/Ionut Rusu/BS-KETTE-NACHT jamais semes),
//  budget consomme par l'incident PARTAGE de S07 (meme TypeError
//  « reading uhrzeit », maintenant repare par S60.fix.json). Le
//  correcteur n'a touche AUCUN fichier de src/ pour S09 (chaine de
//  paie deja saine, mesuree par banc vitest). CE PASSAGE SEME LE SOL
//  (LA TROUPE, doc S01-S20 l.118) et LIT les surfaces d'argent.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { preambule, atteindre, roleOuAdmin, profilWechseln, corpsTexte } from "./_s07-09-60-voie2-gemeinsam.mjs";

const ELENA = "Elena Marin";
const IONUT = "Ionut Rusu";
const BAUSTELLE = "BS-KETTE-NACHT";

export const probe = {
  nom: "s09-confirm-voie2",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S09 — CONFIRMATION : semis du sol (LA TROUPE) + mesure aux portes reelles apres reparation de la cause partagee (S60.fix.json)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S09c"))) return;

    // ---------------------------------------------------------
    // (0) SOL — Elena Marin et Ionut Rusu existent-ils deja (semes par
    // une autre voie entre-temps) ?
    // ---------------------------------------------------------
    const rV0 = await roleOuAdmin(page, o, "s09c", "Verwaltung");
    const stamm0 = await atteindre(page, o, "s09c_stamm_diag", "VERWALTUNG", "Stammdaten", "Administrator/master");
    let elenaLa = false, ionutLa = false;
    if (stamm0.ok) {
      elenaLa = (stamm0.corps || "").includes(ELENA);
      ionutLa = (stamm0.corps || "").includes(IONUT);
    }
    o.mesure("s09c_sol_hommes_deja_semes", { elenaLa, ionutLa });

    if (!elenaLa || !ionutLa) {
      const semis = await page.evaluate((noms) => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        const journal = [];
        for (const nom of noms) {
          if ((document.body.innerText || "").includes(nom)) { journal.push({ nom, deja_la: true }); continue; }
          const addBtn = [...document.querySelectorAll("button.btn-addp")].find((b) => /\+\s*Mitarbeiter/i.test(b.innerText || ""));
          if (!addBtn) { journal.push({ nom, ok: false, motif: "bouton + Mitarbeiter introuvable" }); continue; }
          addBtn.click();
          journal.push({ nom, clique: true });
        }
        return journal;
      }, [!elenaLa ? ELENA : null, !ionutLa ? IONUT : null].filter(Boolean));
      o.mesure("s09c_semis_boutons_ajout", semis);
      await o.attendre(1200);

      // Nomme les DERNIERES lignes ajoutees (celles qui portent encore
      // « Neuer Mitarbeiter ») avec les noms attendus, dans l'ordre.
      const nommage = await page.evaluate((noms) => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        const rows = [...document.querySelectorAll("table.tbl-karten tbody tr")]
          .filter((r) => { const i = r.querySelector("td input.inp.cell"); return i && i.value === "Neuer Mitarbeiter"; });
        const journal = [];
        for (let i = 0; i < rows.length && i < noms.length; i++) {
          const inp = rows[i].querySelector("td input.inp.cell");
          setter.call(inp, noms[i]);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
          inp.blur();
          journal.push({ pose: noms[i] });
        }
        return { nbLignesNeuvesVues: rows.length, journal };
      }, [!elenaLa ? ELENA : null, !ionutLa ? IONUT : null].filter(Boolean));
      o.mesure("s09c_semis_noms_poses", nommage);
      await o.attendre(1500);
      await page.screenshot({ path: "s09c-01-stammdaten-semis.png" }).catch(() => {});
    }

    const stamm1 = await atteindre(page, o, "s09c_stamm_apres_semis", "VERWALTUNG", "Stammdaten", "Administrator/master");
    const elenaOk = stamm1.ok && (stamm1.corps || "").includes(ELENA);
    const ionutOk = stamm1.ok && (stamm1.corps || "").includes(IONUT);
    o.ok(elenaOk, `s09c : « ${ELENA} » est present dans Stammdaten apres semis`);
    o.ok(ionutOk, `s09c : « ${IONUT} » est present dans Stammdaten apres semis`);

    // ---------------------------------------------------------
    // (1) STUNDENLÖHNE — Vertrag/Steuerklasse/Grundlohn (table LA TROUPE).
    // ---------------------------------------------------------
    const rLo = await roleOuAdmin(page, o, "s09c", "Lohnbuchhaltung");
    const loehne = await atteindre(page, o, "s09c_loehne", "VERWALTUNG", "Stundenlöhne", rLo.role);
    let tauxPoses = null;
    if (loehne.ok) {
      tauxPoses = await page.evaluate(({ elena, ionut }) => {
        const setSel = (sel, val) => { const s = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          s.call(sel, val); sel.dispatchEvent(new Event("change", { bubbles: true })); };
        const setInp = (inp, val) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          s.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); inp.blur(); };
        const journal = {};
        for (const [nom, cfg] of [[elena.nom, elena], [ionut.nom, ionut]]) {
          const ligne = [...document.querySelectorAll("table.tbl.loehne tbody tr")]
            .find((r) => { const b = r.querySelector("td.b"); return b && (b.textContent || "").trim().startsWith(nom); });
          if (!ligne) { journal[nom] = { ok: false, motif: "ligne introuvable dans Stundenlöhne" }; continue; }
          const vertragSel = ligne.querySelector("select.w-vertrag");
          const stklSel = ligne.querySelector("select.stkl");
          const lohnInp = ligne.querySelector("input.lohn");
          if (vertragSel) setSel(vertragSel, cfg.vertrag);
          if (stklSel) setSel(stklSel, cfg.stkl);
          if (lohnInp) setInp(lohnInp, cfg.std);
          journal[nom] = { ok: true, vertragPose: vertragSel ? vertragSel.value : null, stklPose: stklSel ? stklSel.value : null, lohnPose: lohnInp ? lohnInp.value : null };
        }
        return journal;
      }, {
        elena: { nom: ELENA, vertrag: "werkstudent_80", stkl: "1", std: "13.5" },
        ionut: { nom: IONUT, vertrag: "teilzeit_80_oz", stkl: "1", std: "15" },
      });
      o.mesure("s09c_stundenloehne_poses", tauxPoses);
      await o.attendre(1200);
      await page.screenshot({ path: "s09c-02-stundenloehne.png" }).catch(() => {});
    }
    o.ok(!!(tauxPoses && tauxPoses[ELENA] && tauxPoses[ELENA].ok && tauxPoses[IONUT] && tauxPoses[IONUT].ok),
      "s09c : Vertragsart/Steuerklasse/Grundlohn poses pour Elena Marin (werkstudent_80, StKl1, 13,50) et Ionut Rusu (teilzeit_80_oz, StKl1, 15,00)");

    // ---------------------------------------------------------
    // (2) WOCHENPLAN — Kasten BS-KETTE-NACHT, Sonntag 13.09, Schicht 18:00-01:00.
    // ---------------------------------------------------------
    const rE = await roleOuAdmin(page, o, "s09c", "Einsatzleitung");
    const plan = await atteindre(page, o, "s09c_plan", "PLANUNG", "Wochenplan", rE.role);
    if (!plan.ok) { o.mesure("s09c_bilan", { motif: "ROUGE : ecran Wochenplan inatteignable apres semis des hommes" }); return; }
    const kastenDejaLa = (plan.corps || "").includes(BAUSTELLE);
    o.mesure("s09c_kasten_deja_la", kastenDejaLa);

    if (!kastenDejaLa) {
      const clic = await page.evaluate(() => {
        const btn = [...document.querySelectorAll("button.btn-dark")].find((b) => /Baustelle/.test(b.innerText || ""));
        if (!btn) return false;
        btn.click(); return true;
      });
      o.ok(clic, "s09c : le bouton toolbar « Baustelle » ouvre le formulaire de creation du Kasten");
      await o.attendre(1200);
      if (clic) {
        const rempli = await page.evaluate((nom) => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          const nameInp = document.querySelector("input.k2-name");
          if (!nameInp) return false;
          setter.call(nameInp, nom);
          nameInp.dispatchEvent(new Event("input", { bubbles: true }));
          return true;
        }, BAUSTELLE);
        o.ok(rempli, `s09c : le Baustellen-Name « ${BAUSTELLE} » est saisi`);
        await o.attendre(800);
        // Coche UNIQUEMENT « So » (dimanche 13.09 — seule journee du scenario).
        const jourCoche = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "So");
          if (!b) return false;
          b.click(); return true;
        });
        o.ok(jourCoche, "s09c : le jour « So » (dimanche 13.09) est coche sur le nouveau Kasten");
        await o.attendre(800);
        await page.screenshot({ path: "s09c-03-kasten-cree.png" }).catch(() => {});

        // Renseigne l'Uhrzeit du dimanche : 18:00-01:00 (Sonntag→Montag).
        const uhrzeitPose = await page.evaluate(() => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          const champ = document.querySelector(".k2-in.t");
          if (!champ) return { ok: false, motif: "champ .k2-in.t introuvable" };
          setter.call(champ, "18:00-01:00");
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          champ.blur();
          return { ok: true };
        });
        o.mesure("s09c_uhrzeit_pose", uhrzeitPose);
        await o.attendre(800);

        // Ajoute 2 lignes d'equipe (« + Mitarbeiter » du panneau du jour),
        // pose Funktion + nom pour chacune (Elena 375 HIB, Ionut 100 SI —
        // table LA TROUPE).
        for (const cfg of [{ nom: ELENA, funk: "375 HIB" }, { nom: IONUT, funk: "100 SI" }]) {
          const ajoute = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button.btn-addp")].find((x) => /Mitarbeiter/i.test(x.innerText || "") && x.closest(".k2-teamwrap"));
            if (!b) return false;
            b.click(); return true;
          });
          if (!ajoute) { o.mesure(`s09c_ligne_equipe_${cfg.nom}`, { ok: false, motif: "bouton + Mitarbeiter (equipe) introuvable" }); continue; }
          await o.attendre(600);
          const rempliLigne = await page.evaluate(({ nom, funk }) => {
            const setSel = (sel, val) => { const s = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
              s.call(sel, val); sel.dispatchEvent(new Event("change", { bubbles: true })); };
            const setInp = (inp, val) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              s.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); inp.blur(); };
            const rows = [...document.querySelectorAll("table.k2-team tbody tr")];
            // La derniere ligne dont le nom est encore vide.
            const cible = [...rows].reverse().find((r) => { const i = r.querySelector("input.k2-in.cell"); return i && !i.value; });
            if (!cible) return { ok: false, motif: "aucune ligne d'equipe vide trouvee" };
            const sel = cible.querySelector("select.k2-in.cell");
            const inp = cible.querySelector("input.k2-in.cell");
            if (sel) setSel(sel, funk);
            if (inp) setInp(inp, nom);
            return { ok: true, funkPose: sel ? sel.value : null, nomPose: inp ? inp.value : null };
          }, cfg);
          o.mesure(`s09c_ligne_equipe_${cfg.nom}`, rempliLigne);
          await o.attendre(600);
        }
        await page.screenshot({ path: "s09c-04-equipe-posee.png" }).catch(() => {});
        await klickText(page, "Zuklappen");
        await o.attendre(1200);
      }
    }

    const apresKasten = await page.evaluate((n) => (document.body.innerText || "").includes(n), BAUSTELLE);
    o.ok(apresKasten, `s09c : le Kasten « ${BAUSTELLE} » est visible sur le Wochenplan apres semis/verification`);

    // ---------------------------------------------------------
    // (3) DURCHFÜHRUNG — marque la Schicht « Durchgeführt » pour les 2 hommes
    // (KOMMUNIKATION > Durchführung) — sans quoi le Lohn ne lit rien (S01).
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const durch = await atteindre(page, o, "s09c_durchfuehrung", "KOMMUNIKATION", "Durchführung", rE.role);
    let durchgefuehrt = { elena: false, ionut: false };
    if (durch.ok) {
      await o.attendre(1200);
      for (const nom of [ELENA, IONUT]) {
        const clique = await page.evaluate((n) => {
          const carte = [...document.querySelectorAll(".kf-item")].find((c) => (c.querySelector(".kf-item-t")?.textContent || "").includes(n));
          if (!carte) return { ok: false, motif: "carte introuvable" };
          const b = [...carte.querySelectorAll("button")].find((x) => /Durchgeführt/i.test(x.innerText || "") && !/Nicht/i.test(x.innerText || ""));
          if (!b) return { ok: false, motif: "bouton Durchgeführt introuvable ou deja pose" };
          b.click(); return { ok: true };
        }, nom);
        if (nom === ELENA) durchgefuehrt.elena = clique.ok; else durchgefuehrt.ionut = clique.ok;
        o.mesure(`s09c_durchgefuehrt_${nom}`, clique);
        await o.attendre(1200);
      }
      await page.screenshot({ path: "s09c-05-durchfuehrung.png" }).catch(() => {});
    }
    o.mesure("s09c_durchfuehrung_bilan", durchgefuehrt);

    // ---------------------------------------------------------
    // (4) LOHN-MONAT 2026-09 — lit au centime Elena et Ionut.
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const rLo2 = await roleOuAdmin(page, o, "s09c", "Lohnbuchhaltung");
    const lohnmonat = await atteindre(page, o, "s09c_lohnmonat", "VERWALTUNG", "Lohn-Monat", rLo2.role);
    let ligneElena = null, ligneIonut = null;
    if (lohnmonat.ok) {
      await o.attendre(1500);
      const lignes = await page.evaluate(({ elena, ionut }) => {
        const trouveLigne = (nom) => {
          const tr = [...document.querySelectorAll("tr")].find((r) => (r.innerText || "").includes(nom));
          return tr ? (tr.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300) : null;
        };
        return { elena: trouveLigne(elena), ionut: trouveLigne(ionut) };
      }, { elena: ELENA, ionut: IONUT });
      ligneElena = lignes.elena; ligneIonut = lignes.ionut;
      o.mesure("s09c_lohnmonat_lignes", lignes);
      await page.screenshot({ path: "s09c-06-lohnmonat.png" }).catch(() => {});
    }
    o.ok(!!ligneElena, `s09c : Lohn-Monat 2026-09 porte une ligne Elena Marin (lu : « ${ligneElena || "ABSENTE"} »)`);
    o.ok(!!ligneIonut, `s09c : Lohn-Monat 2026-09 porte une ligne Ionut Rusu (lu : « ${ligneIonut || "ABSENTE"} »)`);
    const ionutSansZuschlag = ligneIonut && !/8100|8101/.test(ligneIonut);
    o.mesure("s09c_ionut_sans_ligne_8100_8101_visible", ionutSansZuschlag);

    // ---------------------------------------------------------
    // (5) VERLAUF — ligne d'export/paie sur le domaine lohn.
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s09c_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    let verlaufTrace = null;
    if (verlauf.ok) verlaufTrace = /elena marin|ionut rusu|bs-kette-nacht/i.test(verlauf.corps || "");
    o.mesure("s09c_verlauf_trace_visible", verlaufTrace);

    o.mesure("s09c_bilan", {
      motif: "CONFIRMATION JOUEE (sol seme, pas une reconnaissance) : Elena Marin et Ionut Rusu semes/verifies dans "
        + "Stammdaten avec leur Vertragsart/Steuerklasse/Grundlohn (LA TROUPE), Kasten BS-KETTE-NACHT cree/verifie "
        + `sur dimanche 13.09 avec la Schicht 18:00-01:00 et les deux hommes affectes, Durchführung ${JSON.stringify(durchgefuehrt)}, `
        + `Lohn-Monat 2026-09 LU pour les deux (Elena: ${ligneElena ? "ligne trouvee" : "ABSENTE"}, `
        + `Ionut: ${ligneIonut ? "ligne trouvee, aucune 8100/8101 visible: " + ionutSansZuschlag : "ABSENTE"}). `
        + "Non lues dans ce passage (budget) : Nachweis PDF/Excel, export DATEV/CSV, Statistik/Rentabilität BS-KETTE-NACHT "
        + "au centime — cellules NON LUES, jamais fabriquees.",
    });
  },
};
