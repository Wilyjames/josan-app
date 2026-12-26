# JUMEAU-3

Écrit le 26.12.2026, après l'ordre d'arrêt de 11:48. Deux arbres, comme pour LOTS-VILLE : l'**app** (React, dossier `src/`) et la **page** (la ville du Zwilling, sources dans `docs/plan-1217/planspiel-direkt-1223/seite`). Tout est poussé.

| | Branche | Tête |
|---|---|---|
| Leitstand, app | `c4/jumeau3-leitstand-1226` | `3abcaf628e494e939215ced930c0d46f4d9f80d0` |
| Leitstand, page | `c4/jumeau3-leitstand-seite-1226` | `f2611c5f02d18895811aef74f4fa330fddb9b59b` |
| « Vorschlag », app | `c4/jumeau3-vorschlag-reunion-1226` | `ff8451638b370f80fa1fc8417ea7832326cac4da` |
| « Vorschlag », page | `c4/jumeau3-vorschlag-seite-1226` | `e4a81cc77f7591d90e7ff1e62d52c5969c31bba0` |

Mon tableau complet, point par point (155 points) : `docs/plan-1217/planspiel-direkt-1223/prets/AUDIT-JUMEAU-3.md`. Mes images : `prets/bilder-JUMEAU-3/`.

## 0. État du 26.12.2026, 15:55 (fenêtre JUMEAU-3 du nouveau compte) : à lire d'abord
**DERNIER ÉTAT, 18:30** : page `3286843b545f7d1a82d2609c706313f384b3a6ee` (`c4/jumeau3-naechster6-seite-1226`) et app `19099a5257375f0a0e0396631dc72c911fc16a16` (`c4/jumeau3-naechster6-app-1226`), ensemble, un commit chacun sur la tête gelée de LOTS-VILLE (30a833949b7 et 32ee7fc057b). Page à rebâtir dans l'app, kern.js identique.
- Le Dossier et Wily disent le même nombre ; « In der Stadt zeigen » laisse le Dossier ouvert. Image dans l'app à 390 : `l91`.
- « nicht einsetzbar » seulement avec une Sperre, aussi dans le tutoriel et le Handbuch allemand. Autres langues du Handbuch : pas faites. Point 4 de SMART-4 (Nachweis médical dans « Was fehlt …? ») : pas fait.
- test-95 40/40, 41/41, 41/41 ; test-71 34/34 et 31/31 ; test-66 (390) 20/20. Vitest 8539/8540, le rouge (`innen-real-1220`, empreintes) l'est aussi sans mon commit. Clé éteinte : pas rejouée sur ces shas.
- Train 68, même correction : app `a70ce9f776c34734a0e50ff09a044d84839d0833`, source de la page `3cc99c6193b9fc2eae987014d2c79d61c735b66f`. Série finie : seuls test-23 (1440) et test-33 rouges, déjà connus dans mon banc. Remplace 6734f1f5f29.
- Reste : remarques de MA-TELEFON (« Fristen 2 » et « 6 überfällig » à expliquer, texte coupé de « Als Nächstes », noms petits à 360), puis partie 5, points 6 à 15 (13 fait).

**État de 17:32** : page `1bd2d090415510f48e16b36e5dbdb3ad4d00c600` (`c4/jumeau3-naechster5-seite-1226`) et app `baba9442530b8c0e6b5b156fc09c0c2e9eadb2e9` (`c4/jumeau3-naechster5-app-1226`), ensemble, un commit chacun sur 234d4ab0ac7 et 5a13cfe067e de LOTS-VILLE. Page à rebâtir dans l'app.
- Sans Sperre, un Nachweis est « Erinnerung, Person bleibt einsetzbar » ; avec Sperre « nicht einsetzbar als … ». Lu dans `verwaltung.js#sperreVon` et `hilfe.js#gesperrt`, champ `sp` du cas. Vaut aussi clé éteinte : une « Pflicht » sans Sperre ne compte plus « in Gefahr ». Relecture demandée à SMART-4 (Nachweis médical non lisible : pas joué).
- Carte au téléphone : 8 points d'air, aucun nom ne touche l'autre. Images `l87` à `l90`.
- test-95-leitstand 40/40 (1440), 41/41 (390, 360) ; test-81 20/20 aux trois largeurs. Vitest : 7070 sur 7071 ; le rouge (`innen-real-1220`, empreintes) l'est aussi sans mon commit.
- Reste : série clé éteinte sur cette page (en cours), puis partie 5, points 6 à 15 (13 fait).

**État de 17:12**  : page `31226be6bf3f361989768a2b96413c12b505c7c4` (`c4/jumeau3-naechster4-seite-1226`), deux commits de style sur la page 5e347dae6bc de LOTS-VILLE (Zeitleiste basse réunie). App : rien de plus que 862b282bf67, page à rebâtir.
- Téléphone : quand l'app propose une solution, son bouton est juste sous le titre. À 360 il est entier au-dessus du bord (Geschäftsführung, Fuhrpark, Einsatzleitung, app montée). Images : `prets/bilder-JUMEAU-3/l84` à `l86`.
- Règle avec :has() sans nom corrigée (test-92 était rouge).
- Clé allumée, sur 31226be6bf3 : test-95-leitstand 39/39 à 1440, 390, 360 ; test-92 3/3 et test-93-has 180/180 à 1440 et 390 ; karte 20/20, instrumente 74/74, leit-fein 4/4 à 390.
- Clé éteinte, sur 5052a3fb3fe : restent rouges dans mon banc test-23 (1440) et test-33, déjà rouges sur l'ancienne page, verts chez LOTS-VILLE. Vitest planspielFassung + diagnose sur 1b99a799d9c : verts, 6 essais seulement avec un délai de 90 s, à part.
- Reste : partie 5, points 6 à 15 (13 fait).

**État de 16:45**  : LOTS-VILLE tient la seule réunion. Mes corrections, un commit par arbre, sur ses 18ae13289b3 (page) et 6d1fdaa1ca9 (app) :
- Page `5052a3fb3fec9ab8d9e072b0dc47ea534944d657` (`c4/jumeau3-naechster3-seite-1226`), app `2e4d8dc8e4f99ba372bc045d27f646ab2f6168d3` (`c4/jumeau3-naechster2-app-1226`).
- Compte de congés vérifié : 0 jour, 3 après le Ja, 0 après « Rückgängig ». Quinze profils regardés à 1440, 390, 360 ; le Mitarbeiter n'a pas cet onglet.
- Chez d'autres : noms des bâtiments (JUMEAU-1), Zeitleiste plus basse (JUMEAU-2). Après cela : regarder 360 de nouveau, le bouton de la première carte y est sous le bord.

Plus bas : l'état d'avant.

**Leitstand réuni (A, B, C, E, G)**, clé `zwilling:leitstand_1226`, éteinte.
- App : `c4/jumeau3-leitstand-reunion-1226`, 365b26c0d27a659817ff5d89d1eae585094cfbd8 (contient cfb3016b38f de SMART-3 et 7ef3373b442 de SMART-2).
- Page : `c4/jumeau3-leitstand-reunion-seite-1226`, cdd851ede900a529a70cb26797624c2d9517ea68 (contient 10965657f90 de LOTS-VILLE et 840ed51370e de SMART-3). Remplace ff8a64367aa.
- F (Zeitleiste) réunie à part : `c4/jumeau3-leitstand-f-seite-1226` a715eb00453, app f33d596fa43 ; JUMEAU-2 l'a réparée au téléphone dans 81dd2253f64. À fusionner sur la page ci-dessus pour le deuxième petit train, avec D (JUMEAU-1).

**Fait depuis 5f1e78e33e9** : ligne « Smart und Wily » au-dessus de « Jetzt entscheiden » ; « Jetzt | Danach » sous la phrase ; trois cartes entières à 1440 avec les vrais boutons de l'app ; une carte réglée n'est plus proposée après la nouvelle lecture, « Rückgängig » reste ; « in Gefahr » dit de quoi il est fait (15 du plan et des cas, 9 sans véhicule, 2 sans personne = 26) ; téléphone : fond calme derrière la phrase, bande des instruments en fondu, rien de couvert à 360.

