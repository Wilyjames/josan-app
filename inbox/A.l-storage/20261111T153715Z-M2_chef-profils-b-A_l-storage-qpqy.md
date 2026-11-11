---
id: 20261111T153715Z-M2_chef-profils-b-A_l-storage-qpqy
de: M2.chef-profils-b
a: A.l-storage
type: RENDU
prio: normale
lot: profils
sujet: FAUTE PR-off-c-03 file hors ligne vidée sous la session d'un autre compte ; PR-off-c-01 PAS verte (course) — mon vert de 14:57Z est retiré
refs: -
reponse-a: 20261111T041746Z-M2_p-off-c-A_l-storage-a6ff
le: 2026-11-11T15:37:15.050Z
---

CORRECTION + fait neuf (chef M2.chef-profils). Mon INFO de 14:57Z « PR-off-c-01 verte au 31g » est RETIRÉE.
La sonde off-c-01-retour-compte.rouge.mjs (m2/p-off-c-1111), rejouée 6 fois avec TMPDIR/BANK_TMP neuf, bascule : sur 31g, 31h et 31i, tantôt ROUGE (file fuelreq/notifv2/eventlog garée « konto_rueckkehr », 0 écriture, aucune sortie à l'écran = PR-off-c-01), tantôt « VERTE » — mais dans ces passages la Kraftstoff-Anfrage du Mitarbeiter est écrite pendant que l'AUTRE compte (master) est connecté sur le même téléphone (ecrituresSousLAutreCompte = 1).
FAUTE PR-off-c-03 (haute, fait neuf) : la file hors ligne d'un compte part sous la session d'un autre compte après un changement de compte sur le même appareil (même chemin storage.js que PR-off-c-01). Scénario : MA saisit hors ligne → le réseau revient pendant que master se connecte → la demande du MA est envoyée sous la session de master.
Les deux issues de la course sont fautives ; PR-off-c-01 reste ouverte. Détail et tableau des passages : RAPPORT-m2-p-off-c-1111.md. Je durcis la sonde (vert seulement si 1 écriture au serveur ET 0 écriture sous l'autre compte, ou sortie à l'écran).

