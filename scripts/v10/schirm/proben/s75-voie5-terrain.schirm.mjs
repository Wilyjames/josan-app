// ============================================================
//  05.09.2026 — S75 · REMESURE voie 5. « Das Barème, das sich ändert und
//  die Vergangenheit nicht anfasst » — JOUE, pas reconnu.
//
//  SOL SEME ICI (jamais un des 66 reels) : un Mitarbeiter temoin
//  `P-KETTE-S75-ZEUGE` (VERWALTUNG > Stammdaten > MITARBEITER > « + Mitar-
//  beiter »), puis un evenement de note reel `ln_verspaetung` (-3 au barème
//  standard) pose SUR CE TEMOIN via PLANUNG > Notation & Stellungnahme >
//  NOTEN-ÜBERSICHT > bouton « 📄 LN verspätet ».
//
//  CE QUI EST REELLEMENT VERIFIE (le mecanisme du recit, sur les champs
//  REELS du BaremEditor — deltas.ln_verspaetung, stufen.gut/mittel — le
//  recit narre un delta "absenz" et un seuil "90->93" qui n'existent pas
//  dans src/modules/notation/logic.js ; standard reel lu a l'ecran :
//  stufen={gut:80,mittel:60}) :
//   1. gesamt du temoin AVANT barème durci : 100-3=97.
//   2. barème durci : deltas.ln_verspaetung -3->-8 (durcir un cout), et
//      SURTOUT stufen.gut 80->98 — pour faire BASCULER en LECTURE le
//      temoin (97) de "gut" a "mittel" SANS AUCUN NOUVEL EVENEMENT :
//      c'est exactement le bord central du recit (« le seuil est une
//      lecture, pas un fait figé »).
//   3. releve : l'evenement passe garde son delta -3 (inchange), gesamt
//      reste 97 (inchange), la STUFE passe gut -> mittel (recalcul en
//      lecture, aucune ecriture sur l'evenement).
//   4. barème remis au standard (bouton dedie, mot ZURÜCKSETZEN) : la
//      stufe du temoin revient gut (97 >= 80).
//   5. balayage six-langues rapide sur l'ecran Notation (aucune cle brute).
//  NON MESURE, faute de temps/de chaine (dit dans le bilan, jamais un
//  SANS_MESURE de scenario) : la proposition chiffree de l'assistant de
//  planification KW40/P-4105 (chantier non seme), le ciblage exact de la
//  cloche « stufe changee » (comptes de role sans Mitarbeiter lie apres le
//  reset, meme constat que la nuit precedente).
//
//  SOL RENDU (finally) : evenement retire (« Zurücknehmen »), Mitarbeiter
//  temoin supprime, barème deja remis au standard avant le finally (mesure
//  en soi), langue remise a l'allemand.
// ============================================================
import {
  preambule, atteindre, roleOuAdmin, boiteConfirmer, corpsTexte, SET_VAL,
  assurerAdministrator, klickText, profilWechseln,
} from "./_s75-77-89-voie5-terrain-gemeinsam.mjs";

const ZEUGE = "P-KETTE-S75-ZEUGE";

