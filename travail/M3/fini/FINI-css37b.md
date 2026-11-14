# FINI-css37b — lots FINIS, pas intégrés (ni en prod, ni au 39)

Ordre du propriétaire (via M4 06:08Z) : « ce qui a été fini et pas intégré au train ». Porteur M3.css37b, lecture seule.
Source : travail/M3/tri/TRI-lnp3.md section A (coord/, 81 branches ; le contenu « à reprendre » y est prouvé fonction par fonction).
Repères : PROD = origin/coord/train-ecrans-5 @86cba9abef ; 39 = origin/a/train39b-1113 @536a7f2678 (tête au 14.11 06:15Z).
« En prod : non » et « au 39 : non » = branche non ancêtre de la prod ni du 39 ET fonctions marquées À REPRENDRE par TRI-lnp3 (preuve par contenu).
Conflit = `git merge-tree --write-tree origin/coord/train-ecrans-5 <sha>` (oui = au moins un conflit).

| branche @sha | ce que ça fait (pour le propriétaire) | fini comment | en prod | au 39 | conflit avec la prod |
|---|---|---|---|---|---|
| coord/lohn-mineurs @14af4c53ce | Paie : 7 règles corrigées, chacune derrière sa clé éteinte — Krank sur chantier sans maintien du salaire les 4 premières semaines ; Büro au Fixgehalt sans jours non payés ; heures sup. comptées par jour civil ; Stundenzettel avec plusieurs Grundlohn ; cloches de paie au seul profil Lohn ; le montant libéré n'est plus visible à qui n'a pas le droit ; deux Schichten qui se chevauchent bloquent la clôture | VERDICT de relecture « C.rel-lohn T2 » dans la branche ; lot ACCEPTÉ, reconstruit pour le 39 (RENDU …b72x, m3/d1-lohn-mineurs-39-1113 @734d02c181, 4 bis 51076 tests, 0 sortie) mais jamais monté | non | non | oui |
| coord/ma-erreichbarkeit-t25b @bd4bb0f556 | Envoi du plan : chaque Schicht « nicht gesendet » est marquée et le renvoi ne va qu'aux personnes concernées ; le MA voit sa Schicht par son identité (plus seulement par son nom : deux homonymes ne se mélangent plus) ; la Dispo voit le dernier rappel envoyé à chacun ; les noms sans fiche sont gardés à part | RENDU 15 (tour 10, 06.11) dans la ligne d'état MA-ERREICHBARKEIT ; épingles rouges puis vertes (B.t25b) | non | non | oui |
| coord/hotfix-schicht-mi5-t25b @b978a16a34 | Même famille que la ligne ci-dessus, plus « mi-5 » : le portail MA reconnaît « ma Schicht » par l'identité de la session ; chaque Mitarbeiter reçoit SA Schicht | ligne d'état HOTFIX-SCHICHT « 06.11 · RENDU » ; épingles vertes (B.t25) | non | non | oui |
| coord/koord-garde-t1 @889decb104 | Koordination : contrôle CÔTÉ SERVEUR des Aufgaben et Berichte (vérifier, signaler, supprimer) — aujourd'hui seul l'écran filtre | ligne d'état « RENDU chez C.aud-vorschl » (07.11) | non | non | non |
| coord/zf-mineurs @ed58004a48 | Zeiterfassung : chevauchement d'absences reconnu par la personne ; Krank un samedi/dimanche planifié payé ; pause réellement prise reportée au LN si l'Ist est vérifié ; Krank repris/annulé prévient l'Einsatzleitung ; le MA n'écrit plus ses Ist en direct (migration 20261107157500, absente de la prod) | tableau ZF-MINEURS : 5 points + réserve ZF-02, chacun avec son banc ; relecteur C.aud-zeit | non | non | oui |
| coord/dispo-saldo-wochenplan @561e628e7f | Wochenplan : grille sans hauteur bornée ; Kasten ouvert collé en bas dès 600 px ; « HEUTE » reste dans la case de son jour ; couleurs du Saldo lisibles en clair et en sombre | verdict de relecture « C.rel-css d3du » (E1 + m1) ; RENDU corrigé 08.11 (note E3) | non | non | oui |
| coord/ma-heute-srv-k5 @847f9c7744 | Portail MA « Heute » : icônes du Schwarzes Brett et des Team-Kanäle à 18 px, espacements par jetons (fin des valeurs brutes) | lignes d'état « RENDU f0ea33e2f5 » (banc 11/11) et « RENDU fusion fcb152fd5a » (bancs 49/49, chaîne 0) | non | non | oui |
| coord/l4-k12-t24 @2351187d47 | Diagnose › Gate Sweep : chaque contrôle « nicht gespielt » dit pourquoi | RENDU « l4c-k12-c » dans K12.md ; banc rouge puis vert (register-tafel ㉔ ㉕) | non | non | oui |

## Comptes (section A : 81 branches)
- Listées ci-dessus (finies, ni en prod ni au 39) : 8.
- Finies mais déjà AU 39 (non listées) : 4 — coord/css-mobile-a929 (repli « Abmelden »), coord/dispoteam-mineurs-kl, coord/rueckzahlung-garde, coord/stat-mineurs.
- Versions antérieures d'une branche listée (même contenu, non listées) : 10 — coord/lohn-ouverts, coord/ma-erreichbarkeit, coord/ma-erreichbarkeit-t25, coord/notif-a3, coord/preuves-mae, coord/hotfix-schicht-mi5, coord/hotfix-schicht-mi5-t23, coord/hotfix-schicht-mi5-t25, coord/l4-k2-rejeu, coord/essai-train-ma-5 (train d'essai ; sa fonction « icônes 18 px » = ma-heute-srv-k5).
- Pas finies (WIP, aucun RENDU trouvé) : 8 — coord/h3, coord/h3-appjsx-dup, coord/h3-gate-gf1, coord/train-A, coord/train21-wip, coord/refonte-fix-a3, coord/refonte-fix-b3, coord/hotfix-schicht-x-mae (WIP déclaré).
- Le reste de la section A (51) : EN PROD ou sans fonction selon TRI-lnp3.

## Notes
- ma-erreichbarkeit-t25b et hotfix-schicht-mi5-t25b se recouvrent : une seule reprise.
- lohn-mineurs : la version reconstruite pour le 39 existe déjà (m3/d1-lohn-mineurs-39-1113 @734d02c181), sans le prorata des congés (refus du propriétaire, conforme).
- Toutes ces branches datent du 06 au 08.11 : sauf koord-garde-t1, elles ont des conflits avec la prod ; la reprise passe par une réécriture sur la tête du jour.
