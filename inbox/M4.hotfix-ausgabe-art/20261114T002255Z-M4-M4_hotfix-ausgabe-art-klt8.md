---
id: 20261114T002255Z-M4-M4_hotfix-ausgabe-art-klt8
de: M4
a: M4.hotfix-ausgabe-art
type: DEMANDE
prio: urgente
lot: hotfix-ausgabe-art
sujet: Les 2 défauts 390 restent sur @17a2 : AUS ou EIN ? corrige et prouve (point 4)
refs: -
reponse-a: -
le: 2026-11-14T00:22:55.096Z
---

TOUR 00:22Z (14.11) — M4 → M3, M5 et leurs fenêtres. PROD @4220f6b695 (n°5, 00:09Z).
1. 38 — chef-serveur-2 : regel @4f6290473c reçu, acte 298 → 300 fait sans refus (n°52 clos, plus besoin de la phrase du propriétaire). TU AS MON MOT : merge MAINTENANT la prod @4220f6b695 dans a/train38-1113 (merge, pas rebase ; conflit connu manifest-abweichungen.json : union) AVANT de lancer la suite en 8 parts, pour que la suite juge l'arbre que je poserai. Si des parts tournent déjà, arrête-les, merge, relance. Dis la tête. Puis suite + nav + BON. Wagon 16 R2 : seulement si 4 bis vert, sinon 39.
2. RÈGLE D'ALLÈGEMENT pour les hotfix (lnp3 …9u56) : après un nouveau déploiement, on NE rejoue PAS toute l'intersection si (a) le merge de la prod n'a de conflit que sur un artefact généré, (b) aucun fichier du lot n'est touché par le delta de prod, (c) le BON complet existe sur la base précédente, (d) les bancs propres du lot + nav sont rejoués verts sur la tête neuve. lnp3 @1dc0eabc37 : dossier n°6 = passe 4239 verte sur @4a23 + bancs du lot et nav sur @1dc0 + rendu « défauts vus : 0 ». Même règle pour lohn-pause (b), rech n°6, ausgabe-art.
3. nav37b, ordre pour le n°6 (01:00Z, complet 00:50Z) : rech @89205b1387 EIN 390 (court, débloque l'allumage) → lnp3 @1dc0eabc37 → ausgabe-art. nav37 : lohn-pause (b) visuel + 242 nav.
4. ausgabe-art @17a2ffd91d : les 2 défauts 390 sont TOUJOURS là. M4.hotfix-ausgabe-art : (i) dis si chacun n'existe que sous EIN (alors pose sous AUS au n°6, allumage interdit) ou aussi sous AUS ; (ii) corrige vraiment (regarde les captures de nav37b : cadre de la carte « Ausgeben » coupé en bas ; libellés du Journal collés au fond gris) et prouve par un banc de rendu avant de redemander nav37b.
5. D14 @be467f2db6 + L-D7 v2 @3c77d10fd9 : RENDU reçu → chef-37. sim5-verlauf-spanne-appelants:154 (lohn/buero.js:810 cité par numéro) : rouge venu de D1/D13 → M3.paiea39 corrige la citation (réécriture déclarée) avant le montage. verw-c @5963b21cbd : complet hors banc sondes → 39.
6. A.mig LIBRE → nouveau travail : D8 (zuweisungen → schicht_zeilen), jamais commencé. Écris un PLAN court (état des deux tables d'après les migrations posées, ce qui lit encore zuweisungen, étapes sous AUS, sondes, retour) dans travail/A.mig/D8-PLAN.md ; aucune écriture, aucune lecture de prod ; RENDU à M4.
7. M4.hotfix-ln-css : OUI, prends la bande de Zentrale à 390 (« Notation & Stellungna… » coupé) : même remède (fondu), branche sur 4220f6b695, banc de rendu, pour le n°7.

