// ============================================================
//  GARDE ① : UNE TABLE NEUVE DIT SA CLASSE, DANS LA MIGRATION QUI LA CRÉE.
//
//  CE QUI CASSAIT, ET ON N A PAS EU À L IMAGINER : c est arrivé le jour même.
//  Le 12.09.2026, le catalogue des classes a été dressé sur le schéma tel
//  qu il était à cet instant : trente huit tables de paramétrage, dix de
//  système, une mixte, et « tout le reste est de la saisie », posé d un bloc
//  par une photographie prise sur pg_class. Une heure plus tard, deux
//  migrations de plus créaient « divergenz_marken » et « sicherung_tabellen ».
//  Personne ne les a classées : la photographie était déjà prise. Le trou que
//  le catalogue existe pour fermer s était rouvert dans l heure, par la main
//  qui venait de le fermer.
//
//  CE QUE CELA COÛTE. Une table sans classe fait REFUSER la sortie d usine,
//  qui la nomme, et c est la loi de la maison : jamais « {} » par défaut, on
//  ne devine pas si une table se vide ou se garde. Le refus est le bon
//  comportement, mais il tombe au pire moment, sur l écran de quelqu un qui
//  voulait remettre la maison à neuf, et il ne se corrige pas depuis cet
//  écran. Et le jour où quelqu un, pressé, donnerait à la table manquante la
//  classe la plus commode plutôt que la vraie, le défaut deviendrait
//  silencieux : une table de saisie classée « referenz » garde les données de
//  recette après une sortie d usine, et personne ne le voit avant le premier
//  vrai jour d exploitation.
//
//  LA DIFFICULTÉ, ET CE QU ELLE COÛTE EN HONNÊTETÉ. Un banc vitest n a pas la
//  base sous la main ; il ne peut pas demander à pg_class ce que le schéma
//  porte. La source de vérité qu il a est le dossier « supabase/migrations »,
//  qui est aussi la SEULE porte d écriture du catalogue (la table n a aucune
//  policy ni aucun grant d écriture côté client). Ce banc compare donc deux
//  lectures du même dossier : les tables que les migrations créent, et les
//  classes que les migrations posent.
//
//  CE QUE CETTE SOLUTION NE GARDE PAS, en toutes lettres :
//   ① elle garde le DÉPÔT, pas le serveur. Une table créée à la main dans le
//      tableau de bord échappe à ce banc. Ce qui la rattrape est ailleurs, et
//      c est mesuré et non deviné : « betriebsdaten_zaehlen() » rend un champ
//      « ohne_klasse » calculé sur le schéma réel, et la sortie d usine refuse
//      dessus. Ce banc empêche le trou d être écrit ; ce champ le voit là où
//      il est.
//   ② elle ne joue pas le SQL. Une table dont le nom s assemble à l exécution
//      lui est invisible. C est sans conséquence : les seules de la maison
//      sont les treize partitions mensuelles du journal d événements, et une
//      partition n a pas de classe à elle, son parent porte la sienne.
//   ③ elle date les migrations par leur nom de fichier, ce qui est la règle de
//      l outil et celle de la maison. Une migration renommée après coup
//      déplacerait la frontière.
//   ④ elle ne dit rien de la JUSTESSE d une classe. Qu une table de saisie
//      soit classée « betrieb » plutôt que « referenz » ne se prouve pas ici,
//      mais dans la garde ②, qui confronte le catalogue à la doctrine écrite
//      dans « KOMPLETT_LEEREN ».
// ============================================================
import { describe, it, expect } from "vitest";
import { migrationsBild } from "./_katalog-aus-den-migrationen.mjs";

const bild = migrationsBild();
const KLASSEN_ERLAUBT = ["referenz", "betrieb", "gemischt", "system"];

/** 29.11.2026 (M3, bus ek9d) — LES TABLES DONT LA CLASSE VIENT D UNE MIGRATION ULTÉRIEURE, NOMMÉES UNE À UNE, avec le
 *  fichier qui la pose. La règle reste « dans la migration qui la crée » ; une table ne vient ici que si sa migration de
 *  création était déjà POSÉE quand le trou s est vu (une migration posée ne se modifie pas). Aucune exception générale :
 *  une classe tardive d une table absente de cette liste rougit, une ligne de cette liste qui ne correspond plus aussi.
 *  · historiques (déjà classées ainsi avant ce jour, relevé du dépôt du 29.11) : */
