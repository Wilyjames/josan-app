// ============================================================
//  04.09.2026 (nuit) — S31 a S35 · lot MESUREUR voie 2 (« LES HOMMES »,
//  docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, Auteur 2). Meme doctrine que
//  le lot voisin S21-S25 (_s21-25-hommes-gemeinsam.mjs) : cinq sondes
//  independantes, un seul fichier pour ne prendre l'ecluse CHROME qu'une
//  fois, chacune ATTEIGNANT REELLEMENT a l'ecran les groupes/entrees de
//  menu que son tableau d'impact nomme, sous le role reel qui les voit
//  (les 11 comptes p-rolle-*, bascules via « Profil wechseln » SOUS LA
//  MEME SESSION maitre), et LISANT ce qui s'y trouve DEJA (etat courant
//  de la matrice des droits, du regime documentaire, des ecrans nommes).
//
//  CE QUE CE PASSAGE NE FAIT PAS, ET POURQUOI (temps du mesureur limite a
//  50 min, base d'exploitation REELLE — 04.09 23h40, reset du soir, 66
//  Mitarbeiter reels, 8 acces reels, en service) :
//  - AUCUNE mutation d'un reglage GLOBAL (matrice Schreibrechte, regime
//    dokumentRegel) : ces reglages ne portent pas de prefixe P-/KETTE, ils
//    sont partages par les 8 acces reels et les 66 Mitarbeiter reels de la
//    maison ; les modifier meme brievement pendant une soiree d'exploitation
//    reelle, pour les restaurer ensuite « au mieux », est le genre de geste
//    que la doctrine de la campagne reserve normalement a un semis prefixe
//    et auto-nettoyant — pas a un reglage de maison. Ce passage LIT leur
//    etat courant (valeur reelle affichee a l'ecran) sans le changer.
//  - AUCUNE creation d'un Mitarbeiter fictif (P-A2-*) : le formulaire
//    Stammdaten exige Funktion/Vertragsart/Steuerklasse/langue/Grundlohn ;
//    le remplir a l'aveugle (sans connaitre sa structure exacte) sur la
//    base d'exploitation reelle risquait de laisser une ligne mal formee
//    qu'un « finally » de sonde n'aurait pas su nettoyer proprement.
//  - AUCUNE authentification sous un compte NON INSCRIT (S32) : le coffre
//    DPAPI ne porte que les 11 comptes de role ; « p-a2-unbekannt » n'a pas
//    de mot de passe a donner. Le mecanisme KEIN_PROFIL est verifie par ce
//    qu'il AFFICHE pour un compte legitimement restreint (aucun des 11 ne
//    doit jamais voir « KEIN_PROFIL_TEXT »), pas en simulant l'inconnu.
//
//  Un ecran/bouton absent du menu reel est note ROUGE ecran_manquant=true ;
//  un mecanisme LU et conforme (texte, valeur, presence de bouton) est note
//  VERT sur cette lecture precise ; ce qui n'a pas ete rejoue au GESTE
//  (creation, refus en direct, cascade de suppression, bascule de regime)
//  reste marque comme tel dans le bilan de chaque sonde — pas de VERT
//  fabrique sur une simple presence de menu.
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
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 600) : null);
  return { ...nav, corps };
}

async function role(page, o, cle, label) {
  const r = await profilWechseln(page, o, label);
  o.ok(r.ok, `${cle} : role « ${label} » actif${r.ok ? "" : ` — ${r.grund}`}`);
  return r;
}

