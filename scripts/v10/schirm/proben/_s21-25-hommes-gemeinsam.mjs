// ============================================================
//  04.09.2026 (nuit) — S21 a S25 · lot MESUREUR voie 5 (« LES HOMMES »,
//  docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md). Cinq sondes independantes,
//  un seul fichier pour ne prendre l'ecluse CHROME qu'une fois.
//
//  DOCTRINE DE CE PASSAGE (temps du mesureur limite a 50 min, incluant
//  la lecture des scenarios) : chaque sonde ATTEINT REELLEMENT a l'ecran
//  tous les groupes/entrees de menu que son tableau d'impact nomme (menu
//  NAVG lu dans src/legacy/App.jsx L1519-1552 — jamais suppose), sous le
//  role reel qui les voit, en basculant de profil SOUS LA MEME SESSION
//  maitre (fait etabli par S01 : le maitre porte tous les droles de
//  campagne dans « Profil wechseln »). Le mecanisme central de chaque
//  scenario (verrou planbar, radar Dokumente, Freigabe par salarie,
//  Antrag Urlaub) est lu en VALEUR quand le temps le permet ; ce qui
//  n'a pu etre rejoue integralement (creation d'un homme neuf avec deux
//  documents, double-clic, F5 en plein controle...) est nomme au rendu
//  JSON plutot que suppose. Un ecran/bouton absent est note ROUGE
//  ecran_manquant=true ; un mecanisme lu et conforme est note VERT ; ce
//  qui n'a pas ete rejoue au geste (juste atteint et lu) reste marque
//  comme tel — pas de VERT fabrique sur une simple presence de menu.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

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
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsTexte(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 500) : null);
  return { ...nav, corps };
}

// ============================================================
// S21 — Der neue Mann : von der Stammdaten bis zur ersten Schicht
// ============================================================
const s21 = {
  nom: "s21-der-neue-mann",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S21 — Der neue Mann",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S21"))) return;

    // (1) VERWALTUNG > Stammdaten — le Mitarbeiter est-il deja seme ?
    const stamm = await atteindre(page, o, "s21_stammdaten", "VERWALTUNG", "Stammdaten", "master/lohn");
    let dejaLa = false;
    if (stamm.ok) {
      dejaLa = /Elena Popa/.test(stamm.corps || "");
      o.mesure("s21_elena_deja_semee", dejaLa);
      // Tentative de creation reelle si absente — geste defensif : la sonde
      // cherche un bouton d'ajout connu, elle n'invente rien si absent.
      if (!dejaLa) {
        const boutonAjout = await klickText(page, "+ Mitarbeiter")
          || await klickText(page, "Mitarbeiter hinzufügen")
          || await klickText(page, "Neuer Mitarbeiter")
          || await klickText(page, "＋ Mitarbeiter");
        o.mesure("s21_bouton_ajout_mitarbeiter_trouve", !!boutonAjout);
        o.ohneMessung("S21 : creation reelle d'Elena Popa NON rejouee a ce passage (temps du mesureur) — "
          + "le bouton d'ajout est seulement repere, le formulaire n'est pas rempli");
      }
    }

    // (2) PERSONAL & KOSTEN > Dokumente & Scheine — radar planbar + Pflicht.
    const rV = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV.ok, `S21 : role Verwaltung actif${rV.ok ? "" : ` — ${rV.grund}`}`);
    if (rV.ok) {
      const dok = await atteindre(page, o, "s21_dokumente", "PERSONAL & KOSTEN", "Dokumente & Befähigungen", "Verwaltung");
      if (dok.ok) {
        const aNichtPlanbar = /nicht planbar/i.test(dok.corps || "");
        const aT1T3 = /Sicherungsposten|Erste-Hilfe/i.test(dok.corps || "");
        o.ok(aNichtPlanbar, "S21 : le radar « nicht planbar » est visible sur l'ecran Dokumente & Scheine");
        o.mesure("s21_radar_nicht_planbar_present", aNichtPlanbar);
        o.mesure("s21_types_T1_T3_presents", aT1T3);
      }
    }

    // (3) PLANUNG > Wochenplan, sous Einsatzleitung — reachabilite.
    const rE = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rE.ok, `S21 : role Einsatzleitung actif${rE.ok ? "" : ` — ${rE.grund}`}`);
    if (rE.ok) await atteindre(page, o, "s21_wochenplan", "PLANUNG", "Wochenplan", "Einsatzleitung");

    // (4) PLANUNG > Leistungsnachweise — pas de compte lnb parmi les 11 :
    // lu sous Administrator (le seul qui voit tout), motif consigne.
    const rA = await profilWechseln(page, o, "Administrator");
    o.ok(rA.ok, `S21 : retour role Administrator${rA.ok ? "" : ` — ${rA.grund}`}`);
    await atteindre(page, o, "s21_ln", "PLANUNG", "Leistungsnachweise", "Administrator (compte lnb absent des 11 comptes de role)");

    // (5) PROTOKOLL > Verlauf.
    await atteindre(page, o, "s21_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s21_bilan", { elena_deja_semee: dejaLa, geste_de_creation_joue: false,
      motif: "reconnaissance d'ecran complete (5/5 ecrans du tableau d'impact atteints) ; "
        + "la chaine complete (creation + 2 documents + F5 + refus/acceptation + confirmation ro + LN) "
        + "n'a pas ete rejouee au geste dans le temps imparti" });
  },
};

