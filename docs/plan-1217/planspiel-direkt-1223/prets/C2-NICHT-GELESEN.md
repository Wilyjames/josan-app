PRÊT · app_config pas lue : aucun automate n'écrit · c2/fix-app-config-ungelesen-1223 @ 0c42e57d161692585df71fbea52a003617962004 · base 95cbba9b7a7, contient 84bcfdff1c5 (COORD4)

## Suite du 23.12. après-midi (ordre COORD2 13:12)

**PRÊT · lot 1, D10 à D16, les maisons** · c2/planspiel-haeuser-zahlen-1223 @ 686f9cc203a2d85f1e6edbec387e5ba0f3973c60. Le nombre d'une pièce = les choses que sa phrase nomme, chacune une fois. La phrase les dit : « Jetzt: 2 Fahrzeuge und 1 Führerschein. Geprüft und gültig: 5 Führerscheine. » Règle à un seul endroit : `direkt/form/raumInhalt.js`. Vérifié pour les 22 maisons (`scripts/planspiel-direkt-1223/raeume-zahlen.mjs`) et lu dans l'app montée pour 6 maisons.
**PRÊT · lot 2, « Entfernung nicht gelesen » et « Kosten nicht gelesen »** · même branche @ 08eb541a181582f19111359a71a6371933b8598d, et trois fichiers de la page sur le bus : `seite/kosten.js`, `seite/nehmen.js`, `seite/teile/b9-sim.js` (page à reconstruire). L'ordre n'importe pas : sans le lot 2, la page dit « nicht gelesen » comme avant.
**La cause, en production (comptages seulement)** : la distance n'est pas « pas lue », elle n'existe pas. Aucune Baustelle n'a d'adresse, la table des distances est vide ; 88 personnes sur 104 ont une adresse de départ. Seules les Tankanfragen donnent des kilomètres. La page dit maintenant « Entfernung fehlt: für die Baustelle ist keine Adresse eingetragen ». **Pour C2-EINSTELLEN** : sans adresses des Baustellen, ni distance, ni temps de route, ni coût complet.
**Tests** : 6001 verts dans planspielFassung et planspiel1215 (2 rouges parce que les fichiers changeaient pendant la course ; rejoués, verts), puis 158/158 à Berlin.


**La cause** : quand `app_config` tombe, `schalterAn` répond « non » à tout. `ln:auf_kommando` et `dokument:nachfuehren_auf_kommando`, allumées en production, retiennent justement « Wochenplan (automatisch) ». Non lues, elles passaient pour éteintes, et l'automate écrivait au nom de la personne connectée.
**La réparation** : une seule porte, `src/lib/automatikTor.js`. Tant qu'aucune carte n'a été lue, aucun automate n'écrit ; il repart seul quand la carte arrive. Les clés déjà lues gardent leur valeur si une relecture tombe. Les gestes d'une personne passent toujours. Liste complète : `docs/plan-1217/AUTOMATIK-TOR-1223.md`.
**Derrière la porte** : toutes les sentinelles de la coque (Material, Fuhrpark, Kraftstoff, Abwesenheit, Unterkunft, Koordination, Übertrag), alertes d'échéance, types standard, dossiers, absences, photo hebdomadaire du Bilanz, bascule du Schwarzes Brett, Autopilote Ressourcen, bande du Zwilling, Kraftstoff, Fahrgemeinschaft, Statistik, Projektierung. `komm_autopilot` ne fait que lire côté navigateur : rien à retenir.
**Ce qui va plus loin que 84bcfdff1c5** : `planFolger.js` et `nachfuehrenAufKommando.js` restent ceux de COORD4. En plus, App.jsx relance le passage du plan dès que la carte arrive.

**Essai de C4-ABNAHME-3** (`ohne-schalter.mjs`) : avant 9 documents, 9 lignes au Verlauf, 5 lots de cloches ; après 0, 0, 0.
**503 au démarrage, retour, 503 pendant l'usage** (`scripts/automatik-tor-1223/app-config-503.mjs`, 14 écrans) : chefin, verwaltung, kraftstoff, lohn, einsatzleiter, unterkunft, material en 1440 ; chefin et mitarbeiter en 390. 0 document, 0 cloche, 0 ligne au Verlauf. Au retour, les 6 documents attendus naissent seuls, sans recharger.
**À savoir sur cet essai** : 2 démarrages de chefin sur 12 ont montré une écriture d'état isolée (`anschlag_lesungen`, puis `verwaltung`), jamais revue ensuite. Explication la plus probable : une écriture que l'ancienne page avait laissée sur l'appareil. Le mécanisme est prouvé (`HALTEN=1`), et les appels automatiques de ces deux écritures sont tous derrière la porte ; ces deux cas-là n'ont pas pu être rejoués.
**Tests** : 2763 fichiers voisins joués ; les rouges de ce lot sont corrigés, puis 238 fichiers touchés rejoués en UTC et Berlin. Restent 3 rouges qui ne viennent pas de ce lot (fichiers de planspielFassung et leitstandPremium) : `b6bis-wa-leser-garde`, `k713-1215`, `k436-gemeldet`.

**Production, comptages seulement, rien changé ni effacé** : les deux clés sont allumées depuis le 16.11.2026 au moins. Depuis, 7 documents portent « Wochenplan (automatisch) » : 4 LNW-INFRAGO le 12.12.2026 à 00:45, puis 2 Baustellen-Checklisten et 1 LNW-INFRAGO le 19.12.2026 à 15:34. Pour ceux du 19.12, c'est presque sûrement cette panne ; ceux du 12.12 peuvent avoir été commandés. Aucun lot de cloches anormal. **Le Chef décide de ce qu'on en fait.**

