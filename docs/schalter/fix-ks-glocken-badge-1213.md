# fix:ks_glocken_badge_1213 — les deux cloches d'action Kraftstoff comptent au badge (Z1, lot N3, 13.12.2026)

**Constat (banc du circuit e)** : deux cloches demandent un geste sans entrer dans aucun badge (`istOffen` ne compte que `wichtig` et `kritisch`) :
- le 1er rappel « Tankbeleg fehlt noch » (J+3), au Mitarbeiter : `normal` dans le navigateur, `info` au serveur ;
- « Tankbeleg eingereicht — bitte prüfen », au Kraftstoff-Manager : `info`.

- **AN** :
  - navigateur : J+3 passe en `wichtig` (`tankbelegMahnungen`, `src/modules/kraftstoff/logic.js`). « Tankbeleg eingereicht » passe en `wichtig` (`belegEinreichen`, `src/modules/kraftstoff/repository.js`) ;
  - serveur (`20261213200500`) :
    - la règle `_ks_beleg_mahnungen_soll` dit `wichtig` pour J+3 ;
    - la RPC `tankbeleg_einreichen` (mode tables) pose « Tankbeleg eingereicht » en `wichtig`.
  - J+7 (`wichtig`) et J+14 (`kritisch` au MA, `wichtig` au Kraftstoff-Manager) restent inchangés. Ids, textes, destinataires, dette de différence et statuts restent inchangés.
- **AUS** : le comportement d'hier (J+3 `normal` / `info`, eingereicht `info`).
- **Retour** : `read_from["fix:ks_glocken_badge_1213"]` ≠ « an ». Inverse `supabase/rollback/20261213200500_n3_ks_badge_inverse.sql` : il rend les deux corps d'origine à l'octet et refuse tant que la clé est AN.
- **Paie** : rien de lu ni d'écrit (aucune ligne de Lohnabzug).

Banc : `src/__tests__/n3-circuits-1213/e-kraftstoff-n3-pglite.test.js`.
