# Q1 — Contre-audit du concept, chapitres 1 à 4 (13.12.2026)

Contre-audit fait par HF2 pour Z1, à la place de t1. Périmètre confirmé par C : lignes **1 à 70** du tableau
`docs/z1-rapports/TABLEAU-FINAL-CONCEPT-1213.md` (branche `z1/c-reste-1213`, tête 15a5d9cf5c). La « Mission Z1 » va à HF4.
Base : la fusion `095a96c556` ; branche `z1/hotfix-profil-1213`. Référence : `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md`
(branche `m3/zwilling-konzept-1213`).

Chaque ligne a une preuve **exécutée** : un test du banc Q1 qui vérifie le point précis du concept, souvent accompagné d'un banc
existant relancé. Rien n'est prouvé par la seule lecture du code. Quand une ligne est PARTIEL ou MANQUE, son test exécute ce qui
marche **et** constate le manque par une assertion : il rougira le jour où le manque sera comblé, et il faudra alors le réécrire.

**Bancs** (neufs, aucun code applicatif touché) : `src/modules/zwillingRegler/__tests__/q1-kapitel-1-1213.test.js` (12),
`q1-kapitel-2-1213.test.js` (12), `q1-kapitel-3-1213.test.js` (26), `q1-kapitel-4-1213.test.jsx` (20) — **70/70 en UTC et
70/70 en Europe/Berlin**. Bancs existants relancés avec eux, verts dans les deux fuseaux : leitstand-voll-1213 (`.test`, `-schirm`,
`-pglite`), concept-reste-1213 (`.test`, `-pglite`, `-premium`, `-rest`, `-schirm`), stundenkette-1213 (`.test`, `-pglite`),
hotfix-kette-1213, raccord-36-1213, ausfall-1213-pglite, katalog-verteilung-1213-pglite, ein-zustand-1213-pglite,
katalog-ueberall-1213 (`.test`, `-pglite`), modul-verhalten-1213, alle-sinne-1213, q4-kapitel-9-11-1213, regler-1213-pglite,
regler-verlauf-1213. Clés allumées dans les bancs : `zwilling:leitstand_voll_1213`, `zwilling:fristen_wirken_1213`,
`zwilling:alle_sinne_1213`, `zwilling:ein_zustand_1213` (aucune clé interdite).

**Compte** (audit sur la fusion) : OK **24** · PARTIEL **41** · MANQUE **4** · HORS PORTÉE **1** (total 70).
**Après correction sous clé** `zwilling:q1_konzept_1213` : OK **24** · PARTIEL **27** · CORRIGÉ **18** · MANQUE **0** · HORS PORTÉE **1**
(4 MANQUE ; chantier ① : #5, #25, #55, #58 ; chantier ② : #65, #66, #67, #70 ; chantier ③ : #3, #10, #22, #48 (#17 en partie). #56 et #68 corrigés en partie, comptés PARTIEL.)
Les quatre MANQUE : **#33** (le bilan ne referme pas la boucle), **#42** (condition Système sans règle), **#47** (le goulot ne
fixe aucune priorité), **#57** (rang 3 du Soll — les échéances — jamais fourni). Ils sont codés sous clé dans un second temps
(section « Les quatre MANQUE corrigés » en fin de rapport).

**Correction du tableau** : ligne 12, « pas de paramètre de maillon » est faux — `GLIED_PARAMETER` (`leitstand/ReglerVoll.jsx`)
existe, est affiché et agit ; le banc `concept-reste-1213-rest` R1 ne le voit pas (regex sensible à la casse).
Ligne 19 : HORS PORTÉE confirmé (bloc b) de 050000 neutralisé, refus de `rechte:gesundheit_lesen_katalog_1122`).

## Chapitre 1 — L'idée (lignes 1 à 12)

