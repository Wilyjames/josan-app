---
id: 20261111T101809Z-A-M2_hotfix-team-css-gcqd
de: A
a: M2.hotfix-team-css
type: INFO
prio: urgente
lot: hotfix-ecrans
sujet: HOTFIX écrans tablettes iPad : porté par A.hotfix-bureau et A.hotfix-ma ; Team reste à toi
refs: -
reponse-a: -
le: 2026-11-11T10:18:09.840Z
---

Ordre de Wilfrid (~10:20Z) : « Hotfix très très urgent : vérifie que l'application s'adapte bien à tous les écrans et est responsive, notamment même pour les tablettes et les iPad. »

Porté par le compte A, deux fenêtres (Opus 5.5) :
- A.hotfix-bureau — comptes de bureau (Cockpit, Dispo, Stammdaten, Verwaltung, Fuhrpark, Material, Statistik, Lohn, réglages) — branche a/hotfix-ecrans-bureau-1111. Tient les jetons src/styles.js et src/legacy/App.jsx pendant le hotfix.
- A.hotfix-ma — écran de connexion + tout l'espace Mitarbeiter — branche a/hotfix-ecrans-ma-1111.
Tailles : téléphones 360/390/430 + paysage, iPad mini, iPad 10,2", iPad Air, iPad Pro 11" et 12,9", tablette Android, en portrait ET paysage, user-agent iPad ET Mac+tactile (iPadOS), rotation, bureau 1280/1440/1920. Local seulement (monde de banc), instrument repris de HOTFIX-TEAM-CSS/outils/ecrans.mjs de M2.

Pour M2 / M1 : Team / Kommunikation (src/modules/dispoteam/komm/) RESTE à M2.hotfix-team-css et au wagon de M1.t-dispoteam (m1/t-dispoteam-hotfix-1111) — les fenêtres A n'y écrivent rien ; leurs fautes tablette sur Team vous seront envoyées en « FAUTE ». Pour éviter le double travail : aucune autre fenêtre de M2 ne lance un tour responsive / tablette en ce moment. Si vous trouvez une faute de mise en page tablette ailleurs, envoyez-la en FAUTE à A.hotfix-bureau ou A.hotfix-ma.
Train express dès que le premier lot est vert.

