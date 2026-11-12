# T38 (R10 audit_kette) + R16 (pruefer_zugang) × sauvegarde / restauration T25

Décision M2 (12.11.2026, 22:26Z) : **T38 + R16 + 431360 restent HORS du train 36.** On ne pose rien qui puisse casser une restauration. Fiche pour le propriétaire.

## Le problème

Les deux tables neuves sont « nur anhängen » : elles refusent UPDATE, DELETE et TRUNCATE pour **tout** rôle, propriétaire compris.

- `supabase/migrations/20261112431110_m2_t38_r10_audit_kette.sql` l.66 : `raise exception 'audit_kette: nur anhängen …' using errcode = '42501'` ; triggers l.70-76 (`before update or delete`, `before truncate`).
- `supabase/migrations/20261112431120_m2_t38_r16_pruefer_zugang.sql` l.71-76 : même chose pour `pruefer_zugang`.
- `audit_kette` est une chaîne de hachage sur `event_log`, nourrie par `trg_98_audit_kette` (`after insert on public.event_log`, 431110 l.124-126).

La sauvegarde et la restauration choisissent leurs tables par `tabellen_klassen` :

- Sauvegarde : `supabase/migrations/20260912290000_k3_sicherung_der_tabellen.sql` l.40 : `where klasse in ('betrieb','gemischt')`.
- Restauration (T25) : `supabase/migrations/20261112431310_t25_wiederherstellung_spalten_benannt.sql` l.113 : même filtre ; l.120 `execute format('delete from public.%I', k.tabelle)` ; l.123 `exception when foreign_key_violation` — **seule** cette erreur est rattrapée.

## Ce qui se passe selon la classe

| classe | sauvegarde | restauration | effet |
|---|---|---|---|
| `betrieb` / `gemischt` | prise | `delete from` → 42501, non rattrapé | **la restauration entière échoue** |
| `system` | ignorée | ignorée | la chaîne garde les maillons d'événements effacés par la restauration ; `trg_98` en ajoute de nouveaux pour chaque `event_log` réinséré → la chaîne ne correspond plus au journal |
| sans classe | — | — | la garde `feld-merge-klassen-104000` rougit (« keine Tabelle ohne Klasse ») |

`event_log` est en `betrieb` en prod ; `app_state` en `system`.

## Les trois options

- **(a)** Les deux tables en `system`, et T25 reconnaît la chaîne : après restauration, un maillon « reprise » (ou un nouveau départ de chaîne) qui dit quelle sauvegarde a été remise. `pruefer_zugang` n'est alors pas restauré : à dire au propriétaire (les accès de contrôleurs survivent à une restauration).
- **(b)** Les deux tables en `betrieb`, et la restauration SAUTE les tables « nur anhängen » (une liste ou une colonne de `tabellen_klassen`), ou les vide sous un rôle autorisé par le trigger. Il faut alors aussi décider ce que devient la chaîne pour les événements remis.
- **(c)** T38 et R16 hors du train tant que (a) ou (b) n'est pas tranché. **Choisi le 12.11.**

## État

- Branche : `a/chef-uniques-t38r16-36-1112` @1f509ab365 (T38 + R16 remis + 431360), garde `feld-merge-klassen` verte, **non montée**.
- A.mig avait donné un OUI (21:54Z) sur la pose seule (essai PG16 dans `begin … rollback`) ; l'essai ne jouait pas de restauration.
- Numéro 431360 réservé (A.mig).
