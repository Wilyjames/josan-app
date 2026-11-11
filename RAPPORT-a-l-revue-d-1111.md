# RAPPORT — a/l-revue-d-1111 (A.l-revue-d, part D de la revue lib)

Poste : fautes de la revue lib (a/rev-lib-1111 @1af4f418fd, a/mod-lib-1111 @00b80abd40) et fautes routées par M1/M2,
part D = racine de `src/lib` s–z (sauf storage.js, startWache.js, woche.js) + `dispo/**`, `planung/**`, `navigation/**`,
`pflichten/**`, `reparatur/**`, `umzug/**`. Chef : A.chef-lib.
Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30). Aucune PR, aucune migration, aucun geste prod/staging.

## LOT 1 — a/rev-lib-1111 rejouée sur la part D (FAIT)

| id | fichier (part D) | origine dans rev-lib | ici |
|---|---|---|---|
| K7 virgule allemande dans les volumes du contrat | vertrag.js | 06d20bf6a (entier) | cherry-pick -x 94b08b31b, PUIS interrupteur `vertrag_komma` AUS (e8e08d829) |
| K8 échéance d'Unterweisung lue au jour, 30.02 refusé | unterweisung-stand.js | 06d20bf6a | 94b08b31b |
| P001-5 journal hors ligne : la trace part à la table ; un « oui » sur erreur ne se garde pas | verlauf.js, verlaufTabelle.js | bc952d43e (entier) | cherry-pick -x 4bb103413 |
| F28 `zeileNachLoeschung` exportée | schichtSpeicher.js | e6efc23d2 (entier) | cherry-pick -x 61b22f56f |
| P084-05 hors ligne, pas d'erreur S1 interne | verlauf.js | c5a22d9ef (entier) | cherry-pick -x ae7c61a18 |
| G7 taux à trois décimales réaffiché juste | tarifZahl.js | bced4c0ab (mixte) | repris à la main, fca74f66a |
| T10 Treffpunkt sans parenthèse orpheline, « ! » hors du lien | treffpunkt.js | 6d12f7208 (mixte) | fca74f66a |
| K2 jamais « -0 » | zahlEingabe.js | 0e5d89256 (mixte) | fca74f66a |
| P091-4 « 25:00-99:00 » / durée nulle : pas de Schicht sur la carte | schichtSpuren.js | f16130df5 (mixte) | fca74f66a |
| M4 heure impossible → `uhrzeit_format` | schichtVollstaendig.js | eafb57eed (mixte) | fca74f66a |
| L3 pastille « App aktualisiert » après rechargement de la Versionswache | versionsWache.js | 73ef1685f (mixte) | fca74f66a |

Des commits mixtes je n'ai pris QUE les fichiers de la part D ; leurs autres fichiers (format.js, lohn.js, arbzg.js, woche.js,
rechte*.js, maSuche.js, …) sont aux parts A, B, C et aux fenêtres nommées. Les bancs mixtes de l'audit
(g1-g7, t5-t12, k1-k6, p091-4, m1-m4, l1-l3) lisent ces autres fichiers : je ne les ai pas repris ; leurs cas de la part D sont
dans le banc NEUF `src/__tests__/l-revue-d-1111/rev-lib-part-d.test.js` (11 cas rouges sur la base, 21 verts après).
50c7f2a8f7 / 892281e1f8 (startWache.js) : pas à moi (A.l-horsligne), non pris.

