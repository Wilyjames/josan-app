# Recette du 22.12. : la fiche ligne par ligne (C2-SPERRE, 23.12.2026)

Point de départ : `RECETTE-129-1223.md` (81872d4ea89) : 130 lignes, 71 OUI, 41 PARTIE, 0 NON, 18 APP. Les 71 OUI ne sont pas repris ici.
Ma part : les lignes « en partie » de 7.10 à I.17. Tout est sur `c2/sperre-1223`, rien n'est encore en ligne.
Les preuves de la page se font sur la copie aux données inventées, à 1440 et à 390. **La vraie app montée n'a pas été regardée.**

## 1. Faites (20 lignes)

| Ligne | Ce qu'on voit maintenant | Où | Preuve | sha |
|---|---|---|---|---|
| 7.10, I.3 | L'histoire de chaque objet, jusqu'à maintenant. | Sous chaque carte : « Zuletzt » | test-40, 15/15 | `5ef994acbf1` |
| 7.13, I.8 | Les six gestes sur chaque point. | Sous chaque carte : « Der Zwilling », « Was wäre, wenn … », « In der Stadt » | test-40, 15/15 | `5ef994acbf1` |
| 2C.3, I.9 | Un clic sur une Schicht allume son chantier, 8 conditions, 7 gares, les profils et l'Ablauf. | « In der Stadt » | test-40, 15/15 | `5ef994acbf1` |
| 2B.3 | Les 17 fonctions : titulaire, remplaçant, qui porte aujourd'hui, retour. | « Wer trägt was? », Funktionen | test-41, 19/19 | `40e7bd1308c` + app `bdae3851b8a` |
| 8.2 | Les sept raccordements : trait plein ou pointillé, dit en mots. | « Wer trägt was? », Verbindungen, et dans la ville | test-41, 19/19 | les mêmes |
| 9.1, 13.4 | Neuf domaines : 52 Arbeitsgebiete, 69 fenêtres, chacun une seule fois ; 17 fonctions. | « Wer trägt was? », Bereiche | test-41, 19/19 | les mêmes |
| 9.5 | La charge de chaque profil, en nombre de tâches (Geschäftsführung : 275 à elle seule). Pas en heures : l'app ne les mesure pas. | « Wer trägt was? », Last | test-41, 19/19 | les mêmes |
| 9.6 | Titulaire absent : combien de lignes partent, chez qui, et le retour. | « Wer trägt was? », toucher un profil | test-41, 19/19 | les mêmes |
| 10.1 | QM, Fahrgemeinschaft et Unterkunft ont leur Ist : le moteur lit lui-même Einweisung, Fahrt et Unterkunft. « Nicht gelesen » reste seulement si la source manque. | La boucle de chaque profil | 6 tests, `nachmessen-1223` | app `db736220f01` |
| 11.1 | Le goulot est devant : « Engpass: Zusagen 35,2 Std. fehlen ». | En haut de la ville | test-43-engpass, 5/5 | `7a797beb31a` |
| R.1 | Les réglages commencent par le but. | « Einstellen » | test-42-einst-vorn, 10/10 | `3afd9842509` |
| R.4 | Trois réglages devant, le reste derrière « Mehr ». | « Einstellen » | test-42-einst-vorn, 10/10 | `3afd9842509` |
| R.6 | Chaque objet mène à ses réglages. | Dernière ligne sous chaque carte | test-42-einst-vorn, 10/10 | `3afd9842509` |
| R.8 | Une ligne par profil (titulaire, remplaçant, objectifs, niveau), et le concept point par point avec le nombre de réglages et leur lieu. | « Einstellungen auf einer Seite » | test-44-einseite, 19/19 | `4276e963029` |
| I.1 | Les 19 sortes d'objets ont chacune leur dessin dans la légende. Regardées à l'œil : toutes se distinguent. | Légende, « In den Gebäuden » | test-44-einseite, 19/19 | `6bd2959f969` |
| I.5 | Les Einweisungen sont lues dans le Wochenplan ; l'app ne dit plus « noch nicht in der App ». | Maison QM | test `innen-grund` | app `db736220f01` |

