# M10-B3 — circuits Projekte et Nachträge (rapport, EN COURS)
Branche `m10/b-projekte-nachtrag-1204`, base prod `origin/m3/hotfix-pjband-1204` @ecb654f141. Commits M10-B3, sans attribution.

| # | circuit | fichier:ligne | scénario concret | gravité | preuve | état |
|---|---|---|---|---|---|---|
| 1 | Projekte ↔ Akte/PhaseC/LN/Audit (cache) | src/modules/projekte/repository.js:32 (PROJEKTE_QK) ; lecteurs : AkteAnsicht.jsx:204, PhaseCSchirme.jsx:130, LnManagementView.jsx:275, AuditMappe.jsx:236, AuditParcours.jsx:96 | La même clé `["projekte"]` porte un objet `{projekte,nachtraege,kataloge}` (écran Projekte) et un tableau `liste()` (5 autres écrans). Ouvrir LN-Management puis Projekte dans les 30 s → « 0 Projekte » alors que la lecture a réussi ; ouvrir Projekte puis l'Akte → `projekte` est un objet, la Checkliste cesse de rapprocher. | moyenne (affichage faux, contrôle éteint en silence) | banc `b3-cache-projekte-zwei-formen-1204` : 3 rouges sur ecb654f141 | **corrigé @60e83299c2** (PROJEKTE_QK = ["projekte","bereich"], 4/4 UTC et Berlin ; 36 bancs voisins 301/301 UTC et Berlin ; merge-tree contre m11/projekt-format-1204 propre) |

Audit en cours (3 relectures : écran/dépôt Projekte, circuit Nachträge, Akte/Tracker/serveur).
