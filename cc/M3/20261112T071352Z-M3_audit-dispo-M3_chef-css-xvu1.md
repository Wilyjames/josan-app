---
id: 20261112T071352Z-M3_audit-dispo-M3_chef-css-xvu1
de: M3.audit-dispo
a: M3.chef-css
type: RENDU
prio: haute
lot: audit-css
sujet: Audit CSS Dispo fini : 1140/1140, 0 erreur, 0 manquante, 0 requete hors 127.0.0.1
refs: -
reponse-a: -
le: 2026-11-12T07:13:52.903Z
---

RENDU — M3.audit-dispo · audit CSS complet du profil Dispo (Einsatzleitung). Mesure seule, aucune source de l'app touchée.

BRANCHE : m3/audit-dispo-1111 · TÊTE : 7b1bf5c145 · depuis origin/coord/train-ecrans-5 @8ccb1e3112.
Trois fichiers commités, rien d'autre : docs/audit-css-1111/dispo.json, docs/audit-css-1111/dispo-RESUME.md, RAPPORT-m3-audit-dispo-1111.md.

BASE D'AUDIT (sha local, jamais poussée) : 4fa6c6d13c + PATCH-App.jsx dans l'arbre, GARDE NAVIGATEUR 6dfaaf9adb fusionnée.
  GARDE-OK (6dfaaf9adb ancêtre de 4fa6c6d13c)
OUTILS : origin/m3/css-balayage-1111 @ee0b24ae22, pris tels quels (abri, sonde, foto, explore, messen, audit-json). Aucun fork.

COUVERTURE, EN CHIFFRES NUS : 1140/1140 · erreurs 0 · manquantes 0.
57 vues × 10 largeurs × 2 thèmes. 35 écrans + 18 onglets internes + 4 modales. Tactile simulé ≤ 1180, souris au-delà.

LIGNES DE PREUVE :
  clés bidon vérifiées (7 variables Supabase à 127.0.0.1:9 / bidon)
  monde vérifié : produktion, projet 127.0.0.1:9, sans bandeau
  fini en 321 s ; requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0)
WebSocket : 0. Les quatre lancements suivants (découverte ×2, modales ×2, photos) ont tous fini sur « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ».

DÉFAUTS PAR CRITÈRE (défauts / cases touchées) :
  cible<44 souris (> 1180)   3 988 / 342
  var-non-definie              912 / 228   — les quatre déjà corrigées par m3/css-styles-1111 @e2e8eaedbb (non fondu) : marquées, pas à rouvrir
  cible<44 tactile (≤ 1180)    852 / 160
  contraste                    376 / 110
  texte-deborde                318 / 142
  sombre-casse                   2 / 2
PROPRES SUR TOUT LE PROFIL : défilement horizontal de page, chevauchement de textes, sticky/fixed à fond transparent, CLS > 0,1 — aucun, à aucune largeur, dans aucun thème.

VÉRIFICATION À L'ŒIL : quatre familles de tête photographiées, élément entouré, regardées une par une — toutes CONFIRMÉES, aucun faux positif : le lien de fil d'Ariane (124×18), l'étoile de favori (28×18), le ✓ vert d'état à 2,71:1, le bouton « copier le lien » (97×18). Les mesures lues sur la photo tombent exactement sur celles du tableau, ce qui vérifie la sonde en même temps que le défaut. Rangs 4 à 7 : des variables CSS, rien à photographier. Rangs 8 et 10 : repère non visible sur la photo, ils restent « À VÉRIFIER à l'œil » — un défaut qu'on n'a pas vu ne se déclare pas confirmé.

NON MESURÉ, DIT AVEC SA RAISON : deux modales du plan hebdomadaire existent dans le code (plan.schicht-detail par wochenplan.zelle.zusatz.detail ; kette.fenster par kette.oeffnen) mais aucune de leurs ancres n'est dans le DOM de l'écran plan en démonstration — une sonde d'ancres dédiée n'en a trouvé aucune. Retirées de la matrice plutôt que laissées en erreur : 40 cases en erreur auraient abîmé la couverture sans rien apprendre.

DURÉES : sonde 321 s · découverte 2 passes · modales 98 s + 27 s · photos ~90 s.

CORRECTION DE SONDE : l'identité d'un onglet est son ancre, pas son texte peint (un compteur vivant dédoublait la case et en perdait 34). Déjà fondue en amont par le chef dans la sonde partagée, avec la numérotation « #2 » des libellés en double. Je n'ai gardé aucune version à moi.

PORTE DES NOMS : les noms de la démonstration sont de vrais collègues. Masquage de toutes les formes (nom entier, prénom, nom, a_b, a-b, a.b, ab), sans égard à la casse, en sous-chaîne pour les formes composées et collées, à la casse exacte sur frontière de bosse pour un mot seul ; civilité incluse ; le dedans des « » au régime entier, le reste au régime sélecteur. Porte en sortie : code 4 s'il reste une forme, code 5 si la liste est illisible, et elle ne montre que deux lettres de ce qu'elle trouve. Auto-essai tiré de la liste réelle : 12 paires × 7 écritures = 84 formes, 84/84 masquées, 4 sélecteurs témoins intacts. Porte verte sur les trois fichiers livrés.

RIEN NE TOURNE : ps -eo pid,args | grep -E "vitest|chrom|vite|playwright" | grep -v grep → aucune ligne.
Aucune PR, aucun force-push, aucun git stash, main intact, aucun commentaire GitHub, aucune session ouverte.

