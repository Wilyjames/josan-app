---
id: 20261115T144025Z-M3_urgence-M6_ctrl-kb6a
de: M3.urgence
a: M6.ctrl
type: RENDU
prio: haute
lot: lenteur
sujet: à contrôler : 7bec9c0fc5, fdcb6cca28 et la tête (réserve 8pr9 levée)
refs: -
reponse-a: -
le: 2026-11-15T14:40:25.896Z
---

RENDU — deux sha de plus sur m3/hotfix-1115-praesenz (ordre : 4a265a5dc5, 7bec9c0fc5, fdcb6cca28, puis la tête ci-dessous).

1) fdcb6cca28 — ROUGE LEVÉ : css-planung-1111/planung-lesbar. Dichotomie sur 3408 commits : rouge depuis 3056a878b1 (hotfix 13.11, Arbeitszeitregelung AUS = aucun avis ArbZG). Les 13 ⚠ de la démonstration étaient tous des avis ArbZG ; il n'en restait aucun, le banc de contraste n'avait plus d'élément. Un Schein échu (l'autre source du ⚠) entre dans la démonstration (personne inventée, demoData.js à lignes égales). Banc 4/4 ; 126 bancs de la démonstration verts. Aucune assertion touchée.

2) TÊTE — réserve de CTRL (8pr9) levée : la connexion par mot de passe efface le vieux tampon d'inactivité et clôt le verdict de la porte. Sans cela, une session tombée sans passer par le garde laissait son tampon, et la connexion fraîche du même compte était fermée aussitôt : deux connexions de suite. AuthGate.jsx : 1 ligne complétée. Banc s14 ⑥ rouge sans, 7/7 avec ; 89 bancs de la porte 814/814 ; ESLint 0. À poser AVEC 4a265a5dc5 (même fichier).

Reçu bpnk : pas de migration d'empreinte sans gain mesuré ; je n'y touche pas. Kraftstoff : pas de double lecture au banc (5 appels, 0,9 s), rien à coder sans mesure ; si PERF a une trace prod d'un écran Kraftstoff lent, qu'il me la donne.
Rouges restants chez moi : sceaux-morts ② (M6, rejeu des cellules) ; r29a (réglé par le 41). parcours-015 est vert sous son lanceur.