### Décision tranchée (PROTOCOLE §5) — K7 derrière un interrupteur AUS
rev-lib livrait K7 sans interrupteur (« BON »). Lire « 86,5 » comme 86,5 au lieu du défaut du contrat change un Soll mensuel,
un droit à congés, un solde AZK : c'est un calcul de paie → interrupteur `vertrag_komma`, AUS par défaut
(`VITE_VERTRAG_KOMMA=an`, banc : `vertragKommaSetzen`). AUS = la lecture d'hier au caractère près (banc AUS et AN).
Fiche : docs/schalter/vertrag-komma.md. Les écrans écrivent des NOMBRES (App.jsx:14022, :19337) : la bascule ne bouge un
chiffre que si un texte à virgule est arrivé autrement (import) — à compter en prod avant de basculer (c'est A qui bascule).
Jugés SANS effet de paie (pas d'interrupteur) : G7 (affichage du champ de tarif : sans la correction, « 19.125 » émis se
réaffichait « 19125 »), K2 (affichage), P091-4 (la carte ; la paie comptait déjà 0), M4 (liste des lacunes d'une Schicht).

### Preuve ZahlFeld (1411cd0469, rev-components)
1411cd0469 ne touche que src/components/ZahlFeld.jsx ; zahlEingabe.js ne change que `zahlAnzeige` (« -0 » → « 0 »).
Les 12 bancs qui lisent ZahlFeld sont dans la série des lecteurs ci-dessous.

## Boîte du bus
- P051-F5 (src/lib/smart/startTag.js:122, de M1.r16b) : pas ma part (smart/** = A.l-revue-a). Transférée à A.l-revue-a
  (20261111T035616Z-A_l-revue-d-A_l-revue-a-ykbr), ack avec note. Non touchée.
- P025-F2 (smart/beifahrer.js, de M1.r15a) : retirée par M1.chef-routeurs (pas ma part), ack sans rien faire.
- P021-F5 part lib (= P061-2 = P031-F2, schichtVollstaendig.js:67, transférée par M1.chef-routeurs) : FAITE — c'est M4
  du lot 1 (fca74f66a). Banc du parcours 021 (a/parcours-021-1111 @9dbd1a85ac, .rouge) repris vert :
  src/__tests__/l-revue-d-1111/p021-f5-uhrzeit-unmoeglich.test.js. La part App.jsx:10203 est à A.u-app2, P021-F1 (planMerge.js) au Lot J.

## Défauts trouvés en revue (lot 2, en cours)
- D-1 (à router, NON corrigé ici) — `schreibfile.js` : au dernier souffle (`spuelen(null,{letzterAtem:true})`) le notaire ne
  dépose que les valeurs EN ATTENTE ; une valeur déjà EN VOL (retirée de `wartend` l.129, avant l'écriture) n'est déposée
  nulle part tant que `writeWeekZusammengefuehrt` relit la semaine (planung.js:954 `readWeek`, réseau) — le dépôt pré-réseau
  de `sSet` (storage.js:819) n'arrive qu'APRÈS cette relecture. Page fermée pendant la relecture = cellule perdue (même
  incident que S10, fenêtre plus étroite). La correction juste touche trois propriétaires (schreibfile.js : dire au notaire
  les valeurs en vol ; planung.js `vormerkenWeek` : ne pas déposer par-dessus un dépôt de `sSet` déjà fait, sinon
  `ausstandErledigt(key,json)` ne le retire plus ; App.jsx:2381 : passer le 3e argument). Déposer sans cette garde serait
  PIRE (une copie non fusionnée resterait en file). Envoyé au chef pour routage.

## Migrations
Aucune.

## Bancs (codes nus)
- `npx vitest run src/__tests__/l-revue-d-1111 src/__tests__/mod-lib-1111 src/__tests__/rev-lib-1111` : 0 (6 fichiers, 36 tests)
- le même banc neuf sur les sources de la base : 1 (11 rouges) — preuve « rouge avant »
- lecteurs des 11 fichiers touchés + ZahlFeld (`git grep -l`, 1 274 fichiers de banc, 3 commandes) : voir RENDU
- `npm run build` : voir RENDU
- Invariants : App.jsx 22520, styles.js 21440, roles.js 1901 (non touchés).

## POINT D'ARRÊT
Lot 1 poussé (tête : voir `git log -1`). En cours : revue en profondeur de la part D (schreib*, sitzung*, verlauf*, planung/**,
dispo/**), D-1 à router par le chef.
