# Lots retirés de la tête et jamais revenus (K7, 24.12.2026)

**Résultat : 2 lots oubliés** (tableau A), en plus de feld_merge / lot-d, déjà connu et non compté ici.
Un seul touche l'utilisateur : la cloche de l'Administrator (A1). L'autre est un nettoyage technique (A2).

## Combien de retraits lus, et comment

- Tête lue : `origin/c4/zug34-stand-2055` à 0968caa0298 (24.12.2026, 21:12). Période : depuis le 01.11.2026, 32 321 commits.
- Messages : 2 811 contiennent un mot de retrait (revert, retiré, « nicht aufgenommen »…), dont 1 490 dans le titre. J'ai trié les titres et ouvert les cas douteux, pas les 1 490 un par un.
- Environ 272 titres parlent vraiment d'un retrait de code ou de lot ; environ 81 d'entre eux sont eux-mêmes des retours. Nombres comptés par motif, donc approximatifs.
- Contenu : pour ces commits, les lignes enlevées ont été comparées par un script au code de la tête (src/ et supabase/, sans les essais).
- Fichiers : 1 904 fichiers ont existé depuis le 01.11. et manquent dans la tête ; les 443 fichiers de code ou SQL (sans les essais) ont été comparés (même nom ailleurs, fonctions, tables, clés). Cela couvre aussi les fichiers perdus dans une fusion.
- Clés : 44 noms de la forme « xxx:yyy » ont disparu du code (App.jsx non compris) ; chacun a été regardé. 13 fiches de docs/schalter dont la clé n'est plus lue : regardées aussi.
- Rien n'a été changé dans le code de l'app.

## A. Retirés, jamais revenus, oubliés

| N° | Ce que le lot faisait | Retrait | Lot | Raison du retrait | Ce qui manque aujourd'hui (preuve) | Pour le finir |
|---|---|---|---|---|---|---|
| A1 | **Cloche de l'Administrator** (fix-komm N1, classé majeur). Le même avis envoyé à plusieurs services est montré une seule fois. « Bestätigen », « Ablehnen » et « Erinnern » valaient pour toutes les copies de l'avis, comme « gelesen ». Sans cela, la copie suivante remonte : un clic par service. | b81d7011bfb (12.11., train 33) | 371d003a648 (11.11., branche origin/m2/fix-komm-1111) | Le contrôle « gate-sweep » voyait perdre trois gardes (IDEMPOTENCE, AUDIT, CAS). Le message dit que N1 « revient au 34 » avec les gardes. Aucun retour trouvé, aucun refus du Chef trouvé. | `src/modules/notifications/repository.js`, l. 1981-1983 : les trois gestes n'agissent que sur l'avis visible ; `mitGeschwistern` n'existe plus. L'essai d'origine, rejoué sur une copie de la tête, est rouge : après « Bestätigen », 1 avis reste à lire au lieu de 0 (l'essai témoin est vert). Cet essai manque aussi dans la tête. | Remettre `mitGeschwistern` en gardant la ligne `ohneKarte(...)` venue le 23.12. et les trois gardes ; ramener l'essai et le passer au vert. Pas de migration. |
| A2 | **Nettoyage eslint du dépôt** (technique, rien de visible). 244 erreurs corrigées sans assouplir une règle, surtout dans les essais ; 33 fichiers de code. | 4ac7700f118 (17.11.) | 18bfcb37f4 (17.11.) | Il devait revenir comme lot séparé après le lot Projektierung. Aucun retour trouvé, aucun refus trouvé. | eslint, avec la configuration de la tête, sur 192 fichiers du lot encore présents (sans App.jsx) : 239 erreurs dans 185 fichiers. | Ne pas reprendre l'ancien commit : refaire le nettoyage sur la tête, en petits lots, essais relancés. |

## B. Retirés exprès (26 lignes)

Une ligne peut regrouper plusieurs retraits. Ce ne sont pas des oublis.