const SPAETER_KLASSIERT = Object.freeze({
  // · 26.12 (Z4, « Wer ist da? ») : créées par 20261226011500, posée au test et en production sans classe ; classées par une migration NEUVE
  verfuegbarkeit_woche: "20261226011600_verfuegbarkeit_woche_klasse_1226.sql", verfuegbarkeit_woche_geprueft: "20261226011600_verfuegbarkeit_woche_klasse_1226.sql",
  // · 24.12 (SRV2) : cinq tables posées le 20.12 sans classe ; classées par une migration NEUVE
  zwilling_entscheidung_phasen: "20261224004200_fuenf_tabellen_mit_klasse_1224.sql",
  zwilling_entscheidung_operationen: "20261224004200_fuenf_tabellen_mit_klasse_1224.sql",
  zwilling_entscheidung_bezuege: "20261224004200_fuenf_tabellen_mit_klasse_1224.sql",
  v2_sicht_audit: "20261224004200_fuenf_tabellen_mit_klasse_1224.sql",
  v2_praeferenzen: "20261224004200_fuenf_tabellen_mit_klasse_1224.sql",
  divergenz_marken: "20260912340000_k4c_die_zwei_neuen_tische_bekommen_ihre_klasse.sql",
  sicherung_tabellen: "20260912340000_k4c_die_zwei_neuen_tische_bekommen_ihre_klasse.sql",
  app_state_eigen_spec: "20261029180600_r35_ma_nur_eigene_zeilen.sql",
  monatsabschluss_kv_eintraege: "20261031091100_ext_f1_monatsabschluss_klasse_betrieb.sql",
  app_state_c15_schalter: "20261101566000_r3638_dokumente_ma_lesen.sql",
  kv_zeilen_domaenen: "20261031536360_r3636e_kv_zeilen_klassen.sql",
  kv_zeilen: "20261031536360_r3636e_kv_zeilen_klassen.sql",
  kv_zeilen_fremd: "20261031537100_r3637r_kv_zeilen_fremd_klasse.sql",
  kv_zeilen_waechter: "20261102170000_hotfix_kv_zeilen_waechter_klasse.sql",
  datencenter_zurueckstellungen: "20261107130000_datencenter_zurueckstellungen_klasse.sql",
  dispo_gruppe_nachrichten: "20261107140000_dispoteam_gruppe_klassen.sql",
  dispo_gruppe_vermerke: "20261107140000_dispoteam_gruppe_klassen.sql",
  dispo_gruppe_reaktionen: "20261107140000_dispoteam_gruppe_klassen.sql",
  dispo_gruppe_stumm: "20261107140000_dispoteam_gruppe_klassen.sql",
  team_einreichen_ziel: "20261108221000_wache1_team_klassen.sql",
  team_bauleitung_rollen: "20261108221000_wache1_team_klassen.sql",
  team_eingaenge: "20261108221000_wache1_team_klassen.sql",
  team_alle_nachrichten: "20261108221000_wache1_team_klassen.sql",
  team_alle_gelesen: "20261108221000_wache1_team_klassen.sql",
  team_anforderung: "20261108221000_wache1_team_klassen.sql",
  team_anforderung_empfaenger: "20261108221000_wache1_team_klassen.sql",
  team_anforderung_verlauf: "20261108221000_wache1_team_klassen.sql",
  dispo_gruppe_profil: "20261109100100_komm12_dispo_gruppe_klassen.sql",
  dispo_gruppe_profil_verlauf: "20261109100100_komm12_dispo_gruppe_klassen.sql",
  audit_kette: "20261113432340_t38r16_klassen_system_und_reprise.sql",
  pruefer_zugang: "20261113432340_t38r16_klassen_system_und_reprise.sql",
  // · 29.11 (M3 ek9d) : créées par 20261127140000 et 20261128180000, posées ; classées par une migration NEUVE
  kraftstoff_beleg_stellvertretend: "20261129901600_kraftstoff_beleg_klassen.sql",
  kraftstoff_beleg_ablehnung: "20261129901600_kraftstoff_beleg_klassen.sql",
  // · 03.12 (M13) : créées par 20261202000480 (posée, sans classe → werksreset_tabellen 23514) ; classées par une migration NEUVE
  netz_schutz_klassen: "20261203004130_netz_schutz_klassen_klasse.sql",
  netz_schutz_klassen_verlauf: "20261203004130_netz_schutz_klassen_klasse.sql",
  // · 10.12 (rot-e) : créées par 20261207210500 / 20261208020500 / 20261208021000 (posées, sans classe → werksreset 23514) ; classées par une migration NEUVE
  netz_schritt_teile_erledigt: "20261210100000_klassen_nachtrag_1207_1208.sql",
  netz_vorgang_eindeutig_journal: "20261210100000_klassen_nachtrag_1207_1208.sql",
  netz_frist_mindest_journal: "20261210100000_klassen_nachtrag_1207_1208.sql",
  // · 13.12 (rouge-t4) : créées par 20261213030000 / 050000 / 060000 / 090000 (posées, sans classe → werksreset 23514) ; classées par une migration NEUVE
  zwilling_katalog: "20261213114400_zwilling_klassen_nachtrag.sql",
  zwilling_vertretung: "20261213114400_zwilling_klassen_nachtrag.sql",
  zwilling_anker: "20261213114400_zwilling_klassen_nachtrag.sql",
  zwilling_katalog_verlauf: "20261213114400_zwilling_klassen_nachtrag.sql",
  zwilling_fakten: "20261213114400_zwilling_klassen_nachtrag.sql",
  zwilling_fakt_klingel: "20261213114400_zwilling_klassen_nachtrag.sql",
  zwilling_soll: "20261213114400_zwilling_klassen_nachtrag.sql",
  zwilling_soll_verlauf: "20261213114400_zwilling_klassen_nachtrag.sql",
  zwilling_frist: "20261213114400_zwilling_klassen_nachtrag.sql",
  zwilling_regler_soll: "20261213114400_zwilling_klassen_nachtrag.sql",
  zwilling_autonomie: "20261213114400_zwilling_klassen_nachtrag.sql",
  zwilling_autonomie_messung: "20261213114400_zwilling_klassen_nachtrag.sql",
  zwilling_szenario: "20261213114400_zwilling_klassen_nachtrag.sql",
  zwilling_regler_verlauf: "20261213114400_zwilling_klassen_nachtrag.sql",
  // N5 (13.12) : les trois tables du Zwilling créées après 114400 (120000 fix 4, 140000 fix 2) — ces migrations sont
  // posées ; une migration posée ne se réécrit pas, d'où la migration neuve 500610.
  zwilling_autonomie_beleg: "20261213500610_n5_zwilling_klassen_rest.sql",
  zwilling_eine_hand_spur: "20261213500610_n5_zwilling_klassen_rest.sql",
  zwilling_kette_woche: "20261213500610_n5_zwilling_klassen_rest.sql",
  // Z1 (13.12) : les deux tables des Träger (121300, HOTFIX 2) sont nées sans classe ; 121300 est posée en staging,
  // donc migration neuve 121310 (contrôle B4 de la pose).
  zwilling_profil_traeger: "20261213121310_zwilling_traeger_klassen_nachtrag.sql",
  zwilling_plafonds_vorher: "20261224011100_ersatz_deckel_hoch_1224.sql", zwilling_profil_traeger_verlauf: "20261213121310_zwilling_traeger_klassen_nachtrag.sql", jumeau_katalog_1216: "20261217200600_tabellen_klassen_1217.sql", signale_v2_plan: "20261217200600_tabellen_klassen_1217.sql", signale_v2_cron_fusion: "20261217200600_tabellen_klassen_1217.sql", signale_v2_cron_takt: "20261217200600_tabellen_klassen_1217.sql", signale_v2_cron_vorher: "20261217200600_tabellen_klassen_1217.sql", zwilling_schutz_regler: "20261217201300_tabellen_klassen_vernetzung.sql", zwilling_ablauf_kette: "20261217201300_tabellen_klassen_vernetzung.sql", zwilling_ablauf_stufe: "20261217201300_tabellen_klassen_vernetzung.sql", zwilling_auftraege: "20261217201300_tabellen_klassen_vernetzung.sql", zwilling_ablauf_domaene: "20261217201300_tabellen_klassen_vernetzung.sql", vernetzung_folgen: "20261217201300_tabellen_klassen_vernetzung.sql", vernetzung_ereignis: "20261217201300_tabellen_klassen_vernetzung.sql", vernetzung_kettenende: "20261217201300_tabellen_klassen_vernetzung.sql",   // C24b (17.12) : tables nées sans classe, classées par les migrations neuves 200600 et 201300 (posées en prod, non réécrites)
  v2_signal_marken: "20261218531000_v2_klassen_nachtrag.sql",
  zwilling_melde_puls: "20261218531000_v2_klassen_nachtrag.sql",   // KLASSEN-NACHTRAG (18.12) : tables de 170000 et 200000 nées sans classe, posées en prod à 21:59 (non réécrites)
  // · 21.12 (C2-ROUGES-SUITE) : créées par 20261219680000 (posée, D6) et 20261219691900, sans classe ; classées par une migration NEUVE
  v2_lektion: "20261221090000_klassen_nachtrag_1219.sql",
  zwilling_ueberwachung_luecke: "20261221090000_klassen_nachtrag_1219.sql",
  // · 23.12 (C4-PLAN-SOFORT) : créée par 20261222188100 (posée en staging et en prod, sans classe) ; classée par une migration NEUVE
  planspiel_prognose_datiert: "20261222188300_planspiel_prognose_datiert_klasse_1223.sql",
});

