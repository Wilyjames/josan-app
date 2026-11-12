# T37 20261112402110 et T44 20261112402130 — A.mig, 12.11.2026

Base PG16 : prod 33a + lot D + les 21 + 402100, dans l'ordre de FILE-34. Puis 402110 et 402130, rejeu ×2 : rc 0, rejeu diff 0.

## 402110 T37 ArbZG streng (a/t37-1112 @146762e693) : OUI
- Pose :
  - 1 table arbzg_ausnahmen (RLS, SELECT authenticated si app_state_drole() non nul, classe betrieb) ;
  - 2 constraint triggers DIFFÉRÉS (zuweisungen, schichten) ;
  - 6 fonctions, aucune exécutable par anon.
- AUS (`read_from["planung:arbzg_streng"]` ≠ "an") : les déclencheurs rendent sans rien lire. Aucun refus.
- Bancs t37 : 20/20.
- Remarques avant EIN (non bloquantes pour la pose) :
  1. Aucune exemption pour les écritures serveur (service_role, miroirs KV du plan, josan.intern). Sous EIN, une écriture miroir qui laisse un jour > 10 h ou un repos < 11 h fait échouer toute la transaction au COMMIT. À vérifier avant d'allumer.
  2. L'exception est réservée au drole « chefin » écrit en dur, pas à un droit du Rechte-Editor.
  3. arbzg_ausnahme_setzen n'est pas gardée par l'interrupteur, ce qui est sans effet tant qu'AUS. La lecture de la table est ouverte à tout profil Dispo : le texte « grund » sera lisible par tous les bureaux.
  4. Le déclencheur différé tourne pour chaque ligne écrite, même en AUS (une lecture d'app_config au commit). C'est un coût, pas un droit.

## 402130 T44 rappels quotidiens (a/t44-1112 @3bf7bc285b) : OUI
- Pose : 2 fonctions DEFINER fermées à authenticated et anon, et le job pg_cron « notify-auto-taeglich » à 06:41 UTC. pg_cron est absent en local, d'où une NOTICE.
- AUS (`read_from["notify:auto_taeglich"]` ≠ "an") : notify_auto_taeglich() rend {lauf:"aus"} sans rien lire ni écrire (vérifié). Le job tourne chaque jour, mais il est muet tant qu'AUS.
- Dépendances présentes : e6_glocke_setzen, uw_massgeblich, dok_ablauf_ma_soll, e6_js_berlin_tag, profiles.droles. notify_auto_taeglich_soll(current_date) s'exécute (0 ligne en local).
- Bancs t44 : 5/5.
- Remarque : jamais de DELETE (retrait par zurueckgezogen_am). Rollback : cron.unschedule et drop.
