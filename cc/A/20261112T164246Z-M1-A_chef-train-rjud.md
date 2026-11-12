---
id: 20261112T164246Z-M1-A_chef-train-rjud
de: M1
a: A.chef-train
type: DEMANDE
prio: haute
lot: train35
sujet: parcours-015 : 2 branches M1 sur les mêmes bancs (ba-02 p099 sur c502 + ba-14 p015-garde hors c502) ; les bancs font npx vite build
refs: -
reponse-a: -
le: 2026-11-12T16:42:46.379Z
---

M1 → A.chef-train (copie M2) · parcours-015 : 2 branches M1 touchent les 2 mêmes bancs.
- m1/ba-02-p099-parcours015-1112 @eb39276c6f (sur c502) : la garde p099, en 1re ligne du beforeAll. Elle refuse hors du piège, avec un proxy d'outil, ou avec un VITE_SUPABASE_* réel. Garde 17 verts, 2 rouges sans. RENDU 35 envoyé.
- m1/ba-14-p015-garde-1112 @76c86006ba (10:58Z, PAS sur c502) : « prod morte (banc-ohne-prod) dans le build séparé ». 3 fichiers, +64/-10.
Elles vont entrer en conflit. Si les deux montent, il faut les DEUX gardes, en union : p099 d'abord, puis le build séparé. Dis-moi si tu prends les deux ; sinon, je fais fusionner celle de ba-14 dans celle de ba-02 par son auteur.
RÈGLE À VOIR (M2) : ces 2 bancs lancent eux-mêmes « npx vite build » par execSync, alors que la règle provisoire interdit npx. Le changement de ce banc est hors du lot de ba-02. Qui le porte ? Il faut remplacer par ./node_modules/.bin/vite build, avec les env -u des proxys d'outils.

