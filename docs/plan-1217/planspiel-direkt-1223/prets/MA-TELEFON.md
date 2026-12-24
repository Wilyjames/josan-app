# MA-TELEFON

**PRÊT, lot 1 : `ae38097d9ff`** (branche `c4/app-ma-1223`, base h96 `3ad4ba9ac80`). Il remplace 5c601213adc, b115844bd9d, f37676075ce et 80fd2c74d67 : ne poser aucun de ceux-là.
**PRÊT, lot 2 : `35d546617b4`** (même branche, contient le lot 1).
**PRÊT, lot 3 : `0f9794ffafb`** (même branche, contient les lots 1 et 2).
**PRÊT, lot 4 : `84a467b1b72`** (branche `c4/app-ma-1223c`, posée sur la réunion `128bb9fb1a7`, contient les lots 1 à 3). Aucune migration, aucune clé nouvelle.

**Migration à poser avec l'app** : `20261223560000_ma_status_nachmelden_1223.sql` (retour : `_inverse.sql`). Elle ajoute une fonction qui reçoit « vor Ort / Feierabend » faits sans réseau, avec l'heure du geste, et une colonne. Sans elle, rien ne se perd : ces gestes attendent dans le téléphone.

| Clé (éteinte) | Allumée | Empfehlung |
|---|---|---|
| `ma:netz_stumm_1223` | Réseau annoncé mais mort : l'écran le dit après 5 s | an |
| `netz:wieder_lesen_1223` | Au retour du réseau, l'app relit ce qui a changé pendant la coupure | an |

**Lot 2**, aucune migration :
- « Keine Verbindung zum Server » restait affiché plus de 60 s au bureau, réseau revenu ; maintenant 2 s. Sans clé.
- « App installieren » dans le menu, bureau et Mitarbeiter. Clé `app:installieren_menue_1223` éteinte, Empfehlung: an.
- Fil Disposition : un message tapé pendant que le précédent part encore n'est plus effacé. Sans clé.
- Antrag déjà décidé par un autre poste : la liste se relit seule. Sans clé.
- Tests : 430, 131 puis 416 fichiers ; le dernier passage, sur 35d546617b4, 3 085 verts et 1 dépassement de temps (`tutorial-moteur-monde-chapitres`, vert avec plus de temps). Pas joué : la suite entière, l'installation sur un vrai iPhone et un vrai Android.

**Lot 3**, aucune migration :
- Deux postes changent la même chose : le second lit que c'est déjà fait, et son écran se relit seul en 3 à 4 s. Avant, il restait ancien et demandait de « neu laden », sans bouton. Clé `fix:ueberholt_neu_lesen_1223` éteinte, Empfehlung: an.
- Joué à deux postes : Wochenplan, Antrag, Leistungsnachweis, Fahrzeug. Aucune saisie perdue, aucune décision écrasée.
- Tests : 827 fichiers demandés, 756 joués, sur 79637f60b28 : 9 764 verts, 1 rouge (`k713-1215` : `modell.js` a 54 lignes au lieu de 53, déjà ainsi sur la base). Le dernier commit change seulement une phrase ; rejoués ensuite : son test (4 verts) et l'écran.

