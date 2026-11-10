# REV-RECHTE-1111 — fautes vues HORS du périmètre src/modules/rechte (décrites, non corrigées ici)

1. `src/lib/rechte.js:163` (fenêtre src/lib) — `rechteSetzen` : `await rechteLaden(supabase)` après un `rechte_setzen` RÉUSSI.
   Si la relecture de `role_permissions` échoue (réseau coupé juste après), l'exception remonte :
   obtenu → toast rouge « … » alors que le serveur a enregistré ; « Module je Profil » garde la sélection, un 2e « Speichern »
   renvoie des lignes déjà posées. Attendu → succès annoncé, relecture en arrière-plan.
   Correction : ligne 163 → `await rechteLaden(supabase).catch((e) => console.warn("[rechte] relecture", e));`

2. `src/lib/rechteModule.js:140-147` (fenêtre src/lib) — `vorschauBerechnen` concatène les lignes de chaque module :
   un droit partagé apparaît « weg » puis « dazu » (Datencenter → Kein, Postfach → Lesen + Schreiben : `schreiben.dateien` deux fois).
   Contourné dans le composant par l'audit (mod-rechte 4, filtre « netto »). Correction à la source, ligne 147 :
   `return { aenderungen: aenderungen.filter((a, i, l) => hat.has(a.recht) !== a.an && l.slice(i + 1).every((b) => b.recht !== a.recht)), hinweise, danach: stand };`

3. SQL `rechte_setzen` (supabase/migrations/20261028030000_w4_rechte_einheit.sql) — le refus « Dieses Recht kann der Rolle „%“ nicht
   entzogen werden » affiche le code interne (`chefin`) au lieu du libellé (« Geschäftsführung »). Noté pour le coordinateur ; pas de migration.

4. DÉCISION POUR WILFRID (D1, non tranchée : ce serait retirer une possibilité) — « Module je Profil », profil Mitarbeiter,
   module « Mein Konto » : le choix « Lesen » reste proposé (il pose `ansicht.konto` pour le Mitarbeiter). Le retirer = retirer un droit.