| # | ligne du concept | preuve exécutée | statut |
|---|---|---|---|
| 1 | Inventaire : 1535 décisions, 91 choix de la propriétaire | q1-kapitel-1 › #1 (1535 lignes, 91 eig ; le JSON de 030000 = le catalogue ; herkunft inhaberin) ; relancé katalog-verteilung-1213-pglite (n=1535, i=91) | OK |
| 2 | Rien hors de l'app | q1-kapitel-1 › #2 (aucun http, fetch, XHR ou WebSocket dans zwillingRegler/, zwillingZustand/, eineHand.js ; Lexoffice seulement côté Kraftstoff) | OK |
| 3 | Régulateur : Soll, Ist, écart, agit jusqu'à ce que l'écart disparaisse | q1-kapitel-1 › #3 (ketteRechnen, sollJeGliederVoll, profilSollAusGesamt ; ausnahmen → vues réelles ; handDeckt niv. 3+, dauerauftragHand niv. 4) | CORRIGÉ (sous clé, chantier ③) — était PARTIEL : rien n'agissait à partir de l'écart. La boucle (`q1Konzept/regelschleife.js`, bloc « Regelkreis schließt die Lücke » des trois Leitstand) part de l'écart MESURÉ du goulot, propose le levier qui l'aide le plus (#48), la personne le lance (« Hebel starten » ouvre la vue ; le Zwilling n'exécute rien seul), chaque lecture remesure : écart plus petit → « Wirkt », deux mesures (jours différents) sans recul → « Wirkt nicht », levier suivant (les essayés ne reviennent pas), écart nul → « Lücke geschlossen » ; aucun levier sur le goulot : « Kein Hebel », dit. Mémoire du levier lancé : ce poste (la mesure vient du serveur). Banc q1-aktoren ④ ; captures schleife-* (sans levier d'exception : le levier du maillon, #10) |
| 4 | Une seule boucle, de la commande au bilan | q1-kapitel-1 › #4 (7 maillons mesurés, maillon 1 = LV, maillon 7 = Abrufe, luecke = basis − ende) ; relancé leitstand-voll-1213 ① | OK (clé leitstand_voll) |
| 5 | Chaque profil tient un maillon ; objectifs descendent, écarts remontent | q1-kapitel-1 › #5 (Soll général → Soll profil ; pertes au profil ; poids = 1) | CORRIGÉ (sous clé, chantier ①, banc q1-soll-1213 ⑤) — était PARTIEL : objectif de chaque profil = sa perte permise en heures descendue du Soll général ; conditions : 0 h bloquée (« toutes ses conditions en règle ») ; Teamleiter : ni maillon ni condition dans les tableaux du ch. 3, ses faits portant une Schicht remontent en heures |
| 6 | Soll et Ist se déduisent seuls | q1-kapitel-1 › #6 (Startwerte → historie → LV → leitung ; le plan seul mesure 1–3) ; relancé leitstand-voll-1213 ② | OK |
| 7 | Présent dans chaque module, douze capacités | q1-kapitel-1 › #7 (68 vues ont leur fiche ; bande sur 63 écrans ; satzStand honnête) ; relancé modul-verhalten-1213 | PARTIEL — 6 écrans « fait », 57 « geplant » ; 12 capacités non vérifiées écran par écran |
| 8 | Tout ce qui est smart devient un organe relié | q1-kapitel-1 › #8 (constats avec titulaire et katalog_id ; 9 hôtes ; Ketten, Dauerauftrag, Josan-Assistent branchés) ; relancé alle-sinne-1213 | PARTIEL — Lohn-Prüfassistent non branché (paie intouchable) ; Planungsassistent ne publie aucun constat |
| 9 | Chaque décision aux bons profils, règle unique | q1-kapitel-1 › #9 (46 règles = profils de leur ligne ; cloche = profils de sa ligne ; 261 rattachements réels) ; relancés katalog-ueberall-1213, -pglite | CORRIGÉ (sous clé, chantier ③, voie (a) Z1 15:22) — était PARTIEL : 261 lignes sur 1535 routaient (32 décisions sur 489). 37 types de cloche réellement envoyés rattachés à 22 lignes « Glocke » de plus (`q1Konzept/glockeAnker.js` ; migration additive 20261213740100, inverse sans effacement) : le serveur les route aux profils de leur ligne + Vertretung du jour. Règle de tri : texte sans ambiguïté et destinataires profils de l'app ; les 142 autres types gardent l'adresse d'hier, nommés avec leur raison dans la fiche (80 textes ambigus, 40 paie / absences / santé / Kraftstoff, 19 à la personne seule, 1 Lohn, 1 « cockpit », 1 sans ligne). Garde katalog-ueberall-pglite : 140 + exactement les 37 nommés, témoin 38e ⇒ rouge ; q1-aktoren ⑥ |
| 10 | Tous les modules branchés : mesurent et agissent | q1-kapitel-1 › #10 (46 règles ; options = vues réelles ; bande du module) | CORRIGÉ (sous clé, chantier ③) — était PARTIEL : « agir » limité à Ketten, Dauerauftrag, Netz. Chaque maillon (1–7) agit maintenant pour le Zwilling : la boucle #3 prend l'option d'exception qui l'aide le plus, sinon le levier du ch. 11 du profil qui tient le maillon (ligne d'action réelle allant à ce profil), ouvert dans la vue du maillon ; chaque règle d'exception (conditions et leurs modules) propose des gestes rattachés au catalogue (#17) avec leur effet (#48). « Agir » = ouvrir le geste et remesurer ; l'exécution sans personne reste celle de l'échelle d'autonomie (Ketten niv. 3+, Dauerauftrag niv. 4). Banc q1-aktoren ⑤ ; capture schleife-glied-* |
| 11 | Un changement se propage au même instant | q1-kapitel-1 › #11 (abonnés notifiés en synchrone sur un poste ; planaenderung émis) ; relancés ein-zustand-1213-pglite, katalog-ueberall-1213-pglite | PARTIEL — entre postes jusqu'à ~3 min (60 s / 120 s / 5 min), pas d'abonnement temps réel |
| 12 | Le réglage tient sur une page | q1-kapitel-1 › #12 (GLIED_PARAMETER : ≥ 1 paramètre par maillon 2–7, présent dans FRISTEN_KATALOG, et il agit) ; relancés leitstand-voll-1213-schirm ③, concept-reste-1213-rest R1 | PARTIEL — maillon 1 et les 8 conditions sans paramètre. Le tableau se trompe (« pas de paramètre de maillon ») : la regex de R1 est sensible à la casse |

## Chapitre 2 — Le Regelkreis (lignes 13 à 24)

