# TROUS trouvés par le contrôle de couverture (M4, 14.11) — à placer dans le programme

Contrôle : chaque branche / interrupteur des listes de l'audit cherché par son nom dans PLAN-1..4. Absents ci-dessous.
Beaucoup sont des copies ou d'anciennes versions d'une branche déjà planifiée : il faut le PROUVER (même contenu : `git diff a b --stat`, ancêtre : `git merge-base --is-ancestor`), sinon l'ajouter.

## A. M5 — branches finies absentes des plans (19)
a/chef-uniques-magold-1111, a/g13-demo-1112, a/l-audit-lohn-2-1111, a/l-audit-lohn-3-1111, a/l-refus-7-1111, a/l-refus-9-1111, a/u-app1-lotc-fusion-1111, a/u-app3-fzteam-1112, m1/ba-01-eslint-profil-1112, m2/a2-partiels-mineures-1113, m2/audit-parcours-1111, m2/design-stamm5-refus-1112, m2/fautes-app-nw-1112, m2/filtre-nav-1112, m2/fix-plansperre-client-1111, m2/koepfe-schluessel-1112, m2/preuve-34-ensemble-1112, m2/zero-lohn-lib-1111, m4/r-paie-a7-39-1114

## B. M5 — branches citées par des ordres, hors de tout découpage, jamais jugées (54)
a/chef-uniques-t38-klassen-1112, a/chef-uniques-t38r16-36-1112, a/l-revue-a-1111, a/u-app1-material46-1111, a/zero-rouge-1112, m1/a2-gestes-drehbuch-38-1113, m1/a3-lib-38-1113, m1/audit-ba14-1112, m1/ba-01-edge-version-1112, m1/ba-01-ma-1111, m1/ba-01-ma-browser-1112, m1/ba-01-ma-propre-1112, m1/ba-02-t06-train35-1112, m1/ba-04-arbeitsunfall-36-1112, m1/ba-08-admin-1111, m1/ba-09-komm-1111, m1/ba-11-fz-1112, m1/ba-12-nach32-train35-1112, m1/ba-14-p099-garde-1112, m1/ba-14-p099b-garde-1112, m1/ba-15-g20-1112, m1/ba-15-t48-train35-1112, m2/a2-droits-a8-1114, m2/audit-flotte-1111, m2/audit-komm-1111, m2/audit-lohn-1111, m2/audit-material-1111, m2/audit-plan-1111, m2/audit-transverse-1111, m2/audit-unterkunft-projekte-1111, m2/audit-verwaltung-1111, m2/chef-preuves-1111, m2/chef-profils-2-1111, m2/css-wm-tage-leiste-1112, m2/fix-ein-tage-date-1111, m2/fix-harnais-p011-p081-1111, m2/fix-link-kopieren-garde-1111, m2/fix-p021-build-env-1111, m2/fix-p085-push-premisse-1111, m2/fuehrerschein-maske-1112, m2/koepfe-direkt-1112, m2/outil-nz0r-1112, m2/p-dispo-f-1111, m2/p-off-l-1111, m2/p-off-l-1112, m2/q6-je-konto-1112, m2/reste-partiel-1112, m2/s-wagons37b-1113, m2/schalter-fiches-1112, m2/verw-c-konflikt-1112, m2/wagon-p050-konto-1111, m2/zero-p081-1-banc-1111, m2/zero-preuve-gf-c-12-profils-1111
(+ le patch a/R24-01-baustelleCascade-attend-a-l-f12.patch s'il existe comme fichier)

## C. M4 — 2
fix/cockpit-k10-kompass-name-lnf, sim5/essai-cloud-sonnet5

## D. M3 — lots et branches de la découpe absents (22)
m3/t36-w1-37-1113 (T36 W1 Speicher : LOT FINI, absent des 4 plans), m3/t36-w2-37-1113-wip, m3/t36-w2-38-1113-wip, m3/css-cibles-1111, m3/css-cibles-modules-1111, m3/t46-1112, m3/t50-38-voie-i-1113, m3/d13-sim5-39-1114, m3/d15-rendu-39-1113, m3/paie-39-d13-1113-wip, m3/paie-rouges-38-1113, m3/t28-37-1113, m3/t28-38-1113, m3/t31-37-1113, coord/essai-train-ma-5, coord/h3-gate-gf1, coord/hotfix-schicht-mi5-t23, coord/l4-k2-rejeu, coord/preuves-mae, coord/refonte-fix-a3, coord/refonte-fix-b3, coord/train21-wip
Détail des fonctions : /tmp/claude-0/-home-user-josan-app/650e19a6-a0cb-5dcc-b172-ea896d88bdda/scratchpad/bus/travail/M3/tri/TRI-lnp3.md, TRI-lohnein.md, TRI-t40e5.md (lignes « À REPRENDRE »).

## E. Interrupteurs de la section F absents des plans
anschlaege:nur_besetzte_rollen (clé de fiche sans code en prod) ; à confirmer « déjà allumés / à défaut an » : e42_40, ln:unterschrift_server, push:abo_erinnerung, bestaetigung:erinnerung_ep_server, app_state_ma_schalter, app_state_matrix_schalter.

## F. Décisions de la passation du 10.11 jamais posées au propriétaire
Mietmaterial (vue Buchhaltung pour la Lohnbuchhaltung ? montants au Personalbuch ?) ; fuites F1–F4 lot J (bascule profil par profil) ; statistiques D1, D3–D6 ; historique de groupe d'un membre ré-ajouté ; « sans fonction = Helfer » à confirmer.
- M-1 (a2-droits, 14.11) : sous josan.intern = on, le Wochenplan écrit schicht_zeilen alors qu'arbzg_tor_faellig rend faux → l'ArbZG ne verrait jamais le plan réel. ArbZG ÉTEINT, donc aucun blocage. À trancher par le propriétaire AVANT tout allumage d8:arbzg_zeilen.
- APRÈS LE 43 (14.11, M4) : instantanés docs/AUTOPILOT avec des noms de personnes (~452 000 occurrences) → purge éventuelle à programmer comme item, avec accord du propriétaire ; aucun nouveau nom ne doit entrer d'ici là.
- APRÈS LE 43 (14.11, M4) : en prod, 13 des 16 clés chat:konv:* contiennent probablement des noms (lecture par comptage, rien d'affiché) → changement de forme des clés = migration à programmer, avec accord du propriétaire ; P70 garde la forme actuelle.
- APRÈS LE 43 (14.11, M4) : monde de démonstration VT2609 (27 noms, 959 occurrences dans 188 fichiers, 3 bancs dont le sujet est un nom). Si ces noms sont de vraies personnes : item neuf (DIAG + une fenêtre de bancs, noms d'essai inventés), avec accord du propriétaire. B12 au 41 reste le texte du plan.
- APRÈS LE 43 (14.11, M4) : un prénom en clair dans src/modules/chat/components/DispoChatFaeden.jsx l.30 et l.56 (en prod depuis le 04.09). Exception : si RAPPELS modifie déjà ce fichier dans un item du programme, il remplace le prénom dans le même commit (pas d'item neuf, pas de changement de train).

## Ajouts 12:03Z (M4, DÉCIDÉ : après 43, hors train)
- K-CHAT-1 : chat_ungelesen_tabellen (migration 20261111423230) compte `autor_id <> auth.uid()`. Un auteur supprimé (NULL) n'est donc pas compté, alors que le client le compte (K4, S-KOMM-22). La pastille groupée sous-compte. Trouvé par RAPPELS. N'est dans aucun item : à traiter après 43 (correctif SQL `autor_id is distinct from auth.uid()` par A.mig, avec banc).
- L3-TICK : le navigateur ne lit pas l'âge du dernier tick si le cron s'arrête. Relevé par A.mig. Risque côté client : à traiter après 43.
- B12-LIBELLÉS (après 43) : 5 libellés de rôle pris pour des personnes (Inhaber, Teamleitung, Statistik, Projektmanagement, LN-Management) et « Mitarbeiter 1 » sont dans des colonnes de personne des données de B12 1/2 et 2/2. À remplacer par des pseudonymes de forme humaine, avec les 27 noms VT2609. Règle n°159.
- A11Y-TABBAR (après 43) : .tabbar (styles.js l.805, C.slate2) mesure un contraste de 2,4 à 2,6:1, sous le minimum. Hors plan. Une ligne de styles.js. Mesure faite par A11Y-TUTO.
- B4-CLÉ (après 43) : DATENCENTER B4 @6d68923b57 calcule une empreinte FNV sans clé (« fakt » sans ids). Une empreinte à clé demande un calcul côté serveur, donc une migration (A.mig). À traiter après 43.
- P106-KARTEN (après 43) : la part 2 de P106 (cartes Rückgabe / Nachweise) reste inerte au 42 (option c). Il faut une porte pure côté material. Vu par CTRL et RAPPELS.
- P068-AZK (après 43, PRIORITÉ HAUTE) : en AZK-Korrektur, « 7:30 » n’est pas grisé et 7 est réservé (banc preuves-1111/p068-azk-ungueltig, rouge aussi en prod 86cba9abef). Dans aucun item 40–43. Règle des trains : il n’entre pas hors programme. Premier item après 43, couloir paie (M3), clé AUS, quatre yeux paiea39. Avant cela, M4 vérifie en lecture seule (les fenêtres ne lisent jamais la prod) si des corrections AZK invalides existent déjà dans les données, sans rien corriger par SQL.
- FERMÉ 13:35Z (propriétaire : « laisse comme ça ») · teamleiter → sonder.verdienst_je_person (lecture prod M4, 12:40Z, sans nom) : aucune migration ne le donne. En prod, le droit a été allumé par l'écran des droits par un compte administrator, le 30.10 à 11:29:46Z, éteint à 11:30:06Z, puis rallumé à 11:30:57Z. Il est toujours là. Cela contredit la décision du 27.10 (« Lohn ist Lohn-Rolle »), mais c'est un geste d'administrateur postérieur, peut-être voulu. On ne retire RIEN sans la réponse du propriétaire. Si c'est un retrait : par l'écran des droits, avec le geste G n°54 (Teamleiter).
- K-CHAT-2 (après 43, avec K-CHAT-1) : carte MA Heute (MaHeute.jsx l.411/427) qui affiche « 1 ungelesen » et « Noch keine Nachrichten » en même temps. Le chiffre vient de teamUngelesenSumme (non filtré), la liste de neuInTeamGemischt (6 filtres, max 3). RAPPELS a mesuré 5 chemins de désaccord, plus 1 inverse (banc @7cfe050a34, 11 verts). Vu par nav37. Aucun item 40–43 ne le porte : il n'entre pas hors programme. Forme retenue pour après 43 : (c), rien pendant le chargement, puis « N ungelesen, dont M ici » + « Team öffnen », sous une clé AUS. Le banc de RAPPELS sert de cahier des charges. Porteur : RAPPELS (C-KOMM).
- D7-BANC (après 43, sauf si (b) est le défaut d'un item 40–42) : d7-schreib-zeile, (a) le cas (d) avale toute erreur et ne distingue pas AUS d'AN ; (b) antraege / sonstige_antraege répondent « aus » sous EIN ; (c) du code mort l.373 et l.441. Constaté par SOCLE. Porteur : SOCLE.
- H9-CORRECTIFS (après 43 ; C1 PRIORITÉ HAUTE) : PERF H9 @4c3647bf27 les a mesurés, aucun n'est codé. C1 : dokumente_koepfe_stand_seit rend 8 Mo à chaque démarrage du bureau (95 %). C2 : premier démarrage, documents descendus deux fois (16 Mo). C3 : 18 écritures au premier démarrage. C4 : le salarié relit toute la matrice des droits (65 % de 187 Ko). C5, C6 : voir le rapport H9.
- AB-122-TANKBELEG (après 43) : qui efface la photo du Tankbeleg (bereich dateien) ne peut pas la raccrocher (ln) ; tankbelegDateiWiederherstellen manque probablement dans le je de torWache (gel l.1294). Vu par CTRL et SOCLE.
- CITATIONS-ANCIENNES (après 43) : fahrzeugAnfrageStellen l.1205→1223 ; monatsWache de fuhrpark l.149/150→151 ; garde-mois d'unterkunft l.70→74.
- MN8-RÉSIDU (après 43) : une Erinnerung posée AVANT le 29.10 sur une entrée ma:* reste visible, et son lecteur ne peut pas l'ôter. M4 fait la LECTURE seule (prod) après la pose du gel 39, sans nom, en comptant seulement.
- R1-KRANK-DIREKT (après 43, PRIORITÉ HAUTE, paie) : passer en DIRECT de nicht_durchgefuehrt « krank » à durchgefuehrt ne retire pas la Krankmeldung, et aucune cloche ne sonne. Si la Verwaltung l'accorde ensuite, le jour est payé deux fois (Einsatz + Lohnfortzahlung). Déjà le cas en prod. Remède à faire sous abwesenheit:krank_df_zuruecknehmen (cloche ou retrait). Vu par M5.paiea39-r.
- KRAFTSTOFF-SANS-SOURCE-OUTIL (après 43) : l'outil M4 docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/kraftstoff-sans-source.mjs dit « NON RANGÉ » sur le gel 39 : les gardes de rueckzahlungAnfordern et de bewegungId ont changé, et les lignes INSTRUMENT sont à relire. Ce n'est pas un banc, l'app n'est pas touchée.
- A11Y-TABBAR, mesure ajoutée (15:44Z, A11Y-TUTO par CTRL) : le contraste de .tabbar est à 2,40–2,64:1, sous le seuil de 3:1 des composants d'interface (WCAG 1.4.11).

## A11Y-P87-SYNCHRONE (16:22Z, M4)
Variante synchrone de P87 (clé dans GEMERKTE_SCHALTER, lecture schalterAnGemerkt), proposée par A11Y, hors couloir. Refusée au 41 : le poseur à 5 regards suffit, AUS = rien. À revoir après l'allumage, après 43.

## STYLES-PURES (16:32Z, M4)
La feuille P87 src/styles/responsiveGesamtSchalter.js importe ../data/backendFlag.js. C'est la première feuille de src/styles qui lit hors de son dossier. Le banc r355 est corrigé (d3d3d53c70) pour mesurer dans les deux cas. Une règle « feuilles pures » éventuelle sera vue après 43.

## SWEEP-WRITER-PUR (16:41Z, M4)
Élargir le Gate Sweep d'un cran, en suivant le writer pur appelé par la porte, rejugerait jusqu'à 125 portes sur 350 « ohne G0 », chacune avec sa fiche FAKTEN. Refusé au 41. À voir après 43.

## PURGE-NOMS (17:19Z, M4, HAUTE)
Un nom de personne figure dans environ 283 fichiers déjà en prod : 274 dans docs/AUTOPILOT, 3 dans scripts/v10, 7 bancs, 2 dans le monde vt2609. Aucun dans le code de l'app hors bancs. Ce lot est à part : il faut décider jusqu'où purger, et ce que deviennent les fixtures qui prouvent une faute de nommage. En attendant : aucune copie neuve.

## I0-94-GESTES (17:19Z, M4 ; agrandi à 94 à 17:42Z : + 5 « ohne I3 » + 3 « rot I1 »)
86 gestes du drehbuch nomment « I0 » comme les 2 de A5, mais ils ne sont pas dans la clause ⑦. Revue après 43.

## ABSCHLUSS-LAUFENDER-MONAT-ALLUMAGE (17:25Z, M4)
La clé abschluss.laufender_monat_zu (38) ferme aussi la porte du dépôt (autres chemins, fond) sous EIN. Elle n'est dans aucun ALLUMAGES ni registre. L'écran couvre déjà ST-04. Pour l'allumer, il faut une phrase du propriétaire.

## UK-05-ALLUMAGE (17:42Z, M4)
Allumage d'UK-05 après le 43, avec son geste (DECISIONS l.221). Hors train.

## VW-15-PURGE-BLOB (17:42Z, M4)
Purge du vieux blob de VW-15 (DECISIONS l.287). Jamais de DELETE en prod sans décision écrite ; hors train.

## PORTE-RENDU-7-CORRECTION-2 (17:42Z, M4)
⑦ de scripts/porte-rendu.mjs : motif « membre de carte » + résolution des constantes (la correction 1 est au 41, PERF).

## FICHE-AUDIT-MAPPE-PDF (17:42Z, M4)
audit:mappe_pdf n'a aucune fiche docs/schalter (dette d'avant le gel 41). Écrire la fiche.

## CATALOGUE-433790-CHEFIN-EXTINCTION (18:10Z, M4)
20261113433790 écrit « chefin » pour de bon dans rechte_katalog.standard sous AN ; après AN→AUS le catalogue serveur le garde, le code client non. À traiter avant toute extinction de cette clé (signalé SOCLE 18:07Z).

## LOGIC-IMPORTE-BACKENDFLAG (18:20Z, M4, signalé DIAG)
src/modules/notifications/logic.js importe statiquement src/data/backendFlag.js (câblage à l'import) ; logic.js est lu par des scripts node (kontrollen.mjs, invarianten/pruefungen.mjs, porte.mjs, sondes schirm). Aucune retombée mesurée aujourd'hui. Dette : un effet ajouté un jour à l'import de backendFlag.js atteindrait le générateur. Premier endroit à regarder si un rouge de génération inexpliqué apparaît.

## E4-13-TABLE-ZUSCHLAGSREGELN (20:50Z, M4, signalé M5)
La table lohn_zuschlagsregeln n'est écrite par aucun code de l'app : seule une reprise service_role la remplit (« on conflict do nothing »). Elle diffère des règles de l'app pour 7 clés (P50, E4-13). L'app est la source (DÉCIDÉ 20:50Z). Aligner ou retirer la table, ou faire écrire l'app dedans, est un travail hors programme : après le 43, jamais par SQL de paie, derrière une clé AUS.

## E4-04-CONTRAT-SANS-VERLAUF (21:13Z, M4, mesuré par M5/r-paie-39)
41 fiches sans contrat (P50, E4-04). Sur une fiche SANS contrat, un vertragWechsel daté du 1er jour du mois ouvert n'écrit aucun Verlauf, et le Nachweis du mois clos CHANGE (nachweis.js:259), interrupteur ou pas (banc témoin e4-04-mois-clos, m5/t42-p50-p52-1114@0c57aeeb6b). Règle : un mois clos ne bouge pas. Donc aucun geste au 43. Il faut d'abord que l'app date le premier contrat sans réécrire les mois clos ; c'est un travail après le 43, derrière une clé AUS, jamais par SQL.

## VW-05-REPRISE-AU-CLIC (22:08Z, M4, signalé M5/s-noms37)
L'appel de la reprise des cascades de Verwaltung dans src/components/OfflineLeiste.jsx n'est PAS posé : le hotfix du 06.11 (incident staging, « la reprise ne part plus jamais d'elle-même ») est postérieur à la source du 15.10, et il prime. L'intention de retrait est écrite et survit à l'onglet. Reste à décider après le 43 : une reprise AU CLIC avec un aperçu (forme (a) de s-noms37), derrière une clé AUS.

## ABGERECHNET-PARTOUT (22:45Z, M4, audit DIAG qptq)
Règle du propriétaire (22:31Z) : tout est sur abgerechnet als, sauf la Doppelschicht (gemeldet als). Ce soir (22:45Z), le propriétaire a précisé, pour l'Unterkunft, la voiture et le Tankgeld : une case vide = personne. Restent sur le repli « abgerechnet, sinon gemeldet » : effektiveZelle/weekEinsaetze (woche.js 792/806, paie, LN, Plan, 81 lecteurs), antraege/logic.js 791, la porte App.jsx 10105/11955, planung.js 363 (_zuweisungen persistées), planMerge.js 397, ketten/kontext 34, planErsatz 133/210, wochenLots 71/134/255/323, wochenVorschlag 214, planungsVorschlaege 85, schichtVollstaendig 50, tagDuplizieren 113, vortag 53, absenzZeilen 44, einsatzsteuerung/logic 3908, sollZuTun 60, App.jsx 10576/12319 (affichage), et les textes « leer = wie gemeldet » (App.jsx 12339/12367/16094). À faire en UN changement autour d'effektiveZelle, avec la paie (quatre yeux paie), après le 43, sauf si le propriétaire demande un hotfix.

## ARCHIV-ENTFERNEN (23:47Z, ordre du propriétaire)
Retirer complètement l'archivage des semaines. Côté client : archivierteWochen, archivKvSperre et ohneArchiv dans planung.js (f820bc97a4), et le geste « archivieren ». Côté config : la clé read_from planung:woche_archivieren. Côté serveur : le Schreibschutz 20261112431170, retiré par une nouvelle migration. Aucune donnée effacée. La clé est « aus » depuis le 14.11 à 23:20:13Z : le code est inerte d'ici là.

## PRAESENZ-CHAT-FRAICHEUR (00:32Z, M4)
(b) chat/repository.js l.356 : vider l'étagère seulement sur une écriture chat:konv:*. (c) echtzeitKarte : plan:praesenz: ne doit plus invalider les requêtes du chat. La correction se fait dans le GÉNÉRATEUR, sinon la régénération l'écrase. Hors du hotfix lecture-serie : le correctif (a) suffit à la vitesse.

## SICHERUNG-EVENTLOG-256MB (01:19Z, M4)
Le 1er passage du cron sicherung-taeglich (15.11, 01:17Z) a échoué. La fonction sicherung_tabellen_schreiben_intern fait jsonb_agg(to_jsonb(t)) sur public.event_log entier, et dépasse la limite jsonb de 256 Mo. Aucune photo « taeglich » n'existe. Diagnostic et correctif à décider : découper par partition ou par mois, ou exclure ce qui est déjà archivé.

## N7-PREUVE-SANS-STAGING (01:41Z, M4)
Le n°7 (fuhrpark:schaden_jedes_fahrzeug) attend une preuve faite avec un compte MA. Le propriétaire n'a pas accès au staging (14.11, 23:24Z), et il n'existe aucun compte de test sur staging. Trouver une voie sans le compte d'une personne : par exemple un compte de test créé sur STAGING seulement, avec l'accord du propriétaire.

## SICHERUNG-R2-EXPORT-TEILE (01:53Z, M4)
L'export R2 sicherung_export_buendel met toutes les tables dans un seul jsonb, environ 398 Mo, au-dessus de la limite de 268 Mo. Il faut un export par part, comme 433820. Il n'est pas dans le hotfix 433820.

## GEL41-ENGENDRES-A-REGENERER (03:14Z, M6.ASM-41-42, décision M6 02:44Z)
À la fusion du gel 40 (5fc8653fd6) dans le 41 (@c7c8ed73a0), deux documents engendrés en conflit ont été gardés côté 41 : docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-27.kontrolle.json et src/diagnose/gate-sweep.json. À régénérer au gel 41 dans l'ordre fiches → jours → gate-sweep → LESEPLAN → PROFIL-TAGE, après la fiche rechnungRepository.zuruecksetzen (M5). Aussi : src/lib/echtzeitKarte.js est « veraltet » au 41 (déjà avant la fusion, il manque les clés ln:* et lohn:* du 41) → node scripts/echtzeit-karte.mjs au gel 41.

## NOMS-KONTROLLEN-DREHBUCH (03:26Z, M4)
kontrollen.mjs (41, l.2448-2453) contient des prénoms venus du Drehbuch. Il faut les remplacer par des rôles ou des ids, et régénérer.

## KONTROLLEN-SETZEN-DOPPEL (15.11 04:49Z, M6.DIAG, décision M6 40c7 3c)
scripts/v10/lauf4/kontrollen.mjs : la fiche durchfuehrungRepository.setzen n'a pas de bloc doppel ; le générateur le nomme (bericht.kontrollFaktenFehlen = 1 : « durchfuehrungRepository.setzen#DOUBLE CLICK (fiche sans bloc doppel) »). Pas un rouge de banc. Non touché au gel 41. Pour le 43 : mesurer le comportement du double clic à la porte (src/modules/durchfuehrung/repository.js), puis écrire le bloc doppel avec sa source. Écrivain : DIAG.

## NOMS-MONDE-IDS (15.11 05:07Z, M4)
Après le gel 41 : (a) les identifiants venus de datensatz.json (monde VT2609) qui contiennent un prénom ; (b) les ~585 noms de famille dans baustelle/baustelleKey/sid/id de kontrollen.mjs. Il faut vérifier que ce sont bien des noms de Baustelle ou de client, et non des personnes. Puis étendre namen-rollen.mjs aux prénoms seuls (registre APRES-43).

## VW-02-FICHIER-BUS-DANS-LE-DEPOT (15.11 05:34Z, M5, avis CTRL a3in §3)
travail/M4/lignes/T41/VW-02-medizinSicht.txt est un fichier du bus entré dans le DÉPÔT avec la cerise VW-02. Il est gardé pour que la cerise reste identique. Vérifié par M5 : 39 lignes, 0 nom, 0 secret. À retirer du dépôt APRÈS le gel 41, par un commit de ménage.

## MIGRATIONS-SOUS-LA-TETE-PROD (15.11 07:37Z, M4, décision A(a))
La prod porte 20261115100000/100100 (hotfix archiv-weg). Les migrations du 41 (2026111343xxxx) et du 42 sont sous cette tête. Accepté : pose fichier par fichier dans l'ordre de LISTE, sans renuméroter.

## ARCHIV-WEG-ETAT-CIBLE-BRANCHE-PROD (15.11 07:58Z, ASM-41-42, remède CTRL m5of)
Au 41 et au 42, les entrées planung:woche_archivieren et planung:archivierte_woche_gesperrt sont remises dans docs/schalter/ETAT-CIBLE.json, avec "fiche": null (commit à part, après la cerise archiv-weg), et m2-t12 est vert. La branche prod m4/hotfix-1115-archiv-weg n'a PAS ce commit : son m2-t12 y est rouge (159 clés au lieu de 161). C'est un doc, rien à reposer en prod ; M4 dit s'il veut le commit sur la branche prod.
