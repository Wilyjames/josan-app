# ORDRE 1 (22.10, 23 h) — le réglage manuel de l'AZK par le Lohnmanager

Ordre de le propriétaire, 23 h, ses mots (CONSIGNES-SIM5.md:290-295, vérifié sur
`origin/sim5/kampagne` 92f40c023) : « le lohnmanager peut pouvoir einstellen
le Azk manuellement ». Répartition du coordinateur cloud (23 h 20) : une
LIGNE DE CORRECTION motivée, visible, journalisée au Verlauf, jamais
d'effacement de l'historique ; solde = Istzeiten + corrections ; le droit
est le mot de le propriétaire (torWache("lohn")) ; conçu Gate-Sweep-ready dès la
porte (leçon de sonderfall.aufheben).

## Ce qui est construit

- **La porte** : `src/modules/lohn/azk.js` — `azkKorrekturRepository`
  (seriellesRepository, magasin `state:azkkorrektur`, LISTE append-only,
  `wache: torWache("lohn")` en clair pour le sweep).
  - `korrigieren({maId, name, monat, bereich, stunden, grund, akteur})` :
    grund PFLICHT, mois clos refusé, |stunden| ≤ 744 et ≠ 0 (centième
    d'heure, h2 comme azkMonat), Verlauf `azk_korrektur_gesetzt`, cloche
    chez le Mitarbeiter (`typ: "azk_korrektur"`, ziel tab stunden).
  - `zuruecknehmen({id, grund, akteur})` : motivé AUSSI, la ligne est
    MARQUÉE (`zurueckgenommen = {grund, akteur, ts}`), jamais retirée ;
    seconde reprise refusée en toutes lettres ; Verlauf
    `azk_korrektur_zurueckgenommen`, cloche.
  - `azkKorrekturenFuer(alle, {maId, bereich})` : la coupe d'UN compte,
    reprises COMPRISES — c'est le lecteur qui les écarte du solde.
- **Le pli, UNE fois** : `nachweisMonat` (nachweis.js) étend l'AZK du mois
  (`azk.korrektur`, `neu = vormonat + aufbau − abbau + korrektur`) et le
  contrôle `azkKette` s'étend avec lui (il ne se tait pas). La chaîne
  (`azkVormonatAuto`), le journal (`azkJournalFuer`, mouvements
  `korrektur-zeile` avec date/heures/motif/auteur/davor/danach) et la série
  PDF (`nachweisReihe`) relisent le MÊME pli — panneau, journal, PDF et mois
  suivant ne peuvent pas diverger.
- **L'écran** : Lohn (automatisch) › Nachweis (NachweisTab.jsx) — panneau
  « AZK-Korrektur (Hand) » : pose (heures ± + grund, bouton
  `data-anker="lohn-nachweis-azk-korrektur"`), liste du mois avec statut
  (« zählt im Saldo » / « zurückgenommen »), reprise motivée par la boîte
  `frage()` (n°124). Le solde, le journal et la chaîne de l'écran relisent
  les corrections par `azkKorrekturenFuer`.
- **Verlauf** : `azk_korrektur_gesetzt` / `azk_korrektur_zurueckgenommen`
  dans AKTION_LABEL (k1676 ② vert) + i18n ×5.
- **FAKTEN / Gate Sweep** : deux fiches relevées de la source
  (kontrollen.mjs — motifs aux lignes vérifiées ±3), générateur 3 212
  gestes, `fehlendeFakten` vide ; registre `gate-sweep.json` réécrit PAR LE
  BANC : 679 portes, « rot » : 0, les trois portes azk au registre.

## Décisions (délégation du 22.10, 10 h 20 — les mots de le propriétaire ne couvrent pas)

1. **Mois clos refusé dans les DEUX sens** : le compte-temps nourrit la paie
   (gabarit maison « Der Monat … ist geschlossen. Monat wieder öffnen »).
2. **Borne ±744 h par ligne** (un mois n'a pas plus d'heures) — garde-fou de
   saisie, pas une règle de paie.
3. **La correction est une ligne PAR MOIS, signée** (+/−), pas un écrasement
   du solde : le Vormonat posé à la main (azkMerkSchreiben) reste ce qu'il
   est — les deux gestes coexistent, le journal les distingue
   (« korrektur » vs « korrektur-zeile »).
4. **Deux comptes, deux coupes** (n°143) : chaque ligne nomme son bereich
   (« buero » / « baustelle », défaut baustelle) ; la série PDF coupe par
   domaine, l'écran coupe par l'onglet actif.
5. **Reprise = marque, jamais effacement** (append-only, n°158) ; une ligne
   reprise reste lisible partout et ne compte plus nulle part.
6. **Double clic** : garde de contenu du train 4 (didem-19) — égalité
   ENTIÈRE dans la minute, reprises écartées → la porte rend la ligne déjà
   écrite (`wiederholung: true`) ; à plus d'une minute, deux lignes voulues.
   (D'abord « rot I1 » au sweep — le sweep avait raison, la garde est née
   d'un rouge, banc ③ter.)
7. **La fenêtre de la chaîne s'ouvre aussi sur les corrections**
   (azkStartMonat) : une correction posée sur un vieux mois sans Einsatz
   entre au journal et à la remontée.
8. **Continuité du journal** : les mouvements aufbau/abbau s'arrêtent AVANT
   les corrections du mois (`danach = saldo ± mouvement`), les
   korrektur-zeilen enchaînent dessus et le fil retombe sur `n.azk.neu` —
   aucun saut de solde entre deux lignes.
9. **Aucun droit nouveau** : torWache("lohn") existant — rien à écrire au
   journal de la coordination.
10. **Aucune migration** : `state:azkkorrektur` est une clé `app_state`
    comme tout `state:*`.

## Rouge d'abord / preuves

- rouge : `evidence/FEATURE-ISTZEITEN/azk-manuell/fix/rouge.txt`
  (« Cannot find module azk.js », 8 clauses rouges).
- vert : `evidence/FEATURE-ISTZEITEN/azk-manuell/fix/vert.txt` puis 9/9
  après ③ter (double clic).
- banc : `src/modules/lohn/__tests__/sim5-azk-manuelle-korrektur.test.js` —
  ① grund, ② torWache, ③/③ter append-only + double clic, ④ mois clos,
  ⑤ Verlauf + cloche, ⑥ solde + azkKette, ⑦ chaîne, ⑧ journal Bloc 12.

## Voisins mis à jour EN NOMMANT l'ordre (pas supprimés)

- **vt-lns (12 clauses, 5 fichiers) + ORAKEL.json / ORAKEL-LOHN.json** :
  rattrapage du PLANCHER (volet 4, Stichtag 22.10) — octobre porte la
  Lohnart 1006 (+125,10 NW02, +198,10 NW03), le critère §20 ① devient
  « imprimé (stdUndZulagen + mindest) = versé ». Commit `f01cc46de`.
  (Cause : l'arbre vt-lns n'était pas dans la boucle des voisins du
  volet 4 ; vérifié vert sur la base sim5/integration, rouge sur ma tête —
  donc à moi.)
- **k1676 ②** : `lohn_sonderfall_gesetzt/aufgehoben` manquaient à
  AKTION_LABEL (volet 4 aussi) — ajoutés + i18n ×5.

## Citations LAUF-4 tenues

nachweis.js : 52+/52− net-zéro, les 20 lignes citées (85…1350) vérifiées à
leur place. NachweisTab.jsx : 32 et 309 vérifiées ; le panneau et le
sous-composant vivent sous 309 (zone libre). azk.js, aktionen.js,
i18n.auto.js : non cités.

## ORDRE 2 / ORDRE 3

ORDRE 2 (ÜZ au-delà de 8 h) attend la preuve d'écran de la ligne Lohn — pas
touché. ORDRE 3 (pourcentages, 1 décimale tronquée) est la fonction unique
d'O4 — mes lecteurs se rebrancheront dessus APRÈS, jamais recopiée.