| N° | Quoi | Retrait | Raison |
|---|---|---|---|
| 1 | Onglet « Start », et compte Mitarbeiter ouvert sur l'accueil | 91f36a26d71, 2d50a03e99a (02.11.) | Posés par erreur sur une vieille version ; production restaurée (96c9acc95a7) |
| 2 | Scan obligatoire du matériel | f924c126122 (02.11.) | Consigne : le scan mène au menu, ensuite on continue sans lui (b58dee967d7) |
| 3 | Écart Leerstand (AUD-D17-009) | a2fe3c53773 (04.11.) | Le texte 45 prime ; l'écart est seulement dit |
| 4 | Archive des messages (lenteur 5a) | 2af9051c6c6 (06.11.) | Annulée par la coordination |
| 5 | Retour à l'ancien chat du Mitarbeiter | f5fc8dccda7 (09.11.) | Propriétaire : attendre la réparation |
| 6 | Essai zero-p006-f3-glocke-typ | 7416c701d93 (11.11.) | Essai seul, contredit le lot C |
| 7 | Sauvegardes de production dans le dépôt | 413f2b6d15c, 8b855773596 (12.11.) | Décision du propriétaire |
| 8 | Onglet « 2025 » des factures | ce9f37334db (14.11.) | Ordre du propriétaire |
| 9 | Correctif CSS du 13.11. du Planungsassistent | 1d05dd94b43 (15.11.) | Ordre du propriétaire |
| 10 | Archivage des semaines | 44972ad9704 (15.11.) | Ordre du propriétaire ; la fiche plan.woche_archivieren reste sans code |
| 11 | Marques « corrigé » du Wochenplan | 92c41044f5a (15.11.) | Ordre du propriétaire (lent) ; le composant reste |
| 12 | Lien « Datenschutz & meine Daten » ; « Hindernisse » dans l'affichage du Team | d426a383ff8 (27.11.) ; a7e5f51525a (28.11.) | Le lien menait à un refus, les écrans existent sous tagesbericht:datenschutz ; protection des données, données gardées |
| 13 | BeispielWahl et ErsteSchritte (Projektierung) | 2c1e89aaf0f (08.12.) | Plus affichés nulle part, démontés |
| 14 | LN « abgeleitet zählt nicht » | 4728cad420e (08.12.) | Coordination : hors de l'ordre |
| 15 | Automatismes du 14.12. : Projekte, LN, journal Ressourcen, Kommunikation K1/K2, Verwaltung, Terrain A3b | a6a54d8acbe, d9da454e2ed, ad5c59ec005, f2e56d3c5f8, 7197d75e4b2, 707153635ea, 840d9a2f126 | En double ou interdits (Projekte : rien d'automatique, dit le propriétaire) |
| 16 | Trois essais de vitesse : pontLaden, hôtes f5b à la demande, gleicheLesung | 1a31b16e244, ad195f10d76 (18.12.), 637812c29ae (19.12.) | Aucun gain mesuré |
| 17 | Garde de paie et listes fermées des essais | a008fbceed9, a00daf9cd4c, 09fc595a68e, e74e8e5a9ad, 37e55259e60 (21.12.) | Ordre du Chef |
| 18 | Dessin « Mein Weg » chez le Mitarbeiter | a798cdf1a3f (23.12.) | Ordre du Chef : texte seulement |
| 19 | « Direkt zu », bande au-dessus de Team, onglets de Kommunikation toujours visibles, initiales de la navigation, en-tête du Mitarbeiter | d035cdf395c, b78faf67951, 9dd0f065cac, 368bde905dc (23.12.) | Ordre du Chef |
| 20 | Droit de corriger son propre Leistungsnachweis (20261223150700) | a5c1cc53b19 | **Refusé par le Chef, ne jamais poser** |
| 21 | Noms des types (20261223674000) | 9b60de03024, 742bb619c31 | Les droits restent comme ils sont, ne jamais poser |
| 22 | Verlauf des Lohnsätze (20261223520400) | fee1b8b84e7 | Droits et argent : **reste dehors, on ne la pose pas** (COORD, 24.12., 21:43) |
| 23 | Somme des Personalkosten (20261223540100, clé planspiel:personalkosten_summe_1223) | b8bf58e214a | Droits et argent : **reste dehors, on ne la pose pas** (COORD, 24.12., 21:43) ; elle reste sur sa branche |
| 24 | « Ja » : le droit d'abord (20261224001700) | 434addcccfd | **Attend le mot du Chef** ; branche c4/lot-ja-recht-1224 (e3a244494f6) |
| 25 | zwilling:aussetzen_1222, et quatre règles non demandées | 517eb09f714, 99a65a2a1a6 ; e04a97ec1e3 (24.12.) | Règle de prudence inventée, interdite par le Chef ; règles non demandées |
| 26 | verwaltung:ad4_zwei_woerter_1223 ; bouton « Nachweise hochladen » et cloche MsgsView | f4eb5f8f6ba ; b1ba6a71cc6 | La clé ad4_urlaub_anteilig suffit ; décision du propriétaire et écran plus affiché |

## C. Revenus ou remplacés (40 lignes)

| N° | Lot retiré | Revenu ou remplacé par |
|---|---|---|
| 1 | Trains 23–26 : fusions 71271e12c90 et df701100fd5, ANC1 24edde69d5b, gf-projekte dc4338c7b10, R3 cbe1cb245da | 74d5599c4ff, ad00a999b4d, 4e65b89c005, migrations 20261108209800/209810, 20261113432920 |
| 2 | Numéro Kraftstoff 250900 (a6945d61c51) | Migration de nouveau dans la tête |
| 3 | m11, une ligne par taux (b21d99fee79) | `versionen` dans lohn/nachweis.js et nachweisVorlage.js |
| 4 | Trains 31/32 : rev-verlauf, rev-todo, rev-notifications, u-app2, s-index, s-komm, c-antraege, r28, l-woche, rev-ln, rev-ma-design, rev-fuhrpark, lot-h, lot-J | Retours déclarés le 11.11. |
| 5 | rev-rechte 662479e7c76 | 885abd10f7a, clé rechte:matrix_sicher_1122 |
| 6 | lot-L (ca9c91d7b4a, c17c9097a43) | 1b664b55ff2, migrations 20261111111000 à 111970 |
| 7 | s-realtime 72e4a2e5eae | 20261111426000/426200 ; 426100 était un doublon de 427100 |
| 8 | s-flotte f622a5aefc6 ; Kaution 315651c3d6a | 422100, 422300, 422400, 109100 ; mieteGeldSicht |
| 9 | s-chantier 421600 et 421910–421960 | 355aaf230c3 ; 421970/421980 |
| 10 | l-revue-b, c-components, rev-durchfuehrung | Revenus le 11.11. |
| 11 | u-app3 ; P059-6 b7c399dbc3b | Présents dans App.jsx ; StundenlohnFeld |
| 12 | u-prep1 231f494704d | Correctifs dans App.jsx (un essai, p040-04, garde le nom `.rouge` alors que le code est corrigé) |
| 13 | zero-pr-lohn-l-01 a652a1d4b50 | allEinsaetzeLohn dans lohnMonatQuelle.js |
| 14 | css-divers 332bb889648 ; W5c 2027940db23 ; km-kopfzahl 4ac4f12eabe | diversLesbarStil.js ; zieleStil.js ; kommRahmen.css |
| 15 | ba-02 ersatz 4a6ad7958b3 | 6d7fb908dac |
| 16 | Train 35 : T38, T04, T06, T01, T48, T08, R16, T24, LN papier, correctif sombre, css-403-405 | Trains 36/37 |
| 17 | Train 36 : arbeitsunfall, T03, T48, MaPlan, smart-ki, lohn-05, SICHT-02, W9, W11 | Train 37 |
| 18 | uk-06/uk-07 79365277f7e | unterkunft/planSammel.js |
| 19 | Train 37 : T33, A2-ma-07, a2-durch-fix, A2-gestes-03, T03 v2 | Train 38 |
| 20 | Permis TL/EL 70837436895 | 20261113432600 (v4) |
| 21 | A2-partiels 06 983d589c160 | 20261224003400 |
| 22 | Urlaub au prorata cf67b03fd1a (d'abord refusé par le propriétaire) | verwaltung:ad4_urlaub_anteilig, allumée |
| 23 | AV-12, mois clos ; AV-16 1b87fe01b94 | bestaetigung/monatSperre.js ; déjà en place |
| 24 | FZ-06 b143e970f88 ; GF-25 036c06e4205 ; KS-10 f5b465eafb9 ; P57-C9 2166dacb812 ; P43 v1 | fuhrpark:bussgeld_abzug ; antraege:gespraech_teamleiter ; ff5215fc3cb ; akteNoetig.js ; P43 v3 |
| 25 | P104(b) de6125d4c1a | Interrupteur NUR_ANSICHT_OHNE_TUER |
| 26 | T-12, titres du Handbuch 02bd3028605 | assistent:handbuch_deutsch_titel_1121 |
| 27 | Tagesbericht G2 r3 7d95418e42d | r5, 27a68aea2f9 |
| 28 | G1 rejeu global e971f14f1be ; m13 83a786730e8 | G1-bis ; 3ad5655effd |
| 29 | D-C2-4 3148f347364 ; D-C3-6 9ffb3220725 | lnVersandDaten.js ; ln:mail_baustelle_1204 |
| 30 | Zwilling 13.12. : #61 e0a23356965, 203 2fe94960ac9, 208 c490c2dc5a4, knopf_grund 0697b3691b6, R2 0faaeffb93c, A7 afa822fb969, 183 de751df767a | sollDatum.js, N4 (LehrenDerWoche, warumErstes.js), lib/knopfGrund, ligne 145, HF1, 451553c4ffd |
| 31 | hotfix-anzeige-1214 157b6ff3992 | c6ee838232f |
| 32 | K-R40 team_unterkunft 7b75631219c | teamUnterkunft1219, teamEcran1219 |
| 33 | audit104 #145 464e3d9d0d9 ; F52 463229885c6 ; A13 70fb42ff67f ; K-CORR-PREEX-B | 4cf7d4cb31 ; C2-PATCH-NURSELBST ; les deux derniers revenus |
| 34 | stunden_gewinn_1222 51ae0a5778e ; geldweg_1223 04d3440e440 ; Einsatzleitung intérieure ; zwillingRaeume | « Wenn? » ; visible sans clé ; autre version ; motor/zimmer.js |
| 35 | Première ouverture du Planspiel 830f5ec630c | direkt/teile/woche.js, 48739a28184 |
| 36 | Réponse de l'assistant sur le Lohn 75d5a51bd23 | 00fa7c5db5b |
| 37 | Migrations renumérotées : 224000100, 001800, 630000, 666000, 710000, 420000, 652000, 520300 | 20261224000500, 003000, 643000, 678000, 222150000, 205000 ; 652000 inutile (181000 corrigée) ; 520300 garde son numéro sous le nom « personendaten_ohne_wert » |
| 38 | fadenBereit ; TauschWasMitWem ; bandeau Kaskade fae77c959d8 ; une voix de lecture ; fix:ma_nur_id_1219 | fadenZuerst.js ; antragWorum ; loeschReste.js ; autres voix ; ma:sicht_nur_ich_1219 |
| 39 | statistik.quartal_sprung (GF-06) | Bouton sous gf:cockpit_periode (lu dans FONCTIONS-SANS-ECRAN.md) |
| 40 | MESURE 44, 49 et 44-bis (d6e3eb89ea2, ae758f194d5, 13.12.) | 44 : doublon de HF1 ; 49 : b608c1bdce, vu dans leitstand/ziele.js ; 44-bis : 0a0ff5e776, vu dans leitstand/kette.js |

## Ce que je n'ai pas pu établir

- **Retour complet** : pour les lots du tableau C, je n'ai pas prouvé ligne par ligne que tout est revenu ; beaucoup de lignes ont été réécrites depuis. Les lignes 4 et 10 reposent surtout sur les messages de retour. La ligne 30 (A7) vient du tableau final du 13.12., pas revérifiée dans le code.
- **Pertes muettes** : des lignes perdues à l'intérieur d'un fichier pendant une fusion, sans message, ne se voient pas avec cette méthode. App.jsx n'a pas été comparé pour les clés disparues.
- **Retraits sans trace** : un retrait que ni le titre, ni un fichier, ni une clé disparue ne signale peut manquer.
- **Lots restés sur leur branche** sans jamais entrer dans la tête : pas cherchés, ce n'était pas la question.
- **A1** : prouvé par un essai avec des données inventées ; pas vu à l'écran ni en production. Pourquoi il n'est pas revenu au train 34 n'est écrit nulle part ; le bus ne contient presque rien sur les retraits de novembre.
- **« Aucun refus trouvé »** (A1, A2) veut dire : rien dans les messages de commit ni sur le bus. Un refus dit ailleurs ne se verrait pas ici.
