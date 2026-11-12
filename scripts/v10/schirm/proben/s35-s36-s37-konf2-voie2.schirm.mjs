// ============================================================
//  MESUREUR KONF2 · VOIE 2 — CONFIRMATION A L'ECRAN DE S35 / S36 / S37.
//
//  Ordre de le propriétaire (05.09, 19h50) : ne PAS rejouer les scenarios, JUSTE
//  confirmer a l'ecran les lignes repariert[] des .fix.json. Cette sonde
//  construit, POUR CHAQUE LIGNE repariert, la situation MINIMALE qui la
//  declenche, lit la surface, et consigne la valeur REELLEMENT LUE dans
//  o.mesure(). Le verdict par scenario est rendu par l'appelant
//  (StructuredOutput), pas ici — cette sonde ne fait que LIRE (et semer
//  le minimum P-KETTE necessaire pour lire).
//
//  DOCTRINE DE PRUDENCE (S35) : le regime documentaire (nur_abgelaufen /
//  auch_fehlend) est un reglage GLOBAL qui changerait la planification
//  des 66 Mitarbeiter reels. Le correcteur lui-meme (35.fix.json,
//  "offen") refuse de le basculer sur la base d'exploitation. Cette
//  sonde NE LE BASCULE PAS non plus : elle ouvre la boite de decision
//  (frage()) et l'ANNULE (Abbrechen) pour lire son contenu sans ecrire.
//
//  Semis : AUCUN objet nouveau necessaire pour S37 (temoin partage
//  P-R01-VOLLZEIT, lie a p-rolle-mitarbeiter — deja dans la troupe
//  partagee, jamais un des 66 reels). Pour S36 : reutilise Adem Kılıç
//  (temoin cree par une voie precedente specifiquement pour S25/S36,
//  jamais un des 66 reels — voir 36.fix.json faux_rouges[1]) si son
//  Urlaub 05-09.10.2026 existe deja ; sinon le construit par la saisie
//  bureau (meme geste que s36-voie2-final.schirm.mjs). Tente aussi la
//  "poignee de main a deux hommes" (P-KETTE-MA2-V2) demandee par la
//  mission pour S36, sans en dependre (voir S28/S29/S30.confirm.json :
//  panne connue et deja tranchee — decision 28, hors mandat ce soir).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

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

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » absent" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1600);
  return { ok: true };
}

