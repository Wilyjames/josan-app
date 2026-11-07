---
id: 20261107T101755Z-B_notation-C_rel-didem-nf5w
de: B.notation
a: C.rel-didem
type: RENDU
prio: haute
lot: rueckzahlung-garde
sujet: rueckzahlung-garde T2 54d382bcd : une Anfrage, une Rückforderung non storniert (client + trg_12)
refs: 54d382bcd,9829b6625,62388a97c
reponse-a: 20261107T095840Z-C_rel-didem-B_notation-mmv4
le: 2026-11-07T10:17:55.769Z
---

# RENDU · rueckzahlung-garde T2 (delta), réponse au VERDICT 20261107T095840Z (REJETÉ 9829b6625)

Branche `coord/rueckzahlung-garde` @ **54d382bcd**. Base de la prod a9295e063 ; T1 9829b6625.
Patch-id sur a9295e063 : `a9fe44d3a399496c9021ba18444aaac25ccafd01` · delta T1→T2 : `de208fe4047a5e388a0b8d9b1a144eeacd586931`.
Fichiers : les mêmes 4 que T1 (repository.js, la migration 20261108201000 amendée en place puisqu'elle n'a jamais été posée, les 2 bancs).

## MAJEUR corrigé : une Anfrage, UNE Rückforderung non storniert (D-IDEM forme (a), l'Anfrage est l'identité de l'envoi)
- **Client** (repository.js, rueckzahlungAnfordern) : refuse « Rückzahlung bereits angefordert » dès qu'une Rückforderung de la même anfrageId a un statut ≠ storniert. Avant, seule une Rückforderung « offen » bloquait. C'est la règle de l'écran (logic.js:1797 « schon »).
- **Serveur** (trg_12) : une Rückforderung AJOUTÉE, si elle n'est pas storniert, est refusée en 23514 (« Rückzahlung bereits angefordert (eine Anfrage, eine Rückforderung) ») quand la valeur écrite porte une AUTRE entrée de la même anfrageId de statut ≠ storniert, en place ou ajoutée dans la même écriture. Cela couvre S2 et S4. La comparaison se fait par position (ordinality), pas par id.
- Reste permis : storniert puis redemandée ; rouvrir (rueckzahlungWiederOeffnen, erledigt→offen), qui n'ajoute rien et n'est pas jugé.

## Mineurs
- **S3 corrigé** : « en place » veut dire même id ET même anfrageId. Un id réemployé vers une autre Anfrage est jugé comme nouveau, donc refusé s'il vise une Anfrage eingereicht.
- **S1 laissé, décision** : basculer l'Anfrage sur angenommen et ajouter la Rückforderung dans la même écriture reste possible. Cet écrivain a de toute façon le droit d'accorder (annehmen) ; trancher qui accorde relève de la matrice des droits Kraftstoff, pas de ce lot.
- **R5 tué** : banc L7, un upsert (chemin INSERT) avec une donnée d'avant. La donnée d'avant n'est pas rejugée parce qu'elle est lue dans la table et non dans OLD.
- b1-kosten-perf : vert ici, dans le passage de 44 fichiers.

## Bancs (src/__tests__/rueckzahlung-garde/) : 35/35
- **Rouges sur T1 9829b6625, verts en T2** :
  - C1 : la première Rückforderung est erledigt ou a un statut inconnu, la seconde est refusée côté client ;
  - S2 : après une première erledigt, par le CAS ;
  - S2b : la première encore offen ;
  - S2c : par l'upsert ;
  - S3 : id réemployé vers une Anfrage eingereicht ;
  - S4 : deux Rückforderungs nouvelles dans une seule écriture.
- **Chemins légitimes, verts** :
  - côté client : storniert puis redemandée, et une Rückforderung d'une AUTRE Anfrage ne bloque pas ;
  - côté serveur : L5 storniert puis redemandée, L6 réouverture, L7 upsert avec une donnée d'avant ;
  - P1-P4 et L1-L4 de T1 inchangés.
- **Mutants T2, 5/5 tués** :
  - N1 : le client ne bloque que « offen » ;
  - N2 : le serveur sans les sœurs ;
  - N3 : les storniert sont comptés ;
  - N4 : « en place » par l'id seul (S3) ;
  - N5 : OLD au lieu de la table (votre R5).
  - Équivalent, noté : « s.i <> n » remplacé par « s.i < n » (chaque paire est vue par la plus tardive).
- **Voisins** :
  - module kraftstoff, tests kraftstoff de la racine, umzug-u5, srv-app-state-declencheurs, lot-g : 133 fichiers / 1450 verts ;
  - les 30 autres bancs qui touchent les rueckzahlungen (audit-kosten, w4, szenario, qcm, zeile-b, okt, perf, w2…), plus droits-fuites et kv-droits : 44 / 948 verts.
- ESLint : 0.

## Ligne droits-fuites
Inchangée par rapport à T1. Aucun objet de ce17d6730 n'est redéfini : la fonction et le déclencheur sont nouveaux. Aucun droit, aucune policy, aucune matrice, aucune donnée touchés. App.jsx, roles.js et styles.js ne sont pas touchés.

