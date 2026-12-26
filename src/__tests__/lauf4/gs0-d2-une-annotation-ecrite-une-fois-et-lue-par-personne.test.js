// ============================================================
//  LAUF 4 · GS-0 · D2 ④ — UNE ANNOTATION ÉCRITE UNE FOIS ET LUE PAR
//  PERSONNE : `lnDossierRepository.phaseZuruecknehmen` NOTIFICATION.
//
//  CE QUE LA PREUVE DIT (BEWEIS-BANC-2026-11-26.jsonl:704) :
//    NOTIFICATION  FAIL  « aucun avis n'est parti »   mesure : { avis: [] }
//  C'est exact, et c'est le métier de la porte : elle ne POSE pas un avis,
//  elle en RETIRE un. Son unique geste de cloche est
//  `notificationsRepository.zurueckziehen(glockenId(k))`
//  (`ln/dossierRepository.js:213`).
//
//  CINQUIÈME PORTE DE LA MÊME FAMILLE. Après `mitarbeiterEntfernt`,
//  `vorschlagBestaetigen`, `alleDurchgefuehrt` (D3) et
//  `erklaerungZurueckziehen` (D1 ⑥), voici la cinquième dont la seule action
//  de cloche est un RETRAIT. Et la raison instrumentale est toujours la même :
//  `neueMeldungen(vor, nach)` (`banc/sandkasten.mjs:370`) n'itère que
//  `nach.meldungen` — une entrée qui DISPARAÎT n'est jamais parcourue. Joué
//  ici sur CE retrait, pas déduit.
//
//  MAIS CETTE CELLULE DIT QUELQUE CHOSE DE PLUS, ET C'EST LE CŒUR DU CONSTAT.
//  La fiche de cette porte avait écrit le retrait **deux fois** :
//    · dans `glocke[0].wirkung` : « retrait : la cloche ln-phase:<key> posée
//      par phaseSetzen est retirée (zurueckziehen), **aucun nouvel avis** » ;
//    · dans son `zweifel` : « la reprise ne pose aucun avis, elle retire la
//      cloche ln-phase:<key> de dispo:lnb (l.187) ; **un contrôle qui cherche
//      une cloche arrivée ne la trouvera pas** ».
//  Mesuré sur le registre entier : des centaines d'entrées `glocke`, **une
//  seule** porte une annotation `wirkung` — celle-ci (le mot sert ailleurs
//  comme simple VALEUR de `details`, jamais comme annotation de cloche) — et
//  il n'existe **nulle part** dans `banc/pruefer.mjs`. L'auteur de la fiche a
//  nommé le piège dans un champ que personne ne lit.
//
//  ET L'ÉCHAPPATOIRE QUI AURAIT MARCHÉ EXISTE, LARGEMENT UTILISÉE. C'est
//  `ohne.NOTIFICATION` (« N0 : aucun avis ne part ») : **266** fiches la
//  portent. Celle-ci ne porte qu'un `ohne.RÜCKWEG`.
//
//  PROPRIÉTAIRE DU REMÈDE, et il y a deux portes d'entrée :
//    · **K2/K4**, la fiche — un `ohne.NOTIFICATION` comme les 266 autres,
//      ce qui rend la cellule NICHT_SPIELBAR nommé au lieu de FAIL ;
//    · **M4/K12**, le juge — que NOTIFICATION lise `glocke[].wirkung` quand
//      elle commence par « retrait », ou que `neueMeldungen` sache dire ce
//      qui a DISPARU, ce qui réglerait les cinq portes de la famille d'un
//      coup au lieu d'une fiche à la fois.
//  **AUCUNE LIGNE DE PRODUIT NE CHANGE** : le retrait de la cloche est la
//  doctrine même du chemin de retour (`ohne.RÜCKWEG` de cette fiche : « la
//  cloche ln-phase a disparu de dispo:lnb »), et elle est juste.
//
//  CE QUE CE BANC NE DIT PAS : combien de cellules NOTIFICATION rouges sont
//  des retraits. Cinq sont nommées, à cinq bancs ; le compte complet se lit
//  au registre, pas ici.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { lnDossierRepository } = await import("../../modules/ln/dossierRepository.js");
const { notificationsRepository } = await import("../../modules/notifications/repository.js");
const { neueMeldungen } = await import("../../../scripts/v10/lauf4/banc/sandkasten.mjs");

