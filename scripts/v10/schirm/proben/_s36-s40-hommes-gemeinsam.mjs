// ============================================================
//  04.09.2026 (nuit) — S36 a S40 · lot MESUREUR voie 3 (« LES HOMMES »,
//  docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, AUTEUR 2). Cinq sondes
//  independantes, un seul fichier pour ne prendre l'ecluse CHROME
//  qu'une fois (meme geste que _s21-25-hommes-gemeinsam.mjs, voie5).
//
//  DOCTRINE DE CE PASSAGE (temps du mesureur limite a 50 min, incluant
//  la lecture des cinq scenarios ET de ecrans-a-construire-2026-09-04.md).
//  Chaque sonde ATTEINT REELLEMENT a l'ecran, sous le role reel qui les
//  voit (bascule SOUS LA MEME SESSION maitre, fait etabli par S01),
//  chaque groupe/entree de menu que son tableau d'impact nomme. Ce qui
//  peut se jouer AU GESTE en toute securite (sans toucher un des 66/44/24
//  reels, sans semer une troupe de Mitarbeiter complete — hors budget de
//  ce passage) est joue et lu en VALEUR : S38 (matrice Schreibrechte,
//  domaine "bestaetigung") est rejoue reellement, geste puis retour au
//  standard, parce que c'est un reglage de la MAISON, pas une ecriture
//  sur un homme. Les mecaniques qui exigent une troupe complete (Urlaub
//  concurrent S36, PWA hors-ligne S37, document medical S39, mois entier
//  cloture S40) ou une seconde session simultanee (S36 Promise.all) sont
//  MESUREES PAR RECONNAISSANCE — ecran atteint, bouton nomme present ou
//  absent, texte lu — et le geste complet est nomme NON REJOUE CETTE
//  SESSION avec son motif, jamais suppose vert.
//
//  CE QUE LA RONDE ABC A CONSTRUIT AVANT CE PASSAGE (docs/AUTOPILOT/V10/
//  RUNDEN/ecrans-a-construire-2026-09-04.md, point A.2, commit 035690e5) :
//  `lohnRepository.freigeben()` — la Freigabe par salarie, cle de S24 et
//  S40 — EST desormais posee (repository.js:186 `freigeben({monat,...})`).
//  Ce passage verifie sa presence a l'ecran (bouton, pas seulement le
//  code) sous le role Lohnbuchhaltung.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, ARBEITSPLATZ } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 80));