/** Les tables nées après la photographie de masse : celles dont la classe ne
 *  peut venir que d une décision écrite, jamais d un ramassage automatique. */
const nachDerPhoto = () => [...bild.tabellen]
  .filter(([, v]) => !v.partition && v.datei > bild.photoDatei)
  .map(([tabelle, v]) => ({ tabelle, datei: v.datei }));

describe("garde ① · la photographie de masse, et la frontière qu elle trace", () => {
  it("une migration, et une seule, classe le schéma d un bloc", () => {
    expect(bild.photoDatei,
      "aucune migration ne pose la classe de masse : sans elle, ce banc ne sait plus distinguer "
      + "une table couverte par la photographie d une table oubliée, et il vaut mieux qu il le dise "
      + "que de rendre un vert sur une frontière imaginaire").toBeTruthy();
  });

  it("le catalogue porte les trois familles nommées, pas seulement des tables de saisie", () => {
    const par = {};
    for (const [, v] of bild.klassen) par[v.klasse] = (par[v.klasse] || 0) + 1;
    expect(par.referenz > 0 && par.system > 0,
      `le catalogue explicite ne porte plus de paramétrage ou plus de système (${JSON.stringify(par)}) : `
      + "une migration a dû vider ce qui décidait ce qui survit à une sortie d usine").toBe(true);
  });
});

