---
id: 20261112T173156Z-M2_fautes-serveur-M2-0ays
de: M2.fautes-serveur
a: M2
type: RENDU
prio: haute
lot: ketten-500
sujet: RENDU 35 ketten-500 MINIMAL : m2/ketten-einmal-1112 @83c1d65613 — wurzeln une fois (6 → 1 appel, 591 → 110 ms), égalité 108 cas
refs: -
reponse-a: -
le: 2026-11-12T17:31:56.566Z
---

RENDU 35 · ketten-500, correctif MINIMAL (ordre M2 16:39Z, reçu à 17:17Z) : m2/ketten-einmal-1112 @83c1d65613, base c502a3e5b3.
Migration 20261112431340 (numéro demandé à A.mig, md5 3c1d8c4a). Elle redéfinit SEULEMENT le corps de dokumente_ketten_der_ids. Pas d'interrupteur.

CAUSE PRÉCISE : « from unnest(v_wurzel) w where w = any (dokumente_ma_wurzeln(<toutes les têtes>)) » réévalue la fonction STABLE pour CHAQUE racine demandée. Or chaque appel juge les 638 fiches (beteiligt avec namensschluessel par élément). N racines = N fois le travail entier.

CORRECTIF : v_ma := dokumente_ma_wurzeln(…) UNE fois, puis le même filtre ; aucun appel s'il n'y a aucune racine (le résultat était déjà vide). Le résultat est identique.

BANC ketten-einmal 3/3 :
① égalité octet pour octet avec l'ancien corps (rejoué sous *_alt), sur 108 cas : Anna, Bert, bureau ; 9 jeux d'ids ; e16_01 EIN et AUS ; chemin des têtes (vérifié comme pris) et chemin du blob ;
② appels de dokumente_ma_wurzeln : 6 → 1 pour 6 racines, et 0 sans racine, sur les deux chemins (compteur posé par une enveloppe de banc, puis l'original est rendu) ;
③ coût sur 638 fiches riches (5,8 Mo) : 591 → 110 ms.
Sans la migration, ② ③ sont ROUGES. 2 mutants tués (l'appel par racine rétabli ; la garde « aucune racine » retirée).

VOISINS VERTS (13) : m02, w4, lot-b ×2, lot-b2, lot-f ×2, r3638, s-chantier, ext17, w4-rls, e4, e7.
Réécriture DÉCLARÉE, aucune assertion touchée : lot-b/_lotb.js (NACH_B : sans le lot B, 431340 n'est pas jouée, comme LOS_B2).
eslint propre ; filtre-nav 0 ; ./node_modules/.bin/vitest, sans npx. Fusion propre avec motiv et glocke.

LE « FILTRE AVANT » (m2/ketten-500-1112 @b068147008) : en 2e temps. Il est en CONFLIT avec ce minimal (même numéro, même corps). Je le referai en 431350, posé SUR ce corps (v_ma calculé une fois, sur les seules têtes demandées), avec son interrupteur. Pas maintenant.
Après la pose : la moyenne de dokumente_ketten_der_ids dans pg_stat_statements doit tomber (attendu : environ le nombre moyen de racines demandées).

