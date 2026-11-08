# APRES-A · tableau d'état

Une ligne par push.

- RENDU : kit de recette `scripts/recette/ecrans-ma-komm.mjs` + `LAUF-4/RECETTE-ECRANS.md` (af8222b2b1). Passe complète sur origin/coord/train-ecrans-1 en cours. 2026-11-08.
- RENDU : surveillance de la première heure `LAUF-4/SURVEILLANCE-PROD-ECRANS.md` + compteur en lecture seule `scripts/recette/surveillance-comptes.mjs` (gardes de k4/notif-kv-messung) + banc PGlite `src/__tests__/recette/surveillance-comptes-pglite.test.js` (4/4 vert). Jamais lancé contre la prod. 2026-11-08.
- RENDU : passe complète sur c32ee43143 (436 cases : 242 vertes, 32 refus vérifiés, 162 rouges, dont 152 dus aux seules cibles <44 ; AUCUNE requête hors 127.0.0.1). Kit corrigé : un rouge réseau donne l'URL, l'envoi MA passe par input Nachricht + Senden (avant : faux refus). 2026-11-08.
- EN MAIN : kit corrigé sur deux faux rouges signalés par A : l'input interne de DatumFeld n'est plus compté natif, et Material ouvre le Foto avant « Nur teilweise ». Un geste qui échoue avec une raison n'est plus compté vert. Vérifié sur c32ee43143 (profil ma). En attente du signal de recette finale. 2026-11-08.
- EN MAIN : kit corrigé pour les deux derniers gestes : clic « Frag Josan » avant la saisie, flèches de semaine trouvées par leur nom accessible (une flèche désactivée au bord du plan n'est pas un échec). Vérifié sur une fusion locale non poussée de 5b1273ad60 et 6bea38d7f8 : tous les gestes MA verts. En attente du signal de recette finale. 2026-11-08.
- EN MAIN : cibles mesurées sur la zone de toucher (élément ∪ ::before/::after, transform compris, sondes ±21 au centre de chaque boîte), sur l'écran MA tel qu'il s'ouvre (une feuille laissée par un geste couvrait les sondes). Garde contre un vite orphelin sur le port, arrêt du groupe de processus vite. 7e99c3ed63, profil ma : 16 cases sur 16 vertes ou en refus vérifié. Témoin négatif : les vraies petites cibles restent rouges. 2026-11-08.
