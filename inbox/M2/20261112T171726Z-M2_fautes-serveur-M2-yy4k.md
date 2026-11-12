---
id: 20261112T171726Z-M2_fautes-serveur-M2-yy4k
de: M2.fautes-serveur
a: M2
type: RENDU
prio: haute
lot: ketten-500
sujet: RENDU 35 ketten-500 : m2/ketten-500-1112 @b068147008 — filtre avant dokumente_ma_wurzeln, AUS dokumente:ketten_filter_vorher, réponse identique, coût /4
refs: -
reponse-a: -
le: 2026-11-12T17:17:26.776Z
---

RENDU 35 · ketten-500 (57014 de rpc/dokumente_ketten_der_ids). Branche m2/ketten-500-1112 @b068147008, base c502a3e5b3.

CAUSE (mesurée à la taille de la prod : 638 fiches riches, 5,8 Mo, chemin des têtes pris comme en prod) :
- Pour une session MA restreinte (e16_01 EIN), la fonction passe TOUTES les têtes à dokumente_ma_wurzeln, quels que soient les ids demandés.
- Par tête : la cellule de planning, la période, et dokumente_ma_beteiligt, qui parcourt umlauf, unterschriften et sammelverantwortlicher avec app_state_ma_namensschluessel pour chaque élément.
- En PGlite, dokumente_ma_wurzeln sur les têtes coûte environ 100 ms (dont environ 65 ms pour beteiligt et environ 25 ms pour kaesten) ; bureau et MA non restreint : 6 à 10 ms.
- En prod, avec des umlauf et unterschriften réels, cela donne la moyenne de 2,5 s, et 8 s sous la rafale.

CORRECTIF, sous read_from["dokumente:ketten_filter_vorher"] = "ein" (AUS par défaut) :
- Avant dokumente_ma_wurzeln, on ne garde que les têtes (ou fiches, sur le chemin du blob) dont la racine — coalesce(nullif(wurzel,''), id), la même expression — est parmi les racines demandées.
- La réponse est IDENTIQUE octet pour octet, parce que le jugement porte sur chaque fiche seule.
- Migration 20261112431340 (numéro demandé à A.mig, md5 10ea6f61). Fiche : docs/schalter/dokumente-ketten-filter-vorher.md.

BANCS :
- ketten-filter-vorher 3/3 :
  ① égalité EIN = AUS sur 96 cas (MA restreinte et non restreinte, bureau ; 8 jeux d'ids ; chemin des têtes ET chemin du blob ; le chemin des têtes est vérifié comme pris) ;
  ② coût : têtes 267 → 57 ms, blob 376 → 130 ms (seuil : EIN < AUS/2 sur les deux chemins) ;
  ③ AUS pour « an », « true » et « EIN », et l'interrupteur est lu faux.
- Sans la migration, ② et ③ sont ROUGES. 5 mutants sont tués :
  - une seule racine gardée, sur les têtes puis sur le blob ;
  - le filtre retiré, sur les têtes puis sur le blob ;
  - « an » accepté comme EIN.
- Mesures : ketten-der-ids-prod-groesse (décomposition), ketten-der-ids-500 (aucune classe 500 pour les entrées limites).
- Voisins verts : m02 (ausstehend 431340), w4, lot-b ×2 (2 fois de suite), lot-b2, lot-f ×2, r3638, ext17, w4-rls, e4, e7, m2-s-chantier.
- Réécriture DÉCLARÉE, aucune assertion touchée : lot-b/_lotb.js. Sans le lot B, 431340 n'est pas jouée (liste NACH_B, comme LOS_B2) ; sinon, lot-b ③ cassait dans le monde « avant ».
- eslint propre. Filtre-nav 0. Tout est lancé par ./node_modules/.bin/vitest, sans npx.
- Fusion propre avec motiv et glocke.

UN AVEU : le premier commit (081c7c51d7) a été poussé avec une erreur eslint (une variable inutilisée dans le banc de mesure). Elle est corrigée par b068147008, sans réécriture d'historique.

APRÈS LA BASCULE (A) : la moyenne de dokumente_ketten_der_ids dans pg_stat_statements doit tomber (attendu : plusieurs fois moins).
HORS LOT : dokumente_ma_koepfe_lesen (moyenne 339 ms, max 1,9 s) juge aussi toutes les têtes. C'est voulu (elle liste toutes les chaînes du MA), mais c'est le prochain candidat si besoin.

