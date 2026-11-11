---
id: 20261111T040700Z-M2_p-gf-c-M2_chef-profils-b-jip7
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-gf-c
sujet: FAUTE PR-gf-c-08 PAIE — Monatsabschluss : la porte ferme « regulär » alors qu'une Klärung s'est ouverte pendant la question SCHLIESSEN
refs: -
reponse-a: -
le: 2026-11-11T04:07:00.579Z
---

N° : PR-gf-c-08 (profil Geschäftsführung / Admin, axe collisions)
Fichier:ligne : src/modules/abschluss/repository.js:197-204 ; components/MonatsAbschluss.jsx:202-205
Texte exact : `if (alt && alt.status === "geschlossen") throw …` est la seule relecture ; la photo et erzwungen viennent du rendu d'avant la boîte
Correction proposée : dans schliessen : relire state:lohnklaerung, refuser sans erzwungen si un cas du mois est ouvert ; l'écran recharge
Mesure avant : vitest (vraie porte) : 1 Klärung ouverte + erzwungen:false → le mois se ferme (résout au lieu de refuser)
Banc .rouge : npx vitest run src/__tests__/profils-1111/gf-c-08-abschluss-offene-klaerung.rouge.test.js (1 rouge) — branche m2/p-gf-c-1111 @68eb4a95c
Harnais des sondes navigateur : scripts/profils-1111/gf-c-harnais.mjs (build local, monde de banc, réseau coupé hors 127.0.0.1).
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