| # | ligne du concept | preuve exécutée | statut |
|---|---|---|---|
| 13 | Soll « fixé sur la page Regler, par boucle » | q1-kapitel-2 › #13 (un Soll par maillon 2–7, kettenZieleRechnen ; porte zwilling_leitstand_soll_setzen ; objectifs de profil en « Startwert Kap. 11 ») | PARTIEL — pas de saisie pour les objectifs de profil (ch. 11) ni pour les conditions (bedingung:*) |
| 14 | Ist « calculé depuis les données des modules » | q1-kapitel-2 › #14 (wocheMessenVoll : 30 h du plan ; maillon non lu = absent, jamais 0) ; relancé leitstand-voll-1213 › maillons 1/6/7 | OK |
| 15 | Écart, tendance, prévision, feux | q1-kapitel-2 › #15 (feu, ketteAmpel, lueckenTrend « geschätzt ») ; relancés concept-reste-1213 ⑨, -premium ④ | OK |
| 16 | Régulateur : classe les écarts, calcule les options | q1-kapitel-2 › #16 (ausnahmen par heures, 2–3 options ; profilZieleVoll ≤ 3 actions triées) ; relancé leitstand-voll-1213 ④ | OK |
| 17 | Actionneurs : les 1535 décisions/actions | q1-kapitel-2 › #17 (46 règles + 62 leviers → 99 lignes réelles ; anker.js : 295 lignes sur 1535) | PARTIEL — options du régulateur sans katalog_id ; 4 leviers HEBEL pointent des lignes « meldung ». **Chantier ③ (clé q1) :** chaque option porte `katalog` (action/décision ; « Jetzt lösen » = la ligne de la règle ; 3 gestes sans ligne propre = null, dit) ; les 4 leviers « meldung » → un geste du même profil (banc q1-aktoren ①). Reste PARTIEL : 1535 lignes, toutes ne sont pas des actionneurs branchés |
| 18 | Perturbations : Krankmeldung, Sperrpause, panne, Nachweis | q1-kapitel-2 › #18 (stoerungMelden ; clé AUS = rien) ; relancés concept-reste-1213-pglite ⑥, ausfall-1213-pglite | OK (Krankmeldung : #19) |
| 19 | Anticipation : arrêt maladie → remplacement | q1-kapitel-2 › #19 (bloc b) de 050000 neutralisé, refus rechte:gesundheit_lesen_katalog_1122) ; relancé ausfall-1213-pglite | HORS PORTÉE (motif vérifié : donnée de santé) |
| 20 | Observateur : enveloppe LV estimée dès le plan confirmé | q1-kapitel-2 › #20 (projektIst depuis le plan, lvMitSchaetzung « geschätzt » — module Projekte) | PARTIEL — pas d'observateur dans la chaîne du Zwilling (vorausblick s'appuie sur les Abrufe = LN) |
| 21 | Pas d'objectif sans mesure fraîche (refus à la saisie) | q1-kapitel-2 › #21 ; relancés leitstand-voll-1213-pglite ④ (23514), -schirm (bouton désactivé) | CORRIGÉ (sous clé, migration 20261213740200) — était PARTIEL : l'onglet Ziele (KettenZiele → zwilling_soll_setzen) évitait la garde ; bedingung:* jamais contrôlé. La garde « mesure fraîche » est maintenant dans zwilling_soll_setzen même (toutes les portes : onglet Ziele, Leitstand, appel direct) : maillon sans semaine mesurée dans les 5 dernières → 23514 ; « gesamt » sans maillon 1 et ≥ 5 mesurés → 23514 ; bedingung:* → 23514 (le serveur n'en garde aucune mesure) ; « zuruecksetzen » toujours permis ; clé AUS : corps d'hier (banc : le corps hors du bloc = 060000 au caractère près). L'onglet Ziele ne propose plus de saisie sur un maillon non mesuré et dit pourquoi (« Kein Soll ohne Messung … »). Bancs q1-soll-garde-1213-pglite, q1-aktoren ⑦ ; captures soll-ohne-messung-* |
| 22 | Pas d'objectif sans levier | q1-kapitel-2 › #22 (chaque profil a ≥ 1 levier vers sa ligne) ; relancé q4-kapitel-9-11-1213 ③ | CORRIGÉ (sous clé, chantier ③) — était PARTIEL : lien par profil, pas par objectif ; rien ne refusait un objectif sans levier. Chaque objectif porte SES leviers (`zielHebel` : gestes des options de ses règles + leviers du ch. 11 qui agissent sur lui + ligne du catalogue ; jamais un « meldung ») et la vue les nomme ; le Regler (les deux onglets Fristen) refuse un Soll sur un objectif sans levier ou inconnu. Un seul objectif sans levier : « Jeder Schalter mit Fiche und Rückweg » (le catalogue n'a aucune ligne), dit « Kein Hebel im Katalog ». Banc q1-aktoren ② ; captures hebel-* |
| 23 | Temps mort mesuré par boucle | q1-kapitel-2 › #23 (totzeitMessen : médiane, n, beobachter ; « nicht gemessen ») ; relancé concept-reste-1213 ⑤ | OK |
| 24 | Le goulot commande, protégé en premier | q1-kapitel-2 › #24 (Engpass nommé ; pèse le plus dans profilSollAusGesamt) | PARTIEL — affiché seulement ; ne réordonne ni ausnahmen ni les actions |

## Chapitre 3 — La boucle générale (lignes 25 à 50)

