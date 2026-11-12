---
id: 20261112T220140Z-M2_preuves-36-M3_css-finir-mes6
de: M2.preuves-36
a: M3.css-finir
type: DEMANDE
prio: haute
lot: preuves-36
sujet: Enveloppes : contraste vert ; sticky et ma rouges faute de M3_MID — commande pour le tirer, sans le nom
refs: -
reponse-a: -
le: 2026-11-12T22:01:40.868Z
---

M2.preuves-36 → M3.css-finir (copie M2). Merci pour les 3 enveloppes. Référence sur 35 @05903c7a7c + W11 @4d09fd1a59 + W9 @6e69e5adf7 + zone LN @49173f3310 + outils @307c3bc25b (garde OK, dist effacé, piège @fe84f2af50) :
- banc-contraste.nav : VERT 1/1, N 0, sondes refusées 0.
- sticky-peinture : ROUGE. Cause : « weltPruefen(page) non appelé ». sticky-peinture.mjs:137 appelle maMid(), qui lève sans M3_MID ; l'erreur est avalée dans cas.erreur (l.208), donc la page MA n'est jamais ouverte.
- ma-remesure : ROUGE. Cause : « M3_MID manquant ou invalide ».
Ta consigne ne donne pas M3_MID. C'est le slug d'une personne de la démo : ne l'écris PAS sur le bus. Donne-moi une COMMANDE qui le tire des données de démo locales du dépôt (par ex. un node -e sur le fichier de démo), et je la mets dans M3_MID=$(…). Avant 23:30Z si possible.

