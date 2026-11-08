// ============================================================
//  05.09.2026 (soir) — voie2, KONF2, COMPLEMENT au passage combine
//  s19-s20-s21-konf2-voie2 (docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE2.json).
//
//  POURQUOI CE FICHIER. Le premier passage a laisse deux zones NON
//  CONCLUANTES, toutes deux des ratés d'INSTRUMENT (pas de doctrine, pas
//  de defaut d'app suppose) :
//   (A) S19 — `naviZu(pageLohn, o, "VERWALTUNG", "Lohn (automatisch)")`
//       a lu "groupes: []" JUSTE apres connecterCommeRole (sidebar pas
//       encore rendue) : le test de retrait/lecture n'a donc PAS eu lieu
//       (navLm.ok=false a saute tout le bloc). Preuve que c'est bien un
//       retard de rendu, pas une structure de menu differente pour ce
//       role : la MEME page, relue 8s plus tard (mesure
//       s19_lohn_ecran_apres du premier passage), montre "VERWALTUNG /
//       Lohn (automatisch)" et l'onglet "Abzüge" bel et bien presents.
//       Ce complement rejoue EXACTEMENT le meme geste que
//       s19-recht-entzogen-lohnwoche.schirm.mjs (2)-(6), avec un delai
//       plus long avant le premier essai de navigation.
//   (B) S21 — le depot de document a cherche les types "Sicherungsposten"
//       / "Erste-Hilfe" (mots du cahier terrain) ; le catalogue REEL de
//       cet ecran ne les nomme pas ainsi (options lues :
//       "Prüfungsschein", "Ausbildungs- & FIT-Zertifikate", ...) — encore
//       un mot que la maison ne dit pas comme le cahier, jamais rejoue.
//       Ce complement depose UN document avec un type REELLEMENT dans la
//       liste ("Prüfungsschein", non verrouille), pour lire jusqu'au bout
//       le geste garde (L2 de S21.fix.json) SUR Elena Popa (L1), et lit
//       en plus l'onglet MEDIZINISCH (L3) — jamais visite par la sonde
//       d'origine — dans son etat de REPOS (rien clique, rien ecrit) :
//       les deux selecteurs partent-ils vides, le bouton est-il ferme ?
//
//  Rien de neuf n'est seme : S19 reutilise le meme droit (retrait/rendu
//  explicite, idempotent, restitue en finally) ; S21 depose UN document
//  de plus sur Elena Popa (troupe P-A2 partagee, deja la) — jamais sur un
//  des 66 reels (le porteur est relu et verifie AVANT toute ecriture,
//  comme l'exige la garde du 05.09).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";
import { writeFileSync } from "node:fs";

const LIRE_LIGNE_ABZUEGE = `(() => {
  const rows = [...document.querySelectorAll("table.tbl tbody tr")];
  const r = rows.find((tr) => /Lohnabzüge/i.test((tr.children[0]?.innerText || "")));
  if (!r) return { trouve: false };
  const labels = [...r.querySelectorAll("td")[1].querySelectorAll("label")];
  const cible = labels.find((l) => /Lohnbuchhaltung/i.test(l.textContent || ""));
  if (!cible) return { trouve: true, checkboxTrouvee: false };
  const cb = cible.querySelector("input[type=checkbox]");
  return { trouve: true, checkboxTrouvee: true, checked: cb.checked, disabled: cb.disabled };
})()`;

const METTRE_LIGNE_ABZUEGE = (cible) => `(() => {
  const rows = [...document.querySelectorAll("table.tbl tbody tr")];
  const r = rows.find((tr) => /Lohnabzüge/i.test((tr.children[0]?.innerText || "")));
  if (!r) return { ok: false, grund: "ligne Lohnabzüge introuvable" };
  const labels = [...r.querySelectorAll("td")[1].querySelectorAll("label")];
  const label = labels.find((l) => /Lohnbuchhaltung/i.test(l.textContent || ""));
  if (!label) return { ok: false, grund: "checkbox Lohnbuchhaltung introuvable" };
  const cb = label.querySelector("input[type=checkbox]");
  if (cb.checked === ${cible}) return { ok: true, deja_correct: true, apres: cb.checked };
  if (cb.disabled) return { ok: false, grund: "checkbox desactivee", apres: cb.checked };
  cb.click();
  return { ok: true, deja_correct: false, apres: cb.checked };
})()`;