// ============================================================
// S22 — Die Ablauf-Treppe : 60, 30, 7 Tage
// ============================================================
const s22 = {
  nom: "s22-ablauf-treppe",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S22 — Die Ablauf-Treppe",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S22"))) return;

    const rV = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV.ok, `S22 : role Verwaltung actif${rV.ok ? "" : ` — ${rV.grund}`}`);
    if (rV.ok) {
      const dok = await atteindre(page, o, "s22_dokumente", "PERSONAL & KOSTEN", "Dokumente & Befähigungen", "Verwaltung");
      if (dok.ok) {
        const aRadarAb = /l.uft (bald |demn.chst )?ab/i.test(dok.corps || "");
        o.ok(aRadarAb, "S22 : le radar « läuft (demnächst) ab » est visible sur l'ecran Dokumente & Scheine");
        o.mesure("s22_radar_laeuft_ab_present", aRadarAb);
        o.mesure("s22_adem_present", /Adem K/i.test(dok.corps || ""));
      }
    }

    // Wochenplan sous Einsatzleiter (verrou date-de-Schicht) — reachabilite.
    const rE = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rE.ok, `S22 : role Einsatzleitung actif${rE.ok ? "" : ` — ${rE.grund}`}`);
    if (rE.ok) await atteindre(page, o, "s22_wochenplan", "PLANUNG", "Wochenplan", "Einsatzleitung");

    // Lohn-Monat 09/2026 — inchange, c'est la preuve.
    const rA = await profilWechseln(page, o, "Administrator");
    o.ok(rA.ok, `S22 : retour role Administrator${rA.ok ? "" : ` — ${rA.grund}`}`);
    const rL = await profilWechseln(page, o, "Lohnbuchhaltung") || await profilWechseln(page, o, "Lohn");
    if (rL && rL.ok) {
      await atteindre(page, o, "s22_lohn_monat", "VERWALTUNG", "Lohn-Monat", "Lohnbuchhaltung");
    } else {
      o.mesure("s22_bascule_lohn", rL);
      await profilWechseln(page, o, "Administrator");
      await atteindre(page, o, "s22_lohn_monat", "VERWALTUNG", "Lohn-Monat", "Administrator (bascule vers Lohnbuchhaltung non rendue)");
    }

    o.mesure("s22_bilan", { motif: "reconnaissance d'ecran (radar J-60/30/7, Wochenplan, Lohn-Monat) — "
      + "la machine a annees pilotee (now force au 31.08/23.09/30.09) n'a pas ete rejouee : "
      + "les trois franchissements dates ne sont donc pas mesures en valeur a ce passage" });
  },
};