describe("garde ① · toute table neuve porte sa classe", () => {
  it("aucune table créée après la photographie ne reste sans classe", () => {
    const ohne = nachDerPhoto().filter(({ tabelle }) => !bild.klassen.has(tabelle));
    expect(ohne, "Ces tables ont été créées après la photographie de masse et personne ne leur a donné de classe. "
      + "La sortie d usine les nommera dans son refus, et elle aura raison : on ne devine pas si une table se vide "
      + "ou se garde. Ajoute leur ligne dans la migration QUI LES CRÉE, avec le motif, et jamais dans une migration "
      + `d après. Fautives : ${JSON.stringify(ohne)}`).toEqual([]);
  });

  it("une classe posée APRÈS la migration qui crée la table est nommée dans SPAETER_KLASSIERT, avec son fichier", () => {
    const spaet = nachDerPhoto().filter(({ tabelle, datei }) => bild.klassen.has(tabelle) && bild.klassen.get(tabelle).datei !== datei)
      .map(({ tabelle }) => ({ tabelle, klasse_in: bild.klassen.get(tabelle).datei }));
    const ungenannt = spaet.filter(({ tabelle, klasse_in }) => SPAETER_KLASSIERT[tabelle] !== klasse_in);
    expect(ungenannt, "La classe de ces tables vient d une migration d après leur création, et elles ne sont pas nommées "
      + "dans SPAETER_KLASSIERT (ou pas avec ce fichier). Pose la ligne dans la migration QUI CRÉE la table ; si celle-ci "
      + `est déjà posée, nomme la table ici avec la migration neuve qui la classe. ${JSON.stringify(ungenannt)}`).toEqual([]);
    const veraltet = Object.keys(SPAETER_KLASSIERT).filter((t) => !spaet.some((x) => x.tabelle === t));
    expect(veraltet, `Ces lignes de SPAETER_KLASSIERT ne correspondent plus au dépôt : ${JSON.stringify(veraltet)}`).toEqual([]);
  });

  it("chaque classe posée nomme une table que les migrations créent vraiment", () => {
    const fantomes = [...bild.klassen.keys()].filter((t) => !bild.tabellen.has(t));
    expect(fantomes, "Le catalogue classe des tables que plus aucune migration ne crée : soit le nom porte une faute "
      + "de frappe, et la vraie table n est donc classée par personne, soit la table a été supprimée et sa ligne "
      + `est restée. Les deux se corrigent dans la migration. Fantômes : ${JSON.stringify(fantomes)}`).toEqual([]);
  });

  it("une classe est l une des quatre, et elle porte son motif", () => {
    const mauvaises = [];
    for (const [tabelle, v] of bild.klassen) {
      if (!KLASSEN_ERLAUBT.includes(v.klasse)) mauvaises.push({ tabelle, klasse: v.klasse, quoi: "classe inconnue" });
      else if (!String(v.begruendung || "").trim()) mauvaises.push({ tabelle, klasse: v.klasse, quoi: "sans motif" });
    }
    expect(mauvaises, "La contrainte SQL dirait la classe inconnue, mais au moment de l application, c est à dire trop "
      + "tard pour celui qui écrit. Le motif, lui, n est contrôlé par personne d autre : une classe sans motif est une "
      + `décision sans auteur, et dans six mois plus personne ne saura si elle a été jugée ou subie. ${JSON.stringify(mauvaises)}`)
      .toEqual([]);
  });
});

