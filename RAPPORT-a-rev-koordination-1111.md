# RAPPORT — a/rev-koordination-1111 (poste n°31, M1.r31, propriétaire de `src/modules/koordination/**`)

## Reprise (11.11, 04:49Z) — tête trouvée 70719f19d1
Bancs rejoués à la tête, codes nus :
- `src/__tests__/rechte/rollen-inventar-wache.test.js` : 13/13, code 0
- `src/modules/koordination` + bancs koordination de `src/__tests__` : 91 fichiers, 1000 tests, code 0

## Lot 1 (wagon r31-1) — R6 relu et corrigé, 066-F3 vérifié
### R6 — `logic.js` (`berichtAnlageNachgereichtNotifs`)
- Trouvé à la relecture : la tête 70719f19d1 ne nommait plus de rôle (garde verte) mais RETIRAIT au Qualitätsmanagement
  la cloche de la pièce nachgereicht, qu'il reçoit en prod (train @ac82d59cc9 : `berichtLeser(schreibRechte).map(…)`,
  et `berichte_lesen` contient ce profil par défaut). Réduction de ce qu'un profil reçoit → interdit sans interrupteur.
- Corrigé (8a29e86ef) : la place lit le DROIT `berichte_lesen` (`berichtLeser` → `schreibRollen` de roles.js, appelée,
  non modifiée) ; aucun rôle nommé. L'alignement sur la cloche du rapport (décision du 07.10) est prêt derrière
  l'interrupteur `koordination:anhang_glocke_wie_bericht`, AUS par défaut → rien ne change en prod.
  Fiche : `docs/schalter/koordination-anhang-glocke-wie-bericht.md`.
- Pourquoi (PROTOCOLE §5) : « ce qui RÉDUIT ce qu'un profil voit … se livre derrière un interrupteur AUS ».
- Banc : `src/__tests__/rev-koordination-1111/r6-anhang-glocke-profil-fuer-profil.test.js` — chaque profil de
  `DROLE_LABEL` × (standard + `berichte_lesen` donné à chaque profil), AUS = liste de prod, EIN = cloche du rapport.
  Avant : code 1 (3 rouges sur 34). Après : code 0 (34/34).
- `scripts/rechte/rollen-inventar-bestand.json` et `src/lib/roles.js` : non touchés. Aucun droit manquant.

### 066-F3 — `components/GfCockpit.jsx:337`
- Déjà corrigée sur la branche (61c87d237) avec la ligne exacte du parcours (`npl.map((x) => ({ title, person, id }))`,
  l.356 garde le compte). Banc : `src/__tests__/rev-koordination-1111/f3-nicht-planbar-nennt-die-person.test.jsx`, vert.
- Le banc `.rouge` du parcours (`kompass-nicht-planbar-ohne-namen.rouge.test.js`, branche a/parcours-066-1111) n'est pas
  repris : son deuxième cas fige en dur la forme d'avant (`npl.length`) et resterait rouge par construction.

### Train
- `git merge origin/coord/train-ecrans-5` @ac82d59cc9 (train 29) → c022d94c5, sans conflit.

### Bancs du lot (codes nus, après fusion du train)
- R6 + mod-koordination-10 + rollen-inventar-wache : 3 fichiers, 49 tests, code 0
- koordination entier + bancs koordination/parcours-066 de `src/__tests__` + garde : 93 fichiers, 1048 tests, code 0
- 131 fichiers voisins (tout banc hors module qui lit `koordination/`) : 2304 tests, code 0
- eslint sur les fichiers touchés : code 0

## Migrations
Aucune.

## Interrupteurs (AUS par défaut)
- `koordination:loeschen_nur_poseur` (cc8a516515) — docs/schalter/koordination-loeschen-nur-poseur.md
- `koordination:anhang_glocke_wie_bericht` (8a29e86ef) — docs/schalter/koordination-anhang-glocke-wie-bericht.md