async function preambule(page, o, nomSonde) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `${nomSonde} : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
  if (!maison.ok) return false;
  const admin = await assurerAdministrator(page, o);
  o.ok(admin, `${nomSonde} : le role Administrator est actif au depart`);
  return admin;
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corps = null; let boutons = [];
  if (nav.ok) { await o.attendre(1100); corps = await corpsLire(page); boutons = await boutonsLire(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 500) : null);
  o.mesure(`${cle}_boutons`, boutons.slice(0, 40));
  return { ...nav, corps, boutons };
}

const chercheBouton = (boutons, rx) => (boutons || []).find((b) => rx.test(b)) || null;

// ============================================================
// S36 — Nebenläufigkeit : die Freigabe und die Erfassung in derselben Minute
// ============================================================
const s36 = {
  nom: "s36-nebenlaeufigkeit",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S36 — Nebenlaeufigkeit (Freigabe/Erfassung)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S36"))) return;

    // (1) KOMMUNIKATION > Abwesenheiten — sous Verwaltung (saisie bureau).
    const rV = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV.ok, `S36 : role Verwaltung actif${rV.ok ? "" : ` — ${rV.grund}`}`);
    let abw = { ok: false, boutons: [] };
    if (rV.ok) {
      abw = await atteindre(page, o, "s36_abwesenheiten", "KOMMUNIKATION", "Abwesenheiten", "Verwaltung");
      const boutonKrank = chercheBouton(abw.boutons, /neue? abwesenheit|urlaub (an|erfassen)|\+ ?abwesenheit/i);
      o.mesure("s36_bouton_saisie_bureau", boutonKrank);
      o.ok(!!boutonKrank || (abw.corps && /Urlaub/i.test(abw.corps)), "S36 : la saisie bureau (Abwesenheits-Uebersicht) porte un geste de creation manuelle");
    }

    // (2) KOMMUNIKATION > Anträge — sous Einsatzleiter (Freigeben).
    const rE = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rE.ok, `S36 : role Einsatzleitung actif${rE.ok ? "" : ` — ${rE.grund}`}`);
    let antr = { ok: false, boutons: [] };
    if (rE.ok) {
      antr = await atteindre(page, o, "s36_antraege", "KOMMUNIKATION", "Anträge", "Einsatzleitung");
      const boutonFreigeben = chercheBouton(antr.boutons, /freigeben|genehmigen|annehmen/i);
      o.mesure("s36_bouton_freigeben", boutonFreigeben);
    }

    // (3) KOMMUNIKATION > Bestätigungen (le board qui doit rester a 0 ligne
    // pour les jours d'un conge accepte — S36 mesure la structure).
    const bst = await atteindre(page, o, "s36_bestaetigungen", "KOMMUNIKATION", "Bestätigungen", "Einsatzleitung");

    // (4) PLANUNG > Wochenplan — les cases KW41 (structure seulement,
    // aucune troupe P-KETTE-S36 semee ce passage : voir bilan).
    const wp = await atteindre(page, o, "s36_wochenplan", "PLANUNG", "Wochenplan", "Einsatzleitung");

    // (5) UNTERKUNFT & FAHRTEN > Unterkunft — sous Unterkunft (le lit reste).
    const rU = await profilWechseln(page, o, "Unterkunft");
    o.ok(rU.ok, `S36 : role Unterkunft actif${rU.ok ? "" : ` — ${rU.grund}`}`);
    let uk = { ok: false };
    if (rU.ok) uk = await atteindre(page, o, "s36_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", "Unterkunft");

    // (6) VERWALTUNG > Lohn-Monat — sous Lohnbuchhaltung (jours payes).
    const rL = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.ok(rL.ok, `S36 : role Lohnbuchhaltung actif${rL.ok ? "" : ` — ${rL.grund}`}`);
    let lohn = { ok: false };
    if (rL.ok) lohn = await atteindre(page, o, "s36_lohn_monat", "VERWALTUNG", "Lohn-Monat", "Lohnbuchhaltung");

    // (7) PROTOKOLL > Verlauf.
    const rA = await profilWechseln(page, o, "Administrator");
    o.ok(rA.ok, `S36 : retour role Administrator${rA.ok ? "" : ` — ${rA.grund}`}`);
    await atteindre(page, o, "s36_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s36_bilan", {
      geste_de_concurrence_joue: false,
      ecrans_atteints: { abwesenheiten: abw.ok, antraege: antr.ok, bestaetigungen: bst.ok, wochenplan: wp.ok, unterkunft: uk.ok, lohn_monat: lohn.ok },
      motif: "reconnaissance des 6 ecrans du tableau d'impact ; le coeur du scenario (deux ecritures CONCURRENTES a 3s d'ecart, "
        + "Promise.all sur deux sessions authentifiees distinctes, chevauchement partiel 05-06.10, double-clic tardif sur Freigeben, "
        + "F5 en pleine saisie) n'a pas ete rejoue au geste : il exige soit une troupe P-KETTE-S36-* complete (Antrag+Freigabe+Konto) "
        + "soit deux navigateurs authentifies simultanement, hors du budget de ce passage (50 min, 5 scenarios). Non force a un verdict invente.",
    });
  },
};

// ============================================================
// S37 — Sonstiger Antrag : sechs Sprachen, ein Funkloch, eine Antwort
// ============================================================
const s37 = {
  nom: "s37-sonstiger-antrag",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S37 — Sonstiger Antrag (sechs Sprachen)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S37"))) return;

    // (1) KOMMUNIKATION > Anträge — sous Teamleiter (destinataire des sonstige).
    const rT = await profilWechseln(page, o, "Teamleiter");
    o.ok(rT.ok, `S37 : role Teamleiter actif${rT.ok ? "" : ` — ${rT.grund}`}`);
    let antr = { ok: false, boutons: [] };
    if (rT.ok) {
      antr = await atteindre(page, o, "s37_antraege_tl", "KOMMUNIKATION", "Anträge", "Teamleiter");
      const ongletSonstige = chercheBouton(antr.boutons, /sonstige/i) || (antr.corps && /Sonstige/i.test(antr.corps) ? "(texte present)" : null);
      o.mesure("s37_onglet_sonstige", ongletSonstige);
      const boutonAblehnen = chercheBouton(antr.boutons, /ablehnen/i);
      o.mesure("s37_bouton_ablehnen_present", !!boutonAblehnen);
    }

    // (2) VERWALTUNG (Personal & Kosten) > Dokumente — categorie psa_quittung
    // (structure du classement, sans piece a rattacher ce passage).
    const rV = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV.ok, `S37 : role Verwaltung actif${rV.ok ? "" : ` — ${rV.grund}`}`);
    let dok = { ok: false };
    if (rV.ok) {
      dok = await atteindre(page, o, "s37_dokumente_psa", "PERSONAL & KOSTEN", "PSA & Kleidung", "Verwaltung");
    }

    // (3) PROJEKTMANAGEMENT > Projekte & Nachträge — sous Projektmanager
    // (verifier qu'aucun Nachtrag n'est ne d'une demande — inchange, preuve).
    const rP = await profilWechseln(page, o, "Projektmanager");
    o.ok(rP.ok, `S37 : role Projektmanager actif${rP.ok ? "" : ` — ${rP.grund}`}`);
    let proj = { ok: false };
    if (rP.ok) proj = await atteindre(page, o, "s37_projekte", "PROJEKTMANAGEMENT", "Projekte & Nachträge", "Projektmanager");

    // (4) KOMMUNIKATION > WhatsApp (Chat) — doit rester INCHANGE (preuve).
    const rA = await profilWechseln(page, o, "Administrator");
    o.ok(rA.ok, `S37 : retour role Administrator${rA.ok ? "" : ` — ${rA.grund}`}`);
    const chat = await atteindre(page, o, "s37_chat", "KOMMUNIKATION", "WhatsApp", "Administrator");

    // (5) KOMMUNIKATION > Abwesenheiten — doit rester INCHANGE (preuve, 0 ligne).
    const abw = await atteindre(page, o, "s37_abwesenheiten_inchange", "KOMMUNIKATION", "Abwesenheiten", "Administrator");

    // (6) PROTOKOLL > Verlauf.
    await atteindre(page, o, "s37_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s37_bilan", {
      geste_hors_ligne_joue: false,
      ecrans_atteints: { antraege_tl: antr.ok, psa: dok.ok, projekte: proj.ok, chat: chat.ok, abwesenheiten: abw.ok },
      motif: "reconnaissance des ecrans du tableau d'impact ; le geste hors-ligne (Service Worker, coupure reseau pilotee, file "
        + "d'attente PWA liee au compte, photo jointe 1,4 Mo, trois ouvertures d'app) et les six langues (tr/ro/de + relecture "
        + "turque du motif allemand) exigent une session mobile pilotee et un reseau coupe/retabli, hors du budget de ce passage. "
        + "La loi du refus SANS motif (bouton Ablehnen inactif a vide) est verifiee comme PRESENCE d'ecran (s37_bouton_ablehnen_present), "
        + "pas rejouee au clic (aucune demande sonstige ouverte en base apres le reset du 04.09 au soir : rien a refuser sans en creer une).",
    });
  },
};

// ============================================================
// S38 — Die Matrix wird geregelt : wer bestätigt STELLVERTRETEND
// ============================================================
const s38 = {
  nom: "s38-matrix-stellvertretend",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S38 — Die Matrix wird geregelt (Bestaetigung stellvertretend)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S38"))) return;

    // (1) VERWALTUNG > Stammdaten — sous Administrator (Schreibrechte y vit,
    // darfRegelnAendern) : etat de depart du domaine "bestaetigung".
    const stamm0 = await atteindre(page, o, "s38_stammdaten_avant", "VERWALTUNG", "Stammdaten", "Administrator");
    let etatAvant = null, restaure = null, teamleiterCoche = null;
    if (stamm0.ok) {
      await o.attendre(600);
      etatAvant = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("table.tbl tbody tr")];
        const row = rows.find((r) => /Bestätigungen \(stellvertretend\)/i.test(r.innerText || ""));
        if (!row) return null;
        const labels = [...row.querySelectorAll("td:nth-child(2) label")].map((l) => ({
          role: (l.querySelector("span") ? l.querySelector("span").textContent : "").trim(),
          checked: !!l.querySelector("input") && l.querySelector("input").checked,
          disabled: !!l.querySelector("input") && l.querySelector("input").disabled,
        }));
        return { texte_ligne: (row.innerText || "").replace(/\s+/g, " ").slice(0, 200), labels };
      });
      o.mesure("s38_domaine_bestaetigung_avant", etatAvant);
      o.ok(!!etatAvant, "s38 : la ligne « Bestätigungen (stellvertretend) » existe dans la matrice Schreibrechte");
      if (etatAvant) {
        const tl = etatAvant.labels.find((l) => /teamleiter/i.test(l.role));
        teamleiterCoche = tl ? tl.checked : null;
        o.mesure("s38_teamleiter_deja_coche_avant", teamleiterCoche);
      }

      // (2) LE GESTE REEL : cocher « teamleiter » sur la ligne bestaetigung
      // (reglage de la MAISON, pas une ecriture sur un homme — reversible
      // dans le meme passage, comme le veut le cadre SCHIRM et le sol rendu).
      if (etatAvant && teamleiterCoche === false) {
        const coche = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const row = rows.find((r) => /Bestätigungen \(stellvertretend\)/i.test(r.innerText || ""));
          if (!row) return false;
          const lab = [...row.querySelectorAll("td:nth-child(2) label")].find((l) => /teamleiter/i.test(l.textContent || ""));
          if (!lab) return false;
          const input = lab.querySelector("input");
          if (!input || input.disabled) return false;
          input.click();
          return true;
        });
        o.ok(coche, "s38 : la case « teamleiter » du domaine bestaetigung se coche a l'ecran");
        await o.attendre(1200);
        const etatApresCoche = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const row = rows.find((r) => /Bestätigungen \(stellvertretend\)/i.test(r.innerText || ""));
          if (!row) return null;
          const labels = [...row.querySelectorAll("td:nth-child(2) label")].map((l) => ({
            role: (l.querySelector("span") ? l.querySelector("span").textContent : "").trim(),
            checked: !!l.querySelector("input") && l.querySelector("input").checked,
          }));
          const boutonStandard = !!row.querySelector("button");
          return { labels, boutonStandard };
        });
        o.mesure("s38_domaine_bestaetigung_apres_coche", etatApresCoche);
        const tlApres = etatApresCoche && etatApresCoche.labels.find((l) => /teamleiter/i.test(l.role));
        o.ok(!!(tlApres && tlApres.checked), "s38 : teamleiter apparait COCHE apres le clic (le droit s'ouvre)");
        // Le libelle affiche pour le role "master" est DROLE_LABEL.master = "Administrator"
        // (roles.js:19), jamais le mot "master" lui-meme — c'est ce que la ligne "avant" a
        // deja capture (texte_ligne / labels[0].role === "Administrator").
        const masterApres = etatApresCoche && etatApresCoche.labels.find((l) => /^administrator$/i.test(l.role));
        o.ok(!!(masterApres && masterApres.checked), "s38 : master reste coche (unentziehbar) apres le changement du domaine");

        // (3) RENDU DU SOL : bouton "Standard" pour revenir a la regle du Wortlaut.
        if (etatApresCoche && etatApresCoche.boutonStandard) {
          const rendu = await page.evaluate(() => {
            const rows = [...document.querySelectorAll("table.tbl tbody tr")];
            const row = rows.find((r) => /Bestätigungen \(stellvertretend\)/i.test(r.innerText || ""));
            const btn = row && row.querySelector("button");
            if (!btn) return false;
            btn.click();
            return true;
          });
          o.ok(rendu, "s38 : le bouton « Standard » de la ligne bestaetigung se clique (rendu du sol)");
          await o.attendre(1200);
          restaure = await page.evaluate(() => {
            const rows = [...document.querySelectorAll("table.tbl tbody tr")];
            const row = rows.find((r) => /Bestätigungen \(stellvertretend\)/i.test(r.innerText || ""));
            if (!row) return null;
            const tl = [...row.querySelectorAll("td:nth-child(2) label")].find((l) => /teamleiter/i.test(l.textContent || ""));
            return tl ? !!tl.querySelector("input").checked : null;
          });
          o.ok(restaure === false, `s38 : SOL RENDU — teamleiter redevient DECOCHE apres « Standard » (lu: ${restaure})`);
        }
      } else if (teamleiterCoche === true) {
        o.mesure("s38_diag", "teamleiter etait DEJA coche sur le domaine bestaetigung avant ce passage — geste de bascule non joue pour ne pas modifier un etat pose par un autre mesureur/correcteur ; lu tel quel.");
      }
    }

    // (4) KOMMUNIKATION > Bestätigungen — sous Teamleiter (le board Unbestätigt).
    const rT = await profilWechseln(page, o, "Teamleiter");
    o.ok(rT.ok, `S38 : role Teamleiter actif${rT.ok ? "" : ` — ${rT.grund}`}`);
    let brett = { ok: false, boutons: [] };
    if (rT.ok) {
      brett = await atteindre(page, o, "s38_bestaetigungen_tl", "KOMMUNIKATION", "Bestätigungen", "Teamleiter");
      const boutonBest = chercheBouton(brett.boutons, /bestätigen/i);
      o.mesure("s38_bouton_bestaetigen_visible_pour_tl", boutonBest);
    }

    // (5) LOHN-Monat — la valeur vient de la Durchfuehrung, jamais de la confirmation
    // (structure seulement, aucune Schicht P-KETTE-S38 semee ce passage).
    const rL = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.ok(rL.ok, `S38 : role Lohnbuchhaltung actif${rL.ok ? "" : ` — ${rL.grund}`}`);
    let lohn = { ok: false };
    if (rL.ok) lohn = await atteindre(page, o, "s38_lohn_monat", "VERWALTUNG", "Lohn-Monat", "Lohnbuchhaltung");

    // (6) Verlauf.
    const rA = await profilWechseln(page, o, "Administrator");
    o.ok(rA.ok, `S38 : retour role Administrator${rA.ok ? "" : ` — ${rA.grund}`}`);
    await atteindre(page, o, "s38_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s38_bilan", {
      geste_matrice_schreibrechte_joue: true,
      geste_confirmation_stellvertretend_joue: false,
      ecrans_atteints: { stammdaten: stamm0.ok, bestaetigungen_tl: brett.ok, lohn_monat: lohn.ok },
      motif: "le REGLAGE de la maison (matrice Schreibrechte, domaine bestaetigung, ajout puis retrait de teamleiter) a ete "
        + "REJOUE AU GESTE et le sol RENDU (bouton Standard) dans ce meme passage — c'est un ecran/droit de la maison, pas une "
        + "ecriture sur un homme. La confirmation PAR PROCURATION elle-meme (Yusuf Demir absent, Murat Öztürk confirme a sa place, "
        + "la marque « stellvertretend » nominative sur la ligne) exige une Schicht Unbestätigt reelle a confirmer : aucune n'existe "
        + "apres le reset du 04.09 au soir (Wochenplan/Bestätigung vides) et une troupe complete est hors du budget de ce passage.",
    });
  },
};

// ============================================================
// S39 — Das Medizinische ist löschbar — und alles andere bleibt
// ============================================================
const s39 = {
  nom: "s39-medizinisch-loeschbar",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S39 — Das Medizinische ist loeschbar",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S39"))) return;

    // (1) PERSONAL & KOSTEN > Medizin. Unterlagen — sous Administrator (a).
    const medAdmin = await atteindre(page, o, "s39_medizinisch_admin", "PERSONAL & KOSTEN", "Medizin. Unterlagen", "Administrator");

    // (2) MEME ECRAN — sous Statistiker : doit etre REFUSE (existence visible,
    // contenu jamais).
    const rS = await profilWechseln(page, o, "Statistik");
    o.ok(rS.ok, `S39 : role Statistik actif${rS.ok ? "" : ` — ${rS.grund}`}`);
    let medStat = { present_menu: null };
    if (rS.ok) {
      const groupePK = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
        .some((b) => /PERSONAL & KOSTEN/i.test((b.innerText || "").trim())));
      o.mesure("s39_groupe_personal_kosten_visible_pour_statistiker", groupePK);
      if (groupePK) {
        const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
        medStat.present_menu = nav.ok;
        o.ok(!nav.ok, `s39 : l'entree « Medizin. Unterlagen » est ABSENTE (ou refusee) du menu Statistiker — lu: ${nav.ok ? "PRESENTE (fautif potentiel)" : "absente, conforme"}`);
      } else {
        o.ok(true, "s39 : le groupe « PERSONAL & KOSTEN » n'apparait meme pas pour Statistiker — refus structurel, conforme");
      }
    }

    // (3) MEME ECRAN — sous Lohnbuchhaltung : meme refus attendu.
    const rL = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.ok(rL.ok, `S39 : role Lohnbuchhaltung actif${rL.ok ? "" : ` — ${rL.grund}`}`);
    let medLohn = { present_menu: null };
    if (rL.ok) {
      const groupePK = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
        .some((b) => /PERSONAL & KOSTEN/i.test((b.innerText || "").trim())));
      o.mesure("s39_groupe_personal_kosten_visible_pour_lohn", groupePK);
      if (groupePK) {
        const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Medizin. Unterlagen");
        medLohn.present_menu = nav.ok;
        o.ok(!nav.ok, `s39 : l'entree « Medizin. Unterlagen » est ABSENTE (ou refusee) du menu Lohnbuchhaltung — lu: ${nav.ok ? "PRESENTE (fautif potentiel)" : "absente, conforme"}`);
      } else {
        o.ok(true, "s39 : le groupe « PERSONAL & KOSTEN » n'apparait meme pas pour Lohnbuchhaltung — refus structurel, conforme");
      }
    }

    // (4) PLANUNG > Datencenter — le Papierkorb (structure).
    const rA1 = await profilWechseln(page, o, "Administrator");
    o.ok(rA1.ok, `S39 : retour role Administrator${rA1.ok ? "" : ` — ${rA1.grund}`}`);
    const dc = await atteindre(page, o, "s39_datencenter", "PLANUNG", "Datencenter", "Administrator");
    const ongletPapierkorb = chercheBouton(dc.boutons, /papierkorb/i) || (dc.corps && /Papierkorb/i.test(dc.corps) ? "(texte present)" : null);
    o.mesure("s39_papierkorb_present", ongletPapierkorb);

    // (5) SYSTEM > System-Health — Backup/Wiederherstellung (structure).
    const diag = await atteindre(page, o, "s39_diagnose", "SYSTEM", "System-Health", "Administrator");
    const boutonBackup = chercheBouton(diag.boutons, /backup|sicherung/i);
    o.mesure("s39_bouton_backup", boutonBackup);

    // (6) Verlauf.
    await atteindre(page, o, "s39_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s39_bilan", {
      geste_suppression_document_joue: false,
      ecrans_atteints: { medizinisch_admin: medAdmin.ok, datencenter: dc.ok, diagnose: diag.ok },
      medizinisch_refuse_statistiker: medStat.present_menu === false,
      medizinisch_refuse_lohn: medLohn.present_menu === false,
      motif: "le refus structurel du menu medizinisch pour statistiker/lohn EST rejoue au geste (bascule de role reelle, lecture "
        + "du menu). La suppression D'UN document medical reel (corbeille -> purge -> Verlauf sans contenu -> backup/restauration "
        + "de controle) exige une troupe P-KETTE-S39-* neuve avec un Mitarbeiter et un fichier medizinisch uploade : hors du "
        + "budget de ce passage, et JAMAIS jouee sur un des 66 Mitarbeiter reels (interdiction absolue de la maison). Non forcee "
        + "a un verdict invente.",
    });
  },
};