Ce que ces lignes ne disent pas :
- **9.1, 13.4 : « 73 modules »** est le nombre de dossiers de code du 13.12. (`INVENTAR-1222.md`). La page compte ce qu'une personne peut ouvrir : 52 Arbeitsgebiete.
- **R.8** : comparé au concept `KONZEPT-ZWILLING-1213.md`, chapitres 4, 14 et 15. Les paragraphes « V2 §10.6 et §14.6 » n'ont pas été trouvés dans le dépôt : **pas comparés**. Une Frist pour un seul projet ou un seul profil se règle dans l'app (fenêtre « Regler »), pas dans la page ; la page le dit.
- **10.1** : la copie inventée montre encore « nicht gelesen », car elle date d'avant. À revoir dans l'app après la pose.

## 2. Encore « en partie », dans ma moitié

| Ligne | Ce qui manque | Qui | État |
|---|---|---|---|
| 7.11 | Une prévision arrivée à son terme. La mesure est prête ; aujourd'hui aucune n'est échue. | personne : le temps | à relire quand la première échoit |
| I.14 | La même chose, sur la vraie semaine. | personne : le temps | à relire en même temps |
| 7.12 | La réponse à « Frage an Josan » : elle se juge dans l'app. | C2-ANTWORTEN | pas vérifié ici |
| 12.5 | « Soll 0 Std. » disparaît avec l'app `be16d63c59c`. | C2-SIM-FREI (fait), COORD2 pose | attend la pose |
| 13.7 | Le Leistungsnachweis et le trajet dans le récit du lundi. | C2-SIM-FREI | je le leur ai laissé |
| 13.8 | Mots techniques ; vitesse. | C2-EINSTELLEN (mots), G21 (vitesse) | en cours chez eux |
| I.17 | À 320 × 640, « menue » déborde sur le côté : 6 rouges dans test-39, avec et sans mes fichiers. | C2-PREMIUM-TELEFON | transmis par COORD2 |

## 3. Encore « en partie », dans l'autre moitié (V.1 à 7.9)

Je n'ai pas rejugé ces lignes. « Pris » : C2-SIM-FREI me l'a écrit le 23.12.

| Ligne | Ce qui manque | Qui |
|---|---|---|
| V.1, V.3 | Rien à construire : la page neuve remplace l'ancienne, voulue par le Chef le 22.12. | COORD2 : à dire au Chef |
| V.4 | L'ouverture aux 13 autres profils. | C2-ROLLEN16 (migrations 160000 et suivantes) |
| 2A.5 | L'Observateur s'appelle « geschätzt » à l'écran. | C2-SIM-FREI : remplacé, dit dans la recette |
| 4.3 | « Trois actions au plus » est devenu « Zuerst bei dir », trois à cinq lignes. | C2-SIM-FREI : remplacé, dit dans la recette |
| 2B.5 | Les liens « meldet » et « ergänzt ». | C2-SIM-FREI (pris) |
| 4.2 | « Nachtrag nötig oder nicht » sur un projet. | C2-SIM-FREI (pris) |
| 5.4 | Étape sautée ; goulot par titulaire. | C2-SIM-FREI (pris) |
| 5.5 | L'app doit envoyer `kz.fristen` ; la place est prête. | C2-ANTWORTEN |
| 5.6 | Les dix chaînes, nommées. | C2-SIM-FREI (pris) |
| 5.7 | Le retard d'un Ablauf, en heures. | C2-SIM-FREI (pris) |
| 7.5 | D'autres anomalies que les écarts et les retards. | C2-SIM-FREI (pris) |
| 4.5 | Un zoom continu jusqu'à la fonction. | **à attribuer** |
| 4.8 | L'alarme Arbeitsunfall, vue sur un cas joué. | **à attribuer** |

## 4. Les 18 lignes « APP »

6.11, 7.9, 8.3, 8.5, 9.2, 10.2, 11.6, 12.3, 12.4, 13.5, 13.6, R.7, I.6, I.7, I.15a, I.15b, I.15c, I.16.
**Aucune n'est vérifiée**, ni par C2-SIM-FREI ni par moi. Il faut l'app montée. 13.5 était rouge à h90 et n'a pas été rejouée. Personne ne les a encore : **à attribuer**.

## 5. Compte

Les 41 lignes « en partie » : 20 faites, 7 encore ouvertes dans ma moitié (2 attendent le temps, 5 sont chez d’autres), 14 dans l'autre moitié. À part : les 18 lignes « APP ».