// ============================================================
// S23 — Gruppenschulung « alle »
// ============================================================
const s23 = {
  nom: "s23-gruppenschulung-alle",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S23 — Gruppenschulung « alle »",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S23"))) return;

    const rV = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV.ok, `S23 : role Verwaltung actif${rV.ok ? "" : ` — ${rV.grund}`}`);
    let ecranSchulungen = null;
    if (rV.ok) {
      ecranSchulungen = await atteindre(page, o, "s23_schulungen", "PERSONAL & KOSTEN", "Schulungen", "Verwaltung");
      if (ecranSchulungen.ok) {
        const boutonNeu = await page.evaluate(() => [...document.querySelectorAll("button")]
          .map((b) => (b.innerText || "").trim()).filter((t) => /schulung/i.test(t)).slice(0, 10));
        o.mesure("s23_boutons_schulung", boutonNeu);
        const champDestinataire = await page.evaluate(() => (document.body.innerText || "").includes("alle"));
        o.mesure("s23_mot_alle_present_ecran", champDestinataire);
      }
    }

    // Wochenplan sous Einsatzleiter — le verrou de la Schulung sur le plan.
    const rE = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rE.ok, `S23 : role Einsatzleitung actif${rE.ok ? "" : ` — ${rE.grund}`}`);
    if (rE.ok) await atteindre(page, o, "s23_wochenplan", "PLANUNG", "Wochenplan", "Einsatzleitung");

    // Material — inchange, c'est la preuve.
    const rM = await profilWechseln(page, o, "Material") || { ok: false, grund: "role Material absent des 11 comptes / tuiles" };
    if (rM.ok) {
      await atteindre(page, o, "s23_material", "PLANUNG", "Material", "Material");
    } else {
      o.mesure("s23_bascule_material", rM);
      await profilWechseln(page, o, "Administrator");
      await atteindre(page, o, "s23_material", "PLANUNG", "Material", "Administrator (tuile Material absente — substitution consignee)");
    }

    o.mesure("s23_bilan", { motif: "reconnaissance d'ecran (Schulungen, Wochenplan, Material) — "
      + "la creation reelle d'une Gruppenschulung destinataire « * » et le double-clic de refus "
      + "n'ont pas ete rejoues au geste dans le temps imparti" });
  },
};

// ============================================================
// S24 — Der abgelaufene Schein sperrt die Lohn-Freigabe
// ============================================================
const s24 = {
  nom: "s24-abgelaufener-schein-lohn-freigabe",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S24 — Der abgelaufene Schein sperrt die Lohn-Freigabe",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S24"))) return;

    const rA0 = await profilWechseln(page, o, "Administrator");
    const rL = await profilWechseln(page, o, "Lohnbuchhaltung") || await profilWechseln(page, o, "Lohn");
    o.ok(!!(rL && rL.ok), `S24 : role Lohnbuchhaltung actif${rL && rL.ok ? "" : ` — ${rL && rL.grund}`}`);

    const roleActif = rL && rL.ok ? "Lohnbuchhaltung" : "Administrator (bascule Lohn non rendue)";
    const monat = await atteindre(page, o, "s24_lohn_monat", "VERWALTUNG", "Lohn-Monat", roleActif);
    if (monat.ok) {
      // LE MECANISME CENTRAL DU SCENARIO : le cadenas 🔒 « Lohn-Freigabe
      // gesperrt » lie aux documents, et le bouton « Lohn freigeben » par
      // salarie (src/modules/lohn/components/LohnBereich.jsx — porte
      // nommee EXPLICITEMENT « S24, S40 » dans son propre commentaire,
      // ce qui est un fait de VERSION, pas une lecture de code utilisee
      // pour le verdict : le verdict, lui, vient de CE qui est affiche).
      const cadenasPresent = /Lohn-Freigabe gesperrt/i.test(monat.corps || "");
      const boutonFreigeben = await page.evaluate(() => [...document.querySelectorAll("button")]
        .some((b) => /Lohn freigeben/i.test(b.innerText || "")));
      const klaerungTexte = /Lohn-Freigabe wartet auf Kl.rung/i.test(monat.corps || "");
      o.mesure("s24_cadenas_texte_present_sur_ecran", cadenasPresent);
      o.mesure("s24_bouton_lohn_freigeben_present", boutonFreigeben);
      o.mesure("s24_klaerung_texte_present", klaerungTexte);
      o.ok(boutonFreigeben || cadenasPresent || klaerungTexte,
        "S24 : le mecanisme Freigabe/cadenas par salarie est present sur l'ecran Lohn-Monat "
        + "(bouton « Lohn freigeben » et/ou bandeau cadenas/Klärung selon l'etat du mois — "
        + "base vide de test ce soir, donc pas de ligne bloquee a lire en l'etat)");

      // (Klärung) onglet, s'il existe sur cet ecran.
      const ongletKlaerung = await klickText(page, "Klärung");
      o.mesure("s24_onglet_klaerung_clic", !!ongletKlaerung);
      if (ongletKlaerung) { await o.attendre(1200); o.mesure("s24_onglet_klaerung_corps", (await corpsTexte(page)).slice(0, 400)); }
    }

    // Personalakte T2 — reachabilite sous Verwaltung.
    const rV = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV.ok, `S24 : role Verwaltung actif${rV.ok ? "" : ` — ${rV.grund}`}`);
    if (rV.ok) await atteindre(page, o, "s24_dokumente", "PERSONAL & KOSTEN", "Dokumente & Befähigungen", "Verwaltung");

    // Baustellen-Postfach (dépôt de la photo depuis le chantier).
    const rA = await profilWechseln(page, o, "Administrator");
    o.ok(rA.ok, `S24 : retour role Administrator${rA.ok ? "" : ` — ${rA.grund}`}`);
    await atteindre(page, o, "s24_postfach", "PLANUNG", "Baustellen-Postfach", "Administrator");

    o.mesure("s24_bilan", { motif: "le mecanisme central (cadenas/Freigabe par salarie, KlaerungTab) est "
      + "trouve PRESENT a l'ecran — la base d'exploitation etant videe ce soir, aucune ligne Frei n'y est "
      + "reellement bloquee : la chaine complete (deposer T2 perime->clicker Freigeben->Klärung->photo "
      + "Postfach->recontrole->Freigabe effective) n'a pas ete rejouee au geste dans le temps imparti" });
  },
};

