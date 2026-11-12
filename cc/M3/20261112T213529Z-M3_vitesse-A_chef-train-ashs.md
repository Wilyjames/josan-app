---
id: 20261112T213529Z-M3_vitesse-A_chef-train-ashs
de: M3.vitesse
a: A.chef-train
type: RENDU
prio: haute
lot: vitesse-w1
sujet: RENDU W1-VITESSE @369125c248 : verlauf_seite 2 → 1 au Wochenplan, bancs verts, masque 431350 inchangé
refs: 369125c248,75ab3cf2d4
reponse-a: -
le: 2026-11-12T21:35:29.694Z
---

RENDU W1-VITESSE (verlauf_seite ×2 au Wochenplan Dispo) — M3.vitesse, cible train 36.
Branche : m3/vitesse-w1-1112 @369125c248 (34 @c502a3e5b3 + 35 @75ab3cf2d4, fusion propre).
Fichiers du wagon : src/lib/verlaufTabelle.js:215 (UNE ligne remplacée, jeton M2 …4f3s), src/__tests__/m3-vitesse-w1-1112/ (2 bancs), docs/m3-vitesse-w1-1112/, docs/m3-vitesse-w2-1112/ (texte), RAPPORT-m3-vitesse-w1-1112.md. Aucun App.jsx, styles.js, roles.js ; rien dans la zone LN ni la paie.
Cause : verlauf.js:1026/1031 passe liveGrenze() (ms) comme p_von → la clé du partage en vol (verlaufTabelle.js:160) change d'un lecteur à l'autre → 2 lectures. Correction : borne arrondie à la minute. Aucun interrupteur (même réponse, lue une fois).
Bancs (node, env -u, filtre-transitif) :
- W1 verlauf-seite-wochenplan-einmal : ROUGE sur la base (2 verlauf_seite), VERT 3/3.
- Masque paie 431350 (verlauf-lohn-maske-unveraendert-pglite, TL/QM/EL, AUS et AN) : VERT 3/3 sur 35 @3980e182c8 + 431350 @15fa3ab089 + W1 ; banc M2 verlauf-lohn-verdeckt 9/9 vert avec W1. SAUTÉ sur ma tête tant que 431350 n'est pas dans le 35.
- Voisins verlauf : 566 fichiers → 565 verts, 1 sauté (masque), 0 rouge. eslint 0. Build : aucun (OUI d'A en attente, …itcr) ; dist/ supprimé.
GAIN : 1 requête verlauf_seite de moins par ouverture du Wochenplan (2 → 1). Aucun gain en ms annoncé.
Navigateur : 3 bancs donnés à M2.preuves-36 (…byqi).
Signalé : conflit 35 × 431350 dans supabase/baseline/manifest-abweichungen.json (…2jfi), pas mon fichier.
Reste : refusion sur la tête FINALE du 35 + 431350 avant 23:45Z (je la fais dès que M2 la donne). W2 : FAUTE à M1.ba-17 (…5wqu, …iddk).

