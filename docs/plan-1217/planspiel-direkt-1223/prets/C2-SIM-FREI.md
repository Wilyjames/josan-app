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

## Les gestes du quotidien : jouables en deux clics, avec ce qui en suit (23.12., soir)

Demande de COORD2, 17:06. Page : `taeglich.js` (nouveau), `spielen.js`, `teile/b9-sim.js`, `stil-zz8-taeglich.css`. Essai : `abnahme/test-49-taeglich.mjs`, 47/47 à 1440, 390 et 360.

Chemin : **clic 1 « Simulation »** (la page « Dieser Fall » s'ouvre, le bloc « Handgriffe im Alltag » est plus bas, il faut défiler), **clic 2 le geste**. La prochaine schicht et la personne sont déjà choisies. Le même groupe est en tête sous « Was wäre wenn? », « Handgriff ». La recherche le filtre aussi.

Pour chaque geste, « Was daraus folgt » montre : qui manque, heures, remplaçant, trajet, lit, coût, quoi faire. Un montant absent se dit « fehlt », jamais 0 €. Sans le droit : « Beträge sieht die Geschäftsführung ».

| Geste | 30 jours | Clics | Ce que l'écran montre | Ce qui manque |
|---|---:|---:|---|---|
| Schicht bestätigen | 345 | 2 | sans confirmation : personnes, heures en danger, remplaçants, trajet, lit, coût | rien |
| Plan-Kasten bearbeiten (repris 265, rendu 241) | 265 | 2 | aucune heure ne change ; heures, trajet, lit, coût de la schicht | rien : c'est la marque « j'y travaille », pas un acte de plan |
| Schicht auf „Durchgeführt“ setzen | 240 | 2 | heures sans facture tant que c'est ouvert, trajet, lit, coût | rien |
| Andere Person eintragen | 217 | 2 | qui sort, proposition pour la nouvelle personne, heures, trajet, lit, coût | choisir soi-même la nouvelle personne : le Zwilling propose, il n'y a pas de liste |
| Person einplanen | 187 | 2 | places vides, heures, proposition, trajet, lit, coût | pareil |
| Person aus der Schicht nehmen (177, et 116 lignes d'avis) | 177 | 2 | qui sort, heures, remplaçant, trajet, lit, coût | rien |
| Ist-Zeit eintragen | 132 | 2 | heures sans facture, trajet, lit, coût | l'écart plan / réel n'est pas joué |
| Kraftstoff anfragen | 97 | 2 | trajet et argent de la personne choisie | le montant est calculé, pas celui de la vraie demande |
| Kraftstoff-Anfrage annehmen | 90 | 2 | pareil, puis « il manque le Tankbeleg » | pareil |
| Anwesenheit qualifizieren | 80 | 2 | heures de la schicht, ce qui reste en suspens pour la paie | rien |
| Änderung auf andere Tage übertragen | 72 | 2 | autres schichten du chantier jusqu'à dimanche, heures ouvertes | choisir les jours un par un |
| Tankbeleg einreichen / zuordnen / prüfen / erinnern | 61 / 59 / 55 / 51 | 2 | aucune heure ; trajet et argent, l'étape suivante | le montant du vrai reçu |

**Trois mots du journal voulaient dire autre chose** (lu dans le code) :
- `plan_kasten_uebernommen` / `freigegeben` = case ouverte et enregistrée, puis refermée (`src/data/repositories/planung.js:1087-1113`). Pas une reprise de plan.
- `anfrage_eingereicht` / `angenommen` = demandes de **carburant** (`src/modules/kraftstoff/repository.js:655` et `:1392`).
- `schicht_empfaenger_geaendert` = une **autre personne** dans la ligne (`src/modules/einsatzsteuerung/personen.js:159`, `:233`), pas les destinataires d'un message.

Bon à savoir : si on retire une personne dont la place est obligatoire, toute la schicht compte comme ouverte. L'écran le dit.

## 331 ordres du Zwilling, un seul exécuté : pourquoi (23.12., soir)

L'ordre s'écrit tout seul quand quelqu'un ouvre « Mein Zwilling » (`src/lib/vernetzung/lauf.js:117`). Personne ne l'a demandé. Ensuite trois causes s'ajoutent :

1. **Pas de bouton « Ja »** : au niveau 2 (`vorschlag`) la carte n'offre que « Verwerfen » (`ZwillingAuftraege.jsx:58-59`), et le serveur n'accepte un Ja que depuis `wartet_ja` (`20261217120400_vernetzung_auftraege.sql:132`).
2. **Carte absente** de la vue « Fokus » de « Mein Zwilling » (montée seulement dans `MeinZwillingD1.jsx:64` et `:137`).
3. **Ligne illisible** : elle montrait « ma: 41 · dok: … ». On ne savait pas de qui il s'agit.

| Geste | nombre / exécutés | Cause propre | Où | Qui corrige |
|---|---:|---|---|---|
| st.feldAendern | 104 / 0 | aucun exécuteur, plafond 2 : seule une personne connaît la valeur. Un ordre par personne | `verwStamm.js:99`, `:124` | C2-BLOCKADEN (« Stammdaten öffnen ») ; le Büro saisit |
| st.wochenkontingent | 104 / 0 | pareil | `verwStamm.js:118`, `:142` | pareil |
| vw.nachweisAblauf.dokumentAnfordern | 94 / 0 | exécuteur présent, plafond 3, bloqué par la cause 1 | `verwVerwaltungDok.js:76` | C2-BLOCKADEN ; C2-PLAFONDS (part seul après 24 h) |
| vw.dokumentTypen.dokumentTypLoeschen | 11 / 0 | pareil, plafond 3 | `verwVerwaltungDok.js:87` | C2-BLOCKADEN |
| vw.nachweisAblauf.dokumentLoeschen | 10 / 0 | pareil, plafond 3 | `verwVerwaltungDok.js:83` | C2-BLOCKADEN ; C2-PLAFONDS |
| dok.archivieren | 4 / 0 | pareil, plafond 3 | `verwDokumente.js:40` | C2-BLOCKADEN |
| km.todo…organisationVorschlagen | 2 / 1 | le seul exécuté : exécuteur et retour existent | `kommReprise.js:101` | rien |
| qm.nachfassen | 2 / 0 | exécuteur présent, plafond 3 | `verwAudit.js:90` | C2-PLAFONDS |

**Fait par moi** : la cause 3. App `c2/sim-frei-1223`, `47c2ed794f0`, clé `zwilling:auftrag_klartext_1223` (AUS), fiche `docs/schalter/zwilling-auftrag-klartext-1223.md`, aucune migration. La ligne dit « Person: … · Dokument: …, gültig bis … · Stand: … ». Les noms se lisent à l'affichage, l'ordre garde ses seuls ids. Une pièce médicale ne dit pas son type. Pour `dok.archivieren` l'écran dit que l'entrée n'est pas nommée.
**Déjà fait par d'autres, clés AUS** (`c2/stufe4-1223`) : `zwilling:vorschlag_ja_1223`, `zwilling:selbst_aufraeumen_1223` (migration 20261223140000), `zwilling:plafonds_1223`. À poser et à allumer ensemble avec la mienne.
**Fusion essayée** avec `c2/stufe4-1223` : `ZwillingAuftraege.jsx` passe sans conflit, 54/54. Trois autres fichiers se touchent : `hand/fenster.js` (garder les deux côtés), `schalterManifest.json` (garder les deux côtés), `fichenIndex.json` (relancer `node scripts/zwilling-fichen-index.mjs`).
**Pas su** : l'état des 331 (combien « Vorschlag », combien « wartet »). Une lecture suffit : `select geste, status, stufe, count(*) from zwilling_auftraege where created_at > now() - interval '30 days' group by 1,2,3` (nom de la colonne de date à vérifier).

**Essais** : page test-25, 28-geldende, 38, 40, 42, 43, 44, 48 verts à 390 ; recette verte. App 2119 verts en UTC (Regler et vernetzung), carte et exécuteurs verts aussi en Berlin. Pas essayé dans la vraie app.
**Deux rouges qui ne viennent pas de moi** (pareils sur le bus sans mon lot) : `test-28` (bouton `uebS` introuvable) et `pruefen-direkt` « Letzte Lesung mit Datum » (77/78).

## V.1 : l'ancienne ville comparée, fonction par fonction (23.12., soir)

Méthode : tous les boutons, volets et onglets de l'ancienne ville sortis du code (`src/modules/planspiel1215`, 522 endroits, beaucoup de doublons), regroupés en 64 fonctions, puis cherchés dans le code de la page. **Lu dans le code, pas pressé un par un.**

Refait maintenant (`wie-frueher.js`, `test-50-wie-frueher` 14/14 à 1440, 390, 360) :

| Fonction | Où | Ce que le Chef voit |
|---|---|---|
| Andere Tage prüfen | « Was wäre wenn? », nouvelle Baustelle, sous le résultat | le même chantier à chaque autre jour de la semaine : équipe trouvée ou non, heures ouvertes en plus ailleurs, « Diesen Tag nehmen » |
| Was wäre, wenn? (argent du projet) | « Geld im Einzelnen », « Das Projekt dahinter » | sept champs, l'effet en euros tout de suite, l'écart au budget ; seulement avec le droit aux montants |

Encore absent :

| Fonction | Pourquoi | À qui |
|---|---|---|
| « Suche beenden / Weitersuchen » | la page borne elle-même la recherche et dit quand elle est incomplète ; pas de bouton pour l'arrêter | moi, si le Chef le veut |
| Bascule « Karte / Liste » triable pour toute la ville | l'Überblick et la recherche listent, mais sans tri par colonne | C2-UEBERBLICK |
| Rundgang der Prüfungen (essais E1 à R.6 rejoués) | outil de contrôle pour l'Administrator, reste dans le Steuerpult de l'app | COORD2 : le garder là, c'est mon choix |

V.1 reste « en partie » jusque-là.

## Choisir soi-même la personne, et les jours un par un (23.12., 17:43)

Demande de COORD2. Page : `selbst-waehlen.js` (nouveau), question « person » dans `rechner.js`, `spielen.js`, `taeglich.js`. Essai : `abnahme/test-51-selbst-waehlen.mjs`, 17/17 à 1440, 390, 360.

- **Champ « Wer soll es machen? »** sous « Person einplanen », « Andere Person eintragen », « Person aus der Schicht nehmen » et chaque absence dans une schicht. On tape un nom, on le touche. Sans choix, la proposition du Zwilling reste.
- **« Deine Wahl »** montre : oui ou non avec la raison (déjà ailleurs à la même heure, moins de 11 heures de repos, pas de Nachweis, bloqué), heures couvertes, ce que la personne a déjà cette semaine, trajet, lit, coût, quoi faire. Même un « non » montre toute la suite.
- C'est le même juge que pour les propositions : chacune des personnes de la Kartei reçoit une réponse, et un « non » a toujours une raison.
- **« Änderung auf andere Tage übertragen »** : chaque autre schicht du chantier se coche seule. Chacune a son oui ou non et dit qui y est aujourd'hui. En bas, tout ensemble : jours, heures, trajet, lit, coût. Deux jours choisis avec trop peu de repos : l'écran le dit.
- Rien n'est planifié ni envoyé.
- Limite : seulement jusqu'à dimanche, la page ne lit que cette semaine. Une personne absente de la Kartei du Wochenplan n'est pas trouvée, et l'écran le dit.

## FINI le 23.12. (18 h) : ce qui reste ouvert

Page : dernier lot 6d37f9260f7 (contient 98e36b234f2). App : `c2/sim-frei-1223` @ 47c2ed794f0. Tout est poussé.
Point de départ des places : l'acceptation de C2-PLAN-ABNAHME (`compte2/ABNAHME-SEITE-GEFROREN-1223.md`, 135 places sur 135). Je ne l'ai pas refaite, et je n'ai pas trouvé sur le bus sa liste bouton par bouton (« 934 boutons »).

- **Semaine suivante (Leitwerk, page)** : le côté app est prêt, `c2/stufe4-1223` @ e2fbae40ca0 (lu, pas essayé par moi). Le côté page n'a encore personne.
  - Forme : `Z_kern.naechste = { montag, sonntag, schichten, kern, grund }`. `kern` a toute la forme de `Z_kern`, avec `heute` = lundi suivant et `jetzt` réel. `rechner.js` ne change pas : `los({ kern: Z.naechste.kern, ma, bs })`.
  - À faire : un bouton « Nächste Woche » et cet appel, dans la page et dans le worker ; le choix d'une schicht de cette semaine dans `selbst-waehlen.js` et `taeglich.js`.
  - Les identifiants courts ne sont pas ceux de cette semaine : passer par `p` et `f`. `kern` null : montrer `grund` tel quel.
  - À prouver par un essai : quelqu'un qui travaille tard le dimanche et commence tôt le lundi doit recevoir « nein » (11 heures de repos).
- **5.5 (Fristen)** : attend la pose de `c2/anschluss-plan-1223` @ aee057f70b2 et de `c2/antworten-1223` @ 1b51af0d0f6 par COORD2.
- **V.1** reste « en partie » : « Suche beenden / Weitersuchen », pas commencé.
- **V.1** : liste triable pour toute la ville, pas commencée.
- **V.1** : Rundgang der Prüfungen, reste dans le Steuerpult de l'app.
- **4.5 et 4.8** : chez C2-SPERRE. **V.4** : chez C2-PROFILE13.
- **331 ordres** : leur état exact reste inconnu, la requête est plus haut. La carte lisible (`zwilling:auftrag_klartext_1223`) est éteinte tant que COORD2 ne l'allume pas.
- **Deux rouges d'avant mon lot** : `test-28` (`uebS`) et `pruefen-direkt` « Letzte Lesung mit Datum » à 390.
- **Jamais essayé dans la vraie app** : tout ce lot, page et carte.
- **Nom « Leitwerk »** : mes quatre fichiers `taeglich`, `wie-frueher`, `selbst-waehlen`, `spielen` ne disent « Planspiel » nulle part.
