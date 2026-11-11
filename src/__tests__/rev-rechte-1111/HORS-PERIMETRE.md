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

3. SQL `rechte_setzen` — le refus « Dieses Recht kann der Rolle „%“ nicht entzogen werden » affichait le code interne (`chefin`).
   FAIT (décision n° 29) : migration NEUVE `supabase/migrations/20261111303000_rechte_setzen_rollenname.sql` (texte seulement,
   corps repris de 20261028030000, jamais réécrite) ; banc `rechte-setzen-rollenname-pglite.test.js` ; manifeste `ausstehend`.

4. D1 — TRANCHÉ par Wilfrid (décision n° 24) : NON. « Lesen » de « Mein Konto » reste proposé au Mitarbeiter ; rien ne change.

5. `supabase/seed.sql:158-163` (P019-F7, monde de banc seulement, hors périmètre) — le seed redonne `rechte.write` à
   `geschaeftsfuehrung` et `teamleiter` ; en production seul l'Administrator l'a (Inhaber 27.10.2026, rechte_setzen le refuse
   à tout autre). Obtenu → les bancs PGlite jouent un GF/Teamleiter qui peut changer les droits ; attendu → seul l'Administrator.
   Correction proposée : lignes 158-163 →
   `-- Matrices de droits : Administrator seul (Inhaber 27.10.2026, W4).`
   `insert into public.role_permissions (rolle, permission) values ('administrator', 'rechte.write') on conflict do nothing;`
   (en gardant le nombre de lignes : deux lignes de commentaire). ATTENTION : `src/__tests__/w4/w4-rechte-einheit-pglite.test.js:153-161`
   appelle `rechte_setzen` en Teamleiter (TL) et s'appuie sur ce droit du seed : à réécrire aussi strict (appel en Administrator)
   dans le même commit. Aucun droit de PROD touché, aucune migration.

Points 1 et 2 : décision « recommandation la plus prudente » → ils restent à la fenêtre src/lib (y écrire d'ici créerait une
collision) ; le point 2 est déjà neutralisé dans le composant (filtre « netto », mod-rechte 4).
