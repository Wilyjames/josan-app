- 22.11 19:2xZ (à F3, relais M8 pvjf) : « Non c est avec opus 5.5 » — la clause 548 (Sonnet 5 / Opus 5) ne s'applique pas aux fenêtres de ce soir.
- 22.11 19:3xZ (direct M6) : « M3 n'a pas de boulot… 4 fenêtres chez elle… coordinateur général… tout ce qui manque en 2 trains ; qui assemble les 2 trains ? » → TRAINS-1122.md, n°1036.
- 22.11 19:5xZ (direct M6) : « Reprends ton rôle de coordinateur… plusieurs trains… tu ne fais plus les choses seul… F3 9 à 10 fenêtres, M3 4… archive les fenêtres inutiles » → n°1037, TRAINS-1122.md refait.

## 22.11 20:04:41Z — « Mes 8 décisions, tu tranches selon ton Vorschlag » (direct M6) : DÉCISIONS M6 sur délégation du propriétaire
| n° | question | décision | suite |
|---|---|---|---|
| 256 | « du » ou « Sie » sur les écrans Mitarbeiter | **du** (règle maison « écrans Mitarbeiter : du ») | bestaetigung:gehalten_sie_1122 reste AUS ; les 4 phrases sont réécrites en « du » si elles ne le sont pas (lot M9) |
| 998 / 826 | Teamleiter / Einsatzleiter lisent les données de santé | **NON** (minimum d'accès, données de santé) | rechte:gesundheit_lesen_katalog_1122 reste AUS ; repli strict à 3 profils |
| 108 | netz:app_config_wache | **reste AUS** : le R9 est impossible (le garde-fou de connexion a refusé) | au bilan |
| 490 | josan:ort_teilname_1121 | **reste AUS** (décision métier non confirmée ; le comportement d'aujourd'hui est gardé) | — |
| 527 | rappels AU seulement quand un profil qui écrit ouvre Abwesenheiten | **on garde le comportement d'aujourd'hui** (au_fehlt : 0 rappel sur 24 h, relevé 19:54Z) | aucune bascule ce soir |
| 528 | le toast de renommage ne prévient personne | **OUI : le corriger** (dire qui est prévenu, ou prévenir) | lot hors paie (M9) → T4 |
| — | cloche « zurückgezogen » pour une ABSAGE | **OUI** | lot (M9) → T4 |
| 731 | refonte Stunden coord/ma-v22-dispo (480 lignes, paie/temps, base 08.11) | **NON ce soir** : trop gros pour être relu sans risque | fermé ; à refaire sur 444f en lot propre si besoin |
| 548 / 549 | extraction de MonatView hors d'App.jsx | **NON** (pas un défaut) | fermé |
| — | verlauf:ganz = "aus" (hotfix du 15.11) | **reste aus** ce soir (le rallumer demande une mesure) | au bilan |
| — | Material / Kraftstoff hors du menu GF v2 | **sans objet** : gf:profil_v2 est éteinte sur ton ordre ; on garde le menu v1 | — |
| 109 / 305 | une fiche en double ; 2 MA refusés (Akte occupée) | **c'est au bureau** de les traiter (données, aucun DELETE par nous) | liste au bureau (bilan) |
| 110 | regard sur un profil MA à 390 px | **OUI**, au staging seulement | fenêtre M9 |
| 174 | écritures d'essai au staging | **OUI**, sur les comptes et fiches r9 seulement | déjà la règle |
| 253 | clés AUS par règle (5 clés perf, smart.kein_modell, zf_mineurs, urlaub_kuerzung, teamleiter_lesen…) | **restent AUS** | au bilan |

## 23.11.2026 00:05Z — ordre écrit du propriétaire (mot pour mot), inscrit par M6 à 00:10:44Z

Le propriétaire a repris mon message et l'a terminé ainsi :

> Toujours en attente de ta décision :
> n°1040 : une clé de remboursement de carburant, allumée par un script le 16.11 malgré un NON paie. M3 vote pour l'éteindre. Au recompte de 23:19Z, il n'y avait aucun remboursement ni aucune dérogation accordée.
> n°1035 : un allumage, que je ne fais tranch3 toi mm

(« tranch3 toi mm » = « tranche toi-même ».) Ordre donné : M6 tranche n°1040 et n°1035 selon sa recommandation.

| n° | Question | Décision (M6, sur ordre du propriétaire) | Suite |
|---|---|---|---|
| 1040 | kraftstoff:rueckzahlung_ausnahme = « ein » en prod malgré le NON paie du 15.11 | **ÉTEINDRE** : « ein » → « aus » (vote M3 AUS ; fiche NE PAS ALLUMER : une dérogation efface la créance carburant) | UPDATE de la seule clé, jamais de DELETE ; staging d'abord, carte cible CTRL s9-01, OUI paie M3, cmp-paie avant et après |
| 1035 | la leiste STEUERUNG (GF) en bas de l'écran | **ALLUMER** : d'abord gf:abteilung_steuerung_unten_1122 = an, puis gf:abteilung_steuerung_1119 = an (le hotfix demandé par le propriétaire : « ça ne doit pas déplacer l'entête ») | staging d'abord, R9 visuel en LOCAL (vite ?demo, 2560×1080 et 1600×900), cartes cibles CTRL s9-02 puis s9-03, OUI M3 |

## 23.11.2026 00:28Z — ordre écrit du propriétaire (mot pour mot), inscrit par M6 à 00:29:56Z

> Les 68 restants doivent aller dans un autre train. Je ne sais pas comment tu as planifié ça, mais les 68 restants doivent être faits tous en même temps, soit dans un train, soit je ne sais comment. Et tout ce qui doit être fait maintenant. Même ce qui n'est pas allumé doit être allumé. Tout doit être fait. Ça doit être le dernier tour.

Lecture M6 (plan dans DERNIER-TOUR-1123.md) :
- les 68 = toutes les lignes de SUIVI-LOTS qui ne sont ni en prod, ni absorbées, ni couvertes, ni fermées, ni « votre décision » → UN dernier train **T7**, sur T6 ;
- « même ce qui n'est pas allumé doit être allumé » = les **51 clés « en prod, à allumer »** (aucune n'est dans la liste des clés interdites) → une **chaîne d'allumage** par groupes, avec carte cible CTRL, R9 local M8 et OUI M3 pour celles qui touchent la paie ;
- les clés de la liste interdite et les clés déjà tranchées NON par le propriétaire (Sie, santé Teamleiter, verlauf:ganz, ort_teilname, app_config_wache, perf ×5, zf_mineurs, urlaub_kuerzung, teamleiter_lesen, lohn_verdeckt sans kv) **restent AUS** : chacune a une raison écrite (risque paie, données de santé, ou mesure impossible). Elles ne s'allument que sur un ordre écrit du propriétaire, clé par clé.

## 23.11.2026 00:54Z — ordre écrit du propriétaire (mot pour mot), inscrit par M6 à 00:54:41Z

> Mes 2 a d3cider tu tranche srlon ton vorschlag.. Ça serait quand en production?

Les 2 décisions ouvertes, tranchées par M6 selon sa recommandation :

| n° | Question | Décision M6 | Suite |
|---|---|---|---|
| 648 | « Psychologische Untersuchung » obligatoire pour tout le monde (verwaltung/repository.js:381) | **on GARDE la prod telle qu'elle est** (obligatoire), car il n'existe aucun texte du propriétaire pour l'alléger (M3 78l3) ; l'ancienne branche feat/qcm-pa1 ne se pose pas | rien à poser ; n°648 FERMÉ |
| liste C | les clés qui restent AUS (liste interdite, NON du propriétaire, NON paie de M3) | **elles restent AUS** (risque paie, données de santé, ou pas de preuve) | au bilan ; une clé ne s'allume que sur un ordre écrit, clé par clé |

## 01:44Z — ordre du propriétaire (verbatim)
« Ce que u as reintegrer doit alöer dans le dernier train »
→ n°1008 (clé urlaub:op_gedaechtnis_1122, G4) et n°283 (impression thème sombre) entrent dans T7, le dernier train. Aucune sortie « bilan » : 283 va dans le DERNIER train (T7 si prêt, sinon T8, ou le train qui suit si 1055 glisse) — correction 02:03Z après relecture CTRL (l'ordre ne dit pas « T7 »).

## 01:57Z — précision M6 sur l'ordre de 01:44Z (écart relevé par CTRL)
L'ordre dit « le dernier train ». À 01:44Z c'était T7 ; depuis la décision n°1055 (refonte 3 écrans, ~03:45Z), le dernier train est T8. n°283 : T7 si rendu et relu ≤02:05Z, sinon T8 — conforme à la lettre. Dit au propriétaire dans le fil à 01:56Z.

## 02:42Z — réponse du propriétaire (verbatim)
Question M6 : « faut-il allumer la clé, sachant que l'anneau « N offen », les boutons du haut et les compteurs par onglet disparaissent ? »
Réponse : « Oui »
→ n°1055 : la clé ui:entete_modell_1123 s'ALLUME après la prod de T8 (le dernier train), prix accepté par le propriétaire : sous AN, sur Kraftstoff, Unterkunft et Projekt, l'anneau « N offen », la phrase et les boutons de geste du ModulKopf et les comptes par Bereich disparaissent ; les onglets internes deviennent les pastilles de la bande Personal.

## ~08:1xZ — ordre du propriétaire (verbatim)
« Donne l übergabe a M8...il doitmcontinuer ce qui manque »
« Regarde si u n as rien oublier »
→ M6 remet la coordination et la pose à M8 (UEBERGABE-M8-1123.md, écrite à 08:26Z). Audit des oublis : n°1057.

## ~23:00Z (24.11) — ordres du propriétaire à M8 (QCM, verbatim des choix)
- « TB.2 reprend tout » : M3 s'arrête ; son rôle passe à la fenêtre dédiée M8.ersatz-m3 (SUIVI 1065o).
- « Oui, exception limitée » : purge réelle des seules tables du Tagesbericht aux délais décidés, jamais paie / temps de paie / Urlaub / Abwesenheit / event_log, posée par M8, staging d'abord, comptage avant/après, relue (SUIVI 1065p). Seule exception à « jamais de DELETE en prod » avec l'Impressum.
- 23:38Z (24.11), à M8.ersatz-m3, relayé à M8 : « oui pour les droits » — droit neuf sonder.tagesbericht_stand pour geschaeftsfuehrung et qualitaetsmanagement seulement (Tagesbericht lot 5, SUIVI 1065q).
- ~00:03Z (25.11), à M8 directement (QCM) : « GF + QM + Administrator » — portée définitive du droit sonder.tagesbericht_stand (SUIVI 1065q2), remplace « GF + QM ».
- 04:40Z (25.11), à M8.ctrl, relayé 2sfd : Teamleiter « GF seule » (pas de droit neuf) ; Art. 13 rempli par la GF dans l'app avant tagesbericht:datenschutz "an" (SUIVI 1065r).

- **25.11 ~07:35Z, ordre direct à M8, répété deux fois :** « ne me pose plus de question… ne t'arrête plus à cause d'une question ». **Règle pour M8 dès maintenant :** M8 tranche seul selon sa recommandation, trace la décision au registre et continue. Il ne pose plus de QCM au propriétaire. Restent hors de cette règle les garde-fous écrits (staging avant prod, lecture seule en prod pour les sondes, pas de DELETE, pas de force-push) : s'ils refusent, M8 le dit sans contourner.
- **25.11 ~07:10–07:38Z :** reprise du classeur Tagesbericht (choix « Reprise du classeur Excel »), deux feuilles rapprochées de deux comptes LN-Manager selon le premier choix, compte Büro neuf en Verwaltung pour la personne sans compte, fonctions nommées d'après les tâches.
- **25.11 08:56Z, décisions M8 sans question (règle 07:35Z) :**
  - travail de M3 : suite complète t1–3 et relecture de l'intégration D ;
  - 20261125340000 réservé pour l'auskunft G1 ;
  - jeton Bestaetigen.jsx accordé à M8.tb2 (contraste) ;
  - extension de la purge A+3 à 12 tables admise dans 1065p, seulement si toutes sont tagesbericht_* en liste fermée, aux mêmes conditions que A+1b ;
  - R6 de C (règle des remplaçants avec vertretung AUS) acceptée.
- **25.11 10:4xZ, décision M8 sans question :** M8.ctrl n'a pas confirmé à 10:30Z la relecture du code TB.2 que le propriétaire lui avait confiée (choix de 09:29Z). M8 la fait en repli : il n'est l'auteur d'aucun de ces lots. Premier k97p : FIX9, OUI. Pour A+2b r3 et FIX10 r3, M8 fera le k97p si M8.ctrl ne les prend pas.
- **25.11 12:05Z, décisions M8 sans question :**
  - k97p de repli A+2b r3 et FIX10 r2 : OUI ;
  - vote DELETE pour la purge 360000/370000 : OUI (16 tables tagesbericht_* seulement, dans 1065p ; message de comptage par M3, l'auteur étant ersatz-m3) ;
  - numéros 360000, 370000 et 380000 réservés ;
  - 2 rouges rechte de la base confiés à M3 avant le train.
- **25.11 ~13:46Z, ordres directs à M8 :** « la machine doit être nettoyée, je n'accepte aucun retard » et « si la machine est lente, toute la session va sur le cloud ». M8 nettoie sa machine (5 worktrees périmés retirés, données du classeur effacées, 44 Go libres). Il joue la suite complète de l'étape 1 sur le cloud : t5–6 chez M8, t1–4 dans 4 sessions cloud neuves. Les tranches de M3 et TB.2 sont arrêtées.

- 04.12 16:43Z (fenêtre M3) : Tankbelege dans LN → Abrechnung : « garde ». L'onglet reste dans LN (rattachement du Tankbeleg au Baustellenkasten pour la facturation) ; aucun retrait.

- 2026-12-04T17:56:24Z · Droits : le rôle LN-Management (lnb) VOIT l'écran « Projekte » (« oui c est neccessaire »), pour atteindre LN-Versand. Droit de VOIR seulement : écriture inchangée (rechteDienst), « ln » reste l'écran d'atterrissage. Exécution : M12, banc dédié.

- 2026-12-04T17:57:13Z · STANDING ORDER: « ne me pose plus de question..je t ai dit que si quelque chose doit aller en prod u envoie en prod sans me deranger..travail de facon responsable ». M3 decides and poses on its own. The safety rules are unchanged: staging before prod, cmp paie, review, prod keys, no DELETE, permission guards never bypassed.
