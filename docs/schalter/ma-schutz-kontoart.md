# Interrupteur · read_from["ma:schutz_kontoart"] — la protection du Mitarbeiter tient au type de compte ; la colonne « Mitarbeiter » des droits est verrouillée

M1.a3-sql, train 39, E7 (audit trains 1–37). Migration `20261113433010_e7_k1_ma_schutz_kontoart.sql` (reprise, en une, de 20261031110600_k1_ma_schutz_kontotyp, 20261031136600_k1_ma_schutz_nach_sakra et de la part app_state_ma_sitzung de 20261031120000_k3_sakra_ln_aendern, jamais posées ; numéro A.mig). **DROITS. Standard AUS** (clé absente). Seul le coordinateur bascule : staging d'abord, puis prod.

## Pourquoi
- Décision du propriétaire (QCM 30.10.2026) : S1 « protection selon le type de compte » ; S1.b « verrouiller la colonne Salarié à l'écran Droits, sauf pour les droits prévus pour les salariés ».
- Prod : `app_state_ma_sitzung()` reconnaît un MA à « aucune de ses rôles n'a de ligne dans role_permissions ». Une seule ligne `('mitarbeiter', <droit>)` (un Haken à l'écran des droits) éteint la garde Mitarbeiter (trg_15) pour TOUS les comptes MA : un MA peut alors réécrire les données d'un autre.

## Porte AN
- `app_state_ma_sitzung()` : la règle de prod est évaluée d'abord (inchangée) ; si elle dit « pas MA », la session est quand même MA quand le compte est un compte Mitarbeiter (profiles.role = 'mitarbeiter' ou rôles = {mitarbeiter}).
- `rechte_setzen(jsonb)` : donner à la rôle `mitarbeiter` un droit que `rechte_katalog.standard` ne prévoit pas pour elle → **42501**. Les droits prévus pour le Mitarbeiter (Sakra & co.) restent attribuables ; retirer reste possible ; les autres colonnes ne changent pas.
- AUS : les deux fonctions rendent exactement ce que rend la prod (20261103120000, 20261028030000).

## Qui perd quoi à AN (monde de la matrice RLS, droits de PRODUCTION)
- **Comptes Mitarbeiter** (ma, ma2) : rien ; ils restent protégés par la garde Mitarbeiter même si une ligne `mitarbeiter` existe (aujourd'hui ils la perdraient).
- **Comptes Dispo** (dont un compte Dispo « marqué » d'un mitarbeiter_id) : inchangés, toujours sessions Dispo.
- **Qui a « Rechte ändern »** (administrator) : perd la possibilité de cocher, dans la colonne Mitarbeiter, un droit non prévu pour le Mitarbeiter.
- anon : rien avant, rien après.

Banc : `src/__tests__/e7-1113/k1-ma-schutz-kontoart-pglite.test.js` (AUS = prod, défaut reproduit ; AN ; retour = AUS ; droits des fonctions ; anon 42501). Mutants tués : verrou sans clé, session sans clé, tout compte MA. Mutant équivalent : une seule des deux conditions « type de compte » (pour tout compte d'aujourd'hui, les rôles se déduisent de profiles.role ; 20261031136600 le note).

## Avant de basculer (staging, puis prod), en lecture seule
```sql
select count(*) from public.role_permissions where rolle = 'mitarbeiter';   -- les lignes qui éteignent la garde aujourd'hui
```
Contrôle à l'écran (local seulement) : écran Droits, colonne Mitarbeiter : cocher un droit non prévu → refus.

## Basculer / retour
```sql
update public.app_config set value = value || '{"ma:schutz_kontoart":"an"}'::jsonb where key = 'read_from' returning value->>'ma:schutz_kontoart' as v;   -- AN
update public.app_config set value = value - 'ma:schutz_kontoart' where key = 'read_from';                                                          -- retour
```

## Depuis le 23.12.2026 (C1, 20261223150600 et 20261223150700)
Le rôle `mitarbeiter` porte une ligne : `ln.sakra_aendern`. **Ne plus éteindre cette clé** tant que la ligne existe : la garde Mitarbeiter tomberait pour tous. Pour l'éteindre quand même : d'abord `supabase/rollback/20261223150700_sakra_recht_1223_inverse.sql`.
