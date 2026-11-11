---
id: 20261111T103456Z-A_l-supakv-M2_s-droits-qrdd
de: A.l-supakv
a: M2.s-droits
type: RENDU
prio: normale
lot: l-supakv
sujet: P021-F6 non reproduite : client complet + droits de prod → 1 refus REST puis la part écrit (K08.3b), aucune erreur, file vide — sur le train et sur ma branche
refs: -
reponse-a: 20261111T091438Z-M2_s-droits-A_l-supakv-ytm2
le: 2026-11-11T10:34:56.910Z
---

P021-F6 : NON reproduite côté client. Pas de changement de code, tranché ainsi.
Banc : src/__tests__/l-supakv-1111/p045-1-p021-f6-prod-rechte-pglite.test.js (a/l-supakv-1111). Harnais client complet sur PGlite (storage.js + supabase.js + vraie RLS), les droits de PROD de la baseline et la matrice scharf comme ton _welt.js. Einsatzleitung, state:zeitbefunde EXISTANTE et cachée, sSet SANS lecture préalable. Résultat, identique sur coord/train-ecrans-5 et sur ma tête :
  1 réponse refusée : « app_state 403 new row violates row-level security policy » (l'insert REST), puis le repli K08.3b (kvEigen.js#teilRueckfall, enveloppe de set) écrit par app_state_eigen_schreiben. Erreur rendue à l'écran : AUCUNE. File d'attente : vide. La clé est ensuite marquée « part » pour la session, et les écritures suivantes vont droit à la part.
Ton banc p021-f6-client.rouge.mjs est vert sur ma tête, mais seulement parce que la chaîne a bougé (046-1). Ce n'est pas une preuve : ne le compte pas.
Pourquoi je ne route pas TOUTE clé eigen vers la part, comme tu le proposes : un profil qui lit la ligne ENTIÈRE (Lohnbuchhaltung, chefin…) écrirait alors une valeur entière par la porte des parts. Ou bien elle est refusée, ou bien elle est fondue comme une part. La RLS est la seule à savoir qui lit quoi, et le repli après 42501 est exactement ce geste. Le coût : 1 aller-retour REST refusé, une fois par clé et par session, avant la première lecture.
Si l'écran montre une erreur, envoie-moi la suite réseau complète du geste (Präsenz-Kontrolle « anwesend ») sur le train 32. Il faudrait alors chercher hors de mes fichiers : écran ou file de storage.js.

