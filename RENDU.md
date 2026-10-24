# RENDU · LOT t10 — TANK-RÜCKZAHLUNG & L'EXCEPTION DU TANKMANAGER

Branche `t10-tank-rueckzahlung`, depuis `v2-socle@71d168f34`. Campagne SIM5, 24.10.2026.

L'ORDRE DE WILFRID, mot pour mot : « quand il y a Schicht storniert, Ausfallschicht
(bezahlt & unbezahlt) usw… les Mitarbeiter sont sommés de rembourser l'argent du Tank. Mais
le Tankmanager peut accorder une exception si le Mitarbeiter est trotzdem allé au Schicht
parce qu'il ne savait pas. Mais l'exception est streng dokumentiert et vue par le
Geschäftsführung, Teamleiter, Einsatzleiter et QM-Manager. »

---

## CE QUI EXISTAIT DÉJÀ, ET QUI N'A PAS ÉTÉ RÉÉCRIT

La mesure du 24.10 (`origin/rendu-tank-rueckzahlung`) a renversé l'hypothèse du brief : la
créance de remboursement **existait déjà, et marchait**. `rueckzahlungsFaelle`
(`kraftstoff/logic.js:1616`, née du Wortlaut 23.07 (8)) relit le plan à l'adresse `schichtId`
de chaque Anfrage dont l'argent est parti — dès « angenommen » — et réclame la **totalité**
versée dès que la Schicht est Storniert, Ausfallschicht (les trois graphies), effacée, non
exécutée, ou que l'homme n'y est plus planifié. Son cycle `offen → erledigt` vit dans le
dépôt depuis la même date.

Donc : **(a) était déjà en place et n'a pas bougé d'un caractère.** La créance naît bien à
l'annulation d'une Schicht qui portait du Tankgeld, et le banc ① la mesure sur le vrai
chemin (50,00 € libérés, mercredi passé « Storniert », un cas à 50,00 €) pour qu'une
régression future rougisse ici.

Ce qui n'existait **nulle part**, c'était la sortie. Aucune porte du module n'écrivait
jamais autre chose que `"offen"` et `"erledigt"` ; le statut `"storniert"` que le filtre de
`rueckzahlungsFaelle` écarte était un champ mort, jamais écrit par personne. L'homme qui
s'était déplacé pour rien, parce que personne ne l'avait prévenu, devait rendre l'argent de
son carburant comme les autres.

---

## CE QUI EST LIVRÉ

### (b) L'exception, avec motif OBLIGATOIRE

`rueckzahlungAusnahmeGewaehren` — `kraftstoff/repository.js`, sœur de
`rueckzahlungAnfordern` et de `rueckzahlungErledigen`, même serrure de rôle
(`entscheidungsRechtFehler`, domaine `kraftstoff`), même verrou de mois clos (`monatsTor`),
même refus d'une Anfrage inconnue (S152-3 : sans elle on ne devine pas son mois, donc on ne
juge pas la clôture — on refuse).

Le motif est **Pflicht des deux côtés** : la boîte de l'écran le réclame (`pflicht: true`,
multiligne) et la porte le refuse absent, par l'idiome maison mot pour mot —
`if (!clean(grund)) throw new Error("Grund ist Pflicht")`. Un seul des deux ne suffirait
pas : un écran se contourne, une porte sans boîte livre un champ vide. C'est la leçon
« refus sans motif » de cette campagne appliquée au geste inverse : effacer de l'argent dû
sans dire pourquoi serait pire qu'un refus muet, puisque c'est **cette ligne-là** que la
Geschäftsführung relira six mois plus tard.

L'exception se pose **SUR** la créance (`rueckzahlungen[]`, `status:"ausnahme"`), jamais dans
une table voisine — la doctrine de la décision n°7 (une dette dérivée ne se duplique pas,
sinon la paie retient deux fois le même argent). Conséquence heureuse : le filtre `schon` de
`rueckzahlungsFaelle` (« tout statut sauf storniert ») absorbe ce troisième terminal **sans
une ligne de changement**. Le cas cesse d'être re-signalé parce qu'il est tranché, pas parce
qu'on l'a caché. Banc ①, second cas : une créance déjà réclamée est **reprise** — même
montant, même motif de créance — et aucune réclamation ne reste ouverte derrière une
exonération accordée.

### (c) Visible des QUATRE profils — lecture seule

**Deux droits, pas un.** C'est le cœur du choix.