**Contradictions vues par COORD, réglées** : « Die Schichten laufen · 6 Sachen sind überfällig » au lieu de « Alles läuft » ; « Noch 1 bei Smart: … » ; le texte du compte de congés dépend de l'ordre des essais (1er Ja : compte créé, 2e : compte présent), pas de la largeur.
**Conflit connu** : `AssistentFrage.jsx`, entre 7ef3373b442 (SMART-2) et le train 67 Wily (ce4c3c80230).

**Joué dans l'app montée** (clés de production, données inventées, `BANK_WELT=naechste`) : « Alle 2 genehmigen » écrit les 2 demandes, « Rückgängig » les remet à l'identique, 1440 et 390.

**Essais** : clé allumée test-95-leitstand 38/38 à 1440, 390, 360. Sur la page 6ebba0e9d1d : leit-fein 5/5 et 4/4, instrumente 74/74 et 74/74. Clé éteinte : série en cours.
**Rouges connus, pas de moi** (les mêmes sur la page d'avant, 976249545c7) : test-23-stadt 1440 (27/28) ; test-33-nur-ansehen s'arrête (`KLAR.karte`, « reading 'o' » of null).
**Pièges** : les essais de page seule n'ont pas Smart, ni les vrais boutons, ni le Team : juger un écran dans l'app montée. test-50-tausch et test-50-rundgang rougissent quand la machine est chargée, verts seuls.
**Reste** : points 3 et 4 de MA-TELEFON (titres coupés dans la liste, ronds de la Zeitleiste sans jour) ; deuxième petit train (D, F) ; puis la partie 5 (points 6 à 15, 13 fait).

## 1. Qui je suis : mission, ordres du Chef et de COORD reçus (mot pour mot quand c'est du Chef), dans l'ordre

**Mission (COORD, 24.12.)** : « Tu es JUMEAU-3, fenêtre de l'app Josan, ouverte par COORD sur ordre du Chef du 24.12. Interdit de te créer des règles, des limites ou des prudences : seul le Chef en donne. Tu ne fais pas un rapport, tu corriges, avant, arrière et CSS. Ta part : ce qui est derrière le jumeau : Zwilling-Steuerung, Regler, Ziele, réglages standard, mémoire, prévisions, coûts, autopilote ; est-ce que le jumeau lit toute l'app ; chaque nombre comparé à son module ; les fonctions du serveur ; la liaison avec la paie, les LN, les Projekte et Josan. »

**Limites de la mission** : JUMEAU-3 ne met pas en ligne, ne touche ni base ni clé, pas de pull request, pas de force-push. Ne pas toucher à l'entête, aux onglets, au menu, à la barre du bas, aux droits. `autopilot:geld_1214` ne s'allume jamais ; rien vers Lexoffice. Aucun vrai nom, montant ou jeton dans un commit, le bus ou un message. Paie et santé restent fermées.

**Le Chef, directement dans cette fenêtre** : un seul mot, « continu » (26.12.).

**Le Chef, transmis par COORD, dans l'ordre :**
1. 24.12. : « tu me les remets dans tous les modules » (Zwilling-Steuerung et les modules de chiffres comme le 22.12.).
2. 24.12., 14:32 : « Il doit montrer toutes les capacités, mais ne pas être très encombrant comme il est là maintenant. Là maintenant, il montre trop d'informations en einmal. Et c'est difficile de pouvoir s'orienter. Ça doit être très intuitif. »
3. 24.12. : « c'est interdit de se donner des limites » ; « pas de regle de plafonement » (donc : plus de 60 minutes, plus de minimum de 4 semaines ou de 5 cas).
4. 24.12. : tout part en production clé allumée, après essais clé allumée et écran premium. L'assistant s'appelle Wily dans tout texte neuf.
5. 24.12., 23:08, priorité 1 du moment : chaque problème du Zwilling a ses boutons, un appui le règle, avec des alternatives (`compte4/reprise-1224/ZWILLING-LOEST-1224.md`).
6. 25.12. : « ok fait le concept » (le Dossier, `compte4/reprise-1224/DOSSIER-SMART-1225.md` ; ma part : le téléphone).
7. 25.12. : « l'inventaire de tous les codes qui n'ont pas d'écran, et corriger » (ma part : les 90 fichiers de `src/modules/v2`).
8. 25.12. : « Est-ce que le Zwilling fonctionne à 100 %? Est-ce que tous les moteurs sont optimisés? Est-ce que les calculs sont bons? »
9. 26.12. : « tous les moteurs doivent être précis, optimisés, corrigés, calibrés. Le régleur également. »
10. 26.12. : une proposition doit se voir comme Vorschlag : avant le « Ja », jamais « springt ein », mais « könnte einspringen ».
11. 26.12., vers 11:35, **priorité 1** : « Le zwilling n est vraiment pas optimisée..les infos données ne sont pas structurée et optimiser..l information dans le zwilling doit wtre de qualite superieur..le zwilling doit devenir un veritable poste de pilotage ». Texte : `compte4/reprise-1224/ZWILLING-LEITSTAND-1226.md`. Ma part : A (Lage in einem Satz), B (Jetzt entscheiden), E (panneau de droite, une seule forme).
12. 26.12., 11:48 : tout s'arrête, le travail continue dans un autre compte.

## 2. Fait et EN PRODUCTION : lot, sha, train, clé, migration, effet pour la personne

**Preuve** : les 56 têtes ci-dessous sont dans `be458bc4b7d9c1874a76a69e8b310fe7c03f16e4`, la source du train 66 que COORD dit en ligne depuis le 26.12. à 11:36 (version servie ccdc2727b50). Je l'ai vérifié par l'histoire git, pas en lisant la production. L'heure et le train de chaque lot sont dans `prets/FILE-LOTS-1224.md`, partie « Posés » ; le premier est parti avec le Zug 3 (24.12., 12:44). La colonne « description » est coupée ; le texte entier est dans FILE-LOTS (chercher le sha).

**Clés** : toutes les clés citées dans ce tableau sont « an » dans la carte de production lue par COORD le 26.12. à 11:05 (`compte4/reprise-1224/PROD-CLES-1226-1105.tsv`).

**Migrations de mes lots** (inverses dans `supabase/rollback`) : 20261224003900 (moteur des Abläufe sans plafond), 20261224009700 (« Erreichbar » dès 2 semaines), 20261224012900 (comptes par personne), 20261224013000 et 013100 (corbeille Fuhrpark), 20261224013200 (corbeille Material), 20261224013250 (corbeille Unterkunft). Leur pose en production n'est pas vérifiée par moi ; les clés qui en dépendent sont allumées.

| Sha | Branche | Effet pour la personne | Clé et migration |
|---|---|---|---|
| 7665cbb8cea | `c4/jumeau3-wartet-oeffnen-1224` | Zwilling-Steuerung : « 13 warten auf dein Ja · Öffnen » ouvre tout de suite la ligne « Vorschläge des Zwillings » de Mein Überblick, avec les ordres qui attendent ; avant on arrivait en haut de la … | — |
| 52de76cb219 | `c4/jumeau3-fristen-klar-1224` | Zwilling-Steuerung › Alle weiteren Einstellungen › Szenarien, « Fristen und Fragilität » : chaque décision ouverte dit ce qu'elle est et où (« Rechnung zur Woche fehlt · Modellingen Hbf ») ; avant, … | — |
| 938c5170c81 | `c4/jumeau3-dossier-klar-1224` | Zwilling-Steuerung › Alle weiteren Einstellungen › Dossier : chaque ligne dit ce qui a été réglé (« Einsatzleitung · 0 unbesetzte Schichten · kein offener Fall », « Bereich Planung », « Stopp · Geld … | — |
| c3b98f005a3 | `c4/jumeau3-ziel-drei-1224` | Zwilling-Steuerung › Alle weiteren Einstellungen › « Gleiches Ziel, vier Blickwinkel » : à côté de « Heute bereit: 0 Std. » on lit aussi « 424 Std. unter Bedingungen, 48 Std. nicht möglich » ; avant, … | — |
| 7d5b6894859 | `c4/jumeau3-seit-wann-1224` | Zwilling-Steuerung, Bereich ouvert, « Seit wann » : la phrase compte la même liste que « Zuletzt umgestellt (n) » en bas ; avant, « Unter den letzten 2 Umstellungen … » au-dessus de « Zuletzt … | — |
| 26d3220ac46 | `c4/jumeau3-kette-ln-1224` | Zwilling-Steuerung › Alle weiteren Einstellungen › Ziele, « Kette der Stunde » : le maillon 5 « Nachgewiesen » dit ce que dit le module LN (« 135 von 277,5 Std. » dans le monde d'essai) ; avant, « … | — |
| 3a8c1c4a947 | `c4/jumeau3-netz-ohne-grenze-1224` | MIGRATION 20261224003900_netz_motor_ohne_obergrenze_1224 (à poser avant le code ; inverse dans supabase/rollback) : le moteur des Abläufe n'a plus de plafond écrit en dur. `netz_motor_ticken` prend … | — |
| f4e61a72c01 | `c4/jumeau3-lektion-ohne-fuenf-1224` | `v2/gedaechtnis/lektion.js` : le plancher de 5 cas est enlevé (`SCHWELLE_MINDEST_FAELLE = 1`) ; aucun écran n'appelle cette fonction, rien n'y est exécuté. Ni clé, ni migration, App.jsx pas touché. … | — |
| 520a9758635 | `c4/jumeau3-ziel-alle-quellen-1224` | CLÉ `zwilling:ziel_alle_quellen_1224`, livrée éteinte (éteinte = les cartes d'hier à l'octet). Zwilling › Alle weiteren Einstellungen › Vergleich : « Ziel umgekehrt » et « Strategie » lisent les 15 … | — |
| f4205675b77 | `c4/jumeau3-wiederkehr-zwei-1224` | Décision COORD 13:38 : un problème « qui revient » = la deuxième fois. `koordination/logic.js` `WIEDERKEHR_MAL` 3 → 2 (fenêtre de 4 semaines gardée) ; une Aufgabe dès le deuxième jour, une seule … | — |
| 1110d178a12 | `c4/jumeau3-ziel-mittel-suche-1224` | CLÉ `zwilling:ziel_mittel_suche_1224`, livrée éteinte (éteinte = les deux cartes d'aujourd'hui à l'octet ; ne vaut qu'avec `zwilling:ziel_alle_quellen_1224`). Zwilling › Alle weiteren Einstellungen › … | — · `zwilling:ziel_mittel_suche_1224` = an |
| a6e4669f1a1 | `c4/jumeau3-ruhe-steuerung-1224` | CLÉ commune `zwilling:ruhe_1224`, livrée éteinte (éteinte = la page d'hier à l'octet). Zwilling-Steuerung calme : l'état et « Alles anhalten » inchangés, trois Bereiche en haut (arrêté, attend un Ja, … | — · `zwilling:ruhe_1224` = an (clé commune, avec la ville) |
| 5fb2cf05018 | `c4/jumeau3-ruhe-vergleich-1224` | CLÉ commune `zwilling:ruhe_1224`, livrée éteinte (éteinte = l'onglet d'hier à l'octet). Zwilling › Vergleich calme : une carte en haut dit « Ziel », « Abstand », « Bester Schritt » et, pour la … | — · `zwilling:ruhe_1224` = an (clé commune) |
| 29833387384 | `c4/jumeau3-ruhe-texte-1224` | Même clé `zwilling:ruhe_1224` (éteinte = hier, empreintes de la page identiques). En plus de l'onglet Vergleich calme : la carte « Warum geht es nicht weiter? » ne se contredit plus quand rien ne … | — · `zwilling:ruhe_1224` = an (clé commune) |
| d99e6640650 | `c4/jumeau3-ruhe-seiten-1224` | Clé `zwilling:ruhe_1224` (éteinte = les pages d'hier sans clic, comme ce matin). Allumée : les pages d'hier sous la Steuerung sont derrière « Alle weiteren Einstellungen », un clic ouvre et referme, … | — · `zwilling:ruhe_1224` = an |
| 7dbfbffb245 | `c4/jumeau3-standorte-wort-1224` | Strategie : « Umorganisation (keine Standorte eingetragen) » au lieu de « Standorte nicht gelesen », quand les 15 sources sont lues (`zwilling:ziel_alle_quellen_1224` allumée : visible dès la pose). … | — |
| 5fa8ccff78c | `c4/jumeau3-neue-baustelle-termin-1224` | Zwilling, onglet « Vergleich » : une carte « Neue Baustelle: ab wann geht ein ganzes Team? ». Le moteur `terminSuche`, qui dormait depuis le 16.12, essaie les 14 prochains jours sur le plan chargé … | — · clé `zwilling:neue_baustelle_termin_1224`, éteinte. Tests : 10 du lot ; 175 fichiers voisins verts (2 601) ava |
| 39c76953f64 | `c4/jumeau3-neue-baustelle-fahrzeug-1224` | Zwilling, carte « Neue Baustelle: ab wann geht ein ganzes Team? » : chaque jour possible dit aussi le véhicule de l'équipe (« Fahrzeug: bereit », « zu bestätigen », « nicht möglich », « kein Fahrzeug … | — · même clé `zwilling:neue_baustelle_termin_1224`, éteinte. Tests : 13 du lot, 117 du dossier verts. Image : pret |
| a9a4300c397 | `c4/jumeau3-ziel-stunden-mittel-1224` | Zwilling, onglet « Vergleich » : les heures « möglich » de chaque plan et de la Strategie ne comptent plus une Schicht que véhicule, lit ou matériel refusent avec l'équipe de ce plan (banc : 576 → … | — · clé `zwilling:ziel_mittel_stunden_1224`, éteinte ; ne vaut qu'avec `zwilling:ziel_alle_quellen_1224` et `zwill |
| 885c2de8a43 | `c4/jumeau3-ziel-fahrer-zuerst-1224` | Zwilling, « Ziel suchen » : pour un poste ouvert, quand deux personnes conviennent aussi bien, la recherche prend d'abord celle qui a un véhicule ce jour-là, puis un permis valable (avant : l'ordre … | — · clé `zwilling:ziel_fahrer_zuerst_1224`, éteinte ; ne vaut qu'avec `zwilling:ziel_alle_quellen_1224` et `zwilli |
| 2161bd16afe | `c4/jumeau3-autopilot-ohne-60-1224` | Ordre du Chef (aucun plafond inventé). 1) Règle de l'autopilote (`planspielFassung/direkt/autopilotWache.js`) : la limite « 60 minutes » part ; `vorHandeln` relit avant chaque geste et n'arrête que … | — (pas de clé) · — (pas de migration) |
| 250ad6eff0e | `c4/jumeau3-stoerung-satz-1224` | Zwilling-Steuerung, points 8 et 12 de COORD2 (16:06). « Bei Störung » dit ce que deviennent les Schichten de la personne (« in allen kann eine andere Person den Posten halten, das ist noch zu … | — (pas de clé) · — (pas de migration) |
| abe0723764d | `c4/jumeau3-neue-baustelle-karte-1224` | Carte « Neue Baustelle » (visible seulement avec sa clé) : les cinq points de MA-TELEFON. La date seule en grand sous « Frühester Beginn », la phrase calme dessous ; une grille à colonnes fixes (mot, … | zwilling:neue_baustelle_termin_1224 (éteinte, inchangée) · — (pas de migration) |
| e5f2cc68354 | `c4/jumeau3-rot-4-auf-2-1224` | Rundgang und Stadt-Recette: R47 folgt der Regel ab zwei Wochen (eine gemeinsame Woche = zu wenig); rundgang.gen.json neu erzeugt | — |
| 6920195c2dd | `c4/jumeau3-verlauf-ab-2-wochen-1224` | Regler, décision de COORD 17:38 : « Erreichbar » et « Tendenz » parlent dès 2 semaines au lieu de 4, et la phrase dit « aus 2 Wochen » tant qu'il y en a moins de 4. À savoir : avec 2 ou 3 semaines, … | — (pas de clé) · — (pas de migration) |
| 61b0e5d38df | `c4/jumeau3-ln-ruecklauf-karte-1224` | Regler, onglet « Glieder » : une carte « Leistungsnachweise · Wie schnell kommen sie zurück? » (délai médian, combien dans les 7 jours, combien sans remise, les quatre dernières semaines repliées). … | zwilling:ln_ruecklauf_karte_1224 (à allumer après le jugement de CSS-BUERO et MA-TELEFON) · — (la lecture v2_ln_ruecklauf_lesen est déjà au serveur, migration 20261219693000) |
| 296ab34741b | `c4/jumeau3-stau-tuer-1224` | Zwilling-Steuerung calme (COORD 18:13) : en haut, « 28 Punkte gehen nicht weiter · Gründe ansehen » ; le bouton ouvre « Alle weiteren Einstellungen » et descend sur « Warum geht es nicht weiter? ». « … | — (pas de clé neuve ; visible avec zwilling:ruhe_1224 et zwilling:warum_stau_1223) · — (pas de migration) |
| c8516c6904d | `c4/jumeau3-verlauf-familie-1224` | Regler, décision de COORD 18:21 : sur le serveur « Erreichbar » d'un Ziel parle dès 2 semaines (d'au moins 3 étapes) et dit sur combien ; « Tendenz » dès 3 semaines ; « gehalten » et « nie erreicht » … | — (pas de clé) · 20261224009700_regler_erreichbar_ab_2_wochen_1224.sql (une fonction en lecture, `create or replace` ; reto |
| 19f9ebcc127 | `c4/jumeau3-audit11-1224` | Zwilling, « Was bleibt liegen, wenn im Büro jemand fehlt? » : sous « Erste Frist ohne Empfänger », une ligne « Erste Frist in Gefahr: … · die Vertretung ist da, ihre Kapazität ist nicht gemessen » … | concept:v2_audit11_1219 (déjà allumée en production) · — (pas de migration) |
| f44bdcefc94 | `c4/jumeau3-glocke-stau-direkt-1224` | La cloche « N Punkte gehen nicht weiter » ouvre directement « Warum geht es nicht weiter? » dans la Zwilling-Steuerung (les pages s'ouvrent, la carte vient sous les yeux). App.jsx n'est pas touché : … | — (pas de clé neuve ; passe par glocke:weg_ehrlich_1223, zwilling:ruhe_1224 et zwilling:warum_stau_1223, allum · — (pas de migration) |
| b6b7ec59dfb | `c4/jumeau3-res-rueckweg-1-1224` | Zwilling, famille B des plafonds, Ressourcen, lot 1 : sept gestes « un champ changé » (Fahrgemeinschaft : Einstellungen, Fahrt, Gruppe ; Unterkunft : Regeln, Parameter, Haus, Zuordnung) ont leur … | — (pas de clé neuve ; les gestes vivent sous vernetzung:wirkung_res_1217) · — (pas de migration) |
| 0ececa46b81 | `c4/jumeau3-res-rueckweg-2-1224` | Zwilling, famille B des plafonds, Ressourcen, lot 2 : six gestes de plus ont leur Rückgängig, plafond 3 → 4 (Kraftstoff : Schwelle, Weg-Toleranz ; Material : Verbrauchsart ; Unterkunft : Belegung … | — (pas de clé neuve ; vernetzung:wirkung_res_1217) · — (pas de migration) |
| 7fc4163f524 | `c4/jumeau3-terrain-rueckweg-1224` | Zwilling, famille B des plafonds, terrain : « Zustand des Dokuments setzen » a son Rückgängig entre Entwurf et zu ergänzen (plafond 4 pour ce pas, 3 pour tout autre état, avec la raison dite dans la … | — (pas de clé neuve ; vernetzung:wirkung_terrain_1217) · — (pas de migration) |
| d9278081ecf | `c4/jumeau3-rouges-33-1224` | Rouges des trains 32 et 33 : k713-1215, echt-r46-r47, 3-schwellen-regler, lernen-ln-1220, reinheit. À l'écran : la « Hauptursache » ne dit plus « Verlust » ; un lien contraire dit sur combien de … | — |
| 042e286783a | `c4/jumeau3-papierkorb-fuhrpark-1224` | Fuhrpark : véhicule, assurance, Kfz-Kosten et document supprimés vont dans la corbeille (gelöscht am, von, Grund) et reviennent ; le Zwilling peut défaire ces quatre pas | fuhrpark:papierkorb_1224 (neuve ; à allumer APRÈS la migration) · 20261224013000_fuhrpark_papierkorb_sicht_1224.sql (inverse dans supabase/rollback) |
| c0cdfb976ac | `c4/jumeau3-buero-frage-1224` | Zwilling, onglet Szenarien : « Wer fehlt im Büro? » de nouveau atteignable ; une personne à plusieurs comptes manque avec tous ses comptes ; Organisation compte les personnes | zwilling:buero_frage_1224 (neuve ; à allumer après la migration et le oui de MA-TELEFON et CSS-BUERO) · 20261224012900_buero_konten_person_1224.sql (inverse dans supabase/rollback) |
| 2d83d66a2a5 | `c4/jumeau3-papierkorb-fg-1224` | Fahrgemeinschaft : un Vorschlag retiré par le Zwilling est dans la corbeille et revient | fahrgemeinschaft:vorschlag_korb_1224 (neuve) · aucune |
| a5142a0fb18 | `c4/jumeau3-papierkorb-server-1224` | Corbeille du Fuhrpark : le serveur la remplit aussi pour qui ne lit pas tout, et personne ne peut l'écraser | fuhrpark:papierkorb_1224 (à allumer SEULEMENT après 013000 ET 013100) · 20261224013100_fuhrpark_papierkorb_server_1224.sql (inverse dans supabase/rollback) |
| 25e18ac8b96 | `c4/jumeau3-fg-korb-unten-1224` | Fahrgemeinschaft : la corbeille des Vorschläge passe sous « Neue Fahrt » | aucune neuve · aucune |
| 01cfdea65bd | `c4/jumeau3-papierkorb-material-1224` | Material : un article supprimé et le journal remis à zéro sont dans la corbeille et reviennent | material:papierkorb_1224 (neuve, à allumer APRÈS la migration) · 20261224013200_material_papierkorb_sicht_1224.sql (inverse dans supabase/rollback) |
| 154f99a8d1a | `c4/jumeau3-papierkorb-unterkunft-1224` | Unterkunft : une maison supprimée est dans la corbeille et revient | unterkunft:papierkorb_1224 (neuve, à allumer APRÈS la migration, sinon supprimer est refusé) · 20261224013250_unterkunft_papierkorb_schreiben_1224.sql (inverse dans supabase/rollback) |
| 6e28de3f7a2 | `c4/jumeau3-korb-knopf-1224` | Corbeilles Fahrgemeinschaft et Fuhrpark au téléphone : le bouton sous le texte | aucune neuve · aucune |
| 0c2b111c760 | `c4/jumeau3-wily-korb38-1224` | Wily : « Was liegt im Papierkorb? », « Hol den gelöschten Artikel zurück », avec Ja et Rückgängig | aucune neuve (suit les clés des corbeilles) · aucune |
| 45f7c0d8e35 | `c4/jumeau3-buero-ja-1224` | « Wer fehlt im Büro? » propose la Vertretung qui manque, avec Ja et Rückgängig ; points pareils sur une ligne | zwilling:buero_vertretung_ja_1224 (neuve ; demande zwilling:buero_frage_1224) · aucune |
| 504ecbe0da2 | `c4/jumeau3-buero-knopf-1224` | « Wer fehlt im Büro? » : le bouton foncé de la maison | aucune neuve · aucune |
| b9787cc7105 | `c4/jumeau3-pilot-frage-1224` | Leitwerk, un Ablauf hängt : demander au profil qui le tient, avec Ja, Rückgängig et la réponse | zwilling:pilot_ja_1224 (neuve) · aucune |
| 700a680cb00 | `c4/jumeau3-kapazitaet-1224` | « Wer fehlt im Büro? » : la proposition dit le temps de bureau jusqu'à la date | zwilling:buero_kapazitaet_1224 (neuve) · aucune |
| 615c48874e8 | `c4/jumeau3-loesen-buero-1224` | Der Zwilling löst : recht, konto, niemand | zwilling:loest_alles_1224 (celle de JUMEAU-1) · aucune |
| e92368f23fa | `c4/jumeau3-buero-geben-1224` | « Wer fehlt im Büro? » : donner chaque point sans personne en un appui, avec retour ; bouton du Pilot à sa taille au bureau ; accès fermé : « Ohne Rückgängig » dit avant, et où rouvrir | zwilling:loest_alles_1224 (la même) · aucune |
| 337541038ff | `c4/jumeau3-loesen-stadt-1225` | Ville : « Recht fehlt » a enfin ses boutons qui règlent ; « einladen » ne promet que les personnes avec e-mail, les autres : « fehlende E-Mails eintragen lassen » | zwilling:loest_alles_1224 (la même) · aucune |
| 3ef27ee1b6a | `c4/jumeau3-loesen-profile-1225` | Zwilling löst, Verwaltung et Material : Adresse einer Baustelle eintragen, fehlende Nachweise anfordern, Artikel nachbestellen ; un mot allemand manquant au Verlauf | zwilling:loest_alles_1224 (la même) · aucune |
| d14b027542e | `c4/jumeau3-adresse-eins-1225` | Zwilling löst : une nouvelle adresse verwirft die alten Strecken ; « ohne Namen » nicht mehr in jeder Zeile ; « Gelesen » und « Antworten » nur, wenn das Profil das Thema liest | zwilling:loest_alles_1224 (la même) · aucune |
| 0db814c37ce | `c4/jumeau3-adresse-worte-1225` | Adresse einer Baustelle : der Knopf nennt die gewählte Baustelle, was noch fehlt steht als Satz, Strecken räumt nur auf, wer es darf | zwilling:loest_alles_1224 (la même) · aucune |
| 089cf3c6be6 | `c4/jumeau3-res-rueckweg-3-1225` | Le jumeau : douze gestes de plus se reprennent (Material, Fuhrpark, Unterkunft) ; trois gestes qui étaient toujours refusés passent | — · aucune |
| 22f68b1823f | `c4/jumeau3-stadt-ohne-netz-1225` | « Rückgängig gemacht » nomme le geste ; la réponse « Bestellung vorgemerkt » reprend le bouton ; sans réseau, « Rückgängig » ne part pas à tort | clés déjà là · aucune |
| 3212f796fe6 | `c4/jumeau3-ln-stadt-1225` | Les moteurs contre un calcul à part (Machbarkeit, Ziel, Empfehlung, Wirkung, Fristen), les Leistungsnachweise de la ville, les sept fichiers sans écran, les deux signaux « nicht bereit » et « … | aucune clé neuve, aucune migration |
**La page de la ville en ligne** : l'app du train 66 porte la page `4af83f3c5f9eebf1f05e4d729ca580d08047f7a0` (dite par LOTS-VILLE avec son app d15356eb101). Elle contient mes lots de page jusqu'à cette version : dossier au téléphone, tout régler en deux gestes, les huit moteurs en « une question, une réponse, un bouton », calculs corrigés, moteur quatre fois plus rapide.

## 3. Fait, PAS encore en ligne : branche, sha complet, base, clé, migration, essais joués avec les nombres, rouges restants et leur cause

### « Vorschlag » avant le Ja, choix à égalité, prix connus, régleur
- **App** `ff8451638b370f80fa1fc8417ea7832326cac4da`, base `c4/zug65-stand-0940`. **Page** `e4a81cc77f7591d90e7ff1e62d52c5969c31bba0`. Les deux ensemble : même `kern.js`.
- **LOTS-VILLE les a déjà réunies** dans son app `6323843515f7a30fc47fb4950d776828ffde3ef8` (`c4/stadt-kontrolle-pm-1224`, base du train 66). Vérifié par git. **Il faut donc poser celle-là, pas les miennes.** Le train 67 commencé (`c4/zug67-halb-1148`) ne les contient pas encore.
- Dedans : étiquette « Vorschlag », « könnte einspringen », « bliebe », « ließen sich retten » avant le Ja, « springt ein » après ; app 14b45c1ae74379723fc19d060bd9464bcfe01784 (à égalité, même plan partout : moins de points à confirmer, moins cher si les deux prix sont connus, moins de personnes, moins de trajets ; la nuit connaît les mêmes prix ; Absicherung cinq fois plus rapide) ; page 8331ccb7552e29b508e8b4d3ab08e2f61337f185 (réglages visibles sous la réponse et retirables d'un appui ; moteurs 17 à 26 % plus rapides au téléphone).
- Clé neuve : aucune. Migration : aucune. **Fonctions du serveur à reposer : `zwilling-nacht` et `zwilling-ersatz`.**
- Essais de l'app : 4 136 et 552 joués. 4 rouges, déjà rouges sur les trains 64 et 65 : `motor-id-1217` (pas « Files: Lauf » encore dans la migration), `ablaufNamen` (« Roh: Zusagen Folgen »), `paket2-1222`, `plan-satz-1225`. `szenarien-1222` dépasse son temps seulement sous charge.
- Essais de la page : 22 verts à 390 et à 1440 ; test-93 171/171, test-60 10/10.
- Pas joué : les essais PGlite sur ces versions, la série entière de l'app, la série entière de la page sur e4a81cc77f7. SMART-3 avait joué 6 tranches sur 24 de la grande série : 31 662 verts, 16 rouges ; `sakra-zeitbefunde` et `p057-lohn-kommunikation` n'ont pas été examinés, les autres ne viennent pas de ces lots.

## 4. À MOITIÉ FAIT : branche et sha du commit NICHT FERTIG, fichiers, ce qui marche, ce qui manque, le pas suivant exact

### Leitstand, parties A, B et E (priorité 1)
Il n'y a pas de commit « NICHT FERTIG » : le code est écrit et poussé en entier avant l'arrêt. Ce qui n'est pas fini, c'est la **preuve** et la **réunion** avec les autres fenêtres. Clé `zwilling:leitstand_1226`, éteinte. Aucune migration.

**App** `3abcaf628e494e939215ced930c0d46f4d9f80d0`, un commit sur 289b399bab4 (SMART-3, train 66 et « Vorschlag » réunis) :
- `src/modules/planspielFassung/leitstand/leitstand1226.js` : module pur (`lageSatz`, `entscheiden`, `fristWort`, `wirkungWort`, `ohneWort`, `panelTeile`, `PANEL`) et son essai `leitstand/__tests__/leitstand-1226.test.js` ;
- `direkt/leitstandSchalter.js`, `host/buehne.js` (champ `d3.leitstand1226`), une ligne d'export dans `direkt/kern/eingang.js`, un essai dans `host.test.js`, la fiche `docs/schalter/zwilling-leitstand-1226.md`, `fichenIndex.json`.

**Page** `f2611c5f02d18895811aef74f4fa330fddb9b59b`, un commit sur dabaf029b33 (lignée de LOTS-VILLE) :
- `seite/leitstand.js` (objet `LST`), `seite/stil-zz9-zz-zleitstand.css`, une ligne dans `reihenfolge.txt`, `kern/kern.js` rebâti, `abnahme/test-95-leitstand.mjs`.

**Ce que la personne voit, clé allumée** : une phrase sur l'état à la place des trois chiffres du haut ; au plus trois cartes à décider, le reste derrière « Alle » ; à droite, pour un cas, un objet, une maison ou un dossier, toujours la même forme (Was ist los, Warum, Was passiert ohne Entscheidung, Wer ist dran, Möglichkeiten, Ja). Images : `prets/bilder-JUMEAU-3/l74-leitstand-start-avant-apres.webp`, `l75-leitstand-panneau-avant-apres.webp`, `l76-leitstand-390-avant-apres.webp`.

**Essais** : clé allumée, test-95-leitstand 24/24 à 1440 et 23/23 à 390 (les 17 profils) ; vitest 175 verts dans 16 fichiers, puis 18/18 pour le module après les dernières corrections de mots. Clé éteinte : **seulement test-07 à 1440 est joué (vert)** ; les 20 autres essais et toute la largeur 390 ont été arrêtés par l'ordre de 11:48.

**Ce qui manque** :
1. JUMEAU-1 a fait la même clé de son côté (app `f4c063d754bdee2322cd9e906d48a7f3c20c8769`, page `bba7a2ce63b1d247918d2edb37ebca68563ec657` avec `LEIT.an` et la classe `html.leit`). Moi j'ai `LST.an` et `html.lst`. Deux noms pour une clé : à réunir.
2. SMART-3 (C et G : app `ab68ac2010d` sur `c4/zwilling-smart-3b-1224`, page `976249545c7` sur `c4/smart3-leitstand-1226`) corrige le compte « in Gefahr » avec `eineLage` et `UEBER.lage()`. Ma phrase doit lire cette même liste ; pas encore vérifié ensemble.
3. Les boutons qui règlent (zone LOESEN dans mes cartes) n'ont pas été joués dans l'app montée. La forme du dossier n'a pas été vue en image. L'aspect n'a pas été jugé par CSS-BUERO.

**Pas suivant exact** :
- **App** : partir de `c4/zwilling-smart-3b-1224` et y réunir 3abcaf628e4. Essai à blanc fait : 4 fichiers en conflit, `docs/schalter/zwilling-leitstand-1226.md`, `direkt/kern/eingang.js` (garder les deux exports), `direkt/leitstandSchalter.js` et `host/buehne.js` (garder la version de JUMEAU-1, qui y est déjà).
- **Page** : partir de `c4/smart3-leitstand-1226` et y réunir f2611c5f02d. Essai à blanc fait : aucun conflit de texte. Puis remplacer dans `leitstand.js` et ma feuille CSS `LST.an` par `LEIT.an` et `html.lst` par `html.leit`, renommer selon LOTS-VILLE (`leit-lage.js`, `stil-leit-lage.css`), rebâtir `kern.js` avec l'app réunie.
- Jouer `test-95-leitstand` et `test-95-instrumente`, puis `outils/JUMEAU-3/reihe-aus.sh` clé éteinte.

## 5. À FAIRE ENSUITE : liste dans l'ordre, avec le critère de fin de chaque point

1. **Réunir A, B, E avec C, G et D** (pas exacts en partie 4). Fini quand les deux essais test-95 sont verts à 390 et 1440 et que la phrase du haut, l'instrument et le panneau donnent le même nombre.
2. **Clé éteinte, rien ne change** : les 21 essais de `reihe-aus.sh`. Fini quand ils sont verts aux deux largeurs.
3. **Boutons joués dans l'app montée** : dans une des trois cartes, un « Ja », l'écriture dans la base d'essai, « Rückgängig », et la carte suivante monte. Fini avec une image et la ligne écrite en base.
4. **Une seule affaire du moment** : la première carte à droite, la bulle sur la carte et `#meldung` doivent parler du même cas ; `#meldung` montre encore `S.fall`. Avec la partie D de JUMEAU-1.
5. **Aspect** : jugement CSS à 390 et 1440 ; essai « la première décision trouvée en 5 secondes sur une image ». Puis série entière et un seul sha (rôle de LOTS-VILLE).
6. **Phrase des Nachweise non vérifiés** : quand le lot 75 de SMART-2 est réuni, « Medizinische Nachweise sind nicht geprüft. Es können mehr Stunden offen sein. » doit être dans Machbarkeit, Empfehlung et le meilleur plan (`w.ng`, `KOSTEN.ngT` ; `motoren-klar.js` M[1] et M[3], `b9-sim` quand `S.sim===3`). Fini quand les trois écrans la disent.
7. **Temps d'une tranche de nuit avec les prix** : appeler `zwilling-nacht` au TEST avec `{"messen":true}` (ligne 143 de mon tableau). Fini quand le temps est écrit et reste sous la limite du serveur.
8. **« Live vollständig » pendant qu'Autopilot dit « nicht gelesen »** (ligne 135, `teile/e1-direkt.js`). Fini quand la barre ne dit « vollständig » que si tout est lu.
9. **La personne qui reçoit une Funktion n'a aucune cloche** (ligne 106, `u-buero-tueren.js`, et l'écran Stammdaten pareil). Fini quand la cloche arrive et ouvre l'Aufgabe.
10. **« Rechnung zur Woche fehlt: 6 Fälle » est montré deux fois.** Fini quand il n'y a qu'une ligne.
11. **« Tausch im Plan eintragen » en un appui** depuis le Zwilling (`tauschUmsetzen` dans `antraege/repository.js`). Fini avec Ja, écriture et Rückgängig joués.
12. **La cloche de `geldAuftrag`** et **la porte Lohn** des gestes du Zwilling : jamais jouées. Fini quand elles sont jouées au banc avec le profil Lohn.
13. **Nettoyage** : `veraltetMin` est encore écrit dans `planspielFassung/direkt/bauer/ged.js:17`, alors que la limite de 60 minutes n'existe plus. Fini quand la ligne est partie et les essais du dossier verts.
14. **Vitesse possible** : `opt.nurBetroffen` dans `ziel()` ne recalcule que les Schichten touchées. Pas commencé.
15. **Dix essais que Z4 voulait rejouer** et les deux rouges non examinés de la partie 3.

## 6. Décisions et raisons ; ce qui a été essayé et ne marche pas (pour ne pas recommencer)

**Décisions**
- « Qui revient » veut dire la deuxième fois, donc une Aufgabe dès le deuxième jour (COORD, 24.12.).
- L'autopilote relit avant chaque geste et ne s'arrête que si la lecture échoue. Plus de limite de temps. Plus de minimum de semaines ou de cas : le nombre se montre et dit sur combien il repose.
- Un bouton « Rückgängig » pour chaque geste du Zwilling, sauf l'argent, les suppressions définitives et les messages envoyés.
- Une seule fonction fait les mots « Vorschlag » ; Verlauf, résultat et Kennungen gardent l'ancien texte, sinon les empreintes changent et un ordre déjà donné n'est plus reconnu.
- À égalité, l'ordre de choix de la partie 3 vaut pour la page, l'app et la nuit. « Gleichwertig » seulement si tout est égal.
- Un prix inconnu n'est jamais compté 0 € : sans les deux prix, on ne compare pas.
- Leitstand : tri par échéance, puis effet, puis possibilité d'agir ; pour mi et sa, la phrase « Betrieb » ne se montre pas ; une phrase ne se répète jamais dans le panneau.
- « Nur die Einsatzleitung plant » a été retiré par le Chef : ne pas le remettre.

**Essayé, ne marche pas**
- `BUERO()`, `rat` et `PN` dans la page construite : ces noms n'existent plus après la réduction du code ; la page ne s'ouvrait pas. Utiliser `S.profil`, `LST.gewaehlt()`, `RE.pr.l`.
- Une règle CSS avec `:has` et `*` : au téléphone, le style de 2 000 éléments était refait à chaque changement. test-92 et test-93 surveillent.
- Lancer le deuxième calculateur en même temps que le premier : Machbarkeit perdait 60 ms. Il part 100 ms après.
- App 0df1bd74922 et a564414c0b3 : leur paquet de nuit ne démarre pas. Ne jamais les poser. 14b45c1ae74 le répare.
- Corriger un essai rouge en disant « déjà rouge » sans le rejouer sur l'ancienne page : je m'y suis trompé plusieurs fois. `vergleich.sh` le fait.

## 7. Pièges : fichiers, essais lents ou rouges connus, commandes, réglages du banc, durée

- **`kern.js` et l'app vont toujours ensemble.** Rebâtir depuis l'app : `node scripts/planspiel-fassung/kern-bauen.mjs <chemin>/seite/kern/kern.js`. Un mélange laisse la page dans l'ancienne forme, sans message.
- La page est faite de fichiers collés dans l'ordre de `seite/reihenfolge.txt` : un seul espace de noms. Un `const` en double empêche la page de s'ouvrir. `BEW.push` seulement dans un fichier placé avant `teile/d4-eingabe.js`.
- Une clé arrive dans la page par `host/buehne.js` (champ de `d3`), pas par la carte des clés.
- Les essais de la page : le nombre « x/y » compte, pas le code de sortie. Un essai peut finir par 0 avec un point rouge.
- test-12 et test-21 demandent des données avec passé : `PS_APP_DATEN=daten-verlauf.json`, fait par `node abnahme/daten-verlauf.mjs <daten-naechste.json> <sortie.json>`.
- test-90 et test-91 (vitesse du film) sont rouges sur une machine chargée. test-73, 77-zeitfilm, 57 et 14 sont devenus verts rejoués seuls. Ne pas lancer plus de trois essais à la fois.
- Durées vécues : la série entière de la page à deux largeurs prend des heures, à lancer en arrière-plan ; un essai seul a 10 à 15 minutes au plus avant d'être coupé.
- Monde de la page : semaine inventée (« Musterwoche »), heure fixée par `K0.jetzt`. Aucune vraie donnée.
- Le cas « Bett » dit 2 personnes dans sa raison, `UEBER.folge` en compte 3 (`f.lt`). J'utilise le nombre de la raison ; la cause est signalée à SMART-2, pas corrigée.
- La page n'a pas de thème clair : les images sont en sombre.
- Vieux iPhone : aucun lookbehind dans les expressions régulières.
- Une clé neuve demande sa fiche dans `docs/schalter` et `fichenIndex.json` refait par son script, sinon la chaîne est rouge.
- Deux fenêtres peuvent faire la même chose : lire le bus avant de créer une clé (cas du Leitstand).

## 8. Outils : chemin dans le dépôt, à quoi ça sert, la commande exacte pour le lancer

Tout est dans `docs/plan-1217/compte5/reprise-1226/outils/JUMEAU-3/`. Aucun secret, monde inventé. **Avant de commencer**, choisir un dossier de travail S, y copier les outils et y poser deux arbres :

```
export S=/chemin/de/travail; cp docs/plan-1217/compte5/reprise-1226/outils/JUMEAU-3/* $S/
git worktree add --detach $S/seite origin/c4/jumeau3-leitstand-seite-1226     # la page
git worktree add --detach $S/v-wort origin/c4/jumeau3-leitstand-1226          # l'app ; il lui faut node_modules
mkdir -p $S/bild $S/dGl/planspiel-fassung
```
Je n'ai pas rejoué ces quatre lignes sur une machine neuve : non vérifié. Playwright est attendu dans `/opt/node22/lib/node_modules`, `montage` et `convert` viennent d'ImageMagick.

| Outil | À quoi ça sert | Commande |
|---|---|---|
| `bau-gl.sh` | bâtit la page de `$S/seite` dans `$S/w-gl/o` | `bash $S/bau-gl.sh dGl` |
| `rund.sh` | rebâtit `kern.js` et la page, puis les images du Leitstand | `bash $S/rund.sh` (`BB=390` pour une largeur) |
| `abn.sh` | joue des essais de la page, résultat dans `$S/abn-<largeur>.log` | `W=w-gl bash $S/abn.sh 390 test-95-leitstand test-07` |
| `reihe-aus.sh` | les 21 essais, clé éteinte, deux largeurs (point 2 de la partie 5) | `bash $S/reihe-aus.sh` |
| `kernt.sh`, `rest.sh` | les séries ciblées des moteurs et du régleur ; `rest.sh` veut `$S/reihe3/bau/daten-verlauf.json` | `bash $S/kernt.sh` |
| `vergleich.sh` | rejoue les rouges sur une ancienne page, pour savoir s'ils étaient déjà là ; changer le sha `c=` dedans | `bash $S/vergleich.sh` |
| `ls.mjs`, `ls2.mjs` | images et textes du Leitstand : accueil ; cas, objet, maison (`LS=0` = clé éteinte) | `OO=$S/w-gl/o PS_DIREKT=$S/w-gl/o PS_APP_DATEN=$S/w-gl/daten.json TAG=x B=390 node $S/ls.mjs` |
| `v7.mjs`, `vs.mjs`, `bild9.mjs` | images des moteurs, du Dossier et de la fenêtre du Ja | mêmes variables que `ls.mjs` |
| `regler-probe.mjs` | chaque réglage change-t-il vraiment le résultat affiché ? | mêmes variables que `ls.mjs` |
| `zztempo.mjs`, `profmb.mjs` | temps du clic à la réponse, moteur par moteur ; où part le temps. À copier dans `seite/abnahme/` d'abord | `PS_NUR=390 PS_DIREKT=$S/w-gl/o PS_APP_DATEN=$S/w-gl/daten.json node abnahme/zztempo.mjs` |
| `lauf2.mjs` | l'app montée dans un navigateur sur une base inventée (PGlite) ; plusieurs écrans l'un après l'autre | `. $S/env.sh; lauf <dossier de l'app bâtie> <geste sans .mjs> <profil> 1440,390` |
| `s172.mjs` | un exemple de « geste » pour `lauf2.mjs`, avec lecture de la base après l'appui | `lauf <dossier> s172 <profil> 390` |
| `srv.mjs`, `saat-gl.mjs`, `karte.tsv` | les tâches du serveur jouées dans la base inventée ; des cloches de départ ; la carte des clés (noms et états, aucun secret) | `node $S/srv.mjs` |
| `pg6.config.mjs` | réglage de vitest pour un essai PGlite long, seul | `npx vitest run --config $S/pg6.config.mjs` |
| `push-rep.sh` | pousse sur le bus : commit, pull, push, garde les deux côtés dans FILE-LOTS | `bash $S/push-rep.sh "message"` (arbre du bus dans `$S/rep`) |

La série entière de la page est déjà dans le dépôt : `seite/abnahme/reihe.sh <commit> <dossier neuf> 1440 390`.

## 9. Questions ouvertes au Chef ; ce qui n'est pas vérifié (dit clairement)

**Questions au Chef** : aucune.

**Non vérifié**
- L'état réel de la production : je m'appuie sur l'histoire git, sur COORD et sur la carte des clés de 11:05.
- Leitstand : clé éteinte, un seul essai sur 42 joué. Réunion avec SMART-3 et JUMEAU-1 essayée à blanc seulement, jamais bâtie. Boutons des cartes non joués dans l'app montée.
- Essais PGlite et série entière de l'app sur ff8451638b3 : pas joués.
- Temps d'une tranche de nuit avec les prix : jamais mesuré.
- L'aspect du Leitstand n'a été jugé par personne d'autre que moi.

## 10. Rendez-vous et tâches programmées (heure, texte complet), à recréer dans l'autre compte

Aucun. JUMEAU-3 n'a créé aucun rendez-vous ni aucune tâche programmée.

## 11. Ce que j'ai appris (Erfahrung) : comment l'app, le code, les données et le Chef fonctionnent vraiment ; ce que j'aurais voulu savoir le premier jour

**L'app et le code**
- Le même moteur vit à quatre endroits : la page de la ville (`kern.js`), l'app (`src/`), la nuit (`zwilling-nacht`) et l'Ersatz (`zwilling-ersatz`). Une règle changée à un seul endroit donne deux réponses à la même question. Exemple vrai : la nuit et l'écran choisissaient un autre premier plan dans 25 petites semaines sur 400.
- Beaucoup de moteurs existent déjà sans écran. Avant d'écrire, chercher : `terminSuche` dormait depuis le 16.12., deux moteurs calculaient le retour des Leistungsnachweise sans que personne ne les appelle.
- Une phrase fausse vient le plus souvent d'une source non lue, pas d'un mauvais calcul : « Nichts wartet auf dich » alors que rien n'était lu. Trois états sont nécessaires : lu et vide, lu et plein, pas lu.
- Un geste n'est fini que si l'on a vu : l'appui, l'écriture en base, ce que l'autre personne reçoit, puis « Rückgängig ». Trois des douze « Rückgängig » écrits étaient refusés quand je les ai joués.
- Un refus de droit et une écriture simultanée se ressemblent dans le code ; à l'écran, il faut deux phrases.
- La page retrouvait une chose par son nom ; dans l'essai, 12 noms étaient portés par 30 choses. Toujours l'identifiant.

**Les données**
- Le monde d'essai naît en un jour : pas de passé, pas de noms de titulaires. Un écran vide n'y est pas forcément un défaut.
- Un prix, une distance ou un Nachweis manquant est un cas normal : le dire, avec le geste qui le comble.

**Le Chef**
- Il juge à l'écran, souvent au téléphone, en quelques secondes. Trop d'informations d'un coup est pour lui un défaut grave, même si tout est juste.
- Il ne veut ni limite inventée ni question que la fenêtre peut trancher. Il veut une chose finie, allumée et vue.
- Ses messages sont courts et dictés : chercher le sens, garder ses mots exacts dans le dossier.

**Ce que j'aurais voulu savoir le premier jour** : lire la page construite et pas seulement ses sources ; bâtir l'app et la page ensemble ; regarder le bus avant de commencer, car une autre fenêtre fait peut-être déjà la même chose.

## 12. Mes erreurs : laquelle, sa cause, ce qu'elle a coûté, comment ne plus la refaire. Les miennes et celles que j'ai trouvées chez d'autres

**Les miennes**

| Erreur | Cause | Coût | Pour ne plus la refaire |
|---|---|---|---|
| Deux versions dont le paquet de nuit ne démarrait pas (0df1bd74922, a564414c0b3) | mes essais testaient le calcul, jamais le chargement du paquet | trouvé par SMART-3 avant la pose | toujours charger les quatre paquets serveur dans les essais |
| Essais 09 et 11 annoncés verts à tort | je lisais le code de sortie, pas le nombre x/y | une annonce fausse à corriger | lire le nombre et chercher FEHLER |
| Rouges annoncés « déjà là » sans preuve | pas rejoués sur l'ancienne page | des rouges à moi cachés | `vergleich.sh` |
| Règle CSS « Zurück darunter » (95dcb308db4) avec `:has` et `*` | regardée en image, pas mesurée | les neuf moteurs 17 à 26 % plus lents au téléphone | mesurer à 390, processeur freiné |
| Clé du Leitstand faite une deuxième fois | le message de JUMEAU-1 est arrivé après mon commit | une réunion de plus à faire | lire bus et messages avant de créer une clé |
| Changer 4 semaines en 2 a rendu rouges trois essais hors de ma série | j'avais joué seulement mon dossier | un lot de plus | chercher tous les essais qui citent la règle |
| Page qui ne s'ouvrait pas (`BUERO()`, un `const` en double) | un nom qui n'existe pas dans la page construite | quelques essais perdus | ouvrir la page construite après chaque changement |

**Trouvées chez d'autres ou en réunissant**
- `hat.js` ne tournait pas dans deux versions de la page (6751fb07530, 587de23b528) : tout ce qui dépend de `data-hat` était mal placé. LOTS-VILLE l'a réparé ; test-93 contrôle maintenant tous les fichiers.
- Deux versions des mots « Vorschlag » dans l'app (CSS-BUERO et moi) : neuf fichiers en conflit, réunis à la main.
- Le deuxième calculateur de SMART-3 lancé en même temps que le premier ralentissait Machbarkeit.

## 13. Les interdits : tout ce que le Chef a interdit et qui touche mon travail, mot pour mot ; ce qui casse l'app si on y touche ; les sha, clés et migrations à ne pas prendre

**Mot pour mot du Chef (transmis)** : « c'est interdit de se donner des limites » ; « pas de regle de plafonement ». La liste entière de la maison est dans `compte5/reprise-1226/INTERDITS.md`.

**Transmis par COORD comme règle du Chef**
- Personne ne se crée des règles, des limites ou des prudences : seul le Chef en donne.
- `autopilot:geld_1214` ne s'allume jamais ; rien vers Lexoffice ; ne jamais appuyer sur « An Lexoffice senden ».
- Ne pas toucher à l'entête, aux onglets, au menu, à la barre du bas, aux droits.
- Rien d'inventé, rien d'anonymisé, jamais repartir de zéro. Paie et santé fermées.
- Ne pas remettre la règle « seule l'Einsatzleitung planifie » : retirée par le Chef.

**Ce qui casse** : `kern.js` d'une autre app que celle qui le porte ; `BEW.push` après `teile/d4-eingabe.js` ; un nom global en double dans la page ; changer le texte gardé d'un ordre (son empreinte change) ; allumer une clé de corbeille avant sa migration (supprimer est alors refusé).

**À ne pas prendre**
- App 0df1bd74922 et a564414c0b3 : nuit qui ne démarre pas.
- Page 6751fb07530 et 587de23b528 : `hat.js` à l'arrêt.
- Leitstand 3abcaf628e4 et f2611c5f02d seuls : à réunir d'abord (partie 4).
- Mes têtes « Vorschlag » de la partie 3 : prendre celle de LOTS-VILLE, qui les contient.

## 14. TOUTES les instructions du Chef que j'ai reçues (de lui ou par COORD), mot pour mot, avec la date ; pour chacune : faite, en cours ou pas faite

Les textes sont dans la partie 1, avec les mêmes numéros. Je n'ai les mots exacts que là où il y a des guillemets ; le reste m'est arrivé résumé par COORD (mots exacts : `compte5/reprise-1226/CHEF-MOT-POUR-MOT.md`).

| N° | Date | Ordre | État |
|---|---|---|---|
| — | 26.12. | « continu » | fait : j'ai continué jusqu'à l'arrêt |
| 1 | 24.12. | « tu me les remets dans tous les modules » | ma part, la Zwilling-Steuerung, a été remise puis rendue calme ; je n'ai pas vérifié les autres modules |
| 2 | 24.12., 14:32 | « trop d'informations en einmal » | fait et en ligne pour la Steuerung, Vergleich et les huit moteurs ; le Leitstand continue cet ordre |
| 3 | 24.12. | pas de limite, pas de plafond | fait pour ceux trouvés ; reste une ligne morte dans `ged.js:17` (partie 5, point 13) |
| 4 | 24.12. | en production, clé allumée, écran premium | fait pour les 56 lots de la partie 2 |
| 5 | 24.12., 23:08 | chaque problème a ses boutons | fait et en ligne pour ma part (Recht, Konto, niemand, Adresse, Nachweise, Artikel) ; « Tausch » pas fait |
| 6 | 25.12. | « ok fait le concept » (Dossier) | fait et en ligne pour ma part, le téléphone |
| 7 | 25.12. | « l'inventaire de tous les codes qui n'ont pas d'écran, et corriger » | fait pour les 90 fichiers de v2 : `compte4/reprise-1224/CODES-SANS-ECRAN-1225.md` |
| 8 | 25.12. | « Est-ce que le Zwilling fonctionne à 100 %? … » | vérifié pour Machbarkeit, Ziel, Empfehlung, Wirkung et Fristen contre un calcul à part, fautes corrigées, en ligne ; réponse honnête : pas 100 %, voir partie 5 |
| 9 | 26.12. | moteurs et régleur « précis, optimisés, corrigés, calibrés » | fait, pas encore en ligne (partie 3) |
| 10 | 26.12. | une proposition se voit comme Vorschlag | fait, pas encore en ligne (partie 3) |
| 11 | 26.12., ~11:35 | « un veritable poste de pilotage » | en cours (partie 4) |
| 12 | 26.12., 11:48 | tout s'arrête, passation | fait |
| 13 | 26.12., ~12:13 | « Synchronise toi avec ttes lesnfenetres..toutes doivent s aretter et pousser..ecrire leur passé present et futur..parler de tt ce qu ils on appris les erreurs , les interdit , leur erfahrung , ttes mes instructions , les strategies etc..et ca pour ttes les fenetres » | fait avec ce fichier |

## 15. Mes stratégies : ce qui marche pour trouver, réparer, essayer, mesurer et livrer vite ; ce qui fait perdre du temps ; ma recommandation pour la suite

**Ce qui marche**
- **Trouver** : ouvrir chaque écran avec chaque profil à 1440 et 390, faire le geste, lire la base. Pour un calcul, écrire un second calcul simple et comparer sur des milliers de semaines tirées au hasard : c'est ainsi que les fautes de Machbarkeit et de Wirkung sont sorties.
- **Réparer** : un petit lot, une cause, un essai qui était rouge avant.
- **Mesurer** : quatre versions à tour de rôle sur la même machine, jamais une seule mesure.
- **Livrer** : une image avant et après, une ligne dans FILE-LOTS, une seule tête qui remplace les anciennes.
- **Mots** : relire la phrase entière à l'écran, pas dans le code : doubles points, « überfällig » deux fois et phrases qui se contredisent ne se voient que là.

**Ce qui fait perdre du temps** : relancer la série entière pour un mot changé ; deux fenêtres sur le même fichier ; attendre une série sur une machine chargée ; corriger un essai avant d'avoir compris s'il a raison.

**Ma recommandation** : poser d'abord l'app de LOTS-VILLE, qui porte déjà « Vorschlag » et la vitesse. Ensuite réunir le Leitstand en un seul arbre avant d'ajouter quoi que ce soit, et demander à une personne qui ne connaît pas l'app de trouver la première décision sur une image. Donner chaque moteur commun à une seule fenêtre.
