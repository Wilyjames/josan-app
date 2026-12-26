// ============================================================
//  Z1 HOTFIX 2, revue transversale (13.12.2026) — « LE PROFIL PRINCIPAL SEULEMENT », PARTOUT OÙ L'ON DISTRIBUE PAR PROFIL.
//  Clé fix:nur_hauptprofil_1213. Migration jugée : 20261213670000_zwilling_nur_hauptprofil_glocke (cloches).
//   ① GARDE STATIQUE (échoue sur toute distribution NEUVE qui additionne les droles) :
//      · toute fonction posée par une migration ≥ 20261213121300 qui lit `droles`, ou qui lit `.drole =` d'un profil, ou qui
//        prend les profils d'un compte (zwilling_konto_profile) hors d'une GARDE DE DROIT, doit être nommée ci-dessous avec sa
//        raison ET suivre la clé (corps qui lit zwilling_nur_hauptprofil_an) ;
//      · tout fichier client (hors bancs) qui lit `droles` doit être dans l'instantané revu le 13.12 (liste ci-dessous).
//      Une branche qui arrive (F5b, J2, N3, MESURE…) avec une distribution neuve par drole + droles fait rougir ce banc.
//   ② PGlite, arbre ENTIER, comptes de prod rejoués (20 comptes, le maître à 15 profils) :
//      · clé AUS : glocke_empfaenger et zwilling_hauptprofil_konten à l'octet comme avant 670000 ;
//        la somme des comptes par profil = 69 (l'addition des droles) ;
//      · clé AN : chaque distribution par profil (zwilling_profil_konten, zwilling_hauptprofil_konten, zwilling_verteil_konten,
//        glocke_empfaenger « dispo:<profil> ») = zwilling_hp_konten (Träger choisi → profil principal → secondaire hors
//        direction) ; somme = 27 ; le maître ne reçoit plus que les cloches de son profil ; aucune cloche perdue (profil
//        résolu à personne → les destinataires d'hier) ; de bout en bout par glocke_senden (une copie par destinataire, Q7).
//   ③ inverse : les corps d'hier.
//  DONNÉES INVENTÉES (aucun nom).
// ============================================================
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CWD = process.cwd();
const lies = (f) => fs.readFileSync(path.join(CWD, f), "utf8");
const MIGRATION = "20261213670000_zwilling_nur_hauptprofil_glocke.sql";
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const KANAELE = "20261213670100_zwilling_nur_hauptprofil_kanaele.sql";   // décision Z1 (13.12) : les canaux suivent aussi la clé
const MIG_K = lies(`supabase/migrations/${KANAELE}`);
const INV_K = lies(`supabase/rollback/${KANAELE.replace(".sql", "_inverse.sql")}`);
const FIX = "fix:nur_hauptprofil_1213";
const AB = "20261213121300";

