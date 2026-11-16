# REGISTRE NOMS — fichiers qui gardent des noms de personnes RÉELLES (chemins seuls, AUCUN nom)

M5 · 2026-11-16 06:29Z, sur l'ordre de M4 (xrdi). Règle : les personnes de la démo et des fixtures sont TRAITÉES COMME RÉELLES (propriétaire ; M4 zlpo, g5v4). Seul écrivain des remplacements : M1.liaison-m3.
Portée de cette section : les 140 fichiers touchés par le lot du nom neutre m5/t43-nom-neutre-1115 (7626da8b2a..c0c600b2a1), en ne gardant que ceux où il reste au moins un nom complet ou une forme identifiant.
Source des comptes : travail/M5/T43/inventaire-noms-2.txt, pris à la tête c0c600b2a1, avec la même liste de 123 noms, gardée hors dépôt. Ce sont des comptes, pas des noms.
Colonnes : chemin · noms complets · formes identifiant · catégorie · vague.
Total : 137 fichiers — app 2, banc/fixture 71, docs 61, registre 1, scripts 2

Vagues :
- NOMS-1 (44) : les fichiers d'app sont déjà dans m5/t44-noms-1-1115 @0708863389.
- NOMS-2a : bancs et fixtures. NOMS-2b : scripts. NOMS-2c : docs (avec le PDF handbuch à régénérer).
- Registre : on ne réécrit jamais. On ajoute une berichtigung par schreibeEintrag, sur décision de M4, comme pour K-1979.
Aucune vague ne bloque le 43 (M4, xrdi).

**ÉCART TROUVÉ par M5 (09:50Z) :** un nom réel manque à la liste de 123 noms qui a servi aux comptes. C'est le 20e couple « Mot Mot », dans l'ordre alphabétique, de scripts/handbuch/inhalt/unterweisung/teilnehmer.mjs et de l'ALIASES de scripts/build-schein-archive.py. Il est dans **90 fichiers** du dépôt à 4672bbf22b, dont 1 seul sous src/ (le banc messung-r01). Les comptes ci-dessous ne le contiennent donc PAS. Ils sont un MINIMUM. Recomptage demandé à M1.liaison-m3, avec ces deux sources en plus de sa liste.

## Fichiers