const DOSSIER = "src/modules/ln/dossierRepository.js";
const SANDKASTEN = "scripts/v10/lauf4/banc/sandkasten.mjs";
const PRUEFER = "scripts/v10/lauf4/banc/pruefer.mjs";
const KONTROLLEN = "scripts/v10/lauf4/kontrollen.mjs";

/** L'entrée du geste du 26.11, recopiée de sa fiche. */
const KEY = "23.11-29.11.26|1|3";
const GESTE = {
  key: KEY, akteur: "Carla Ihde", rolle: "lnb",
  grund: "LAUF 4, essai : brouillon retiré, l'envoi n'a pas lieu",
};

/** Ce que le banc lit, exactement : `meldungenVomTyp(null)` (sandkasten.mjs:119). */
const avis = async () => (await notificationsRepository.meldungenVomTyp(null)) || [];

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "VT2609 LN-Management · Carla Ihde", drole: "lnb" });
});

describe("LAUF 4 · GS-0 · D2 ④ une annotation écrite une fois et lue par personne", () => {
  it("① LA CLOCHE PART À L'ALLER, ET LE RETOUR LA RETIRE — zéro avis nouveau", async () => {
    await lnDossierRepository.phaseSetzen({
      key: KEY, phase: "entwurf", akteur: "Carla Ihde", rolle: "lnb", grund: "Entwurf gestellt",
    });
    const vor = await avis();
    expect(vor.some((n) => n.id === `ln-phase:${KEY}`)).toBe(true);   // elle est bien partie

    const r = await lnDossierRepository.phaseZuruecknehmen({ ...GESTE });
    expect(r.phase).toBe(null);
    expect(r.vorher).toBe("entwurf");
    const nach = await avis();
    expect(nach.some((n) => n.id === `ln-phase:${KEY}`)).toBe(false);  // elle a DISPARU
    expect(nach.length).toBe(vor.length - 1);
    // et la porte n'a posé AUCUN avis : c'est le « aucun avis n'est parti » de la preuve
    expect(nach.filter((n) => !vor.some((v) => v.id === n.id)).length).toBe(0);
  });

  it("② LE JUGE NE PEUT PAS VOIR UN RETRAIT : `neueMeldungen` n'itère que `nach`", async () => {
    await lnDossierRepository.phaseSetzen({
      key: KEY, phase: "entwurf", akteur: "Carla Ihde", rolle: "lnb", grund: "Entwurf gestellt",
    });
    const vor = { meldungen: await avis() };
    await lnDossierRepository.phaseZuruecknehmen({ ...GESTE });
    const nach = { meldungen: await avis() };
    expect(neueMeldungen(vor, nach)).toEqual([]);          // rien de neuf : vrai, et aveugle
    expect(neueMeldungen(nach, vor).length).toBe(1);       // dans l'autre sens, le retrait SE VOIT
    expect(readFileSync(SANDKASTEN, "utf8")).toContain("for (const n of nach.meldungen || []) {");
  });

  // 05.11.2026 (banc, 0c639d356) — RÉPARÉ DANS LE JUGE : NOTIFICATION lit
  // désormais l'annotation. Une porte dont toutes les cloches déclarées sont un
  // RETRAIT (`wirkung: "retrait …"`) est jugée sur ce qui DISPARAÎT de la
  // boîte. L'annotation n'est plus unique : les autres portes de retrait
  // (vorschlagBestaetigen, alleDurchgefuehrt, erklaerungZurueckziehen,
  // mitarbeiterEntfernt) la portent aussi.
  it("③ RÉPARÉ : l'annotation `wirkung: retrait` est lue par le juge, et d'autres fiches la portent", () => {
    const k = readFileSync(KONTROLLEN, "utf8");
    expect(k).toContain('"wirkung":"retrait : la cloche ln-phase:<key> posée par phaseSetzen est retirée (zurueckziehen), aucun nouvel avis"');
    expect(k).toContain("un contrôle qui cherche une cloche arrivée ne la trouvera pas");
    expect(k.match(/"wirkung":"retrait/g).length).toBeGreaterThan(1);
    // et le juge connaît ce mot, et en fait un jugement sur le retrait
    const p = readFileSync(PRUEFER, "utf8");
    expect(p).toContain('const retraits = [].concat(fakt.glocke || []).filter((g) => g && /^retrait/i.test(String(g.wirkung || "")));');
  });

  it("④ L'ÉCHAPPATOIRE EXISTE ET SERT 300 FOIS — mais pas ici", () => {
    const k = readFileSync(KONTROLLEN, "utf8");
    expect(k.match(/"NOTIFICATION":\{/g).length).toBe(334);   // 26.12. (JUMEAU-2) : 334 = 332 + 2, les deux portes de zusagenUmzug1226.js, sans cloche. 25.12 (Zug 54) : 332 = 330 + 2, deux fiches de plus dont le corps ne sonne aucune cloche. 25.12 (A6) : 330 = 321 + 9, les fiches des portes nées les 24. et 25.12. dont le corps ne sonne aucune cloche. 23.12 (C4-GARDES) : 321 = 320 + 1, la fiche de nachtragTerrainRepository.mehrleistungWiederOeffnen (P3 790810e691e) : aucun appel glocke dans son corps. F5b (13.12, ordre de Z1) : 320 = 318 + 2 — (a) fiche neuve notationRepository.faktVorschlagen (porte Q2 6.V4 entrée au Gate Sweep par la fusion) : « ohne » NOTIFICATION N0 MESURÉ, aucun notificationsRepository dans faktVorschlagen (notation/repository.js:519-538) ; c'est la personne qui décide qui clique « Vorschlagen » ; (b) fiche vorhersageRepository.festhalten (F5b, 71d80c4b74) : son ohne.NOTIFICATION N0 existait déjà mais écrit avec espaces, que ce motif ne comptait pas — la fiche est réécrite en JSON compact comme ses voisines, contenu inchangé, et entre au compte. rot-l (11.12) : 318 = 316 + 2 (fiches neuves des portes du registre nachtragTerrainRepository.mehrleistungUebernehmen et .nachtragNachweisErgaenzen, M3-NT 1b269350b1 : « ohne » NOTIFICATION N0, aucun appel glocke dans leur corps). M9 (01.12) : 316 = 315 + 1 PSA (fiche verwaltungRepository.psaArtikelAusgabeBuchen, porte neuve du registre train62 94c8174680, lauf4-fakten-62 2099a83441) (hier : 315). 20.11.2026 (M6, ob01-lib-2-3) : 315 = 314 + 1 KRAFTSTOFF (fiche kraftstoffRepository.chatZuruecknehmen, T50 voie (i) : « ohne » NOTIFICATION, le retrait ne sonne pas). 18.11.2026 (ASM, M6/CTRL hf/1129b) : 314 = 313 + 1 LOHN (fiche lohnSammelRepository.sammelZuruecknehmen, 1a49a82854). 17.11.2026 (ASM, épingle M6) : 313 = 307 + 1 AGENT (lnDrehen) + 5 PROJEKTIERUNG ; +1 quand la fiche LOHN (antwortDurchIstzeit) arrive · (PROJEKTIERUNG, demande M6 avant hf/1126) : +5, épingle suivie 1 pour 1 — les cinq fiches de projektierungRepository (speichern, loeschen, indexNeuAufbauen, regelwerkSpeichern, regelwerkZuruecksetzen) portent chacune leur `ohne.NOTIFICATION` (N0, mesuré par le Gate Sweep). Avant : 307, gel 41 · 15.11.2026 (M6.DIAG, régénérations confiées par M4 6b5s) : +1, koordinationRepository.faktenGesehen (GF-21, ee0ba7a072) — la porte que le Gate Sweep ne voyait pas (défaut D1, 632c8c1410) ; sans sa fiche erzeugeKontrollen s'arrêtait sur fehlendeFakten et rendait 0 jour. Son ohne.NOTIFICATION porte un N0 MESURÉ : 0 notificationsRepository et 0 melde( dans faktenGesehenLauf (koordination/repository.js:2212-2234) ; allumée, la seule cloche est celle de l'Aufgabe, posée par la porte des tâches (todoSpeichern, l.2228). // train 41 · 15.11.2026 (OUI M4 03:26Z, contrôle CTRL) : +1 rechnungRepository.zuruecksetzen (T41 ln-a) — la fiche FAKTEN que le 41 n'avait pas, alors que la porte existait déjà dans la source ; sans elle erzeugeKontrollen s'arrêtait sur fehlendeFakten et rendait 0 jour. Son ohne.NOTIFICATION porte un N0 VOULU, pas un trou : un retour arrière n'attribue rien de neuf, donc la cloche « Rechnung einer Baustelle zugeordnet » reçue à la pose ne doit pas avoir de jumelle — le commentaire de la porte le dit en toutes lettres (ln/rechnungRepository.js:387-388). // train 41 · 14.11.2026 (OUI M4 par CTRL 17:15Z) : +2, les DEUX fiches FAKTEN uk posées par M5 (97f3aaaa1b) — urlaubKuerzungRepository.entscheiden et .zuruecknehmen. MESURÉ dans la source, pas relevé de mémoire : 0 `notificationsRepository` et 0 `melde(` dans urlaubKuerzungRepository.js comme dans la logique pure urlaubKuerzung.js — aucun avis ne part aujourd'hui. Les deux fiches n'en disent pourtant PAS la même chose, et le compte ne doit pas l'aplatir : .zuruecknehmen déclare N0 (« aucun avis ne part », ergebnis ok) ; .entscheiden déclare un TROU CONNU, jugé rot N1 au registre (« la décision ne sonne aucune cloche au Mitarbeiter ; la garde manque dans la source, hors de ce lot »). Les deux emploient l'échappatoire `ohne.NOTIFICATION` : c'est pourquoi le compte monte de deux. // gel 39 · 14.11.2026 (OUI M4 13:15Z, par CTRL) : +3, les trois fiches que le gel réclamait — gfLeitlinienRepository.speichern, abwesenheitTor.ausDurchfuehrungErledigen et lnManagementRepository.tankbelegDateiWiederherstellen. Sans elles erzeugeKontrollen s'arrêtait sur fehlendeFakten et rendait 0 jour (GESTEN = 0). Chacune porte un ohne.NOTIFICATION avec son N0 MESURÉ : 0 notificationsRepository ni melde( dans le corps de la porte (koordination/gfLeitlinien.js ; abwesenheit/repository.js:256-277 + ausDurchfuehrung.js:52-61 ; ln/managementRepository.js:1109). // train 38 · 13.11.2026 (acte déclaré, OUI M4 voie A …r6rg) : +2, les fiches abwesenheitAenderungTor.aenderungBeantragen et .aenderungEntscheiden (T06, N0 mesuré : 0 notificationsRepository dans le corps des deux portes, repository.js:364-435, ni dans aenderung.js / aenderungSpur.js). zéro-rouge · 11.11.2026 : +2, les fiches kraftstoffRepository.wochenBegruendungSpeichern et .ausgabeKlassieren (HOTFIX-FLOTTE K-PROGNOSE fe4df4ccd6, N0 mesuré : 0 notificationsRepository dans le corps des deux portes). Train 7 · 09.11.2026 : +2, les fiches FAKTEN alleProfilRepository.lesen et .setzen (KOMM-12 7c5f4a1c0b). Train 24 · 07.11.2026 : +7, les fiches de la messagerie Dispo-Team venues de la prod (dispoteam-modern ec72fab80, via hotfix-accueil 220b6a87b) — dispoNachrichtenRepository.aufgabeVermerken, .gelesen, .uebernehmen, .aufgabeAbgelehnt, .aufgabeErledigt, .erinnerungAbsagen, .zustellen ; train 24 · 07.11.2026 : +1, unterkunftZahlungRepository.planAbgleichen (fiche du lot unterkunft-f2, 777c5e2e2) ;   // 05.11.2026 (lot L1, fiches des portes rangées « L » qui écrivent) : +13, N0 — todoRepository +1 (43b4de6e1), notificationsRepository +8 (0a02a5bf4), sonstigeAntraegeRepository +3 (d256ec83f), dokumentAblage.akzeptanzZuruecknehmen +1 (e23ed5ba2) ; 05.11.2026 : −3, trois `ohne.NOTIFICATION` remplacés par des cloches de retrait (`wirkung: retrait`), désormais jugées (banc 0c639d356) ; 03.11.2026 : +3, les fiches dispoNachrichtenRepository.aufgabeVermerken, .gelesen et .uebernehmen (Dispo-Team, N0) ; 31.10.2026 : +1, la fiche abwesenheitTor.zurueckziehen (FEHLER 71 b, N0) ; 30.10.2026 : +2, les fiches baustellenQrRepository.baustellenQrErzeugen et .baustellenQrEntziehen (Meldung 11, N0) ; 27.10.2026 : +2, les fiches zeitbefundNamenRepository.umhaengen et sonderfallNamenRepository.umhaengen (R3.3, N0) ; +1, la fiche de bestaetigungNamenRepository.umhaengen (N0) ; +1, abwesenheitTor.erfassen (R3.2 F9, N0) · 17.11.2026 (HF22) : +1, lnDrehenRepository.lnDrehen (ohne.NOTIFICATION, N0 lu dans la source) · avant, 307 : gel 41 · 15.11.2026 (M6.DIAG, régénérations confiées par M4 6b5s) : +1, koordinationRepository.faktenGesehen (GF-21, ee0ba7a072) — la porte que le Gate Sweep ne voyait pas (défaut D1, 632c8c1410) ; sans sa fiche erzeugeKontrollen s'arrêtait sur fehlendeFakten et rendait 0 jour. Son ohne.NOTIFICATION porte un N0 MESURÉ : 0 notificationsRepository et 0 melde( dans faktenGesehenLauf (koordination/repository.js:2212-2234) ; allumée, la seule cloche est celle de l'Aufgabe, posée par la porte des tâches (todoSpeichern, l.2228). // train 41 · 15.11.2026 (OUI M4 03:26Z, contrôle CTRL) : +1 rechnungRepository.zuruecksetzen (T41 ln-a) — la fiche FAKTEN que le 41 n'avait pas, alors que la porte existait déjà dans la source ; sans elle erzeugeKontrollen s'arrêtait sur fehlendeFakten et rendait 0 jour. Son ohne.NOTIFICATION porte un N0 VOULU, pas un trou : un retour arrière n'attribue rien de neuf, donc la cloche « Rechnung einer Baustelle zugeordnet » reçue à la pose ne doit pas avoir de jumelle — le commentaire de la porte le dit en toutes lettres (ln/rechnungRepository.js:387-388). // train 41 · 14.11.2026 (OUI M4 par CTRL 17:15Z) : +2, les DEUX fiches FAKTEN uk posées par M5 (97f3aaaa1b) — urlaubKuerzungRepository.entscheiden et .zuruecknehmen. MESURÉ dans la source, pas relevé de mémoire : 0 `notificationsRepository` et 0 `melde(` dans urlaubKuerzungRepository.js comme dans la logique pure urlaubKuerzung.js — aucun avis ne part aujourd'hui. Les deux fiches n'en disent pourtant PAS la même chose, et le compte ne doit pas l'aplatir : .zuruecknehmen déclare N0 (« aucun avis ne part », ergebnis ok) ; .entscheiden déclare un TROU CONNU, jugé rot N1 au registre (« la décision ne sonne aucune cloche au Mitarbeiter ; la garde manque dans la source, hors de ce lot »). Les deux emploient l'échappatoire `ohne.NOTIFICATION` : c'est pourquoi le compte monte de deux. // gel 39 · 14.11.2026 (OUI M4 13:15Z, par CTRL) : +3, les trois fiches que le gel réclamait — gfLeitlinienRepository.speichern, abwesenheitTor.ausDurchfuehrungErledigen et lnManagementRepository.tankbelegDateiWiederherstellen. Sans elles erzeugeKontrollen s'arrêtait sur fehlendeFakten et rendait 0 jour (GESTEN = 0). Chacune porte un ohne.NOTIFICATION avec son N0 MESURÉ : 0 notificationsRepository ni melde( dans le corps de la porte (koordination/gfLeitlinien.js ; abwesenheit/repository.js:256-277 + ausDurchfuehrung.js:52-61 ; ln/managementRepository.js:1109). // train 38 · 13.11.2026 (acte déclaré, OUI M4 voie A …r6rg) : +2, les fiches abwesenheitAenderungTor.aenderungBeantragen et .aenderungEntscheiden (T06, N0 mesuré : 0 notificationsRepository dans le corps des deux portes, repository.js:364-435, ni dans aenderung.js / aenderungSpur.js). zéro-rouge · 11.11.2026 : +2, les fiches kraftstoffRepository.wochenBegruendungSpeichern et .ausgabeKlassieren (HOTFIX-FLOTTE K-PROGNOSE fe4df4ccd6, N0 mesuré : 0 notificationsRepository dans le corps des deux portes). Train 7 · 09.11.2026 : +2, les fiches FAKTEN alleProfilRepository.lesen et .setzen (KOMM-12 7c5f4a1c0b). Train 24 · 07.11.2026 : +7, les fiches de la messagerie Dispo-Team venues de la prod (dispoteam-modern ec72fab80, via hotfix-accueil 220b6a87b) — dispoNachrichtenRepository.aufgabeVermerken, .gelesen, .uebernehmen, .aufgabeAbgelehnt, .aufgabeErledigt, .erinnerungAbsagen, .zustellen ; train 24 · 07.11.2026 : +1, unterkunftZahlungRepository.planAbgleichen (fiche du lot unterkunft-f2, 777c5e2e2) ;   // 05.11.2026 (lot L1, fiches des portes rangées « L » qui écrivent) : +13, N0 — todoRepository +1 (43b4de6e1), notificationsRepository +8 (0a02a5bf4), sonstigeAntraegeRepository +3 (d256ec83f), dokumentAblage.akzeptanzZuruecknehmen +1 (e23ed5ba2) ; 05.11.2026 : −3, trois `ohne.NOTIFICATION` remplacés par des cloches de retrait (`wirkung: retrait`), désormais jugées (banc 0c639d356) ; 03.11.2026 : +3, les fiches dispoNachrichtenRepository.aufgabeVermerken, .gelesen et .uebernehmen (Dispo-Team, N0) ; 31.10.2026 : +1, la fiche abwesenheitTor.zurueckziehen (FEHLER 71 b, N0) ; 30.10.2026 : +2, les fiches baustellenQrRepository.baustellenQrErzeugen et .baustellenQrEntziehen (Meldung 11, N0) ; 27.10.2026 : +2, les fiches zeitbefundNamenRepository.umhaengen et sonderfallNamenRepository.umhaengen (R3.3, N0) ; +1, la fiche de bestaetigungNamenRepository.umhaengen (N0) ; +1, abwesenheitTor.erfassen (R3.2 F9, N0)
    // la fiche de cette porte ne porte qu'un `ohne.RÜCKWEG`
    const i = k.indexOf('"lnDossierRepository.phaseZuruecknehmen":');
    const fiche = k.slice(i, k.indexOf("\n", i));
    expect(fiche).toContain('"ohne":{"RÜCKWEG"');
    expect(fiche.includes('"NOTIFICATION"')).toBe(false);
    // et le produit, lui, est juste : le retrait EST le chemin de retour
    expect(fiche).toContain("la cloche ln-phase a disparu de dispo:lnb");
    expect(readFileSync(DOSSIER, "utf8")).toContain("await notificationsRepository.zurueckziehen(glockenId(k));");
  });
});
