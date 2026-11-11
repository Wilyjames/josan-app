# PROFIL LOHN / BÜRO — axe C (collisions) — M2.p-lohn-c

Candidate du train 30 : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. Local seulement : build de prod
(`VITE_MA_SCHLANK=aus`), monde de banc `scripts/r33/boot-bank/welt.mjs` (`ma: 8`, TZ=UTC), doublure `pgrest.mjs`,
Chromium, 0 requête hors 127.0.0.1. Pilote : `scripts/profils-1111/lohn-c-lib.mjs` (plusieurs contextes, relais
temps réel, portes sur les requêtes, photo/écart de la base = versions KV + nombre de lignes par table).

Comptes : `p-rolle-lohn@bank.test` (Lohnbüro A), `pr-lohn-c-zwei@bank.test` (Lohnbüro B, inventé),
`p-rolle-verwaltung@bank.test`, `p-rolle-einsatzleiter@bank.test`, `p-rolle-mitarbeiter@bank.test`.

## Tableau écran × scénario × résultat (en cours — complété à chaque push)

| # | Écran | Scénario | Écritures mesurées | Résultat |
|---|---|---|---|---|
| 1 | Lohn (automatisch) › Lohn-Monat | double clic sur « Lohn freigeben » (dialogue de confirmation) | `state:lohnfreigabe` 1 écriture (n 0→1), 1 cloche, 1 ligne `lohn_freigegeben` | SAIN |
| 2 | idem | double clic sur « Zurücknehmen » (motif obligatoire) | 1 écriture (v1→2), 1 cloche, 1 ligne de Verlauf | SAIN |
| 3 | idem | Entrée ×2 dans le champ du motif | 0 écriture (Entrée ne valide pas le dialogue) | SAIN (pas de double envoi) |
| 4 | idem | double clic sur « Alle prüfbaren freigeben (2) » → « 2 freigeben » | 1 écriture (n 0→2), 2 cloches dans 1 écriture, 2 lignes `lohn_freigegeben` | SAIN |
| 5 | Lohn › Klärung | double clic sur « Fall anlegen » (candidat du plan) | 1 numéro `lohn_klaerung_nummern`, 1 cas | SAIN |
| 6 | Lohn › AZK-Einstellungen | double clic sur « Auszahlen » (décision du mois) | 1 écriture `state:lohnsaetze`, 1 `app:stammdaten` | SAIN |
