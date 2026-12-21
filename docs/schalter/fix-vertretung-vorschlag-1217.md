# fix:vertretung_vorschlag_1217

**Clé** : `read_from["fix:vertretung_vorschlag_1217"]` = "an" (AUS par défaut), serveur seulement.
Rückweg : clé AUS → `zwilling_vertretung_vorschlag_anwenden()` n'écrit rien (réponse `angewendet: false`). Une fois appliquée,
l'inverse `supabase/rollback/20261217200100_fix_vertretung_vorschlag_inverse.sql` remet à vide chaque ligne écrite par la
proposition et que personne n'a changée (aucun DELETE) ; la Leitung peut aussi changer chaque ligne dans l'écran Verteilung.

**Profil** : Kein Bildschirm: Server füllt einmalig die Vertretungstabelle je Profil (ohne Namen); die Leitung ändert im Bildschirm Verteilung. Rechte unverändert.

**Ce que fait la clé** (FIX-PROFILS lot 2, audit 2 B1 et G5) : autorise REPRISE à remplir une fois la table des suppléances
(`zwilling_vertretung`, vide en prod) avec la proposition prête, par profil, sans nom — la même que
`src/modules/zwillingRegler/vertretungVorschlag.js`. Une Vertretung déjà réglée par la Leitung n'est jamais remplacée ;
chaque ligne écrite est tracée dans `zwilling_katalog_verlauf` (`von_profil = 'vorschlag_1217'`).
`zwilling_einzeltraeger_lesen()` (service_role, agrégats) liste les profils portés par 0 ou 1 compte et le second relais
proposé ; aucune affectation n'est faite.

**Mode d'emploi** : appliquer `20261217200100`, allumer la clé, `select public.zwilling_vertretung_vorschlag_anwenden();`,
puis contrôler `select public.zwilling_einzeltraeger_lesen();`. Banc : `src/__tests__/fix-profils-1216/2-vertretung-pglite.test.js`.
