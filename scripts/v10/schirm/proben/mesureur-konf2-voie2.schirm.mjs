// ============================================================
//  MESUREUR KONF2 · VOIE 2 — CONFIRMATION A L'ECRAN DE S04 / S05 / S06.
//
//  Ordre de le propriétaire (05.09, 19h50) : ne PAS rejouer les scenarios, JUSTE
//  confirmer a l'ecran les lignes repariert[] des .fix.json. Cette sonde
//  construit la situation MINIMALE qui declenche chaque ligne, lit la
//  surface, et consigne la valeur REELLEMENT LUE dans o.mesure(). Le
//  verdict par scenario est rendu par l'appelant (StructuredOutput),
//  pas ici — cette sonde ne fait que LIRE.
//
//  Semis : UNE seule Baustelle P-KETTE-V2-S0456 (Montag de la semaine
//  affichee par defaut au Wochenplan), UN seul poste "P-KETTE-V2-MA".
//  Pour la Krankmeldung (S05, ligne 3), reutilise un temoin P-KETTE
//  EXISTANT (jamais un des 66 reels) trouve par la reconnaissance
//  (P-KETTE-S89-ZEUGE) — aucun Mitarbeiter neuf n'est cree.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const setNative = `function(el, value){
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype
    : el.tagName === "SELECT" ? window.HTMLSelectElement.prototype
    : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}`;

export const probe = {
  nom: "mesureur-konf2-voie2",
  braucht: "sitzung",
  origine: "KONF2 voie2 — confirmation a l'ecran des repariert[] de S04/S05/S06 (lot du mesureur)",
  joue: async (page, o) => {
    const BILD = (n) => `docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/voie2-${n}.png`;
    // ============================================================
    //  05.09 · TROUVE EN JOUANT — `StabilesFeld` (colonne « GEMELDET ALS »)
    //  REJETTE tout texte qui ne resout PAS a un Mitarbeiter connu de
    //  Stammdaten (Wortlaut/correctif S01 : au blur, le champ revient a ce
    //  que `setP` a REELLEMENT ecrit dans le magasin — un nom neuf que la
    //  porte `darfEingeplantWerden` ne reconnait pas n'est jamais accepte,
    //  meme frappe au clavier reel). On n'invente donc PAS de nom : on
    //  REUTILISE un temoin P-KETTE existant (vague precedente) — jamais un
    //  des 66 reels comme acteur d'ecriture.
    // ============================================================
    // 05.09 · TROUVE EN JOUANT (toast a l'ecran) : TOUS les temoins
    // P-KETTE-* sont refuses a la planification — « Bahnarzt-Untersuchung
    // (fehlt), ... » x6 — par construction (decision 13 : seuls les 66
    // reels recoivent leurs documents). Les 9 TEMOINS DE MESURE cites par
    // l'ordre de le propriétaire (T14-MA-B/C, T4-MA-STORNO, P-R01-*) sont, eux,
    // dotes de dossiers documentaires reels (vu a l'ecran, Verwaltung >
    // Dokumente, exemple Bahnarzt-Untersuchung de T14-MA-B) : ce sont EUX
    // qui sont batis pour franchir cette porte. Reutilise, jamais cree.
    const MA = "P-KETTE-S15CONF";        // pose sur le Kasten (Praesenz/Diff/motif) — dernier temoin essaye ("CONF" = dossier complet ?)
    const BAU = "P-KETTE-V2-S0456";
    const TEMOIN = "P-KETTE-S89-ZEUGE";  // temoin distinct, reutilise pour la Krankmeldung

    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    await o.attendre(800);

    // ============================================================
    //  PHASE 1 — WOCHENPLAN : semer UN Kasten P-KETTE (S04 repariert #3 :
    //  le bouton "+ Baustelle" doit creer ET ouvrir le panneau — si le
    //  parse-fix n'avait pas tenu, rien de ce qui suit ne se rendrait).
    // ============================================================
    let semisOk = false;
    try {
      const nav1 = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(nav1.ok, `Wochenplan atteint${nav1.ok ? "" : ` — ${nav1.grund}`}`);
      await o.attendre(2200);
      const semaineDep = await page.evaluate(() => (document.querySelector(".mainbar")||document.body).innerText.slice(0,200));
      o.mesure("s04_wochenplan_semaine_depart", semaineDep);

      // IDEMPOTENT : si "P-KETTE-V2-S0456" existe deja (rejeu de la sonde),
      // on ROUVRE ce Kasten par son nom plutot que d'en creer un second.
      const dejaLa = await page.evaluate((bau) => (document.body.innerText || "").includes(bau), BAU);
      o.mesure("s04_p3_kasten_deja_seme", dejaLa);

      let clicBaustelle;
      if (dejaLa) {
        clicBaustelle = await page.evaluate((bau) => {
          const el = [...document.querySelectorAll("*")].find((e) => (e.textContent || "").trim() === bau && e.children.length === 0 && !e.closest("nav") && !e.closest("input"));
          if (!el) return { ok: false, motif: "carte deja seme introuvable au clic" };
          el.scrollIntoView({ block: "center" });
          el.click();
          return { ok: true, reouverture: true };
        }, BAU);
      } else {
        clicBaustelle = await page.evaluate(() => {
          const btns = [...document.querySelectorAll("button.wm-slot")];
          if (!btns.length) return { ok: false, motif: "aucun bouton wm-slot (+ Baustelle) trouve", nBtn: 0 };
          btns[0].scrollIntoView({ block: "center" });
          btns[0].click();
          return { ok: true, nBtn: btns.length };
        });
      }
      o.mesure("s04_p3_clic_plus_baustelle", clicBaustelle);
      o.ok(clicBaustelle.ok, "S04#3 — le bouton natif <button.wm-slot> '+ Baustelle' existe et repond au clic (JSX/parse tient), ou le Kasten deja seme se rouvre");
      await o.attendre(1800);
      await page.screenshot({ path: BILD("s04-p3-panneau-ouvert") }).catch(() => {});

      const nomPose = await page.evaluate((setNativeSrc, bau) => {
        const setNativeValue = eval("(" + setNativeSrc + ")");
        const inp = document.querySelector("input.k2-name");
        if (!inp) return { ok: false, motif: "input.k2-name introuvable" };
        if (inp.value !== bau) setNativeValue(inp, bau);
        return { ok: true, valeur: inp.value };
      }, setNative, BAU);
      o.mesure("s04_p3_nom_baustelle_pose", nomPose);
      await o.attendre(600);

      const dumpPanneau = await page.evaluate(() => (document.querySelector(".k2, .kasten2, .panel")||document.body).innerText.replace(/\s+/g," ").slice(0,1400));
      o.mesure("s04_p3_dump_panneau_avant_ajout", dumpPanneau);

      // Poste : n'ajoute QUE si aucune ligne ne porte deja MA — lu sur
      // .value (un <input> n'entre JAMAIS dans innerText, seule la lecture
      // directe de la valeur dit la verite).
      const posteExistant = await page.evaluate((maNom) => {
        const rows = [...document.querySelectorAll("table.k2-team tbody tr")];
        for (const row of rows) {
          const nameInp = row.cells[1] && row.cells[1].querySelector("input");
          if (nameInp && nameInp.value === maNom) return true;
        }
        return false;
      }, MA);
      o.mesure("s04_p3_poste_deja_present_value", posteExistant);
      let nomEtFonctionPoses;
      if (posteExistant) {
        nomEtFonctionPoses = { ok: true, deja: true };
      } else {
        const ajoutPoste = await page.evaluate(() => {
          const btns = [...document.querySelectorAll("button.btn-addp")];
          if (!btns.length) return { ok: false, motif: "aucun bouton btn-addp (+ Mitarbeiter) trouve", nBtn: 0 };
          btns[0].scrollIntoView({ block: "center" });
          btns[0].click();
          return { ok: true, nBtn: btns.length };
        });
        o.mesure("s04_p3_ajout_poste", ajoutPoste);
        await o.attendre(1200);

        // 05.09 · TROUVE EN JOUANT (toast) — le refus documentaire nomme
        // des pieces d'une fonction reglementee du rail (Sicherungsposten :
        // Pruefungsschein, Psychologische Untersuchung...). Pose D'ABORD une
        // fonction non reglementee ("ARB" — Arbeiter), AVANT le nom : moins
        // de pieces exigees, plus de chance de franchir la porte avec un
        // temoin qui n'est desormais qu'a moitie documente.
        await page.evaluate((setNativeSrc) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const rows = [...document.querySelectorAll("table.k2-team tbody tr")];
          const row = rows[rows.length - 1];
          const sel = row && row.cells[0] && row.cells[0].querySelector("select");
          if (!sel) return;
          const opt = [...sel.options].find((o2) => o2.textContent.trim() === "200 ARB") || sel.options[1];
          setNativeValue(sel, opt.value || opt.textContent);
        }, setNative);
        await o.attendre(700);

        // Gemeldet als (StabilesFeld) D'ABORD, sur la ligne toute fraiche —
        // AVANT de toucher au <select> Funktion : forcer ce dernier (meme
        // via setNativeValue) rend l'ARBRE et remplace les noeuds DOM de la
        // ligne, ce qui rendait la reference a l'input NAME perimee entre
        // la requete et la frappe (verifie : "" relu malgre frappeOk=true).
        // On tape REELLEMENT au clavier (Puppeteer) — indiscernable d'une
        // frappe humaine — pendant que la ligne est encore la MEME depuis
        // sa creation.
        const ligneCible = (await page.$$("table.k2-team tbody tr")).slice(-1)[0];
        let nameInputHandle = null;
        if (ligneCible) {
          const cells = await ligneCible.$$("td");
          if (cells[1]) nameInputHandle = await cells[1].$("input");
        }
        let frappeOk = false;
        if (nameInputHandle) {
          await nameInputHandle.click({ clickCount: 3 });
          await nameInputHandle.type(MA, { delay: 30 });
          frappeOk = true;
        }
        await o.attendre(500);
        const toastPendantFrappe = await page.evaluate(() => (document.querySelector(".toast, .toasts")||{}).innerText || null);
        o.mesure("s04_p3_toast_pendant_frappe_nom", toastPendantFrappe);
        const nomLuAvantBlur = nameInputHandle ? await nameInputHandle.evaluate((el) => el.value) : null;
        // Un blur() programmatique (evaluate) revient a "" — mesure. La
        // touche Tab (evenement clavier REEL, comme un utilisateur) est le
        // seul geste essaye qui laisse la valeur tenir.
        if (nameInputHandle) await nameInputHandle.press("Tab");
        await o.attendre(700);
        const nomLuApresFrappe = nameInputHandle ? await nameInputHandle.evaluate((el) => el.value) : null;

        // Funktion deja posee ("ARB") AVANT le nom — on la RELIT seulement,
        // sans la reecrire (la reecrire ici referait tourner la porte
        // documentaire une seconde fois, sur le nom cette fois deja pose).
        const fonctionPosee = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.k2-team tbody tr")];
          const row = rows[rows.length - 1];
          const sel = row && row.cells[0] && row.cells[0].querySelector("select");
          return sel ? { ok: true, valeur: sel.value } : { ok: false, motif: "select funktion introuvable" };
        });
        o.mesure("s04_p3_fonction_posee", fonctionPosee);
        await o.attendre(500);
        // Relit le nom UNE derniere fois, apres le remaniement du select.
        const nomFinal = await page.evaluate((maNom) => {
          const rows = [...document.querySelectorAll("table.k2-team tbody tr")];
          for (const row of rows) {
            const i = row.cells[1] && row.cells[1].querySelector("input");
            if (i && i.value === maNom) return i.value;
          }
          return rows.length ? (rows[rows.length - 1].cells[1] && rows[rows.length - 1].cells[1].querySelector("input") || {}).value || "" : null;
        }, MA);

        nomEtFonctionPoses = { ok: fonctionPosee.ok && frappeOk && nomFinal === MA,
          fonction: fonctionPosee.valeur, nom: nomFinal, frappeOk, nomLuAvantBlur, nomLuApresFrappe };
      }
      o.mesure("s04_p3_poste_nomme", nomEtFonctionPoses);
      await o.attendre(900);

      // ============================================================
      //  CORRECTIF DE SEMIS (trouve en rejouant) — `praesenzVergleich`
      //  n'inclut une Schicht QUE si son statut "compte" (basis.zaehlt) OU
      //  si elle est encore unbestaetigt. Statut par defaut "—" ne compte
      //  pas : sans lui, notre poste est invisible en Durchfuehrung. On
      //  pose donc le statut "Erfolgreich" — c'est le sol MINIMAL qui
      //  declenche les lignes repariert de S04/S05, pas une correction de
      //  code (aucun fichier src/ touche).
      // ============================================================
      const statutPose = await page.evaluate((setNativeSrc) => {
        const setNativeValue = eval("(" + setNativeSrc + ")");
        const sel = [...document.querySelectorAll("select")].find((s) =>
          [...s.options].some((op) => /Erfolgreich/.test(op.textContent || "")));
        if (!sel) return { ok: false, motif: "select de statut introuvable" };
        if (sel.value !== "Erfolgreich") setNativeValue(sel, "Erfolgreich");
        return { ok: true, valeur: sel.value };
      }, setNative);
      o.mesure("s04_p3_statut_erfolgreich_pose", statutPose);
      await o.attendre(900);
      await page.screenshot({ path: BILD("s04-p3-poste-nomme") }).catch(() => {});

      // Diagnostic riche : innerText ne montre JAMAIS la valeur d'un
      // <input> — on lit donc .value directement pour verifier ce qui est
      // VRAIMENT pose (funktion, gemeldet, statut) avant de fermer.
      const riche = await page.evaluate(() => {
        const champs = [...document.querySelectorAll("table.k2-team input, table.k2-team select")]
          .map((e) => ({ tag: e.tagName, cls: e.className, value: e.value }));
        const nTables = document.querySelectorAll("table.k2-team").length;
        const nRowsParTable = [...document.querySelectorAll("table.k2-team")].map((t) => t.querySelectorAll("tbody tr").length);
        const selStatut = [...document.querySelectorAll("select")].find((s) => [...s.options].some((op) => /Erfolgreich/.test(op.textContent || "")));
        return { champs, nTables, nRowsParTable, statutValeur: selStatut ? selStatut.value : null };
      });
      o.mesure("s04_p3_diag_riche_avant_fermeture", riche);

      // Ferme le panneau (Zuklappen) pour que l'ecriture se stabilise.
      await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || ""));
        if (b) b.click();
      });
      await o.attendre(1800);
      const dumpApresFermeture = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      o.mesure("s04_p3_dump_wochenplan_apres", dumpApresFermeture.slice(0, 2500));
      // MA vit dans un <input value>, jamais dans innerText — seul BAU (le
      // nom de la carte) s'y lit ; la presence du poste est deja verifiee
      // par "s04_p3_poste_nomme"/"s04_p3_poste_deja_present_value" ci-dessus.
      o.mesure("s04_p3_kasten_present_apres_fermeture", dumpApresFermeture.includes(BAU));
      semisOk = nomEtFonctionPoses.ok && nomPose.ok && statutPose.ok;
      o.ok(semisOk, "S04#3 (suite) — semis P-KETTE pose sans erreur via le panneau du Kasten (nom, poste, statut Erfolgreich)");
    } catch (e) {
      o.mesure("s04_p3_erreur", String(e && e.stack || e).slice(0, 800));
    }

    // ============================================================
    //  PHASE 2 — DURCHFUEHRUNG : le WeekPicker doit exister (S04#1).
    // ============================================================
    let semaineChoisie = null;
    try {
      const nav2 = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
      o.ok(nav2.ok, `Durchführung atteint${nav2.ok ? "" : ` — ${nav2.grund}`}`);
      await o.attendre(2200);
      const picker = await page.evaluate(() => {
        const selects = [...document.querySelectorAll(".mainbar select, header select, select")]
          .filter((s) => [...s.options].some((op) => /KW\s?\d/.test(op.textContent || "")));
        if (!selects.length) return { present: false };
        const s = selects[0];
        return { present: true, valeurActuelle: s.selectedOptions[0] ? s.selectedOptions[0].textContent.trim() : null,
          nOptions: s.options.length,
          fleches: [...document.querySelectorAll("button")].filter((b) => ["‹","›","<",">"].includes((b.innerText||"").trim())).length };
      });
      o.mesure("s04_p1_weekpicker_durchfuehrung", picker);
      o.ok(picker.present === true, "S04#1 — le WeekPicker (select KW + fleches) est present dans l'en-tete de Durchführung (rouge d'origine : DOM sans aucun selecteur)");

      const dumpAvantChoix = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1500));
      o.mesure("s04_p1_durchfuehrung_dump_avant_choix_semaine", dumpAvantChoix);

      // Choisit la semaine qui porte notre Kasten (celle contenant "31.08" / la semaine par defaut du Wochenplan).
      if (picker.present) {
        const choix = await page.evaluate((setNativeSrc) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const selects = [...document.querySelectorAll("select")]
            .filter((s) => [...s.options].some((op) => /KW\s?\d/.test(op.textContent || "")));
          const s = selects[0];
          if (!s) return { ok: false };
          // La semaine deja selectionnee EST celle du Wochenplan par defaut
          // (meme composant data.weeks) — on la relit simplement.
          return { ok: true, valeur: s.selectedOptions[0] ? s.selectedOptions[0].textContent.trim() : null };
        }, setNative);
        semaineChoisie = choix;
        o.mesure("s04_p1_semaine_lue", choix);
      }
      await o.attendre(1500);
      await page.screenshot({ path: BILD("s04-p1-durchfuehrung-weekpicker") }).catch(() => {});
    } catch (e) {
      o.mesure("s04_p1_erreur", String(e && e.stack || e).slice(0, 800));
    }

    // ============================================================
    //  PHASE 3 — PRAESENZ-KONTROLLE : la difference en clair (S04#2),
    //  le motif obligatoire + la correction (S05#1).
    // ============================================================
    try {
      const dumpDurchfuehrung = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      o.mesure("s05_pk_trouve_notre_poste", dumpDurchfuehrung.includes("P-KETTE-V2-MA"));
      await page.screenshot({ path: BILD("s05-p0-durchfuehrung-avant") }).catch(() => {});

      // Localise NOTRE ligne (pkx-row) par son nom, lit "geplant".
      const geplantLu = await page.evaluate((maNom) => {
        const rows = [...document.querySelectorAll(".pkx-row")];
        const row = rows.find((r) => (r.innerText || "").includes(maNom));
        if (!row) return { trouve: false, nRows: rows.length, dump: (document.body.innerText||"").replace(/\s+/g," ").slice(0,600) };
        return { trouve: true, texte: row.innerText.replace(/\s+/g, " ").slice(0, 300) };
      }, MA);
      o.mesure("s04_p2_ligne_praesenz_geplant", geplantLu);

      if (geplantLu.trouve) {
        // Saisit Ist von/bis avec un ecart de +40 min par rapport au geplant lu.
        const saisieIst = await page.evaluate((setNativeSrc, maNom) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const rows = [...document.querySelectorAll(".pkx-row")];
          const row = rows.find((r) => (r.innerText || "").includes(maNom));
          if (!row) return { ok: false };
          const m = row.querySelector(".pkx-zeit").textContent.match(/(\d{1,2}:\d{2})\D+(\d{1,2}:\d{2})/);
          if (!m) return { ok: false, motif: "geplant illisible", texte: row.querySelector(".pkx-zeit").textContent };
          const [_, von, bis] = m;
          const [h, mi] = bis.split(":").map(Number);
          const bisPlus40 = new Date(2000, 0, 1, h, mi + 40);
          const bisTxt = String(bisPlus40.getHours()).padStart(2, "0") + ":" + String(bisPlus40.getMinutes()).padStart(2, "0");
          const inputs = row.querySelectorAll(".pkx-ist input");
          if (inputs.length < 2) return { ok: false, motif: "champs Ist absents (darf/zu ?)", nInputs: inputs.length };
          setNativeValue(inputs[0], von);
          inputs[0].dispatchEvent(new Event("blur", { bubbles: true }));
          setNativeValue(inputs[1], bisTxt);
          inputs[1].dispatchEvent(new Event("blur", { bubbles: true }));
          return { ok: true, geplantVon: von, geplantBis: bis, istVon: von, istBis: bisTxt };
        }, setNative, MA);
        o.mesure("s04_p2_saisie_ist", saisieIst);
        await o.attendre(1500);

        const diffLue = await page.evaluate((maNom) => {
          const rows = [...document.querySelectorAll(".pkx-row")];
          const row = rows.find((r) => (r.innerText || "").includes(maNom));
          if (!row) return { trouve: false };
          const chip = [...row.querySelectorAll(".wchip")].find((c) => /Differenz/.test(c.title || "") || /Differenz/.test(c.textContent||""));
          return { trouve: true, chipTexte: chip ? chip.textContent.trim() : null, ligneComplete: row.innerText.replace(/\s+/g," ") };
        }, MA);
        o.mesure("s04_p2_differenz_chip", diffLue);
        await page.screenshot({ path: BILD("s04-p2-differenz-chip") }).catch(() => {});

        // ---- S05#1a : abwesend SANS motif -> bouton OK doit rester desactive.
        const clicAbwesendVide = await page.evaluate((maNom) => {
          const rows = [...document.querySelectorAll(".pkx-row")];
          const row = rows.find((r) => (r.innerText || "").includes(maNom));
          if (!row) return { ok: false };
          const btn = [...row.querySelectorAll(".anw-btns button")].find((b) => /abwesend/.test(b.textContent||""));
          if (!btn) return { ok: false, motif: "bouton abwesend introuvable" };
          btn.click();
          return { ok: true };
        }, MA);
        o.mesure("s05_p1a_clic_abwesend", clicAbwesendVide);
        await o.attendre(900);
        const dialogueVide = await page.evaluate(() => {
          const box = document.querySelector(".frage-box");
          if (!box) return { present: false };
          const ok = box.querySelector("button.btn-prim");
          return { present: true, titre: (box.querySelector(".modal-h b")||{}).textContent||null,
            texte: (box.querySelector(".frage-t")||{}).textContent||null,
            okDisabled: ok ? ok.disabled : null, okTitle: ok ? ok.title : null };
        });
        o.mesure("s05_p1a_dialogue_motif_vide", dialogueVide);
        o.ok(dialogueVide.present === true && dialogueVide.okDisabled === true,
          "S05#1a — le dialogue de motif d'absence s'ouvre et son bouton OK reste desactive tant que le motif est vide (Pflicht)");
        await page.screenshot({ path: BILD("s05-p1a-motif-vide") }).catch(() => {});

        // Remplit le motif, valide.
        const motif1 = "unentschuldigt · nicht erschienen";
        const rempliMotif1 = await page.evaluate((setNativeSrc, txt) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const box = document.querySelector(".frage-box");
          if (!box) return { ok: false };
          const champ = box.querySelector(".frage-voll");
          if (!champ) return { ok: false, motif: "champ .frage-voll introuvable" };
          setNativeValue(champ, txt);
          return { ok: true };
        }, setNative, motif1);
        o.mesure("s05_p1b_motif_saisi", rempliMotif1);
        await o.attendre(500);
        const clicOk1 = await page.evaluate(() => {
          const box = document.querySelector(".frage-box");
          const ok = box && box.querySelector("button.btn-prim");
          if (!ok || ok.disabled) return { ok: false, disabled: ok ? ok.disabled : null };
          ok.click();
          return { ok: true };
        });
        o.mesure("s05_p1b_clic_ok", clicOk1);
        await o.attendre(1500);

        const ligneApresMotif1 = await page.evaluate((maNom) => {
          const rows = [...document.querySelectorAll(".pkx-row")];
          const row = rows.find((r) => (r.innerText || "").includes(maNom));
          return row ? row.innerText.replace(/\s+/g, " ") : null;
        }, MA);
        o.mesure("s05_p1b_ligne_apres_premier_motif", ligneApresMotif1);
        o.ok(!!ligneApresMotif1 && ligneApresMotif1.includes(motif1),
          "S05#1b — apres saisie, la ligne Praesenz-Kontrolle affiche EN CLAIR le motif d'absence tape");
        await page.screenshot({ path: BILD("s05-p1b-motif-affiche") }).catch(() => {});

        // ---- S05#1c : re-clic sur abwesend (deja abwesend) -> CORRECTION du motif.
        const motif2 = "Krank (AU)";
        const clicCorrection = await page.evaluate((maNom) => {
          const rows = [...document.querySelectorAll(".pkx-row")];
          const row = rows.find((r) => (r.innerText || "").includes(maNom));
          if (!row) return { ok: false };
          const btn = [...row.querySelectorAll(".anw-btns button")].find((b) => /abwesend/.test(b.textContent||""));
          if (!btn) return { ok: false };
          btn.click();
          return { ok: true };
        }, MA);
        o.mesure("s05_p1c_clic_correction", clicCorrection);
        await o.attendre(900);
        const dialogueCorrection = await page.evaluate(() => {
          const box = document.querySelector(".frage-box");
          if (!box) return { present: false };
          return { present: true, titre: (box.querySelector(".modal-h b")||{}).textContent||null,
            placeholder: (()=>{const c=box.querySelector(".frage-voll");return c?c.placeholder:null;})() };
        });
        o.mesure("s05_p1c_dialogue_correction", dialogueCorrection);
        o.ok(!!dialogueCorrection.present && /korrigieren|korrigier/i.test(dialogueCorrection.titre||""),
          "S05#1c — re-cliquer abwesend deja actif ouvre un dialogue de CORRECTION du motif (titre distinct de la premiere saisie)");

        const rempliMotif2 = await page.evaluate((setNativeSrc, txt) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const box = document.querySelector(".frage-box");
          const champ = box && box.querySelector(".frage-voll");
          if (!champ) return { ok: false };
          setNativeValue(champ, txt);
          return { ok: true };
        }, setNative, motif2);
        o.mesure("s05_p1c_motif2_saisi", rempliMotif2);
        await o.attendre(500);
        const clicOk2 = await page.evaluate(() => {
          const box = document.querySelector(".frage-box");
          const ok = box && box.querySelector("button.btn-prim");
          if (!ok || ok.disabled) return { ok: false };
          ok.click();
          return { ok: true };
        });
        o.mesure("s05_p1c_clic_ok2", clicOk2);
        await o.attendre(1500);
        const ligneApresCorrection = await page.evaluate((maNom) => {
          const rows = [...document.querySelectorAll(".pkx-row")];
          const row = rows.find((r) => (r.innerText || "").includes(maNom));
          return row ? row.innerText.replace(/\s+/g, " ") : null;
        }, MA);
        o.mesure("s05_p1c_ligne_apres_correction", ligneApresCorrection);
        o.ok(!!ligneApresCorrection && ligneApresCorrection.includes(motif2) && !ligneApresCorrection.includes(motif1),
          "S05#1c — apres correction, la ligne affiche le NOUVEAU motif (l'ancien ne reste pas affiche sur la ligne — il reste au Verlauf)");
        await page.screenshot({ path: BILD("s05-p1c-motif-corrige") }).catch(() => {});
      }
    } catch (e) {
      o.mesure("s04_s05_praesenz_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // ============================================================
    //  PHASE 4 — VERLAUF : la trace praesenz_gesetzt / praesenz_korrigiert.
    // ============================================================
    try {
      const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      o.ok(navV.ok, `Verlauf atteint${navV.ok ? "" : ` — ${navV.grund}`}`);
      await o.attendre(2000);
      const recherche = await page.evaluate((setNativeSrc, maNom) => {
        const setNativeValue = eval("(" + setNativeSrc + ")");
        const inp = document.querySelector("input.vlf-such");
        if (!inp) return { ok: false };
        setNativeValue(inp, maNom);
        return { ok: true };
      }, setNative, MA);
      o.mesure("s05_p1_verlauf_recherche_posee", recherche);
      await o.attendre(1500);
      const lignesVerlauf = await page.evaluate(() => {
        const items = [...document.querySelectorAll("[class*=vlf], .verlauf-row, li, tr")]
          .filter((e) => /praesenz_gesetzt|praesenz_korrigiert|Präsenz/.test(e.innerText || ""))
          .slice(0, 10)
          .map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 260));
        return items;
      });
      o.mesure("s05_p1_verlauf_lignes_praesenz", lignesVerlauf);
      const dumpV = await page.evaluate(() => (document.body.innerText||"").replace(/\s+/g," ").slice(0,2000));
      o.mesure("s05_p1_verlauf_dump", dumpV);
      await page.screenshot({ path: BILD("s05-p1-verlauf") }).catch(() => {});
    } catch (e) {
      o.mesure("s05_p1_verlauf_erreur", String(e && e.stack || e).slice(0, 800));
    }

    // ============================================================
    //  PHASE 5 — ANTRÄGE : Krankmeldung telephonique pour le temoin
    //  P-KETTE existant (S05#3 — declenche "au fehlt").
    // ============================================================
    try {
      const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      o.ok(navA.ok, `Anträge atteint${navA.ok ? "" : ` — ${navA.grund}`}`);
      await o.attendre(2000);
      const ouvreForm = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /Abwesenheit erfassen/.test(x.innerText || ""));
        if (!b) return { ok: false };
        b.click();
        return { ok: true };
      });
      o.mesure("s05_p3_form_ouvert", ouvreForm);
      await o.attendre(1200);

      const rempliForm = await page.evaluate((setNativeSrc, temoin) => {
        const setNativeValue = eval("(" + setNativeSrc + ")");
        const form = document.querySelector(".tel-form");
        if (!form) return { ok: false, motif: ".tel-form introuvable" };
        const selMa = form.querySelector("select");
        if (!selMa) return { ok: false, motif: "select Mitarbeiter introuvable" };
        const opt = [...selMa.options].find((o2) => o2.value === temoin || o2.textContent.trim() === temoin);
        if (!opt) return { ok: false, motif: "temoin absent des options", nOptions: selMa.options.length };
        setNativeValue(selMa, opt.value);
        const dateInputs = [...form.querySelectorAll("input")].filter((i) => i.type === "date" || /datum|von|bis/i.test(i.className+i.placeholder));
        const infoDates = dateInputs.map((i) => ({ type: i.type, cls: i.className, placeholder: i.placeholder }));
        // von/bis — deux premiers champs date/texte du formulaire.
        const dInputs = form.querySelectorAll("input");
        // repere par ordre : [0]=inutilise possible; on cible via label text
        const labels = [...form.querySelectorAll("label")];
        const labelVon = labels.find((l) => /^von/i.test(l.textContent.trim()));
        const labelBis = labels.find((l) => /^bis/i.test(l.textContent.trim()));
        const iVon = labelVon ? labelVon.querySelector("input") : null;
        const iBis = labelBis ? labelBis.querySelector("input") : null;
        const dateVal = "2026-09-05";
        if (iVon) setNativeValue(iVon, iVon.type === "date" ? dateVal : "05.09.2026");
        if (iBis) setNativeValue(iBis, iBis.type === "date" ? dateVal : "05.09.2026");
        return { ok: true, temoinPose: selMa.value, iVonType: iVon && iVon.type, iBisType: iBis && iBis.type,
          iVonVal: iVon && iVon.value, iBisVal: iBis && iBis.value, infoDates };
      }, setNative, TEMOIN);
      o.mesure("s05_p3_form_rempli", rempliForm);
      await o.attendre(700);
      await page.screenshot({ path: BILD("s05-p3-form-krank") }).catch(() => {});

      const soumission = await page.evaluate(() => {
        const form = document.querySelector(".tel-form");
        if (!form) return { ok: false };
        const b = [...form.querySelectorAll("button")].find((x) => /Erfassen/.test(x.innerText || ""));
        if (!b) return { ok: false, motif: "bouton Erfassen introuvable" };
        b.click();
        return { ok: true };
      });
      o.mesure("s05_p3_soumis", soumission);
      await o.attendre(1800);
      const toastApres = await page.evaluate(() => (document.querySelector(".toast, .toasts")||{}).innerText || null);
      o.mesure("s05_p3_toast_apres_erfassen", toastApres);
      const dumpAntraege = await page.evaluate(() => (document.body.innerText||"").replace(/\s+/g," ").slice(0,1500));
      o.mesure("s05_p3_dump_antraege_apres", dumpAntraege);
    } catch (e) {
      o.mesure("s05_p3_erreur_creation", String(e && e.stack || e).slice(0, 900));
    }

    // ============================================================
    //  PHASE 6 — ABWESENHEITEN : "AU nachreichen" -> cloche verwaltung.
    // ============================================================
    try {
      const navAb = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
      o.ok(navAb.ok, `Abwesenheiten atteint${navAb.ok ? "" : ` — ${navAb.grund}`}`);
      await o.attendre(2200);
      const dumpAvantAU = await page.evaluate(() => (document.body.innerText||"").replace(/\s+/g," ").slice(0,3000));
      o.mesure("s05_p3_abwesenheiten_dump_avant", dumpAvantAU);
      const temoinDansListe = dumpAvantAU.includes("P-KETTE-S89-ZEUGE");
      o.mesure("s05_p3_temoin_dans_liste_ohne_au", temoinDansListe);

      const items = await page.$$(".kf-item");
      let cibleIdx = -1;
      for (let i = 0; i < items.length; i++) {
        const txt = await items[i].evaluate((el) => el.innerText || "");
        if (txt.includes(TEMOIN)) { cibleIdx = i; break; }
      }
      o.mesure("s05_p3_kf_item_trouve", { nItems: items.length, cibleIdx });

      if (cibleIdx >= 0) {
        const fileInput = await items[cibleIdx].$("input[type=file]");
        if (fileInput) {
          await fileInput.uploadFile("C:/Users/wilfr/AppData/Local/Temp/claude/C--WINDOWS-system32/a22e031d-691b-4f46-ac91-7f1f3a73ddd7/scratchpad/p-kette-au-preuve.png");
          o.mesure("s05_p3_fichier_depose", true);
          await o.attendre(2200);
          const toastAU = await page.evaluate(() => (document.querySelector(".toast, .toasts")||{}).innerText || null);
          o.mesure("s05_p3_toast_apres_nachreichen", toastAU);
          const dumpApresAU = await page.evaluate(() => (document.body.innerText||"").replace(/\s+/g," ").slice(0,3000));
          o.mesure("s05_p3_abwesenheiten_dump_apres", dumpApresAU);
          o.ok(!dumpApresAU.includes(TEMOIN) || !/KRANKMELDUNG OHNE AU/.test(dumpApresAU.slice(0, dumpApresAU.indexOf(TEMOIN)+50)),
            "S05#3 — apres depot de l'AU, le temoin ne reste pas dans la liste OHNE AU-BESCHEINIGUNG");
        } else {
          o.mesure("s05_p3_fichier_depose", { ok: false, motif: "input[type=file] introuvable dans le kf-item" });
        }
      }
      await page.screenshot({ path: BILD("s05-p3-abwesenheiten-apres-au") }).catch(() => {});
    } catch (e) {
      o.mesure("s05_p3_abwesenheiten_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // ============================================================
    //  PHASE 7 — LEISTUNGSNACHWEISE : select -> ablehnen(), dialogue avec
    //  chantier+date reels (S06#2, S06#3).
    // ============================================================
    try {
      const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
      o.ok(navLn.ok, `Leistungsnachweise atteint${navLn.ok ? "" : ` — ${navLn.grund}`}`);
      await o.attendre(2200);
      // Aligne la semaine du LN sur celle qui porte notre Kasten (KW 36) —
      // chaque ecran garde SON propre index de semaine, tous lisent la meme
      // `data.weeks`. Sans ce choix, l'ecran peut montrer une semaine vide.
      const alignementSemaine = await page.evaluate((setNativeSrc) => {
        const setNativeValue = eval("(" + setNativeSrc + ")");
        const sel = [...document.querySelectorAll("select")]
          .find((s) => [...s.options].some((op) => /KW\s?\d/.test(op.textContent || "")));
        if (!sel) return { present: false };
        const avant = sel.selectedOptions[0] ? sel.selectedOptions[0].textContent.trim() : null;
        const opt36 = [...sel.options].find((op) => /KW\s?36\b/.test(op.textContent || ""));
        if (opt36 && sel.value !== opt36.value) setNativeValue(sel, opt36.value);
        return { present: true, avant, apres: sel.selectedOptions[0] ? sel.selectedOptions[0].textContent.trim() : null };
      }, setNative);
      o.mesure("s06_ln_alignement_semaine", alignementSemaine);
      await o.attendre(2000);
      const dumpLnAvant = await page.evaluate(() => (document.body.innerText||"").replace(/\s+/g," ").slice(0,2500));
      o.mesure("s06_ln_dump_avant", dumpLnAvant);
      o.mesure("s06_notre_baustelle_dans_ln", dumpLnAvant.includes(BAU));

      const trouveLigne = await page.evaluate((bau) => {
        const rows = [...document.querySelectorAll("table.tbl tbody tr")];
        const idx = rows.findIndex((r) => (r.innerText || "").includes(bau));
        return { idx, nRows: rows.length };
      }, BAU);
      o.mesure("s06_ligne_ln_trouvee", trouveLigne);

      if (trouveLigne.idx >= 0) {
        const selectionneAbgelehnt = await page.evaluate((setNativeSrc, bau) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const row = rows.find((r) => (r.innerText || "").includes(bau));
          if (!row) return { ok: false };
          const sel = row.querySelector("select.ln-st");
          if (!sel) return { ok: false, motif: "select.ln-st introuvable — lnDarf peut-etre faux pour ce profil" };
          setNativeValue(sel, "abgelehnt");
          return { ok: true };
        }, setNative, BAU);
        o.mesure("s06_p2_select_abgelehnt", selectionneAbgelehnt);
        await o.attendre(1200);

        const dialogueLn = await page.evaluate(() => {
          const box = document.querySelector(".frage-box");
          if (!box) return { present: false };
          const ok = box.querySelector("button.btn-prim");
          return { present: true,
            titre: (box.querySelector(".modal-h b")||{}).textContent || null,
            texte: (box.querySelector(".frage-t")||{}).textContent || null,
            details: (box.querySelector(".frage-det")||{}).textContent || null,
            okDisabled: ok ? ok.disabled : null };
        });
        o.mesure("s06_p3_dialogue_ablehnen", dialogueLn);
        o.ok(!!dialogueLn.present && !!dialogueLn.texte && dialogueLn.texte.includes(BAU) && !dialogueLn.texte.includes("undefined") && dialogueLn.texte.trim() !== "—",
          "S06#3 — le dialogue de refus LN nomme le VRAI chantier + la vraie date (plus jamais « — » via r.baustelle/r.datum inexistants)");
        o.ok(dialogueLn.okDisabled === true, "S06#2 (garde) — le motif de refus reste Pflicht : OK desactive tant que le champ est vide");
        await page.screenshot({ path: BILD("s06-p3-dialogue-ablehnen") }).catch(() => {});

        const motifLn = "Donnerstag: nur 9,00 h gemeldet";
        const rempliLn = await page.evaluate((setNativeSrc, txt) => {
          const setNativeValue = eval("(" + setNativeSrc + ")");
          const box = document.querySelector(".frage-box");
          const champ = box && box.querySelector(".frage-voll");
          if (!champ) return { ok: false };
          setNativeValue(champ, txt);
          return { ok: true };
        }, setNative, motifLn);
        o.mesure("s06_p2_motif_ln_saisi", rempliLn);
        await o.attendre(500);
        const okLn = await page.evaluate(() => {
          const box = document.querySelector(".frage-box");
          const ok = box && box.querySelector("button.btn-prim");
          if (!ok || ok.disabled) return { ok: false };
          ok.click();
          return { ok: true };
        });
        o.mesure("s06_p2_clic_ok_ln", okLn);
        await o.attendre(2000);

        const ligneApresRefus = await page.evaluate((bau) => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const row = rows.find((r) => (r.innerText || "").includes(bau));
          return row ? row.innerText.replace(/\s+/g, " ") : null;
        }, BAU);
        o.mesure("s06_p2_ligne_apres_refus", ligneApresRefus);
        o.ok(!!ligneApresRefus && /abgelehnt/i.test(ligneApresRefus) && ligneApresRefus.includes(motifLn),
          "S06#2 — le <select> route bien vers ablehnen() : la ligne passe a « abgelehnt » avec le VRAI motif tape (jamais le motif invente « unleserlich / unvollstaendig »)");
        await page.screenshot({ path: BILD("s06-p2-ligne-abgelehnt") }).catch(() => {});
      }
    } catch (e) {
      o.mesure("s06_ln_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // ============================================================
    //  PHASE 8 — KOORDINATION : l'entree d'escalade (S06#1).
    // ============================================================
    try {
      const navKo = await naviZu(page, o, "KOORDINATION", "Koordination");
      o.ok(navKo.ok, `Koordination atteint${navKo.ok ? "" : ` — ${navKo.grund}`}`);
      await o.attendre(2200);
      const dumpKo = await page.evaluate(() => (document.body.innerText||"").replace(/\s+/g," ").slice(0,3000));
      o.mesure("s06_p1_koordination_dump", dumpKo);
      o.mesure("s06_p1_entree_ln_dans_koordination", dumpKo.includes(BAU) && /LN abgelehnt/.test(dumpKo));
      await page.screenshot({ path: BILD("s06-p1-koordination") }).catch(() => {});
    } catch (e) {
      o.mesure("s06_p1_koordination_erreur", String(e && e.stack || e).slice(0, 800));
    }

    // ============================================================
    //  PHASE 9-11 — CLOCHES DES ROLES CIBLES (S05#3 verwaltung ;
    //  S06#1 einsatzleiter + projektmanager). Bascule de profil via
    //  "Profil wechseln", reutilise ce que assurerAdministrator fait deja.
    // ============================================================
    const wechsleEtLisCloche = async (cible, cle) => {
      try {
        const bascule = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button, a")].find((x) => /Profil wechseln/.test(x.innerText || ""));
          if (!b) return false;
          b.click();
          return true;
        });
        o.mesure(`${cle}_bascule_bouton`, bascule);
        await o.attendre(1200);
        const clicTuile = await page.evaluate((c) => {
          const t = [...document.querySelectorAll(".pw-tile")].find((x) => (x.innerText||"").includes(c));
          if (!t) return { ok: false, tuiles: [...document.querySelectorAll(".pw-tile")].map(x=>(x.innerText||"").slice(0,40)) };
          t.click();
          return { ok: true };
        }, cible);
        o.mesure(`${cle}_tuile_choisie`, clicTuile);
        await o.attendre(2000);
        const nbell = await page.evaluate(() => {
          const b = document.querySelector("button.nbell");
          return !!b;
        });
        o.mesure(`${cle}_bell_presente`, nbell);
        if (nbell) {
          await page.evaluate(() => document.querySelector("button.nbell").click());
          await new Promise((r) => setTimeout(r, 1500));
          const panneau = await page.evaluate(() => (document.querySelector(".nbell-panel")||{}).innerText || null);
          o.mesure(`${cle}_panneau_cloches`, panneau);
          await page.screenshot({ path: BILD(`cloche-${cle}`) }).catch(() => {});
        }
      } catch (e) {
        o.mesure(`${cle}_erreur`, String(e && e.stack || e).slice(0, 800));
      }
    };

    await wechsleEtLisCloche("Verwaltung", "s05_p3_cloche_verwaltung");
    await wechsleEtLisCloche("Einsatzleitung", "s06_p1_cloche_einsatzleiter");
    await wechsleEtLisCloche("Projektmanager", "s06_p1_cloche_projektmanager");
  },
};