**Lot 4 — plus aucun geste du Mitarbeiter perdu sans réseau** (sans clé, sauf indication) :
- Attendent maintenant sur le téléphone et partent seuls, app fermée comprise : réponse à une Übergabe, signature PSA, réaction 👍, photo de profil, « Nicht stören ».
- Réseau annoncé mais mort : toute pièce jointe attend. Avant, la photo du Leistungsnachweis envoyée depuis le Plan était perdue. **Vaut aussi au bureau** (`saveFile` dans `src/lib/files.js`).
- L'écran ne dit plus « hochgeladen ✓ », « schon so gespeichert » ou « Bitte erneut zurückgeben » pour ce qui attend encore. « ⏳ wartet auf Netz » disparaît dès l'envoi (jusqu'à 42 s avant).
- Au retour du réseau, plus de faux « Quelle fehlt » ni de faux « Keine Verbindung zum Server ». Contrepartie : pendant 20 s après le retour, un écran encore incomplet ne le dit pas dans le bandeau. Une vraie panne du serveur se dit tout de suite.
- Huit copies de tests (`.basis-*`), parties par erreur dans mes commits, sont retirées.
- Le Sakra ne lit plus de phrases de bureau dans « Zeiterfassung — mein Team » (même clé que les boutons déjà cachés, `ze:sakra_rolle_knoepfe_aus`).
- Rejoué par MA-RECETTE : 803007aa326 et d295b78c0cc BON hors ligne ; 180 vues sans recul. Venues après : les phrases du Sakra (test navigateur : 7 verts).
- Reste connu de ce lot : corrigé par le lot 5.
- Tests : trois séries, la suite entière n'a pas été jouée.
  - 1 306 fichiers sur 4cb994bd671 : 15 945 verts, 14 rouges.
  - 503 fichiers sur d295b78c0cc, pour ce qui a changé après : 5 131 verts, 6 rouges.
  - 230 fichiers sur le contenu de 84a467b1b72 : 2 980 verts, 4 rouges.
  - Rouges : un seul venait de moi (`titel-normal-ma-1222`), corrigé. `rueckweg-im-passage` a manqué de temps ; rejoué seul, 4 verts. Tous les autres tombent aussi sur 128bb9fb1a7 sans mon travail ; liste envoyée à COORD4.

**Lot 5 : `1be2cfa31b4`** (même branche ; après 7c8dbdc77b6, seulement des bancs ; aucune migration, aucune clé) :
- Tunnel où le téléphone se croit en ligne : au retour, la cloche au bureau, « vor Ort », la photo de profil et toutes les listes d'attente partent en 15 s environ. Avant, il fallait rouvrir l'app. Rien n'attend : aucune demande de plus au serveur.
- Tests : 179 fichiers, 1 797 verts, 5 rouges. Un venait de moi (`praefixliste`, une lecture pas inscrite), caché par un rouge plus ancien du même test ; corrigé. Les autres sont aussi sur 128bb9fb1a7. Rejoué par MA-RECETTE : BON, cloche au bureau comprise (10 à 25 s), 41 gestes sans réseau, rien de perdu.

**Lot 6 : `829b16a1689`** (même branche ; aucune migration, aucune clé). **C'est le seul sha à prendre.** La réserve hors ligne du téléphone est complète :
- L'app elle-même (`App.jsx`, `MaSchlank`) n'y était pas. Une nouvelle version installée juste avant une coupure, et l'app ne s'ouvrait plus.
- « Zeiterfassung — mein Team » du Sakra n'y était pas : sans réseau, elle ne s'ouvrait pas à la première visite.
- Essai strict, réserve seule : les 8 onglets et leurs boutons, 0 morceau manquant, sur ma tête et sur celle de Z4 (569b0e14f5e, interrupteur allumé). Simulé sur le banc ; pas joué avec le vrai service worker, ni sur un vrai téléphone.
- Réserve : 6,6 → 7,2 Mo ; avec la tête de Z4, 5,5 Mo. Tests de la réserve : 45 verts.
- **Reste connu** : pendant la minute qui suit une mise à jour, tant que la réserve se remplit, une coupure peut encore empêcher l'ouverture. Le corriger retarderait les mises à jour sur un réseau lent ; pas touché.

**Pour la réunion h97a : `c4/app-ma-1223d` @ 13ef81dd36e** = 3def845e4f2 + lots 4, 5 et 6, les 8 conflits réglés. Série jouée sur 17da3323127 : 844 fichiers, 8 806 verts, 27 rouges ; un seul de moi (`praefixliste`), corrigé, vert ; les autres tombent aussi sur h97a seule. Les fichiers corrigés depuis ont été rejoués seuls.

**Ce qui change sans réseau** (lot 1)
- Une saisie n'est plus refusée au retour, même sur un écran jamais ouvert avant. Trois étaient perdues : photo du LN, « Schaden melden », message à « Alle Mitarbeiter ».
- Une demande encore dans le téléphone dit « ⏳ wartet auf Netz », plus « Eingereicht ».
- R11 : l'arrivée en retard, sa note et sa cloche arrivent, avec l'heure du geste. Aucun droit changé.
- Notfall : le message rouge ne couvre plus le bouton 112.
- « Keine Verbindung » au lieu de « Admin informieren » sur un écran pas encore chargé.

| Tests | Résultat |
|---|---|
| Série 1 : 10 morceaux, sur 7525cca0952 | 3 rouges : 1 corrigé, 2 dus à la charge du banc (l'un vert seul, l'autre rouge aussi sur l'ancien code) |
| Série 2 : 970 fichiers, sur f37676075ce | 10 864 verts ; 12 rouges : 9 corrigés, 1 rouge aussi sur la base (`ueberwachung-r8`), 2 par manque de temps ou de réglage, verts rejoués |
| Série 3 : 818 fichiers demandés, 782 joués, sur ae38097d9ff | 7 523 verts, aucun rouge |
| App montée, 360 et 1440, coupures de 8 s, 2 et 5 min, ancien et nouveau côte à côte | vu |
| **Pas joué** | la suite entière sur le sha exact ; `verw-c-sondes` (demande un `dist` construit avant) ; les fichiers que la configuration écarte ; un vrai téléphone |

**À savoir avant de poser**
- `src/data/queryClient.js` change la lecture sans réseau pour toute l'app, bureau compris : chaque écran essaie la copie de l'appareil au lieu de rester vide. Au retour, ce qui vient de cette copie est relu.
- La saisie du Wochenplan pendant une coupure est chez K11 (`fix:plan_funkloch_1223`), pas ici.
- Le faux « Ein anderes Gerät war schneller », vu une fois, ne revient pas : ni avec une réponse perdue, ni avec un autre poste qui écrit pendant la coupure.
- Conflits connus avec h97 : `titel-normal-ma-1222.test.js` (garder les deux listes) et `fichenIndex.json` (lancer `node scripts/zwilling-fichen-index.mjs`).
- `App.jsx` : les morceaux ajoutés sont nommés dans `src/__tests__/ma-telefon-1223/_komplementeApp.js`. Trois sont nouveaux depuis la liste `MA_APP` de COORD4 : l'import de `netzWiederLesen`, `const abNetz=…` et `abNetz();`.

**Tests existants modifiés** : `g2-app-quelle.test.js`, `audit-schirm-rendu.test.js`, `_komplementeLesejournal.js`, `_komplemente.js`, `komplemente-1222.test.js`, `sw-ma-vorrat.test.js`, `m8-nuit-monat-zu.test.js`, `e1-maplan-gleicher-text.test.js`, `n339-die-tote-sitzung-log-weiter.test.js`, `titel-normal-ma-1222.test.js`, `ma-checkin-status-pglite.test.js`, `praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js`, `dossier-audit-1219-lot2.test.jsx`, `audit-1011-m4-beleg-nicht-in-team.test.js`, `ba10-ma-vorrat-vollstaendig.test.js`.

**Images** : `docs/plan-1217/compte4/captures/ma-telefon-1223/` (à gauche avant, à droite après). **Défauts** : `inventaire/MA-TELEFON.md`.

## Correctif court pour la production et lot 7 (23.12.2026, soir)

| Branche | Sha | Contenu |
|---|---|---|
| `c4/fix-reserve-app-1223` | 6519a3b089f (depuis la production 029389d24a4) | Une mise à jour installée juste avant une coupure ne laisse plus l'app fermée : 7 fichiers manquants → 0 sur Heute, Plan, Stunden, Team. 37 fichiers de tests, 804 verts. Aucune clé, aucune migration. |
| `c4/app-ma-1223d` | 9b8e989f521 | « Arbeitsunfall melden » : l'heure suit les règles du champ de la date. Un seul fichier CSS et son test. 1 rouge déjà là avant (`keine-nativen-felder`). |

Pas joué : un vrai téléphone ; la suite entière sur ces deux sha.

## Trois branches courtes pour la production, et la tête (23.12.2026, 18:55)

Aucune clé, aucune migration, rien posé.

| Ordre | Branche | Sha | Ce que la personne voit | Contrôle |
|---|---|---|---|---|
| 1 | `c4/fix-reserve-app-1223` | 6519a3b089f | L'app s'ouvre sans réseau après une mise à jour | BON de MA-RECETTE |
| 2 | `c4/fix-schale-1223` (contient la 1) | 5283fd8afe8 | Pareil si la coupure vient dans les premières secondes | 406 verts ; vrai service worker, deux cas |
| 3 | `c4/fix-wartet-netz-1223` (depuis 029389d24a4) | 5a819c70445 | « wartet auf Netz » ne ment plus | BON de MA-RECETTE (360 et 1440) ; 846 verts, 1 rouge déjà rouge en production |
| tête | `c4/app-ma-tete-1223` (app-gesamt 935d8598485) | 879238b513c | Tout ce qui précède, plus chat, PSA, Urlaub, iOS 15 | 1 270 verts, 1 rouge connu ; 0 fichier manquant sans réseau |

**À savoir** : la branche 2 aide à partir de la mise à jour SUIVANTE : l'ancienne version doit déjà avoir la réserve de la branche 1.
**Correction** : dans les lots 4 à 6, l'essai hors ligne « Team » ouvrait le Plan (l'adresse est `/ma/chat`). Refait sur le vrai Team pour la branche 1 et pour la tête : 0 manquant.
**Z4** : `c4/app-start-tete-1223` @ 9d3ea72cef7, `perf:ma_heute_sofort_1223` allumée au banc seulement : 0 manquant sur les 8 onglets ; sans réseau, la coque laisse l'app après 1 s.
**Pas joué** : vrai téléphone ; suite entière.

## Points 6 à 9 de l'essai h98 (23.12.2026, 20:15)

`c4/app-ma-punkte-1223` @ 5cc9ffc76b7, posé sur `c4/app-gesamt-next-1223` @ c19350329b8. Aucune clé, aucune migration, aucun droit de plus.

| Point | Avant | Après (banc, 390, tête réunie) |
|---|---|---|
| 6 | « Bis: » pour une date passée | « Überfällig seit: » pour toutes les dates passées, Einsatzleitung et Geschäftsführung |
| 7 | deux retours depuis le Wochenplan, la carte n'est plus à l'écran | un seul « Zurück », la carte touchée est à l'écran (Schicht et Antrag) |
| 8 | la panne ouvre un écran « Nur-Lese-Zugriff » | « Schicht prüfen » ouvre le Plan ; qui peut écrire dans le Fuhrpark garde « Fahrzeug öffnen » |
| 9 | « RE-Haken » | « Rechnung für den Tag abhaken (RE) » |

**Tests** : 375 verts sur la page et le téléphone ; dans la série plus large (1 463), 2 rouges, déjà rouges sans ce lot (`lot5-bas-du-fichier`, `kern-seite`).
**Attention** : `c4/app-gesamt-next-1223` @ c19350329b8 seul ne s'ouvre pas (page Einsatzleitung : « Dieser Bereich konnte nicht geladen werden ») : un accent grave dans `src/styles/refonte/menues.js`. Ma branche contient la réparation `c4/fix-menues-start-1223` @ e636338ff75.
**Reste** : les pages construites `public/planspiel-fassung/*.js` disent encore « RE-Haken » jusqu'à leur prochaine construction. Pas joué : vrai téléphone, suite entière.

`c4/fix-schale-1223` @ 5283fd8afe8 : BON de MA-RECETTE. `c4/fix-reserve-app-1223` est en production (h97f, 18:32).

## Ordre du Chef de 19:40 sur les écrans du Mitarbeiter (23.12.2026, 20:40)

`c4/ma-platz-ecrans-1223` @ 732688279a4, réuni avec `c4/app-gesamt-next-1223` @ a16ea1150f7. Clé neuve `ma:platz_1223`, **éteinte**, Empfehlung: an, fiche `docs/schalter/ma-platz-1223.md`. Aucune migration, aucun droit changé. Images avant et après : `compte4/captures/ma-platz-1223/vorher-nachher-360.png`.

| Écran (360 × 780) | Hauteur avant → après | Ce qui change |
|---|---|---|
| Heute | 3 093 → 2 995 | en haut l'alerte et « Als Nächstes » ; la carte « Dein Stand » entière en bas ; « Keine Änderung für dich » sur une ligne |
| Plan | 1 857 → 1 562 | un jour passé où plus rien n'attend est court ; aujourd'hui se voit sans défiler |
| Stunden | 4 338 → 2 832 | heures faites d'abord, sept lignes puis « Alle zeigen » ; « Geplant » et l'explication fermés ; graphique après |
| Tank | 1 826 → 1 744 | bouton « Neue Anfrage » et « Meine Anfragen » d'abord ; mode d'emploi fermé en bas |
| Material | 1 142 → 1 041 | « Noch bei mir » se voit sans défiler ; mode d'emploi fermé en bas |
| Team | 2 167, inchangé | la Schicht, « Schnell melden » et les Chats sont déjà en haut, les Abteilungen en bas |

**Sans clé** : « Einsatzleitung prüft deine Zeit · seit heute » à 1 px du bord dans la carte du Plan → passe à la ligne, 14 px (texte posé à la main dans la page pour la mesure).
**Gardé** : l'ordre « Alles zur Schicht », « Diese Woche » (propriétaire, 11.11.) ; tous les maillons visibles (14.12.) ; menu et barre du bas.
**Tests** : 4 124, dont 4 101 verts et 12 rouges, déjà rouges sans ce lot (les 12 rejoués sur la base), série faite avant la dernière réunion ; après elle : 618 verts, 1 rouge connu, et les cinq écrans s'ouvrent. Pas joué : les tests de navigateur du dépôt, un vrai téléphone, la suite entière.

## Cloche : le document qui bloque d'abord (23.12.2026, soir)

`c4/fix-dokument-blockiert-1223` @ a12fb475a15, posé sur `reprise/c2-h97b-1223` @ 3e990376b56. Ni clé, ni migration, ni avis réécrit.

- **Cause** : dans « 2× Dein Dokument ist abgelaufen », les deux avis ont la même priorité ; la ligne montrait le plus récent.
- **Après** : l'avis « nicht mehr planbar » passe devant, avec le nom du document, puis « Bitte lade das neue Dokument in deiner Personalakte hoch. ». Plusieurs bloquants : jusqu'à trois noms. Déplié, le bloquant est le premier. Seul, son avis dit aussi le geste.
- **Au bureau** : même ordre, sans la phrase pour le Mitarbeiter.
- **Preuve** : vraie cloche au banc, 360 px, deux avis inventés ; image avant et après `compte4/captures/ma-platz-1223/glocke-dokument-360.png`. 8 723 tests verts, 4 rouges, les mêmes sur la base. Pas joué : tests de navigateur et de base du dépôt, vrai téléphone.

## h98 : trois restes de l'Einsatzleitung (23.12.2026, soir)

`c4/h98-einsatz-reste-1223` @ cb1e4660b92, posé sur `c4/h98-konto-1223` @ 3e63cb19465 (déjà réuni). Ni clé, ni migration, ni droit élargi. Contient mes points 6, 7 et 8 de `c4/app-ma-punkte-1223`. Le point 9 n'y est pas.

- **« Mehr dazu »** : une ligne sans réponse ne s'affiche plus. 14 feuilles ouvertes au banc : 18 fois « nicht eingetragen » avant, 0 après.
- **« Schritt öffnen »** : au Retour du téléphone, la liste revenait par le haut. Maintenant la carte touchée est à l'écran, avec le Retour du téléphone comme avec le bouton « Zurück ». Vu chez la Verwaltung et la LNB.
- **« TÜV », « Führerschein », « Fahrzeug »** : sans le droit d'écrire, le bouton dit « Ansehen » et la feuille nomme le Fuhrpark.
- **Preuve** : image `compte4/captures/h98-einsatz-1223/mehr-dazu-390.png`. Tests des dossiers touchés et de leurs gardes : 2 464 verts, 0 rouge. Pas joué : toute la série du dépôt, vrai téléphone.

## R24 : la Prognose qui change toute seule (23.12.2026, soir)

`c4/fix-prognose-quelle-1223` 128e77f5ca7, posé sur la production `reprise/c2-h97b-1223` @ 3e990376b56. La même chose pour app-gesamt-next : `c4/app-prognose-quelle-1223` @ 90c8352dd4e. Ni clé, ni migration, ni droit changé.

- **Cause** : quand le serveur répond « rien » pour le dossier du personnel, sans erreur, l'app le prenait pour un dossier lu et vide. Presque personne n'était alors sûr, et le nombre faux restait. Le simple retard était déjà réglé par A1.
- **Provoqué au banc**, sources retardées, vidées ou coupées une par une (Einsatzleitung, Wochenplan) : dossier vide → « 29 von 35 (SI, SA) » ; Stammdaten coupées → « 35 Schichttage nicht besetzt ». Dossier, Anträge, Nachweise, Verfügbarkeit, Stammdaten et plan en retard : toujours 5.
- **Après** : dossier vide → « Prognose wird geladen … », relu seul après 3 s, puis 5. Stammdaten coupées → « Prognose nicht gemessen ».
- **Même calcul partout** : la Lage comptait sans les fonctions inscrites du personnel, la carte du Wochenplan avec. Les deux comptent avec.
- **Règle changée** : une source manquante ne donne plus un nombre « teilweise gemessen » ; deux tests de `hf-abdeckung-1214` l'attendaient et sont adaptés.
- **Tests** : 18 rouges dans les fichiers rejoués, les mêmes sur la production ; aucun nouveau. Pas joué : toute la série du dépôt.
- **Pas prouvé** : pourquoi le serveur répond parfois « rien » en production.

## La panne d'un véhicule chez l'Einsatzleitung · PRÊT À RELIRE

- **Sur la production 3e990376b56** : `c4/fix-panne-1223` @ 0079ed48e15. **Sur l'app nouvelle 084f3df40cb** : `c4/app-panne-1223` @ 5cee64ecc1a. S'applique sans conflit sur h98-konto (7de1e8c774d) et sur next-tout. Pas de migration, pas de clé, pas de droit changé.
- **Cause** : la carte ne venait que de l'ancien Ablauf `fahrzeug_schaden`, caché depuis `hotfix:alt_weg_1217`.
- **Avant (banc, clé du Zwilling allumée)** : une panne du jour sur un véhicule dont le conducteur travaille demain : rien chez l'Einsatzleitung. Le serveur la signale au plus tard 15 minutes après, sans nommer le véhicule.
- **Après** : 2e carte, « XX-UE 100 · Kastenwagen 1 : Panne gemeldet », lieu et jour de la première Schicht, bouton « Schicht prüfen » qui ouvre le Wochenplan. Avec le signal du serveur : une seule ligne. 1440 et 360 vus.
- **Sans Schicht à venir cette semaine** : la panne reste au Fuhrpark ; l'Einsatzleitung garde seulement le signal du serveur, comme avant.
- **Clés éteintes comme en production** : la page de l'Einsatzleitung ne montrait la panne ni sur 593ffaf6b8b ni sur 3e990376b56. Rien n'a été perdu là.
- **Tests** : 1684 verts, 1 rouge déjà là sur la production ; h98-konto 1766 verts ; app nouvelle 1421 verts, 1 rouge déjà là. Pas joué : toute la série du dépôt.
- **Pas prouvé** : un vrai téléphone, et la vraie minuterie du serveur (le banc n'en a pas, lancée à la main). Seule la semaine en cours est regardée.

## « Betroffene Schichten bis zur Erneuerung absichern » · PRÊT À RELIRE

- **Où** : `c4/rouges-2-1223` @ de1d0f1288b (sur h98-konto 4494228e4d4) ; seule, `c4/fix-nachweis-1223` @ be7c3bd515f sur 425c6f4b61d.
- **Avant** : l'Einsatzleitung voyait l'échéance parmi « Das siehst du mit », avec un bouton « Nachweis öffnen » qui ouvrait en fait le Wochenplan.
- **Après** : 1re ligne, à elle, bouton « Prüfen » qui ouvre le Wochenplan. La Verwaltung garde « Nachweis öffnen ». Si la Schicht est passée : comme avant.
- **La ligne courte** dit le Nachweis (« Abgelaufen: SiPo-Schein ») ; la phrase entière est dans la feuille ouverte.
- **Aucun ancien Ablauf rallumé, aucun droit changé.** Pas prouvé : un vrai téléphone.

## Tour du téléphone en sombre, 360 · c4/ma-dunkel-1223

- **Où** : `c4/ma-dunkel-1223` @ 6fe99976030, posé sur h98-konto 9b38214723a.
- **Vu en sombre à 360** : Heute, Plan, Stunden, Team, Tank, Material, Anträge, Profil ; puis 21 écrans du deuxième niveau (discussions, Schwarzes Brett, demandes, feuille du jour, cloche, Kontakte, scan, Verlust, Panne, Schaden, Notfall-Tankung).
- **Lisibilité mesurée** : sur les huit écrans, aucun texte sous 4,5 de contraste, rien ne dépasse à droite.
- **Trouvé et corrigé** : « Zurück » laissait « Urlaub » et « Panne melden » ouvertes et quittait « Verlust melden » en perdant la saisie ; lueur claire sous les cartes du Plan ; coupure entre l'étiquette et le champ ; pastille LN décalée. Aucune clé, aucune migration.
- **`App.jsx`** : deux morceaux de ligne, nombre de lignes inchangé, nommés dans les listes fermées. Entête, menu, barre du bas : pas touchés.
- **Rejoué** : « Zurück » dans « Panne melden » n'envoie rien ; « Melden » enregistre ; un seul « Zurück » quitte ensuite la page.
- **Tests** : 1155 fichiers qui lisent ce que j'ai changé : 9 rouges, déjà là sur la base sans mon travail. Trois rouges à moi trouvés et corrigés ; 394 fichiers rejoués après la correction, pas les 1155.
- **Pas prouvé** : un vrai téléphone.
- **À décider (Chef)** : de minuit à 5 h l'entête dit « Schöne Nacht » sur deux écrans et « Guten Abend » sur les autres. Pas touché.

## « Zurück » du téléphone dans toute l'app, et le brouillon qui revient · c4/h98-zurueck-1224

- **Où** : `c4/h98-zurueck-1224` @ 4991dd205b3, posé sur la production 3baab8ad268. Ni migration, ni `App.jsx`.
- **Avant** : au Plan de l'Einsatzleitung, 6 feuilles sur 6 : « Zurück » quittait la page.
- **Après, à 360** : 69 feuilles ouvertes chez 11 profils, toutes se ferment et l'écran reste. Deux (« Groß schreiben ») ont demandé une correction, prouvée au banc de tests.
- **Une saisie commencée** : « Eingabe verwerfen? » d'abord. « Weiter ausfüllen » ou un second « Zurück » : tout reste. Aussi pour un long texte écrit dans la page, à côté de son bouton d'envoi.
- **Une seule pièce** : `src/lib/zurueckTelefon.js`, sans clé (défaut corrigé), téléphone seulement. Une feuille qui avait déjà son « Zurück » le garde.
- **Le brouillon** : clé `ma:entwurf_bleibt_1224`, **AUS**, Empfehlung : an. 10 formulaires sur 10 : le texte revient après un rechargement brusque. Envoyé ou fermé exprès : effacé. Le Team-Chat garde son propre brouillon, comme avant. Pas gardés : une photo, un choix dans une liste.
- **Tests** : 12 essais nouveaux dans un vrai Chromium ; 1240 fichiers liés : 14 fichiers rouges, déjà là sur la production ; un rouge à moi, corrigé.
- **Pas prouvé** : un vrai téléphone. iOS (Safari) n'est pas dans la machine ; seul Chromium a été joué.

## La photo et le choix reviennent, les longues listes dans leur boîte · c4/h98-listen-ma-1224

- **Où** : `c4/h98-listen-ma-1224` @ 16652d25446, posé sur `c4/h98-suite-1224` abad7f0c93c, avec `c4/h98-listen-1224` c6b4dc7a61e dedans. Ni migration, ni `App.jsx`.
- **Brouillon** (clé `ma:entwurf_bleibt_1224`, AUS) : la photo, le choix de liste et le Ja / Nein reviennent après une fermeture brusque. Joué dans l'app à 360 : Tank sans demande, Krankmeldung, Vorschuss, sonstiger Antrag. La photo reste sur le téléphone, trois jours au plus.
- **Jamais rejoué** : une photo qui part dès qu'on la choisit (photo de profil, Nachweis à compléter, discussion). Rien ne s'envoie sans un doigt.
- **Sans clé** : une photo ou un choix seul compte comme une saisie pour « Zurück ».
- **Listes**, une année inventée, 360 × 780, en écrans : Tank 15,9 → 2,7 ; Profil 21,5 → 8,0 ; Heute 3,7 ; Plan 2,4 ; Stunden 5,6 ; Team 2,8 ; Material 1,8 ; Anträge 2,2. Quatre lignes ou moins : rien ne change.
- **Une exception** : Profil avec le formulaire « Schaden / Unfall » ouvert : 8,9.
- **Tests** : 15 essais du téléphone et 4 des listes, verts. 899 fichiers liés, 11 rouges avant correction : 1 à moi, corrigé ; 5 déjà là sur `c4/h98-suite-1224` ; 5 viennent de `c4/h98-listen-1224`.
- **Pas prouvé** : un vrai téléphone, Safari ; le Ja / Nein et le retrait d'une photo parmi plusieurs, seulement au banc de tests.

## Le matin du Mitarbeiter, à trois largeurs et en grande écriture · c4/h98-ma-morgen-1224

- **Où** : `c4/h98-ma-morgen-1224` @ 2413e93d5db, posé sur `c4/h98-naechste-1224`, avec `c4/h98-listen-ma-1224` 16652d25446 dedans. Ni migration, ni `App.jsx`.
- **Parcours joué** : Heute, « Ich bin vor Ort », Plan, la Schicht, PSA, Zeiten, Bautagebuch, Leistungsnachweis, Kann nicht, Problem, Abwesend, Notfall, Fahrzeug-Protokoll avec le dessin au doigt, Meine Unterschriften. 13 écrans.
- **Mesuré** : à 100 %, 320 et 360 ; à 200 %, 320, 360 et 390 ; clair et sombre mélangés. Clavier : écran réduit à 440 px de haut.
- **Corrigé** : lignes 98 à 103 de l'inventaire. Contrastes en sombre à 360 : rien sous 4,5.
- **Clé** : `ma:schrift_folgt_1224`, **AUS**, Empfehlung : an. À 100 % elle ne change rien.
- **Tests** : 4 essais nouveaux, verts. 893 fichiers liés joués avant la dernière correction, 6 rouges : 2 à moi, corrigés ; 3 déjà là sur la base ; 1 (praefixliste) rouge une fois, vert deux fois ensuite.
- **Pas prouvé** : un vrai téléphone et son vrai clavier, Safari, la grande écriture réglée dans le téléphone lui-même (seul le réglage de l'app a été joué).

## « Abmelden » efface le brouillon du téléphone · c4/h98-entwurf-weg-1224

- **Où** : `c4/h98-entwurf-weg-1224` @ 1ff9a5fe8e3, un seul commit sur `c4/h98-naechste-1224`. AuthGate.jsx et App.jsx non touchés.
- **Avant** : texte et photo restaient sur l'appareil après « Abmelden ». **Après**, avec le vrai bouton : rien ne reste.
- **Aussi** : un autre compte se connecte, ou trois jours passent : texte et photos effacés. Une session qui tombe seule : la même personne retrouve tout.
- **Tests** : 4 essais nouveaux ; 4053 essais liés verts.
- **Pas prouvé** : un vrai téléphone.

## L'après-midi du Mitarbeiter, réseau coupé et grande écriture · c4/h98-ma-abend-1224
- **Où** : `c4/h98-ma-abend-1224` @ 21aa09a3b16, posé sur c4/h98-naechste-1224 (802bae9121a), contient c4/h98-ma-morgen-1224. Sans clé nouvelle, sans migration, App.jsx non touché.
- **Avant** : sans réseau, Fahrgemeinschaft, Problem et Notfall-Tankung disaient « envoyé », l'Ist-Zeit disait « wird geprüft ». **Après** : l'écran dit que ça attend.
- **Preuve en base** : Feierabend, Ist-Zeit, Leistungsnachweis et Tank saisis sans réseau arrivent tous au retour du réseau.
- **Grande écriture** : Stunden et Tank tiennent dans l'écran à 320 et 360. À 100 %, aucune règle ne change.
- **Tests** : 917 fichiers, 7484 essais, 4 fichiers rouges. Deux venaient de moi, corrigés. `css-start-schirme-1222` est déjà rouge sur la base. `tagebuch-1222` est vert quand on le rejoue. Le dernier commit (grande écriture) est venu après : seuls ses 311 essais proches ont été joués, verts.
- **Pas prouvé** : un vrai téléphone, Safari, et la Fahrgemeinschaft sans réseau depuis Heute et depuis Profil (même code, lu et testé, pas joué).
- **Captures** : `docs/plan-1217/compte4/captures/ma-telefon-abend-1224/`.

### Suite du même lot : Anträge, Material et Team · 21aa09a3b16
- **Clavier ouvert** : dans le chat Disposition, la ligne où l'on écrit reste visible (aussi à 100 %).
- **Grande écriture** : Anträge, Team et les chats tiennent dans l'écran.
- **Unfall** : une déclaration refusée après coup se dit dans l'app (`src/components/UnfallAbgelehntHinweis.jsx`).
- **Tests** : 573 fichiers liés, 4289 essais, 3 fichiers rouges (lauf4 : kontrollen, leser-anker-poser, liens), les mêmes sur 802bae9121a.
- **Pas prouvé** : un vrai téléphone, Safari, l'arrivée d'une Panne en base, Tausch et Vorschuss sans réseau.

## Petits restes et derniers gestes sans réseau · c4/h98-ma-reste-1224
- **Où** : `c4/h98-ma-reste-1224` @ f44706a2f92, réuni avec c4/h98-naechste-1224 @ e95490ce4d8. Contient c4/h98-ma-abend-1224 @ 21aa09a3b16. Ni clé, ni migration, ni App.jsx.
- **Fait** : un seul mot d'accueil avant 5 h, contrat de la semaine dans Stunden sans Einsatz, brouillon du Tank effacé par « Abbrechen ».
- **À savoir** : l'entête du bureau lit la même règle, il dit donc aussi « Schöne Nacht » avant 5 h.
- **Tests** : 336 fichiers liés, 3156 essais. Deux rouges : l'accueil, qui fixait l'ancien mot, mis à jour et vert ; `c3-tausch-verlauf-1220`, déjà rouge sur e95490ce4d8.
- **Pas prouvé** : un vrai téléphone, Safari ; le contrat (G4) par un test seulement.

## Un téléphone réglé ailleurs qu'à Berlin · c4/h98-ma-zone-1224
- **Où** : `c4/h98-ma-zone-1224` @ bb675646ca2, posé sur c4/h98-ma-reste-1224 @ f44706a2f92. Ni clé, ni migration, ni App.jsx.
- **Avant** (Londres, New York) : « 20. – 26. Dez. · 1 Einsatz », 5 Schichten « geändert ». **Après** : « 21. – 27. Dez. · 5 Einsätze », aucune « geändert ».
- **Cause** : le lundi est rangé « minuit à Berlin » ; `dayDate`, `weekTagFor` et `weekLabel` (src/lib/dates.js) le lisaient dimanche soir. La confirmation et « Vor Ort » se calculaient sur ce jour faux.
- **Sur un téléphone à Berlin** : rien ne change.
- **Tests** : 776 fichiers, 5912 essais, un rouge, qui fixait le texte de la ligne changée ; mis à jour, vert.
- **Reste** : ligne 125 (fin de Schicht à l'heure du téléphone). Pas prouvé : un vrai téléphone, Safari.

## « Tutorial » et « Ersteinrichtung ansehen » remis ; fin de Schicht à l'heure de Berlin · c4/ma-tutorial-zurueck-1224
- **Où** : `c4/ma-tutorial-zurueck-1224` @ 5661b96ba88, base h137 (e6c08ed7f9b). Contient 9e66eb15021 et 97eb712c361. Ni clé, ni migration.
- **Remis** : la ligne « Tutorial » du menu du portrait ; le nom d'avant du bouton en bas du Profil. Essayés à 360.
- **Fin de Schicht** : `alsBerlin` (src/lib/dates.js). À Berlin, même résultat : 12 810 fins de Schicht identiques, mêmes heures à l'écran. À Londres et New York : 144:00 h au lieu de 136:00 h.
- **Tests** : 43 375 verts, aucun rouge avant la réunion ; après, 3 170 verts et 2 rouges sur des fichiers que la branche ne change pas (titel-normal-ma-1222 : App.jsx ; css-seitenweit : kommRahmen.css).
- **Pas prouvé** : un vrai téléphone, Safari.