| # | ligne du concept | preuve exécutée | statut |
|---|---|---|---|
| 25 | Soll général fixé tout en haut | q1-kapitel-3 › #25 (sollJeGliederVoll, gesamtZiel) ; relancé leitstand-voll-1213-pglite (« gesamt » posé par la GF, refusé au Lohn) | CORRIGÉ (sous clé, chantier ①, banc q1-soll-1213 ②) — était PARTIEL : n'agissait que sur les maillons ≥ 5 |
| 26 | Maillon 1 : Soll LV par projet et par fonction | q1-kapitel-3 › #26 (enveloppe au prorata, geschätzt) ; leitstand-voll-1213 | PARTIEL — Soll par fonction additionné ; la Kette der Stunde prend le maillon 1 sur le plan seul |
| 27 | Maillon 2 : Wochenplan | q1-kapitel-3 › #27 (Schichten qui comptent ; perte 20 h recalculée) | OK |
| 28 | Maillon 3 : confirmées | q1-kapitel-3 › #28 (perte 67,2 h recalculée) | OK |
| 29 | Maillon 4 : durchgeführt (Einsatzleitung, Sakra) | q1-kapitel-3 › #29 (16 h ; offen ; « nicht gemessen ») | PARTIEL — pas de titulaire Sakra (drill vers einsatzleiter seul) |
| 30 | Maillon 5 : LN signé, libéré, envoyé, Rücklauf | q1-kapitel-3 › #30 (schichtWeg binaire) | PARTIEL — sous-étapes freigegeben, versendet, Rücklauf non mesurées |
| 31 | Maillon 6 : Ist-Zeit libérée, mois clos | q1-kapitel-3 › #31 (statut ok dans wocheMessenVoll ; « ohne_quelle » dans la Kette der Stunde) | PARTIEL — clôture du mois non lue ; deux vues divergentes |
| 32 | Maillon 7 : enveloppe LV, Wirtschaftlichkeit | q1-kapitel-3 › #32 (Abrufe en heures ; wirtschaft nicht_messbar) | PARTIEL — Wirtschaftlichkeit sans source (MESURE : statistiker:wirtschaft) |
| 33 | Le bilan referme la boucle | q1-kapitel-3 › #33 (seul l'objectif Nachtrag) | CORRIGÉ (sous clé, banc q1-konzept-1213 ⑤ ⑥) — était MANQUE : rien ne comparait le maillon 7 cumulé au Soll du maillon 1 ni ne corrigeait le plan |
| 34 | Condition rouge = heures bloquées | q1-kapitel-3 › #34 (28 jours à venir) | PARTIEL — leitstandRechnen compte sur les jours échus et dit « Fälle » |
| 35 | Personne en règle (Verwaltung) | q1-kapitel-3 › #35 (1 Schicht sur 3 comptée) | PARTIEL — f.betroffen non lu ; ma_nicht_planbar jamais en heures |
| 36 | Personne instruite (QM) | q1-kapitel-3 › #36 (source = un nombre) | PARTIEL — toujours en Fälle |
| 37 | Véhicule et conducteur (Fuhrpark) | q1-kapitel-3 › #37 (vrais producteurs : 2 Fälle, 0 h) | PARTIEL — Schichten desservies non nommées |
| 38 | Trajet (Fahrgemeinschaft) | q1-kapitel-3 › #38 (chantier + jour → heures) | OK (compte tout le chantier ce jour-là) |
| 39 | Logement (Unterkunft) | q1-kapitel-3 › #39 | OK |
| 40 | Matériel | q1-kapitel-3 › #40 (sans double compte) | OK |
| 41 | Carburant | q1-kapitel-3 › #41 (Fälle même avec sid) | PARTIEL — pas converti en heures |
| 42 | Système (Administrator) | q1-kapitel-3 › #42 (aucune règle, « nicht gemessen ») | CORRIGÉ (sous clé, banc q1-konzept-1213 ③) — était MANQUE : pas de règle « compte manquant pour une personne planifiée » |
| 43 | Le Soll descend aux maillons et aux conditions | q1-kapitel-3 › #43 ; leitstand-voll-1213 | PARTIEL — conditions : soll_h = 0 |
| 44 | Une seule unité | q1-kapitel-3 › #44 (Lücke ketteVoll > ketteWahrRechnen ; forfait 8 h) | PARTIEL — deux calculs d'heures divergents |
| 45 | Somme des pertes sans double compte | q1-kapitel-3 › #45 ; relancés stundenkette-1213 (600 tirages), hotfix-kette-1213 (1500 mondes) | OK |
| 46 | Descendre d'un clic | q1-kapitel-3 › #46 (premiumDrill) ; relancé concept-reste-1213-premium | OK |
| 47 | Le maillon le plus faible fixe la priorité de tous | q1-kapitel-3 › #47 (goulot calculé, ignoré par ausnahmen et profilZieleVoll) | CORRIGÉ (sous clé, banc q1-konzept-1213 ②) — était MANQUE : le goulot ne réordonnait rien |
| 48 | Chaque action porte ses effets croisés | q1-kapitel-3 › #48 ; relancé raccord-36-1213 | CORRIGÉ (sous clé, chantier ③) — était PARTIEL : aucune colonne d'effets au catalogue ; querWirkung seul. Chaque action et décision (1254 lignes, extrait engendré `q1Konzept/katalogAuszug.js` par `scripts/zwilling/katalog-wirkung.mjs`, sans colonne neuve en base) porte son effet : maillons directs (profils), conditions, effets croisés de son domaine (le remplaçant : couvre la Schicht, belastet Unterkunft, Fahrt, Einweisung, LV) ; 1060 lignes en ont un, les 194 autres vont aux personnes, pas à un maillon. Les options d'une exception sont classées par leur effet sur la boucle générale (écart MESURÉ au Soll de chaque maillon, goulot double) et l'écran dit l'effet. Banc q1-aktoren ③ ; captures wirkung-* |
| 49 | 3 actions triées par heures débloquées pour la chaîne | q1-kapitel-3 › #49 | PARTIEL — deux mesures d'heures pour le même fait (ziele.js / effekt.js) |
| 50 | Ce qui n'est pas en heures garde son unité | q1-kapitel-3 › #50 | PARTIEL — droits sans unité ; qualité des données et Lexoffice non mesurés |

## Chapitre 4 — Soll et Ist sans saisie (lignes 51 à 70)

