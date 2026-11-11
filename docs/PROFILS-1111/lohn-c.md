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
| 7 | Mitarbeiter › Team › Anträge & Belege › Vorschuss | double clic sur « Antrag senden » | 1 Antrag (n 0→1 dans `antraege`), 4 cloches Büro | SAIN (bouton fermé pendant l'envoi, S10) |
| 8 | Kommunikation › Anträge › Vorschüsse | double clic sur « ✓ Genehmigen » + double clic sur le bouton du dialogue | 1 écriture `state:sonstige_antraege`, 1 cloche MA + 3 cloches « vom Lohn abziehen » | SAIN |
| 9 | idem, DEUX Lohnbüro | A genehmigt ; B (écran périmé, temps réel coupé) lehnt ab avec motif | 0 écriture de B ; B lit « von „Genehmigt“ direkt nach „Abgelehnt“ ist nicht vorgesehen » | SAIN sur la donnée (rien d'écrasé). Remarque mineure : le refus ne dit pas que QUELQU'UN D'AUTRE a décidé entre-temps (pas une faute de collision, pas routé) |
| 10 | Lohn › Abzüge › Vorschüsse | A : « ✂ am 15. abgezogen » puis double clic sur « Abziehen » du dialogue | 1 coupe (300 €), 1 écriture | SAIN — pas de double paiement |
| 11 | idem, DEUX Lohnbüro | B (écran périmé) coupe le même Vorschuss après A | 0 écriture de B | SAIN sur la donnée ; **PR-lohn-c-01 (mineur)** : B lit « nicht genehmigt (Umgesetzt) — ohne Genehmigung wird nichts abgezogen » au lieu de « bereits abgezogen » |
| 12 | Lohn › Monatsabschluss | double clic « Monat schließen » / « Trotzdem schließen » | lecture du code : `nurEinmal(geste, …)` + `disabled={busy}` + mot SCHLIESSEN à taper | SAIN (garde à deux étages) |
| 13 | Lohn-Monat × Monatsabschluss, DEUX Lohnbüro | B confirme « Lohn freigeben » (nov.), écriture lente ; A clôt nov. pendant ce temps | `state:monatsabschluss` 2026-11 = geschlossen, PUIS `state:lohnfreigabe` n0→1 « freigegeben » | **PR-lohn-c-02 (MAJEUR)** : Freigabe écrite dans un mois déjà clos |

### Même famille, lu dans le code (non mesuré, non routé à part)
`antraege/repository.js:843-848` (`vorschussAbziehen`) et la Freigabe ont la même forme : `istGeschlossen` lu au début du
geste, écriture plusieurs allers-retours plus tard, aucune garde au moment d'écrire. Cité dans PR-lohn-c-02 comme
« même correction à appliquer ».
| 14 | Lohn › Klärung | « ✔ Entscheidung festhalten » → double clic « ✔ Speichern » | 2 écritures `state:lohnklaerung`, 2 lignes `lohnklaerung_geklaert` | **PR-lohn-c-03 (mineur)** |
| 15 | Lohn › Klärung, DEUX Lohnbüro | A décide (geklärt) ; B, écran périmé, « ✕ Fall verwerfen » | B écrit ; le cas porte verworfen=true ET geklärt ; toast B « Fall verworfen », B ne sait pas que A a décidé | **PR-lohn-c-04 (MAJEUR)** — même famille que PR-gf-c-09 (geste « Senden »), fait neuf (geste « Verwerfen ») |
