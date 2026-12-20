# fix:profile_sicht_1216 — qui voit quoi : Regler, Vorausblick, « Zu den Vorschlägen » (REPRISE, 16.12.2026)

**Clé** : `read_from["fix:profile_sicht_1216"] = "an"` — AUS par défaut. Clé client ET serveur.
Audit 2 (16.12), constats G1, G2, G10. Décision de REPRISE : les droits restent l'**union** des profils d'un compte ; chaque
test lit tous les profils du compte.

- Client : `src/lib/fixProfileSicht1216.js` (`profileSichtAn`, `reglerKarteSichtbar`, `vorausblickSicht`,
  `vorschlaegeKnopfSichtbar`), branché dans `MeinZwilling.jsx`, `etape6/components/Vorausblick.jsx`,
  `q2rest/EreignisStartKarte.jsx` (lignes existantes complétées).
- Serveur : `supabase/migrations/20261217200000_fix_profile_sicht.sql` — `fix_profile_sicht_1216_an()` et
  `zwilling_regler_lesen` (corps de 20261214120800 regler_schnell + condition).

## Ce que fait la clé (AN)

| Constat | Avant | Clé AN |
|---|---|---|
| G1 Regler | carte « Regler & Simulation » dans Mein Zwilling pour tout le bureau ; la lecture rend qui est absent, le `grund` des réglages, les Szenarien des autres | carte pour chefin / master seulement ; serveur : hors Leitung `abwesend` = null, `grund` = null, seulement ses propres Szenarien |
| G2 Lage › Vorausblick | « Abwesenheiten je KW » et « LV-Budget » pour chaque profil | seulement master, chefin, einsatzleiter ; le reste du Vorausblick inchangé |
| G10 « Zu den Vorschlägen » | bouton pour l'Einsatzleitung, qui n'a pas l'onglet : le clic ne mène nulle part | bouton pour la Leitung ; l'Einsatzleitung lit « Ja oder Nein gibt die Geschäftsführung im Digitalen Zwilling unter „Abläufe“. » |

## Rückweg

Clé absente ou ≠ "an" : l'app d'aujourd'hui à l'octet (bancs `src/__tests__/fix-profils-1216/1-*`). Pour revenir : retirer la
clé de `read_from`. Inverse SQL : `supabase/rollback/20261217200000_fix_profile_sicht_inverse.sql` (corps d'avant à l'octet,
la fonction de clé reste, inerte ; aucun DROP, aucune donnée).
