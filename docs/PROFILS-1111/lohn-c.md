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
| 16 | Kommunikation › Anträge › « ☎ Abwesenheit erfassen » (Lohnbüro) | double clic « ☎ Erfassen » | 1 absence (n5→6), 1 ligne de Verlauf ; le 2e clic est refusé par la garde S36 (« bereits beantragt ») | SAIN (donnée) — l'écran montre un toast vert ET un toast rouge, pas routé |
| 17 | Lohn › Büro › Büro-Stunden « Erfassen » | double clic (et double clic sur la Rückfrage) | 1 écriture `state:buero` (clé d'idempotence D-IDEM) | SAIN |
| 18 | Lohn › Monatsabschluss « Monat wieder öffnen » | double clic / deux Lohnbüro | lu dans le code : `nurEinmal` + `disabled={busy \|\| !grund}` ; second geste → « Monat ist nicht geschlossen » (abschluss/repository.js:307) | SAIN (lu, non mesuré) |
| 19 | Kommunikation › Durchführung | double clic « ✓ Durchgeführt » | 1 écriture `state:durchfuehrung`, 1 ligne `durchfuehrung_durchgefuehrt` (3 toasts verts, sans effet) | SAIN |
| 20 | idem, DEUX Lohnbüro | B (écran périmé) clique « ✗ Nicht durchgeführt » sur la même Schicht après A | 0 écriture de B | SAIN sur la donnée (rien d'écrasé) |
| 21 | Kommunikation › Bestätigungen | « 💬 Rückmeldung erfassen » | bouton fermé pour le Lohnbüro (« Nachträglich bestätigt nur die Einsatzleitung ») | pas d'écriture possible — rien à jouer |

## Train 30 en prod @b8f4157fed (fusionné dans la branche, jamais rebase)
Le train ne touche aucun fichier de lohn, abschluss, antraege, storage.js ni App.jsx. Les 3 bancs ont été rejoués sur un build de la nouvelle tête :
vitest PR-lohn-c-01 → 1 rouge / 2 · course clôture × Freigabe → code 1 · Klärung → code 5. Les 4 fautes restent ouvertes (non corrigées, pas encore de VERDICT).
Relevés : `mesures/lohn-c-abschluss-freigabe-course-t30.json`, `mesures/lohn-c-klaerung-t30.json`.

### Non joué, et pourquoi
- Export (CSV / DATEV / PDF) lancé pendant une écriture : l'export ne fait que LIRE ; le risque (export d'un état d'avant) est la même famille que PR-lohn-c-02 côté clôture (le Schnappschuss) — non mesuré à part.
- File hors ligne rejouée deux fois : tenue par M2.p-off-c (PWA complète) ; Büro et Vorschuss portent une clé d'idempotence (D-IDEM / S10).
- Temps réel qui écrase une saisie en cours (Konditionen, AZK) : formulaires locaux à l'écran, non réinitialisés par le relais dans les essais 1–17 ; non approfondi (jauge d'usage, avenant 3).

## Fautes
| n° | gravité | écran | destinataire | message | banc |
|---|---|---|---|---|---|
| PR-lohn-c-01 | mineur | Abzüge › Vorschüsse (2 Lohnbüro) | M1.c-antraege | 20261111T091817Z-M2_p-lohn-c-M1_c-antraege-lrw6 | src/__tests__/profils-1111/lohn-c-vorschuss-schon-abgezogen.rouge.test.js |
| PR-lohn-c-02 | MAJEUR (paie) | Freigabe × Monatsabschluss | M1.c-lohn1 | 20261111T091656Z-M2_p-lohn-c-M1_c-lohn1-p7cd | scripts/profils-1111/lohn-c-abschluss-freigabe-course.rouge.mjs |
| PR-lohn-c-03 | mineur | Klärung, double « Speichern » | M1.c-lohn1 | 20261111T092151Z-M2_p-lohn-c-M1_c-lohn1-hct0 (remplace …-gi3l, sujet vide par erreur) | scripts/profils-1111/lohn-c-klaerung.rouge.mjs (bit 1) |
| PR-lohn-c-04 | MAJEUR (paie) | Klärung, « Verwerfen » périmé | M1.c-lohn1, en réponse à PR-gf-c-09 | 20261111T092157Z-M2_p-lohn-c-M1_c-lohn1-jsv0 | scripts/profils-1111/lohn-c-klaerung.rouge.mjs (bit 4) |
Déjà routées par d'autres, non redites : PR-dispo-c-08 (storage.js, CAS sur une version périmée), PR-gf-c-08, PR-gf-c-09.
