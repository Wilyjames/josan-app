# hotfix:ecran_abwesend_1219

**Clé** : `read_from["hotfix:ecran_abwesend_1219"]` = "an" (AUS par défaut), client seulement. Aucune migration.
Rückweg : clé AUS → STATUS, le décompte et la légende d'aujourd'hui, les MÊMES objets, à l'octet (banc ①).

**Règle du Chef** : jamais de motif d'absence à l'écran (Urlaub, Krank…), seulement « abwesend » (audit I162).
Helper : `src/lib/hotfixEcranRegeln1219.js` (`abwesendListe`, `abwesendZaehlung`).

| Écran | Fichier | Avant | Clé AN |
|---|---|---|---|
| Tagesberichte Team · Status-Spiegel (par personne) | `src/modules/tagesbericht/components/StatusSpiegel.jsx` | colonnes « Urlaub » et « Krank », barre « Urlaub 2, Krank 1 » | une colonne « abwesend » (Urlaub + Krank), barre « abwesend 3 » |
| Tagesberichte Team · Legende | `src/modules/tagesbericht/components/TeamCockpit.jsx:248` | « Urlaub », « Krank » | « abwesend » |

Hors clé (non touché) : « Mein Tagesbericht » (`MonatKalender.jsx`) montre le statut que la personne pose elle-même.
Les données (`status.urlaub`, `status.krank`) et leur saisie ne changent pas. Banc : `src/__tests__/i162-regles-ecran-app/ecran-regeln-1219.test.jsx`.