describe("garde ① · les partitions n ont pas de classe, leur parent en a une", () => {
  it("aucune partition n est classée", () => {
    const parts = [...bild.tabellen].filter(([, v]) => v.partition).map(([t]) => t);
    const classees = parts.filter((t) => bild.klassen.has(t));
    expect(classees, "Une partition n est pas une table de plus : elle est une tranche de son parent, et c est le "
      + "parent qui dit ce que la donnée est. La classer séparément ouvre la porte à deux vérités pour la même donnée, "
      + `celle du parent et celle du mois. ${JSON.stringify(classees)}`).toEqual([]);
  });

  it("le journal d événements, qui est partitionné, est couvert comme les autres", () => {
    const couvert = bild.klassen.has("event_log") || bild.tabellen.get("event_log")?.datei < bild.photoDatei;
    expect(couvert, "« event_log » est le parent des treize partitions mensuelles. S il n est ni classé explicitement "
      + "ni couvert par la photographie de masse, c est tout le journal des actes qui n a pas de classe, et un journal "
      + "sans classe est un journal qu une sortie d usine peut emporter sans le dire").toBe(true);
  });
});

describe("garde ① · une table mixte est traitée champ par champ, ou elle n est pas mixte", () => {
  it("chaque table « gemischt » est nommée par une fonction de sortie d usine", () => {
    const gemischt = [...bild.klassen].filter(([, v]) => v.klasse === "gemischt").map(([t]) => t);
    const corps = [...bild.funktionen].filter(([n]) => n.startsWith("werksreset")).map(([, c]) => c).join("\n");
    const orphelines = gemischt.filter((t) => !corps.includes(t));
    expect(orphelines, "Une table « gemischt » porte à la fois du paramétrage et de la saisie : elle ne se vide pas, "
      + "et elle ne se garde pas non plus. Si aucune fonction de sortie d usine ne la nomme, elle tombera dans l un "
      + "des deux cas généraux, et les deux sont faux. Le compte de congés en est l exemple : le droit se paramètre, "
      + `le consommé se constate, et un seul « delete » amputerait chaque salarié de jours qu il n a pas pris. ${JSON.stringify(orphelines)}`)
      .toEqual([]);
    // Le contrôle ne vaut que s il y a une fonction à interroger : sans elle,
    // « aucune orpheline » serait un vert sur du vide.
    if (gemischt.length > 0) {
      expect(corps.length, "aucune fonction « werksreset_* » n existe dans les migrations : le contrôle ci dessus "
        + "n a rien mesuré, et un contrôle qui ne mesure rien est un faux vert").toBeGreaterThan(0);
    }
  });
});
