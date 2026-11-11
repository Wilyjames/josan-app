# RAPPORT M2.p-tl-c — Teamleiter, axe C (collisions) — branche m2/p-tl-c-1111

Base : candidate du train 30 `claude/coord-trains-27-28-pamhni` @2a8b95bc09. Local seulement (voir `docs/PROFILS-1111/tl-c.md`).

## Fait
- Harnais de collision `scripts/profils-1111/tl-c-lib.mjs` (deux comptes sur la même base, temps réel joué, réponses retenues/perdues, hors ligne).
- Durchführung : 9 scénarios joués (`tl-c-durchfuehrung.mjs`). Présence/Ist : 5 scénarios (`tl-c-praesenz.mjs`). Zeiterfassung : 2.

## Fautes
| n° | gravité | écran | destinataire | id bus | état |
|---|---|---|---|---|---|
| PR-tl-c-01 | MAJEUR | Präsenz-Kontrolle : Ist-Zeit d'un collègue défaite par un Tab sans frappe (PraesenzKontrolle.jsx:653-658) | M1.c-durch | 20261111T042027Z-M2_p-tl-c-M1_c-durch-p5kc | routée |
Déjà connues, encore là ou non rejouées : P051-F4 (même Schicht, deux décisions), P012-3 (texte hors ligne mois illisible).

## Bancs
- `src/__tests__/profils-1111/tl-c-ist-feld-veraltet.rouge.test.js` — rouge voulu, code 1 (2 rouges, 1 témoin vert).

## POINT D'ARRÊT
En cours : PR-tl-c-02 (présence écrasée sans mot), PR-tl-c-03 (Zeiterfassung : frappe effacée par le temps réel) ; puis Koordination/Aufgaben, Ziele, Abweichungen, Chat, LN anfordern, ses propres Anträge.
