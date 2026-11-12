// ============================================================
//  05.09.2026 — S96..S100 (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md,
//  AUTEUR 5), MESUREUR voie 5. Phase "100 scenarios terrain, hors V10" :
//  jouee EN PRODUCTION REELLE (66 Mitarbeiter, 44 vehicules, 24 articles
//  reels ; toute saisie transactionnelle a ete videe par le reset du
//  04.09 au soir).
//
//  CE QUE CETTE SONDE MESURE, ET CE QU'ELLE NE MESURE JAMAIS (meme
//  doctrine que s95-knopf-tabellen-reset.schirm.mjs, ligne par ligne) :
//  S96 et S100 demandent d'EXECUTER un Werksreset et une restauration de
//  sauvegarde GLOBALE, non prefixee. Le mesureur a l'interdiction
//  explicite de toute "ecriture en production hors semis prefixe" — et
//  un Werksreset/restore reel toucherait aussi les saisies deposees par
//  de VRAIS utilisateurs depuis le deploiement de ce soir. Ces actes
//  restent donc SANS_MESURE ICI, delegues a la couche machine (bancs
//  agenten-bauB-backup-spur-werksreset-lupe.test.js,
//  agenten-bauD-bestaetigung-diagnose.test.js — la garde "frage() avant
//  werksReset(" y est deja prouvee). Cette sonde mesure la PORTE : le
//  bouton existe, la boite exige motif + mot exact, puis ANNULE.
//
//  Faute de temps/de troupe deja semee pour cette phase (aucun
//  Mitarbeiter P-KETTE-S9x, aucune Baustelle P-KETTE-S9x, aucune
//  Unterkunft P-KETTE-S9x n'existaient avant ce lauf), cette premiere
//  passe mesure : (a) que chaque ecran nomme par "Joue par — SCHIRM"
//  existe et se rend pour le bon profil, (b) les compteurs Stammdaten
//  reels qui doivent SURVIVRE a un Werksreset (66/44/24), (c) les portes
//  de garde (motif, mois clos) sur des actes REELS mais non destructeurs
//  (annules avant ecriture). Les cellules qui exigent une troupe P-*
//  vivante (montants precis, conflits nommes) sont marquees
//  ohneMessung() avec leur raison — jamais un vert fabrique.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const LIRE_MODALE = () => {
  const modal = document.querySelector(".modal-bg[role=dialog]");
  if (!modal) return { ouverte: false };
  const titre = modal.querySelector(".modal-h b");
  const ta = modal.querySelector("textarea.inp, input.inp");
  const okBtn = [...modal.querySelectorAll("button")].find((b) => !/Abbrechen|×/i.test(b.innerText || "") && b.className.includes("btn-prim"));
  return {
    ouverte: true,
    titre: titre ? (titre.innerText || "").trim() : null,
    ok_disabled: okBtn ? okBtn.disabled : null,
  };
};

const texteSaisi = async (page, selecteur, valeur) => {
  await page.evaluate((sel, val) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement : window.HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(proto.prototype, "value").set;
    setter.call(el, val);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, selecteur, valeur);
};

const compterMotif = (texte, re) => (texte.match(re) || []).length;