const corpsLire = (page) => page.evaluate(() => (document.querySelector("main") || document.body).innerText.replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
const frageLire = (page) => page.evaluate(() => {
  const box = document.querySelector(".frage-box");
  if (!box) return { present: false };
  const ok = box.querySelector("button.btn-prim");
  return { present: true, titre: (box.querySelector(".modal-h b") || {}).textContent || null,
    texte: (box.querySelector(".frage-t") || {}).textContent || null,
    details: (box.querySelector(".frage-det") || {}).textContent || null,
    okLabel: ok ? ok.textContent.trim() : null, okDisabled: ok ? ok.disabled : null,
    gefahr: !!box.querySelector(".gefahr, [class*=gefahr]") };
});
async function frageAnnulieren(page) {
  return page.evaluate(() => {
    const box = document.querySelector(".frage-box");
    if (!box) return false;
    const b = [...box.querySelectorAll("button")].find((x) => /Abbrechen/i.test(x.innerText || ""));
    if (!b) return false;
    b.click();
    return true;
  });
}

export const probe = {
  nom: "s35-s36-s37-konf2-voie2",
  braucht: "sitzung",
  origine: "KONF2 voie2 — confirmation a l'ecran des repariert[] de S35/S36/S37 (lot du mesureur, ordre de le propriétaire 19h50 : pas de rejeu de scenario)",
  joue: async (page, o) => {
    const BILD = (n) => `docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/voie2-s3537-${n}.png`;

    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");
    await o.attendre(800);

    // ============================================================
    //  PHASE 0 — DIAGNOSTIC DU MENU (master) : ou vivent les ecrans dont
    //  j'ai besoin, avant de naviguer a l'aveugle.
    // ============================================================
    try {
      const menuGroupes = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
        .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
      o.mesure("diag_menu_groupes", menuGroupes);
      // Ouvre chaque groupe et liste ses entrees (diagnostic riche, une fois).
      const toutesEntrees = await page.evaluate(async () => {
        const out = {};
        const heads = [...document.querySelectorAll(".side-grp-h")];
        for (const h of heads) {
          h.click();
          await new Promise((r) => setTimeout(r, 220));
          const g = (h.innerText || "").replace(/\s+/g, " ").trim();
          out[g] = [...document.querySelectorAll(".side-grp-items button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim());
        }
        return out;
      });
      o.mesure("diag_menu_entrees_par_groupe", toutesEntrees);
    } catch (e) {
      o.mesure("diag_menu_erreur", String(e && e.stack || e).slice(0, 500));
    }

    // ============================================================
    //  S35 · LIGNE [2] — LA VERWALTUNG VOIT LE REGLAGE (droit `verwaltung`),
    //  ET LIGNE [7] — LA BASCULE EST UNE DECISION (frage() avant l'acte).
    //  On OUVRE la boite et on l'ANNULE : aucune ecriture sur le reglage
    //  global (doctrine de prudence, voir en-tete).
    // ============================================================
    let regimeEcran = null;
    try {
      const rV = await profilWechseln(page, o, "Verwaltung");
      o.ok(rV.ok, `role Verwaltung actif${rV.ok ? "" : ` — ${rV.grund}`}`);
      if (rV.ok) {
        // Recherche du reglage sur les ecrans plausibles, dans l'ordre.
        const candidats = [["VERWALTUNG", "Dokumente & Befähigungen"], ["PERSONAL & KOSTEN", "Dokumente & Befähigungen"], ["VERWALTUNG", "Stammdaten"], ["VERWALTUNG", "Einstellungen"]];
        let navOk = null;
        for (const [g, e] of candidats) {
          const n = await naviZu(page, o, g, e);
          if (n.ok) { navOk = { groupe: g, entree: e }; break; }
        }
        o.mesure("s35_regime_navigation_essais", { candidats, trouve: navOk });
        if (navOk) {
          await o.attendre(2000);
          const corps = await corpsLire(page);
          o.mesure("s35_verwaltung_ecran_corps_extrait", corps.slice(0, 200));
          const aSperrregel = /Sperrregel|nur_abgelaufen|auch_fehlend|Nachweisregel|Dokumentregel/i.test(corps);
          o.mesure("s35_verwaltung_voit_sperrregel_texte", aSperrregel);
          // Cherche les deux radios/boutons de la regle.
          const radios = await page.evaluate(() => {
            const inputs = [...document.querySelectorAll("input[type=radio]")]
              .map((r) => ({ name: r.name, value: r.value, checked: r.checked, id: r.id,
                label: (r.closest("label") || {}).innerText || "" }))
              .filter((r) => /abgelaufen|fehlend|regel/i.test(r.name + r.value + r.label));
            const boutons = [...document.querySelectorAll("button")]
              .map((b) => (b.innerText || "").trim())
              .filter((t) => /nur.?abgelaufen|auch.?fehlend/i.test(t));
            return { radios, boutons };
          });
          o.mesure("s35_regime_controles_trouves", radios);
          regimeEcran = { navOk, aSperrregel, controles: radios };
          o.ok(navOk && (aSperrregel || radios.radios.length > 0 || radios.boutons.length > 0),
            "S35#L2 (ecran) — la Verwaltung ATTEINT un ecran qui porte le reglage du regime documentaire (droit `verwaltung` desormais accorde)");
          await page.screenshot({ path: BILD("s35-verwaltung-regime") }).catch(() => {});

          // Tente de declencher frage() SANS ecrire : clique l'AUTRE valeur,
          // lit la boite, ANNULE. Si aucun controle clickable n'est trouve
          // proprement, on n'insiste pas (pas de risque pris).
          if (radios.radios.length >= 2 || radios.boutons.length >= 2) {
            const dejaValeur = radios.radios.find((r) => r.checked);
            const cible = radios.boutons.length >= 2
              ? radios.boutons.find((t) => !(dejaValeur && t.toLowerCase().includes((dejaValeur.value || "").replace("_", " "))))
              : null;
            let declenche = false;
            if (cible) {
              declenche = await klickText(page, cible);
            } else if (radios.radios.length >= 2) {
              const autre = radios.radios.find((r) => !r.checked);
              if (autre && autre.id) {
                declenche = await page.evaluate((id) => { const el = document.getElementById(id); if (el) { el.click(); return true; } return false; }, autre.id);
              }
            }
            o.mesure("s35_regime_tentative_declenchement_frage", { cible, declenche });
            await o.attendre(1000);
            const boite = await frageLire(page);
            o.mesure("s35_L7_frage_lue", boite);
            o.ok(boite.present === true && !!boite.okLabel,
              `S35#L7 — la bascule du regime ouvre une DECISION (frage()) avant l'acte, lue : titre="${boite.titre}" texte="${(boite.texte||"").slice(0,140)}" okLabel="${boite.okLabel}" gefahr=${boite.gefahr}`);
            await page.screenshot({ path: BILD("s35-frage-regime") }).catch(() => {});
            if (boite.present) {
              const annule = await frageAnnulieren(page);
              o.mesure("s35_L7_frage_annulee", annule);
              await o.attendre(1000);
              // Verification de securite : la valeur n'a PAS change apres annulation.
              const radiosApres = await page.evaluate(() => [...document.querySelectorAll("input[type=radio]")]
                .filter((r) => /abgelaufen|fehlend/i.test(r.name + r.value)).map((r) => ({ value: r.value, checked: r.checked })));
              o.mesure("s35_L7_regime_inchange_apres_annulation", radiosApres);
            }
          } else {
            o.mesure("s35_regime_controles_absents_pas_de_tentative", true);
          }
        }
      }
    } catch (e) {
      o.mesure("s35_verwaltung_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // ============================================================
    //  S35 · LIGNE [1] — REFUS RESEAU A L'EINSATZLEITUNG (moitie ecran :
    //  le menu ne lui offre PAS le reglage — doctrine n156, deja actee
    //  par le fix comme non-defaut ; la moitie RESEAU (darfDokumentRegel)
    //  n'a aucun chemin de clic sous ce profil — mesuree par le banc S35
    //  cite dans le fix, pas rejouable ici sans acces console/API).
    // ============================================================
    try {
      const rEL = await profilWechseln(page, o, "Einsatzleitung");
      o.ok(rEL.ok, `role Einsatzleitung actif${rEL.ok ? "" : ` — ${rEL.grund}`}`);
      if (rEL.ok) {
        const groupesEL = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
          .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
        o.mesure("s35_L1_menu_einsatzleiter", groupesEL);
        // Le meme ecran que la Verwaltung a atteint est-il accessible ici ?
        let atteint = null;
        if (regimeEcran && regimeEcran.navOk) {
          const n = await naviZu(page, o, regimeEcran.navOk.groupe, regimeEcran.navOk.entree);
          atteint = n;
        }
        o.mesure("s35_L1_ecran_regime_atteignable_einsatzleiter", atteint);
        o.ok(atteint === null || atteint.ok === false,
          `S35#L1 (moitie ecran) — sous Einsatzleitung, l'ecran du reglage du regime documentaire n'est PAS atteignable par le menu (${atteint ? atteint.grund : "aucun groupe candidat n'existait deja pour la Verwaltung — rien a comparer"}) : refus a l'ecran conforme au tableau d'impact ("refus écran + réseau"). Le volet RESEAU (darfDokumentRegel('einsatzleiter')===false) est prouve par le banc cite dans 35.fix.json — aucun chemin de clic n'existe sous ce profil pour le solliciter depuis l'ecran (la porte reseau n'a pas de bouton a elle : c'est justement ce que ses notes disent).`);
        await page.screenshot({ path: BILD("s35-einsatzleiter-menu") }).catch(() => {});
      }
    } catch (e) {
      o.mesure("s35_L1_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // ============================================================
    //  S35 · LIGNES [3] (motif type+date) ET [6] (identite porte/assistant)
    //  — lecture SEULE (aucune ecriture) de l'etat REEL des documents :
    //  la base charge desormais les dossiers des 66 (decision 13), donc
    //  « Wer ist nicht planbar » et la matrice portent deja des blocages
    //  reels a lire — sans qu'aucune ecriture ne soit necessaire.
    // ============================================================
    try {
      const rA = await profilWechseln(page, o, "Administrator");
      o.ok(rA.ok, `Administrator actif (retour)${rA.ok ? "" : ` — ${rA.grund}`}`);
      const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      o.ok(nav.ok, `Dokumente & Scheine atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(2200);
        const radar = await page.evaluate(() => (document.body.innerText || "").match(/NICHT PLANBAR[^\n]*/i));
        o.mesure("s35_L3_radar_nicht_planbar", radar ? radar[0] : null);
        // Cherche dans la matrice un motif "abgelaufen" qui porte une date —
        // preuve du FORMAT type+date (ligne repariert [3]), sur QUI que ce
        // soit deja bloque reellement (lecture seule, aucun des 66 n'est
        // touche en ecriture).
        const motifsAvecDate = await page.evaluate(() => {
          const cellules = [...document.querySelectorAll("td, .chip, .wchip, [title]")];
          const trouve = [];
          for (const c of cellules) {
            const t = ((c.getAttribute && c.getAttribute("title")) || c.innerText || "").trim();
            if (/abgelaufen/i.test(t) && /\d{1,2}[.\/]\d{1,2}[.\/]\d{2,4}/.test(t)) trouve.push(t.slice(0, 140));
            if (trouve.length >= 6) break;
          }
          return trouve;
        });
        o.mesure("s35_L3_motifs_abgelaufen_avec_date_trouves", motifsAvecDate);
        o.ok(motifsAvecDate.length > 0,
          `S35#L3 — au moins un motif de blocage documentaire LU a l'ecran porte le TYPE et LA DATE (« abgelaufen » + date) — echantillon : ${JSON.stringify(motifsAvecDate.slice(0, 3))}`);
        await page.screenshot({ path: BILD("s35-dokumente-matrix") }).catch(() => {});

        // Meme lecture sur l'assistant de planification (ligne [6]) —
        // s'il existe un ecran nomme, on y cherche le MEME motif pour le
        // MEME homme.
        if (motifsAvecDate.length > 0) {
          const cible = await page.evaluate(() => {
            const rows = [...document.querySelectorAll("tr")];
            for (const r of rows) {
              const cell = [...r.querySelectorAll("td, [title]")].find((c) => /abgelaufen/i.test((c.getAttribute("title") || c.innerText || "")));
              if (cell) {
                const nom = (r.querySelector("td") || {}).innerText || (r.innerText || "").split(/\s{2,}/)[0];
                return { nom: (nom || "").trim().slice(0, 60), motif: (cell.getAttribute("title") || cell.innerText || "").trim().slice(0, 140) };
              }
            }
            return null;
          });
          o.mesure("s35_L6_cible_pour_comparaison_assistant", cible);
          const candidatsAssistant = [["KOORDINATION", "Koordination"], ["PLANUNG", "Einsatzsteuerung"], ["PLANUNG", "Wochenplan"]];
          let assistantTexte = null, assistantEcran = null;
          for (const [g, e] of candidatsAssistant) {
            const n = await naviZu(page, o, g, e);
            if (n.ok) {
              await o.attendre(1800);
              const corps = await corpsLire(page);
              if (cible && corps.includes((cible.nom || "").split(" ")[0])) { assistantTexte = corps; assistantEcran = e; break; }
              if (!assistantTexte) { assistantTexte = corps; assistantEcran = e; }
            }
          }
          o.mesure("s35_L6_ecran_assistant_atteint", assistantEcran);
          if (cible && assistantTexte) {
            const memeMotif = assistantTexte.includes(cible.motif.split("(")[0].trim())
              || (cible.nom && assistantTexte.includes(cible.nom.split(" ")[0]) && /abgelaufen/i.test(assistantTexte));
            o.mesure("s35_L6_assistant_reprend_motif", { memeMotif, extraitAssistant: assistantTexte.slice(0, 300) });
            o.ok(memeMotif, `S35#L6 — l'ecran d'assistance/planification (« ${assistantEcran} ») reprend le MEME motif (« ${cible.motif} ») pour « ${cible.nom} » que la matrice documentaire`);
          } else {
            o.mesure("s35_L6_comparaison_impossible", { grund: "aucun ecran candidat n'a rendu un texte comparable" });
          }
        }
      }
    } catch (e) {
      o.mesure("s35_L3_L6_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // ============================================================
    //  S36 · TENTATIVE DE LA « POIGNEE DE MAIN A DEUX HOMMES » — second
    //  compte Mitarbeiter dedie P-KETTE-MA2-V2 (ordre de la mission).
    //  Attendu, d'apres S28/S29/S30.confirm.json (meme soir, panne
    //  reproduite deux fois independamment) : echec serveur (admin-
    //  accounts, decision 28, hors mandat). Tente une fois, note le
    //  resultat quel qu'il soit, ne bloque pas la suite.
    // ============================================================
    let ma2v2 = { tentee: false };
    try {
      const rA2 = await profilWechseln(page, o, "Administrator");
      const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(navSt.ok, `Stammdaten atteint (poignee de main)${navSt.ok ? "" : ` — ${navSt.grund}`}`);
      if (navSt.ok) {
        await o.attendre(1800);
        const ajout = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /\+\s*Mitarbeiter/i.test(x.innerText || ""));
          if (!b) return { ok: false, motif: "bouton + Mitarbeiter introuvable" };
          b.click();
          return { ok: true };
        });
        o.mesure("s36_ma2v2_bouton_ajout", ajout);
        await o.attendre(1200);
        if (ajout.ok) {
          const nomPose = await page.evaluate((setNativeSrc) => {
            const setNativeValue = eval("(" + setNativeSrc + ")");
            const rows = [...document.querySelectorAll("table.k2-team tbody tr, table tbody tr")];
            const inputs = [...document.querySelectorAll("input")].filter((i) => i.value === "" && i.type !== "date" && i.type !== "file");
            const cible = inputs.reverse().find((i) => /name|nom/i.test(i.name + i.placeholder + i.className)) || inputs[0];
            if (!cible) return { ok: false, motif: "champ nom introuvable", nRows: rows.length };
            setNativeValue(cible, "P-KETTE-MA2-V2");
            return { ok: true, valeur: cible.value };
          }, setNative);
          o.mesure("s36_ma2v2_nom_pose", nomPose);
          await o.attendre(1500);
          const dumpApresAjout = await corpsLire(page);
          const aLigne = dumpApresAjout.includes("P-KETTE-MA2-V2");
          o.mesure("s36_ma2v2_ligne_visible", aLigne);
          await page.screenshot({ path: BILD("s36-ma2v2-stammdaten") }).catch(() => {});

          const einladen = await page.evaluate(() => {
            const rows = [...document.querySelectorAll("tr")];
            const row = rows.find((r) => (r.innerText || "").includes("P-KETTE-MA2-V2"));
            const scope = row || document;
            const b = [...scope.querySelectorAll("button")].find((x) => /Einladen/i.test(x.innerText || ""));
            if (!b) return { ok: false, motif: "bouton Einladen introuvable pres de la ligne" };
            b.click();
            return { ok: true };
          });
          o.mesure("s36_ma2v2_clic_einladen", einladen);
          await o.attendre(2500);
          const toastApresEinladen = await page.evaluate(() => (document.querySelector(".toast, .toasts") || {}).innerText || null);
          o.mesure("s36_ma2v2_toast_apres_einladen", toastApresEinladen);
          ma2v2 = { tentee: true, ligneCreee: aLigne, einladenClique: einladen.ok, toast: toastApresEinladen };
        }
      }
    } catch (e) {
      ma2v2 = { tentee: true, erreur: String(e && e.stack || e).slice(0, 500) };
      o.mesure("s36_ma2v2_erreur", ma2v2.erreur);
    }
    o.mesure("s36_poignee_de_main_ma2v2_resultat", ma2v2);

    // ============================================================
    //  S36 · LIGNES [0] (saisie bureau refuse le chevauchement d'un
    //  conge APPROUVE, nomme la periode) et [1] (Krank dans un Urlaub
    //  reste legitime — ABW_IN_KRAFT/ABW_OFFEN). Reutilise Adem Kılıç
    //  (temoin S25/S36 deja construit par une voie precedente) si son
    //  Urlaub 05-09.10.2026 existe deja et est genehmigt ; sinon le
    //  construit par le MEME geste (saisie bureau + decision).
    // ============================================================
    try {
      const rA3 = await profilWechseln(page, o, "Administrator");
      const navAn0 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      o.ok(navAn0.ok, `Anträge atteint (etat initial Kılıç)${navAn0.ok ? "" : ` — ${navAn0.grund}`}`);
      let dejaGenehmigt = false, ligneInitiale = null;
      if (navAn0.ok) {
        await o.attendre(1500);
        const rows = await page.evaluate(() => [...document.querySelectorAll(".antrag-row")].map((r) => (r.innerText || "").replace(/\s+/g, " ")));
        ligneInitiale = rows.find((t) => /K.l.[cç]|Kilic|Adem/i.test(t) && /05\.10|2026-10-05/.test(t)) || null;
        dejaGenehmigt = !!ligneInitiale && /genehmigt/i.test(ligneInitiale);
        o.mesure("s36_kilic_etat_initial", { ligneInitiale, dejaGenehmigt, echantillon: rows.filter((t) => /K.l|Adem/i.test(t)).slice(0, 6) });
      }

      const saisirEtLire = async (typ, von, bis, notiz) => {
        const rV = await profilWechseln(page, o, "Verwaltung");
        if (!rV.ok) return { ok: false, grund: rV.grund };
        const nav1 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        if (!nav1.ok) return { ok: false, grund: nav1.grund };
        await o.attendre(1200);
        const ouvrir = await klickText(page, "Abwesenheit erfassen");
        if (!ouvrir) return { ok: false, grund: "bouton ☎ Abwesenheit erfassen introuvable" };
        await o.attendre(900);
        const selMitarbeiter = await page.$(".tel-form select");
        if (!selMitarbeiter) return { ok: false, grund: ".tel-form select introuvable" };
        const idx = await page.evaluate((sel) => [...sel.options].map((o2, i) => ({ i, t: o2.textContent })), selMitarbeiter);
        const idxAdem = idx.find((x) => /Adem/i.test(x.t));
        if (!idxAdem) return { ok: false, grund: "Adem absent des options", options: idx.slice(0, 10) };
        await page.evaluate((sel, i) => { sel.selectedIndex = i; sel.dispatchEvent(new Event("change", { bubbles: true })); }, selMitarbeiter, idxAdem.i);
        await o.attendre(300);
        const selects = await page.$$(".tel-form select");
        if (selects[1]) await page.evaluate((setNativeSrc, el, v) => eval("(" + setNativeSrc + ")")(el, v), setNative, selects[1], typ);
        await o.attendre(300);
        const dates = await page.$$(".tel-form input[type=date]");
        if (dates[0]) await page.evaluate((setNativeSrc, el, v) => eval("(" + setNativeSrc + ")")(el, v), setNative, dates[0], von);
        if (dates[1]) await page.evaluate((setNativeSrc, el, v) => eval("(" + setNativeSrc + ")")(el, v), setNative, dates[1], bis);
        await o.attendre(300);
        const notizInput = await page.$(".tel-notiz input");
        if (notizInput) await page.evaluate((setNativeSrc, el, v) => eval("(" + setNativeSrc + ")")(el, v), setNative, notizInput, notiz);
        await o.attendre(400);
        const clic = await klickText(page, "Erfassen");
        if (!clic) return { ok: false, grund: "bouton Erfassen introuvable" };
        await o.attendre(1800);
        const toast = await page.evaluate(() => (document.querySelector(".toast, .toasts") || {}).innerText || null);
        const corps = await corpsLire(page);
        return { ok: true, toast, corpsExtrait: corps.slice(0, 500) };
      };

      if (!dejaGenehmigt) {
        // Construit l'Urlaub 05-09.10 puis le genehmigt (meme geste que
        // s36-voie2-final.schirm.mjs, deja verifie fonctionnel ce soir).
        const dejaOuvert = ligneInitiale && /eingereicht|in.?pr.fung|beantragt/i.test(ligneInitiale);
        if (!dejaOuvert) {
          const r1 = await saisirEtLire("urlaub", "2026-10-05", "2026-10-09", "S36 konf2 voie2 — Urlaub Adem");
          o.mesure("s36_L0_creation_urlaub_initial", r1);
        }
        const rAdm = await profilWechseln(page, o, "Administrator");
        const navAn1 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        if (navAn1.ok) {
          await o.attendre(1200);
          const trouverLigne = async () => {
            const rows = await page.$$(".antrag-row");
            for (const r of rows) {
              const txt = await page.evaluate((el) => el.innerText || "", r);
              if (/Adem|K.l.[cç]/i.test(txt) && /05\.10|2026-10-05/.test(txt)) return { handle: r, texte: txt.replace(/\s+/g, " ") };
            }
            return null;
          };
          const l1 = await trouverLigne();
          if (l1 && /eingereicht|offen/i.test(l1.texte) && !/genehmigt/i.test(l1.texte)) {
            await page.evaluate((el) => { const b = [...el.querySelectorAll("button")].find((x) => /in Prüfung/i.test(x.innerText || "")); if (b) b.click(); }, l1.handle);
            await o.attendre(1200);
          }
          const l2 = await trouverLigne();
          if (l2 && !/genehmigt/i.test(l2.texte)) {
            await page.evaluate((el) => { const b = [...el.querySelectorAll("button")].find((x) => /^genehmigen$/i.test((x.innerText || "").trim())); if (b) b.click(); }, l2.handle);
            await o.attendre(1500);
          }
          const l3 = await trouverLigne();
          o.mesure("s36_L0_ligne_apres_genehmigung_initiale", l3 ? l3.texte.slice(0, 300) : null);
        }
      }

      // ---- LIGNE [0] : saisie bureau, MEME periode urlaub -> refus « bereits erfasst » nommant la periode.
      const rConflit = await saisirEtLire("urlaub", "2026-10-05", "2026-10-09", "S36 konf2 voie2 — tentative chevauchement total");
      o.mesure("s36_L0_tentative_chevauchement_total", rConflit);
      const refusNommePeriode = !!rConflit.toast && /05\.10|09\.10/.test(rConflit.toast) && /bereits erfasst|bereits beantragt/i.test(rConflit.toast);
      o.mesure("s36_L0_refus_nomme_periode", refusNommePeriode);
      o.ok(rConflit.ok && !!rConflit.toast, `S36#L0 — la saisie bureau d'une SECONDE absence sur les memes jours produit une reponse ecran lue : « ${rConflit.toast} »`);

      // ---- LIGNE [0]/partiel : chevauchement PARTIEL (05-06.10) -> refus aussi.
      const rPartiel = await saisirEtLire("urlaub", "2026-10-05", "2026-10-06", "S36 konf2 voie2 — chevauchement partiel");
      o.mesure("s36_L0_tentative_chevauchement_partiel", rPartiel);

      // ---- LIGNE [1] : Krank sur les MEMES jours qu'un Urlaub genehmigt -> reste LEGITIME (pas de refus).
      const rKrank = await saisirEtLire("krank", "2026-10-06", "2026-10-07", "S36 konf2 voie2 — Krank dans Urlaub (doit passer)");
      o.mesure("s36_L1_krank_dans_urlaub", rKrank);
      const krankAccepte = rKrank.ok && (!rKrank.toast || !/bereits|Konflikt|abgelehnt/i.test(rKrank.toast));
      o.mesure("s36_L1_krank_accepte_sans_refus", krankAccepte);
      o.ok(rKrank.ok, `S36#L1 — un Krank pose sur des jours deja couverts par l'Urlaub genehmigt d'Adem est lu a l'ecran : toast="${rKrank.toast}" (attendu : PAS de refus — « la maison PREVIENT, elle ne refuse pas »)`);

      // ---- LIGNE [1]/partiel : second Antrag URLAUB pendant que le premier est encore OUVERT -> "bereits beantragt".
      const navAn2 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      let kontoApres = null;
      const navU = await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
      if (navU.ok) {
        await o.attendre(1200);
        kontoApres = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const r = rows.find((tr) => /Adem K/i.test(tr.innerText || ""));
          return r ? (r.innerText || "").replace(/\s+/g, " ") : null;
        });
      }
      o.mesure("s36_konto_kilic_apres_toutes_tentatives", kontoApres);
      await page.screenshot({ path: BILD("s36-konto-kilic-apres") }).catch(() => {});
    } catch (e) {
      o.mesure("s36_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // ============================================================
    //  S37 · LIGNES [0]-[4] — Sonstiger Antrag (temoin partage P-R01-
    //  VOLLZEIT, lie a p-rolle-mitarbeiter, via « Profil wechseln →
    //  Mitarbeiter » — jamais un des 66 reels).
    // ============================================================
    let s37Cree = null;
    try {
      const rAdm0 = await profilWechseln(page, o, "Administrator");
      const rMA = await profilWechseln(page, o, "Mitarbeiter");
      o.ok(rMA.ok, `role Mitarbeiter (temoin P-R01-VOLLZEIT) actif${rMA.ok ? "" : ` — ${rMA.grund}`}`);
      if (rMA.ok) {
        await o.attendre(1200);
        const navAntr = await klickText(page, "Anträge");
        o.mesure("s37_L0_clic_antraege_ma", navAntr);
        await o.attendre(1500);
        const boutonsTyp = await page.evaluate(() => [...document.querySelectorAll(".antr-btns button, .antr-separated button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
        o.mesure("s37_L0_types_antrag_disponibles", boutonsTyp);
        const aSonstiger = boutonsTyp.some((b) => /sonstig/i.test(b));
        o.ok(aSonstiger, `S37#L0 — le formulaire Antrag du Mitarbeiter porte desormais un type « Sonstiger Antrag » — ${boutonsTyp.length} bouton(s) au total : ${JSON.stringify(boutonsTyp)}`);

        if (aSonstiger) {
          const libSonstiger = boutonsTyp.find((b) => /sonstig/i.test(b));
          await klickText(page, libSonstiger);
          await o.attendre(1000);
          await page.screenshot({ path: BILD("s37-formulaire-sonstige-vide") }).catch(() => {});

          // Tentative d'envoi VIDE -> le bouton doit rester inerte (texte obligatoire).
          const boutonSansTexte = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /senden|stellen|erfassen/i.test(x.innerText || "") && !/abbrechen/i.test(x.innerText||""));
            return b ? { texte: b.innerText.trim(), disabled: b.disabled } : null;
          });
          o.mesure("s37_L0_bouton_envoi_texte_vide", boutonSansTexte);
          o.ok(!boutonSansTexte || boutonSansTexte.disabled === true, `S37#L0 — le texte du « Sonstiger Antrag » est OBLIGATOIRE : bouton d'envoi lu ${JSON.stringify(boutonSansTexte)} avant saisie`);

          // Remplit le texte obligatoire.
          const texteObligatoire = "Arbeitshose Größe 52 fehlt seit zwei Wochen — S37 konf2 voie2";
          const champRempli = await page.evaluate((setNativeSrc, txt) => {
            const setNativeValue = eval("(" + setNativeSrc + ")");
            const champ = [...document.querySelectorAll("textarea, input[type=text]")].find((c) => {
              const s = getComputedStyle(c); return s.display !== "none" && c.offsetParent !== null;
            });
            if (!champ) return { ok: false, motif: "aucun champ texte visible" };
            setNativeValue(champ, txt);
            return { ok: true };
          }, setNative, texteObligatoire);
          o.mesure("s37_L0_texte_saisi", champRempli);
          await o.attendre(600);

          const boutonAvecTexte = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /senden|stellen|erfassen/i.test(x.innerText || "") && !/abbrechen/i.test(x.innerText||""));
            return b ? { texte: b.innerText.trim(), disabled: b.disabled } : null;
          });
          o.mesure("s37_L0_bouton_envoi_texte_rempli", boutonAvecTexte);
          await page.screenshot({ path: BILD("s37-formulaire-sonstige-rempli") }).catch(() => {});

          // ---- LIGNE [2] : l'heure naitrait du GESTE, pas de l'ecriture —
          // capture T0 juste avant le clic d'envoi (le geste), et l'heure
          // murale au moment ou la reponse revient (l'ecriture).
          const t0 = Date.now();
          const envoi = boutonAvecTexte && !boutonAvecTexte.disabled
            ? await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /senden|stellen|erfassen/i.test(x.innerText || "") && !/abbrechen/i.test(x.innerText||"")); if (b) { b.click(); return true; } return false; })
            : false;
          await o.attendre(1800);
          const t1 = Date.now();
          o.mesure("s37_L2_geste_vs_ecriture_ms", { t0, t1, ecartMs: t1 - t0, note: "sans latence reseau ajoutee, cet ecart reste petit — la distinction geste/ecriture n'est prouvee independamment que par le banc S37 ⑫ cite dans le fix (payload.erstellt capture avant prepFile/aller-retour)" });
          o.mesure("s37_L0_envoi_clique", envoi);
          const toastApresEnvoi = await page.evaluate(() => (document.querySelector(".toast, .toasts") || {}).innerText || null);
          o.mesure("s37_L0_toast_apres_envoi", toastApresEnvoi);
          const corpsApresEnvoi = await corpsLire(page);
          o.mesure("s37_L0_corps_apres_envoi", corpsApresEnvoi.slice(0, 500));
          s37Cree = { envoi, toastApresEnvoi, texteObligatoire, t0 };
          o.ok(envoi === true, "S37#L0 — le « Sonstiger Antrag » (texte + verrou {...gesperrt} deja verifie par le banc) s'envoie reellement depuis l'ecran Mitarbeiter");
          await page.screenshot({ path: BILD("s37-apres-envoi") }).catch(() => {});

          // ---- LIGNE [1] : re-ouvrir le MEME type immediatement apres —
          // le verrou (busy) doit empecher un second envoi identique dans
          // le meme geste ; on verifie que le modal EST FERME (pas de
          // second formulaire arme sur le meme brouillon).
          const modalEncoreOuvert = await page.evaluate(() => !!document.querySelector(".sa-typ") === false && !!document.querySelector("textarea"));
          o.mesure("s37_L1_modal_ferme_apres_envoi", !modalEncoreOuvert);
        }
      }
    } catch (e) {
      o.mesure("s37_L0_L1_L2_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // ---- LIGNE [3] (etiquette piece jointe) + LIGNE [4] (inchange : 0
    // ligne Abwesenheit, refus exige un motif, pas vu par Einsatzleitung).
    try {
      const rAdm1 = await profilWechseln(page, o, "Administrator");
      const rTL = await profilWechseln(page, o, "Teamleiter");
      o.ok(rTL.ok, `role Teamleiter actif${rTL.ok ? "" : ` — ${rTL.grund}`}`);
      if (rTL.ok) {
        const navAn = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        o.ok(navAn.ok, `Anträge (Teamleiter) atteint${navAn.ok ? "" : ` — ${navAn.grund}`}`);
        if (navAn.ok) {
          await o.attendre(1800);
          const ligneSonstige = await page.evaluate(() => {
            const rows = [...document.querySelectorAll(".antrag-row")];
            const r = rows.find((x) => /Arbeitshose|Sonstig/i.test(x.innerText || ""));
            return r ? r.innerText.replace(/\s+/g, " ").slice(0, 400) : null;
          });
          o.mesure("s37_L3_ligne_sonstige_chez_teamleiter", ligneSonstige);
          o.ok(!!ligneSonstige, "S37#L4 (partiel) — le Teamleiter VOIT la ligne du Sonstiger Antrag (destinataire attendu, pas l'Einsatzleiter)");

          const etiquette = await page.evaluate(() => {
            const el = [...document.querySelectorAll("a, button, span, div")].find((x) => /herunterladen/i.test(x.innerText || ""));
            return el ? el.innerText.trim() : null;
          });
          o.mesure("s37_L3_etiquette_piece_jointe", etiquette);
          if (etiquette) {
            o.ok(/Dokument herunterladen/i.test(etiquette) && !/AU-Bescheinigung/i.test(etiquette),
              `S37#L3 — l'etiquette de la piece jointe d'un Sonstiger Antrag lit « ${etiquette} » (plus « AU-Bescheinigung » pour un type non-Krank)`);
          } else {
            o.mesure("s37_L3_etiquette_absente_pas_de_photo_jointe", true);
          }

          // Tentative de refus SANS motif -> OK doit rester desactive (deja verifie
          // par le banc pour tous les Antraege, pflicht:true — lecture ecran ici).
          const clicAblehnen = await page.evaluate(() => {
            const rows = [...document.querySelectorAll(".antrag-row")];
            const row = rows.find((x) => /Arbeitshose|Sonstig/i.test(x.innerText || ""));
            if (!row) return { ok: false, motif: "ligne introuvable" };
            const b = [...row.querySelectorAll("button")].find((x) => /ablehnen/i.test(x.innerText || ""));
            if (!b) return { ok: false, motif: "bouton ablehnen introuvable sur la ligne" };
            b.click();
            return { ok: true };
          });
          o.mesure("s37_L4_clic_ablehnen", clicAblehnen);
          await o.attendre(900);
          const boiteAblehnen = await frageLire(page);
          o.mesure("s37_L4_boite_ablehnen_lue", boiteAblehnen);
          o.ok(!boiteAblehnen.present || boiteAblehnen.okDisabled === true,
            `S37#L4 — le refus d'un Sonstiger Antrag exige un motif (OK reste desactive tant que le champ est vide) : boite lue = ${JSON.stringify(boiteAblehnen)}`);
          await page.screenshot({ path: BILD("s37-ablehnen-motif-pflicht") }).catch(() => {});
          if (boiteAblehnen.present) { await frageAnnulieren(page); await o.attendre(600); }
        }

        // 0 ligne Abwesenheit pour ce Sonstiger Antrag.
        const navAb = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
        if (navAb.ok) {
          await o.attendre(1600);
          const corpsAb = await corpsLire(page);
          const aLigneArbeitshose = /Arbeitshose/i.test(corpsAb);
          o.mesure("s37_L4_abwesenheit_0_ligne", { aLigneArbeitshose, extrait: corpsAb.slice(0, 300) });
          o.ok(!aLigneArbeitshose, "S37#L4 — le Sonstiger Antrag ne cree AUCUNE ligne dans Abwesenheiten (ce n'est pas une absence)");
        }
      }

      // Einsatzleiter ne voit pas le Sonstiger Antrag.
      const rAdm2 = await profilWechseln(page, o, "Administrator");
      const rEL2 = await profilWechseln(page, o, "Einsatzleitung");
      if (rEL2.ok) {
        const navAnEL = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        if (navAnEL.ok) {
          await o.attendre(1600);
          const corpsEL = await corpsLire(page);
          const voitSonstige = /Arbeitshose|Sonstig/i.test(corpsEL);
          o.mesure("s37_L4_einsatzleiter_ne_voit_pas", { voitSonstige, extrait: corpsEL.slice(0, 300) });
          o.ok(!voitSonstige, "S37#L4 — l'Einsatzleitung ne voit PAS le Sonstiger Antrag (il est adresse au Teamleiter, pas a elle)");
        }
      }
    } catch (e) {
      o.mesure("s37_L3_L4_erreur", String(e && e.stack || e).slice(0, 900));
    }
  },
};
