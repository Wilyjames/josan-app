**PRÊT, seul, pour la production · `c4/fix-plan-senden-anzeige-1223` @ 26f091771af** = h97f (945511fcb26) + un seul geste (planSenden.js, un banc) : après « Plan senden », l'écran relit la semaine. C'est le point 4 du lot 6 ci-dessous, déjà dedans. Tests : 84 fichiers, 1 rouge (`stufe-v1`), rouge aussi sur h97f sans lui. Sans clé ni migration. Retour : le commit d'avant.

**PRÊT · lot 6 · `c4/app-a1-h98-1223` @ 10df6e3602f** = `reprise/c2-h98-1223` @ b718e821fd3 (qui porte déjà A1 lots 1 à 5 par ta grande version), plus :
1. bcffba51243, qui manquait : la fenêtre d'envoi dit qui est retenu, quel jour, quel Nachweis ;
2. **ordre « ohne Sperre kein Blockieren », les lignes A1** : mots de l'envoi, de l'Assistent, de la Machbarkeit et des Entscheidungen ; un papier qui manque ne se dit plus « abgelaufen » ;
3. **435:00 h contre 397:30 h** : le Wochenplan comptait aussi les absents et les refus. Il dit maintenant « 397:30 h geplant · 37:30 h fallen aus ». Le montant du Lohn ne change pas ; au toucher, la ligne dit que ces heures y sont encore comptées.
4. **Plan senden, dès le deuxième envoi de la semaine** : l'écran gardait « 3 / 15 haben den aktuellen Plan noch nicht erhalten » et 📨 jusqu'au rechargement, et proposait de renvoyer à tous. Il se relit maintenant seul (2,5 s) ;
5. **⚠ sur la carte** : il accusait le SiPo-Schein quand la Sperre venait de l'Aufsicht-Schein. Il dit le rappel d'un côté, la vraie raison du ⛔ de l'autre.

Aucune migration, aucune clé. **Vu à l'écran** (données inventées, 1440) : points 1, 3, 4, 5 et l'envoi sans Sperre (personne retenu) et avec (Enno retenu, papier nommé). **Par test seulement** : Assistent, Machbarkeit et Entscheidungen du point 2. Le point 4 est mesuré sur le banc, sans le temps réel de la production, qui peut parfois le masquer.
**Tests :** 1 827 fichiers qui citent App.jsx, plus les voisins. 37 rouges, les 37 mêmes sur h98 sans moi. Après les points 4 et 5 : 504 fichiers voisins, 4 rouges, les mêmes sur h98 ; l'un était mon banc, réparé. Pas joué : suite entière, vraie base, vrai téléphone.
**À savoir :** les calculs de C2-SPERRE lot 2 (propositions, Machbarkeit) ne sont pas dans h98. Tant que `c2/sperre-1223` n'est pas réunie, un titre échu y écarte encore quelqu'un.

**Pour C2-SPERRE, deux textes restent, je n'y touche pas :** `nachweisSperre1213.js`, la question à la direction dit « nach Ablauf eines Nachweises » même quand le papier manque (proposé : « Für diese Schichten fehlt ein gültiger Nachweis, und die Sperre dafür ist eingeschaltet. ») ; `audit/qmInfo.js` ligne 32, « darf die Schicht nicht beginnen » même sans Sperre.

**Effacements restés à moitié (demande de COORD4) :** la requête est `prets/A1-LOESCHEN-lesen.sql`, en lecture seule, des nombres par mois, sans nom. Essayée sur un banc avec des données inventées, jamais sur la vraie base. C'est un minimum : le journal ne garde pas tout.
**Ce qui se retrouve :** le journal garde des nombres, pas les contenus. Un chat décalé existe toujours, un rang plus haut. Le chat de la ligne effacée et les pièces de Durchführung ne reviennent ni par le journal ni par le Papierkorb ; seulement par une sauvegarde d'avant le geste (celle de l'app emporte chats et fichiers), si elle existe. Je n'ai pas vérifié qu'il y en a une.

---
État précédent :

