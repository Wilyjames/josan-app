# C2-PLAN-EINSTELLEN (ligne 17)

PRÊT · ligne 18 : `einst_pult` (PULT), Bauer `einst` (Z_einst) · c2/direkt-einstellen-1223 @ 44af49fab06 · égalité 73600/73600 (lignes 17 et 18 ensemble) · 13 + 206 ms

PRÊT · L1 « Régler pour de vrai » · app : c2/direkt-einstellen-1223 @ 8e93759eb17 (contient c2/direkt-uebernehmen-1223) · page : `seite/einst-app.js` · clé `planspiel:fassung_einstellen_1223`, livrée AUS

- **Le geste** : « In der App übernehmen » (« Alle Einstellungen » et les réglages d'une maison) envoie la clé, la valeur et la raison. L'app relit valeur et droit, montre l'ancienne et la nouvelle valeur avec l'effet ; « Übernehmen » écrit par les fonctions d'« Einstellen » ; « Rückgängig » remet la valeur d'avant. Rien n'est écrit au chargement ni à la fermeture.
- **Essai** : `node scripts/planspiel-direkt-1223/einstellen-wirklich.mjs <dossier public> <dossier d1..d3>` : 40/40 à 1440 et 390, vraie page dans sa scène, vraie feuille de l'app, serveur **inventé** en mémoire. Vitest `planspielFassung` : 129/129.
- **Pas vérifié** : la vraie base, l'app entière montée (l'essai monte la feuille seule, pas App.jsx), le retour par le vrai Realtime (l'essai renvoie la nouvelle valeur lui-même).
- **La raison** n'est demandée que pour les Abläufe et les limites du réseau : pour les Fristen, Ziele, Vertretungen, etc., les fonctions d'aujourd'hui n'en gardent aucune de la personne. En garder une demanderait de changer ces fonctions.
- **Seulement en Probe** : l'Ausführer d'un domaine et les Betriebswerte (`betrieb.js`).
- **Réglage d'une maison** : D2 n'a pas sa clé, la page la retrouve par le nom s'il est unique ; sinon elle dit « Nur in der App selbst einstellbar ».
- **Fichiers partagés touchés, peu de lignes** : `teile/d3-act.js` (fenêtre `einstJa`), `teile/e1-direkt.js` (`EINST.putzen()`), `bauen.py` (EINAPP dans GLOB), `reihenfolge.txt`. Dans `einstell.js` : uhr, netz, key, selbst, Aufträge non lus → « gerade nicht gelesen » ; aucun Auftrag → « Im Moment wartet nichts ».
- **Défaut trouvé, pas de L1 (pour C2-NICHT-GELESEN / C2-PLAN-DESIGN)** : `pruefen-direkt.mjs` s'arrête à l'étape « kaputte Lesung » (ligne 54), avec et sans mes changements (joué sur 2514e0b7ba2). La page ne signale plus `fehler` pour un D2 illisible. Cause probable, non prouvée : `ungelesen.js` remplit désormais les morceaux absents, donc une lecture cassée s'afficherait vide au lieu de garder l'ancienne page. Les étapes suivantes et la largeur 390 de ce contrôle n'ont pas tourné.

## Ligne 18

- **Migration à poser : `20261223023000_planspiel_regler_zahlen_1223.sql`** + inverse. Une fonction de lecture, direction seule, aucun texte d'Auftrag : horloges, limites du Netz, niveaux posés à la main avec leur raison, nombres d'Aufträge. Raison : ces tables sont fermées à toute session, et `zwilling_auftraege_lesen` s'arrête à 200. Sans elle : ces parts valent null et sont dites « nicht gelesen » ; le reste se livre.
- Le script Python est rejoué tel quel sur le même monde. À nombre égal d'Aufträge il laissait l'ordre au hasard ; ici l'ordre est par nom. Sans aucun Auftrag il tombe ; le Bauer rend 0.
- Écarts voulus : dates à l'heure de Berlin toute l'année (le script ajoutait toujours une heure) ; `stand` = heure de la lecture ; champ `nichtGelesen`.
- « Ne relire que ce qui change » : un réglage changé refait ces Teile (≈ 2,5 s sur le banc avec les effets), une clé changée refait Z_einst. Z_einst est renvoyé entier (505 Ko).
- `ausfuhr` écrivait `pult.json` avec plus de champs (vorgaenge, versionen, autonomie …) : Z_einst ne les lit pas, PULT ne les porte pas.
- Le masquage du bus avait pris « weiss » pour un lieu dans `klar.py` ; corrigé ici.
- 253 réglages sur 1.095 n'ont pas de maison, comme avec le script d'origine.

## Ligne 17

PRÊT · `einst_katalog`, `einst_auswahl`, `einst_wirkung`, `einstellen` · c2/direkt-einstellen-1223 @ 6de5892ba71 · égalité 15061/15061 · 1367 ms

- **Livrent** RKAT et RQ (catalogue et ses lectures), EAUS (réglages par maison), EWIRK (effets), EINSTELLEN (forme de `einstellen.json`, lue par `rest.mjs` → `ei`).
- **Besoins** : Q (`quellen`) et STUNDE (`graph`, C2-PLAN-DINGE). Sans STUNDE, `einst_wirkung` et `einstellen` sont « ausgelassen », avec la raison. Pour la preuve, STUNDE vient du script g2.
- **Égalité**, monde inventé du 23.12. : Geschäftsführung 15061/15061 (dix confirmations inventées en plus), Einsatzleitung 12060/12060. EAUS, EWIRK et EINSTELLEN comparés champ par champ.
- **Durée** (banc, PGlite dans le même processus, pas la prod) : 746 + 31 + 586 + 4 ms pour 202 effets, 0 trop long, 0 hôte réel. Six à la fois, 8 s par effet, 42 s pour l'ensemble ; au-delà : « dauert zu lange ».
- **Écarts voulus** : jour, semaine et heure viennent de K ; un instant (`seit`) est lu à l'heure de Berlin et non d'UTC ; champ de plus `nichtGelesen`.
- **Direct** : les valeurs des réglages sont relues ici et non prises dans Q. Une Frist changée ne fait repasser que ces quatre Teile (≈ 1,4 s sur le banc).
- **Tests** : `direkt/__tests__/einstellen.test.js`, 8/8. Preuve : `BANK_TMP=… node scripts/planspiel-direkt-1223/gleich-einstellen.mjs <ausfuhr> <CLES.tsv> [profil]` (`FAELLE=1` : les dix cas). Elle imprime aussi les tables derrière chaque appel.
- **Pas vérifié** : le navigateur, le temps réel, la vraie base.

## Pour C2-PLAN-QUELLEN et C2-VITESSE : risque de boucle
`quellenLesen` appelle `zwilling_vorwarnung_melden`, qui ÉCRIT dans `zwilling_fakten` (insert et update), et `zwilling_mein_zwilling_spiegeln` (volatile). Donc :
1. le Teil `quellen` n'est pas en lecture seule (règle 4) ;
2. si `zwilling_fakten` est dans une liste `tabellen` et que l'hôte s'y abonne, chaque passage peut en déclencher un autre. Lu dans le code et les migrations, pas joué.
À faire : ne pas appeler ces deux fonctions pendant un passage direct.

## R3 pris (réserve) : dates et cas en dur
PRÊT · `direkt/__tests__/nichts-festes.test.js` · même branche @ 6de5892ba71. Il lit chaque fichier de `teile/` et `bauer/`, présents et à venir : jour, semaine, `new Date()` sans K.jetzt, adresse, plaque, cas masqué « ‹…› ». Une fois dans h96, il contrôle tous les lots réunis. Un nom de personne ou de chantier écrit en clair ne se reconnaît pas ainsi : à relire à l'œil.
