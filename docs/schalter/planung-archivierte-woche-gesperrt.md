# `planung:archivierte_woche_gesperrt` — A2-sql-29 : une semaine déjà archivée reste fermée à l'écriture (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["planung:archivierte_woche_gesperrt"]` = « an ». Absente = AUS (mot pour mot aujourd'hui). Serveur : `supabase/migrations/20261113432890_a2m_plan_woche_archiv_garde.sql` (greffe sur la condition de la garde T21 de 20261112431170, dans `plan_woche_schreiben`).

**Profil** : Wer den Wochenplan schreibt (Disposition, Einsatzleitung).

**Ce que fait la clé** : AN : la garde T21 (semaine archivée = refus d'écriture) joue AUSSI sans `planung:woche_archivieren`. On peut donc retirer T21 (retour arrière) sans qu'une semaine archivée pendant T21 se réécrive en silence (écriture invisible : `plan_woche_lesen` ne la montre plus). La restauration (`papierkorb_wiederherstellen`) rend l'écriture comme avant.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : `update public.app_config set value = value - 'planung:archivierte_woche_gesperrt' where key = 'read_from';` ; complet : remettre la condition d'origine de 431170 sur la ligne marquée /* 20261113432520 */.

**Banc** : `src/__tests__/hotfix-1115/archiv-weg-pglite.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
