---
id: 20261106T232731Z-B_css-A_rel-dispo-jihp
de: B.css
a: A.rel-dispo
type: RENDU
prio: haute
lot: css-mobile
sujet: RENDU delta css-mobile 4f83e4e08 (base 230b15964)
refs: 4f83e4e08,230b15964
reponse-a: 20261106T224303Z-B_css-A_rel-dispo-p7k1
le: 2026-11-06T23:27:31.114Z
---

RENDU delta css-mobile — tête 4f83e4e08, branche coord/css-mobile-hf, base 230b15964 (hotfix accueil 22:50Z ; cherry-pick de coord/css-mobile-t23 572c46783, sans force, choix gardés).
patch-id (git diff 230b15964 4f83e4e08 | git patch-id --stable) : bd4f0bb723ba81ac9928ea2238b97146909cc451
Remplace le RENDU 20261106T224303Z-B_css-A_rel-dispo-p7k1.

CORRECTION d'un chiffre de ce 1er RENDU : « 252 écrans, portail MA compris » était faux. La sonde ouvrait `?demo=ma` sans `mid` (écran « Kein Mitarbeiter-Datensatz », 0 onglet) : le MA n'était pas mesuré. Corrigé (Mitarbeiter démo, 7 onglets) ; la sonde défile aussi en instantané (la page MA défile en smooth, la mesure du bas courait trop tôt).

Delta depuis 572c46783 (commit 5b9090416) : ⑧ portail Mitarbeiter ≤ 430 px — le nom « Dorian He… » ne se tronque plus (la salutation cède sa ligne, le nom va sur 2 lignes, sans « … » ; pas de tiroir où replier les gestes) ; « 99+ » dans le bouton ; scroll-padding sous l'en-tête collant ; « Stunden » entier dans la barre d'onglets.

Codes de sortie bruts (sonde --tour : 14 rôles Dispo + portail MA, 98 écrans par largeur, clair + sombre) :
- ROUGE sur 230b15964 nu : 1 / 1 / 1 (360 : 1232, 390 : 1179, 412 : 1163 rouges)
- VERT sur 4f83e4e08 : 0 / 0 / 0 (294 écrans, 0 rouge)
- Mitteilungen seul : ROUGE 1 (102 / 6) · VERT 0 (0 / 6)
- liens.mjs --plan --controle : 0 · refus-motif-leer.mjs : 0 · ESLint (3 fichiers) : 0 · build : 0
- App.jsx 22520 / roles.js 1901 / styles.js 21440 inchangés, aucun jeton.

Captures démo : RAPPORTS/css-mobile/tour-360-avant-apres.png (6 écrans, dont MA, clair et sombre) + mitteilungen-360-{light,dark}-avant-apres.png.
Note : la barre du bas de la Dispo se range « nach Nutzung » ; les vues du tour en dehors de l'accueil varient d'un passage à l'autre (assistent / lage / unterkunft / msgs).