## Fautes hors périmètre (décrites dans src/__tests__/rev-koordination-1111/HORS-PERIMETRE.md)
X1 App.jsx:6078 · X2 todo/teamAufgabe.js:80 · X3 styles.js:12270 — routées sur le bus au lot 2 (voir plus bas).

## Lignes Co-Authored-By (règle §7, signalée par le chef)
Les commits 8a29e86ef et 2f9a3f353 (poussés) portent « Co-Authored-By: Claude <noreply@anthropic.com> » (sans
identifiant de modèle), comme les commits antérieurs de la branche. Laissés tels quels (aucune réécriture, aucun
force-push). Les commits suivants n'en portent plus.

## Lot 2 (wagon r31-2) — 2 fautes reçues traitées, 1 défaut trouvé, X1–X3 routées, revue des 4 écrans
### PR-gf-c-05 (reçue de M2.p-gf-c) — sous-tâches et pièces jointes : un geste par élément
- Obtenu : cocher / ajouter une sous-tâche / joindre une pièce envoyait la LISTE ENTIÈRE tenue par l'écran ; deux gestes
  partis du même instantané (deux clics avant relecture, deux onglets, GF + Teamleiter) se défaisaient sans erreur.
- Corrigé (87684009a) : l'écran envoie le geste (`aufgabeUnterKreuz`, `aufgabeUnterDazu`, `aufgabeDateiDazu`,
  schirmRegeln.js) ; `todoSpeichern` l'applique à la tâche RELUE (`unterGeste`, `dateienGeste`). La coche porte la valeur
  voulue (la même coche dans deux onglets reste cochée). La liste entière (formulaire) remplace toujours, comme avant.
  La pièce ajoutée par geste passe la même garde `anlagenVerbot` que la liste. repository.js : lignes REMPLACÉES, aucune
  ne bouge (citations de lignes de kontrollen.mjs intactes).
- Pourquoi : Wortlaut — la règle du module « ce que l'appelant ne nomme pas est conservé », par analogie avec
  `projekteRepository.aendern` (proposition de M2). Se compose avec le CAS de `lib/storage` : un geste rejoué après
  collision s'applique à la tâche relue, une liste rejouée l'écrasait.
- Banc : `src/__tests__/rev-koordination-1111/gf-c-05-geste-par-element.test.js` — avant code 1 (6 rouges sur 7), après code 0 (7/7).
  Le banc `.rouge` de M2 (`gf-c-05-koordination-unteraufgaben-liste.rouge.test.js`) joue la liste entière : il reste rouge
  par construction (la liste entière doit continuer à remplacer) ; non repris.

### F22b (reçue de A.q-f22b) — eslint
- `src/__tests__/szenario.10-teamleiter-gf.test.js:27` : `BETRIEBSREGELN_ROLLEN` importé, jamais lu → retiré de la ligne (ligne
  remplacée). `npx eslint --quiet` sur le fichier : code 0 (avant : 1 erreur). Code de banc : pas de banc vitest exigé.

### L2-1 (trouvé à la revue de BerichtLeser) — « Verknüpfen » depuis un écran périmé défaisait une réattribution
- Obtenu : `berichtAufgabeVerweis(b, ziel)` renvoyait titre, besitzerRolle, besitzerId de la tâche TELLE QUE L'ÉCRAN LA
  TIENT. GF confie la tâche à une autre Abteilung ; le Teamleiter (écran pas encore relu) rattache un rapport → la tâche
  revient à l'ancienne Abteilung, titre ramené, et la cloche « Aufgabe zugewiesen » sonne chez elle.
- Corrigé (f79d68bfd) : le renvoi ne nomme que l'id, refTabelle, refId (+ baustelle/sid du rapport). Les refus d'avant
  (sans titre, sans destinataire) restent. Rien de réduit : aucun profil ne perd une lecture ni un geste.
- Banc : `src/__tests__/rev-koordination-1111/l2-verknuepfen-veraltet.test.js` — avant code 1 (2/2 rouges), après code 0 (2/2).
  `d3-ein-einziger-bericht-leser` et `mod-koordination-1111-01` restent verts.