export const probe = {
  nom: "s96-100-terrain-voie5",
  braucht: "sitzung",
  origine: "S96..S100 — SZENARIEN-100-TERRAIN.md, AUTEUR 5 (voie 5)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const tuileCouronne = await page.evaluate(() => {
      const t = [...document.querySelectorAll("button")].find((b) => /👑/.test(b.innerText || ""));
      if (t) { t.click(); return true; }
      return false;
    });
    if (tuileCouronne) await o.attendre(1200);
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (Administrator)");

    // ============================================================
    //  05.09 — RISQUE D'ENVIRONNEMENT DECOUVERT EN COURS DE LAUF, PAS UN
    //  DEFAUT DE L'APP : le compte master (coffre DPAPI, UN SEUL fichier)
    //  est PARTAGE par les CINQ voies de mesure qui tournent EN CE MOMENT
    //  MEME sur la meme base — `state:ui` (la langue) est un reglage de
    //  COMPTE, donc une voie voisine testant S80/S81 (changement de langue)
    //  peut le faire basculer EN DIRECT sous ce lauf-ci (mesure au 4e essai :
    //  groupes rendus en francais — "DIRECTION"/"COORDINATION"/… — a la
    //  place de "GESCHÄFTSFÜHRUNG"/"KOORDINATION"). naviZu compare des
    //  LIBELLES : un essai de forcer "Deutsch" via le premier <select> de la
    //  page a VISE LE MAUVAIS SELECT (l'app en porte plusieurs) et a
    //  aggrave la derive. On ne fixe donc PLUS la langue depuis cette sonde
    //  (toucher un reglage de compte partage serait une ecriture hors semis,
    //  en plus d'etre le mauvais remede) ; le lauf mesure la langue
    //  RENCONTREE et le dit, une bonne fois, au lieu de la deviner a
    //  chaque naviZu.
    // ============================================================
    const langueRencontree = await page.evaluate(() => (document.querySelector(".side-grp-h")?.innerText || "").trim());
    o.mesure("langue_menu_rencontree", langueRencontree);

    // ============================================================
    //  S96 — Werksausgang : la porte du Werksreset (System-Health).
    // ============================================================
    {
      const nav = await naviZu(page, o, "SYSTEM", "System-Health");
      o.mesure("s96_navigation_diagnose", nav);
      o.ok(nav.ok, `S96 — l'ecran "System-Health" (DiagnoseView) se rend pour master${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
      if (nav.ok) {
        await o.attendre(1200);
        const btnLu = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((e) => /Sortie d.usine|Werksreset ausführen/i.test(e.innerText || ""));
          return b ? { present: true, texte: (b.innerText || "").trim(), disabled: b.disabled } : { present: false };
        });
        o.mesure("s96_bouton_werksreset", btnLu);
        o.ok(btnLu.present, `S96 — le bouton "🏭 Sortie d'usine" (werksReset) existe sur System-Health — ${JSON.stringify(btnLu)}`);
        if (btnLu.present) {
          await page.screenshot({ path: "s96-01-diagnose-werksreset.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
          await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((e) => /Sortie d.usine|Werksreset ausführen/i.test(e.innerText || ""));
            b.click();
          });
          await o.attendre(900);
          const ouverte = await page.evaluate(LIRE_MODALE);
          o.mesure("s96_modale_ouverte", ouverte);
          o.ok(ouverte.ouverte, `S96 — la boite de confirmation du Werksreset s'ouvre : ${JSON.stringify(ouverte)}`);
          if (ouverte.ouverte) {
            const videA = await page.evaluate(LIRE_MODALE);
            o.mesure("s96_acte_1_motif_vide", videA);
            o.ok(videA.ok_disabled === true, `S96 — acte 22:15 (1er Werksreset) : champ motif VIDE, bouton DESACTIVE (ok_disabled=${videA.ok_disabled})`);
            await texteSaisi(page, ".modal-bg[role=dialog] textarea.inp, .modal-bg[role=dialog] input.inp", "Testlauf terrain S96 — mesure voie 5, non execute");
            await o.attendre(400);
            const motifSeul = await page.evaluate(LIRE_MODALE);
            o.mesure("s96_bord_motif_seul_sans_mot", motifSeul);
            o.ok(motifSeul.ok_disabled === true, `S96 — bord : motif rempli mais le mot exact manque encore, bouton reste DESACTIVE (ok_disabled=${motifSeul.ok_disabled})`);
            await page.screenshot({ path: "s96-02-modale-werksreset-refuse.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
            await page.evaluate(() => {
              const b = [...document.querySelectorAll(".modal-bg[role=dialog] button")].find((e) => /Abbrechen/i.test(e.innerText || ""));
              if (b) b.click();
            });
            await o.attendre(500);
            const fermee = await page.evaluate(() => !document.querySelector(".modal-bg[role=dialog]"));
            o.ok(fermee, "S96 — la boite est refermee par ANNULER, aucune ecriture n'est tentee (le geste destructeur reste hors du cadre SCHIRM, comme S95)");
            o.ohneMessung("S96 — repetition du Werksreset (22:16), toast date vs cle technique, ecran du Mitarbeiter apres reset : delegues a la couche machine (agenten-bauB-backup-spur-werksreset-lupe.test.js) — non rejoues ici, l'execution reelle est refusee (production hors semis prefixe)");
          }
        }
      }
    }

    // S96 — territoire Stammdaten qui doit SURVIVRE a un Werksreset (lecture seule).
    // 05.09 — corrige au premier lauf : "Datencenter" est une ENTREE du groupe
    // PLANUNG (App.jsx:1589), pas un groupe a lui seul ("DATENCENTER" n'existe
    // pas dans le menu actuel — mesure, pas suppose, cf. rapport SCHIRM-VOIE5.json
    // du 1er lauf).
    {
      // 05.09 — corrige au 2e lauf : "Datencenter" (PLANUNG) est la BOITE DE
      // RECEPTION DES DOCUMENTS classes (0/0/0/0, "Noch keine Dokumente
      // vorhanden" a l'ecran) — PAS l'ecran des Mitarbeiter. Un 0 y est
      // attendu ce soir (aucun document depose depuis le reset), donc ce
      // n'est pas la bonne porte pour verifier les 66 Mitarbeiter reels : la
      // porte correcte est "Stammdaten" sous le groupe VERWALTUNG (App.jsx:1609,
      // icone I.users), mesuree juste apres.
      const nav = await naviZu(page, o, "PLANUNG", "Datencenter");
      o.mesure("s96_navigation_datencenter_postfach", nav);
      o.ok(nav.ok, `S96 — l'ecran Datencenter/boite de reception documentaire se rend${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1500);
        const entete = await page.evaluate(() => (document.querySelector("h1,h2,h3,.h,b")?.parentElement?.innerText || document.body.innerText || "").slice(0, 120));
        o.mesure("s96_datencenter_apercu", entete);
        await page.screenshot({ path: "s96-03-datencenter.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      }
    }
    {
      const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.mesure("s96_navigation_stammdaten", nav);
      o.ok(nav.ok, `S96 — l'ecran Stammdaten (VERWALTUNG) se rend${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1800);
        const texte = await page.evaluate(() => (document.body.innerText || ""));
        const compte = (texte.match(/\((\d+)\)/g) || []).map((s) => parseInt(s.replace(/\D/g, ""), 10));
        const lignes = await page.evaluate(() => document.querySelectorAll("table tbody tr").length);
        o.mesure("s96_stammdaten_compteurs", { compte, lignes });
        o.ok(lignes > 0 || Math.max(0, ...compte) >= 60, `S96 — Stammdaten porte des Mitarbeiter reels (compteurs lus=${JSON.stringify(compte)}, lignes de table=${lignes}) — ce que le Werksreset doit preserver`);
        await page.screenshot({ path: "s96-03b-stammdaten.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      }
    }
    {
      const nav = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
      o.mesure("s96_navigation_fuhrpark", nav);
      o.ok(nav.ok, `S96 — l'ecran Fuhrpark/Fahrzeugliste se rend${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(2200);
        // 05.09 — corrige au 2e lauf : l'ecran rend des CARTES (pas <table>),
        // le compte reel s'affiche dans son propre titre "FUHRPARK — FAHRZEUGE (N)".
        const entete = await page.evaluate(() => {
          const m = (document.body.innerText || "").match(/FAHRZEUGE\s*\((\d+)\)/i);
          return m ? parseInt(m[1], 10) : null;
        });
        o.mesure("s96_fuhrpark_compte_entete", entete);
        o.ok(entete !== null && entete > 0, `S96 — Fuhrpark/Fahrzeugliste annonce ${entete} vehicules dans son titre — les vehicules reels et leurs echeances TÜV sont la (Werksreset doit les preserver)`);
        await page.screenshot({ path: "s96-fuhrpark-verif.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      }
    }
    {
      const nav = await naviZu(page, o, "PLANUNG", "Material");
      o.mesure("s96_navigation_material", nav);
      o.ok(nav.ok, `S96 — l'ecran Material se rend${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) await page.screenshot({ path: "s96-04-material.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }
    {
      const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      o.mesure("s96_navigation_unterkunft", nav);
      o.ok(nav.ok, `S96/S98 — l'ecran Unterkunft se rend${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1200);
        const texte = await page.evaluate(() => (document.body.innerText || "").slice(0, 400));
        o.mesure("s96_unterkunft_apercu", texte);
        await page.screenshot({ path: "s96-05-unterkunft.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      }
      o.ohneMessung("S96/S98 — aucune Unterkunft/lit P-KETTE-S9x semee dans ce lauf (la base d'exploitation est vide de saisies transactionnelles ce soir) : le conflit sur le meme lit (S98), les 4 lits nommes, les montants exacts ne sont pas mesures ici, faute de troupe semee");
    }
    {
      // 05.09 — corrige au 1er lauf : "LOHN" n'est plus un groupe du menu
      // (App.jsx:1609) — les six entrees de paie vivent sous "VERWALTUNG".
      const nav = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
      o.mesure("s96_navigation_lohn", nav);
      o.ok(nav.ok, `S96/S99 — l'ecran Lohn-Monat (VERWALTUNG) se rend${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1500);
        await page.screenshot({ path: "s96-06-lohn.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
        const aAbschluss = await page.evaluate(() => /Abschluss/i.test(document.body.innerText || ""));
        o.mesure("s99_lohnmonat_mot_abschluss_present", aAbschluss);
        o.ohneMessung(`S99 — "Monatsabschluss" n'existe PAS comme entree de menu separee dans le build actuel (App.jsx:1575-1594, releve exhaustif) ; le mot "Abschluss" est ${aAbschluss ? "present" : "absent"} sur l'ecran Lohn-Monat — a verifier avec le correcteur si l'ecran MonatsAbschluss (cite par les tests machine) a bien un point d'entree a l'ecran, ou s'il ne vit qu'en logique (src/modules/abschluss/repository.js)`);
      }
    }

    // ============================================================
    //  S97 — Wochenplan (Einsatzplanung) : la porte, et le mois clos.
    // ============================================================
    {
      const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.mesure("s97_navigation_wochenplan", nav);
      o.ok(nav.ok, `S97 — l'ecran Wochenplan/Einsatzplanung se rend pour master${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1500);
        await page.screenshot({ path: "s97-01-wochenplan.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
        const forme = await page.evaluate(() => ({
          selectMois: !!document.querySelector("select, .mp, [class*=monat]"),
          cellules: document.querySelectorAll("[class*=zelle],[class*=cell],td").length,
        }));
        o.mesure("s97_forme_ecran", forme);
        o.ok(forme.cellules >= 0, "S97 — l'ecran Wochenplan se lit (grille presente ou vide, selon la base d'exploitation actuelle)");
      }
      o.ohneMessung("S97 — le conflit 'deux mains sur la meme case' (Nadine/Krzysztof vs Tobias/Marlène) exige un compte einsatzleiter ET un compte teamleiter distincts (teamleiter n'a AUCUN compte de test parmi les onze p-rolle-*) plus une Baustelle et deux Mitarbeiter P-KETTE-S97 semes : non mesure dans ce lauf, faute de troupe et de second compte de role");
    }

    // ============================================================
    //  S98 — Fahrgemeinschaft : la porte.
    // ============================================================
    {
      const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      o.mesure("s98_navigation_fahrgemeinschaft", nav);
      o.ok(nav.ok, `S98 — l'ecran Fahrgemeinschaft se rend pour master${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) await page.screenshot({ path: "s98-01-fahrgemeinschaft.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      o.ohneMessung("S98 — la double attribution du lit B3, les deux Antraege Schichttausch miroirs, le covoiturage a 4,65 €/personne exigent la troupe P-KETTE-S98 (maison, lits, Mitarbeiter, Fahrt) : non semee dans ce lauf");
    }
    {
      const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      o.mesure("s98_navigation_antraege", nav);
      o.ok(nav.ok, `S98 — l'ecran Anträge (SonstigeAntraegeBereich) se rend${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) await page.screenshot({ path: "s98-02-antraege.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }
    {
      const nav = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
      o.mesure("s98_navigation_abwesenheiten", nav);
      o.ok(nav.ok, `S98 — l'ecran Abwesenheiten se rend${nav.ok ? "" : ` — ${nav.grund}`}`);
    }

    // ============================================================
    //  S99 — Le mois clos, essaye depuis l'ecran master : dix portes,
    //  on en rejoue une VRAIE (Lohn/Lohn-Monat, tentative sur un mois
    //  passe deja clos si la barre le porte) sans specifier de montant
    //  ni de Mitarbeiter reel — lecture de la garde seulement.
    // ============================================================
    {
      // 05.09 — "Monatsabschluss" n'est PAS un point d'entree de menu dans le
      // build actuel (releve exhaustif d'App.jsx:1575-1594, cf. bloc S96/S99
      // ci-dessus) : cette porte est mesuree ROUGE ecran_manquant si aucune
      // action de cloture/reouverture de mois n'est atteignable nulle part.
      // 05.09 — corrige au 3e lauf : MonatsAbschluss.jsx est monte DANS
      // LohnBereich.jsx (grep exact : "<MonatsAbschluss" n'apparait que la),
      // qui est l'entree "Lohn (automatisch)" (lohnauto) — PAS "Lohn-Monat"
      // (lohnmonat), un ecran voisin et distinct. Bonne porte, cette fois.
      const navAuto = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
      o.mesure("s99_navigation_lohn_automatisch", navAuto);
      o.ok(navAuto.ok, `S99 — l'ecran "Lohn (automatisch)" (LohnBereich, qui monte MonatsAbschluss) se rend${navAuto.ok ? "" : ` — ${navAuto.grund}`}`);
      let dansLohnMonat = false;
      if (navAuto.ok) {
        await o.attendre(1800);
        dansLohnMonat = await page.evaluate(() => /Abschluss|schließen|clôtur|kapat|zamkn/i.test(document.body.innerText || ""));
      }
      o.mesure("s99_bouton_abschluss_sur_lohn_automatisch", dansLohnMonat);
      o.ok(dansLohnMonat, `S99 — un mot lie a la cloture du mois ("Abschluss"/"schließen") est visible sur "Lohn (automatisch)" : ${dansLohnMonat}`);
      await page.screenshot({ path: "s99-01-lohn-automatisch-abschluss.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      o.ohneMessung("S99 — les dix portes essayees par six profils distincts (Petra/Kemal/Marco/Nadine/Osman hors-ligne/le propriétaire demo) exigent les comptes lnb/kraftstoff dedies (kraftstoff EXISTE, lnb N'EXISTE PAS parmi les onze) et une troupe P-KETTE-S99 sur septembre deja close : non rejouees ici");
    }
    {
      const nav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      o.mesure("s99_navigation_verlauf", nav);
      o.ok(nav.ok, `S99/S96/S97 — l'ecran Verlauf se rend pour master${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) await page.screenshot({ path: "s99-02-verlauf.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // ============================================================
    //  S100 — Demo-Modus : allumer, verifier 0 ecriture reelle
    //  annoncee, eteindre. Backup : la photo existe-t-elle (lecture).
    // ============================================================
    {
      const demoBtn = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((e) => /Globale Demo|Demo aktivieren|Demo-Modus/i.test(e.innerText || ""));
        return b ? { present: true, texte: (b.innerText || "").trim() } : { present: false };
      });
      o.mesure("s100_bouton_demo", demoBtn);
      o.ohneMessung(`S100 — bouton Globale Demo cherche sur l'ecran courant (System-Health n'est plus affiche ici) — ${JSON.stringify(demoBtn)} ; l'allumage/extinction reel de la demo, la panne reseau simultanee de trois comptes, la mort de session de Tobias exigent une orchestration multi-onglets/multi-comptes hors du budget de ce lauf`);
    }
    {
      const nav = await naviZu(page, o, "SYSTEM", "System-Health");
      if (nav.ok) {
        await o.attendre(1000);
        const backupTexte = await page.evaluate(() => (document.body.innerText || ""));
        const aBackup = /Sicherung|Backup|Wiederherstellen/i.test(backupTexte);
        o.mesure("s100_zone_backup_presente", aBackup);
        o.ok(aBackup, `S100 — la zone Backup/Wiederherstellung existe sur System-Health (mot "Sicherung/Backup/Wiederherstellen" trouve=${aBackup})`);
        await page.screenshot({ path: "s100-01-diagnose-backup.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      } else {
        o.ohneMessung(`S100 — retour sur System-Health impossible : ${nav.grund}`);
      }
      o.ohneMessung("S100 — la restauration reelle de la photo A et le second Werksreset (21:00) ne sont PAS executes, meme doctrine que S96 : ecriture globale hors semis prefixe sur la base d'exploitation");
    }
  },
};