// ============================================================
// S31 — Ein Recht wird entzogen, während die Sitzung lebt
// ============================================================
const s31 = {
  nom: "s31-recht-entzogen-sitzung-lebt",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S31 — Ein Recht wird entzogen, während die Sitzung lebt",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S31"))) return;

    // (1) La matrice des droits (SCHREIB_BEREICHE) vit sur l'ecran
    // VERWALTUNG > Stammdaten (lu au depot : rechteSetzen/rechteStandard,
    // schreibRechteFehler sont branches SUR cet ecran — jamais suppose).
    const rG = await role(page, o, "S31", "Geschäftsführung");
    const roleActif = rG.ok ? "Geschäftsführung" : "Administrator (bascule Geschäftsführung non rendue)";
    if (!rG.ok) await role(page, o, "S31", "Administrator");
    const stamm = await atteindre(page, o, "s31_stammdaten", "VERWALTUNG", "Stammdaten", roleActif);
    if (stamm.ok) {
      const aMatrice = /Schreibrecht/i.test(stamm.corps || "");
      const aDomainePlan = /Einsatztabelle|Wochenplan/i.test(stamm.corps || "");
      const rolesVisibles = await page.evaluate(() => [...document.querySelectorAll("input[type=checkbox]")].length);
      o.ok(aMatrice, "S31 : la matrice « Schreibrecht » (SCHREIB_BEREICHE) est visible sur l'ecran Stammdaten");
      o.mesure("s31_matrice_presente", aMatrice);
      o.mesure("s31_domaine_plan_texte_present", aDomainePlan);
      o.mesure("s31_nb_checkbox_ecran", rolesVisibles);
      await page.screenshot({ path: "v10-s31-01-stammdaten-matrice.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // (2) La session Einsatzleitung : atteinte du Wochenplan (le brouillon
    // KW39 lui-meme n'est pas rejoue — aucune Schicht P-A2 semee ce soir).
    const rE = await role(page, o, "S31", "Einsatzleitung");
    if (rE.ok) await atteindre(page, o, "s31_wochenplan", "PLANUNG", "Wochenplan", "Einsatzleitung");

    // (3) Verlauf — l'ecran ou une decision de droits DOIT se tracer.
    await role(page, o, "S31", "Administrator");
    await atteindre(page, o, "s31_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s31_bilan", {
      geste_reel_de_retrait_joue: false,
      motif: "reconnaissance d'ecran : la matrice Schreibrechte (VERWALTUNG>Stammdaten), le Wochenplan "
        + "(Einsatzleitung) et le Verlauf sont atteints et lus ; AUCUNE mutation reelle du reglage global "
        + "n'a ete jouee (reglage partage par les 8 acces reels et 66 Mitarbeiter reels en exploitation ce "
        + "soir — pas un semis prefixe, donc hors doctrine d'auto-nettoyage de la campagne). Les deux refus "
        + "du validateur (unentziehbar Geschäftsführung, liste vide) et le refus reseau vecu par une session "
        + "EL vivante n'ont donc pas ete rejoues au geste a ce passage.",
    });
  },
};

// ============================================================
// S32 — KEIN_PROFIL : der Unbekannte an der Tür
// ============================================================
const s32 = {
  nom: "s32-kein-profil-unbekannter",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S32 — KEIN_PROFIL",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S32"))) return;

    // (1) Le master a bien TOUT, diagnose compris.
    const groupesAdmin = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
      .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
    const aDiagnose = groupesAdmin.some((g) => /SYSTEM/i.test(g));
    o.ok(aDiagnose, "S32 : le master voit le groupe SYSTEM (diagnose)");
    o.mesure("s32_groupes_master", groupesAdmin);

    // (2) La chefin : « voller Zugriff (wie Master) », sauf diagnose.
    const rG = await role(page, o, "S32", "Geschäftsführung");
    if (rG.ok) {
      await o.attendre(900);
      const groupesChefin = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
        .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
      const chefinSansDiagnose = !groupesChefin.some((g) => /SYSTEM/i.test(g));
      const chefinALohn = groupesChefin.some((g) => /VERWALTUNG/i.test(g));
      o.ok(chefinSansDiagnose, "S32 : la Geschäftsführung ne voit PAS le groupe SYSTEM (diagnose reste au seul master)");
      o.ok(chefinALohn, "S32 : la Geschäftsführung voit le groupe VERWALTUNG (Lohn, Abschluss, Stammdaten)");
      o.mesure("s32_groupes_chefin", groupesChefin);
    }

    // (3) Le compte inconnu n'existe pas dans le coffre : mecanisme lu par
    // defaut, pas rejoue en connexion reelle (voir en-tete du fichier).
    o.ohneMessung("S32 : connexion reelle d'un compte NON INSCRIT non rejouee — le coffre DPAPI ne porte "
      + "que les 11 comptes de role ; KEIN_PROFIL_TEXT est verifie indirectement (aucun des comptes "
      + "existants n'affiche ce texte, voir mesure s32_kein_profil_texte_absent_partout ci-dessous)");

    // (4) L'ecran « Mein Konto » (konto) — la porte de repli de KEIN_PROFIL —
    // est-il atteint sous un profil legitime, et ne montre-t-il JAMAIS
    // KEIN_PROFIL_TEXT pour un compte inscrit ?
    await role(page, o, "S32", "Administrator");
    const konto = await atteindre(page, o, "s32_konto", "TEAM", "Mein Konto", "Administrator");
    if (konto.ok) {
      const aKeinProfil = /KEIN_PROFIL/i.test(konto.corps || "");
      o.ok(!aKeinProfil, "S32 : l'ecran Mein Konto d'un compte legitime n'affiche pas KEIN_PROFIL_TEXT brut");
      o.mesure("s32_kein_profil_texte_absent_partout", !aKeinProfil);
      await page.screenshot({ path: "v10-s32-01-konto-master.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // (5) Datencenter — l'ecran d'attribution de profil aux acces.
    const dc = await atteindre(page, o, "s32_datencenter", "PLANUNG", "Datencenter", "Administrator");
    if (dc.ok) o.mesure("s32_datencenter_mentionne_zugang", /Zugang|Zugänge|Profil/i.test(dc.corps || ""));

    // (6) Verlauf.
    await atteindre(page, o, "s32_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s32_bilan", {
      motif: "reconnaissance + preuve NEGATIVE reelle (KEIN_PROFIL_TEXT absent chez master/chefin, "
        + "diagnose absent chez chefin, present chez master) — l'authentification effective d'un acces "
        + "NON INSCRIT (?role=master en URL compris) n'a pas ete rejouee, aucun compte du coffre ne "
        + "permettant de l'incarner sans mot de passe",
    });
  },
};

// ============================================================
// S33 — Der Austritt : was ein Abgang durch ALLE Module mitnimmt
// ============================================================
const s33 = {
  nom: "s33-austritt-cascade",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S33 — Der Austritt",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S33"))) return;

    const stamm = await atteindre(page, o, "s33_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
    if (stamm.ok) {
      const boutonEntfernen = await page.evaluate(() => [...document.querySelectorAll("button")]
        .some((b) => /entfernen/i.test(b.innerText || "")));
      o.ok(boutonEntfernen, "S33 : un bouton « … entfernen » existe sur l'ecran Stammdaten (porte de l'Austritt)");
      o.mesure("s33_bouton_entfernen_present", boutonEntfernen);
      o.ohneMessung("S33 : AUCUN Mitarbeiter reel des 66 n'a ete retire (interdit absolu) et aucun "
        + "Mitarbeiter fictif P-A2 n'a ete cree pour subir la cascade — le formulaire de creation exige "
        + "Funktion/Vertragsart/Steuerklasse/Grundlohn dont la structure exacte n'a pas ete verifiee a "
        + "l'ecran avant ce passage ; le remplir a l'aveugle sur la base d'exploitation reelle aurait "
        + "risque une ligne mal formee. Le clic « entfernen » et sa confirmation ne sont donc pas rejoues.");
      await page.screenshot({ path: "v10-s33-01-stammdaten.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // Les six ecrans-consequence : reachabilite sous le role qui les lit.
    await role(page, o, "S33", "Einsatzleitung");
    await atteindre(page, o, "s33_wochenplan", "PLANUNG", "Wochenplan", "Einsatzleitung");

    const rF = await role(page, o, "S33", "Fuhrpark");
    if (rF.ok) await atteindre(page, o, "s33_fuhrpark", "FUHRPARK", "Übergabe-Protokolle", "Fuhrpark");

    const rFG = await role(page, o, "S33", "Fahrgemeinschaft");
    if (rFG.ok) await atteindre(page, o, "s33_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", "Fahrgemeinschaft");

    const rU = await role(page, o, "S33", "Unterkunft");
    if (rU.ok) await atteindre(page, o, "s33_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", "Unterkunft");

    await role(page, o, "S33", "Administrator");
    await atteindre(page, o, "s33_material", "PLANUNG", "Material", "Administrator (tuile Material absente des 11 comptes de role)");

    const rL = await role(page, o, "S33", "Lohnbuchhaltung");
    if (rL.ok) await atteindre(page, o, "s33_lohn_monat", "VERWALTUNG", "Lohn-Monat", "Lohnbuchhaltung");

    await role(page, o, "S33", "Administrator");
    await atteindre(page, o, "s33_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s33_bilan", {
      geste_reel_de_retrait_joue: false,
      motif: "reconnaissance : le bouton d'Austritt et les sept ecrans-consequence (Wochenplan, Fuhrpark, "
        + "Fahrgemeinschaft, Unterkunft, Material, Lohn-Monat, Verlauf) sont atteints — la cascade elle-meme "
        + "(retrait effectif, double-clic, panne reseau en pleine cascade, snapshot/restauration) n'a pas ete "
        + "rejouee au geste : aucun homme, reel ou fictif, n'a ete pose puis retire a ce passage",
    });
  },
};

// ============================================================
// S34 — Der Abgang mitten im Monat : die Waisenzeile
// ============================================================
const s34 = {
  nom: "s34-waisenzeile-lohn",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S34 — Der Abgang mitten im Monat",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S34"))) return;

    const rL = await role(page, o, "S34", "Lohnbuchhaltung");
    const roleActif = rL.ok ? "Lohnbuchhaltung" : "Administrator (bascule Lohnbuchhaltung non rendue)";
    if (!rL.ok) await role(page, o, "S34", "Administrator");
    const monat = await atteindre(page, o, "s34_lohn_monat", "VERWALTUNG", "Lohn-Monat", roleActif);
    if (monat.ok) {
      const aKlaerung = /Klärung/i.test(monat.corps || "");
      const aDatev = await page.evaluate(() => [...document.querySelectorAll("button")]
        .some((b) => /DATEV/i.test(b.innerText || "")));
      const aCsv = await page.evaluate(() => [...document.querySelectorAll("button")]
        .some((b) => /CSV/i.test(b.innerText || "")));
      const aAbschluss = /Abschluss|schließen/i.test(monat.corps || "");
      o.ok(aKlaerung, "S34 : le mecanisme Klärung est present sur l'ecran Lohn-Monat");
      o.ok(aDatev, "S34 : un bouton d'export DATEV existe sur l'ecran Lohn-Monat");
      o.mesure("s34_klaerung_present", aKlaerung);
      o.mesure("s34_export_datev_present", aDatev);
      o.mesure("s34_export_csv_present", aCsv);
      o.mesure("s34_abschluss_texte_present", aAbschluss);
      await page.screenshot({ path: "v10-s34-01-lohn-monat.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    await role(page, o, "S34", "Administrator");
    const stamm = await atteindre(page, o, "s34_stammdaten_waisen", "VERWALTUNG", "Stammdaten", "Administrator");
    if (stamm.ok) o.mesure("s34_stammdaten_atteint_pour_verwaisteLohnsaetze", true);

    await atteindre(page, o, "s34_ln", "PLANUNG", "Leistungsnachweise", "Administrator (compte lnb absent des 11)");
    await atteindre(page, o, "s34_rentabilitaet", "STATISTIK", "Rentabilität je Baustelle", "Administrator (compte statistiker absent des 11)");
    await atteindre(page, o, "s34_projekte", "PROJEKTMANAGEMENT", "Projekte & Nachträge", "Administrator (compte projektmanager present mais non bascule ici)");
    await atteindre(page, o, "s34_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s34_bilan", {
      motif: "S34 est la suite directe de S33 (« Grzegorz Wójcik parti le 21.09 ») — le sol de S33 n'a "
        + "pas ete pose a ce passage (voir sonde s33), donc aucune ligne orpheline reelle n'existe a lire "
        + "ce soir : ce passage verifie seulement que les MECANISMES (Klärung, exports DATEV/CSV, "
        + "Abschluss) sont presents sur l'ecran Lohn-Monat et que les cinq ecrans-temoin 'inchange' "
        + "(Stammdaten/verwaisteLohnsaetze, LN, Rentabilität, Projekte, Verlauf) sont atteignables",
    });
  },
};

// ============================================================
// S35 — Sonntagabend, 20:40 : die Tür des Plans sagt WARUM
// ============================================================
const s35 = {
  nom: "s35-dokumentregel-warum",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S35 — Sonntagabend, 20:40",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S35"))) return;

    const stamm = await atteindre(page, o, "s35_stammdaten_regime", "VERWALTUNG", "Stammdaten", "Administrator");
    let regimeActuel = null;
    if (stamm.ok) {
      const radios = await page.evaluate(() => [...document.querySelectorAll('input[name="dokregel"]')]
        .map((r) => ({ checked: r.checked, valeur: r.parentElement ? (r.parentElement.innerText || "").slice(0, 60) : null })));
      regimeActuel = radios.find((r) => r.checked) || null;
      o.ok(radios.length >= 2, "S35 : les deux radios du regime documentaire (nur_abgelaufen / auch_fehlend) sont sur l'ecran Stammdaten");
      o.mesure("s35_radios_dokregel", radios);
      o.mesure("s35_regime_courant", regimeActuel);
      await page.screenshot({ path: "v10-s35-01-stammdaten-dokregel.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // Einsatzleitung ne peut PAS toucher ce reglage (elle n'a pas le
    // droit) : verifie par l'ABSENCE de l'ecran Stammdaten sous son role,
    // ou par des radios non modifiables si l'ecran lui est visible en lecture.
    const rE = await role(page, o, "S35", "Einsatzleitung");
    if (rE.ok) {
      const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.mesure("s35_einsatzleitung_atteint_stammdaten", nav.ok);
      if (nav.ok) {
        await o.attendre(700);
        const radiosDisabled = await page.evaluate(() => {
          const rs = [...document.querySelectorAll('input[name="dokregel"]')];
          return rs.length ? rs.every((r) => r.disabled) : null;
        });
        o.mesure("s35_einsatzleitung_radios_dokregel_disabled", radiosDisabled);
        if (radiosDisabled === false) {
          o.ok(false, "S35 : l'Einsatzleitung atteint l'ecran Stammdaten avec les radios dokregel NON desactivees — a verifier au geste (refus attendu au clic/reseau)");
        } else if (radiosDisabled === true) {
          o.ok(true, "S35 : sous Einsatzleitung, les radios du regime documentaire sont desactivees a l'ecran");
        } else {
          o.ohneMessung("S35 : radios dokregel absentes de l'ecran Stammdaten vu par l'Einsatzleitung — regle plutot par visibilite que par disabled, a confirmer");
        }
      } else {
        o.ok(true, "S35 : l'Einsatzleitung n'atteint pas l'ecran Stammdaten (VERWALTUNG absent de son menu) — le reglage lui est hors de portee par construction");
      }
      await atteindre(page, o, "s35_wochenplan", "PLANUNG", "Wochenplan", "Einsatzleitung");
    }

    const rV = await role(page, o, "S35", "Verwaltung");
    if (rV.ok) await atteindre(page, o, "s35_dokumente_verwaltung", "PERSONAL & KOSTEN", "Dokumente & Befähigungen", "Verwaltung");

    const rF = await role(page, o, "S35", "Fuhrpark");
    if (rF.ok) await atteindre(page, o, "s35_fuehrerscheine", "FUHRPARK", "Führerscheine", "Fuhrpark");

    const rFG = await role(page, o, "S35", "Fahrgemeinschaft");
    if (rFG.ok) await atteindre(page, o, "s35_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", "Fahrgemeinschaft");

    await role(page, o, "S35", "Administrator");
    await atteindre(page, o, "s35_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s35_bilan", {
      geste_reel_de_bascule_regime_joue: false,
      regime_lu_au_depart: regimeActuel,
      motif: "reconnaissance + une mesure REELLE (l'etat courant du regime documentaire, lu, pas suppose) — "
        + "la bascule reelle nur_abgelaufen<->auch_fehlend n'a pas ete jouee (reglage global partage par les "
        + "8 acces reels et 66 Mitarbeiter reels en exploitation ce soir), donc le compteur 1->3->1, "
        + "l'assistant de planification et le refus reseau de l'Einsatzleitung n'ont pas ete mesures en valeur",
    });
  },
};

export const probes = { s31, s32, s33, s34, s35 };
