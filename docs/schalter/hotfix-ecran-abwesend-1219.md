# hotfix:ecran_abwesend_1219

**Clé** : `read_from["hotfix:ecran_abwesend_1219"]` = "an" (AUS par défaut), client seulement. Aucune migration.
**Rückweg** : clé AUS → STATUS, le décompte et la légende d'aujourd'hui, les MÊMES objets, à l'octet (banc ①). L'app est identique à l'octet ; rien n'est écrit, aucune migration, rien ne reste en base.

**Règle du Chef** : jamais de motif d'absence à l'écran (Urlaub, Krank…), seulement « abwesend » (audit I162).
Helper : `src/lib/hotfixEcranRegeln1219.js` (`abwesendListe`, `abwesendZaehlung`).

| Écran | Fichier | Avant | Clé AN |
|---|---|---|---|
| Tagesberichte Team · Status-Spiegel (par personne) | `src/modules/tagesbericht/components/StatusSpiegel.jsx` | colonnes « Urlaub » et « Krank », barre « Urlaub 2, Krank 1 » | une colonne « abwesend » (Urlaub + Krank), barre « abwesend 3 » |
| Tagesberichte Team · Legende | `src/modules/tagesbericht/components/TeamCockpit.jsx:248` | « Urlaub », « Krank » | « abwesend » |

Hors clé (non touché) : « Mein Tagesbericht » (`MonatKalender.jsx`) montre le statut que la personne pose elle-même.
Les données (`status.urlaub`, `status.krank`) et leur saisie ne changent pas. Banc : `src/__tests__/i162-regles-ecran-app/ecran-regeln-1219.test.jsx`.

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**Profil** : Büro-Profile mit „Tagesberichte Team“ (Status-Spiegel, Legende); nur die Anzeige ändert sich, keine neuen Rechte.
**Empfehlung: an** — règle du Chef : jamais de motif d'absence à l'écran, seulement « abwesend » ; les données et leur saisie ne changent pas.
**À allumer avec** : — (aucune).
**Standardwerte** : aucune valeur à poser (Quelle : `src/lib/hotfixEcranRegeln1219.js`).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.