src/lib/dispoImport.js · 3 · 0 · app · NOMS-1 (44)
src/modules/bestaetigung/repository.js · 16 · 0 · app · NOMS-1 (44)
l204-net-apres-acceptation.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
l204-net-apres-refus.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
l204-net-baseline.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
l204-net-final.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
l205-net-avant-ecriture.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
l205-net-final.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
l206-net-final.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
l207-apres-ro-2.json · 184 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l207-lohn-fr.json · 120 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l207-lohn-pl.json · 120 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l207-lohn-ro.json · 120 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l207-lohn-tr.json · 120 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l207-net-final.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
l208-net-final.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-de-01-material-lage.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-de-03-schuldfrage.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-de-04-projekt-loeschen.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-de-05-stundenloehne-zusaetze.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-de-09-lohn-buero.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-de-10-lohn-klaerung.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-de-11-wochenplan-filter.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-fr-01-material-lage.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-fr-03-schuldfrage.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-fr-04-projekt-loeschen.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-fr-05-stundenloehne-zusaetze.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-net-final.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-pl-01-material-lage.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-pl-03-schuldfrage.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-pl-04-projekt-loeschen.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-pl-05-stundenloehne-zusaetze.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-ro-01-material-lage.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-ro-03-schuldfrage.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-ro-04-projekt-loeschen.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-ro-05-stundenloehne-zusaetze.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-ro-09-lohn-buero.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-ro-10-lohn-klaerung.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-ro-11-wochenplan-filter.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-tournee-de-A.json · 120 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-tournee-ro-A.json · 120 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-tournee-tr-A.json · 120 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-tr-01-material-lage.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-tr-03-schuldfrage.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-tr-04-projekt-loeschen.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-tr-05-stundenloehne-zusaetze.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-tr-09-lohn-buero.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-tr-10-lohn-klaerung.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l210-tr-11-wochenplan-filter.json · 60 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
l211-net-final.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
l213-net-ecriture-nom-libre.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
l213-net-final.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
l213-net-verdict-final.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n321-reseau.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n322-reseau.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n323-reseau-Bprime.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n323-reseau-final-l195b.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n324-reseau-adoption.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n324-reseau-l195-exports.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n324-retest-reseau.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n325-reseau-apres-correctif.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n325-reseau-l195-point-d.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n325-reseau.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n326-reseau-l195-fahrgemeinschaft.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n326-reseau-l201.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n340-reseau-final.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n66-reseau-final.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
n66-reseau-rest.txt · 0 · 1 · banc/fixture · NOMS-2a (bancs et fixtures)
src/__tests__/abgerechnet-traegt-die-zahlen-09-10.test.js · 9 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
src/lib/__tests__/wortlaut-377-dieses-blatt.test.js · 2 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
src/lib/__tests__/wortlaut-440-das-ganze-jahr-der-dispo.test.js · 40 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
src/lib/dispo/__tests__/wortlaut-527-woche-ersetzen.test.js · 11 · 4 · banc/fixture · NOMS-2a (bancs et fixtures)
src/modules/lohn/__tests__/messung-r01-k1545-abgerechnet-etat-non-remis.test.js · 22 · 0 · banc/fixture · NOMS-2a (bancs et fixtures)
docs/ANFORDERUNGEN-WORTLAUT.md · 14 · 3 · docs · NOMS-2c (docs)
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/S5B/mesure-s065.json · 65 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/S5B/mesure-tripc.json · 65 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/CH23-CH24/chap23-24.json · 74 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/CH27/chap27.json · 106 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/CH28/chap28.json · 264 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S029-S030-sans-nom/S029-S030-sans-nom-2026-10-22T12-21-11-677Z.json · 65 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S096-S097/chap19.json · 9 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S113-bestaetigungen/sonde.json · 65 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap14-explore/EXPLORE4-2026-10-21T21-05-57-823Z.json · 65 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap6-7-25-creneau-chefin/creneau-chefin-2026-10-22T20-59-29-906Z.json · 234 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/s5-transversaux/brut.json · 0 · 5 · docs · NOMS-2c (docs)
docs/AUTOPILOT/CLAUSE-377-FUSION-2026-10-07/woche-05.10-11.10.26.json · 153 · 71 · docs · NOMS-2c (docs)
docs/AUTOPILOT/CLAUSE-377-FUSION-2026-10-07/woche-12.10-18.10.26.json · 40 · 2 · docs · NOMS-2c (docs)
docs/AUTOPILOT/CLAUSE-377-FUSION-2026-10-07T19-45-04Z/woche-05.10-11.10.26.json · 153 · 71 · docs · NOMS-2c (docs)
docs/AUTOPILOT/CLAUSE-377-FUSION-2026-10-07T19-45-04Z/woche-12.10-18.10.26.json · 40 · 2 · docs · NOMS-2c (docs)
docs/AUTOPILOT/CLAUSE-377-LECTURE-KW41-KW42.md · 99 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/K0079-OFFENER-POSTEN-REICHWEITE.json · 4 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/R11-L180-L221-RADAR.json · 60 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/R12-A3-WERKSTATT-ZUORDNUNG-PROBE.json · 60 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/R12-A6-DOUBLE-ZUORDNUNG-PROBE.json · 60 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/S06-VOIE2-RECON.json · 60 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/S06-VOIE2-RECON2.json · 126 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE2.json · 823 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE3.json · 823 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE4.json · 829 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE5.json · 835 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE8.json · 844 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-KONF2-S29N2-B.json · 20 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE1-v2.json · 20 · 1 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE2-C.json · 6 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE2-MESUREUR2B.json · 60 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE3-S38S39.json · 24 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE3-SUIVI.json · 111 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE5-S15C.json · 60 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE5-S15D.json · 60 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE5.json · 11 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-KORREKTOR-K1802-P5.json · 835 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-N379-VERT.json · 67 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-N380-P7-VERT.json · 67 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-N382-VERT.json · 67 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-N384-AVANT.json · 67 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-N384-P7-VERT.json · 65 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-N385-ROUGE.json · 8 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-N385-VERT.json · 68 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-N386-AVANT.json · 8 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-N386-VERT.json · 69 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-N387-P7-VERT.json · 69 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-PORTE-P5.json · 872 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-PORTE-P7.json · 872 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-RONDE-A.json · 823 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-TICKET.json · 591 · 1 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-TICKET2.json · 760 · 1 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/SCHIRM-TICKET3.json · 839 · 1 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/VT10F-NEU-k001-k016.json · 43 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/VT10F-NEU-s46-48.json · 12 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/VT10F-SCHIRM-STAGING.json · 364 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/WOCHENPLAN-MAQUETTE-399/maquette.html · 34 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/f310-bericht-production-angewendet.json · 14 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/f310-bericht-staging-angewendet.json · 14 · 0 · docs · NOMS-2c (docs)
docs/handbuch/unterweisung-mitarbeiter.html · 7 · 0 · docs · NOMS-2c (docs)
docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl · 98 · 5 · registre · append-only : berichtigung seule, décision M4
scripts/build-schein-archive.py · 134 · 0 · scripts · NOMS-2b (scripts)
scripts/handbuch/inhalt/unterweisung/teilnehmer.mjs · 7 · 0 · scripts · NOMS-2b (scripts)

PROCHAINE ÉTAPE : M1.liaison-m3 prépare NOMS-2a sur une branche m5/…, à partir de la tête du 43 une fois posée ; M5 vérifie par comptes seuls.

## NOMS-3 — ARBRE ENTIER (registre étendu, M4 wxnv ; CTRL k65s)

