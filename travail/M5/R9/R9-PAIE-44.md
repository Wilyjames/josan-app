# R9 · PAIE 44 — ce que chaque geste doit prouver (M5, 17.11.2026)

Pour M6 (demande cl79). Il lance lui-même le SQL au STAGING ; les gestes
d'écran passent par M2.nav37 / M2.nav37b. Aucune fenêtre n'ouvre le staging.
Aucun nom, aucun montant : des comptes de test, des oui/non.

Fichiers :
- `R9-PAIE-44-JUGE.sql` : le juge serveur. Une transaction, ROLLBACK à la fin, 3 UUID à remplir.
- `R9-PAIE-44-COMPTAGE.sql` : le comptage vp25, en SELECT seuls (transaction read only).

Les deux scripts ont été joués sur PGlite (scratchpad M5, données fictives), avec `value` en jsonb et en text :
- tout est « ok » ;
- une garde qui retire `arbeitstage` donne bien REFUS ;
- après le ROLLBACK, rien ne reste.

Les vraies fonctions `app_state_lesbar` / `app_state_schreibbar` et les vrais triggers ne sont PAS dans ce banc. C'est justement ce que le staging juge.

## Ordre pour chaque lot
1. Juge SQL au staging, clés encore AUS (la partie A montre la carte).
2. Clés AN **au staging seulement**.
3. Gestes d'écran (nav37).
4. Juge SQL relancé (partie A, empreinte HF4).
5. err24 staging = 0.
6. Clés remises AUS au staging.

La prod ne vient qu'après la capture au propriétaire et son OK écrit.

## P54 d1 + d2 — @2f2697d2fd · lohn:urlaub_regel + lohn:urlaub_regel_tage
Juge SQL :
- **B1** (compte qui accorde un congé) : écriture « ok » sur `state:verwaltung`, avec `einheit`, `convertiAm`, `convertiRegel` et la `tageListe` d'un samedi relus. Un REFUS veut dire qu'une garde retire les champs neufs, et c'est BLOQUANT.
- **B2** (compte Büro-Personal) : écriture « ok » sur `app:stammdaten`, avec `arbeitstage` et `arbeitstageVerlauf` relus. Un REFUS veut dire que la projection du groupe mitarbeiter les retire, et c'est BLOQUANT.
- **B3** (MA) : jamais « S » sur `state:verwaltung`.
- **A comptage** : « déjà einheit = personne » = 0 et « arbeitstage déjà posés » = 0.

Gestes d'écran, sur des fiches de TEST :
1. **Büro-Personal**, profil Lohn : sur une fiche Teilzeit, cocher Di + Sa puis enregistrer. À la relecture :
   - les cases tiennent ;
   - le Verlauf montre la ligne `mitarbeiter_geaendert` avec « ab » = le 1er du mois ;
   - le Resturlaub et l'AZK du mois PASSÉ ne bougent pas, à comparer avant et après.
2. **Antrag d'un samedi** pour cette fiche, accordé par un profil Chefin :
   - compte VIDE → accepté, compté 1, et le marqueur est posé (relance du juge : « déjà einheit » = 1 sur le staging) ;
   - compte AVEC solde, non converti → REFUSÉ, et rien n'est inscrit au registre.
3. **Verwaltung › Urlaub** :
   - Teilzeit sans saisie → « aus der Urlaubsregel (N) » ;
   - Minijob sans la case → « nicht erfasst » ;
   - la colonne Resturlaub de la liste des absences = la Verwaltung.
4. **Mois témoin V6**, pour une personne dont le compte n'est PAS converti : Lohn-Monat, Brutto, DATEV et Urlaubsentgelt sont IDENTIQUES sous AN et sous AUS. Seul le point C, nommé, peut changer.
5. **Clé AN + `lohn:einstellungen` AUS** : à ne pas jouer. La fiche dit « les deux clés ou aucune », et on n'allume jamais une seule des deux.

## t45 crédit AZK — @119255971c8e · lohn:gutschrift_personentage (+ les 2 clés de d2)
Il faut les 3 clés AN.

Juge SQL : B3 seul (lecture). t45 ne lit aucune clé neuve du serveur : `ma.arbeitstage` arrive par `app:stammdaten`, déjà lu aujourd'hui.

Gestes d'écran (MA de test, Teilzeit 3 j/sem lu–ma–me, semaine MIXTE) :
- (A) férié le lundi, ma + me travaillés → AZK de la semaine = 0 (aujourd'hui il est négatif) ;
- (B) férié le vendredi, lu + ma + me travaillés → plus aucun crédit offert (AZK 0) ;
- (C) personne qui travaille le samedi, férié un samedi → le samedi est crédité ;
- un temps plein lun–ven → identique à l'octet ;
- un changement de jours un mercredi → la semaine reste à l'ancien régime.

## HF4 ZahlFeld — f83e2c05f7 (hf/1118) · zahlfeld:illisible_zurueck
Client seulement : aucune écriture neuve au serveur. Le juge SQL ne sert que de TÉMOIN : l'empreinte md5 de `state:azkkorrektur` (partie A).

Geste d'écran (AZK-Korrektur, profil Lohn) :
- taper « 7:30 », puis quitter le champ → la valeur revient à celle du FOCUS et le message « Wert unverändert » s'affiche ;
- « Buchen » ne réserve PAS +7 h ;
- l'empreinte de `state:azkkorrektur` est IDENTIQUE avant et après ;
- clé AUS (témoin) → le comportement d'hier.

## La conversion des comptes Urlaub existants (P54 d2)
**Elle ne se fait PAS à l'allumage, et aujourd'hui elle ne peut se faire nulle part.**

`einheitUmstellen` (urlaubEinheitSchreiben.js) n'a AUCUN appelant dans l'app à @2f2697d2fd (vérifié par git grep) : ni écran, ni bouton.

Ce qui est SÛR PAR CONSTRUCTION : allumer sans convertir.
- Chaque compte qui porte un solde reste en lun–ven : l'option « ne rien faire », défavorable à la personne, est impossible.
- Seuls les comptes vides (nouvelles embauches) suivent la personne.
- Un samedi seul sur un compte non converti est refusé, comme hier.

RECO M5 : la conversion devient un **petit lot à part (« P54 d3 »)**, à M3.ma-b :
- un écran Verwaltung, droit `urlaubkonto` : il montre d'abord `umstellungMessen`, en lecture (ancien, nouveau, écart, raison), puis un bouton qui appelle `einheitUmstellen` UNE fois ;
- par l'app, tracé au Verlauf, idempotent, derrière la clé ;
- il passe APRÈS l'allumage et APRÈS la capture des écarts au propriétaire.

**Jamais par SQL.**

## NOMS (ce que je sais)
- NOMS-3g @165057080d et NOMS-4 @78874b7fab : CONFORMES, contre-mesure M5.
- p056 est traité dans NOMS-4.
- NOMS-5 : décidé par M6. J'ai envoyé la base au gel (702 fichiers, 3 777 occurrences ; liste de 264 formes ; 34 formes neuves, toutes de vraies personnes). Le RENDU de M1.liaison-m3 est attendu depuis le 16.11 à 17:01Z, et rien n'est venu depuis.
- NOMS-1 et NOMS-2 : je n'ai pas leur état. Ils sont passés avant mon rôle de contre-mesure.
- La contre-mesure NOMS-5 est prête : je la passe dans l'heure qui suit le RENDU.
