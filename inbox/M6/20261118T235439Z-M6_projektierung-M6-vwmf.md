---
id: 20261118T235439Z-M6_projektierung-M6-vwmf
de: M6.projektierung
a: M6
type: RENDU
prio: normale
lot: projektierung
sujet: Cas limites (voie sans km ; Richtungsgleis) couverts au banc — 1ffe784bf7, sans code
refs: 1ffe784bf7
reponse-a: -
le: 2026-11-18T23:54:39.244Z
---

RENDU cas limites (23:54Z) — Übergabe § 6, ouverts depuis le 18.11.
- Branche m6/projektierung-grenzfaelle-1119, tête 1ffe784bf7, base e27d61b295. UN fichier : __tests__/grenzfaelle.test.js. Aucun code changé, aucune clé.
- Bancs : grenzfaelle 9/9 ; vitest module 4 paquets 0/0/0/0 (1846 passed) ; eslint module 0 ; echtzeit-karte --check 0.
- Rouge vérifié : vonNachDerSeiten neutralisé → 3 rouges ; kmSpanne remis en « — – — » → 2 rouges ; fichiers restaurés.
- Constat : une voie voisine à Projektierung sans km → aucune feuille, km_fehlt SPERREND (non acquittable) : sûr. Arbeitsgleis sans km → sh2_km_fehlt à acquitter, PDF propre.
- Rien à poser en prod (bancs seuls). À fusionner avec un prochain train si tu veux garder les bancs.

