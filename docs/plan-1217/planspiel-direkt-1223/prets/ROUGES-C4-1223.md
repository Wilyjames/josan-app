# Compte 4 : les rouges connus (22:51), cause, et qui corrige

Le dépôt a 13 277 bancs. L'audit complet, en six parts, tourne sur 425c6f4b61d ; ce tableau grandit avec lui.

| Banc | Cause connue | Qui |
|---|---|---|
| `eskalation-dokument-nennt-pglite` (QM) | à chercher : la réunion avec la tête A | A5 |
| `hint-err-warn-paie` (2) et tout le Lohn | à chercher ; personne n'y touchait à cause de la condition sur la paie | A5 |
| `chiffres-lage-1215` (4) | garde : trois longueurs de BilanzSchluss.jsx passées de px à rem (f991cd1fe5b), même dessin ; réparé, d5ae47d4faa | fait (S5) |
| `k713-1215` (1) | la même cause ; réparé, d5ae47d4faa | fait (S5) |
| `rueckkehr-1219` (1) | garde : MeinZwillingNeu.jsx importe le moteur Rückkehr | A5 |
| `t34-app-branchement` (1) | texte figé : cherche « lage.tor » dans App.jsx, déplacé | A5 |
| `kern-seite` (1) | 42 clés attendues, 38 trouvées | A5 |
| `audit-schirm-rendu` | UrlaubVoraus et HauptZahl pas déclarés | A5 |
| `referenzen20`, `test-25-stellen` D1 à 390 | à chercher | A5 |
| `pont-projekte` | réparé par P1, 560f91cd760 (tête B) | fait |
| `n447`, `n91`, `ma-telefon-netz-zurueck-1223`, `ma-karten-1222`, `titel-normal-ma-1222` et cinq bancs de `src/lib` | comptes ou textes figés, n447 peut-être un vrai défaut | Z0 |
| `ma-optionen-1219` | garde : deux commits de S5 pas nommés ; réparé dans 2a0e8271839 | K11, avec la réunion |
| `entlasten-1215`, `puls-1218`, `krise-selbst-1217` | à chercher | S5 |
| `sim5-t5` (session expirée après une panne) | seulement le banc ; réparé, e7f7a626380 | fait |

**Rouges qui n'existent qu'à cause d'une de nos gardes** : `rueckkehr-1219`, `ma-optionen-1219`, `t34-app-branchement`, `kern-seite`, `audit-schirm-rendu`. Les autres suivent avec l'audit.
