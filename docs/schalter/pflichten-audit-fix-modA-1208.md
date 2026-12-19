# `pflichten:audit_fix_modA_1208` — la pastille du haut ne cache pas une ligne rouge connue derrière une inconnue

**Lot** audit modA (08.12.2026) · branche `m3/audit-fix-modA-1208` · `src/modules/pflichten/components/PflichtenDeckung.jsx`
**État livré** ÉTEINT (clé absente ; seule la valeur `"an"` allume). Client seul, aucune migration.

| | AUS | AN |
|---|---|---|
| Une obligation « Nachweis fehlt » (non bloquante) et une autre « nicht bewertet » | pastille du haut bleue « nicht bewertet » | pastille du haut rouge « Nachweis fehlt » (le résultat connu le plus grave ; orange « teilweise gedeckt » si une autre est couverte) |
| Une obligation bloquante ouverte | rouge « sperrende Pflicht offen » | inchangé |
| Seulement des inconnues (aucun résultat connu non couvert) | bleu « nicht bewertet » | inchangé |

La ligne de périmètre juste en dessous (« Umfang · nicht bewertet · sperrend ») ne change pas : le compte des inconnues reste dit.
Aucune couleur ni classe neuve (`kf-chip rot|orange|blau|gruen`, déjà au gabarit).

**Allumer** : `update public.app_config set value = value || '{"pflichten:audit_fix_modA_1208":"an"}'::jsonb where key = 'read_from';`
**Éteindre** : `update public.app_config set value = value - 'pflichten:audit_fix_modA_1208' where key = 'read_from';`
**Banc** : `src/__tests__/audit-fix-modA-1208/lesungen-und-tage.test.jsx` (B5).

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Korrektur der Anzeige (ein bekanntes Rot wird nicht hinter « nicht bewertet » versteckt); nur Darstellung, Bank vorhanden.
- **Profil** : Profile mit dem Modul Pflichten: die Plakette oben in der Pflichten-Deckung.
- **Rückweg** : Clé auf « aus » setzen oder entfernen — die App von vorher; siehe Abschnitt Retour/Rollback dieser Fiche.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