const LIRE_ECRAN = (n) => `(() => (document.body.innerText || "").replace(/\\s+/g, " ").slice(0, ${n}))()`;

export const probe = {
  nom: "s19-s21-supplement-konf2-voie2",
  braucht: "sitzung",
  origine: "complement KONF2 voie2 apres SCHIRM-KONF2-VOIE2.json (nav pageLohn trop tot / mot de catalogue S21)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `SUPP : session Administrator connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "SUPP : role Administrator actif");

    // ================================================================
    //  (A) S19 — meme geste que la sonde d'origine (2)-(6), delai plus
    //  long + RETRY explicite avant le premier essai de navigation.
    // ================================================================
    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, `SUPP-S19 : VERWALTUNG > Stammdaten atteint${navSt.ok ? "" : ` — ${navSt.grund}`}`);
    if (navSt.ok) {
      await o.attendre(1500);
      const avant = await page.evaluate(LIRE_LIGNE_ABZUEGE);
      o.mesure("supp_s19_matrice_avant", avant);
      o.ok(avant.trouve && avant.checkboxTrouvee && avant.checked === true,
        `SUPP-S19 : etat de depart Lohnbuchhaltung/Lohnabzüge = ${avant.checked} (attendu true — restitue par le passage precedent)`);

      const ctxLohn = await page.browser().createBrowserContext();
      let pageLohn = null, restaure = false;
      try {
        pageLohn = await ctxLohn.newPage();
        pageLohn.setDefaultNavigationTimeout(90000);
        const co = await connecterCommeRole(pageLohn, o, "p-rolle-lohn@josan-test.invalid");
        o.ok(co.ok, `SUPP-S19 : session p-rolle-lohn connectee${co.ok ? "" : ` — ${co.grund}`}`);
        if (co.ok) {
          // LE CORRECTIF DE CE COMPLEMENT : laisser la sidebar se rendre
          // (mesure du 1er passage : encore "groupes: []" juste apres
          // connecterCommeRole, mais VERWALTUNG/Lohn bien presents 8s plus
          // tard) — puis RETRY une fois si le premier essai echoue encore.
          await o.attendre(3500);
          let navLm = await naviZu(pageLohn, o, "VERWALTUNG", "Lohn (automatisch)");
          o.mesure("supp_s19_nav_essai1", navLm);
          if (!navLm.ok) {
            await o.attendre(3000);
            navLm = await naviZu(pageLohn, o, "VERWALTUNG", "Lohn (automatisch)");
            o.mesure("supp_s19_nav_essai2", navLm);
          }
          o.ok(navLm.ok, `SUPP-S19 : p-rolle-lohn atteint VERWALTUNG > Lohn (automatisch)${navLm.ok ? "" : ` — ${navLm.grund}`}`);
          if (navLm.ok) {
            await o.attendre(2000);
            let clicAbz = await klickText(pageLohn, "Abzüge");
            if (!clicAbz) { await o.attendre(1200); clicAbz = await klickText(pageLohn, "Abzüge"); }
            o.ok(clicAbz, `SUPP-S19 : onglet « Abzüge » atteint (clic: ${clicAbz})`);
            await o.attendre(1200);
            const irinaAvant = await pageLohn.evaluate(LIRE_ECRAN(600));
            o.mesure("supp_s19_ecran_avant", irinaAvant);
            const boutonsAvant = await pageLohn.evaluate(() => [...document.querySelectorAll("button")]
              .map((b) => (b.innerText || "").trim()).filter((t) => /abgezogen|abziehen|abzug (hinzu|erfassen)/i.test(t)));
            o.mesure("supp_s19_boutons_avant", boutonsAvant);
            o.ok(boutonsAvant.length > 0, `SUPP-S19 : au moins un bouton d'ecriture Abzüge visible AVANT retrait (lus: ${JSON.stringify(boutonsAvant)})`);

            // ---- retrait, t0.
            const t0 = Date.now();
            const retrait = await page.evaluate(METTRE_LIGNE_ABZUEGE(false));
            o.mesure("supp_s19_retrait", retrait);
            o.ok(retrait.ok === true, `SUPP-S19 : Administrator decoche Lohnbuchhaltung/Lohnabzüge${retrait.ok ? "" : ` — ${retrait.grund}`}`);
            await pageLohn.waitForNetworkIdle({ idleTime: 300, timeout: 4000 }).catch(() => {});
            const dt = Date.now() - t0;
            const boutonsPendant = await pageLohn.evaluate(() => [...document.querySelectorAll("button")]
              .map((b) => (b.innerText || "").trim()).filter((t) => /abgezogen|abziehen|abzug (hinzu|erfassen)/i.test(t)));
            o.mesure("supp_s19_boutons_pendant", { dt_ms: dt, boutons: boutonsPendant });
            o.ok(dt < 6000 && boutonsPendant.length === 0,
              `SUPP-S19 : boutons d'ecriture Abzüge disparus SANS F5 a ${dt} ms (lus: ${JSON.stringify(boutonsPendant)})`);

            // ---- geste complet malgre tout (porte du repository), SI un bouton restait.
            const boutonsResiduels = await pageLohn.evaluate(() => [...document.querySelectorAll("button")]
              .map((b) => (b.innerText || "").trim()).filter((t) => /abgezogen|abziehen|abzug (hinzu|erfassen)/i.test(t)));
            if (boutonsResiduels.length > 0) {
              await klickText(pageLohn, boutonsResiduels[0]);
              await o.attendre(900);
              await pageLohn.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^Abziehen$/i.test((x.innerText || "").trim())); if (b) b.click(); });
              await o.attendre(1500);
            }
            const apresTentative = await pageLohn.evaluate(LIRE_ECRAN(500));
            o.mesure("supp_s19_apres_tentative_ecriture", apresTentative);

            // ---- le message : nomme-t-il Lohnabzüge (libelle) ET/OU lohn_abzuege (cle) ?
            const messageComplet = await pageLohn.evaluate(() => ((document.querySelector(".toast, .toasts") || {}).innerText) || (document.body.innerText || "").slice(0, 2000));
            o.mesure("supp_s19_message_texte", messageComplet.slice(0, 400));
            const nommeLibelle = /Lohnabzüge/i.test(messageComplet);
            const nommeCle = /lohn_abzuege/i.test(messageComplet);
            o.mesure("supp_s19_message_nomme", { nommeLibelle, nommeCle });
            await pageLohn.screenshot({ path: "s19-supp-pendant.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

            // ---- restitution EXPLICITE (idempotent), toujours.
            const rendu = await page.evaluate(METTRE_LIGNE_ABZUEGE(true));
            restaure = rendu.ok === true && rendu.apres === true;
            o.mesure("supp_s19_restitution", rendu);
            o.ok(restaure, `SUPP-S19 : droit Lohnbuchhaltung/Lohnabzüge restitue${restaure ? "" : ` — ${JSON.stringify(rendu)}`}`);

            if (restaure) {
              await pageLohn.waitForNetworkIdle({ idleTime: 300, timeout: 4000 }).catch(() => {});
              await o.attendre(6000);
              const boutonsApres = await pageLohn.evaluate(() => [...document.querySelectorAll("button")]
                .map((b) => (b.innerText || "").trim()).filter((t) => /abgezogen|abziehen|abzug (hinzu|erfassen)/i.test(t)));
              o.mesure("supp_s19_boutons_apres_restitution", boutonsApres);
              o.ok(boutonsApres.length > 0, `SUPP-S19 : p-rolle-lohn retrouve un bouton d'ecriture SANS reconnexion (lus: ${JSON.stringify(boutonsApres)})`);
            }
          }
        }
      } finally {
        if (!restaure) {
          try {
            const rendu = await page.evaluate(METTRE_LIGNE_ABZUEGE(true));
            o.mesure("supp_s19_restitution_secours_finally", rendu);
          } catch (e) { o.mesure("supp_s19_restitution_secours_erreur", String(e).slice(0, 200)); }
        }
        try { if (pageLohn) await pageLohn.close(); } catch { /* ignore */ }
        try { await ctxLohn.close(); } catch { /* ignore */ }
      }
    }

    // Verlauf — apres un VRAI retrait/rendu cette fois.
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `SUPP-S19 : PROTOKOLL > Verlauf atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(2000);
      const c = await page.evaluate(LIRE_ECRAN(12000));
      const lignes = (c.match(/[^.]*Lohnabzüge[^.]{0,100}/gi) || []).slice(0, 6);
      o.mesure("supp_s19_verlauf_lignes", lignes);
      o.ok(lignes.length >= 1, `SUPP-S19 : au moins une ligne de Verlauf nomme « Lohnabzüge » (lu: ${lignes.length})`);
      await page.screenshot({ path: "s19-supp-verlauf.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // ================================================================
    //  (B) S21 — depot complet avec un type REEL du catalogue, sur Elena
    //  Popa deja au dossier ; puis lecture a froid de l'onglet MEDIZINISCH.
    // ================================================================
    const rVw = await klickText(page, "Profil wechseln") ? (await (async () => { await o.attendre(1000); return klickText(page, "Verwaltung"); })()) : false;
    await o.attendre(1500);
    o.ok(rVw, `SUPP-S21 : role Verwaltung actif (${rVw})`);
    if (rVw) {
      const navDoc = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      o.ok(navDoc.ok, `SUPP-S21 : Dokumente & Scheine atteint${navDoc.ok ? "" : ` — ${navDoc.grund}`}`);
      if (navDoc.ok) {
        await o.attendre(1500);
        const clicElena = await klickText(page, "Elena Popa");
        o.mesure("supp_s21_clic_elena", clicElena);
        await o.attendre(1200);
        const porteur = await page.evaluate(() => {
          const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /wählen/i.test(o2.textContent)) || s.closest(".sec-act"));
          return sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent.trim() : "";
        });
        const surElena = clicElena && /Elena Popa/i.test(porteur || "");
        o.ok(surElena, `SUPP-S21 : Unterlagenkasten ouvert sur Elena Popa (lu: « ${porteur} »)`);

        if (surElena) {
          const boutons = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 600));
          const boutonDoc = boutons.find((b) => /dokument (hinzu|hochladen)|schein hinzufügen|\+ ?dokument|neues dokument/i.test(b));
          o.mesure("supp_s21_bouton_doc", boutonDoc || null);
          if (boutonDoc) {
            await klickText(page, boutonDoc);
            await o.attendre(1000);
            // Etat de repos du formulaire NEUF (avant toute selection) — pour L2.
            const etatRepos = await page.evaluate(() => {
              const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /wählen/i.test(o2.textContent || "")) && [...s.options].some((o2) => /Prüfungsschein|Bahnarzt/i.test(o2.textContent || "")));
              return sel ? { valeurInitiale: sel.value, premiereOption: sel.options[0] ? sel.options[0].textContent.trim() : null } : null;
            });
            o.mesure("supp_s21_type_etat_repos", etatRepos);
            o.ok(!!etatRepos && etatRepos.valeurInitiale === "" && /wählen/i.test(etatRepos.premiereOption || ""),
              `SUPP-S21 : le select du TYPE de document s'ouvre vide (lu: ${JSON.stringify(etatRepos)})`);

            // Choisit un type REELLEMENT dans la liste, non verrouille.
            const rTyp = await page.evaluate(() => {
              const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /wählen/i.test(o2.textContent || "")) && [...s.options].some((o2) => /Prüfungsschein/i.test(o2.textContent || "")));
              if (!sel) return { ok: false, grund: "select introuvable" };
              const opt = [...sel.options].find((o2) => /Prüfungsschein/i.test(o2.textContent || ""));
              if (!opt) return { ok: false, grund: "option Prüfungsschein absente" };
              sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
              return { ok: true, mis: opt.textContent.trim() };
            });
            o.mesure("supp_s21_type_pose", rTyp);
            const setter = `function(el,v){const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,"value").set;s.call(el,v);el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));}`;
            await page.evaluate((setterSrc) => {
              const fn = eval("(" + setterSrc + ")");
              const dateInp = [...document.querySelectorAll("input")].find((i) => /ablauf|gültig bis|datum/i.test(i.name || i.id || i.placeholder || (i.closest("label") || {}).innerText || ""));
              if (dateInp) fn(dateInp, "31.05.2029");
            }, setter);
            const fichierTemoin = "C:/Users/wilfr/AppData/Local/Temp/claude/C--WINDOWS-system32/a22e031d-691b-4f46-ac91-7f1f3a73ddd7/scratchpad/s21-supp-temoin.txt";
            try { writeFileSync(fichierTemoin, "P-A2 temoin S21 complement voie2\n"); } catch { /* ignore */ }
            const inputFile = await page.$('input[type="file"]');
            if (inputFile) { try { await inputFile.uploadFile(fichierTemoin); } catch { /* ignore */ } }
            await o.attendre(500);
            const boutons2 = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 600));
            const boutonEnr = boutons2.find((b) => /^speichern$/i.test(b) || /hinzufügen|hochladen/i.test(b));
            o.mesure("supp_s21_bouton_enregistrer", boutonEnr || null);
            if (rTyp.ok && boutonEnr) {
              await klickText(page, boutonEnr);
              await o.attendre(1800);
              const apresDepot = await page.evaluate(LIRE_ECRAN(500));
              o.mesure("supp_s21_apres_depot", apresDepot);
              o.ok(true, `SUPP-S21 : depot avec type reel « Prüfungsschein » tente sur Elena Popa — lu apres: ${apresDepot.slice(0, 200)}`);
              await page.screenshot({ path: "s21-supp-apres-depot.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
            }
          }
        }
      }

      // ---- (L3) Medizinisch — etat de REPOS uniquement, rien clique.
      const navMed = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
      o.mesure("supp_s21_nav_medizinisch", navMed);
      if (!navMed.ok) {
        // essai de repli : le libelle exact du menu peut differer.
        const groupesVus = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")].map((b) => b.innerText.trim()));
        o.mesure("supp_s21_groupes_vus_si_echec_medizinisch", groupesVus);
      }
      o.ok(navMed.ok, `SUPP-S21 : ecran Medizinisch atteint${navMed.ok ? "" : ` — ${navMed.grund}`}`);
      if (navMed.ok) {
        await o.attendre(1800);
        const etatMed = await page.evaluate(() => {
          const selects = [...document.querySelectorAll("select")];
          const selMa = selects.find((s) => [...s.options].some((o2) => /wählen/i.test(o2.textContent || "")) && [...s.options].some((o2) => /Popa|Kılıç|Wójcik/i.test(o2.textContent || "")));
          const selTyp = selects.find((s) => s !== selMa && [...s.options].some((o2) => /wählen/i.test(o2.textContent || "")));
          const btn = [...document.querySelectorAll("button")].find((b) => /^speichern$/i.test((b.innerText || "").trim()));
          return {
            selMaTrouve: !!selMa, selMaValeur: selMa ? selMa.value : null,
            selTypTrouve: !!selTyp, selTypValeur: selTyp ? selTyp.value : null,
            boutonTrouve: !!btn, boutonDisabled: btn ? btn.disabled : null, boutonTexte: btn ? btn.innerText.trim() : null,
          };
        });
        o.mesure("supp_s21_medizinisch_etat_repos", etatMed);
        o.ok(etatMed.selMaTrouve && etatMed.selMaValeur === "" && etatMed.selTypTrouve && etatMed.selTypValeur === "",
          `SUPP-S21 : formulaire Medizinisch — les deux selecteurs (Mitarbeiter, Dokumenttyp) partent vides (lu: ${JSON.stringify(etatMed)})`);
        o.ok(etatMed.boutonTrouve && etatMed.boutonDisabled === true,
          `SUPP-S21 : bouton Speichern (Medizinisch) FERME tant que les deux champs manquent (lu: disabled=${etatMed.boutonDisabled})`);
        await page.screenshot({ path: "s21-supp-medizinisch.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      }
    }
  },
};