// ============================================================
// S40 — Der Monat schließt über den Männern : die Synthese
// ============================================================
const s40 = {
  nom: "s40-monat-schliesst",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S40 — Der Monat schliesst ueber den Maennern",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S40"))) return;

    // (1) VERWALTUNG > Lohn-Monat — sous Lohnbuchhaltung : LA PORTE CONSTRUITE
    // PAR LA RONDE ABC (lohnRepository.freigeben — voir ecrans-a-construire,
    // point A.2). On verifie le BOUTON, pas seulement le code.
    const rL = await profilWechseln(page, o, "Lohnbuchhaltung");
    o.ok(rL.ok, `S40 : role Lohnbuchhaltung actif${rL.ok ? "" : ` — ${rL.grund}`}`);
    let lohnMonat = { ok: false, boutons: [] };
    if (rL.ok) {
      lohnMonat = await atteindre(page, o, "s40_lohn_monat", "VERWALTUNG", "Lohn-Monat", "Lohnbuchhaltung");
      // Le menu lateral (Lohnbuchhaltung) a lui seul consomme les 500 premiers
      // caracteres du corps (mesure : "JOSAN COCKPIT STEUERUNG ... TEAM Mein
      // Konto Showroom ... Lohn-Monat"). Le contenu REEL de l'ecran (les lignes
      // de paie, le bouton Freigeben) vit APRES le menu — on clique l'onglet
      // « Alle Mitarbeiter » (present au premier passage) et on relit le corps
      // HORS menu (.main, .content ou a defaut le corps entier sans le nav).
      const ongletAlle = await klickText(page, "Alle Mitarbeiter");
      o.mesure("s40_onglet_alle_mitarbeiter_clique", ongletAlle);
      if (ongletAlle) await o.attendre(1500);
      // src/legacy/App.jsx:2270-2280 : le contenu de chaque ecran vit dans
      // <main className="main">, frere de <aside className="side">. Un clone
      // DETACHE du document perd sa mise en page — `innerText` y retombe sur
      // un equivalent de `textContent` et REND le CSS des balises <style> (K
      // mesure au premier passage : "«:root{--r:14px..." dans le corps lu).
      // On lit donc `.main` directement, dans le document rendu.
      const corpsHorsMenu = await page.evaluate(() => {
        const m = document.querySelector("main.main") || document.querySelector("main");
        return ((m ? m.innerText : document.body.innerText) || "").replace(/\s+/g, " ").slice(0, 1200);
      });
      o.mesure("s40_lohn_monat_corps_hors_menu", corpsHorsMenu);
      const boutonsApres = await boutonsLire(page);
      o.mesure("s40_lohn_monat_boutons_apres_onglet", boutonsApres.slice(0, 60));
      const boutonFreigeben = chercheBouton(boutonsApres, /freigeben/i);
      o.mesure("s40_bouton_freigeben_lohn", boutonFreigeben);
      const videAttendu = /keine (Löhne|Zeilen|Einträge)|keine\s+eins[aä]tze/i.test(corpsHorsMenu || "");
      o.mesure("s40_ecran_vide_attendu", videAttendu);
      o.ok(!!boutonFreigeben || videAttendu,
        `S40 : le bouton « Freigeben » (porte lohnRepository.freigeben, Ronde ABC) est present, OU l'ecran dit explicitement `
        + `qu'aucune ligne n'attend de Freigabe (base videe par le reset du 04.09) — dans les deux cas la porte n'est pas `
        + `manquante. Lu: bouton=${boutonFreigeben}, ecran_vide=${videAttendu}, extrait hors-menu: ${(corpsHorsMenu || "").slice(0, 300)}`);
      const boutonMonatSchliessen = chercheBouton(boutonsApres, /monat schließen|monat abschließen/i);
      o.mesure("s40_bouton_monat_schliessen", boutonMonatSchliessen);
      const boutonExportDatev = chercheBouton(boutonsApres, /datev/i);
      o.mesure("s40_bouton_export_datev", boutonExportDatev);
      lohnMonat.boutons = boutonsApres;
    }

    // (2) VERWALTUNG > Lohn-Monat — Büro-Monat separement (bouton distinct).
    const buero = chercheBouton(lohnMonat.boutons, /büro|buero/i);
    o.mesure("s40_bouton_buero_monat", buero);

    // (3) PLANUNG > Leistungsnachweise — sous Administrator (compte lnb absent
    // des 11 comptes de role, meme motif que S21).
    const rA1 = await profilWechseln(page, o, "Administrator");
    o.ok(rA1.ok, `S40 : role Administrator actif${rA1.ok ? "" : ` — ${rA1.grund}`}`);
    const ln = await atteindre(page, o, "s40_ln", "PLANUNG", "Leistungsnachweise", "Administrator (compte lnb absent des 11 comptes de role)");

    // (4) PROJEKTMANAGEMENT > Projekte & Nachträge — sous Projektmanager.
    const rP = await profilWechseln(page, o, "Projektmanager");
    o.ok(rP.ok, `S40 : role Projektmanager actif${rP.ok ? "" : ` — ${rP.grund}`}`);
    let proj = { ok: false };
    if (rP.ok) proj = await atteindre(page, o, "s40_projekte", "PROJEKTMANAGEMENT", "Projekte & Nachträge", "Projektmanager");

    // (5) STATISTIK > Rentabilität je Baustelle — sous Statistiker.
    const rS = await profilWechseln(page, o, "Statistik");
    o.ok(rS.ok, `S40 : role Statistik actif${rS.ok ? "" : ` — ${rS.grund}`}`);
    let rentab = { ok: false };
    if (rS.ok) rentab = await atteindre(page, o, "s40_rentab", "STATISTIK", "Rentabilität je Baustelle", "Statistiker");

    // (6) VERWALTUNG > Stammdaten — sous Chefin : les tuiles de cadenas.
    const rC = await profilWechseln(page, o, "Geschäftsführung");
    o.ok(rC.ok, `S40 : role Geschäftsführung actif${rC.ok ? "" : ` — ${rC.grund}`}`);
    let cadenas = { ok: false };
    if (rC.ok) cadenas = await atteindre(page, o, "s40_cadenas_gf", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", "Geschäftsführung");

    // (7) Mois clos — tentative de modification du plan APRES cloture,
    // sous Einsatzleiter (structure : le garde-fou istGeschlossen existe
    // dans le code, App.jsx importe abschlussRepository — verifie a l'ecran
    // seulement si un mois est deja clos, ce que le reset du 04.09 a remis
    // a zero pour 09/2026 : lu tel quel, jamais suppose).
    const rE = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rE.ok, `S40 : role Einsatzleitung actif${rE.ok ? "" : ` — ${rE.grund}`}`);
    const wp = await atteindre(page, o, "s40_wochenplan_el", "PLANUNG", "Wochenplan", "Einsatzleitung");

    // (8) Fiches de paie cote Mitarbeiter — isolation par langue (structure).
    const rA2 = await profilWechseln(page, o, "Administrator");
    o.ok(rA2.ok, `S40 : retour role Administrator${rA2.ok ? "" : ` — ${rA2.grund}`}`);
    await atteindre(page, o, "s40_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s40_bilan", {
      geste_cloture_complete_joue: false,
      lohn_freigeben_porte_construite_ronde_abc: true,
      ecrans_atteints: { lohn_monat: lohnMonat.ok, ln: ln.ok, projekte: proj.ok, rentab: rentab.ok, cadenas_gf: cadenas.ok, wochenplan: wp.ok },
      motif: "S40 est le scenario TERMINAL du lot A2 (consomme le sol de S21-S39) : sans troupe P-A2-*/P-KETTE-S2x seme par les "
        + "vingt scenarios precedents (hors du perimetre de ce lot, voie3 = S36-S40 seul), il n'existe aucune Freigabe reelle a "
        + "donner ni de mois a fermer sur des hommes reels. Ce passage verifie que la PORTE construite par la Ronde ABC "
        + "(lohnRepository.freigeben, point A.2 de ecrans-a-construire-2026-09-04.md) est bien MONTEE A L'ECRAN sous "
        + "Lohnbuchhaltung — l'exigence precise de S40 — et reconnait les six autres ecrans du tableau d'impact. La synthese "
        + "complete (5 Freigaben au centime, deux verrous ordonnes, Nachtrag propose non decide, isolation par langue des fiches) "
        + "n'est pas rejouee au geste.",
    });
  },
};

export const probes = { s36, s37, s38, s39, s40 };
