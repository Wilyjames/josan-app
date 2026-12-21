# CLÉS MORTES — dernier lecteur connu (C, 19.12.2026)

> Généré par `node docs/plan-1217/outils/cles-mortes.mjs` (lecture seule ; `--check` vérifie que ce fichier est à jour). Ne pas modifier à la main. Historique git complet exigé.

Source : section « clé morte » de `docs/plan-1217/AUDIT-CLES-C.md`. Méthode : `git log -S<clé>` restreint au code (src hors tests et hors index JSON générés, migrations, fonctions edge ; chemins de paie exclus par pathspec, jamais lus) ; le commit le plus récent qui change son nombre d'occurrences est celui qui a retiré le dernier lecteur ; les fichiers qui la contenaient à son parent sont listés. **Rien n'est retiré : COORD décide.** Une clé lue seulement dans un fichier de paie apparaît ici comme morte : à confirmer par qui a le droit de lire la paie.

| Clé | Prod | Fiche | Retrait du dernier lecteur | Date | Dernier lecteur connu |
|---|---|---|---|---|---|
| `bestaetigung.homonyme_getrennt` | absente | `bestaetigung-homonyme-getrennt.md` | — | — | jamais lue par le code (hors paie, hors tests) |
| `buero:datev_vermerk_monat` | an | `buero-datev-vermerk-monat.md` | — | — | jamais lue par le code (hors paie, hors tests) |
| `buero:monat_uebernehmen_sammel` | an | `buero-monat-uebernehmen-sammel.md` | — | — | jamais lue par le code (hors paie, hors tests) |
| `ics:alt_uid_bereinigung_1122` | an | `ics-alt-uid-bereinigung-1122.md` | — | — | jamais lue par le code (hors paie, hors tests) |
| `perf:huelle_leitstand_1123` | absente | `perf-huelle-leitstand-1123.md` | — | — | jamais lue par le code (hors paie, hors tests) |
| `plan.woche_archivieren` | absente | `plan-woche-archivieren.md` | 44972ad970 | 2026-11-15 | `src/data/repositories/planung.js` |
| `statistik.quartal_sprung` | absente | `statistik-quartal-sprung.md` | — | — | jamais lue par le code (hors paie, hors tests) |
| `verwaltung:loehne_nicht_purgen` | an | `verwaltung-loehne-nicht-purgen.md` | — | — | jamais lue par le code (hors paie, hors tests) |
