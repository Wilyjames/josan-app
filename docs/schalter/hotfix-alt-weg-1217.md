# hotfix:alt_weg_1217 — les anciens Abläufe périmés effacés (C8 K8, 17.12.2026)

**Clé** : `read_from["hotfix:alt_weg_1217"] = "an"` — AUS par défaut (absente).
Client : `src/lib/altWeg1217.js` (`altWegAn`, `istAltAblauf`, `ohneAlteAblaeufe`), liste générée `src/lib/altWeg1217.gen.json`
(`node scripts/alt-weg-1217/alt-weg.mjs`) ; appelant : `src/modules/tagesbericht/netzVorschlaege.js` (`lesen`).
Serveur : `supabase/migrations/20261217201900_alt_ablaeufe_weg.sql` (ÉCRITE) — sauvegarde jsonb, effacement, porte BEFORE INSERT.

**Profil** : Büro-Profile mit Netz-Vorschlägen (Tagesbericht): alte Abläufe v1 verschwinden; der Server löscht sie mit Sicherung. Lohn nie gelöscht. Rechte unverändert.

**Rückweg** : clé absente ou ≠ "an" → le client rend la même liste (même objet) ; la porte serveur laisse tout passer ; la
migration n'efface rien si la clé est AUS au moment où elle tourne. Retour des données : l'inverse
`supabase/rollback/20261217201900_alt_ablaeufe_weg_inverse.sql` remet chaque ligne sauvée à l'identique et retire la porte.

## Ce que fait la clé
Les 53 « Modelle » v1 (katalogModelle*.gen.json) ne sont plus au catalogue (jumeau_katalog_1216). Clé AN :
1. les propositions du Netz ne les montrent plus (monatsabschluss_lohn compris, masqué) ;
2. la migration sauve puis efface leurs lignes dans tagesbericht_netz_vorschlaege, netz_motor_vorgaenge, netz_motor_aktionen
   (52 ids : monatsabschluss_lohn n'est JAMAIS effacé) ;
3. la porte empêche le moteur v1 de les réécrire.
Rapport et tableau des décisions : `docs/plan-1217/K8-alt-weg.md`.

Ordre de pose : allumer la clé, puis jouer la migration. Paie : rien lu, rien effacé, rien modifié. Aucune clé allumée par la session.