M5 · 2026-11-16 10:13Z. Arbre : gel du 43, 4672bbf22b. Chemins et comptes seuls, AUCUN nom.
Liste : les 2 sources du dépôt, scripts/handbuch/inhalt/unterweisung/teilnehmer.mjs et l'ALIASES de scripts/build-schein-archive.py (l.23-103). Formes : « Prénom Nom », « Nom, Prénom », « Nom Prénom », sans tenir compte de la casse. 230 formes. Les 2 sources elles-mêmes sont exclues (à traiter à part par M4).
La liste de 128 de M1.liaison-m3 n'est pas sur ce poste : il doit la passer sur cette même liste de fichiers et ajouter ce qui manque. Les comptes sont donc un MINIMUM.
Méthode : git grep -F -i -o sur l'arbre, occurrences par fichier.
Total : 349 fichiers, 8967 occurrences — app 26, banc/fixture 137, scripts 10, docs 176 (dont docs/AUTOPILOT 159).
Déjà dans une branche de nettoyage (NOMS-1 ou NOMS-2a) : 59 fichiers, à re-mesurer à leur tête. La colonne « registre » dit si le fichier est déjà dans la section du nom neutre (comparaison par chemin ou nom de fichier, approchée).

Vagues, toutes au 44, aucune ne bloque le 43 :
- NOMS-3a : code d'app (src/ hors bancs), EN TÊTE. Démo et diagnose compris.
- NOMS-3b : bancs et fixtures. Avec le même contrôle « expect() égaux » que NOMS-2a.
- NOMS-3c : scripts.
- NOMS-3d : docs, dont docs/AUTOPILOT.
- NOMS-3a, DÉCIDÉ par M5 (10:24Z, liaison-m3 yv9i) : pas de branche 3a. Les 4 lignes de commentaire qui restent vont en 1 commit au-dessus de NOMS-1 @0708863389. Les 2 diagnose générés seront régénérés au 44, quand la garde de gate-sweep sera verte (DIAG/M4). App.jsx et styles.js attendent la pose des lignes NOMS-1 par M4. wocheErsetzenPlan attend l'allumage de NOMS-A.
- Complément de la liste de 128 : travail/M5/NOMS/NOMS-3-complement-128.txt (M1.liaison-m3), 502 fichiers en plus. Le registre avec ce complément reste un MINIMUM.
- NOMS-3b (10:47Z, M5) : m5/t44-noms-3b-1116 @9ee8fabb6e, 61 fichiers. CONFORME, sauf public/impressum.html et public/datenschutz.html : ce sont les pages légales publiques. Le nom réel du responsable y est voulu. Reco à M4 : les remettre comme à 4672bbf22b par un commit neuf, et les noter « nom légal voulu, exclu ». **M4 DÉCIDÉ OUI (DECISIONS 10:52Z)**, CTRL d'accord (kql5). Conflit démo / NOMS-2a : résolu en faveur de NOMS-2a.
- ALLOWLIST des mesures sans nom (nom légal voulu, exclu) : public/impressum.html ; public/datenschutz.html.
- Exclus voulus : la migration appliquée supabase/migrations/20261021225500_* (jamais réécrite, à M4). 4 bancs attendent NOMS-A ou 3c. Les 22 restes des fichiers déjà en branche (NOMS-3b-restes-exclus.txt) iront en NOMS-3b' après la fusion par l'ASM.
- NOMS-3e (après 3d, M4 rr69 10:18Z) : les 2 sources SORTENT du dépôt. Fichier non suivi + .gitignore, et un banc qui échoue si elles reviennent. L'historique n'est pas réécrit.
- NOMS-3c (11:22Z) : m5/t44-noms-3c-1116 @a6c2db26f4, 60 scripts, CONFORME (M5). Se pose AVEC ou APRÈS la démo (table démo5). Les 17 JSON css-mobil seront régénérés par M2.nav37 après la pose. Rôles : travail/M5/NOMS/NOMS-3c-roles.txt.
- NOMS-3f (M4 mtyf, 11:22Z) : les 9 scripts « clé réelle » sortent leurs listes du dépôt, avec NOMS-3e. Fichier local non suivi, .gitignore, banc qui échoue si elles reviennent. Le témoin passe par une variable, jamais par le code. Le navigateur reste à nav37.
- qcm-f8 ③ rouge sur le gel 43 : DIAG au 44 (T44.15). Ce n'est pas un effet de NOMS.
- NOMS-3d (docs) : GO, m5/t44-noms-3d-1116 sur 4672bbf22b.
- NOMS-3d (11:50Z) : m5/t44-noms-3d-1116 @fa187ed54c, 67 docs, CONFORME (M5 et CTRL). Se pose AVEC ou APRÈS la démo. Rôles : travail/M5/NOMS/NOMS-3d-roles.txt.
- M4 ixs4 : B de 3d → traitement 3f. C (153 générés) et D (13 protégés) → NOMS-3g (T44.17) :
  - ils sortent de l'arbre vers une archive hors dépôt, et un renvoi chemin + md5 reste ;
  - pas de réécriture d'historique, et un banc anti-retour ;
  - le Handbuch est régénéré après 3e ;
  - CTRL mesure les PDF en texte extrait avant la pose.
- v10.loi ③c, rouge sur le gel : DIAG au 44 (T44.15), avec qcm-f8.
Écrivain unique des remplacements : M1.liaison-m3. M5 pilote, CTRL mesure.

