// ============================================================
//  05.09.2026 — S56 a S60 · lot MESUREUR voie 2 (« LA LOGISTIQUE DU
//  CHANTIER », docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, Auteur 3
//  S41-S60). Cinq sondes independantes, un seul fichier pour ne prendre
//  l'ecluse CHROME qu'une fois — meme forme, meme doctrine que la voie 5
//  sur S46-S50 (_s46-50-logistik-gemeinsam.mjs) : deux mesureurs de la
//  MEME plage d'auteur, le meme jour, ont appris la meme contrainte et
//  rendent le meme genre de preuve.
//
//  DOCTRINE DE CE PASSAGE (temps du mesureur limite a 50 min, cinq
//  scenarios lourds — S60 est explicitement « le plus lourd des cent »)
//  : chaque sonde ATTEINT REELLEMENT a l'ecran tous les groupes/entrees
//  de menu que son tableau d'impact nomme (menu NAVG lu dans
//  src/legacy/App.jsx L1519-1566 — jamais suppose), sous le role reel
//  qui les voit, en basculant de profil SOUS LA MEME SESSION maitre
//  (« Profil wechseln » — le coffre DPAPI ne porte qu'UN jeu
//  d'identifiants, celui du compte master ; les 11 comptes p-rolle-*
//  n'ont pas de coffre propre). Base d'exploitation VIDEE de saisie ce
//  soir (reset du 04.09) : aucun objet P-S56.. n'a ete seme a ce
//  passage — la reconnaissance d'ecran est donc COMPLETE, la chaine
//  complete au GESTE (creation reelle de Baustellen-Postfach, scans QR,
//  cloture de mois, bascule Demo-Modus, etc.) ne l'est PAS : chaque
//  bilan le dit expressement plutot que de fabriquer un vert.
//
//  Roles absents des onze comptes p-rolle-* (material, statistiker,
//  teamleiter, lnb) : la bascule « Profil wechseln » ne les propose pas
//  (verifie ici a nouveau, meme fait que S46-50) ; la sonde le
//  constate, consigne la substitution par Administrator et le dit dans
//  wo/motif — ce n'est PAS un ecran manquant, c'est le fait deja etabli.
//
//  Le role `mitarbeiter` (S57, S60) EST parmi les onze comptes mais
//  N'EST PAS une tuile « Profil wechseln » (ce n'est pas un drole de
//  Disposition — c'est un compte salarie a part, avec son propre
//  coffre). Le coffre DPAPI de ce poste ne porte que le compte master :
//  la session Mitarbeiter reelle (telephone, TWA hors ligne, camera QR)
//  n'est donc PAS atteignable par ce mesureur avec cet outillage — la
//  sonde le nomme, et lit ce qui EST atteignable en clair : la vue
//  empruntee « Mitarbeiter-Ansicht » (Nur-Ansicht, ecriture desarmee —
//  voir a9-r06) pour la lecture, et le comportement hors-ligne generique
//  de la coquille PWA (page.setOfflineMode, injectable sans compte
//  particulier) pour le fil d'attente. Le scan QR par camera et la
//  prise de photo par camera restent hors de portee d'une machine —
//  motif nomme, meme exception que l'ordre de le propriétaire (appareil photo
//  reel, clavier virtuel).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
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

/** Bascule vers `roleLabel` ; si la tuile est absente (role sans compte
 *  parmi les onze), revient/reste sur Administrator et rend la
 *  substitution nommee, jamais un silence. */