**PRÊT · lots 1 à 5 · `c4/app-a1-union-1223` @ da40eef3c23** = tête réunie 6e4abeff5d9 + `c4/app-a1-wochenplan-1223` @ 91c6572f3cf. Aucune migration, aucune clé neuve depuis le lot 1 (les deux d'alors restent éteintes).

62 défauts dans l'inventaire. Prendre la branche réunie : App.jsx s'y fusionne sans conflit ; trois petits conflits avec A6 (EntscheidungsSicht, Entscheidungsfeld, zustand.js) y sont réglés, son banc `lot2-radar` est ajusté (« Zur Info » au lieu de « Hinweis », mot interdit seul par INFO-STANDARD).

**Montant changé :** coût du jour (n° 39), décidé par COORD4.
**À relire d'abord :** `zustand.js` (la pré-alerte effacée quand sa carte est là), `bestaetigungRisiko.js` (les Schichten commencées ne comptent plus), `baustelleCascade.js` (essai à blanc), `zellnameFiche.js` (la mémoire des confirmations).
**Tests :** 4 638 verts sur la fusion (voisins et gardes), puis 579 après le dernier commit. Rouges aussi sur la tête sans A1 : Unterkunft (mock `onlineManager`), kein-falsches-gruen, dossier-warum-1219, ma-optionen-1219. **Pas joué :** suite entière, vraie base, vrai téléphone.
**Retour :** revenir au commit d'avant ; rien n'est écrit autrement dans les données depuis le lot 3.

---
Ce qui suit est l'état des lots 1 à 3, gardé pour l'histoire.

**NE PAS POSER 54342a2c430** (lot 1 seul) : une personne à qui rien ne part pouvait être marquée « Plan gesendet ». Corrigé dans la tête ci-dessous.

PRÊT · lots 1 + 2 + 3 · `c4/app-a1-wochenplan-1223` @ 38aae63cdd1 · base 3ad4ba9ac80 (h96d) · aucune migration · deux clés neuves, éteintes : `planung:zutun_vorbei_1223` et `ketten:ersatz_ruhe_1223` (Empfehlung : an pour les deux)

**Ce qui se voit :**
- Envoi du plan : la fenêtre n'est plus cachée par la bande « Wirkung » ; elle ne demande de justifier que les Schichten qui partent.
- « Rückgängig » après « Tag duplizieren » marche, par les deux boutons.
- Le GSM-R posé par l'app part avec le Sakra, même après une relecture.
- « Woche kopieren » et « + Woche » montrent la semaine créée.
- Échap ferme les feuilles du Wochenplan.
- Au téléphone, une semaine déjà confirmée n'affiche plus « 3 Schichten warten auf deine Antwort » pendant le chargement ; au bureau, plus de relance possible pendant le chargement.
- Sollbesetzung : la bande ne compte plus le samedi et le dimanche sans Schicht (« 5 fehlt », plus « 11 »).

- Lot 3 : « Posten ohne sichere Person » ne dépend plus en silence du profil (R8, R13, R6) ; « Kein Plan gesendet » dit la vraie raison (R15) ; une Schicht retenue ne compte plus « gesendet » quand le reste part.

Tableau entier, 38 défauts, 37 corrigés : `inventaire/A1-WOCHENPLAN.md`.

**À relire en priorité (RECETTE) :**
1. `planSenden.js` et `nachweisSperre1213.js` : la garde « Nachweis abgelaufen » ne juge plus les jours passés ni les personnes à qui rien ne part. Tout ce qui part à partir d'aujourd'hui reste retenu sans motif de la direction, comme avant.
2. `lib/woche.js` : un champ de plus dans la forme enregistrée (« auto », place 11 d'une ligne de matériel), écrit seulement sur les lignes GSM-R de l'app.
3. `rueckgaengig/gsmrGleich.js` : ce que l'annulation accepte comme écrit par l'app elle-même. Toute autre saisie refuse encore.

4. `verwaltung/medizinUrteil.js` : la même porte sert à la paie. Les jugements ne changent pas ; elle ne demande plus quand le profil n'a pas le droit, et ne calcule plus deux fois si rien n'est à demander. Tous les bancs Lohn et Verwaltung verts.
5. `lib/planKopie.js` : `kopieStempeln` saute les Schichten retenues.

**Tests du lot 3, Berlin :** 1 764 fichiers visés (Lohn, Verwaltung, Einsatzsteuerung, Bestätigung, Rückgängig, Zwilling, lib, V2), 17 514 cas verts, 9 rouges dans 2 fichiers (`lage-desktop-1221`, `ueberwachung-r8`), les 9 mêmes rouges sur la base. UTC : les bancs changés et l'envoi du plan, 0 rouge. Se fusionne sans conflit avec `c4/app-entiere-tete-1223` @ 667948fcc1e.

**Tests des lots 1 et 2, Berlin :** 2 791 fichiers visés (domaine, voisins, lecteurs d'App.jsx), 29 901 cas verts ; puis 459 autres fichiers qui citent App.jsx, 3 588 cas verts. Rouges :
- `wortlaut-374-den-tag-duplizieren` : à moi, il figeait l'ancien texte de l'annulation ; mis à jour, vert ;
- `k713-1215`, `p057-lohn-kommunikation` (deux fichiers), `meine-schritte-v2-1215` et `app-kopplung` (délais de 20 s) : rouges sur la base aussi.
UTC : 391 fichiers du domaine visés, 3 070 cas verts, 0 rouge. Quelques fichiers visés sont exclus par la configuration des tests.
**Pas joué :** la suite entière, la vraie base, un vrai téléphone. Prouvées sans être rejouées à l'écran : n° 4 (lecture du code seulement, sans test propre), 6, 15, 21, 25, 26, 28, 29, 33, 36, 37 ; en partie : n° 7, 12, 19, 20.

**Gardes :** App.jsx garde ses 22 520 lignes ; mes 19 compléments sont dans une liste fermée (`c2-parcours-1222/_komplemente.js`). Fusionner la branche, ne pas l'écraser en un commit : la garde `ma-optionen-1219` lit l'histoire.

**Pour le Chef :** le coût du jour (n° 14) additionne une équipe même si un taux manque. Le corriger change un montant : pas touché, une clé et son accord d'abord.

**Captures :** `docs/plan-1217/compte4/captures/a1/` sur la branche de code (lot 1 ; rien de neuf pour le lot 2). **Retour :** revenir au commit d'avant ; les clés éteintes rendent les anciennes listes. Une ligne de matériel déjà enregistrée avec le champ de plus reste lisible par l'ancien code (place ignorée).


## 24.12, 02:40 · Carte de la Baustelle en bas, ordre des migrations, faux « LN fehlt »
- **c4/h98-baustelle-unten-1224** (base c4/h98-essai-1224 @ c0149f8d123). `baustelle:karte_1223` : dernière du Kasten, fermée sur une ligne (46 px), vue à 1440 et 390. À allumer après la mise en ligne.
- Même branche, 7f84aa0c7b8 : **une base neuve se reconstruit à nouveau**. 20261223658000 joue après 661000 et 661100, comme en production ; aucun SQL changé.
- **c4/h98-ln-fehlt-mig-1224** @ 36fe7043d77 : 20261223500000 + inverse. Ferme une vieille ligne « LN fehlt » seulement si chaque Schicht du Kasten jusqu'à aujourd'hui a son LN. À poser APRÈS c289cf04a39. ABNAHME-3 la joue.
- **PRÊT : c4/h98-ein-block-1224 @ d5e31e00921** (remplace a8161302649, 44988ee088e, 155b97aee6c, c4ce5e52bb8 ; « Zuerst » = premier de la liste, un cas compté une fois, cartes descendues par info_unten dedans, « 5 TÜV · 3 Krank » visible au-dessus du bloc fermé) (posé sur b57a84fab94, fusion sans conflit), clé neuve `seite:ein_block_1224`, AUS, fiche « Empfehlung: an » : un seul bloc au bas de chaque page, fermé 46 px (nombre, le plus urgent). App entière, clé allumée au banc : toutes les pages du menu pour Chefin et Lohn à 1440 et 390, Einsatzleitung à 1440, aussi avec css:info_unten_1223, rien hors du bloc, aucun débordement, aucune erreur. La branche porte aussi la migration 20261223500000 (commit 4daf684c3d2), non posée. Hors du bloc, voulu : Lage, Mein Digitaler Zwilling, Sicherheit et Arbeitsunfall, app du Mitarbeiter, bande STEUERUNG de COORD2.

## 24.12., 01:25 · C2-UEBUNG, O1 et O4 à O7

O1 et O4 : dans c4/h98-essai-1224. **O5, O6, O7 : `c4/a1-o567-1224` @ 78c33127d4c**, posé sur 9ed1a0987f6, un commit par défaut, aucune clé, aucune migration.

| Point | Avant | Après | Vu |
|---|---|---|---|
| O5, ville | « 2 Personen haben … nicht geantwortet. Am meisten offen: 4 Schichten », dont une personne qui a refusé et deux Schichten passées | « 1 Person …, 2 Schichten » ; s'il manque plus de Zusagen que de Schichten, la phrase dit les deux nombres | ville, Chefin, 1440 ; la phrase à deux nombres : par test |
| O5, app | « Schicht nicht bestätigt », 10 | « Offene Zusagen », 10 | par test seulement, le banc n'avait pas ce fait |
| O6, ville | « Alle Fahrgemeinschaften passen » avec un TÜV expiré | cas rouge « Fahrzeug gesperrt », avec la raison ; Fahrzeuge non lus : la phrase le dit | par test seulement |
| O7 | le nom passe sur « Mitarbeiter » | l'en-tête reste au-dessus, dans tous les tableaux à colonne fixe | écran Führerschein, 1440, avant et après mesurés |

Tests : 283 fichiers, 3 589 cas, 0 rouge.

**O1 à 390 px :** la carte se lit, rien ne dépasse. **Un défaut reste :** le grand bouton dit « Nachtrag erfassen » au lieu de « Projekt öffnen ». La page prend le premier geste du projet, car elle ne connaît pas ce cas. À corriger dans la page (`seite/klar.js`, branche c4/seite-1223), pas dans mon code : ajouter `neuer-auftrag` à la liste `SORTE`, et `'neuer-auftrag': ['Projekt öffnen', 'Projekt öffnen']` à `HAND`. La clé `planspiel:neuer_auftrag_1223` reste éteinte jusque-là.

## 24.12., 01:55 · « LN fehlt » pour des LN déjà reçus (ABNAHME-3, défaut 2) : `c4/h98-ln-fehlt-1224` @ c289cf04a39

Base 9ed1a0987f6, aucune clé, aucune migration.

- **Avant :** ouvrir Leistungsnachweise, Postfach écrivait aussi les LN en préparation, attendus ou reçus à contrôler ; et les vrais étaient déjà dans la file. 4 devenait 24.
- **Après, vu au banc avec la LN-Beauftragte :** 10 = 4 en KW 52 et 6 en KW 51, exactement les lignes « Leistungsnachweis fehlt » de l'écran Deckung. Les 10 lignes « Prüfung erwartet » ne comptent plus.
- **À savoir :** avant d'ouvrir le Postfach, la Lage dit 4, la semaine ouverte seulement. Après, 10, toutes les semaines chargées. Les dix manquent vraiment.
- **Demande automatique :** aucune ne part d'un de ces faux cas. Ils ne portent pas la Baustelle, et la demande en a besoin (lu dans le code, pas joué). Garde ajoutée : si ce navigateur voit lui-même que le LN est là, rien ne part, même si la file dit encore « fehlt » à cause d'un autre compte (par test).
- **Les faux déjà écrits :** la nouvelle app ne les montre plus, tout de suite (par test). Dans la base, un faux se ferme quand chaque compte qui l'a écrit rouvre le Postfach ; un compte qui ne revient pas le laisse ouvert. Ce qui compte directement dans la base peut donc encore les compter. Les fermer d'un coup demande une petite migration : pas écrite, décision de COORD4 et COORD2.

Tests : 571 fichiers, 1 rouge (`band-handeln-1213`, compte des migrations de paie, 81 au lieu de 80 ; je n'ajoute aucune migration).

## Page de la ville, bouton de « Neuer Auftrag » : `c4/seite-klar-1224` @ 8e71a27816c

Sur c4/seite-1223 @ 37d5e71a460, deux lignes de `seite/klar.js`. Vu à 390 px : « Nachtrag erfassen » devient « Projekt öffnen », et le clic ouvre Projekte. La page est à rebâtir. La clé `planspiel:neuer_auftrag_1223` reste éteinte jusqu'à la pose de cette page.
