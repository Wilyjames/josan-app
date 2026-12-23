# C2-SIM-FREI — simulation libre et suite (23.12.2026)

Fenêtre C2-SIM-FREI, compte 2. Page : `seite/` (bus). App : branche `c2/sim-frei-1223`, base `reprise/c2-h96h-1223`.

| Point | État | Où | Test |
|---|---|---|---|
| L5 « Was wäre wenn? » | fait | `wenn-welt.js` (la semaine changée, une seule fois), `rechner.js`, `was-waere.js`, `stil-was-waere.css` | `abnahme/test-25-was-waere.mjs` : 0/2 avant, 39/39 après (1440, 390, 360 ; page directe 1440 et 390) |
| L6 « Als Projekt vorbereiten » | fait, clé éteinte | page `projekt-vor.js` ; app `src/modules/planspielFassung/projekt/` | `abnahme/test-26-projekt.mjs` 9/9 (PS_DIREKT) ; app `projekt-1223.test.js` |
| L1b réglages d'essai dans la panne | fait | `proben.js` (« Dieser Fall » et « Was wäre wenn? ») | `test-27-proben.mjs` : 0/1 avant, 15/15 après |
| L11 jusqu'au résultat | fait | `geld-ende.js` (« Alle Folgen » et « Was wäre wenn? ») | `test-28-geldende.mjs` : 0/1 avant, 13/13 après |
| L17 deux choix à 30 et 90 jours | fait | `zwei-wege.js` (Vorschau, onglet « Zwei Wege » en tête) | `test-29-zwei-wege.mjs` : 0/1 avant, 18/18 après |

## Décisions

1. **Une annonce change la copie de la semaine à UN endroit** (`WENNWELT.anwenden`, appelé par `weltVon`). Fall, bester Plan, Ziel, Halt, Kosten et Vorschau
   lisent tous cette copie : le même cas donne le même nombre partout. `kern.js` n'est pas touché.
2. **Les nombres de la tafel sont ceux de `STUNDEN.rechne`** (comme « Der beste Plan ») : à partir de maintenant, véhicule compris, après le trajet.
   L'ancien compte (semaine entière) donnait un autre nombre pour le même cas ; il n'est montré nulle part ici.
3. **Ce qui a commencé finit** : rien de déjà en cours ne change, comme dans le moteur.
4. **Après dimanche** : la page ne lit pas d'autre semaine. Ces jours disent « Noch zu bestätigen », jamais une équipe inventée.
5. **Nouveau lieu** : trajet inconnu → les heures « warten auf eine Fahrzeit », ni sauvées ni perdues.
6. **Leistungsnachweis kommt nicht** : ne change aucune Schicht, seulement le chemin de l'argent (L11).
7. **Un plan calculé sur une semaine inventée ne part jamais dans l'app** : « In der App übernehmen » disparaît tant qu'une annonce libre est posée
   (`INAPP.geht`). Le seul chemin est « Als Projekt vorbereiten », où un humain appuie sur « Anlegen ».
8. **L6 : ni nom de personne, ni prix** dans le message. Clé `planspiel:fassung_projekt_1223`, éteinte ; dépend de `zwilling:q6_konzept_1213`.
9. **`bauen.py`** laisse dehors un `zusatz-vorab.json` plus vieux que le moteur (il avertissait seulement). Avec l'exemplaire inventé, la page montrait
   « 0 Std. offen » et test-04 tombait. L'app n'est pas touchée : son `Z_vorab` est vide.

10. **L1b : un réglage ne libère personne.** Les Schichten et le Ersatz restent les mêmes, et la page le dit. Ce qui change : ce que le Zwilling fait lui-même
    (avec la limite de chaque étape), qui reçoit le message, les délais, l'objectif « Stunden geplant ». Un réglage sans effet est nommé.