**Reste connu** : après une panne au démarrage, les automates repartent au plus 5 minutes après le retour (rythme de relecture d'`app_config`). Pendant la panne, le geste d'une personne écrit encore par l'ancien chemin, comme avant.

**Lot A, lectures tombées : FINI** · c2/direkt-gefallen-1223 @ e6786feab439691da8a616659638485339e59583 (sur 504e3d03fb2). Deux lectures muettes trouvées et corrigées : `rpc/tagesbericht_stand` et `rpc/planspiel_signale_zahlen` (ses nombres disaient déjà « nicht gelesen », la tête de page ne la nommait pas). Les 112 lectures coupées une par une à fc5d9900d3c : seule la seconde restait muette ; corrigée, puis rejouée seule : 0 muette, au premier temps comme au second. App montée au sha final, 1440 et 390 : 46/46. 885/885 en UTC et Berlin.

---

PRÊT · Teile `folgen` (ROH, VORG), `wochenwelt` (WO, KO, FUNKNAME), `signale` (SIGNALE) + `nichtGelesen.js` · c2/direkt-signale-1223 @ 0fbbeb5693f · égalité 3/3, monde plein et monde sans cas · 23 + 23 + 70 ms
PRÊT · la page dit « nicht gelesen » pour chaque partie manquante : `seite/abnahme/ausfall.mjs` 18/18 (1440), `ausfall-direkt.mjs` 10/10, `pruefen-direkt.mjs` 223/223 sur la page réunie du 23.12.
ANCIEN ÉTAT (voir Lot A en tête) · une lecture tombée n'est plus un zéro : `direkt/gefallen.js` · c2/direkt-gefallen-1223 @ 297cc70f8f4, sur h96b @ 95cbba9b7a7 · 881/881 en UTC et Berlin

**Épreuve dans l'app montée** (`ausfall-app.mjs`, 1440 et 390, clés fassung_1223 et v2_fahrzeug_kette_1223) : 34/34. Trois sources coupées pendant que la ville est ouverte : la page nomme la source, garde l'ancienne valeur, donne son heure, revient seule en 9 à 33 s. Deux coupées dès la première ouverture : « nicht gelesen », aucun 0 en haut de la page.
**Épreuve des lectures** (`ausfall-lesungen.mjs`) : les 111 lectures coupées une par une, 0 muette. Joué avant les deux dernières retouches (relance seule dans le même passage, `rest`), pas rejoué en entier depuis.
**La règle** : `frisch.js` (K7) garde les clés `app_state`, `gefallen.js` les tables et les fonctions serveur. Le Teil n'est pas livré, il est relu seul. Un voisin qui calculait au même moment recommence aussitôt, seul. Une fonction absente (404) est nommée sans rien retenir. Un droit retiré efface aussi l'ancienne valeur.
**Reste** : `zwilling_messung_lesen` tombée est nommée, mais le profil de la Leitung dit encore « keine bereit » au lieu de « 1 bereit », et `client_fehler_uebersicht` laisse un compte à 0 dans `stunde`. Cela vient des calculs de l'app, pas des Teile.
**Risque connu** : une fonction serveur qui échoue tout le temps garde sa partie sur l'ancienne valeur, ou absente, aussi longtemps qu'elle échoue.

**À poser par COORD2** : migration `20261223010000_planspiel_signale_zahlen_1223` (dans la branche, avec son inverse). Une fonction, lecture seule, réservée à Geschäftsführung et Administrator, qui rend des nombres seulement. Sans elle, les 117 signaux s'affichent, et leurs nombres disent « nicht gelesen ».
**Pourquoi** : le script se connectait avec chaque profil et lisait la base sans droits. Une session de l'app ne voit que sa propre Glocke et ses propres faits.
**Écarts voulus** : non lu = `null` (le script rendait 0) ; fait d'ensemble sans nombre = `null` ; Worker de l'app pour `folgen` ; l'essai sur une Schicht choisie à la main dans a8 disparaît, il ne livrait rien.
**Besoins** : AS (`appstand`), EIN (`eingang`). `signale` ne dépend de personne, ni de FILES ni de FAELLE.
**C2-ROUGES-SUITE** : votre branche porte `signale` d'avant 0fbbeb5693f (états « gesperrt » compris depuis) ; à reprendre.
**C2-PLAN-DESIGN, C2-PS-KONZEPT-ENTSCHEIDUNG-2** : dans `rest`, laisser passer `q.offen` et `S.offenGesamt` à `null`, et nommer dans `D2.ng` chaque partie non lue. La page ne remplit d'une forme vide que ce qui y est nommé.
**K7** : quand les Schalter ne sont pas lus, l'Autopilot dit encore « Er führt aus, was seine Stufe erlaubt ». À dire autrement.
**La règle, et ce que la page doit dire par livraison** : `NICHT-GELESEN-REGEL.md`.
**Pour prouver l'égalité d'un script sans navigateur** : `scripts/planspiel-direkt-1223/skript-bank.mjs` (joue `ausfuhr/*.js` tels quels et les Teile, même base inventée, vrais droits).
Tests : 18/18 du dossier ; 507 tests voisins (migrations, signale1216, propagation) verts en UTC et Berlin. Non essayé sur la vraie base.