// ---------------------------------------------------------------- ① la garde statique
const ohneKommentar = (s) => s.replace(/--[^\n]*/g, "");
function funktionen() {
  const dir = path.join(CWD, "supabase/migrations");
  const out = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".sql") && x >= AB).sort()) {
    const s = fs.readFileSync(path.join(dir, f), "utf8");
    for (const m of s.matchAll(/create (?:or replace )?function\s+public\.(\w+)\s*\(([\s\S]*?)\$(\w*)\$([\s\S]*?)\$\3\$/gi)) out.push({ datei: f, name: m[1], body: ohneKommentar(m[4]) });
  }
  return out;
}
// la distribution SUIT la clé (corps qui la lit) ; la lecture de `droles` n'y vit que dans la branche AUS ou pour la résolution
const MIT_SCHALTER = /zwilling_nur_hauptprofil_an\(\)/;
const DROLES_ERLAUBT = {
  zwilling_hp_traeger: "la résolution elle-même : l'étape « secondaire hors direction » d'un profil sans titulaire principal",
  zwilling_traeger_lesen: "l'écran Träger : montre combien de comptes ont le profil en secondaire (lecture, aucune distribution)",
  zwilling_profil_konten: "branche AUS (corps d'hier) ; AN : zwilling_hp_konten",
  glocke_empfaenger: "branche AUS (corps d'hier) ; AN : zwilling_hp_konten pour « dispo:<profil du bureau> »",
  eigene_meldungs_kanaele: "branche AUS, profils hors bureau ou résolus à personne (comme hier) ; AN : zwilling_hp_konto_profile",
  zwilling_profil_traeger_setzen: "FIX-PROFILS lot 3 (C7 17.12, G4, clé fix:traeger_profil_1217) : GARDE DE DROIT — le Träger choisi doit porter le profil (drole ou droles) ; aucune distribution",
  zwilling_traeger_ohne_profil_lesen: "FIX-PROFILS lot 3 (C7 17.12, G4) : compte (agrégats, service_role) des Träger choisis qui ne portent pas le profil ; aucune distribution",
  rollen_von: "FIX-PROFILS lot 6 (C7 17.12, B2, clé fix:vertretung_recht_1217) : corps de 20261031123730 (c14) à l'octet, les droits de l'union ; + droits temporaires du suppléant sous la clé ; aucune distribution",
  // revue A5 (24.12.2026) : deux lectures, aucune distribution
  zwilling_schirm_rechte_stand: "207000 : l'empreinte des droits d'UN compte (p.id = p_uid), pour ne pas rendre une réponse gardée d'avant un changement de droits",
  planspiel_freigabe_lesen: "661100 : l'écran de l'Administrator, combien de comptes portent chaque profil (un nombre, sous planspiel_freigabe_garde)",
  tabellen_klingel_buero: "Z4 024000 (26.12.2026, clé echtzeit:tabellen_1226), revue MA-TELEFON : « ce compte est-il du bureau ? » (drole ou droles) pour écouter le thème « tabellen », qui ne porte que des noms de tables ; aucun profil nommé, aucune distribution",
  smart_relais_meine_profile: "N1 696200 (A6) : branche AUS = corps de 20261113432290 (drole + droles, comme hier) ; AN (netz:eskalation_katalog_1213 + catalogue + eine_verteilung) : zwilling_verteil_profile + Vertretung, la règle unique",
};
const N3_APPELANT = ["n3_prognose_ist_darf", "n3_traeger_ohne_recht", "n3_engpass_traeger", "n3_ereignis_starts_lesen"];
const DROLE_GLEICH_ERLAUBT = {
  // revue A5 (24.12.2026) : deux lectures, aucune distribution
  zwilling_schirm_getan_heute: "207000 : `mein` = l'étape est au profil PRINCIPAL de l'appelant (p.id = ich) ; un affichage",
  ...DROLES_ERLAUBT,
  zwilling_profil_traeger_setzen: "la trace « von_profil » de qui a choisi (drole du compte qui règle), aucune distribution",
  zwilling_hp_hauptprofil: "le profil principal d'un compte (la règle elle-même)",
  zwilling_hauptprofil_konten: "branche AUS (corps de 110000, drole seul) ; AN : zwilling_hp_konten",
  // Z1 N3 (13.12, accord Z1 15:01) : les quatre portes N3 lisent drole SEULEMENT pour le droit de l'appelant — témoin ci-dessous
  ...Object.fromEntries(N3_APPELANT.map((n) => [n, "garde de droit : l'appelant par son profil principal (p.id = auth.uid()), aucune distribution"])),
  // revue C8 lot 6 (17.12, REPRISE) : SIGNALE v2 (300000, clé concept:signale_v2_1216) — `.drole =` n'AJOUTE aucun destinataire :
  // les destinataires viennent de glocke_empfaenger (qui suit la clé zwilling_nur_hauptprofil_an : zwilling_hp_konten) ; `.drole`
  // ne fait que RETIRER une copie en double, et seulement si un AUTRE compte de ce même ensemble résolu porte le profil en principal
  // (jamais de signal perdu, jamais de compte ajouté) — témoin ci-dessous
  signale_v2_vor_einfuegen: "SIGNALE v2 (300000) : dédoublonnage dans l'ensemble résolu par glocke_empfaenger, retire une copie, n'en ajoute aucune",
};
// MA-TELEFON (26.12.2026) — par DÉFINITION : les lectures de `.drole` admises, et l'appel du Träger résolu qui doit les accompagner
const DAZU = {
  "20261226010600_traeger_dazu_1226.sql · zwilling_gespraech_oeffnen": { drole: ["p.drole = any (v_l)"], traeger: "unnest(v_l) d cross join lateral unnest(public.zwilling_hauptprofil_konten(d))" },
  "20261226010600_traeger_dazu_1226.sql · tagesbericht_frist_erinnern_1225": { drole: ["p.drole = 'chefin'", "p.drole is distinct from 'chefin'"], traeger: "p.id = any (public.zwilling_hauptprofil_konten('chefin'))" },
};
const dazuZeuge = ({ drole, traeger }, body) => [...(body.includes(traeger) ? [] : ["le Träger résolu n'est pas demandé"]), ...(/\.drole\s*(=|\bin\b|\bis\b)/.test(drole.reduce((s, d) => s.replaceAll(d, ""), body)) ? ["une autre lecture de .drole"] : [])];
// les profils d'un compte, seulement en GARDE DE DROIT (« a-t-il un profil du bureau », « est-il chefin / Leitung »)
const GARDE = [
  /cardinality\(public\.zwilling_konto_profile\((?:\w+|auth\.uid\(\))\)\)\s*(=|>)\s*0/g,
  /'(chefin|master)'\s*=\s*any\s*\(public\.zwilling_konto_profile\((?:\w+|auth\.uid\(\))\)\)/g,
  /public\.zwilling_konto_profile\(\w+\)\s*&&\s*array\[[^\]]*\]/g,
];
const KONTO_PROFILE_ERLAUBT = {
  zwilling_verteil_profile: "branche AUS ; AN : zwilling_hp_konto_profile",
  zwilling_ablauf_kontrolle: "garde + « la Leitung voit tout » (droit) ; AN : vue et Träger au profil principal",
};
// revue C8 pose-d (17.12, REPRISE) : une DÉFINITION précise (fichier · nom), pas un nom — C14 ② (20261217410100,
// sicherheit:krank_datum_1217) pose sous le nom zwilling_ablauf_kontrolle un FILTRE DE SORTIE du corps renommé (_c14roh, qui
// garde sa clé et reste revu ci-dessus) : les profils du compte n'y servent qu'à GARDER une cause « abwesend » (sans date) pour
// qui porte le profil de la Vertretung nommée — un droit de voir, qui ne fait que RETIRER des causes, jamais en ajouter ni
// distribuer. Témoin ci-dessous (filtre_c14_zeuge) : il rougit si la définition fait autre chose.
const KONTO_PROFILE_DATEI = {
  "20261217410100_c14_krank_datum.sql · zwilling_ablauf_kontrolle": "C14 ② : filtre de sortie du corps renommé ; garde de droit (retire des causes, n'en ajoute aucune)",
};
// revue A5 (24.12.2026) — les écrans du Zwilling et le Planspiel (22 et 23.12), relus un à un, par DÉFINITION (fichier · nom). Deux emplois :
//  « ich »  : les profils de l'APPELANT, rendus à lui-même (« ich.profile ») ou pour ne lui montrer que ce qui est à lui ;
//  « eigen » : la même question de droit, posée pour l'appelant écrit en toutes lettres (auth.uid()) ;
//  « recht » : une question de DROIT posée pour un compte (p_uid = auth.uid() chez tous les appelants, ou le compte qui règle).
// Aucune n'écrit, n'adresse une étape ni une cloche. Témoin ci-dessous (profilZeuge) : il rougit si l'une fait autre chose.
const SCHIRM = "« ich.profile » : l'écran rend à l'appelant ses propres profils";
const KONTO_PROFILE_1223 = {
  "20261223201000_zwilling_schirm_mein.sql · zwilling_schirm_mein_lesen": ["ich", SCHIRM], "20261223207000_zwilling_schirm_fuer_dich.sql · zwilling_schirm_mein_lesen": ["ich", SCHIRM],
  "20261223202000_zwilling_schirm_steuerung.sql · zwilling_schirm_steuerung_lesen": ["ich", SCHIRM], "20261223208000_zwilling_schirm_pult.sql · zwilling_schirm_steuerung_lesen": ["ich", SCHIRM],
  "20261223203000_zwilling_schirm_entscheidungen.sql · zwilling_schirm_entscheidungen_lesen": ["ich", SCHIRM],
  "20261223204000_zwilling_schirm_ablaeufe.sql · zwilling_schirm_ablaeufe_lesen": ["ich", SCHIRM], "20261223210000_zwilling_schirm_ablaeufe_mehr.sql · zwilling_schirm_ablaeufe_lesen": ["ich", SCHIRM],
  "20261223212000_zwilling_schirm_lage.sql · zwilling_schirm_lage_lesen": ["ich", SCHIRM],
  "20261223207000_zwilling_schirm_fuer_dich.sql · zwilling_schirm_getan_heute": ["ich", "« mein » : réduit au profil principal de l'appelant"],
  "20261223208000_zwilling_schirm_pult.sql · zwilling_schirm_objekte": ["ich", "le nom de la personne : seulement à la Leitung et à qui porte l'étape"],
  "20261223661000_planspiel_rechte_1223.sql · planspiel_darf_fuer": ["recht", "les quatre droits du Planspiel"],
  "20261223661000_planspiel_rechte_1223.sql · planspiel_wer": ["recht", "au nom de quel profil ce compte a réglé (la trace)"],
  "20261220700000_v2_pilot_passage_1220.sql · v2_pilot_passage_sieht": ["eigen", "qui peut lire le passage : un des quatre profils"], "20261220700000_v2_pilot_passage_1220.sql · v2_pilot_passage_darf": ["eigen", "qui peut poser un point : le profil du point"],
  "20261224000600_lohn_auszahlung_1224.sql · lohn_auszahlung_garde": ["ich", "GARDE DE DROIT : 42501 si l'appelant ne porte aucun des profils admis ; aucune distribution"],
  "20261223662000_zwilling_ja_nur_zustaendige_1223.sql · zwilling_ja_darf_fuer": ["recht", "qui peut dire Ja : le profil de l'étape, sa Vertretung, son Träger, la Leitung"],
  // Relues par FONCTIONS-2 le 24.12. (COORD, 20:42) :
  "20261224003300_planspiel_qm_woche_1224.sql · planspiel_qm_woche_lesen": ["ich", "GARDE DE DROIT : ich = auth.uid() ; 42501 si l'appelant n'est ni « qm » ni à la Leitung ; ne rend que des nombres, sans personne"],
  // Relues par MA-TELEFON le 26.12. :
  "20261224019400_betriebswerte_1225.sql · betriebswerte_lesen": ["ich", "GARDE DE DROIT : 42501 si l'appelant n'a aucun profil du bureau ; rend des réglages, sans personne"],
  "20261224019800_planung_nur_einsatzleitung_1225.sql · zwilling_ja_darf_fuer": ["recht", "qui peut dire Ja (règle du 25.12) : planification à l'Einsatzleitung et à l'Administrator, sinon comme 662000"],
  "20261224020800_ja_beim_fach_1225.sql · zwilling_ja_darf_fuer": ["recht", "qui peut dire Ja : le corps de 662000, sans l'exception de la planification"],
  "20261226010600_traeger_dazu_1226.sql · zwilling_gespraech_gehoert_1226": ["recht", "qui peut ouvrir ou rejoindre la conversation d'un problème : un de ses profils, ou le Träger choisi ; aucune distribution"],
  "20261224009100_planspiel_lesungen_schnell_1224.sql · planspiel_teile_kurz_1224": ["stand", "« ich.profile » de l'appelant, derrière zwilling_buero_garde ou zwilling_regler_garde (auth.uid(), 42501) ; n'écrit que ses empreintes"],
};
//  « stand » : comme « ich », où « ich » ne vient QUE des deux gardes du bureau, et où la SEULE écriture admise est la table d'empreintes sans contenu.
const STAND_TABELLE = /\binsert\s+into\s+public\.planspiel_teile_stand_1224\b/gi, STAND_ICH = /^public\.zwilling_(?:buero|regler)_garde\(\)$/;
const profilZeuge = (art, body) => {
  if (art === "stand") {
    const quellen = [...body.matchAll(/\bich\s*:=\s*([^;]+);/g)].map((m) => m[1].trim());
    return [...profilZeuge("ich", body.replace(STAND_TABELLE, "")), ...(quellen.length && quellen.every((q) => STAND_ICH.test(q)) ? [] : ["« ich » ne vient pas d'une garde du bureau"])];
  }
  const f = [], rufe = [...body.matchAll(/zwilling_konto_profile\(([^()]*(?:\(\))?)\)/g)].map((m) => m[1].trim());
  if (/\b(insert\s+into|update\s+public|delete\s+from)\b|glocke_|notif/i.test(body)) f.push("écrit ou sonne");
  if (!rufe.length || rufe.some((a) => a !== ({ ich: "ich", eigen: "auth.uid()" }[art] || "p_uid"))) f.push("lit les profils d'un autre compte");
  if (art === "ich" && !/\bich\s+uuid\s*(?::=\s*(?:public\.zwilling_(?:schirm_konto|zustand_garde)|auth\.uid)\(\)|:=\s*\(select auth\.uid\(\)\))?\s*;/.test(body)) f.push("« ich » n'est pas l'appelant");
  return f;
};
// C8 (rouges pose 1217) : depuis C14 37e3fff1a0 le filtre lit les profils de l'appelant comme le corps, par
// zwilling_verteil_profile(auth.uid()) (fix:nur_hauptprofil_1213 AN : le principal ; AUS : zwilling_konto_profile, l'union) —
// toujours l'appelant seul ; les deux formes exactes sont admises, commentaires SQL retirés avant le compte.
const filtreC14Zeuge = (roh) => {
  const body = roh.replace(/--[^\n]*/g, "");
  const f = [];
  if (!/:=\s*public\.zwilling_ablauf_kontrolle_c14roh\(\)/.test(body)) f.push("n'appelle plus le corps renommé");
  if (/\b(insert|update|delete)\b/i.test(body)) f.push("écrit");
  const nutz = [...body.matchAll(/v_meine/g)].length;
  const erlaubt = [...body.matchAll(/v_meine\s*:=\s*coalesce\(public\.zwilling_(konto|verteil)_profile\(auth\.uid\(\)\), '\{\}'::text\[\]\)/g)].length
    + [...body.matchAll(/=\s*any\s*\(v_meine\)/g)].length + [...body.matchAll(/\bv_meine\s+text\[\];/g)].length;
  if (nutz !== erlaubt) f.push("les profils du compte servent à autre chose qu'une garde « = any (v_meine) »");
  if ([...body.matchAll(/zwilling_(konto|verteil)_profile\(/g)].length !== 1 || [...body.matchAll(/zwilling_(konto|verteil)_profile\(auth\.uid\(\)\)/g)].length !== 1) f.push("lit les profils d'un autre compte que l'appelant");
  return f;
};
// instantané client revu le 13.12 : chaque fichier lit `droles` pour un DROIT, une session, une trace ou une démo — aucune
// distribution par l'addition (les distributions sont au serveur ; « Meine Schritte » : clé zwilling:mein_fokus_1208, 034100/034200)
const CLIENT_DROLES = [
  "src/lib/useTabellenKlingel1226.js",   // revue MA-TELEFON (26.12.2026) : même question que tabellen_klingel_buero, un compte du bureau ou non ; ouvre l'écoute d'un signal sans donnée, le serveur juge
  "src/AuthGate.jsx", "src/legacy/App.jsx", "src/lib/dev-harnisch.js", "src/lib/kvLeseRecht.js", "src/lib/lohnKontoProfile.js", "src/lib/lohnsaetze.js",
  "src/lib/profil-laden.js", "src/lib/rechte.js", "src/lib/reparatur/r8Testkonten.js", "src/lib/roles.js", "src/lib/verlauf.js",
  "src/ma/MaSchlank.jsx", "src/ma/maSchale.js", "src/modules/anschlaege/logic.js", "src/modules/diagnose/sammler.js",
  "src/modules/dispoteam/komm/KommTeam.jsx", "src/modules/mitteilungen/MsgsView.jsx", "src/modules/notifications/glockeNoetig.js",
  "src/modules/notifications/repository.js",
  "src/modules/projekte/behinderungKandidaten.js",   // exception ÉTROITE (Z1, 13.12, témoin t6 rapport bcdadc219c) : N2 8388635a6d — bautagebuchDarf PRÉDIT seulement si le serveur ouvrira bautagebuch_liste (même règle que le serveur), pour éviter un 403 ; ne distribue rien, le serveur reste juge
  "src/modules/projekte/nachtragAutor.js", "src/modules/tagesbericht/ablaufSicht.js",
  "src/modules/tagesbericht/components/MeineAblaufSchritte.jsx", "src/modules/tagesbericht/schalter.js",
  "src/modules/verwaltung/akteNoetig.js", "src/modules/zwillingRegler/ueberall.js",
  "src/modules/zwillingRegler/freigabe1216.js",   // exception ÉTROITE (FIX-SERVEUR 16.12, B1, clé zwilling:freigabe_vorab_1216) : PRÉDIT seulement si le serveur ouvrira une porte du jumeau (zwilling_konto_profile = un profil du bureau parmi drole + droles, la règle du serveur), pour éviter un 42501 — aucune distribution
  "src/lib/fixProfileSicht1216.js",   // exception ÉTROITE (FIX-PROFILS 16.12, revue C7 17.12, clé fix:profile_sicht_1216) : VISIBILITÉ seulement (G1, G2 : la carte Regler et les absences/LV du Vorausblick suivent l'union des profils, la règle du serveur zwilling_regler_leitung) — aucune distribution
  // revue C8 lot 6 (17.12, REPRISE) — ADAPT JUMEAU 16.12, clés concept:jumeau_ablaeufe_1216 (+ concept:signale_v2_1216) : AFFICHAGE
  // seulement, « ce que portent tes profils » selon le catalogue du code (l'union, comme ablaufSicht.js / MeineAblaufSchritte.jsx déjà
  // revus) — aucune distribution (aucune écriture, aucun appel serveur ; les étapes et les signaux restent distribués au serveur)
  "src/lib/zwilling/katalogTor.js",   // kontoProfile(drole, droles) : la liste dédoublonnée, fonction pure, aucune lecture
  "src/modules/tagesbericht/components/MeineSchritteV2.jsx",   // « Deine Schritte nach Profil » : les profils de la session (verlaufAkteur), affichage
  "src/modules/tagesbericht/meineSchritteV2.js",   // commentaire seulement : la vue reçoit la liste de profils de MeineSchritteV2.jsx
  "src/modules/tagesbericht/meinZwillingJumeau.js",   // « Meine Signale » : le libellé des signaux de chaque profil (catalogue SIGNALE), affichage ; la Glocke reste au serveur
  // revue ROUGES 1218 (18.12, REPRISE) — LOTS 47/48 (V9a/V9c, clés vernetzung:admin_tuer_1217 et vernetzung:ich_1217, AUS) :
  // un DROIT, une session, une trace — aucune distribution (aucun travail adressé par l'addition des droles)
  "src/lib/adminTuer.js",   // copie de KontoView (legacy/App.jsx, déjà revu) : setDroles = l'administration des Zugänge (le serveur juge, 409 veraltet), garde « garder Administrator ou GF pour soi », cloche « Recht entzogen » à la personne ; Vorführmodus
  "src/lib/vernetzung/ich.js",   // l'identité de la session (verlaufAkteur) gelée, lecture seule : le Zwilling écrit AU NOM de la session, les portes jugent au serveur
  "src/modules/assistent/voll1224/konto.js",   // 25.12 : le geste « Rolle ändern » de Wily passe par zugangRollenSetzen (adminTuer.js), le droit est jugé avant (darf) et au serveur ; aucune distribution
  "src/lib/assistent/wissen/fragen/leser/betrieb1224.js",   // 25.12 : affichage seul, quels comptes sont Administrator ; aucune distribution
  "src/lib/vernetzung/wirkung/zugangTuer.js",   // la porte du Zwilling vers zugangRollenSetzen (adminTuer.js) : entwurf / ausfuehren / rueckgaengig (vorher ↔ droles), rien d'autre
  // revue C25 (18.12, REPRISE) — ERREURS SERVEUR, exceptions ÉTROITES comme behinderungKandidaten.js et freigabe1216.js : drole +
  // droles servent seulement à PRÉDIRE un refus du serveur (même règle que lui) pour ne pas envoyer une lecture refusée ; aucune
  // distribution, aucune écriture, aucun droit élargi (inconnu → l'appel part, le serveur juge)
  "src/lib/refusVorab1218.js",   // clé fix:refus_vorab_1218 : hat_recht_fuer(sonder.vollzugriff | baustellen.write) sur l'union des profils, team_ma_konto
  "src/lib/vernetzung/leserRpc.js",   // clé zwilling:freigabe_vorab_1216 : zwilling_konto_profile non vide (règle de freigabe1216.js#zwillingBuero)
  // revue V2-MZ (19.12, ordre COORD) — 13 fichiers clients arrivés entre le 18 et le 19.12, relus un à un : chacun forme
  // l'ensemble des profils DU COMPTE CONNECTÉ (union drole + droles, dédoublonnée) pour un DROIT, une VISIBILITÉ ou une
  // PRÉDICTION de refus — jamais une distribution (aucun travail adressé, aucun compte par profil additionné, aucune écriture).
  "src/lib/fix403.js",   // fix403Profile : prédire un 403 (même règle que le serveur) avant l'appel ; inconnu → l'appel part
  "src/lib/zweiTabs1218/rueckRecht.js",   // rueckProfile : droit de « Rückgängig » (zwilling_konto_profile ∩ bureau), même forme que fix403
  "src/modules/v2/ansicht/inverse/reelSchalter.js",   // le profil du compte qui a le droit de voir les montants (betraegeDarf) : un DROIT
  "src/modules/v2/ansicht/inverse/schalter.js",   // visibilité de l'écran Inverse : un profil du compte dans la liste (comme Pilot)
  "src/modules/v2/ansicht/nutzen/schalter.js",   // visibilité de l'écran Nutzen : même règle que meineProfile (Pilot)
  "src/modules/v2/ansicht/pilot/meineProfileRein.js",   // meineProfile sans graphe : la liste des profils du compte, pure
  "src/modules/v2/ansicht/stammqualitaet/stammHost.jsx",   // visibilité : un profil du bureau parmi ceux du compte
  "src/modules/v2/ansicht/zweiter/zweiterStand.js",   // visibilité du « zweiter Entscheider » : règle de fixProfileSicht1216.meineProfile
  "src/modules/v2/ansicht/zwilling/bueroTor.js",   // porte du bureau : profils du compte sans « mitarbeiter »
  "src/modules/v2/audit104/HeuteZuerst.jsx",   // « Heute zuerst » : les profils de l'acteur pour choisir SA vue (affichage), règle de meineProfile
  "src/modules/v2/dossier/speicher.js",   // garde F50/A63 : session MA → refus ; un profil du compte dans la liste du bureau (zwillingBuero)
  "src/modules/v2/pilot/branche.js",   // ichKontexte : « sieht / nicht » — un écran visible si UN profil du compte le voit (population lue, non sommée)
  // revue A5 (24.12.2026) — quinze fichiers arrivés entre le 20 et le 23.12, relus un à un : un DROIT, une VISIBILITÉ, un AFFICHAGE ou une
  // PRÉDICTION de refus, pour les profils du compte connecté ; aucun travail adressé, aucune écriture par l'addition des profils
  "src/lib/vernetzung/wirkung/projekteHinweise1223.js",   // « droles » = la liste de TOUS les profils passée à la règle des Hinweise (comme son écran), pas les profils d'un compte
  "src/modules/assistent/wissen/fragen-quellen/kommunikation.js",   // revue MA-TELEFON (26.12.2026) : « droles: [] », une liste vide passée au calcul ; aucun profil lu
  "src/modules/assistent/wissen/fragen-quellen/system.js",   // l'assistant : les colonnes lues de profiles (question « wer hat welches Profil »), le serveur juge la lecture
  "src/modules/notifications/andereProfile.js",   // les autres profils du même compte : leurs cloches à montrer (glocke:alle_profile_1223)
  "src/modules/notifications/components/NotificationBell.jsx",   // passe la liste à andereProfile.js ; la pastille compte ce qui est montré
  "src/modules/notifications/glockeWeg.js",   // ouvrir une cloche : lequel de SES profils voit cet écran
  "src/modules/planspielFassung/direkt/lesesicht.js",   // Planspiel, lecture seule : la vue de la Leitung pour qui a « planspiel.lesen »
  "src/modules/planspielFassung/direkt/teile/funk.js", "src/modules/planspielFassung/direkt/teile/kurz.js", "src/modules/planspielFassung/direkt/teile/profil.js",   // Planspiel : « qui porte ce profil » (titulaire principal d'abord, les autres nommés à part), affichage
  "src/modules/smart/lageErste.js",   // le profil gardé est-il un profil du bureau (choix du premier écran)
  "src/modules/statistik/lohnkosten.js",   // prédire le 403 de lohnkosten_je_baustelle ; inconnu → l'appel part
  "src/modules/v2/ansicht/tausch/tauschVerlaufEcht.js",   // le premier de ses profils qui a le droit de lire les échanges
  "src/modules/v2/teamUnterkunft1219/namen.js", "src/modules/v2/teamUnterkunft1219/teamZeitraum.js",   // la règle des noms : un de ses profils peut les lire
  "src/modules/zwillingNeu/kern/teile.js",   // une lecture d'avant un changement de profil n'est pas prise pour la sienne
  "src/modules/v2/ansicht/zwilling/bueroVorschlag1224.jsx",   // revue Z1 (25.12.2026) : VISIBILITÉ du bouton « Ja, so einstellen » (Geschäftsführung ou Administrator parmi ses profils) ; le serveur juge le geste
  "src/modules/v2/pilot/profilTor.js",   // porte Pilot (F33) : vrai si UN profil du compte passe
];
function clientDateien(dir = path.join(CWD, "src"), out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") clientDateien(p, out); continue; }
    if (/\.(js|jsx)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(path.relative(CWD, p).split(path.sep).join("/"));
  }
  return out;
}

describe("① garde statique : aucune distribution neuve par l'addition des droles", () => {
  const F = funktionen();
  it("la revue voit les fonctions des migrations ≥ 121300 (dont les deux de 670000)", () => {
    expect(F.length).toBeGreaterThan(20);
    expect(F.filter((f) => f.datei === MIGRATION).map((f) => f.name).sort()).toEqual(["glocke_empfaenger", "zwilling_hauptprofil_konten"]);
  });
  it("lire `droles` : seulement les fonctions revues, et elles suivent la clé", () => {
    const fehler = [];
    for (const f of F.filter((x) => /\bdroles\b/.test(x.body))) {
      if (!DROLES_ERLAUBT[f.name]) fehler.push(`${f.datei} · ${f.name} lit droles (distribution neuve ? elle doit suivre zwilling_hp_traeger)`);
      else if (["zwilling_profil_konten", "glocke_empfaenger", "eigene_meldungs_kanaele"].includes(f.name) && !MIT_SCHALTER.test(f.body)) fehler.push(`${f.datei} · ${f.name} sans la clé`);
    }
    expect(fehler).toEqual([]);
  });
  it("lire `.drole =` d'un profil (le principal SANS le Träger choisi) : seulement les fonctions revues", () => {
    // Le corps qui VIT est le dernier (Z4, 24.12.) : une définition remplacée depuis n'est plus jugée, celle qui la remplace l'est.
    // MA-TELEFON (26.12.2026) : lire `.drole` reste permis à côté de zwilling_hauptprofil_konten (Träger choisi → principal → secondaire), qui AJOUTE à ce que le principal reçoit — dazuZeuge.
    const letzte = new Map(F.map((y) => [y.name, y]));
    const fehler = F.filter((x) => /\.drole\s*(=|\bin\b|\bis\b)/.test(x.body) && !DROLE_GLEICH_ERLAUBT[x.name] && letzte.get(x.name) === x && !(DAZU[`${x.datei} · ${x.name}`] && !dazuZeuge(DAZU[`${x.datei} · ${x.name}`], x.body).length)).map((f) => `${f.datei} · ${f.name}`);
    expect(fehler, "un profil → ses comptes passe par zwilling_hp_konten / zwilling_profil_konten / glocke_empfaenger").toEqual([]);
  });
  it("témoin 1226 : chaque profil lu en principal est aussi demandé à zwilling_hauptprofil_konten ; sans cela, il casse", () => {
    for (const [k, dazu] of Object.entries(DAZU)) { const f = F.find((x) => `${x.datei} · ${x.name}` === k); expect(f, k).toBeTruthy(); expect(dazuZeuge(dazu, f.body)).toEqual([]); expect(dazuZeuge(dazu, f.body.replaceAll("zwilling_hauptprofil_konten", "x"))).not.toEqual([]); expect(dazuZeuge(dazu, `${f.body} select 1 from public.profiles p where p.drole = 'lohn'`)).not.toEqual([]); }
  });
  // le témoin : chaque `X.drole =` doit suivre `X.id = auth.uid()` (ou `X.id = ich`, ich := auth.uid()) dans LA MÊME requête —
  // aucun `select` ni `from` entre les deux (sinon un alias réutilisé dans une sous-requête voisine passerait ; audit t6 15:03)
  const appelantFehler = (name, body) => {
    const fehler = [];
    const ichIstAppelant = /\bich\s+uuid\s*:=\s*auth\.uid\(\)/.test(body);
    const treffer = [...body.matchAll(/(\w+)\.drole\s*(=|\bin\b|\bis\b)/g)];
    if (!treffer.length) fehler.push(`${name} : plus aucune garde (motif à revoir)`);
    for (const m of treffer) {
      const davor = body.slice(Math.max(0, m.index - 300), m.index);
      const ids = [...davor.matchAll(new RegExp(`\\b${m[1]}\\.id\\s*=\\s*(auth\\.uid\\(\\)|ich\\b)`, "g"))];
      const id = ids.pop();
      const zwischen = id ? davor.slice(id.index + id[0].length) : "";
      if (!id || (id[1] === "ich" && !ichIstAppelant) || /\b(select|from)\b/i.test(zwischen)) fehler.push(`${name} : ${m[1]}.drole lu sans ${m[1]}.id = auth.uid() dans la même requête`);
    }
    return fehler;
  };
  it("témoin N3 : les quatre portes N3 ne lisent `.drole =` que sur l'appelant (p.id = auth.uid(), ou ich := auth.uid()), dans la même requête", () => {
    const fehler = [];
    for (const name of N3_APPELANT) {
      const f = F.filter((x) => x.name === name).pop();
      if (!f) { fehler.push(`${name} : introuvable`); continue; }
      fehler.push(...appelantFehler(`${f.datei} · ${name}`, f.body));
    }
    expect(fehler).toEqual([]);
  });
  it("témoin N3 : il casse sur un alias réutilisé dans une sous-requête voisine, et sur un `ich` qui n'est pas l'appelant", () => {
    const gut = "ich uuid := auth.uid(); if not exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition' and p.drole in ('chefin')) then";
    expect(appelantFehler("gut", gut)).toEqual([]);
    expect(appelantFehler("gut2", "if exists (select 1 from public.profiles p where p.id = auth.uid() and p.drole = 'master') then")).toEqual([]);
    const nachbar = "if exists (select 1 from public.profiles p where p.id = auth.uid()) and exists (select 1 from public.profiles p where p.drole = 'chefin') then";
    expect(appelantFehler("nachbar", nachbar)).toEqual(["nachbar : p.drole lu sans p.id = auth.uid() dans la même requête"]);
    const unter = "select 1 from public.profiles p where p.id = auth.uid() and exists (select 1 from public.profiles q, public.profiles p where p.drole = 'lohn')";
    expect(appelantFehler("unter", unter)).toEqual(["unter : p.drole lu sans p.id = auth.uid() dans la même requête"]);
    expect(appelantFehler("fremd", "ich uuid := p_uid; select 1 from public.profiles p where p.id = ich and p.drole = 'chefin'")).toEqual(["fremd : p.drole lu sans p.id = auth.uid() dans la même requête"]);
  });
  // témoin SIGNALE v2 (C8 lot 6) : chaque `X.drole =` de signale_v2_vor_einfuegen lit un compte DÉJÀ dans l'ensemble résolu
  // (`glocke_empfaenger(…) e join public.profiles X on X.id = e where … X.drole =`, sans autre select entre les deux)
  const signaleFehler = (body) => {
    const alle = [...body.matchAll(/(\w+)\.drole\s*=/g)];
    const gedeckt = [...body.matchAll(/glocke_empfaenger\([^()]*(?:\([^()]*\))?[^()]*\)\s+(\w+)\s+join\s+public\.profiles\s+(\w+)\s+on\s+\2\.id\s*=\s*\1\s+where\b((?:(?!\bselect\b|\bfrom\b)[^;])*?)\2\.drole\s*=/gi)];
    return alle.length ? (gedeckt.length === alle.length ? [] : [`${alle.length - gedeckt.length} lecture(s) de .drole hors de l'ensemble résolu`]) : ["plus aucune lecture (motif à revoir)"];
  };
  it("témoin SIGNALE v2 : signale_v2_vor_einfuegen ne lit `.drole =` que sur un compte déjà rendu par glocke_empfaenger", () => {
    const f = F.filter((x) => x.name === "signale_v2_vor_einfuegen").pop();
    expect(f, "signale_v2_vor_einfuegen introuvable").toBeTruthy();
    expect(signaleFehler(f.body)).toEqual([]);
    expect(signaleFehler("select 1 from public.glocke_empfaenger(v_an) e join public.profiles pr on pr.id = e where pr.drole = 'x'")).toEqual([]);
    expect(signaleFehler("select 1 from public.profiles pr where pr.drole = 'x'")).toEqual(["1 lecture(s) de .drole hors de l'ensemble résolu"]);
    expect(signaleFehler("select 1 from public.glocke_empfaenger(v_an) e join public.profiles pr on pr.id = e where exists (select 1 from public.profiles pr where pr.drole = 'x')")).toEqual(["1 lecture(s) de .drole hors de l'ensemble résolu"]);
  });
  it("les profils d'un compte (zwilling_konto_profile) : en garde de droit, sinon revus et sous la clé", () => {
    const fehler = [];
    for (const f of F.filter((x) => x.body.includes("zwilling_konto_profile("))) {
      const rest = GARDE.reduce((s, g) => s.replace(g, ""), f.body);
      if (!rest.includes("zwilling_konto_profile(")) continue;
      if (KONTO_PROFILE_DATEI[`${f.datei} · ${f.name}`]) { fehler.push(...filtreC14Zeuge(f.body).map((x) => `${f.datei} · ${f.name} : ${x}`)); continue; }
      const neu = KONTO_PROFILE_1223[`${f.datei} · ${f.name}`]; if (neu) { fehler.push(...profilZeuge(neu[0], f.body).map((x) => `${f.datei} · ${f.name} : ${x}`)); continue; }
      if (!KONTO_PROFILE_ERLAUBT[f.name] && !["zwilling_traeger_lesen", "zwilling_profil_traeger_setzen"].includes(f.name)) fehler.push(`${f.datei} · ${f.name}`);
      else if (KONTO_PROFILE_ERLAUBT[f.name] && !MIT_SCHALTER.test(f.body)) fehler.push(`${f.datei} · ${f.name} sans la clé`);
    }
    expect(fehler).toEqual([]);
  });
  it("témoin 1223 : chaque définition relue existe encore ; il casse sur une écriture, un autre compte, un « ich » qui n'est pas l'appelant", () => {
    const da = new Set(F.map((x) => `${x.datei} · ${x.name}`)); expect(Object.keys(KONTO_PROFILE_1223).filter((k) => !da.has(k))).toEqual([]);
    const gut = "declare ich uuid := public.zwilling_schirm_konto(); begin return to_jsonb(public.zwilling_konto_profile(ich)); end"; expect(profilZeuge("ich", gut)).toEqual([]);
    expect(profilZeuge("ich", gut + " insert into public.t values (1)")).toEqual(["écrit ou sonne"]); expect(profilZeuge("ich", gut + " public.zwilling_konto_profile(p_wer)")).toEqual(["lit les profils d'un autre compte"]);
    expect(profilZeuge("ich", gut.replace("public.zwilling_schirm_konto()", "p_wer"))).toEqual(["« ich » n'est pas l'appelant"]);
    const stand = "declare ich uuid; begin ich := public.zwilling_buero_garde(); insert into public.planspiel_teile_stand_1224 values (1); return to_jsonb(public.zwilling_konto_profile(ich)); end"; expect(profilZeuge("stand", stand)).toEqual([]);
    expect(profilZeuge("stand", stand + " insert into public.t values (1)")).toEqual(["écrit ou sonne"]); expect(profilZeuge("stand", stand.replace("public.zwilling_buero_garde()", "p_wer"))).toEqual(["« ich » ne vient pas d'une garde du bureau"]);
    expect(profilZeuge("ich", stand)).toEqual(["écrit ou sonne"]);   // le même corps n'est pas admis sous « ich »
  });
  it("témoin C14 : le filtre de sortie ne lit les profils de l'appelant qu'en garde, n'écrit rien, appelle le corps renommé", () => {
    const f = F.filter((x) => `${x.datei} · ${x.name}` in KONTO_PROFILE_DATEI);
    expect(f.length).toBe(1);
    expect(filtreC14Zeuge(f[0].body)).toEqual([]);
    const gut = "declare v_meine text[]; begin r := public.zwilling_ablauf_kontrolle_c14roh(); v_meine := coalesce(public.zwilling_konto_profile(auth.uid()), '{}'::text[]); if x = any (v_meine) then";
    expect(filtreC14Zeuge(gut)).toEqual([]);
    expect(filtreC14Zeuge(gut + " insert into public.t values (1);")).toEqual(["écrit"]);
    expect(filtreC14Zeuge(gut + " return v_meine;")).toEqual(["les profils du compte servent à autre chose qu'une garde « = any (v_meine) »"]);
    expect(filtreC14Zeuge(gut.replace("auth.uid()", "p_uid"))).toEqual(["les profils du compte servent à autre chose qu'une garde « = any (v_meine) »", "lit les profils d'un autre compte que l'appelant"]);   // un autre compte que l'appelant
    expect(filtreC14Zeuge(gut.replace("zwilling_konto_profile", "zwilling_verteil_profile"))).toEqual([]);   // C14 37e3fff1a0 : la forme du corps
    expect(filtreC14Zeuge(gut + " -- zwilling_konto_profile(p_autre) en commentaire")).toEqual([]);
    expect(filtreC14Zeuge(gut + " y := public.zwilling_konto_profile(p_autre);")).toEqual(["lit les profils d'un autre compte que l'appelant"]);
  });
  it("le profil principal SANS le Träger choisi (zwilling_hp_hauptprofil) : seulement où il est juste (revu) — un profil sans titulaire principal resterait sans personne", () => {
    // juste : le profil d'une PERSONNE qui porte une étape (Ablauf-Kontrolle). Tout droit ou toute lecture « par profil » doit
    // passer par le Träger résolu (zwilling_verteil_profile / zwilling_hp_konto_profile / zwilling_hp_konten), qui commence par
    // le choix de la propriétaire (Fuhrpark, Kraftstoff, Unterkunft, Fahrgemeinschaft, Statistiker n'ont pas de titulaire principal).
    const ERLAUBT = { zwilling_ablauf_kontrolle: "le profil de la personne qui porte l'étape" };
    const fehler = F.filter((x) => x.body.includes("zwilling_hp_hauptprofil(") && !ERLAUBT[x.name]).map((f) => `${f.datei} · ${f.name}`);
    expect(fehler, "droit ou lecture par le seul profil principal : utiliser le Träger résolu").toEqual([]);
  });
  it("client : un fichier NEUF qui lit `droles` fait rougir (revue avant d'entrer dans l'instantané)", () => {
    const jetzt = clientDateien().filter((f) => /\bdroles\b/.test(fs.readFileSync(path.join(CWD, f), "utf8"))).sort();
    expect(jetzt.filter((f) => !CLIENT_DROLES.includes(f)), "fichier client neuf qui lit droles").toEqual([]);
  });
});

// ---------------------------------------------------------------- ② PGlite : comptes de prod
const ALLE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn",
  "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const PROD = {
  master1: { drole: "master", droles: ALLE }, master2: { drole: "master", droles: ["master", "chefin", "statistiker"] },
  chefin1: { drole: "chefin", droles: ["chefin", "master", "statistiker", "projektmanager", "kraftstoff", "fuhrpark", "lohn"] },
  chefin2: { drole: "chefin", droles: ["chefin", "unterkunft"] }, chefin3: { drole: "chefin", droles: ["chefin", "verwaltung"] },
  einsatz1: { drole: "einsatzleiter", droles: ["einsatzleiter", "teamleiter", "fahrgemeinschaft"] }, einsatz2: { drole: "einsatzleiter", droles: ["einsatzleiter", "lnb"] },
  lnb1: { drole: "lnb", droles: ["lnb", "qm"] }, lnb2: { drole: "lnb", droles: ["lnb", "einsatzleiter", "teamleiter"] }, lnb3: { drole: "lnb", droles: ["lnb", "material"] },
  lohn1: { drole: "lohn", droles: ["lohn", "verwaltung"] },
  material1: { drole: "material", droles: ["material", "fuhrpark"] }, material2: { drole: "material", droles: ["material", "kraftstoff", "fuhrpark", "lnb"] },
  pm1: { drole: "projektmanager", droles: ["projektmanager", "statistiker"] },
  qm1: { drole: "qm", droles: ["qm", "lnb"] }, qm2: { drole: "qm", droles: ["qm", "projektmanager", "material"] },
  team1: { drole: "teamleiter", droles: ["teamleiter", "einsatzleiter"] },
  verw1: { drole: "verwaltung", droles: ["verwaltung", "fahrgemeinschaft", "lohn", "material", "qm", "lnb", "kraftstoff"] },
  verw2: { drole: "verwaltung", droles: ["verwaltung", "lohn"] }, verw3: { drole: "verwaltung", droles: ["verwaltung", "projektmanager"] },
};
const NAMEN = Object.keys(PROD);
NAMEN.forEach((n, i) => { PROD[n].sub = `00000000-0000-4000-8000-0000444400${String(i + 1).padStart(2, "0")}`; });
const sub = (k) => PROD[k].sub;
const wer = (ids) => (ids || []).map((id) => NAMEN.find((n) => PROD[n].sub === id) || "fremd").sort();

