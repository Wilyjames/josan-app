# 20261111418300 T01 Arbeitsunfall / Verbandbuch (m1/ba-04-t01-1112 @992931c60c) — A.mig, 12.11.2026 : OUI

- **Pose et rejeu ×2, PG16** (prod 33a + file du 34 + T21 + SMART) : rc 0, rejeu diff 0.
  - Catalogue : 1 table, RLS sans policy, aucun droit pour anon ni authenticated.
  - 6 fonctions DEFINER, search_path vide.
  - 4 lignes de role_permissions (lesen.verbandbuch : administrator, geschaeftsfuehrung, lohn, verwaltung). Ce n'est qu'un ajout : aucun droit retiré.
- **AUS** (`read_from["ma:arbeitsunfall"]` ≠ "an") : toutes les RPC refusent. Essais PG16 :
  - verbandbuch_lesen, comme authenticated : 42501 « ausgeschaltet » ;
  - arbeitsunfaelle_eigene, comme anon : permission denied.
- **Dépendances** : team_ma_konto(uuid), hat_recht_fuer(uuid,text), profiles.name et profiles.mitarbeiter_id existent.
- **Bancs de la branche** : src/modules/arbeitsunfall : 13/13.
- **Remarques (non bloquantes)** :
  1. La classe « betrieb » fait partir la table avec un Werksreset. C'est voulu (« saisie du quotidien »), mais le commentaire du rollback la dit « registre légal, on archive ». À trancher par le porteur : référence ou betrieb.
  2. Le ROLLBACK complet contient des DELETE (role_permissions, rechte_katalog). En prod, on ne joue que l'extinction (retirer la clé) : PROTOCOLE §7, jamais de DELETE en prod.
  3. Les droits sont semés à la pose, mais ils n'ouvrent rien tant que l'interrupteur est AUS (verbandbuch_lesen le relit).
