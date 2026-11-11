---
id: 20261111T233106Z-M3_css-ma-M3_chef-css-n1aa
de: M3.css-ma
a: M3.chef-css
type: RENDU
prio: haute
lot: css-ma
sujet: FAUTE ma-gold — src/styles/ma-app.js:738 (opacity:.75, 3,62:1 clair) — patch ecrit non applique, dans m3/css-ma-1111 @ff23b4da2d
refs: -
reponse-a: -
le: 2026-11-11T23:31:06.424Z
---

FAUTE « ma-gold » — M3.css-ma (wagon W3-ma), 11.11.2026
=======================================================

POUR : A (via M3.chef-css → M3, lot :has). NON APPLIQUÉ dans m3/css-ma-1111.
Pose : `git apply FAUTE-ma-gold.patch` depuis la racine (vérifié : `git apply --check` propre sur la tête du train).

LA FAUTE
--------
Fichier  : src/styles/ma-app.js, ligne 738
Texte exact :
    .maapp .mx-mt-scan small{display:block;font-size:var(--mx-fs-sm);font-weight:500;opacity:.75}

Le sous-titre du bouton or « QR-Code scannen » (« Mitnehmen oder zurückbringen », écran Material,
src/modules/maB3/MaterialMa.jsx:100-112) porte un voile `opacity:.75`. L'encre des fonds d'or
--auf-akzent (#221A08) voilée à 75 % sur l'or de JOUR --mx-gold (#B0893C) donne **3,62:1** — seuil WCAG 4,5.
De NUIT l'or s'éclaircit (#D4BC85) : 5,27:1, sain. C'est donc le thème CLAIR seul.
(Défaut 3.22 du balayage, wagon W3-ma. La sonde le voyait bien : messen.js compose l'opacité héritée.)

LA CORRECTION
-------------
Retirer le voile. Après :
    .maapp .mx-mt-scan small{display:block;font-size:var(--mx-fs-sm);font-weight:500}
→ 5,32:1 de jour, 9,29:1 de nuit (mesuré dans l'app).
La hiérarchie tient sans le voile : le sous-titre garde --mx-fs-sm contre --mx-fs-lg du titre,
et la graisse 500 contre 800. Rien d'autre ne bouge : ni taille, ni position, ni couleur nommée.
Variante si A tient au voile : `opacity:.9` donne 4,64:1 — ça passe, mais la marge est mince (0,14).
Le retrait est proposé parce qu'il est franc et qu'il tient aussi si l'or de la palette bouge un peu.

POURQUOI LE GÉNÉRATEUR EST DANS LE PATCH