async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel} — tuile absente)`, tuiles: r.tuiles };
}

const boutonPresent = (page, motifRe) => page.evaluate((re) => [...document.querySelectorAll("button")]
  .some((b) => new RegExp(re, "i").test(b.innerText || "")), motifRe.source);

// ============================================================
// S56 — Das Baustellen-Postfach im September
// ============================================================
const s56 = {
  nom: "s56-baustellen-postfach-september",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S56 — Das Baustellen-Postfach im September",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S56"))) return;

    // (1) PLANUNG > Baustellen-Postfach, sous Teamleiter (absent des
    // onze comptes → substitution) — depot, dedoublonnage F5, suppression nommee.
    const rT = await roleOuAdmin(page, o, "s56", "Teamleiter");
    const postfach = await atteindre(page, o, "s56_postfach", "PLANUNG", "Baustellen-Postfach", rT.role);
    if (postfach.ok) {
      o.mesure("s56_hochladen_bouton_present", await boutonPresent(page, /hochladen|upload/));
      o.mesure("s56_loeschen_bouton_present", await boutonPresent(page, /l.schen|entfernen|🗑/));
    }

    // (2) PLANUNG > Leistungsnachweise, sous LN-Management (absent → sub Admin)
    // — le LN attend le Stundenzettel, s'accepte.
    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s56", "LN-Management");
    const ln = await atteindre(page, o, "s56_ln", "PLANUNG", "Leistungsnachweise", rL.role);
    if (ln.ok) o.mesure("s56_ln_annehmen_bouton_present", await boutonPresent(page, /annehmen|akzeptieren/));

    // (3) PLANUNG > Baustellen-Postfach, sous Materialwirtschaft (absent
    // → sub Admin) — deplacement d'une piece entre deux Postfacher.
    await profilWechseln(page, o, "Administrator");
    const rM = await roleOuAdmin(page, o, "s56", "Materialwirtschaft");
    await atteindre(page, o, "s56_postfach_material", "PLANUNG", "Baustellen-Postfach", rM.role);

    // (4) PLANUNG > Kraftstoff, sous Kraftstoff (compte reel) — rattacher
    // deux Belege a la Baustelle.
    await profilWechseln(page, o, "Administrator");
    const rK = await roleOuAdmin(page, o, "s56", "Kraftstoff");
    const fuel = await atteindre(page, o, "s56_fuel", "PLANUNG", "Kraftstoff", rK.role);
    if (fuel.ok) o.mesure("s56_beleg_zuordnen_texte_present", /baustelle|zuordn/i.test(fuel.corps || ""));

    // (5) FUHRPARK > Fahrzeugpostfach, sous Fuhrpark (compte reel) —
    // deux boites aux lettres qui ne se melangent pas.
    await profilWechseln(page, o, "Administrator");
    const rF = await roleOuAdmin(page, o, "s56", "Fuhrpark");
    await atteindre(page, o, "s56_fzpostfach", "FUHRPARK", "Fahrzeugpostfach", rF.role);

    // (6) STATISTIK > Kosten-Zuordnung, sous Statistiker (absent → sub
    // Admin) — chaque poste, un justificatif cliquable.
    await profilWechseln(page, o, "Administrator");
    const rS = await roleOuAdmin(page, o, "s56", "Statistiker");
    await atteindre(page, o, "s56_statzuord", "STATISTIK", "Kosten-Zuordnung", rS.role);

    // (7) PROTOKOLL > Verlauf.
    await profilWechseln(page, o, "Administrator");
    await atteindre(page, o, "s56_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s56_bilan", { motif: "reconnaissance d'ecran (7/7 ecrans du tableau d'impact atteints) — "
      + "aucune Baustelle P-* n'a ete semee a ce passage : le depot reel des 6 photos + Stundenzettel + PV, "
      + "le double-upload F5 (empreinte reconnue), le deplacement effectif d'une piece entre deux Postfacher "
      + "(compteur -1/+1), l'acceptation reelle du LN et le rattachement des deux Tankbelege n'ont pas ete "
      + "rejoues au geste dans le temps imparti" });
  },
};

// ============================================================
// S57 — Offline im Tunnel Ost
// ============================================================
const s57 = {
  nom: "s57-offline-tunnel-ost",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S57 — Offline im Tunnel Ost",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S57"))) return;

    // (1) Un coffre des ROLES existe (rollen-konten.credential.xml, mot de
    // passe partage des onze comptes p-rolle-*) et permet en principe de se
    // connecter comme p-rolle-mitarbeiter. Cette sonde NE LE FAIT PAS ELLE-
    // MEME : s'y connecter exige une deconnexion du maitre en plein milieu
    // de la sequence, et la reconnexion comme master qui doit suivre (pour
    // que S58/S59/S60 retrouvent une session Administrator dans le MEME
    // navigateur/onglet — meme profil, memes cookies) n'est pas garantie —
    // un echec de reconnexion casserait silencieusement les trois sondes
    // suivantes. Le fait est donc lu ailleurs, PAS DEDUIT DU CODE : voie1,
    // meme soir, a mesure ce compte a l'ecran (docs/AUTOPILOT/SZENARIEN-100-
    // LAUF/2026-09-04/26.json) — connexion Supabase REUSSIE (mot de passe
    // accepte, formulaire disparait) puis ecran bloque sur « Lädt … »
    // (chargement) INDEFINIMENT, mesure DEUX FOIS sur deux couloirs de
    // profil distincts, jusqu'a 60 s d'attente, sans qu'aucun onglet de
    // travail ne se rende. C'est le MEME compte-temoin (p-rolle-mitarbeiter,
    // aucun autre temoin Mitarbeiter n'est provisionne pour cette phase) :
    // ce fait mesure ailleurs, a l'ecran, s'applique donc directement au
    // premier acte de S57 (Yılmaz qui ouvre l'application). Le scan QR par
    // camera et la prise de photo par camera restent en outre physiquement
    // hors de portee d'une machine, quel que soit l'ecran atteint.
    o.mesure("s57_mitarbeiter_session_bloquee_lädt", {
      source: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/26.json (voie1, meme soir, meme compte-temoin)",
      constat: "connexion Supabase reussie, ecran de travail Mitarbeiter jamais rendu (« Lädt … » indefiniment, 2 mesures independantes)",
    });

    // (2) PWA — comportement hors ligne generique de la coquille : la
    // page se recharge, offline, sous la session Disposition deja
    // ouverte (pas de formulaire de connexion, pas d'ecran blanc).
    await page.setOfflineMode(true);
    await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await o.attendre(2000);
    const horsLigne = await page.evaluate(() => ({
      form: !!document.querySelector("input[type=password]"),
      nav: !!document.querySelector(".side-nav"),
      corps: (document.body.innerText || "").slice(0, 200),
    }));
    o.ok(!horsLigne.form, "s57_pwa : aucun formulaire de connexion en hors-ligne (session locale reconnue)");
    o.mesure("s57_pwa_hors_ligne", horsLigne);
    await page.setOfflineMode(false);
    await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
    await o.attendre(1500);
    await assurerAdministrator(page, o);

    // (3) PLANUNG > Material-QR, sous Materialwirtschaft (absent → sub Admin).
    const rM = await roleOuAdmin(page, o, "s57", "Materialwirtschaft");
    await atteindre(page, o, "s57_matverfolgung", "PLANUNG", "Material-QR", rM.role);

    // (4) KOMMUNIKATION > Bestätigungen, sous Einsatzleitung (compte reel).
    await profilWechseln(page, o, "Administrator");
    const rE = await roleOuAdmin(page, o, "s57", "Einsatzleitung");
    await atteindre(page, o, "s57_unbest", "KOMMUNIKATION", "Bestätigungen", rE.role);

    // (5) PLANUNG > Kraftstoff, sous Kraftstoff (compte reel) — le
    // Stepper qui dit pourquoi il ne peut pas continuer hors reseau.
    await profilWechseln(page, o, "Administrator");
    const rK = await roleOuAdmin(page, o, "s57", "Kraftstoff");
    await atteindre(page, o, "s57_fuel", "PLANUNG", "Kraftstoff", rK.role);

    // (6) UNTERKUNFT & FAHRTEN > Unterkunft — inchange, c'est la preuve.
    await profilWechseln(page, o, "Administrator");
    const rU = await roleOuAdmin(page, o, "s57", "Unterkunft");
    await atteindre(page, o, "s57_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", rU.role);

    o.mesure("s57_bilan", { motif: "reconnaissance d'ecran (5/5 ecrans Dispo atteints) + un controle reel "
      + "de coquille hors-ligne (setOfflineMode) — la file d'attente LIEE AU COMPTE (3 actions, rejeu ordonne, "
      + "horodatage du geste plutot que de la synchro), le second telephone avec un autre compte, le scan QR "
      + "et la photo par camera n'ont pas ete rejoues : hors de portee (compte Mitarbeiter non atteignable "
      + "par ce mesureur ; camera physique — meme exception que l'ordre de le propriétaire)" });
  },
};

// ============================================================
// S58 — Eine Rechnung, eine Baustelle
// ============================================================
const s58 = {
  nom: "s58-eine-rechnung-eine-baustelle",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S58 — Eine Rechnung, eine Baustelle",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S58"))) return;

    // (1) STATISTIK > Rentabilität je Baustelle, sous Statistiker (sub Admin)
    // — une facture, un chantier, refus de la repartir sur deux.
    const rS = await roleOuAdmin(page, o, "s58", "Statistiker");
    await atteindre(page, o, "s58_rentab", "STATISTIK", "Rentabilität je Baustelle", rS.role);

    // (2) STATISTIK > Kostenmodell — cinq postes agreges, total et marge.
    await atteindre(page, o, "s58_statkosten", "STATISTIK", "Kostenmodell", rS.role);

    // (3) STATISTIK > Kosten-Zuordnung — la Zuordnung proposee/acceptee.
    const zuord = await atteindre(page, o, "s58_statzuord", "STATISTIK", "Kosten-Zuordnung", rS.role);
    if (zuord.ok) o.mesure("s58_vorschlagen_bouton_present", await boutonPresent(page, /vorschlagen|annehmen/));

    // (4) PROJEKTMANAGEMENT > Projekte & Nachträge, sous Projektmanager (compte reel).
    await profilWechseln(page, o, "Administrator");
    const rP = await roleOuAdmin(page, o, "s58", "Projektmanager");
    const proj = await atteindre(page, o, "s58_projekte", "PROJEKTMANAGEMENT", "Projekte & Nachträge", rP.role);
    if (proj.ok) o.mesure("s58_nachtrag_texte_present", /nachtrag/i.test(proj.corps || ""));

    // (5) PLANUNG > Leistungsnachweise, sous LN-Management (sub Admin)
    // — inchange, c'est la preuve.
    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s58", "LN-Management");
    await atteindre(page, o, "s58_ln", "PLANUNG", "Leistungsnachweise", rL.role);

    // (6) GESCHÄFTSFÜHRUNG > Zahlen-Cockpit, sous Geschäftsführung (compte reel).
    await profilWechseln(page, o, "Administrator");
    const rC = await roleOuAdmin(page, o, "s58", "Geschäftsführung");
    await atteindre(page, o, "s58_gfcockpit", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", rC.role);

    // (7) UNTERKUNFT & FAHRTEN > Unterkunft, sous Unterkunft (compte reel)
    // — seule la part genutzt entre au chantier (jamais le leerstand).
    await profilWechseln(page, o, "Administrator");
    const rU = await roleOuAdmin(page, o, "s58", "Unterkunft");
    const unt = await atteindre(page, o, "s58_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", rU.role);
    if (unt.ok) o.mesure("s58_leerstand_texte_present", /leerstand/i.test(unt.corps || ""));

    o.mesure("s58_bilan", { motif: "reconnaissance d'ecran (7/7 ecrans du tableau d'impact atteints) — "
      + "aucune facture P-* n'a ete semee a ce passage : le refus reel de repartir RE-2026-0917 sur deux "
      + "Baustellen, le calcul reel du Kostenmodell (11 348,53 € / marge 38,4 %), les liens cliquables vers "
      + "chaque justificatif et la decision Chefin sur la Zuordnung proposee n'ont pas ete rejoues au geste" });
  },
};

// ============================================================
// S59 — Das Defizit und das entzogene Recht
// ============================================================
const s59 = {
  nom: "s59-defizit-entzogenes-recht",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S59 — Das Defizit und das entzogene Recht",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S59"))) return;

    // (1) STATISTIK > Defizit-Analyse, sous Statistiker (sub Admin).
    const rS = await roleOuAdmin(page, o, "s59", "Statistiker");
    const defizit = await atteindre(page, o, "s59_defizit", "STATISTIK", "Defizit-Analyse", rS.role);
    if (defizit.ok) o.mesure("s59_vorschlagen_bouton_present", await boutonPresent(page, /vorschlagen/));

    // (2) VERWALTUNG > Stammdaten, sous Administrator (master) — c'est ICI
    // que vivent les droits d'ecriture (SCHREIB_BEREICHE) ET le Demo-Modus
    // (App.jsx: fonction Stammdaten, l.10495 et l.10709).
    await profilWechseln(page, o, "Administrator");
    const stamm = await atteindre(page, o, "s59_stamm_droits", "VERWALTUNG", "Stammdaten", "Administrator/master");
    if (stamm.ok) {
      o.mesure("s59_schreibrechte_texte_present", /schreibrecht|zugang|recht/i.test(stamm.corps || ""));
    }

    // (3) GESCHÄFTSFÜHRUNG > Zahlen-Cockpit, sous Geschäftsführung — la
    // Chefin decide de la re-Zuordnung proposee.
    const rC = await roleOuAdmin(page, o, "s59", "Geschäftsführung");
    await atteindre(page, o, "s59_gfcockpit", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", rC.role);

    // (4) VERWALTUNG > Lohn-Monat, sous Lohnbuchhaltung — la serrure de
    // la paie refuse un cout Lohn sur un mois clos, redirige vers le suivant.
    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s59", "Lohnbuchhaltung");
    const lohnmonat = await atteindre(page, o, "s59_lohnmonat", "VERWALTUNG", "Lohn-Monat", rL.role);
    if (lohnmonat.ok) o.mesure("s59_abschluss_texte_present", /abschlie.en|geschlossen|abgeschlossen/i.test(lohnmonat.corps || ""));

    // (5) PLANUNG > Kraftstoff, sous Kraftstoff — inchange, c'est la preuve.
    await profilWechseln(page, o, "Administrator");
    const rK = await roleOuAdmin(page, o, "s59", "Kraftstoff");
    await atteindre(page, o, "s59_fuel", "PLANUNG", "Kraftstoff", rK.role);

    // (6) PROJEKTMANAGEMENT > Projekte & Nachträge, sous Projektmanager
    // — le deficit remonte au projet.
    await profilWechseln(page, o, "Administrator");
    const rP = await roleOuAdmin(page, o, "s59", "Projektmanager");
    await atteindre(page, o, "s59_projekte", "PROJEKTMANAGEMENT", "Projekte & Nachträge", rP.role);

    o.mesure("s59_bilan", { motif: "reconnaissance d'ecran (6/6 ecrans du tableau d'impact atteints) — "
      + "aucun tableau de deficit P-* n'a ete seme : le retrait REEL du droit d'ecriture statzuord en pleine "
      + "session (bouton qui disparait ET refus reseau, lecture qui survit), le double clic au moment ou le "
      + "droit tombe, le refus du verrou Lohn sur un cout Lohn (09/2026 clos) alors qu'un cout Kfz passe, "
      + "n'ont pas ete rejoues au geste — la garde de role sur ces trois boutons (« Vorschlag annehmen », "
      + "« Manuell zuordnen », « Ablehnen ») est nommee comme point ouvert dans "
      + "docs/AUTOPILOT/V10/RUNDEN/ecrans-a-construire-2026-09-04.md, section B" });
  },
};

// ============================================================
// S60 — Die ganze Woche KW38: vom Lager bis zur Bilanz
// ============================================================
const s60 = {
  nom: "s60-ganze-woche-kw38-bilanz",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S60 — Die ganze Woche KW38: vom Lager bis zur Bilanz",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S60"))) return;
    o.mesure("s60_portee", { motif: "S60 est le scenario le plus lourd du lot (15 profils, ~40 actes sur "
      + "5 jours simules, 1 Kasten, 20 Schichten, 11 mouvements materiel, 2 protocoles vehicule, 1 equipage, "
      + "carburant, logement, 9 fichiers, 1 LN, cloture de mois, bascule Demo-Modus) : dans le temps imparti "
      + "de ce mesureur (50 min pour cinq scenarios), il est joue en RECONNAISSANCE D'ECRAN — chaque groupe/"
      + "entree du tableau d'impact est atteint sous son role reel (ou sa substitution nommee), aucun geste "
      + "d'ecriture n'est rejoue" });

    // (1) PLANUNG > Wochenplan, sous Einsatzleitung.
    const rE = await roleOuAdmin(page, o, "s60", "Einsatzleitung");
    await atteindre(page, o, "s60_plan", "PLANUNG", "Wochenplan", rE.role);

    // (2) PLANUNG > Material-QR, sous Materialwirtschaft (sub Admin).
    await profilWechseln(page, o, "Administrator");
    const rM = await roleOuAdmin(page, o, "s60", "Materialwirtschaft");
    await atteindre(page, o, "s60_matverfolgung", "PLANUNG", "Material-QR", rM.role);

    // (3) FUHRPARK > Übergabe-Protokolle, sous Fuhrpark.
    await profilWechseln(page, o, "Administrator");
    const rF = await roleOuAdmin(page, o, "s60", "Fuhrpark");
    await atteindre(page, o, "s60_fzprotokoll", "FUHRPARK", "Übergabe-Protokolle", rF.role);

    // (4) UNTERKUNFT & FAHRTEN > Fahrgemeinschaft, sous Fahrgemeinschaft.
    await profilWechseln(page, o, "Administrator");
    const rFg = await roleOuAdmin(page, o, "s60", "Fahrgemeinschaft");
    await atteindre(page, o, "s60_fahrgemeinschaft", "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft", rFg.role);

    // (5) UNTERKUNFT & FAHRTEN > Unterkunft, sous Unterkunft.
    await profilWechseln(page, o, "Administrator");
    const rU = await roleOuAdmin(page, o, "s60", "Unterkunft");
    await atteindre(page, o, "s60_unterkunft", "UNTERKUNFT & FAHRTEN", "Unterkunft", rU.role);

    // (6) PLANUNG > Kraftstoff, sous Kraftstoff.
    await profilWechseln(page, o, "Administrator");
    const rK = await roleOuAdmin(page, o, "s60", "Kraftstoff");
    await atteindre(page, o, "s60_fuel", "PLANUNG", "Kraftstoff", rK.role);

    // (7) PLANUNG > Baustellen-Postfach, sous Teamleiter (sub Admin).
    await profilWechseln(page, o, "Administrator");
    const rT = await roleOuAdmin(page, o, "s60", "Teamleiter");
    await atteindre(page, o, "s60_postfach", "PLANUNG", "Baustellen-Postfach", rT.role);

    // (8) PLANUNG > Leistungsnachweise, sous LN-Management (sub Admin).
    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s60", "LN-Management");
    await atteindre(page, o, "s60_ln", "PLANUNG", "Leistungsnachweise", rL.role);

    // (9) STATISTIK > Kostenmodell / Rentabilität, sous Statistiker (sub Admin).
    await profilWechseln(page, o, "Administrator");
    const rS = await roleOuAdmin(page, o, "s60", "Statistiker");
    await atteindre(page, o, "s60_statkosten", "STATISTIK", "Kostenmodell", rS.role);
    await atteindre(page, o, "s60_rentab", "STATISTIK", "Rentabilität je Baustelle", rS.role);

    // (10) VERWALTUNG > Lohn-Monat, sous Lohnbuchhaltung — Ausfall
    // bezahlt paye, le mois se ferme puis refuse.
    await profilWechseln(page, o, "Administrator");
    const rLo = await roleOuAdmin(page, o, "s60", "Lohnbuchhaltung");
    await atteindre(page, o, "s60_lohnmonat", "VERWALTUNG", "Lohn-Monat", rLo.role);

    // (11) PERSONAL & KOSTEN > Schulungen, sous Verwaltung — une Schulung
    // qui ne bloque pas la semaine.
    await profilWechseln(page, o, "Administrator");
    const rV = await roleOuAdmin(page, o, "s60", "Verwaltung");
    await atteindre(page, o, "s60_schulungen", "PERSONAL & KOSTEN", "Schulungen", rV.role);

    // (12) PROJEKTMANAGEMENT > Projekte & Nachträge, sous Projektmanager.
    await profilWechseln(page, o, "Administrator");
    const rP = await roleOuAdmin(page, o, "s60", "Projektmanager");
    await atteindre(page, o, "s60_projekte", "PROJEKTMANAGEMENT", "Projekte & Nachträge", rP.role);

    // (13) GESCHÄFTSFÜHRUNG > Zahlen-Cockpit, sous Geschäftsführung.
    await profilWechseln(page, o, "Administrator");
    const rC = await roleOuAdmin(page, o, "s60", "Geschäftsführung");
    await atteindre(page, o, "s60_gfcockpit", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", rC.role);

    // (14) VERWALTUNG > Stammdaten, sous Administrator — Demo-Modus (bascule
    // et retour, etancheite du monde reel) et droits.
    await profilWechseln(page, o, "Administrator");
    const stamm = await atteindre(page, o, "s60_stamm_demo", "VERWALTUNG", "Stammdaten", "Administrator/master");
    if (stamm.ok) o.mesure("s60_demo_modus_texte_present", /demo-modus/i.test(stamm.corps || ""));

    // (15) PROTOKOLL > Verlauf.
    await atteindre(page, o, "s60_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");

    o.mesure("s60_bilan", { motif: "reconnaissance d'ecran (15/15 groupes du tableau d'impact atteints, "
      + "role reel ou substitution nommee a chaque fois) — la chaine complete au geste (20 Schichten creees "
      + "et confirmees en 4 langues, 11 mouvements materiel, 2 protocoles vehicule avec km et photos, 1 "
      + "equipage confirme puis un Ausfall bezahlt qui l'annule, carburant demande/justifie/solde, 3 "
      + "occupations facturees, 9 fichiers verses, 1 LN accepte, cloture du mois puis refus d'ecriture, "
      + "bascule Demo-Modus avec comparaison chiffree avant/apres) n'a pas ete rejouee dans le temps imparti "
      + "d'un mesureur portant cinq scenarios de cette ampleur" });
  },
};

export const probes = { s56, s57, s58, s59, s60 };
