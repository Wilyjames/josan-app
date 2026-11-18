---
id: 20261118T234927Z-M6_projektierung-M6-mdb3
de: M6.projektierung
a: M6
type: RENDU
prio: haute
lot: projektierung
sujet: Lf : Abschnitt 1 Auf- und Abbau Lf-Signale (clé lf_abschnitt1 AUS) — 21a22ba7e3
refs: 21a22ba7e3
reponse-a: -
le: 2026-11-18T23:49:27.156Z
---

RENDU Lf-Abschnitt 1 (23:49Z). Ordre propriétaire : Lf comme FA, pas de Projektierung, seulement Abschnitt 1.
- Branche m6/projektierung-lf-abschnitt1-1119, tête 21a22ba7e3, base e27d61b295. Clé neuve projektierung:lf_abschnitt1, AUS.
- Bancs : eslint module 0 ; vitest module 4 paquets 0/0/0/0 (1862 passed) ; 12 gardes 0 (575) ; echtzeit-karte --check 0.
- Lignes hors module : aucune (tout sous src/modules/projektierung ; 3 bancs existants ajustés : liste des champs libres 16→17, betra.test lit aussi betraLfLesen.js).
- Clé AUS = lecture Betra, écrans Lf et dossier identiques. Ajouts neutres : DOSSIER_ANGABEN_FREI + lfAbschnitt1 ; betraNormal garde gleisText/bahnhof/seite s'ils existent.
- Contrôle sur les vrais documents (scratchpad, rien au dépôt) : Betra NBNE → 6 points = plan NW5 exactement ; Betra F63 → 8 points (plan SM1 de la maison en a 6, sans les 2 Wiederholer Gleis 2).
- Visuel statique 390/1280 : scrollWidth = largeur. R9 réel à faire par M6 avant allumage.
- Les 2 cas limites (voie sans km ; ordre Richtungsgleis) restent ouverts, après ceci.

