# `datei:eigene_mit_rolle` — A20 : un Mitarbeiter n'écrit que SES fichiers ; des claims sans rôle ne passent plus (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["datei:eigene_mit_rolle"]` = « an ». Absente = les deux corps d'avant, octet pour octet. Serveur : `supabase/migrations/20261113433720_a20_file_a1_claims.sql` (`app_state_a20_an`, greffes de `app_state_schreibbar` et `app_state_ma_datei`).

**Profil** : Mitarbeiter (Upload eigener Dateien: Antrag, Quali, LN); jeder Client, der file:* schreibt.

**Ce que fait la clé** : AN : un dépôt neuf file:<id> déjà désigné par la pièce d'un AUTRE (auteur noté ≠ soi, Antrag/Quali d'un autre maId, LN d'un autre « wer ») est refusé comme fichier d'autrui ; des claims JWT sans rôle connu (ni authenticated ni service_role) ne peuvent plus écrire file:* (RLS 42501).

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : `update public.app_config set value = value - 'datei:eigene_mit_rolle' where key = 'read_from';` → les fonctions rendent faux, les corps continuent comme avant. Aucune donnée écrite par la clé.

**Banc** : `src/__tests__/t42-sql/a20-file-a1-claims-pglite.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