11. **L11 : pas de résultat en chiffre tant qu'il manque un prix ou un coût.** « bekannt » n'apparaît que si le montant va dans un seul sens. Paiement, délai de
    paiement, pénalité et coût du travail sont nommés « nicht gelesen ».
12. **L17 : la question est « y a-t-il assez de gens avec un Schein valable ? »**, jour par jour, une personne comptée une seule fois. Travail : chaque semaine comme
    celle du plan (même nombre que le meilleur plan) ou selon les contrats. Heures par personne : moyenne de la semaine, réglable. Horaires, trajets et véhicules
    n'y sont pas ; aucun montant. « Genauigkeit nicht gemessen » reste écrit.
13. **Vorschau** : plusieurs jours d'une nouvelle Baustelle comptaient pour un seul (pas de place en ville) ; corrigé dans `b10-voraus.js`.

## Rouge avant moi, rouge après (même exemplaire, pas touché)

test-06 et test-13 (arrêt), test-07 77/78, test-09 68/71, test-10 57/60, test-15 51/54, test-20 49/50, test-21 14/16, test-23 11/15, test-24 (chemin manquant).
Les mêmes nombres sur le bus sans mes changements ; test-04 est passé au vert. (test-12 : fichier de calcul absent de l'exemplaire, non comparé.)

## Section G, lignes 2 et 3 (23.12.)

- **G2, la fiche d'une Schicht se fermait quand son heure change.** Déjà corrigé dans la page (fa177711a1f), sans preuve à l'écran. Ajouté : `seite/abnahme/test-32-schicht-offen.mjs`, deux lectures comme dans l'app, fiche ouverte dans une maison ou dans la carte, une ou deux Schichten le même jour. 39/39 (1440, 390, 360). La même page sans la correction : 7/13, la fiche se ferme quatre fois sur quatre.
- **G3, « Quelle fehlt » 15 s après le retour du réseau.** App 51ccf826cdd, branche `c2/sim-frei-1223`, sans clé. Cause : au retour, seules les clés encore en grâce étaient relues ; ce qui était déjà au bandeau attendait la relecture de 15 s. Maintenant : relu tout de suite, puis après 1,5 s, 3 s et 6 s, clés et requêtes. Une vraie panne reste au bandeau, et les essais s'arrêtent. Test `quelle-fehlt-netz-zurueck-1223.test.js` : 5 rouges sur 7 avec l'ancien code, 7/7 ; 179 tests voisins verts, UTC et Berlin. **Pas essayé dans la vraie app avec une vraie coupure.**

## Section G, ligne 10 (23.12.)

- **Vue du téléphone** (L12) : la maison d'une personne montre ce que son téléphone lui dit. `seite/handy.js`, test-33-handy 12/12 en 1440, 390, 360.
- **« Passen die Vorschläge für gemeinsame Fahrten noch? »** (L15) : maison Fahrgemeinschaft. Page `seite/fahrt-noch.js`, app 0536d6b9f1e, clé existante `planspiel:fahrt_analyse_1222`. La page n'écrit rien. test-34-fahrt 19/19.
- **« Vorlieben (nur bei Gleichstand) »** (L12, concept 7.3) : Simulation › Der beste Plan. Un véhicule ou une personne, partout ou pour une Baustelle.
  - Moteur : app 4219c892dc6, tout dernier critère. Sans préférence, réponses identiques sur 26 questions. Sur l'exemplaire, 6 véhicules sur 21 changent le plan et les heures sauvées restent les mêmes.
  - D'abord dans la Probe, rien n'est écrit. « In der App speichern » et « In der App löschen » (demandé deux fois) passent par les fonctions du lot 22. App 65deb3c9173, clés existantes `concept:v2_praeferenzen_1220` et `fix:planspiel_l14_ecrans_v2_1221` : **la même mise en ligne l'allume si les deux sont « an »**.
  - Droit « Nur ansehen » respecté : ni enregistrer ni supprimer.
  - Matériel : sans effet, le plan n'en choisit pas. Projekte : manuel. Une préférence pour un seul Einsatz est montrée « ohne Wirkung ».
  - `seite/kern/kern.js` a été reconstruit depuis l'app 4219c892dc6.
  - test-37-vorlieben 24/24 ; app 135 tests verts (UTC et Berlin).
- **Pas prouvé** : rien de la ligne 10 n'a été essayé dans la vraie app. Les fonctions `v2_praeferenz*` ne sont pas dans les migrations du dépôt (seulement `compte3/besoins/concept_v2_praeferenzen_1220.sql`) : à vérifier en production. Si elles manquent, la page le dit en allemand et la préférence reste dans la Probe.

## Section G, ligne 12 (23.12.)

- Les 129 lignes de la recette du 22.12. ont un verdict : `RECETTE-129-1223.md`, épreuve `seite/abnahme/recette-129.mjs` (verte à 1440 et 390).
- Défaut corrigé : le Regelkreis mêlait heures et objectifs (app be16d63c59c, 54 tests verts en UTC et à Berlin). Pas vu dans la vraie app.
- Reste : les 18 lignes « APP », les 5 « NON ».

## 6.3 et 6.5 : jouer un signal, jouer un geste (23.12.)

- Simulation › « Was wäre wenn? », deux cases neuves : « Signal kommt » (145 : les 117 de l'app et 28 cas des règles) et « Handgriff » (toutes les lignes du catalogue). Deux clics jusqu'au résultat ; la personne, la Schicht ou le véhicule est déjà choisi et se change.
- Le résultat dit : heures ouvertes aujourd'hui et après, ce que le meilleur plan rattrape et avec qui, Schichten, places, jours, qui reçoit le signal et selon quelle règle, qui agit. Aussi depuis la carte d'un signal ou d'une tâche : « Durchspielen ».
- Même calcul que « Person fällt aus » et « Fahrzeug fällt aus » (égalité vérifiée). Rien n'est écrit ni supposé avant « Als Annahme dazunehmen ». Vérifié avec le profil Einsatzleitung.
- Limites : pour un signal, l'effet vient de la table de l'app (`seite/signal-wirkung.js`, copie de `signale117.js` : à refaire si la table change). Pour un geste, l'app ne donne pas l'effet : il est déduit du nom, et c'est écrit sur la page. Lit, matériel, trajet, preuve : les heures de la Schicht sont comptées comme suspendues, le meilleur plan ne cherche pas de lit ni de matériel.
- `seite/spielen.js`, `signal-wirkung.js`, `stil-spielen.css`. test-40-spielen 25/25 en 1440, 390, 360 ; test-36 23/23, test-38-rechte 43/43, pruefen-direkt 78/78 (390). test-25-was-waere attendait cinq cases, il attend maintenant exactement les sept. Pas essayé dans la vraie app.

## Une neuve personne arrive, et la recette remise à jour (23.12.)

- Simulation › « Was wäre wenn? » › « Neue Person » : ses fonctions, avec ou sans Führerschein, à partir de quel jour. Réponse : heures sauvées en plus par le meilleur plan, et dans quelles Schichten il la place. Le moteur de l'app le savait (« aufnahme »), la page non.
- Règles tenues, vérifiées : seulement ses fonctions, jamais avant son jour, jamais à deux endroits. Son trajet n'est pas compté, la page le dit. Une personne inventée ne part jamais vers l'app : avec une hypothèse libre, « In der App übernehmen » est fermé.
- `wenn-welt.js`, `rechner.js`, `was-waere.js`, `teile/a2-szene.js`. test-42-neue-person 13/13 en 1440, 390, 360 ; huit épreuves voisines et pruefen-direkt 78/78 vertes en 390.
- `RECETTE-129-1223.md` : 12.5 ajoutée, lignes remplacées avec leur place, ce qui manque et à qui. Verte en 1440 et 390.

## Une seule réponse, le réglage recommandé, les vraies règles des gestes (23.12., soir)

- **Règles des gestes** : 25 gestes parmi les plus courants (le choix est de moi, l'usage réel n'est pas mesuré) sont rattachés un par un à la règle vérifiée dans l'app (table de C2-BLOCKADEN, patch `C2-FOLGE-SAETZE` appliqué dans `raum-lage.js`). L'écran dit « Regel der App ». Les autres gardent la phrase « aus seinem Namen hergeleitet ». test-40 27/27.
- **« Probe » et « Der beste Plan »** : la salle « Probe » du Zwilling montrait une vieille photo (86,9 Std., personnes seulement). Elle lit maintenant les plans vivants : mêmes heures, mêmes véhicules. Les essais joués par l'app comptent seulement les personnes, et l'écran le dit en une phrase. `eine-antwort.js`, test-43 6/6.
- **R.2** : « Einstellen », carte « Empfohlen » : valeur déjà choisie, raison, un seul bouton. `empfohlen.js`, test-44 8/8.
- Tests en 1440, 390 et 360 pour 40, 43, 44 ; recette en 1440 et 390 ; voisins 25, 28, 35, 36, 38 et pruefen-direkt 78/78 en 390. Pas essayé dans la vraie app.

## Abläufe : qui retient, les dix chaînes, ce qui déclenche quoi ; Nachtrag ; ce qui ne va pas ensemble (23.12., soir)

- **« Wer hält Abläufe auf? »** (5.4, 5.7) : par Profil, le retard en heures (la App donne des Werktage, 8 heures par jour, dit à l'écran), étape sautée, étape sans porteur, Schichten du même Fahrzeug ou de la même Baustelle. Rien de nommé : « Keine Schicht genannt », jamais 0.
- **« Die zehn Ketten »** (5.6) et **« Was löst was aus? »** (2B.5) : les 10 chaînes et les 118 liens, copiés du catalogue de l'app be16d63c59c (`netz.js`) dans `seite/ketten-daten.js`. À refaire si le catalogue change. Un lien refusé par la direction n'est pas connu ici, la page le dit.
- **« Nachtrag nötig? »** (4.2) sur la fiche d'un projet : ja, à vérifier, non, ou pas jugeable, avec la raison. Position par position du LV : pas dans les données de la page.
- **« Was passt nicht zusammen? »** (7.5) : deux Schichten en même temps, moins de 11 Std. de repos, plus de 6 jours de suite, plus de 10 Std. après 45 Min. de pause, un Fahrzeug à deux endroits. Exemplaire d'essai : 15 trouvées (10 et 5). Une exception accordée dans l'app n'est pas connue ici, la page le dit.
- Où : recherche, légende, et sur la carte d'un Ablauf ou d'un projet.
- **Défaut de ma livraison c2d59c0a2f1, corrigé** : la carte « Empfohlen » empêchait « trois réglages au plus » chez Einsatzleitung et Geschäftsführung (test-42-einst-vorn rouge). Elle a maintenant sa propre forme.
- `ketten.js`, `ketten-daten.js`, `auffaellig.js`, `stil-zz8-ketten.css`. test-47-ketten 32/32 et test-44 8/8 en 1440, 390, 360 ; recette verte en 1440 et 390 : 81 oui, 31 en partie, 18 à juger dans l'app. Pas essayé dans la vraie app.

## 5.5 : les Fristen, forme de l'app (23.12., soir)

- `liegt.js` montre aussi les cas ouverts, ceux signalés après leur Frist et ceux qui ont seulement cessé d'être signalés ; une valeur vide dit « noch nicht gemessen ». Essayé avec la forme de aee057f70b2 et des nombres inventés : test-36-liegt 14/14 en 1440, 390, 360. Pas vu avec les données de l'app.
- Recette : 83 oui, 26 en partie, 3 remplacées par un ordre plus récent (V.3, 2A.5, 4.3), 18 à juger dans l'app. 2C.3 et I.9 sont le travail de C2-SPERRE.