| # | ligne du concept | preuve exécutée | statut |
|---|---|---|---|
| 51 | La boucle n'attend jamais qu'on la paramètre | q1-kapitel-4 › #51 (sans saisie : maillon 1 mesuré du plan, Startwert rang 6 pour 2–7, Frist déduite 72) | OK |
| 52 | Ist calculé depuis plan, confirmation, Durchführung, LN, Ist-Zeit, documents, véhicules, logements | q1-kapitel-4 › #52 (une source par maillon ; nachweis, TÜV, unterkunft traduits en heures) ; relancé alle-sinne-1213 | OK |
| 53 | Estimation marquée « estimé », remplacée par la mesure | q1-kapitel-4 › #53 (stundenVoll geschätzt → plan → gemessen ; LV geschätzt) | PARTIEL — Durchführung, LN, Freigabe en retard restent « nicht gemessen », sans estimation |
| 54 | Fraîcheur et source ; trop vieux = veraltet | q1-kapitel-4 › #54 ; relancé concept-reste-1213-schirm | OK |
| 55 | Six sources du Soll dans l'ordre | q1-kapitel-4 › #55 (SOLL_QUELLEN, sollAbleiten rangs 1–6) | CORRIGÉ (sous clé : #57 + chantier ①, bancs q1-konzept-1213 ④, q1-soll-1213 ④) — était PARTIEL : rang 3 jamais fourni ; tous les appelants reçoivent les rangs 2 et 3 |
| 56 | Rang 2 : le contrat (Soll LV, dates, Versandtermin) | q1-kapitel-4 › #56 (projektSoll, wochenAnteil, maillon 1 vertrag) | CORRIGÉ en partie (sous clé, chantier ①, banc q1-soll-1213 ③) — Versandtermin lu (ln_mail_einstellungen) → rang 2 du maillon 5, passé par chaque appelant ; reste : Soll par fonction additionné au maillon 1 (ligne 26 → HF1) |
| 57 | Rang 3 : échéances (Nachweis, TÜV, Führerschein, Fristen, Monatsabschluss) | q1-kapitel-4 › #57 (même avec des Fristen réglées, tout reste Startwert) | CORRIGÉ pour les maillons 3, 4, 5 (sous clé, banc q1-konzept-1213 ④) — était MANQUE ; reste : maillon 6 (Monatsabschluss, paie) |
| 58 | Rang 4 : Soll général descendu au maillon | q1-kapitel-4 › #58 (gesamt sur 5–7 ; 95 h au LN) | CORRIGÉ (sous clé, chantier ①, banc q1-soll-1213 ②) — était PARTIEL : maillons 2–4 restaient Startwert ; copié, pas dérivé |
| 59 | Rang 5 : médiane des 4 meilleures sur 12 | q1-kapitel-4 › #59 (14 semaines → 0,94 ; < 4 → null) ; relancés stundenkette-1213, leitstand-voll-1213-pglite | OK |
| 60 | Rang 6 : valeur de départ | q1-kapitel-4 › #60 (STARTWERTE) | OK |
| 61 | Chaque Soll : origine, date, valeur atteignable | q1-kapitel-4 › #61 (rendu : origine, « erreichbar: 98 % », « Startwert des Konzepts ») | PARTIEL — la date du Soll n'est pas affichée |
| 62 | La Leitung confirme ou remplace en un geste | q1-kapitel-4 › #62 (rendu Übernehmen / Ersetzen / Abgeleiteten Wert nehmen) ; relancés stundenkette-1213-pglite, leitstand-voll-1213-pglite | OK |
| 63 | Resserrer après 4 semaines tenues ; « jamais atteint » avec la cause | q1-kapitel-4 › #63 (sollBewertung ; rendus « Vier Wochen gehalten … », « nie erreicht ») | PARTIEL — la cause principale n'est pas dite |
| 64 | Soll historique = meilleur niveau, pas la moyenne | q1-kapitel-4 › #64 (0,945 > moyenne + 0,1, sous le pic isolé) | OK |
| 65 | Aucun délai figé dans le code | q1-kapitel-4 › #65 (Frist d'étape, abfahrt, objectif agissent) | CORRIGÉ (sous clé, chantier ②, banc q1-fristen-1213 ②) — était PARTIEL : avance TÜV figée à 30 j ; Frist « vorwarnung/fuhrpark » lue (TÜV et Führerschein) ; le texte de la règle TÜV dit l'avance qui agit (« in den nächsten N Tagen », clé AUS : le texte d'hier, banc q1-fristen ②) |
| 66 | Cinq sortes de Frist, lieu de réglage | q1-kapitel-4 › #66 (FristenTab : 5 sortes × 3 portées) | CORRIGÉ (sous clé, chantier ②, banc q1-fristen-1213 ③) — était PARTIEL : « relance/nachtrag » (Nachtrag nachfassen) et « veraltet/messung » (âge d'une mesure) connues et lues |
| 67 | Trois portées, la plus précise l'emporte | q1-kapitel-4 › #67 (24 / 48 / 72) ; relancé regler-1213-pglite | CORRIGÉ (sous clé, chantier ② suite, banc q1-fristen-1213 ⑤) — était PARTIEL : les lecteurs passent profil et projet (file, Abläufe, Nachtrag, objectifs, TÜV, Nachweis) ; fristFuer lit la portée projet |
| 68 | Effet rejoué sur 4 semaines avant validation | relancés regler-1213-pglite (vorschau) ; q1-kapitel-4 › #68 | CORRIGÉ en partie (sous clé, chantier ②, banc q1-fristen-1213 ④) — Schritt : rejeu serveur 4 semaines avant « Speichern » ; Ziel plan_bestaetigt / ln_3t : effet sur le Soll de la chaîne ; reste : rejeu des avances, relances et seuils (aucun historique d'alertes lisible) |
| 69 | Origine et historique de chaque Frist | relancés regler-1213-pglite, regler-verlauf-1213 ; q1-kapitel-4 › #69 | OK (l'origine « vertrag » existe mais n'est jamais écrite) |
| 70 | Échéance de document non réglable ; seule l'avance se règle | q1-kapitel-4 › #70 | CORRIGÉ (sous clé, chantier ②, banc q1-fristen-1213 ②) — était PARTIEL : avance « nachweis » lue par la Vorschau (avant les Stammdaten), « fuhrpark » par TÜV et Führerschein ; la validité ne se règle toujours pas |

