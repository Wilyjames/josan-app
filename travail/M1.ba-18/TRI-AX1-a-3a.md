# TRI AX1-a-3a — 11 premières branches de AX1-a-3 (travail/M5/TRI-OUBLIS.md) — M1.ba-18 (clone M5), 14.11
Référence : PROD = origin/coord/train-ecrans-5 @86cba9abef ; 39 = a/train39b-1113 @bfb0ff2e17. Lecture seule.
Méthode : fusion à blanc `git merge-tree --write-tree 86cba9abef <branche>`, puis `git diff 86cba9abef <arbre>` sur src/, supabase/migrations, supabase/functions, public/, index.html (hors bancs) ; chaque bloc de différence est relu contre le fichier de PROD (git show / git grep). Un conflit de fusion à blanc dont le côté PROD contient déjà le geste de la branche (en forme plus récente) = DÉJÀ.
Aucune des 11 têtes n'est ancêtre de PROD, du 38 (@945914d17c) ni du 39.

| branche | fonction (ce que ça fait) | verdict | preuve ou travail |
|---|---|---|---|
| a/u-app3-t34t45-1112 @343e98cd34 | T34 (faute-m3/ déplacé sous docs/) + merges de prod ; seul écart d'app : imports smart d'App.jsx l.225 | DÉJÀ | PROD src/legacy/App.jsx:225-227 porte les mêmes imports (JosanMarke, beifahrerFuer, kastenAnker) en forme plus récente (bandSieben, beifahrerPlanQuelleGeregelt via src/modules/assistent/arbzgRegelung.js) ; rien d'autre ne différerait |
| a/rev-statistik-1111 @75a62f2988 | c-stat 03-09, P038-1/2/4/5 : Schicht pas encore payée = « Lohn vorläufig » au Cockpit, lacune à la Wirtschaft ; double tap Speichern = un toast ; onglets de période 44 px | DÉJÀ | PROD src/modules/statistik/wirtschaft.js:1476 (unbestaetigt + lohnZaehlt, plus large que la branche) ; src/modules/statistik/components/WirtschaftCockpit.jsx:150 (lohnPforteMarkiert + lohnZaehlt) ; src/modules/statistik/components/StatistikBereich.jsx:1495 (KostenTab exporté, + useWurzelMarke) ; la fusion ne change aucun autre fichier |
| a/l-perf-1111 @3fadf21efd | C1b : le préchargement Kraftstoff part après `load` et au premier vrai repos (requestIdleCallback sans délai forcé), plus au démarrage | À REPRENDRE | absent de PROD et du 39 : src/lib/kraftstoffVorladen.js:5 lance encore `Promise.resolve().then(lade)` ; App.jsx:4352 garde `imLeerlauf(…, 4000)`. Travail : src/lib/imLeerlauf.js +17 (export `nachDemStart`), src/lib/kraftstoffVorladen.js +17/−1 (import + appel par nachDemStart) ; App.jsx non touché ; aucune clé, aucune migration ; bancs de la branche src/__tests__/l-perf-1111/c1b-kraftstoff-nach-bedienbar.test.js (absents de PROD) ; écran : démarrage des profils avec la vue fuel ; jeton src/lib (M4) |
| a/l-perf-1111 @3fadf21efd | C4 : la veille de version (`installiereVersionswache`) s'installe après le chargement du document, garantie par la frist d'imLeerlauf | À REPRENDRE | absent de PROD et du 39 : src/main.jsx:172 appelle encore `installiereVersionswache()` au démarrage. Travail : src/lib/imLeerlauf.js +17 (export `nachDemLaden`), src/main.jsx +11/−1 (ligne 172 remplacée par `nachDemLaden(() => installiereVersionswache())`) ; aucune clé ; banc src/__tests__/l-perf-1111/c4-nach-dem-start.test.js ; jeton src/lib (M4) |
| a/lot-g-offline-nummern-1111 @e4668b7f92 | LOT G 3 : numéro d'Auditmappe donné par le serveur (EIN) | DÉJÀ | PROD src/data/repositories/auditMappe.js:189 (`mappeLaufVergeben`) et :415 ; src/lib/serverNummer.js:7 (nummer_ziehen) |
| a/lot-g-offline-nummern-1111 @e4668b7f92 | LOT G : numéro de Nachtrag par le serveur | DÉJÀ | PROD src/modules/projekte/nachtragNummer.js:27 (`nachtragNrVergeben`) ; src/modules/projekte/repository.js:24 |
| a/lot-g-offline-nummern-1111 @e4668b7f92 | P002-5 : refus d'écrire la ligne d'index → la pièce n'est pas dite effacée | DÉJÀ | PROD src/lib/files.js:203 (catch sur sSet(FILEINDEX_KEY) → return false, « L-REFUS-2 · P002-5 ») ; banc PROD src/__tests__/lot-g-1111/p002-5-ln-entfernen.test.js |
| a/lot-g-offline-nummern-1111 @e4668b7f92 | Offline : collision parquée « zur Entscheidung » (h2Geparkt) | DÉJÀ | PROD src/lib/storage.js:3060 (même ligne) |
| a/lot-g-offline-nummern-1111 @e4668b7f92 | LOT G 2 : écriture sans relecture pour les bancs ; import sitzungsPoll | DÉJÀ | PROD src/supabase.js:1189 (`_schreibOhneLesenFuerBank`) ; src/data/backendFlag.js:19 (import sitzungsPoll, sitzungDa) |
| a/rev-unterkunft-1111 @3c66bbd78c | PR-dispo-c-09 : occupation d'une place (platzBelegung) | DÉJÀ (39) | 39 src/modules/unterkunft/logic.js:239 — pas encore en PROD, part avec la pose du 39 |
| a/rev-unterkunft-1111 @3c66bbd78c | PR-dispo-c-10 : changement d'Haus jugé contre la base (hausAenderungGegenBasis) | DÉJÀ (39) | 39 src/modules/unterkunft/anlegenMitVertrag.js:98 |
| a/rev-unterkunft-1111 @3c66bbd78c | PR-dispo-c-10 : avertissement « soi-même » (selbstWarnung) | DÉJÀ (39) | 39 src/modules/unterkunft/repository.js:349 |
| a/rev-unterkunft-1111 @3c66bbd78c | PR-dispo-c-11 : geste d'Haus une seule fois (einmal) | DÉJÀ (39) | 39 src/modules/unterkunft/components/UnterkunftHaeuser.jsx:591 |
| a/mod-lib-1111 @00b80abd40 | R2 / G6 : arrondi à 2 et zuschlag qui paie seulement si p>0 | DÉJÀ | PROD src/lib/lohn.js:1248 et :173 (derrière VITE_LOHN_REVUE_LIB, lohn.js:1073) |
| a/mod-lib-1111 @00b80abd40 | G5 : vraie heure (echteUhrzeit) | DÉJÀ | PROD src/lib/lohn.js:1073 |
| a/mod-lib-1111 @00b80abd40 | K7 : virgule dans le contrat (kommaZahl) | DÉJÀ | PROD src/lib/vertrag.js:53 (derrière KOMMA) |
| a/mod-lib-1111 @00b80abd40 | K3 : conséquences | DÉJÀ | PROD src/lib/konsequenzen.js:48 |
| a/mod-lib-1111 @00b80abd40 | N3 : décalage Berlin (berlinVersatz) | DÉJÀ | PROD src/lib/entscheidungen.js:1127 |
| a/mod-lib-1111 @00b80abd40 | T12 : recherche globale | DÉJÀ | PROD src/lib/globalSuche.js:58 et :188 |
| a/mod-lib-1111 @00b80abd40 | T7 : lettres ı ł ø đ æ œ dans la recherche MA | DÉJÀ | PROD src/lib/maSuche.js:19 |
| a/mod-lib-1111 @00b80abd40 | l-revue-d R1/R2 : point de rendez-vous | DÉJÀ | PROD src/lib/treffpunkt.js:39-45 |
| a/mod-lib-1111 @00b80abd40 | L : découpe d'heure (splitUhrzeit) et semaine | DÉJÀ | PROD src/lib/format.js:237 ; src/lib/woche.js:1328 |
| a/mod-lib-1111 @00b80abd40 | Texte clair des erreurs | DÉJÀ | PROD src/lib/fehlerKlartext.js:229 et :233 |
| a/mod-lib-1111 @00b80abd40 | F22b / Excel Nouvel An, export sans PIN | DÉJÀ | PROD src/lib/excel.js:48 (geldAusZelle retiré) et :230 (ohnePin) |
| a/mod-lib-1111 @00b80abd40 | K8 : contrôle facture (rechnungNr + mengenGenehmigt) | DÉJÀ | PROD src/lib/befehle.metier.js:224 |
| a/mod-lib-1111 @00b80abd40 | mod-lib 10 et 12 : constat P091-1/2 seulement | sans effet d'app | commits de description, aucune ligne d'app |
| a/corr-g3-divers-1111 @28c8e4967b | P094-03+05 : « 2,5 » reste 2,5 (ZahlFeld) dans Transfer, Sammel-Rückgabe, Ausgabe, Rückgabe | DÉJÀ | PROD src/modules/material/components/MaterialAktionSheet.jsx:17 ; MaterialBaustellen.jsx:40/:275 ; MaterialVerfolgung.jsx:53/:245 |
| a/corr-g3-divers-1111 @28c8e4967b | P094-04 : article supprimé entre-temps refusé (« inzwischen gelöscht ») | DÉJÀ | PROD src/modules/material/repository.js:793 |
| a/corr-g3-divers-1111 @28c8e4967b | P004-01 : porte material_rueckgabe_einreichen refuse une demi-pièce | DÉJÀ | PROD supabase/migrations/20261111307000_material_rueckgabe_stueck_ganz.sql (interrupteur material_stueck_ganz) |
| a/corr-g3-divers-1111 @28c8e4967b | P034-02 : une pièce ne se coupe pas (Ausgabe, Rückgabe, Transfer) | DÉJÀ (forme neuve) | PROD src/modules/material/logic.js:3508 (stueckGanzFehler) ; materialName.js:319 ; repository.js:931 et :1643 |
| a/corr-g3-divers-1111 @28c8e4967b | P064-01 : le formulaire Miete vient à l'écran à l'ouverture | DÉJÀ | PROD src/modules/material/mieteFormularZeigen.js:15 ; components/MaterialMiete.jsx:65 et :235 |
| a/corr-g3-divers-1111 @28c8e4967b | P064-07/08 : Gesamtbestand entier, pas sous le dehors, vide ≠ 0 | DÉJÀ | PROD src/modules/material/bestandStreng.js:25-36 (interrupteur material:bestand_streng) ; repository.js:33 |
| a/corr-g3-divers-1111 @28c8e4967b | Liste Miete : colonnes Bezeichnung/Menge, jours « heute / 1 Tag » | DÉJÀ (forme neuve) | PROD MaterialMiete.jsx:425 ; MaterialBaustellen.jsx:43 (tageText) et :349 |
| a/corr-g3-divers-1111 @28c8e4967b | D-IDEM : un double ne s'écrit pas deux fois | DÉJÀ | PROD src/modules/material/repository.js:794 |
| a/corr-g3-divers-1111 @28c8e4967b | P064-02 : un brouillon Miete ouvert avant la modif d'un autre onglet ne l'écrase plus | À REPRENDRE | absent PROD et 39. src/modules/material/miete.js:69 MIETE_FEHLER + `veraltet` (+1) ; mieteGesten.js:35 entwurfAus garde `stand` (+1) ; repository.js:3306 refuse si stand ≠ geaendertAm/createdAt (+1). ~3 lignes + 1 test. Refus neuf : interrupteur AUS (PROTOCOLE §5). Jeton src/modules/material (M4). Écran Material › Miete |
| a/corr-g3-divers-1111 @28c8e4967b | P064-06 : le geste Freigabe/Ablehnung zurücknehmen NOMME l'article | À REPRENDRE | PROD et 39 MaterialVerfolgung.jsx:668 montrent maName · menge+einheit · baustelle, sans le nom de l'article. Mettre `a.name` en tête (1 ligne). Jeton material (M4). Écran Material › Verfolgung |
| a/corr-g3-divers-1111 @28c8e4967b | Radar : « 1 offener Vorschlag » au singulier | À REPRENDRE | PROD MaterialVerfolgung.jsx:895 garde le pluriel seul. 1 ligne + entrée i18n. Jeton material (M4). Écran Material › Verfolgung |
| a/rev-lib-1111 @1af4f418fd | (contient mod-lib 1–12) | voir lignes mod-lib | même historique que a/mod-lib-1111, déjà trié plus haut |
| a/rev-lib-1111 @1af4f418fd | rev-lib 1 : Wecker .ics réimporté, UID stable par Schicht, annulée en CANCELLED | DÉJÀ | PROD src/lib/woche.js:1337 (uidVon) et :1351 |
| a/rev-lib-1111 @1af4f418fd | rev-lib 3 : « Yildiz » trouve « Yıldız », « Lukasz » trouve « Łukasz » | DÉJÀ | PROD src/lib/maSuche.js:19 |
| a/rev-lib-1111 @1af4f418fd | rev-lib 4 (P006-F1) : « Noch keine Unterweisung » au lieu de « nicht lesbar » | DÉJÀ | PROD src/legacy/App.jsx:21778 |
| a/rev-lib-1111 @1af4f418fd | rev-lib 5 : « 7:00-15:00 » se lit « 07:00 » | DÉJÀ | PROD src/lib/format.js:237 (splitUhrzeit, padStart) |
| a/rev-lib-1111 @1af4f418fd | rev-lib 7 : initiales d'un nom qui commence par un émoji | DÉJÀ (forme neuve) | PROD src/lib/format.js:243 (`[...w][0]`, mod-lib K1) |
| a/rev-lib-1111 @1af4f418fd | P010-1 / P020-F4 / P100-07 : PWA hors ligne, la garde de démarrage ne déconnecte plus | DÉJÀ | PROD src/lib/startWache.js:42 |
| a/rev-lib-1111 @1af4f418fd | P020-F5 : hors ligne, lecture servie tout de suite par le miroir | DÉJÀ | PROD src/lib/storage.js:461 et :464 (ohneNetzJetzt) |
| a/rev-lib-1111 @1af4f418fd | P016-F1 : Pflicht-Dokument échu au radar Teamleiter et Einsatzleiter | DÉJÀ | PROD src/lib/entscheidungen.js:243 (SPERRE_ZIEL) |
| a/rev-lib-1111 @1af4f418fd | P031-F2 : minute impossible non payée (interrupteur lohn_minute_streng) | DÉJÀ | PROD src/lib/lohn.js:678 (echteUhrzeit + minOk) |
| a/rev-lib-1111 @1af4f418fd | P061-2 : banc parcours 061 | sans effet d'app | banc seul ; correction déjà en PROD (lohn.js:678) |
| a/rev-lib-1111 @1af4f418fd | P027-7/8 : cloche, paquet par titre, « heute fällig / morgen » | DÉJÀ | PROD src/lib/aktionen.js:54 et :185 |
| a/rev-lib-1111 @1af4f418fd | P001-5 : confirmation hors ligne sans « keine Berechtigung » au retour | DÉJÀ | PROD src/lib/verlauf.js:525 (kvJournalOffenSicher) |
| a/rev-lib-1111 @1af4f418fd | P072-2 : refus d'écriture du plan nomme « Qualitätsmanagement » | DÉJÀ | PROD src/data/repositories/planung.js:723 (DROLE_LABEL) |
| a/rev-lib-1111 @1af4f418fd | F28 : règle « rangée effacée » exportée | DÉJÀ | PROD src/lib/schichtSpeicher.js:65 (zeileNachLoeschung) |
| a/rev-lib-1111 @1af4f418fd | Ketten : « Ersatz vorbereiten » sur chaîne interrompue refusé | DÉJÀ | PROD src/lib/ketten/repository.js:212 (schon_abgebrochen) |
| a/rev-lib-1111 @1af4f418fd | Ketten H-5 : Antrag refusé/retiré/effacé ne compte plus comme absence | DÉJÀ | PROD src/lib/ketten/repository.js:262 |
| a/rev-lib-1111 @1af4f418fd | F12f : export DATEV, nom en « = + - @ » pas lu comme formule | DÉJÀ | PROD src/lib/export/datev.js:155-156 (csvFeld, formelSchutz) |
| a/rev-lib-1111 @1af4f418fd | P081-2 : « Wer arbeitet am 31.02.? » rejeté | DÉJÀ | PROD src/lib/assistent/lesehilfe.js:119 |
| a/rev-lib-1111 @1af4f418fd | P083-F5 : « Das Wichtigste für heute » sans Ausfallschicht | DÉJÀ | PROD src/lib/assistent/faktenraum.js:912 |
| a/rev-lib-1111 @1af4f418fd | P084-05 : hors ligne, plus de message « journal KV fermé (S1) » | DÉJÀ | PROD src/lib/verlauf.js:440 (netzFehler) |
| a/rev-lib-1111 @1af4f418fd | F34 : « 05.10.2026 » s'affiche tel quel | DÉJÀ (forme neuve) | PROD src/lib/dates.js:487 (deDatumText dans berlinDatum) |
| a/rev-lib-1111 @1af4f418fd | F16 : une version d'Audit-Mappe nomme la personne, jamais son e-mail | À REPRENDRE | absent PROD et 39 : src/data/repositories/auditMappe.js:90 garde `akteurPerson(von) \|\| akteurPerson(sitzung)`, et akteurPerson (src/lib/verlauf.js:272-290) laisse passer une adresse. Changer la ligne 90 : prendre la première valeur sans « @ », puis `sitzung.name` (1 ligne) + test auditmappe-von-ohne-email (27 l., sur la branche). Données déjà écrites inchangées. Jeton src/data/repositories (M4). Écran Audit-Mappe › Versionen |
| a/rev-lib-1111 @1af4f418fd | rev-lib 2, 6, 8, 26, 29 : lint, banc, rapports | sans effet d'app | aucune ligne d'app à reprendre |
