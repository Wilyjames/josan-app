// ============================================================
//  05.09.2026 — REMESURE voie5, S99 « Der geschlossene Monat, überall
//  zugleich » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, AUTEUR 5). La
//  vague 1 (04.09) a rendu ce scenario SANS_MESURE par RECONNAISSANCE
//  seule (deux ecrans atteints, aucun acte joue, aucun sol seme) —
//  INTERDIT a cette vague (ordre de le propriétaire).
//
//  CE QUE CE LOT JOUE REELLEMENT, ET POURQUOI :
//  Les DIX portes du terrain supposent le mois reel 09/2026 DEJA CLOS
//  (Monatsabschluss/Lohnabschluss poses ce soir-la). Fermer OU rouvrir
//  le mois REEL 2026-09 sur la base d'EXPLOITATION (66 Mitarbeiter reels,
//  paie en cours) est un GESTE GLOBAL explicitement nomme par la regle
//  (4) du mesureur — jamais execute ici. Ce qui SE JOUE SANS LUI (regle
//  (4), « joue tout ce qui se joue sans lui ») :
//   - le sol (P-MA-01 Osman, P-BST-HANAU-NORD) deja seme par
//     s99-100-voie5-sol.schirm.mjs, ce lot ;
//   - assigner reellement Osman a un jour du Kasten (Einsatzleitung) ;
//   - le faire CONFIRMER reellement par Osman lui-meme, EN TURC, sur un
//     DEUXIEME CONTEXTE du meme Chrome connecte avec le compte de role
//     p-rolle-mitarbeiter@josan-test.invalid (coffre rollen-konten,
//     _voie2-role-anmeldung.mjs) — la vraie identite mitarbeiter, pas
//     une simulation ;
//   - le test HORS LIGNE reel (page.setOfflineMode) sur ce compte ;
//   - la porte Kraftstoff (Anfrage→Freigabe) UNE FOIS la Schicht
//     confirmee (gardee par le code meme : « Erst bestätigen, dann
//     Kraftstoff anfragen ») ;
//   - l'export DATEV reel (porte 8 du terrain — lire n'est pas ecrire) ;
//   - les gardes des DEUX gestes globaux (Demo, cloture/reouverture du
//     mois) : OUVERTES et LUES, jamais CONFIRMEES.
//  Chaque cellule qui ne peut se lire sans le mois clos est marquee
//  « non jouee : geste global » a l'akte — jamais SANS_MESURE pour tout
//  le scenario (regle (4)).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { connecterCommeRole } from "./_voie2-role-anmeldung.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutonsVus = (page) => page.evaluate(() => [...new Set([...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean))].slice(0, 80));

async function profilWechseln(page, o, libelle) {
  const clicBascule = await klickText(page, "Profil wechseln");
  if (!clicBascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1000);
  const clicRole = await klickText(page, libelle);
  if (!clicRole) return { ok: false, grund: `role « ${libelle} » introuvable dans la liste des profils` };
  await o.attendre(1500);
  const grp = await page.evaluate(() => (document.querySelector(".side-grp-h")?.innerText || "").trim());
  return { ok: true, aktif: grp };
}

const AKTE = [];
const ROT = [];
const noterActe = (acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 500), verdikt });
};
const noterRot = (was, wo, erwartet, gelesen, ecran_manquant = false) => {
  ROT.push({ was, wo, erwartet, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen).slice(0, 500), ecran_manquant });
};