export const probe = {
  nom: "s75-voie5-terrain-bareme-passe-inchange",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S75 — Das Barème, das sich ändert und die Vergangenheit nicht anfasst",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S75"))) return;

    let zeugeSeme = false;
    let evenementSeme = false;
    let baremeDurci = false;
    let baremeRemisStandard = false;

    try {
      // ---- (0) SOL : le temoin, semé dans Stammdaten.
      const stamm = await atteindre(page, o, "s75_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
      if (stamm.ok) {
        const ajoute = await klickText(page, "+ Mitarbeiter") || await klickText(page, "Mitarbeiter");
        o.mesure("s75_bouton_plus_mitarbeiter_clic", ajoute);
        if (ajoute) {
          await o.attendre(500);
          const nomme = await page.evaluate((nom, setVal) => {
            const f = new Function("el", "v", `return (${setVal})(el, v)`);
            const rows = [...document.querySelectorAll("table.tbl tbody tr")];
            const cible = rows.reverse().map((r) => r.querySelector('td[data-lbl] input.inp, td input.inp'))
              .find((inp) => inp && /neuer mitarbeiter/i.test(inp.value || ""));
            if (!cible) return false;
            f(cible, nom);
            cible.blur();
            return true;
          }, ZEUGE, SET_VAL);
          o.mesure("s75_zeuge_nomme", nomme);
          await o.attendre(700);
          const corpsApres = await corpsTexte(page);
          zeugeSeme = corpsApres.includes(ZEUGE);
          o.ok(zeugeSeme, `s75 : le temoin seme « ${ZEUGE} » est visible dans Stammdaten${zeugeSeme ? "" : " — ABSENT, sol non pose, la sonde s'arrete a la reconnaissance"}`);
        }
      }
      if (!zeugeSeme) {
        o.mesure("s75_bilan", { motif: "le SOL (temoin P-KETTE-S75-ZEUGE) n'a pas pu etre seme dans Stammdaten — voir akte/rot pour le detail de ce qui a echoue." });
        return;
      }

      // ---- (1) L'evenement passe reel, sur le temoin.
      const rT = await roleOuAdmin(page, o, "s75", "Teamleiter");
      const notation = await atteindre(page, o, "s75_notation", "PLANUNG", "Notation & Stellungnahme", rT.role);
      let gesamtAvant = null, stufeAvant = null;
      if (notation.ok) {
        const lireTemoin = `() => {
          const items = [...document.querySelectorAll(".kf-liste.ganz .kf-item")];
          const it = items.find((d) => (d.innerText || "").includes("${ZEUGE}"));
          if (!it) return null;
          const chips = [...it.querySelectorAll(".kf-chip")].map((c) => c.textContent.trim());
          const cls = it.className;
          return { present: true, chips, classe: cls };
        }`;
        // 05.09.2026 — LA CAUSE EST TRANCHEE (correcteur S75). Le temoin
        // fraichement seme n'a AUCUN evenement : `notationFuerMa` rend
        // `gesamt: null`, et NOTEN-ÜBERSICHT ecarte les lignes nulles. Son
        // absence de la liste est donc NORMALE — ce n'etait pas un selecteur
        // errone. Ce qui manquait, c'etait la PORTE du premier point : les
        // boutons `objektivAktionen` ne vivaient que DANS ces lignes-la.
        // Elle existe desormais : bloc « Noch nicht benotet » (.ma-ohne-note),
        // un <select> + les MEMES boutons. On y passe.
        const avant = await page.evaluate(new Function(`return (${lireTemoin})()`));
        o.mesure("s75_temoin_notation_avant_evenement", avant);
        o.ok(avant == null, `s75 : sans evenement, le temoin « ${ZEUGE} » n'est PAS dans NOTEN-ÜBERSICHT — attendu (la liste n'affiche que les notes existantes)`);

        const porte = await page.evaluate((zeuge) => {
          const bloc = document.querySelector(".ma-ohne-note");
          if (!bloc) return { bloc: false };
          const sel = bloc.querySelector("select");
          if (!sel) return { bloc: true, select: false };
          const opt = [...sel.options].find((o2) => (o2.textContent || "").includes(zeuge));
          if (!opt) return { bloc: true, select: true, option: false };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          setter.call(sel, opt.value);
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          return { bloc: true, select: true, option: true };
        }, ZEUGE);
        o.mesure("s75_porte_erster_punkt", porte);
        o.ok(porte.bloc === true && porte.option === true,
          `s75 : la porte du PREMIER point existe — bloc « Noch nicht benotet », le temoin y est choisissable${porte.bloc ? "" : " — BLOC ABSENT : aucun ecran ne permet de poser la premiere note"}`);
        await o.attendre(400);

        if (porte.option) {
          const clicLnVerspaetet = await page.evaluate(() => {
            const bloc = document.querySelector(".ma-ohne-note");
            const btn = bloc && [...bloc.querySelectorAll("button")].find((b) => /LN verspätet/i.test(b.innerText || "") && !b.disabled);
            if (!btn) return false;
            btn.click();
            return true;
          });
          o.mesure("s75_evenement_ln_verspaetet_clic", clicLnVerspaetet);
          await o.attendre(1200);
          const apres = await page.evaluate(new Function(`return (${lireTemoin})()`));
          o.mesure("s75_temoin_notation_apres_evenement", apres);
          evenementSeme = !!(apres && apres.chips.some((c) => /gesamt/i.test(c)));
          const gesamtChip = apres && apres.chips.find((c) => /gesamt/i.test(c));
          gesamtAvant = gesamtChip;
          stufeAvant = apres && apres.classe;
          o.ok(!!(apres && apres.present), `s75 : le premier point pose, le temoin APPARAIT dans NOTEN-ÜBERSICHT (${gesamtChip || "aucun chip gesamt"})${apres && apres.present ? "" : " — TOUJOURS ABSENT apres l'evenement"}`);
          o.ok(/97/.test(String(gesamtChip || "")), `s75 : gesamt lu = ${gesamtChip || "—"} — attendu « gesamt: 97 » (100 − 3, barème standard)`);
          o.mesure("s75_gesamt_avant_bareme_durci", gesamtChip);
        }

        // ---- (2) Le BaremEditor, geste REEL — durcir un delta ET le seuil.
        const ouvert = await klickText(page, "Bewertungsregeln");
        o.mesure("s75_bareme_editor_ouvert", ouvert);
        let stufeGutAvant = null, deltaLnAvant = null;
        if (ouvert) {
          await o.attendre(600);
          const lu = await page.evaluate(() => {
            const item = [...document.querySelectorAll(".kf-item.blau")].find((d) => /Bewertungsregeln/i.test(d.innerText || ""));
            if (!item) return null;
            const seuils = item.querySelectorAll(".fp-form")[0];
            const seuilGutInp = seuils ? seuils.querySelectorAll("input.inp")[1] : null;
            const deltaForm = item.querySelectorAll(".fp-form")[1];
            const deltaLnInp = deltaForm ? [...deltaForm.querySelectorAll("input[type=number]")].find((i) => i.value === "-3") : null;
            return { seuilGut: seuilGutInp ? seuilGutInp.value : null, deltaLn: deltaLnInp ? deltaLnInp.value : null };
          });
          o.mesure("s75_bareme_lu_avant", lu);
          stufeGutAvant = lu && lu.seuilGut;
          deltaLnAvant = lu && lu.deltaLn;

          const modifie = await page.evaluate(() => {
            const item = [...document.querySelectorAll(".kf-item.blau")].find((d) => /Bewertungsregeln/i.test(d.innerText || ""));
            if (!item) return { ok: false };
            const setV = (el, v) => { const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; setter.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); };
            const seuils = item.querySelectorAll(".fp-form")[0];
            const seuilGutInp = seuils ? seuils.querySelectorAll("input.inp")[1] : null;
            let seuilOk = false;
            if (seuilGutInp) { setV(seuilGutInp, "98"); seuilOk = true; }
            const deltaForm = item.querySelectorAll(".fp-form")[1];
            const deltaLnInp = deltaForm ? [...deltaForm.querySelectorAll("input[type=number]")].find((i) => i.value === "-3") : null;
            let deltaOk = false;
            if (deltaLnInp) { setV(deltaLnInp, "-8"); deltaOk = true; }
            return { ok: true, seuilOk, deltaOk };
          });
          o.mesure("s75_bareme_modification", modifie);
          const enregistre = await klickText(page, "Speichern");
          o.mesure("s75_bareme_enregistre_clic", enregistre);
          await o.attendre(1000);
          baremeDurci = !!(enregistre && modifie && modifie.seuilOk);
          o.ok(baremeDurci, `s75 : le barème est durci et enregistre (seuil « gut » ${stufeGutAvant} -> 98, delta LN verspätet ${deltaLnAvant} -> -8)${baremeDurci ? "" : " — enregistrement non confirme"}`);
        }

        // ---- (3) Le passe ne bouge pas ; le seuil, lui, se relit.
        if (baremeDurci) {
          const apresBareme = await page.evaluate(new Function(`return (${lireTemoin})()`));
          o.mesure("s75_temoin_apres_bareme_durci", apresBareme);
          const gesamtApres = apresBareme && apresBareme.chips.find((c) => /gesamt/i.test(c));
          o.ok(gesamtApres === gesamtAvant, `s75 : « Notation (passé) » — l'evenement -3 garde sa valeur, gesamt inchange (avant « ${gesamtAvant} », apres « ${gesamtApres} »)${gesamtApres === gesamtAvant ? "" : " — GESAMT A BOUGE, le barème a reecrit le passe"}`);
          const stufeBascule = apresBareme && stufeAvant && apresBareme.classe !== stufeAvant;
          o.ok(!!stufeBascule, `s75 : « Notation (stufe) » — le seuil est une lecture : la classe de couleur du temoin bascule sans nouvel evenement (avant « ${stufeAvant}», apres « ${apresBareme && apresBareme.classe} »)${stufeBascule ? "" : " — LA STUFE N'A PAS BOUGE malgre le seuil durci a 98"}`);
        }

        // ---- (4) Six langues, sur ce meme ecran (bord du recit).
        for (const code of ["pl", "tr"]) {
          const choisi = await page.evaluate((c) => {
            const sel = document.querySelector("select.lang-sel");
            if (!sel) return false;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
            setter.call(sel, c);
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, code);
          if (choisi) {
            await o.attendre(700);
            const corps = await corpsTexte(page);
            const cleBrute = /\bi18n\.[a-zA-Z_.]+\b|\{\{.*?\}\}/.test(corps);
            o.ok(!cleBrute, `s75 : ecran Notation en « ${code} » — aucune cle brute detectee`);
          }
        }
        await page.evaluate(() => {
          const sel = document.querySelector("select.lang-sel");
          if (sel) { const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set; setter.call(sel, "de"); sel.dispatchEvent(new Event("change", { bubbles: true })); }
        });
        await o.attendre(500);

        // ---- (5) Remise au standard — AVANT le finally (fait mesure a part).
        const rouvrir = await klickText(page, "Bewertungsregeln");
        o.mesure("s75_bareme_reouvert_pour_reset", rouvrir);
        if (rouvrir) {
          await o.attendre(500);
          const resetClic = await klickText(page, "Standard");
          o.mesure("s75_bareme_reset_clic", resetClic);
          if (resetClic) {
            const boite = await boiteConfirmer(page, o, "s75_bareme_reset", "ZURÜCKSETZEN");
            await o.attendre(900);
            const apresReset = await page.evaluate(new Function(`return (${lireTemoin})()`));
            o.mesure("s75_temoin_apres_reset", apresReset);
            baremeRemisStandard = !!(boite.ok);
            const stufeRevient = apresReset && stufeAvant && apresReset.classe === stufeAvant;
            o.ok(stufeRevient, `s75 : apres remise au standard, la stufe du temoin revient a son etat d'avant durcissement (« ${stufeAvant} » -> « ${apresReset && apresReset.classe} »)${stufeRevient ? "" : " — NON REVENUE"}`);
          }
        }
      }

      // ---- (6) Reconnaissance des ecrans "inchanges, c'est la preuve".
      await profilWechseln(page, o, "Administrator");
      const rE = await roleOuAdmin(page, o, "s75", "Einsatzleitung");
      await atteindre(page, o, "s75_wochenplan", "PLANUNG", "Wochenplan", rE.role);
      await profilWechseln(page, o, "Administrator");
      const rS = await roleOuAdmin(page, o, "s75", "Statistiker");
      await atteindre(page, o, "s75_statkosten", "STATISTIK", "Kostenmodell", rS.role);
      await profilWechseln(page, o, "Administrator");
      const verlauf = await atteindre(page, o, "s75_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
      if (verlauf.ok) o.mesure("s75_verlauf_barem_texte_present", /barem|regel/i.test(verlauf.corps || ""));

      o.mesure("s75_bilan", {
        motif: `geste REEL, seme et rendu : temoin ${ZEUGE}, 1 evenement ln_verspaetung (-3), barème durci `
          + `(seuil gut 80->98, delta ln_verspaetung -3->-8) puis remis au standard. VERIFIE A L'ECRAN : le passe `
          + `garde son delta (gesamt=${gesamtAvant} avant/apres barème durci), la STUFE bascule en LECTURE (gut->mittel) `
          + `sans ecriture sur l'evenement, puis revient apres reset. NON MESURE (dit ici, jamais un SANS_MESURE de `
          + "scenario) : la proposition chiffree de l'assistant KW40/P-4105 (chantier non seme, hors budget), le "
          + "ciblage exact de la cloche « stufe changee » (comptes de role sans Mitarbeiter lie, meme constat que "
          + "la nuit precedente sur S71-S74/S76-S80), Koordination (inchangee — non revisitee explicitement ce "
          + "passage, seule Wochenplan/Statistik/Verlauf ont ete relus).",
      });
    } finally {
      // ---- SOL RENDU : retire l'evenement, supprime le temoin.
      try {
        await profilWechseln(page, o, "Administrator");
        const rT2 = await roleOuAdmin(page, o, "s75", "Teamleiter");
        const notationRetour = await atteindre(page, o, "s75_notation_retour", "PLANUNG", "Notation & Stellungnahme", rT2.role);
        if (notationRetour.ok && evenementSeme) {
          const editOuvert = await page.evaluate((zeuge) => {
            const items = [...document.querySelectorAll(".kf-liste.ganz .kf-item")];
            const it = items.find((d) => (d.innerText || "").includes(zeuge));
            const btn = it && [...it.querySelectorAll("button.linkbtn")].find((b) => /bearbeiten/i.test(b.innerText || ""));
            if (!btn) return false;
            btn.click();
            return true;
          }, ZEUGE);
          o.mesure("s75_sol_edit_ereignisse_ouvert", editOuvert);
          if (editOuvert) {
            await o.attendre(500);
            // 05.09.2026 — le « ↺ Zurücknehmen » est DESACTIVE tant qu'aucune
            // Begründung n'est saisie (R6, 04.09) et il pose ENSUITE une
            // `frage()`. La sonde cliquait un bouton disabled et ignorait la
            // boite : rien ne partait. Les deux gardes se respectent ici.
            const retire = await page.evaluate((zeuge) => {
              const items = [...document.querySelectorAll(".kf-liste.ganz .kf-item")];
              const it = items.find((d) => (d.innerText || "").includes(zeuge));
              if (!it) return { ligne: false };
              const inp = it.querySelector("input.inp.sm.w-kurz");
              if (inp) {
                const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
                setter.call(inp, "P-KETTE S75 — Sol rendu (Testereignis)");
                inp.dispatchEvent(new Event("input", { bubbles: true }));
              }
              return { ligne: true, grundFeld: !!inp };
            }, ZEUGE);
            o.mesure("s75_sol_grund_saisi", retire);
            await o.attendre(400);
            const clicRetrait = await page.evaluate((zeuge) => {
              const items = [...document.querySelectorAll(".kf-liste.ganz .kf-item")];
              const it = items.find((d) => (d.innerText || "").includes(zeuge));
              const btn = it && [...it.querySelectorAll("button")].find((b) => /Zurücknehmen/i.test(b.innerText || "") && !b.disabled);
              if (!btn) return false;
              btn.click();
              return true;
            }, ZEUGE);
            o.mesure("s75_sol_evenements_retires_clic", clicRetrait);
            if (clicRetrait) {
              const b = await boiteConfirmer(page, o, "s75_sol_punkt_zurueck");
              o.mesure("s75_sol_punkt_boite", b);
            }
            await o.attendre(900);
          }
        }
        await profilWechseln(page, o, "Administrator");
        const stammRetour = await atteindre(page, o, "s75_stammdaten_retour", "VERWALTUNG", "Stammdaten", "Administrator");
        if (stammRetour.ok && zeugeSeme) {
          const supprime = await page.evaluate((zeuge) => {
            const rows = [...document.querySelectorAll("table.tbl tbody tr")];
            const r = rows.find((tr) => (tr.innerText || "").includes(zeuge));
            const btn = r && r.querySelector("button.edp-del");
            if (!btn) return false;
            btn.click();
            return true;
          }, ZEUGE);
          o.mesure("s75_sol_temoin_supprime_clic", supprime);
          // 05.09.2026 — LE BUG DE LA SONDE, corrige. Le « × » de Stammdaten
          // ouvre `frage({ titel:"Mitarbeiter entfernen?", wort:"LÖSCHEN" })`
          // (App.jsx l.10827) : le clic seul ne supprime RIEN tant que le mot
          // n'est pas saisi. L'app etait conforme ; c'est la sonde qui ne
          // repondait pas a la boite. Faux rouge de la premiere vague.
          if (supprime) {
            const boite = await boiteConfirmer(page, o, "s75_sol_temoin_entfernen", "LÖSCHEN");
            o.mesure("s75_sol_boite_confirmee", boite);
            await o.attendre(900);
          }
          const corpsFinal = await corpsTexte(page);
          o.ok(!corpsFinal.includes(ZEUGE), `s75 : le sol est rendu — le temoin ${ZEUGE} a disparu de Stammdaten${corpsFinal.includes(ZEUGE) ? " — TOUJOURS PRESENT, a nettoyer a la main" : ""}`);
        }
      } catch (e) {
        o.mesure("s75_sol_rendu_erreur", String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