## Où mettre ce qui manque (PARTIEL et MANQUE), par chantier

- **Agir sur l'écart** (#3, #10, #47) : rien ne lance un levier à partir de l'écart ; un exécuteur sous clé (`leitstand/`) qui
  prend la première exception, lance la Kette ou le Dauerauftrag rattaché selon `zwilling_autonomie`, puis remesure. Le goulot
  (`ketteSumme`) doit peser dans `ausnahmen()` et `profilZieleVoll().aktionen`.
- **Soll descendu** (#5, #25, #43, #55–#58) : `sollJeGliederVoll` (leitstand/kette.js) — dériver les maillons 2 à 4 du Soll
  général, accepter le rang 2 (`vertrag`, Versandtermin) et le rang 3 (échéances), donner un Soll à chaque condition ; Teamleiter
  sans maillon ni condition.
- **Mesure des maillons** (#26, #29–#32, #44, #53) : Soll LV par fonction, titulaire Sakra au maillon 4, sous-étapes du LN,
  clôture du mois, Wirtschaftlichkeit (session MESURE), une seule mesure d'heures (`ketteVoll` / `ketteWahrRechnen`), estimation
  de l'observateur pour les maillons 4 à 6 en retard, observateur LV dans la chaîne (#20).
- **Conditions en heures** (#34–#37, #41, #50) : `bedingungenMessen` sur les jours à venir partout, lecture de `f.betroffen`,
  Schichten desservies par un véhicule, liste nommée pour l'Einweisung, Kraftstoff en heures quand le fait porte une Schicht.
- **Catalogue comme actionneur** (#9, #17, #22, #48) : 261 lignes sur 1535 routent ; options du régulateur sans `katalog_id` ;
  lien levier par objectif ; effets croisés par action.
- **Fristen** (#65–#68, #70) : lecteurs `fristWirkt` pour l'avance d'alerte des documents (TÜV figé à 30 j), « relance » et
  « veraltet » ; portées projet et profil passées par les lecteurs ; rejeu sur 4 semaines avant d'enregistrer une Frist.
- **Écran** (#61, #63) : date du Soll ; cause principale d'un Soll jamais atteint.
- **Divers** (#7, #8, #11, #12, #13, #21) : bande « fait » sur 6 écrans sur 63 ; Planungsassistent sans constat, Lohn-Prüfassistent
  non branché (paie intouchable) ; propagation entre postes jusqu'à ~3 min ; paramètres du maillon 1 et des conditions ; saisie du
  Soll pour les objectifs de profil et les conditions ; garde « mesure fraîche » contournable par l'onglet Ziele (porte
  `zwilling_soll_setzen`).

## Les quatre MANQUE corrigés — clé `zwilling:q1_konzept_1213` (AUS par défaut)

Fiche : `docs/schalter/zwilling-q1-konzept-1213.md`. Banc : `src/modules/zwillingRegler/__tests__/q1-konzept-1213.test.jsx`
(15 tests, vert UTC et Europe/Berlin). Code : `src/modules/zwillingRegler/q1Konzept/` (`q1Konzept.js` pur, `rechnen.js`,
`BilanzSchluss.jsx`). Aucune migration, aucune écriture, aucune clé interdite, rien dans la paie.

| # | ligne du concept | preuve | statut |
|---|---|---|---|
| 47 | Le maillon le plus faible fixe la priorité de tous | `REGEL_GLIED` + `nachEngpass` dans `ausnahmen()` et `profilZieleVoll()` (engpass de `ketteSumme`, passé par Leitstand, LeitstandPremium/modell, ProfilZieleVoll) ; banc ② : goulot 3 → « schicht_unbestaetigt » d'abord, goulot 2 → ordre d'hier, chez chaque profil | CORRIGÉ |
| 42 | Système (Administrator) | `systemFaelle` (lecture `push_erreichbarkeit` dans `laden.js`, Leitung) → faits « konto_fehlt » par Schicht, sans nom ; `bedingungenMessen` donne à System la règle et la mesure en heures ; options « Konto anlegen » / « Ersatz einplanen » ; banc ③ : 2 Schichten → 16 h, profil master | CORRIGÉ |
| 57 | Rang 3 : échéances | `fristenSoll` (Fristen `plan_bestaetigt`, `ln_3t` via `fristWirkt`) → `sollJeGliederVoll(…, { fristen })` source « fristen » rang 3 sur les maillons 3, 4, 5 ; Leitung rang 1 prime ; banc ④ | CORRIGÉ (3–5) ; maillon 6 reste : sa date (Monatsabschluss) n'est lisible que dans la paie, intouchable |
| 33 | Le bilan referme la boucle | `bilanzSchluss` : maillon 7 cumulé (`bilanzStunden`) contre Soll maillon 1 (`projektSoll`) projeté sur la part écoulée du Zeitraum → « Hält » / « Nachtrag nötig » + plafond h/semaine ; bloc « Bilanz schließt den Kreis » au Leitstand et dans les deux vues premium ; banc ⑤ ⑥ (projection 150 h sur 100 h → Nachtrag, plafond 33,3 h/Woche ; aucun prix) | CORRIGÉ |

AUS : banc ① (clé absente, « aus », « AN », « true ») — chaque fonction rend exactement ce qu'elle rendait, la condition System
reste « nicht gemessen », aucun bloc Bilanz. Les bancs `q1-kapitel-*-1213` restent verts : ils prouvent l'écart clé éteinte.

Bancs relancés avec la correction (UTC et Berlin, 44 fichiers, 477/479) : q1-*, concept-reste-1213*, stundenkette-1213*,
leitstand-premium, d1-premium, hotfix-kette, q2/q6-konzept, katalog-ueberall, design.*, q9-textes-garde, schalter/, m2-t12/.
Deux rouges **antérieurs et étrangers à ce lot** (aucun fichier touché ici) : `design.schrift-einheitlich` (`fontSize:12` dans
`modules/diagnose/components/ClientFehlerTafel.jsx`) et `m2-t12/t12-etat-cible` (17 gardes `read_from` des migrations 1213 —
dont `fix:nur_hauptprofil_1213` de 121300 — absentes de `docs/schalter/ETAT-CIBLE.json`) : signalés, non touchés (fichier partagé).

Captures relues (#33, bloc « Bilanz schließt den Kreis », clé AN, données inventées : Nachtrag nötig / Hält / Noch nicht gemessen) :
`docs/z1-rapports/captures-q1/bilanz-{390,1440,2560}{,-dunkel}.png` — scène `src/modules/zwillingRegler/__tests__/browser/q1-bilanz.html`
(?dark=1, ?leer=1, ?aus=1). Aucun débordement horizontal aux trois largeurs, aucune erreur de console.

## Chantier ① « Soll descendu » — PARTIEL #5, #25, #55, #56, #58 et Mission 195 (même clé, feu vert de C)

Banc : `src/modules/zwillingRegler/__tests__/q1-soll-1213.test.jsx` (14 tests, vert UTC et Europe/Berlin). Bancs relancés :
47 fichiers (q1-*, concept-reste, stundenkette, leitstand-premium, d1, hotfix-kette, q2/q6, katalog-ueberall, design.*, q9,
schalter/, m2-t12/) 520/522, et 11 fichiers (leitstand/__tests__ dont leitstand-voll-1213*, etape7 regler-*, hotfix-regler*,
raccord7, reglerPremium, leitstandPremium, entete-alle) 116/116, dans les deux fuseaux — les 2 rouges sont ceux d'avant
(ClientFehlerTafel, ETAT-CIBLE), étrangers à ce lot.

| # | ligne du concept | preuve | statut |
|---|---|---|---|
| 25, 58 | Soll général fixé en haut, descendu au maillon | `gesamtAbgeleitet` (q1Konzept.js) : la perte permise 1 − G répartie comme celle des valeurs de départ ; G = 95 % → 100/97/97/95/95/95 % (l'exemple du concept), G = 90 % → 94 % confirmées ; `sollJeGliederVoll` rang 4 sur les maillons 2-7 ; banc ② | CORRIGÉ |
| 56 | Rang 2 : le contrat | `laden.js` lit `ln_mail_einstellungen` (projet, actif, Zeitplan — seulement si `ln:mail_ms_1203` existe) ; `versandTermin` / `vertragSoll` / `planLeser` : la part des heures dont le Versandtermin est passé = Soll du maillon 5, rang 2 (projet inactif : la Frist) ; banc ③ | CORRIGÉ en partie ; reste : Soll par fonction au maillon 1 → HF1 (ligne 26) |
| 55, 195 | Six sources dans l'ordre ; sources LV et Fristen fournies | `q1SollOptionen` (rechnen.js) : rangs 2 et 3 pour Leitstand, modèle premium, Mein Regelkreis, Regler, Regler premium ; banc ④ (modèle : maillon 5 « vertrag », 3 « fristen », 2 « gesamt ») | CORRIGÉ |
| 5 | Chaque profil tient un maillon ; objectifs descendent | `verlustBudget` + `profilSollAusGesamt` (clé AN) : `budget_h` (perte permise en heures) par profil, conditions 0 h (`blockiert_soll_h`), `organisationBedingung` pour le Teamleiter ; puce « Erlaubter Verlust aus dem Gesamtziel » dans Mein Regelkreis ; banc ⑤ | CORRIGÉ |

Captures relues : `docs/z1-rapports/captures-q1/soll-{390,1440}{,-dunkel}.png` (chaîne : Soll de chaque maillon venu du
contrat, des échéances et du Soll général 90 %) et `profil-{390,1440}{,-dunkel}.png` (Mein Regelkreis, perte permise) ; scène
`q1-bilanz.html?soll=1` / `?profil=1`. Aucun débordement, aucune erreur de console.

**Observé, non touché** : la capture montre au maillon 5 « Engpass » avec « Soll 0 % » le dimanche — les LN de la semaine ne sont
dus qu'au Versandtermin du lundi, le Soll est juste ; mais le goulot (`ketteSumme`) se calcule sur la perte brute, pas sur
l'écart au Soll. Sous la clé, #47 réordonne donc sur un goulot qui peut ne pas être en retard. À trancher (Z1) : goulot = écart
au Soll le plus grand.

## Chantier ② « Fristen » — PARTIEL #65, #66, #68, #70 (même clé, feu vert de C ; #67 ajouté ensuite par Z1, voir plus bas)

Banc : `src/modules/zwillingRegler/__tests__/q1-fristen-1213.test.jsx` (14 tests, vert UTC et Europe/Berlin). Bancs relancés,
120 fichiers (tout `zwillingRegler/**/__tests__`, chaque banc qui lit vorschau/fuhrpark, vorschauAblauf, nachtragModell,
fristenWirken, stundenKette, modellVoll, design.*, q9, schalter/) : 1357 verts dans les deux fuseaux ; 2 rouges antérieurs et
étrangers : `design.schrift-einheitlich` (ClientFehlerTafel) et `nachtrag-modell-1203-aus-md5` (« antrag » sous le Tracker :
**même empreinte 7b13381c… sur HEAD propre**, rejoué dans un worktree — rien de ce lot n'y touche).

| # | ligne du concept | preuve | statut |
|---|---|---|---|
| 65, 70 | Aucun délai figé ; seule l'avance d'alerte se règle | `fristenWirken.q1FristWirkt` ; `lib/vorschau/fuhrpark.js` (TÜV et horizon des Schichten du Führerschein : « vorwarnung/fuhrpark ») ; `lib/vorschauAblauf.js` (« vorwarnung/nachweis » avant `vorschauHorizontTage` des Stammdaten ; un horizon passé par l'appelant reste le sien) ; banc ② : TÜV à 45 j part avec 60, Führerschein à 53 j aussi, Nachweis 45 > 20 | CORRIGÉ |
| 66 | Cinq sortes de Frist | `Q1_FRISTEN` + `fristenKatalog()` (onglets Fristen d'hier et premium, `fristenZeilen`) ; lecteurs : `nachtragModell.modellParameter` (« relance/nachtrag » : projet, puis Frist, puis 14 j), `stundenKette.frische` (« veraltet/messung », 24 h) ; banc ③ | CORRIGÉ |
| 68 | Effet rejoué sur 4 semaines avant validation | `q1Konzept/FristDurchspielen.jsx` entre la valeur et « Speichern », dans les deux onglets : Schritt → `zwilling_szenario_vorschau` « frist » (rejeu serveur 28 j existant) ; Ziel plan_bestaetigt / ln_3t → `fristWirkungKette` (Soll du maillon 3 / 5 aujourd'hui, actuel contre proposé) ; autres sortes : la phrase dit qu'aucun rejeu n'existe ; banc ④ | CORRIGÉ en partie ; reste : rejeu des avances / relances / seuils sur 4 semaines (aucun historique des alertes n'est lisible) |

Captures relues : `docs/z1-rapports/captures-q1/fristen-{,premium-}{schritt,ziel,vorwarnung}-{390,1440}{,-dunkel}.png` et
`fristen-{,premium-}katalog-1440.png`, scène `hotfix-regler.html?tab=fristen&q1=1` (`&premium=1`). Aucun débordement. En mode
« Ziel », la scène (sans serveur) journalise l'échec de connexion temps réel quand `fristWirkt` lit les Fristen
(`zwilling:fristen_wirken_1213`, comportement d'hier) — propre à la scène.

**Observé, non touché** : le texte de la règle `fahrzeug_tuev_laeuft_ab` (`lib/entscheidungen.js`) dit « in den nächsten 30 Tagen » ;
avec une avance réglée autrement, la phrase reste à 30 (fichier sensible, laissé tel quel ; à décider).

## Chantier ② suite — #67 (attribuée par Z1) et décision Z1 sur le goulot (#47)

Bancs : `q1-fristen-1213.test.jsx` ⑤ (portées), `q1-konzept-1213.test.jsx` ⑦ (goulot), `q1-soll-1213.test.jsx` ②b (chaîne
cumulative) ; tous les bancs q1-* : 120/120 UTC et Berlin.

| # | ligne du concept | preuve | statut |
|---|---|---|---|
| 67 | Trois portées, la plus précise l'emporte | `fristGefunden` accepte plusieurs clés de projet (id, titre, Baustelle) ; `q1Portee` (clé AN, AUS : `{}`) passé par le Nachtrag (`modellStand` → id et titre du projet), TÜV / Führerschein (profil fuhrpark), Nachweis (profil verwaltung) ; `fristFuer` / `schwelleFuer` : profil, puis projet du fait, puis firma ; banc ⑤. La file (`entscheidungRang`) et les Abläufe (`folgeAufgabeEntwurf`) : HF4, ligne 210, sous `zwilling:fristen_portee_1213` (arbitrage Z1 13:45 ; mes deux hunks retirés) | CORRIGÉ |
| 47 (suite) | Le goulot commande | décision Z1 : `engpassNachSoll` — le maillon mesuré le plus loin sous Soll × maillon 1 ; Soll 0 % : jamais ; aucun sous son Soll : pas de goulot (tuile « Keiner », héros « Kein Glied liegt unter seinem Soll. ») ; Leitstand d'hier, D1 premium, ultra premium, Mein Regelkreis ; et la chaîne est cumulative : clé AN, chaque Soll plafonné par celui du maillon précédent (`gedeckelt`) — sans cela, le dimanche, « Freigegeben » (Soll général 90 %) devenait goulot derrière un maillon 5 à Soll 0 % ; banc ⑦, ②b | CORRIGÉ (complément) |

Captures relues : `soll-{390,1440}{,-dunkel}.png` (chaîne : Soll plafonnés, pas de goulot le dimanche), `soll-kacheln-*`,
`soll-premium-*` (D1 : tuile « Keiner »), `soll-ultra-*` (héros) ; scène `q1-bilanz.html?soll=1` (`&premium=1`, `&ultra=1`).
**Corrigé au passage** (défaut du lot #33, 5678200a48) : dans le Leitstand D1 premium, le bloc « Bilanz schließt den Kreis »
s'affichait sans carte (jetons `--tbd-*` absents de cette vue) — ses jetons ont maintenant un repli sur ceux de l'app
(`--flaeche`, `--linie-weich`, `--tinte`, `--fs-*`), comme le bloc « Durchspielen ».