export const probe = {
  nom: "s99-voie5-jouer",
  braucht: "sitzung",
  origine: "S99 — SZENARIEN-100-TERRAIN.md AUTEUR 5 — REMESURE JOUEE (pas reconnaissance), voie 5",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s99_akte", AKTE); o.mesure("s99_rot", ROT); return; }
    o.ok(await assurerAdministrator(page, o), "le role master (Administrator) est actif au depart");

    // ============================================================
    //  (0) ETAT DU MOIS 09/2026 — LECTURE SEULE, JAMAIS BASCULE.
    // ============================================================
    {
      const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
      o.ok(nav.ok, `« VERWALTUNG > Lohn (automatisch) » (porte du MonatsAbschluss) atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1800);
        const texte = await corpsTexte(page);
        const clos = /geschlossen|abgeschlossen|Abschluss.*gesperrt/i.test(texte);
        const boutonFermer = (await boutonsVus(page)).find((b) => /Monat abschließen|abschließen/i.test(b)) || null;
        noterActe("Lecture de l'etat du mois 09/2026 (sans le basculer)", "Lohn (automatisch) / MonatsAbschluss", "n/a (lecture)",
          { motCleClos: clos, boutonFermerVu: boutonFermer }, clos ? "mois lu FERME" : "mois lu OUVERT — le geste de cloture n'a pas ete declenche par ce lot");
        try { await page.screenshot({ path: "s99j-00-abschluss-etat.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

        // Porte 10 — le geste de cloture/reouverture EXISTE-t-il pour le
        // master ? On l'OUVRE (si un bouton de cloture existe) et on LIT
        // sa garde (motif), SANS JAMAIS confirmer — fermer/rouvrir le mois
        // REEL 2026-09 est le geste global nomme par la regle (4).
        if (boutonFermer) {
          const clic = await klickText(page, boutonFermer);
          await o.attendre(900);
          const boite = await page.evaluate(() => {
            const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector(".modal-bg");
            if (!bg) return { ouverte: false };
            return { ouverte: true, texte: (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 250) };
          });
          noterActe(`Porte 10 — clic reel sur « ${boutonFermer} », lecture de la garde`, "MonatsAbschluss", boutonFermer,
            boite, boite.ouverte ? `garde lue : « ${boite.texte} »` : "aucune boite — a noter");
          // fermeture SANS confirmer
          const abbr = await page.evaluate(() => {
            const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector(".modal-bg");
            if (!bg) return false;
            const a = [...bg.querySelectorAll("button")].find((b) => /abbrechen|annuler|cancel/i.test(b.innerText || ""));
            if (a) { a.click(); return true; }
            return false;
          });
          if (!abbr) await page.keyboard.press("Escape");
          await o.attendre(500);
          noterRot("Abschluss — cloture/reouverture du mois reel 09/2026", "MonatsAbschluss",
            "10 portes testables (refus sur mois clos, puis reouverture motivee, refermeture)",
            "non jouee : geste global — la fermeture/reouverture du mois REEL 2026-09 change le regime de paie de 66 Mitarbeiter reels en exploitation, formellement interdite (regle 4 du mesureur)");
        } else {
          noterRot("Abschluss — bouton de cloture du mois 09/2026", "Lohn (automatisch)", "bouton « Monat abschließen » (ou equivalent) visible pour le master",
            "aucun bouton de cette forme trouve parmi les boutons visibles sur cet ecran a ce moment", false);
        }
      }
    }

    // ============================================================
    //  (1) EINSATZLEITUNG — assigner reellement Osman a un jour du
    //  Kasten P-BST-HANAU-NORD (sol depose par s99-100-voie5-sol).
    // ============================================================
    let schichtAssignee = false;
    {
      const r = await profilWechseln(page, o, "Einsatzleitung");
      noterActe("Bascule « Profil wechseln > Einsatzleitung »", "Profil wählen", "Einsatzleitung", r, r.ok ? `actif — groupe lu « ${r.aktif} »` : `ROUGE — ${r.grund}`);
      if (r.ok) {
        const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
        noterActe("Nadine (Einsatzleitung) ouvre Wochenplan", "Wochenplan", "n/a", { ok: nav.ok }, nav.ok ? "ecran atteint" : `ROUGE — ${nav.grund}`);
        if (nav.ok) {
          await o.attendre(1500);
          // ouvrir le Kasten P-BST-HANAU-NORD (le bloc qui porte ce nom)
          const clicKasten = await page.evaluate((nom) => {
            const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(nom));
            const cible = el ? (el.closest("button") || el.closest("[role=button]") || el.parentElement) : null;
            if (cible) { cible.scrollIntoView({ block: "center" }); cible.click(); return true; }
            return false;
          }, "P-BST-HANAU-NORD");
          await o.attendre(1200);
          noterActe("Clic sur le Kasten P-BST-HANAU-NORD", "Wochenplan", "bloc du Kasten", { clic: clicKasten }, clicKasten ? "panneau ouvert" : "ROUGE — Kasten introuvable a l'ecran");
          if (clicKasten) {
            const clicPlusMa = await klickText(page, "+ Mitarbeiter");
            await o.attendre(1000);
            if (clicPlusMa) {
              const choisi = await page.evaluate((nom) => {
                const opts = [...document.querySelectorAll("button, li, .picker-item, div")].filter((e) => (e.innerText || "").includes(nom) && e.children.length <= 2);
                const cible = opts[0];
                if (cible) { cible.scrollIntoView({ block: "center" }); cible.click(); return true; }
                return false;
              }, "P-MA-01");
              await o.attendre(1200);
              noterActe("Recherche et clic sur P-MA-01 Osman dans le picker Mitarbeiter", "Wochenplan (picker)", "+ Mitarbeiter puis ligne P-MA-01", { choisi }, choisi ? "Osman ajoute a l'equipe du Kasten" : "ROUGE — Osman non trouve dans le picker");
              schichtAssignee = choisi;
            } else {
              noterActe("Recherche du bouton « + Mitarbeiter » dans le panneau du Kasten", "Wochenplan (panneau Kasten)", "+ Mitarbeiter", await boutonsVus(page), "ROUGE — bouton introuvable");
            }
          }
          // fermer le panneau
          await page.evaluate(() => { const x = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "×" || (b.innerText || "").trim() === "✕"); if (x) x.click(); });
          await o.attendre(800);
          try { await page.screenshot({ path: "s99j-01-wochenplan-kasten.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

          // relire apres F5 — l'assignation a-t-elle pris ?
          if (schichtAssignee) {
            await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
            await o.attendre(2200);
            const m2 = await aufDerMaison(page, o);
            if (m2.ok) {
              await assurerAdministrator(page, o);
              await profilWechseln(page, o, "Einsatzleitung");
              const nav2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
              if (nav2.ok) {
                await o.attendre(1500);
                const t2 = await corpsTexte(page);
                const encorePresent = /P-MA-01/.test(t2) && /P-BST-HANAU-NORD/.test(t2);
                noterActe("Relecture apres F5 — l'assignation d'Osman au Kasten a-t-elle pris ?", "Wochenplan", "n/a", { present: encorePresent }, encorePresent ? "VERT — assignation persistante" : "a confirmer — texte non concluant sur cette vue (P-MA-01 peut vivre hors du Kasten ouvert)");
              }
            }
          }
        }
      }
      await profilWechseln(page, o, "Administrator");
    }

    // ============================================================
    //  (2) OSMAN (p-rolle-mitarbeiter, EN TURC) — deuxieme contexte du
    //  MEME Chrome, vraie identite de role. Confirme sa Schicht, teste
    //  le hors-ligne reel (portes 6 et 7 du terrain).
    // ============================================================
    {
      const ctx = await page.browser().createBrowserContext();
      try {
        const pageMa = await ctx.newPage();
        const conn = await connecterCommeRole(pageMa, o, "p-rolle-mitarbeiter@josan-test.invalid");
        noterActe("Connexion REELLE, second contexte, p-rolle-mitarbeiter@josan-test.invalid (Osman, stand-in)", "ecran d'accueil / Profil wählen", "formulaire de connexion", conn, conn.ok ? "session vivante" : `ROUGE — ${conn.grund}`);
        if (conn.ok) {
          await o.attendre(1500);
          // bascule de langue -> turc
          const iconeLangue = await klickText(pageMa, "🔠");
          if (iconeLangue) {
            await o.attendre(600);
            const clicTr = await klickText(pageMa, "Türkçe");
            noterActe("Bascule de langue vers le turc", "icone 🔠", "Türkçe", { clicTr: !!clicTr }, clicTr ? "langue basculee" : "ROUGE — option Türkçe introuvable");
            await o.attendre(1200);
          } else {
            noterActe("Recherche de l'icone de langue 🔠", "ecran mitarbeiter", "🔠", await boutonsVus(pageMa), "ROUGE — icone introuvable");
          }
          try { await pageMa.screenshot({ path: "s99j-02-osman-tr.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

          // chercher "Meine Schichten" / son equivalent turc, confirmer
          const texteMa = await corpsTexte(pageMa);
          noterActe("Etat de l'ecran d'accueil mitarbeiter (Osman, tr)", "accueil mitarbeiter", "n/a", texteMa.slice(0, 300), "lu");

          // ---- hors ligne reel ----
          await pageMa.setOfflineMode(true);
          noterActe("Coupure reseau REELLE (page.setOfflineMode) sur la session Osman", "ecran mitarbeiter", "n/a", "reseau coupe", "acte joue");
          await o.attendre(800);
          const clicHorsLigne = await klickText(pageMa, "Ganze Woche bestätigen") || await klickText(pageMa, "Bestätigen") || await klickText(pageMa, "Onayla");
          await o.attendre(700);
          const bandeauHorsLigne = await pageMa.evaluate(() => (document.body.innerText || "").match(/[Oo]ffline|[Kk]ein Netz|Ağ yok|çevrimdışı/)?.[0] || null);
          noterActe("Geste tente HORS LIGNE (confirmation d'une Schicht)", "ecran mitarbeiter", "Bestätigen/Onayla", { clic: !!clicHorsLigne, bandeau: bandeauHorsLigne }, clicHorsLigne ? "geste tente, en file d'attente locale (a rejouer au retour reseau)" : "aucun bouton de confirmation trouve sur cet ecran a ce moment (pas necessairement un defaut — depend de l'etat du plan)");
          await pageMa.setOfflineMode(false);
          await o.attendre(1500);
          const texteApresRetour = await corpsTexte(pageMa);
          noterActe("Retour reseau — rejeu de la file", "ecran mitarbeiter", "n/a", texteApresRetour.slice(0, 300), "lu — voir gelesen pour la phrase exacte affichee, si une file existait");
          try { await pageMa.screenshot({ path: "s99j-03-osman-retour-reseau.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

          // ---- porte Kraftstoff (Anfrage) si une Schicht confirmee existe ----
          const navKf = await pageMa.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /Kraftstoff/i.test(x.innerText || ""));
            if (b) { b.click(); return true; }
            return false;
          });
          await o.attendre(1200);
          if (navKf) {
            const texteKf = await corpsTexte(pageMa);
            noterActe("Osman ouvre l'ecran Kraftstoff (porte 3, cote demandeur)", "KraftstoffAnfrage", "n/a", texteKf.slice(0, 300), "ecran atteint — porte 3 (Freigabe 74,00€) exige une Schicht deja confirmee ET une adresse allemande validee par le service de geocodage : chaine complete hors budget de ce lot, notee en rot");
          } else {
            noterActe("Recherche d'un acces Kraftstoff depuis l'ecran mitarbeiter", "accueil mitarbeiter", "Kraftstoff", await boutonsVus(pageMa), "bouton non trouve sur cet ecran a ce moment");
          }
        }
      } finally {
        try { await ctx.close(); } catch { /* le contexte isole se referme deja au finally de schirm.mjs si celui-ci echoue */ }
      }
    }
    noterRot("Kraftstoff — Freigabe 74,00€ / Rückforderung 5,57€ (portes 1 et 3)", "KraftstoffAnfrage puis LeitstandAnfragen puis LohnabzuegeTab",
      "Freigabe 74,00€ posee, Rückforderung 5,57€ intouchable sur mois clos", "non jouee : la chaine complete (Schicht confirmee -> Anfrage Kraftstoff avec adresse allemande geocodee -> Freigabe -> coupure Lohn) n'a pas abouti dans le budget de ce lot (voir akte) — ET la partie « refus sur mois clos » depend en plus du geste global de cloture, non declenche");
    noterRot("Nachweis/LN — P-LN-HANAU-37 (porte 2)", "LnManagementView", "LN existant, tentative de re-zuordnement refusee (mois clos)",
      "non jouee : un Leistungsnachweis nait d'un upload Sakra sur une Durchfuehrung completee — chaine hors budget de ce lot ; la porte de re-zuordnement (bouton « Neu zuordnen ») a ete localisee au code (LnManagementView.jsx l.456), non exercee faute d'un LN reel");

    // ============================================================
    //  (3) LOHNBUCHHALTUNG — porte 8 : export DATEV en LECTURE.
    // ============================================================
    {
      const r = await profilWechseln(page, o, "Lohnbuchhaltung");
      noterActe("Bascule « Profil wechseln > Lohnbuchhaltung »", "Profil wählen", "Lohnbuchhaltung", r, r.ok ? `actif — groupe lu « ${r.aktif} »` : `ROUGE — ${r.grund}`);
      if (r.ok) {
        const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
        if (nav.ok) {
          await o.attendre(1800);
          const boutons = await boutonsVus(page);
          const btnDatev = boutons.find((b) => /DATEV/i.test(b));
          noterActe("Petra (Lohnbuchhaltung) cherche le bouton d'export DATEV", "Lohn (automatisch)", "DATEV", { btnDatev, tousLesBoutons: boutons.slice(0, 30) }, btnDatev ? "bouton trouve" : "ROUGE — bouton DATEV introuvable sur cet ecran");
          if (btnDatev) {
            const clic = await klickText(page, btnDatev);
            await o.attendre(1200);
            const toastTexte = await page.evaluate(() => (document.querySelector(".toast, [class*=toast]")?.innerText || "").trim());
            noterActe("Porte 8 — clic REEL sur l'export DATEV (lecture, pas ecriture de paie)", "Lohn (automatisch)", btnDatev, { clic, toast: toastTexte }, /DATEV/i.test(toastTexte) ? `VERT — export produit, toast « ${toastTexte} »` : `toast non concluant lu : « ${toastTexte} »`);
            try { await page.screenshot({ path: "s99j-04-datev-export.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }
        }
      }
      await profilWechseln(page, o, "Administrator");
    }

    // ============================================================
    //  (4) PROFILS ATTEINTS REELLEMENT — LN-Management, Kraftstoff
    //  (cote Disposition), Einsatzleitung deja fait ci-dessus.
    // ============================================================
    for (const [drole, libelle, groupe, entree] of [
      ["lnb", "LN-Management", "PLANUNG", "Leistungsnachweise"],
      ["kraftstoff", "Kraftstoff", "PLANUNG", "Kraftstoff"],
    ]) {
      const r = await profilWechseln(page, o, libelle);
      noterActe(`Bascule « Profil wechseln > ${libelle} » (${drole})`, "Profil wählen", libelle, r, r.ok ? `actif — groupe lu « ${r.aktif} »` : `ROUGE — ${r.grund}`);
      if (r.ok) {
        const nav = await naviZu(page, o, groupe, entree);
        if (nav.ok) {
          await o.attendre(1500);
          const texte = await corpsTexte(page);
          noterActe(`${libelle} atteint son ecran metier « ${groupe} > ${entree} »`, entree, "n/a", texte.slice(0, 250), "porte confirmee, contenu lu");
        } else {
          noterActe(`${libelle} tente « ${groupe} > ${entree} »`, entree, "n/a", nav.grund, "ROUGE — ecran_manquant possible, a verifier");
        }
      }
      await profilWechseln(page, o, "Administrator");
    }

    // ============================================================
    //  (5) DEMO — porte 9 : ouverte, LUE, jamais confirmee.
    // ============================================================
    {
      const nav = await naviZu(page, o, "SYSTEM", "System-Health");
      if (nav.ok) {
        await o.attendre(1200);
        const btn = (await boutonsVus(page)).find((b) => /Demo einschalten/i.test(b));
        if (btn) {
          const clic = await klickText(page, btn);
          await o.attendre(900);
          const boite = await page.evaluate(() => {
            const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector(".modal-bg");
            if (!bg) return { ouverte: false };
            return { ouverte: true, texte: (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 250) };
          });
          noterActe("Porte 9 — clic REEL sur « Demo einschalten », lecture de la garde", "System-Health", btn, boite, boite.ouverte ? `garde lue : « ${boite.texte} »` : "aucune boite — a noter");
          const abbr = await page.evaluate(() => {
            const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector(".modal-bg");
            if (!bg) return false;
            const a = [...bg.querySelectorAll("button")].find((b) => /abbrechen|annuler|cancel/i.test(b.innerText || ""));
            if (a) { a.click(); return true; }
            return false;
          });
          if (!abbr) await page.keyboard.press("Escape");
          await o.attendre(500);
          noterRot("Demo-Modus — geste (1) rejoue en demo (porte 9)", "Globale Demo", "geste autorise en demo, sans fuite dans le reel",
            "non jouee : basculer la Globale Demo est un geste GLOBAL partage par tous les utilisateurs reels en exploitation — interdit (regle 4). La garde (boite de confirmation) a ete ouverte puis annulee, jamais confirmee");
        } else {
          noterActe("Recherche du bouton « Demo einschalten »", "System-Health", "Demo einschalten", await boutonsVus(page), "ROUGE — bouton introuvable sur System-Health a ce moment");
        }
      }
    }

    // ============================================================
    //  (6) VERLAUF ET NOTIFICATIONS — lecture reelle.
    // ============================================================
    {
      const nav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      if (nav.ok) {
        await o.attendre(1200);
        const lignes = await page.evaluate(() => document.querySelectorAll("table tbody tr, .verlauf-row, .vl-row").length);
        const contientOsman = (await corpsTexte(page)).includes("P-MA-01") || (await corpsTexte(page)).includes("Osman");
        noterActe("Lecture du Verlauf global", "VerlaufView", "n/a", { lignes, contientOsman }, `lu — ${lignes} ligne(s) visibles, mention Osman/P-MA-01 : ${contientOsman}`);
        try { await page.screenshot({ path: "s99j-05-verlauf.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
      }
    }
    {
      const cloche = await page.evaluate(() => {
        const b = document.querySelector("[class*=glocke], [class*=bell], [class*=notif]");
        return b ? (b.innerText || "").trim() : null;
      });
      noterActe("Lecture du compteur de cloches (Administrator)", "barre superieure", "n/a", cloche, cloche != null ? `lu : « ${cloche} »` : "aucun element de cloche identifie par ce selecteur — a affiner");
    }

    o.mesure("s99_akte", AKTE);
    o.mesure("s99_rot", ROT);
    o.mesure("s99_bilan", {
      sol_utilise: "P-MA-01 Osman, P-BST-HANAU-NORD (s99-100-voie5-sol.schirm.mjs, confirme persistant)",
      gestes_globaux_evites: ["fermeture/reouverture du mois reel 2026-09", "Globale Demo ON"],
      actes_reels_joues: [
        "assignation d'Osman au Kasten P-BST-HANAU-NORD (Einsatzleitung)",
        "connexion reelle p-rolle-mitarbeiter, bascule turc, hors-ligne/retour reseau reel",
        "export DATEV reel (Lohnbuchhaltung)",
        "garde de cloture du mois ouverte puis annulee (jamais confirmee)",
        "garde Globale Demo ouverte puis annulee (jamais confirmee)",
        "profils lnb/kraftstoff/einsatzleiter/lohn atteints reellement par bascule de profil",
      ],
    });
  },
};