- **DÉCIDER** reste le droit de l'argent : domaine `kraftstoff`, `[master, chefin,
  kraftstoff]`, inchangé. « Le **Tankmanager** peut accorder une exception. »
- **VOIR** est un domaine neuf, `kraftstoff_rueckzahlung_ausnahme`, standard `[master,
  chefin, teamleiter, einsatzleiter, qm, kraftstoff]` — les quatre profils que l'ordre nomme,
  plus celui qui décide. Un droit de lire dans la table des droits d'écriture : le choix et
  la raison de `berichte_lesen` (le tableau des Schreibrechte est la seule matrice que la
  Geschäftsführung règle à l'écran ; un second tableau pour un seul domaine serait une
  deuxième vérité). `unentziehbar` y protège master + chefin + teamleiter (Q9).

Les mettre tous les quatre dans la porte de décision aurait donné à quatre profils le
pouvoir d'effacer une créance, ce que l'ordre ne dit nulle part.

Le registre vit dans l'écran qui porte la créance — Kraftstoff › Leitstand ›
Rückzahlungen — parce qu'une décision se relit là où elle se prend. **Aucun bouton n'y est
posé, pour personne, pas même pour le Tankmanager** : l'exception se décide sur le cas,
au-dessus, et se **relit** ici. La section se rend même vide (compteur « (0) » et ligne de
doctrine), leçon du 06.09 : la promesse la plus lourde de cette section est négative, et une
absence ne se lit que dans une section présente.

**Une porte manquait.** Trois des quatre profils arrivaient déjà sur cet écran par la vue
`fuel` (chefin, teamleiter, qm). L'Einsatzleitung, non : l'ordre lui donnait un droit de
regard sur un écran qu'elle ne pouvait pas ouvrir. Elle y entre **en lecture**, exactement
comme le QM y est entré le 08.10 (« acces au anfrage de tank … LECTURE seule ») : la vue
s'ouvre, aucun domaine d'écriture ne bouge (`kraftstoff`, `tankbeleg_zuordnung` restent
fermés), les portes du dépôt refusent comme avant. Et c'est le profil le mieux placé pour
relire l'exception : le fait sur lequel elle repose — « il y est quand même allé parce qu'il
ne savait pas » — est un fait d'Einsatzleitung.

### (d) Trace par changement, Kennung déterministe, cloche aux destinataires

- **Verlauf** : `logEreignis({domaene:"kraftstoff", aktion:"rueckzahlung_ausnahme_gewaehrt",
  ref, vorher, nachher, grund, details})` — un **changement**, son avant (`"offen"` si une
  créance était ouverte, `null` sinon) et son après, le motif, le montant, l'Anfrage,
  l'auteur. Forme exacte de ses deux sœurs (n°158, Q7 : le montant EST la décision, il
  s'écrit avec).
- **Kennung déterministe (Gate Sweep I1)** : l'exception porte l'id de l'Anfrage qu'elle
  exonère — `ausnahme:<anfrageId>` — et s'écrit en UPSERT. `uid()` ne tient l'unicité que par
  une garde métier annexe (« Rückzahlung bereits angefordert ») qu'une quatrième porte posée
  un jour sans elle contournerait ; ici l'unicité ne dépend plus de personne. Banc ③ : deux
  appels d'affilée, une seule ligne.
- **Cloche** : aux quatre profils nommés, **un avis par destinataire** (`dispo:chefin`,
  `dispo:teamleiter`, `dispo:einsatzleiter`, `dispo:qm`) — un avis partagé se marquerait lu
  chez les trois autres au premier clic. `master` n'y est pas : `dispo:master` n'est l'adresse
  de personne dans ce code (`notifications/logic.js`), et son droit de lecture lui vient du
  standard du domaine. **Et à l'homme** : sur l'id de la créance
  (`ks-rueckzahlung:<anfrageId>`), donc **en remplacement** de l'avis `kritisch`
  « Kraftstoff zurückzahlen », et en `normal` — sans cela il garderait un avis critique lui
  réclamant un argent que la maison vient de lui laisser. Banc ④ le mesure dans les deux sens.

---

## FICHIERS

| fichier | nature |
|---|---|
| `src/modules/kraftstoff/rueckzahlungAusnahme.js` | **NEUF** — la règle, la Kennung, les deux droits, les quatre témoins, le registre |
| `src/modules/kraftstoff/__tests__/t10-die-ausnahme-des-tankmanagers.test.js` | **NEUF** — le banc du lot |
| `src/modules/kraftstoff/repository.js` | + la porte `rueckzahlungAusnahmeGewaehren` et son import |
| `src/modules/kraftstoff/hooks.js` | + la porte servie par `entscheidung` (elle porte le rôle au magasin) |
| `src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx` | + le bouton 🛡 (cas reconnu et créance ouverte), la boîte à motif, le registre |
| `src/lib/roles.js` | + le domaine de lecture ; + `"fuel"` en lecture pour l'Einsatzleitung |
| `src/i18n.auto.js` | 12 clés × 5 langues (fr, en, tr, pl, ro) |
| `src/lib/__tests__/qm1-das-fuenfzehnte-profil.test.js` | le compte de vues de l'Einsatzleitung : 33 → 34, **nommé** |

`src/legacy/App.jsx` et `styles.js` : **non touchés** (aucun jeton demandé, aucun besoin — la
vue `fuel` et l'onglet « Rückzahlungen » existaient). `lib/torwache.js` : non touché.
Digue wortlaut-444 : aucun `font-weight:900` littéral, aucune couleur en dur (les deux gardes
444 jouées, 20 verts). Aucun artefact fabriqué n'est commis.

### Le seul chiffre de banc modifié, et pourquoi ce n'est pas une remontée

`qm1-das-fuenfzehnte-profil.test.js` garde le compte de vues de chaque profil, et son
en-tête dit son intention : « une vue ajoutée **en silence**, sans passer par cette liste,
rougit aussi ». Il a rougi — il a fait son travail. La cause n'est pas un défaut : c'est un
gain ordonné le 24.10. Le compte passe donc à 34 avec sa raison écrite au-dessus, exactement
comme la ligne le fait déjà pour le passage 32 → 33 du §0 bis (« un GAIN, pas une perte »).
`SEIT_QM1` ne pouvait pas servir ici : cinq profils portent déjà `"fuel"` dans leur compte, et
l'en retirer pour tous les aurait fait rougir à leur tour.

---

## BANC — ROUGE D'ABORD, CHIFFRES DÉCLARÉS

`src/modules/kraftstoff/__tests__/t10-die-ausnahme-des-tankmanagers.test.js` — **six blocs,
onze bancs**, sur le chemin réel du module (pas de mock du journal ni des cloches) :

① le chemin (2) · ② les refus (4 : motif, droit, mois clos, Anfrage inconnue) ·
③ la Kennung déterministe (1) · ④ la cloche (2) · ⑤ le Verlauf (1) · ⑥ les deux droits (1).

Composition nommée : 61,63 € demandés → **50,00 € libérés** ; `2026-W36_0_2_0` (mercredi,
premier Kasten, première place) passe « Storniert » ; la créance vaut 50,00 € et l'exception
porte **ce même montant** — une exonération éteint la somme, elle ne la recalcule jamais.

```
rouge (sources de v2-socle, banc seul) : 11 échecs / 11
vert  (avec le lot)                    : 11 verts  / 11
```

Voisins joués (pas la suite entière — économie de Nutzung) : `messung-wortlaut-8-rueckzahlung`,
`agenten-bauD-rueckzahlung-und-felder`, `agenten-bau7-rueckwege-kraftstoff`,
`agenten-kraftstoff-spur`, `sim5-relecture-c-ecran-et-i18n`, `roles`,
`qm1-das-fuenfzehnte-profil`, `agenten-bau7-die-matrix-gewinnt-zwei-bereiche`,
`i18n.coverage`, `i18n.doublons`, `p3.coque`, `wortlaut-444-mitarbeiter`,
`wortlaut-444-dispo-uniformitaet` → joués ensemble : **14 fichiers, 0 rouge, 256 verts**
(le banc t10 compris). ESLint sur les sept fichiers touchés : 0.

---

## QUESTIONS (produit — pour Wilfrid, rien n'a été décidé à sa place)

1. **Une exception accordée par erreur n'a aujourd'hui aucun chemin de retour.**
   `rueckzahlungWiederOeffnen` refuse tout statut autre que `"erledigt"`
   (`repository.js:2166`) : une exonération posée sur la mauvaise ligne, ou sur un motif qui
   se révèle faux, ne se reprend donc pas. Je n'ai rien construit : qui peut révoquer une
   exception (le seul Tankmanager ? la Geschäftsführung ?) et la créance revient-elle
   `"offen"` ou faut-il la réclamer à neuf — ce sont des règles, pas du code, et l'ordre du
   24.10 n'en dit rien. C'est le seul vrai manque que je laisse derrière moi.

2. **La Geschäftsführung peut, aujourd'hui, accorder une exception** — pas par un choix de ce
   lot, mais parce que le domaine `kraftstoff` la porte depuis la décision du 08.08 (« elle ne
   pouvait pas répondre à une demande de carburant un jour où le Kraftstoff-Manager est
   absent »). L'ordre dit « **le Tankmanager** peut accorder une exception ». Faut-il, pour ce
   geste-là seulement, la retirer — c'est-à-dire séparer le pouvoir d'exonérer de celui de
   réclamer ? (Ce serait un domaine de décision à part, `[master, kraftstoff]`.)

3. **L'Einsatzleitung reçoit la vue `fuel` entière en lecture**, pour atteindre le registre —
   donc aussi les Anfragen, les Belege et les Konten, comme le QM depuis le 08.10. C'est le
   plus petit chemin qui n'ouvre aucune écriture. Si tu veux qu'elle ne voie **que** les
   exceptions, il faut une entrée de menu à elle, donc une écriture dans `App.jsx` (jeton de
   la coordinatrice) : dis-le et je le pose.

4. **Le sixième état, « nicht bestätigt »** (la Schicht non confirmée avant le
   Bestätigungs-Tor) ne réclame rien aujourd'hui, et je n'ai pas changé cela : le Bloc 17
   empêche déjà de créer une Anfrage sur une Schicht non confirmée, donc le cas ne devrait
   jamais survenir. Si tu veux qu'il réclame quand même — ceinture et bretelles — c'est un
   sixième `grund` dans `RUECKZAHLUNG_GRUND` et une branche de plus dans
   `rueckzahlungsFaelle`. Petit, mais c'est ta règle, pas la mienne.