Colonnes : chemin · occurrences · catégorie · vague · registre.

src/diagnose/gate-sweep.json · 2 · app · NOMS-3a (code d'app, en tête) · registre=non
src/diagnose/seiten-abdeckung.json · 3 · app · NOMS-3a (code d'app, en tête) · registre=non
src/legacy/App.jsx · 2 · app · NOMS-3a (code d'app, en tête) · registre=non
src/lib/demo/altSchirme.demodata.js · 1 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/lib/demo/zwillingKette.demodata.js · 5 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/lib/demoData.js · 19 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/lib/dispo/wocheErsetzenPlan.js · 6 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/lib/dispoImport.js · 2 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
src/lib/fitElba/bereinigen.js · 1 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/lib/format.js · 2 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/lib/sakra-mappe.js · 1 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/modules/antraege/demoSonstige.js · 1 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/modules/bestaetigung/repository.js · 6 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
src/modules/einsatzsteuerung/logic.js · 1 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/modules/fahrgemeinschaft/repository.js · 2 · app · NOMS-3a (code d'app, en tête) · registre=non
src/modules/fuhrpark/repository.js · 1 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/modules/kraftstoff/components/KraftstoffNavigationsListe.jsx · 1 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/modules/kraftstoff/repository.js · 3 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/modules/lohn/repository.js · 1 · app · NOMS-3a (code d'app, en tête) · registre=non
src/modules/material/components/MaterialVerfolgung.jsx · 1 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/modules/material/logic.js · 2 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/modules/material/repository.js · 2 · app · NOMS-3a (code d'app, en tête) · registre=non
src/modules/notifications/repository.js · 3 · app · NOMS-3a (code d'app, en tête) · registre=non
src/modules/unterkunft/repository.js · 1 · app · NOMS-3a (code d'app, en tête) · registre=non
src/modules/verwaltung/antragZuordnung.js · 2 · app · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=non
src/styles.js · 2 · app · NOMS-3a (code d'app, en tête) · registre=non
RAPPORT-m1-ba-04-chantier-2-1111.md · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
l207-apres-ro-2.json · 72 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l207-lohn-fr.json · 48 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l207-lohn-pl.json · 48 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l207-lohn-ro.json · 48 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l207-lohn-tr.json · 48 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l208-sweep-F.json · 8 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
l210-de-01-material-lage.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-de-03-schuldfrage.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-de-04-projekt-loeschen.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-de-05-stundenloehne-zusaetze.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-de-09-lohn-buero.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-de-10-lohn-klaerung.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-de-11-wochenplan-filter.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-fr-01-material-lage.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-fr-03-schuldfrage.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-fr-04-projekt-loeschen.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-fr-05-stundenloehne-zusaetze.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-pl-01-material-lage.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-pl-03-schuldfrage.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-pl-04-projekt-loeschen.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-pl-05-stundenloehne-zusaetze.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-ro-01-material-lage.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-ro-03-schuldfrage.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-ro-04-projekt-loeschen.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-ro-05-stundenloehne-zusaetze.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-ro-09-lohn-buero.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-ro-10-lohn-klaerung.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-ro-11-wochenplan-filter.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-tournee-de-A.json · 48 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-tournee-ro-A.json · 48 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-tournee-tr-A.json · 48 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-tr-01-material-lage.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-tr-03-schuldfrage.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-tr-04-projekt-loeschen.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-tr-05-stundenloehne-zusaetze.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-tr-09-lohn-buero.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-tr-10-lohn-klaerung.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
l210-tr-11-wochenplan-filter.json · 24 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
src/__tests__/abgerechnet-traegt-die-zahlen-09-10.test.js · 4 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
src/__tests__/agenten-fix-app-boot-ablauf-und-refus-uebersetzt.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/agenten-fix-m8-ronde9-k1949-tisch-ohne-messung-2026-09-04.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/agenten-reset-september-werkzeug.test.js · 9 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/agenten-zeugen-wiederherstellen.test.js · 4 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/audit.storno-fahrgemeinschaft.test.js · 9 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/audit.storno-kraftstoff.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/bugs947/l04/S079-7.test.js · 6 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/excel-import-zuruecknehmen.test.js · 9 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/excel-import-zusammenfuehren.test.js · 6 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/hotfix4-signatur-pad-layout.test.jsx · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/interaktion.assistent-dokumente.test.js · 7 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/interaktion.fahrgemeinschaft-empfehlung.test.js · 4 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/interaktion.urlaub-freigabe.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/interaktion.vortag-absenz.test.js · 3 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/l-revue-b-1111/p098-2-prepfile-erlaubt.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/lauf4/befunde-08-die-glocke-der-antwort-ohne-identitaet.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/lauf4/harmonie-coque-menu.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/lauf500.familie01.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/lauf500.familie01b.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/m2-p067-6-1111/demo-tausch-eine-quelle-pglite.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/mod-gemeinsam-1111/modulsuche-eine-kaputte-zeile.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/mod-zeitbefund-1111/p062-korrektur-kategorie-tippen.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/mod-zeitbefund-1111/p092-ist-zukunft-freigabe.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/n393-der-arbzg-schluessel-wurde-nie-normalisiert.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/parcours-029-1111/stamm-umbenennen-ohne-recht.test.js · 7 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/parcours-030-1111/lupe-antrag-roher-typ.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/parcours-033-1111/rueckzahlung-fall-datum-und-grund.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/parcours-033-1111/suche-tag-der-schicht.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/parcours-092-1111/ist-zukunft-freigabe.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/parcours-098-1111/lohnabrechnung-nur-pdf-foto.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/preuves-1111/p068-azk-ungueltig.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/rev-components-1111/p033-f1-doppeltipp-frage.sonde.mjs · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/szenario200.02-plan.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/szenario200.04-bureaux.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/u-app1-d-1111/p056-lohnabrechnungen.test.js · 5 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/u-prep1-1111/p026-1.test.js · 3 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/u-prep1-1111/p026-4.test.js · 5 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/u-prep1-1111/p041-v2.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/w-kw44-dispo/anlegen-false-erfindet-keine-fiche.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/zero-ouv-1111/p030-lupe-antrag-roher-typ.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/zero-ouv-1111/p033-rueckzahlung-fall-datum-und-grund.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/zero-ouv-1111/p033-suche-tag-der-schicht.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/__tests__/zero-p051-075/p068-lohn-akteur-name.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/lib/__tests__/bereitschaft.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/lib/__tests__/impakt.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/lib/__tests__/n325-der-stille-filter-nannte-seinen-grund-nicht.test.js · 12 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/lib/__tests__/wortlaut-377-dieses-blatt.test.js · 2 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
src/lib/__tests__/wortlaut-440-das-ganze-jahr-der-dispo.test.js · 16 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
src/lib/__tests__/z6-was-zur-unterschrift-wartet.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/lib/__tests__/z8-ein-ln-umfasst-alle-kaesten.test.js · 6 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/lib/demo/__tests__/wortlaut-484-die-demo-erklaert-die-app.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/lib/dispo/__tests__/kw42-klassor-8-alle-namen.test.js · 6 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/lib/dispo/__tests__/kw42-klassor-8-hiba-ohne-wochenendkopf.test.js · 12 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/lib/dispo/__tests__/okt-entscheidungen.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/lib/dispo/__tests__/wortlaut-527-woche-ersetzen.test.js · 4 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
src/lib/fitElba/__tests__/bereinigen-09-10.test.js · 4 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/antraege/__tests__/agenten-axe-r03-a1-a4-a10-a12-a15-rechte-ausloeser-zeit-wortlaut.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/antraege/__tests__/agenten-axe-r03-a3-a5-a6-vorschuss-leben-raender-wiederholung.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/antraege/__tests__/ba09-e1-storno-gleicher-monat.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/audit/__tests__/suche-quellen-qm.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/bestaetigung/__tests__/agenten-axe-r09-a1-a13-a15-prokura-und-spur.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/bestaetigung/__tests__/agenten-axe-r09-a2-a3-a11-a12-kette-leben-geld-zeit.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/bestaetigung/__tests__/agenten-axe-r09-a4-a5-a6-a7-a10-a14-und-quer.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/bestaetigung/__tests__/agenten-nachspiel-bestaetigung-erfassen-spur.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/bestaetigung/__tests__/agenten-r09-nachtraegliche-woche.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/bestaetigung/__tests__/einsatzleitung-entscheidet-und-nimmt-zurueck.test.js · 12 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/bestaetigung/__tests__/repository.test.js · 10 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/bestaetigung/__tests__/rueck.test.js · 12 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/dateien/__tests__/agenten-axe-r21-a2-a3-a13-die-verfolgte-datei.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/dateien/__tests__/agenten-axe-r21-a4-a11-a12-a15-osmose-geld-zeit-wortlaut.test.js · 3 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/dateien/__tests__/logic.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/datencenter/__tests__/sim5-x16-lang-ein-hauswort-wird-uebersetzt.test.jsx · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/dispoteam/__tests__/p047-team-schirm-browser.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/dokumentation/__tests__/dokumentation-logik.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/fuhrpark/__tests__/logic.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/ln/__tests__/agenten-ln-spur-einreichen.test.js · 8 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/ln/__tests__/wortlaut-nur-pdf-der-sakra-lud-ein-umbenanntes-foto-hoch.test.js · 4 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/lohn/__tests__/agenten-konf2-S07-die-glocke-lag-hinter-den-initialen.test.js · 7 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/lohn/__tests__/messung-r01-k1545-abgerechnet-etat-non-remis.test.js · 8 · banc/fixture · déjà traité (NOMS-1 / NOMS-2a) — à re-mesurer · registre=oui
src/modules/maTeamB1/__tests__/team-gesendet-host.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/material/__tests__/n261-die-reichweite-des-stornos-stand-nirgends.test.js · 11 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/material/__tests__/n264-eine-zeile-nannte-einen-traeger-fuer-zwei.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/material/__tests__/n317-der-grund-wurde-fuer-ein-verweigertes-storno-verlangt.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/mitteilungen/__tests__/chatListe.test.js · 3 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/notifications/__tests__/mod-notifications-1111-besen-krankmeldung.test.js · 3 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/notifications/__tests__/r33-zuruecknehmen-nur-wenn-etwas-offen.test.jsx · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/unterkunft/__tests__/konzept-repository.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/unterkunft/__tests__/r33-negative-ruhezeit-ist-doppeleinsatz.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/unterkunft/__tests__/sim5-a15-freigegeben-sonne-chez-le-ma.test.js · 5 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/unterkunft/__tests__/sim5-a15-le-plan-decide-le-manager-cherche.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/unterkunft/__tests__/suche-quellen-unterkunft.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/verwaltung/__tests__/agenten-konf2-S21-die-spalte-die-die-sonde-nie-las.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/verwaltung/__tests__/messung-k1728-ablaufmelden-nicht-am-boot.test.js · 2 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/verwaltung/__tests__/n215-das-erfundene-minus.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/verwaltung/__tests__/r33-einladung-adresse-korrigiert-und-doppelt.test.js · 1 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/verwaltung/__tests__/r33-urlaubskonto-jahr-und-zuordnung.test.js · 5 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
src/modules/verwaltung/__tests__/repository.test.js · 3 · banc/fixture · NOMS-3b (bancs et fixtures) · registre=non
scripts/css-mobil/a-kopf-vorher.json · 21 · scripts · NOMS-3c (scripts) · registre=non
scripts/css-mobil/a-kopf.json · 1 · scripts · NOMS-3c (scripts) · registre=non
scripts/dispo-fusion-kw41-42.mjs · 1 · scripts · NOMS-3c (scripts) · registre=non
scripts/ext11/befunde-captures.mjs · 1 · scripts · NOMS-3c (scripts) · registre=non
scripts/handbuch/maskieren-im-fenster.js · 3 · scripts · NOMS-3c (scripts) · registre=non
scripts/stammdaten/fit-bereinigen.mjs · 3 · scripts · NOMS-3c (scripts) · registre=non
scripts/v10/schirm/proben/lese-postfach-375-nach-311.schirm.mjs · 2 · scripts · NOMS-3c (scripts) · registre=non
scripts/v10/schirm/proben/s07-08-09-konf2-voie3.schirm.mjs · 1 · scripts · NOMS-3c (scripts) · registre=non
scripts/v10/schirm/proben/s35-s36-s37-konf2-voie2b.schirm.mjs · 1 · scripts · NOMS-3c (scripts) · registre=non
scripts/v10/schirm/proben/s66-registerimport-voie4.schirm.mjs · 1 · scripts · NOMS-3c (scripts) · registre=non
docs/ANFORDERUNGEN-WORTLAUT.md · 6 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/S5B/mesure-s065.json · 55 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/S5B/mesure-tripc.json · 55 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/ABW-X04-LOHNMONAT-LO-SETZEN/fix/rouge.txt · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/ABW-X14-ACCOUNT-02-O1/fix/rouge.txt · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/CATALOGUE-100SI-RELEVE/CATALOGUE-100SI-RELEVE-2026-10-22T12-07-39-044Z.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/CH23-CH24/chap23-24.json · 60 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/CH27/chap27.json · 85 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/CH28/chap28.json · 216 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/M01-SCHICHT-FROID-V2/m01-froid-v2-2026-10-23T03-37-10-151Z.json · 6 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S029-S030-sans-nom/S029-S030-sans-nom-2026-10-22T12-21-11-677Z.json · 55 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S096-S097/chap19.json · 7 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S113-bestaetigungen/sonde.json · 55 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/SUITE-COMPLETE-FUSION/suite-brute.txt · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/T15-objet/chefin.json · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/T15-objet/master.json · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/X16-LANG-HAUSWORT/fix/rouge.txt · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap14-explore/EXPLORE4-2026-10-21T21-05-57-823Z.json · 55 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap3-journal/chap3-reprise-droits-2026-10-24T17-44-38-201Z.json · 4 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap3-journal/chap3-reprise-droits-2026-10-24T17-50-46-760Z.json · 28 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap3-journal/chap3-reprise-droits-2026-10-24T17-51-33-286Z.json · 28 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap3-journal/chap8-verlauf-bonus-2026-10-22T12-21-41-402Z.json · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/chap6-7-25-creneau-chefin/creneau-chefin-2026-10-22T20-59-29-906Z.json · 189 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/t15-variants-detail/variants-detail-2026-10-25T08-12-15-510Z.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/fix/REGLE-DOPPELBELEGUNG.md · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/CLAUSE-377-FUSION-2026-10-07/bericht.json · 21 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/CLAUSE-377-FUSION-2026-10-07/woche-05.10-11.10.26.json · 105 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/CLAUSE-377-FUSION-2026-10-07/woche-12.10-18.10.26.json · 10 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/CLAUSE-377-FUSION-2026-10-07T19-45-04Z/bericht.json · 21 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/CLAUSE-377-FUSION-2026-10-07T19-45-04Z/woche-05.10-11.10.26.json · 105 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/CLAUSE-377-FUSION-2026-10-07T19-45-04Z/woche-12.10-18.10.26.json · 10 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/CLAUSE-377-LECTURE-KW41-KW42.md · 59 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/CPU-2210/ABW-CPU-SIGNAL-FANOUT/rouge.txt · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/EXT-11/RENDU-EXT-11.md · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/IMPORT-440-INVENTAR.md · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/INVENTAR-ANFORDERUNGEN-06-10-BIS-07-10.md · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/LISTEN-512/revue-apres.json · 16 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/LISTEN-512/revue-avant.json · 16 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/LN-511/apres-drei-schirme-mesure.json · 5 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/REPRISE-2026-10-01/memoire/anhoerung-db-vergabesperre.md · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/REPRISE-2026-10-01/memoire/db-anlage-cockpit-reprise.md · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/REPRISE-2026-10-01/memoire/lexware-zuordnung-mecanique.md · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/REPRISE-2026-10-01/suite-6ed1c25b-34-rouges.txt · 6 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/REPRISE-2026-10-02.md · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/06.json · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S07.confirm.json · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S07.fix.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S21.confirm.json · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S21.fix.json · 4 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S36.confirm.json · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/S21.fix.json · 4 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/ABBILDUNG-JOSAN-COCKPIT-2026-09-05.html · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/ABBILDUNG/verwaltung.html · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/BAUJOURNAL.md · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/FEHLER-GESEHEN-2026-09-05.md · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/K0079-OFFENER-POSTEN-REICHWEITE.json · 2 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/KAMPAGNE-STAND.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/R11-A2-CHIFFRE-SUIVI-PROBE.json · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/R11-A5-QUANTITE-ZERO-PROBE.json · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/R11-A5-RUECKGABE-PLAFOND-PROBE.json · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/R11-DEUXIEME-PASSAGE-SEC.json · 6 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/R11-L180-L221-RADAR.json · 24 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/R11-TEST61-UMBUCHUNG-PROBE.json · 4 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/R12-A3-WERKSTATT-ZUORDNUNG-PROBE.json · 24 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/R12-A6-DOUBLE-ZUORDNUNG-PROBE.json · 24 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl · 41 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/S06-VOIE2-RECON.json · 24 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/S06-VOIE2-RECON2.json · 50 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE2.json · 328 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE3-A9.json · 6 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE3.json · 328 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE4-A9.json · 12 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE4-R01.json · 6 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE4.json · 334 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE5-NAVI.json · 12 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE5.json · 340 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE8.json · 344 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE9-R01.json · 6 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE9-R07.json · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/SCHIRM-DIAG-VOIE5.json · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/SCHIRM-KONF-VOIE1-CHECK.json · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/SCHIRM-KONF2-S29N2-B.json · 8 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE1-v2.json · 7 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE2-C.json · 2 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE2-MESUREUR2B.json · 24 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE3-S38S39.json · 11 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE3-SUIVI.json · 46 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE5-S15C.json · 24 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE5-S15D.json · 24 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE5.json · 4 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-KORREKTOR-K1802-P5.json · 340 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-N378-VERT.json · 7 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/SCHIRM-N379-VERT.json · 31 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-N380-P7-VERT.json · 31 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-N382-VERT.json · 31 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-N384-AVANT.json · 31 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-N384-P7-VERT.json · 29 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-N385-ROUGE.json · 4 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-N385-VERT.json · 28 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-N386-AVANT.json · 4 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-N386-VERT.json · 28 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-N387-P7-VERT.json · 28 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-PORTE-P5.json · 354 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-PORTE-P7.json · 354 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-RONDE-A.json · 328 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-TICKET.json · 238 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-TICKET2.json · 310 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-TICKET3.json · 337 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/SCHIRM-VOIE4-VERIF2.json · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/VT10F-NEU-a9-r07-dokumente.json · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/V10/VT10F-NEU-k001-k016.json · 23 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/VT10F-NEU-s46-48.json · 6 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/V10/VT10F-SCHIRM-STAGING.json · 202 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/VT2609/LAUF-4/BANC-ESSAI/SCHNAPPSCHUSS-BANC-2026-11-25.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/BANC-ESSAI/SCHNAPPSCHUSS-BANC-2026-11-26.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/BANC-ESSAI/SCHNAPPSCHUSS-BANC-2026-11-27.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M3-HARMONIE-GROUPES.jsonl · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M3-HARMONIE.jsonl · 492 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-2026-11-26.jsonl · 14 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-2026-11-27.jsonl · 11 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-2026-11-28.jsonl · 4 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-2026-11-29.jsonl · 1 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-2026-11-30.jsonl · 9 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHIRM-HARMONIE.jsonl · 492 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-25.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-26.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-27.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-28.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-29.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-30.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-01.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-02.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-03.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-04.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-05.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-06.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-07.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-08.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-09.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-10.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-11.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-12.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-13.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-14.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-15.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-16.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-24.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-25.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-26.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-31.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2027-01-04.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2027-01-06.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2027-01-07.json · 3 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/PROBE/U-SCHIRME/BEWEIS-U-assistent-befehl.jsonl · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/PROBE/U-SCHIRME/BEWEIS-U-datencenter-zu-klaeren.jsonl · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/PROBE/U-SCHIRME/BEWEIS-U-machbarkeit.jsonl · 6 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/VT2609/PROBE/U-SCHIRME/BEWEIS-U-zeiterfassung.jsonl · 2 · docs · NOMS-3d (docs) · registre=non
docs/AUTOPILOT/WOCHENPLAN-MAQUETTE-399/maquette.html · 24 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/f310-bericht-production-angewendet.json · 7 · docs · NOMS-3d (docs) · registre=oui
docs/AUTOPILOT/f310-bericht-staging-angewendet.json · 13 · docs · NOMS-3d (docs) · registre=oui
docs/BA04-LN-1111/g9d.mjs · 1 · docs · NOMS-3d (docs) · registre=non
docs/BA04-LN-1111/welt-ln.mjs · 3 · docs · NOMS-3d (docs) · registre=non
docs/EINSATZSTEUERUNG/JOURNAL.md · 16 · docs · NOMS-3d (docs) · registre=non
docs/FINAL-ACCEPTANCE-REPORT.md · 1 · docs · NOMS-3d (docs) · registre=non
docs/TEST-ULTIME/ABDECKUNG.md · 3 · docs · NOMS-3d (docs) · registre=non
docs/TEST-ULTIME/DATA-LINEAGE.md · 2 · docs · NOMS-3d (docs) · registre=non
docs/TEST-ULTIME/EVENT-EFFECT.md · 1 · docs · NOMS-3d (docs) · registre=non
docs/TEST-ULTIME/INVARIANTS.md · 3 · docs · NOMS-3d (docs) · registre=non
docs/TEST-ULTIME/PASS-REGISTRY.md · 5 · docs · NOMS-3d (docs) · registre=non
docs/TEST-ULTIME/RETEST-QUEUE.md · 17 · docs · NOMS-3d (docs) · registre=non
docs/TEST-ULTIME/STATE-DIFFS.md · 14 · docs · NOMS-3d (docs) · registre=non
docs/TEST-ULTIME/SZENARIEN.md · 15 · docs · NOMS-3d (docs) · registre=non
docs/TEST-ULTIME/TEST-DATA.md · 1 · docs · NOMS-3d (docs) · registre=non
docs/TEST-ULTIME/WORTLAUT-COVERAGE.md · 1 · docs · NOMS-3d (docs) · registre=non
docs/TRAIN6/NUR-PDF-UND-OEFFENBAR/exigence1-rouge-avant-correctif.txt · 3 · docs · NOMS-3d (docs) · registre=non
docs/handbuch/unterweisung-mitarbeiter.html · 5 · docs · NOMS-3d (docs) · registre=oui

## NOMS-4 — le PRÉNOM DU PROPRIÉTAIRE (M6 pcsc, 15:56Z ; reco CTRL j5g1)
Le prénom seul du propriétaire compte comme nom de personne. Il fait exception à la règle « 2 mots ».
Comptes M5 sur fd99c35398, src + scripts, insensible à la casse, mot entier : 19 fichiers, 56 lignes. Même compte que CTRL.
Les pages légales (allowlist) ne sont pas dans la liste.
Remplacement par « le propriétaire » / « Proprietaire », comme la passe noms v3b (a12030d918). Écrivain unique : M1.liaison-m3. Branche m5/t44-noms-4-1116.
Bus : pas de réécriture de l'historique. Dans tout NOUVEAU message, on écrit « le propriétaire ».
Contrôle M5 : 0 occurrence dans travail/M5 et dans les messages envoyés par M5.
Colonnes : chemin · lignes.

src/modules/stammdaten/StammdatenSchirm.jsx · 13
src/__tests__/vt2609/welt/drehbuch-motive.mjs · 9
scripts/dispo/woche-ersetzen-tabellen.mjs · 8
src/modules/ma/MaPlan.jsx · 5
src/__tests__/vt2609/welt/drehbuch-zusatz.mjs · 4
src/modules/chat/components/DispoChatFaeden.jsx · 2
src/diagnose/seiten-abdeckung.json · 2
src/data/__tests__/wortlaut-225-der-block-hat-recht.test.js · 2
src/styles/responsive-gesamt.js · 1
src/modules/lohn/grundlohnVersionen.js · 1
src/modules/lohn/__tests__/mineurs/m8-lohn-glocken-garde.test.js · 1
src/modules/lohn/__tests__/mineurs/m11-grundlohn-zwei-saetze.test.js · 1
src/modules/dispoteam/audio/__tests__/dispoteam-audio.test.jsx · 1
src/modules/dispoteam/audio/__tests__/dispoteam-audio-branche.test.jsx · 1
src/components/__tests__/linien-logo.test.jsx · 1
src/__tests__/vt2609/welt/drehbuch.mjs · 1
src/__tests__/vt2609/welt/drehbuch-ketten.mjs · 1
src/__tests__/ma-erreichbarkeit/d5-push-einladung.test.js · 1
src/AuthGate.jsx · 1