let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const glocke = async (an) => (await q("select coalesce(array_agg(g order by g), '{}') r from public.glocke_empfaenger($1) g", [an]))[0].r;
const kanaele = async (k) => { const r = await als(k, "select public.eigene_meldungs_kanaele() r"); return Array.isArray(r) ? [...r].sort() : r; };
const dispo = (liste) => liste.filter((x) => x.startsWith("dispo:")).map((x) => x.slice(6)).sort();
const arr = async (fn, p) => (await q(`select coalesce((select array_agg(x order by x) from unnest(public.${fn}($1)) x), '{}') r`, [p]))[0].r;

const ADRESSEN = [...ALLE.map((p) => `dispo:${p}`), "dispo", "dispo:mitarbeiter", "ma:*", "konto:" + "00000000-0000-4000-8000-000044440001", "dispo:"];
async function aufnahme() {
  const out = {};
  for (const a of ADRESSEN) out[`glocke:${a}`] = await glocke(a);
  for (const p of ALLE) out[`haupt:${p}`] = await arr("zwilling_hauptprofil_konten", p);
  for (const n of NAMEN) out[`kanaele:${n}`] = await kanaele(n);
  return out;
}

let VORHER;
beforeAll(async () => {
  W = await weltAufbauen({ ohne: [MIGRATION, KANAELE] });
  await q("update public.profiles set aktiv = false where id = any ($1::uuid[])", [DROLES.map((d) => KONTEN[d].sub)]);
  for (const n of NAMEN) {
    await q("insert into auth.users (id, email) values ($1, $2)", [PROD[n].sub, `${n}@hf2t.test`]);
    await q("insert into public.profiles (id, email, role, drole, droles, name, aktiv) values ($1, $2, 'disposition', $3, $4, $5, true)",
      [PROD[n].sub, `${n}@hf2t.test`, PROD[n].drole, PROD[n].droles, `Konto ${n}`]);
  }
  await schalter({ "zwilling:katalog_verteilung_1213": "an", "zwilling:regler_1213": "an" });
  VORHER = await aufnahme();
  await W.exec(MIG);
  await W.exec(MIG_K);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("② clé AUS : à l'octet ; l'addition d'hier = 69", () => {
  it("absente puis « aus » : glocke_empfaenger (toutes adresses), zwilling_hauptprofil_konten, canaux des 20 comptes identiques", async () => {
    await ohne(FIX);
    expect(await aufnahme()).toEqual(VORHER);
    await schalter({ [FIX]: "aus" });
    expect(await aufnahme()).toEqual(VORHER);
    await ohne(FIX);
  }, 300000);
  it("hier : 69 comptes par profil (somme), le maître dans chaque cloche « dispo:<profil> »", async () => {
    let n = 0;
    for (const p of ALLE) n += (await arr("zwilling_profil_konten", p)).length;
    expect(n).toBe(69);
    for (const p of ALLE) expect(wer(VORHER[`glocke:dispo:${p}`])).toContain("master1");
    expect(dispo(VORHER["kanaele:master1"])).toEqual([...ALLE].sort());   // hier : les 15 canaux du maître
  });
});

describe("② clé AN : toute distribution par profil = le Träger résolu (somme 27)", () => {
  beforeAll(async () => {
    await schalter({ [FIX]: "an" });
    // le choix de la propriétaire (comme hotfix-profil-1213-pglite) : Statistiker → un compte de direction
    await als("chefin1", "select public.zwilling_profil_traeger_setzen('statistiker', array[$1]::uuid[]) r", [sub("master2")]);
  });
  it("profil_konten = hauptprofil_konten = verteil_konten = zwilling_hp_konten, pour les 15 profils ; somme 27", async () => {
    let n = 0;
    for (const p of ALLE) {
      const hp = await arr("zwilling_hp_konten", p);
      expect(await arr("zwilling_profil_konten", p), p).toEqual(hp);
      expect(await arr("zwilling_hauptprofil_konten", p), p).toEqual(hp);
      expect(await arr("zwilling_verteil_konten", p), p).toEqual(hp);
      n += hp.length;
    }
    expect(n).toBe(27);
  });
  it("la matrice du Regler suit (69 → 27)", async () => {
    const m = await als("chefin1", "select public.zwilling_regler_lesen() -> 'matrix' r");
    expect(m.reduce((s, x) => s + x.konten, 0)).toBe(27);
  });
  it("glocke_empfaenger « dispo:<profil> » = le Träger résolu ; résolu à personne → les destinataires d'hier", async () => {
    for (const p of ALLE) {
      const hp = await arr("zwilling_hp_konten", p);
      expect(await glocke(`dispo:${p}`), p).toEqual(hp.length ? hp : VORHER[`glocke:dispo:${p}`]);
    }
    expect(wer(await glocke("dispo:fuhrpark"))).toEqual(["material1", "material2"]);   // hier : + master1, master2, chefin1
    expect(wer(await glocke("dispo:statistiker"))).toEqual(["master2"]);               // le choix de la propriétaire
    expect((await arr("zwilling_hp_konten", "unterkunft")).length).toBe(0);
    expect(await glocke("dispo:unterkunft")).toEqual(VORHER["glocke:dispo:unterkunft"]); // aucune cloche perdue
  });
  it("le maître à 15 profils ne reçoit plus que les cloches de son profil (et celles d'un profil sans Träger)", async () => {
    const bei = [];
    for (const p of ALLE) if (wer(await glocke(`dispo:${p}`)).includes("master1")) bei.push(p);
    expect(bei).toEqual(["master", "unterkunft"]);
  });
  it("canaux (lignes SANS destinataire, policy de Q7) : « dispo:<p> » seulement si je suis le Träger résolu de p, ou si p est résolu à personne", async () => {
    const unbesetzt = [];
    for (const p of ALLE) if ((await arr("zwilling_hp_konten", p)).length === 0) unbesetzt.push(p);
    expect(unbesetzt).toEqual(["unterkunft"]);
    for (const n of NAMEN) {
      const soll = [];
      for (const p of ALLE) {
        const hp = await arr("zwilling_hp_konten", p);
        if (hp.includes(sub(n)) || (hp.length === 0 && dispo(VORHER[`kanaele:${n}`]).includes(p))) soll.push(p);
      }
      const jetzt = await kanaele(n);
      expect(dispo(jetzt), n).toEqual(soll.sort());
      expect(jetzt.filter((x) => !x.startsWith("dispo:")), n).toEqual(VORHER[`kanaele:${n}`].filter((x) => !x.startsWith("dispo:")));
    }
    expect(dispo(await kanaele("master1"))).toEqual(["master", "unterkunft"]);   // hier : 15
    expect(dispo(await kanaele("material2"))).toEqual(["fuhrpark", "kraftstoff", "material"]);
    expect(dispo(await kanaele("master2"))).toEqual(["master", "statistiker"]);   // le choix de la propriétaire
  });
  it("une ligne SANS destinataire à dispo:fuhrpark : lue par ses Träger résolus, plus par le maître", async () => {
    await q("insert into public.notifications (an, quelle_id, typ, titel) values ('dispo:fuhrpark', 'hf2t:kanal:1', 'nachricht', 'Test')");
    const sieht = async (k) => als(k, "select count(*)::int r from public.notifications where quelle_id = 'hf2t:kanal:1'");
    expect(await sieht("material1")).toBe(1);
    expect(await sieht("master1")).toBe(0);
    await ohne(FIX);
    expect(await sieht("master1")).toBe(1);   // AUS : comme hier
    await schalter({ [FIX]: "an" });
  });
  it("les autres adresses (dispo, ma:*, konto:, dispo:mitarbeiter) : inchangées", async () => {
    for (const a of ["dispo", "dispo:mitarbeiter", "ma:*", "konto:00000000-0000-4000-8000-000044440001", "dispo:"]) expect(await glocke(a), a).toEqual(VORHER[`glocke:${a}`]);
  });
  it("de bout en bout : glocke_senden à dispo:kraftstoff écrit une copie par Träger résolu (material2, verw1 — hier 6)", async () => {
    const r = await als("chefin1", "select public.glocke_senden($1::jsonb) r", [J([{ an: "dispo:kraftstoff", id: "hf2t:kraftstoff:1", titel: "Test" }])]);
    expect(typeof r).toBe("object");
    const zeilen = await q("select empfaenger_id from public.notifications where quelle_id = 'hf2t:kraftstoff:1'");
    expect(wer(zeilen.map((z) => z.empfaenger_id))).toEqual(wer(await arr("zwilling_hp_konten", "kraftstoff")));
    expect(wer(VORHER["glocke:dispo:kraftstoff"]).length).toBeGreaterThan(zeilen.length);
  });
});

describe("③ inverse", () => {
  it("rend les corps d'hier (clé AN sans effet ensuite)", async () => {
    await W.exec(INV);
    await W.exec(INV_K);
    expect(await aufnahme()).toEqual(VORHER);
    const inv = INV.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(inv).not.toMatch(/\bdelete\s+from\b|\b(drop|truncate)\b/i);
    await ohne(FIX);
  }, 300000);
});
