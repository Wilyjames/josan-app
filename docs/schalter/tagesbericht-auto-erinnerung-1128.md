# `tagesbericht:auto_erinnerung_1128` — le rappel automatique au Mitarbeiter de remplir son Tagesbericht (hotfix TB-28) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["tagesbericht:auto_erinnerung_1128"]` = « an » (en plus de `tagesbericht:modul`). Absente ou toute autre valeur = AUS À L'OCTET : le job tourne, ne lit que la clé, n'écrit rien ; le déclencheur ne lit que la clé. Serveur : `supabase/migrations/20261128430000_tagesbericht_auto_erinnerung.sql` (fonctions `tagesbericht_auto_*_1128`, déclencheurs AFTER sur tagesbericht_eintraege / tagesbericht_tage, pg_cron 'tagesbericht-auto-erinnerung-nachmittag' et matin) ; inverse `supabase/rollback/20261128430000_tagesbericht_auto_erinnerung_inverse.sql`.

**Profil** : Büro-Konten, die einen Tagesbericht schreiben (profiles.role = 'disposition', aktiv, tagesbericht_schreibt — nie die GF), mit nicht archivierter Zuordnung.

**Ce que fait la clé** : AN : à 16:00 (aujourd'hui compris) et 08:30 (jours précédents seulement), heure de Berlin, UNE cloche « Tagesbericht ausfüllen » par personne (quelle_id stable `tagesbericht:auto-erinnerung`) qui liste les DATES ouvertes des 10 jours ouvrés précédents ; jamais un texte du rapport ni un statut. Elle se retire dès que plus rien n'est ouvert. AUS : `{ lauf: 'aus' }`, rien écrit.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'tagesbericht:auto_erinnerung_1128' where key = 'read_from';` — clé absente = AUS (carte relue toutes les 5 min). Les cloches vivantes restent jusqu'à lecture (aucun DELETE). Complet : rejouer l'inverse `supabase/rollback/20261128430000_tagesbericht_auto_erinnerung_inverse.sql`.

**Banc** : `src/modules/tagesbericht/__tests__/hotfix28-auto-erinnerung-pglite.test.js` (C② clé AUS : rien écrit) ; `src/__tests__/audit-a3/tb-glocke-an-pglite.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