### X1–X3 routées (RENDU « FAUTE » sur le bus, banc .rouge dans le corps, vérifié rouge sans / vert avec la correction)
- X1 `src/legacy/App.jsx:6078` → A.u-app1 (20261111T090957Z-M1_r31-A_u-app1-ebtx)
- X2 `src/modules/todo/teamAufgabe.js:80` → M1.c-divers1 (20261111T091012Z-M1_r31-M1_c-divers1-0s29)
- X3 `src/styles.js:12270` → A.u-styles (20261111T091015Z-M1_r31-A_u-styles-hgov)
- Les bancs .rouge ne sont PAS committés ici (ils rougiraient le train) : chacun est dans le corps du message.

### Revue écran par écran (TeamleiterBereich, GfCockpit, Entscheidungsfeld, BerichtLeser)
- Fonction / collisions : gestes de liste → PR-gf-c-05 et L2-1 ci-dessus. ZuweisenBox (GF) et le formulaire Teamleiter
  portent leur `clientRequestId` (double envoi) ; Entscheidungsfeld garde `busy` sur ses 6 boutons ; BerichtLeser garde
  `laedt` (pièces) et `aufgabeLauf` (tâche née) ; pièces du rapport et statut passent par des portes par élément.
- Serveur : la koordination n'a AUCUN accès direct à la base (ni `.from(` ni `.rpc(`) : tout passe par `lib/storage`
  (clé versionnée, CAS, compte A). Pas de RLS / index / N+1 propres au module. Aucune requête ajoutée → pas de mesure de lenteur.
- CSS : sonde Playwright locale (vite 127.0.0.1, réseau coupé ailleurs), `?dev=dispo`, profils Teamleiter (koord,
  todosall, ziele, ueberwachung) et Geschäftsführung (gfcockpit, berichte, entscheidungen), 390×844 / 820×1180 / 1440×900 :
  21 mesures, défilement horizontal 0, élément qui dépasse le bord 0, cible < 32 px au téléphone 0, erreur de page 0.
- Observation sans correction : Entscheidungsfeld « Nachweis » montre la clé de source (`pflichtVorEinsatz`) en `ef-mono` —
  trace de preuve voulue (le Wortlaut demande qu'on dise d'où vient le fait), laissée telle quelle.

### Train
- `git merge origin/coord/train-ecrans-5` @b8f4157fed (TRAIN 30 en prod, INFO A 09:15Z) → 0764c8b42d, sans conflit ; build 0.

### Bancs du lot 2 (codes nus, à la tête fusionnée avec le train 30)
- gf-c-05-geste-par-element : avant code 1 (6/7 rouges), après code 0 (7/7)
- l2-verknuepfen-veraltet : avant code 1 (2/2 rouges), après code 0 (2/2)
- dossier rev-koordination-1111 + szenario.10 + d3-ein-einziger-bericht-leser + mod-koordination-01 : 9 fichiers, 103 tests, code 0
- tout banc qui lit `koordination` (258 fichiers hors .rouge) + rollen-inventar-wache : 259 fichiers, 4344 tests, code 0
- `npx eslint --quiet src/modules/koordination src/__tests__/rev-koordination-1111 src/__tests__/szenario.10-teamleiter-gf.test.js` : code 0
- `npm run build` : code 0

## POINT D'ARRÊT — FINI (11.11, poste n°31)
- Lot 1 (r31-1) et lot 2 (r31-2) rendus. Les 2 fautes reçues traitées et acquittées ; X1–X3 routées à leurs propriétaires.
- Revue des 4 écrans faite (fonction, serveur, lenteur, collisions, CSS 390/820/1440).
- Aucune migration. Aucun interrupteur nouveau (les deux du lot 1 restent AUS). Rien en cours.
- Ce qui reste hors de mes mains : X1 (A.u-app1), X2 (M1.c-divers1), X3 (A.u-styles).