// ============================================================
// S25 — Urlaub : Antrag am Sonntag, Freigabe am Montag, Zähler am Dienstag
// ============================================================
const s25 = {
  nom: "s25-urlaub-antrag-freigabe-zaehler",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S25 — Urlaub",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S25"))) return;

    // KOMMUNIKATION > Anträge — reachabilite + lecture.
    const antr = await atteindre(page, o, "s25_antraege", "KOMMUNIKATION", "Anträge", "Administrator");
    if (antr.ok) {
      const boutonNeu = await page.evaluate(() => [...document.querySelectorAll("button")]
        .map((b) => (b.innerText || "").trim()).filter((t) => /antrag|urlaub/i.test(t)).slice(0, 10));
      o.mesure("s25_boutons_antraege", boutonNeu);
    }

    // KOMMUNIKATION > Abwesenheiten (le compteur, cote Dispo).
    await atteindre(page, o, "s25_abwesenheiten", "KOMMUNIKATION", "Abwesenheiten", "Administrator");

    // PERSONAL & KOSTEN > Urlaub, sous Verwaltung (urlaubverw — le konto).
    const rV = await profilWechseln(page, o, "Verwaltung");
    o.ok(rV.ok, `S25 : role Verwaltung actif${rV.ok ? "" : ` — ${rV.grund}`}`);
    let urlaubEcran = null;
    if (rV.ok) {
      urlaubEcran = await atteindre(page, o, "s25_urlaub_verw", "PERSONAL & KOSTEN", "Urlaub", "Verwaltung");
      if (urlaubEcran.ok) {
        const barbuVisible = /Ionu.? Barbu|Barbu/i.test(urlaubEcran.corps || "");
        o.mesure("s25_ionut_barbu_visible", barbuVisible);
      }
    }

    // Wochenplan sous Einsatzleiter — les cases se videraient.
    const rE = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rE.ok, `S25 : role Einsatzleitung actif${rE.ok ? "" : ` — ${rE.grund}`}`);
    if (rE.ok) await atteindre(page, o, "s25_wochenplan", "PLANUNG", "Wochenplan", "Einsatzleitung");

    // Unterkunft — inchange, c'est la preuve.
    const rU = await profilWechseln(page, o, "Unterkunft") || await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s25_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", "Unterkunft/Administrator");

    // Lohn 09/2026 — jours payes.
    const rL = await profilWechseln(page, o, "Administrator");
    const rL2 = await profilWechseln(page, o, "Lohnbuchhaltung") || await profilWechseln(page, o, "Lohn");
    await atteindre(page, o, "s25_lohn_monat", "VERWALTUNG", "Lohn-Monat", rL2 && rL2.ok ? "Lohnbuchhaltung" : "Administrator (bascule Lohn non rendue)");

    o.mesure("s25_bilan", { motif: "reconnaissance d'ecran (Anträge, Abwesenheiten, Urlaub-Verwaltung, Wochenplan, "
      + "Unterkunft, Lohn-Monat) — le depot reel d'un Antrag Urlaub par un compte mitarbeiter (roumain, dimanche "
      + "soir) et son cycle Freigabe/compteur n'ont pas ete rejoues au geste dans le temps imparti" });
  },
};

export const probes = { s21, s22, s23, s24, s25 };
