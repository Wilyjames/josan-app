# L5 · résultat de la lecture (M4, 12:03Z) — prod et staging identiques
- ① pg_cron 1.6.4 présent ; job team-anforderung-auto-erinnern actif, */15 (jobid 14 en prod, 19 en staging).
- ② q3/q4 du fichier : cron.job_run_details n'a PAS de colonne jobname (erreur 42703). Rejoué par jobid : 323 passages sur 7 jours, tous « succeeded » (du 2026-11-11 03:30 au 2026-11-14 12:00), return_message « 1 row ».
  → À corriger dans le fichier : filtrer par jobid (sous-requête sur cron.job), pas par jobname.
- ③ 0 marque auto_vor/auto_nach sur 30 jours ; 0 ligne dans le journal. MAIS 0 team_anforderung créée sur 30 jours : le cron tourne à vide parce qu'il n'y a rien à prévenir, pas parce qu'il est en panne.
- ④ 0 cas nach-frist non prévenu, 0 cas vor-frist : aucun défaut mesuré.
- ⑤ empreintes identiques prod = staging : auto_erinnern 441d54a0…, team_ma_konto dffb3cd4… (toutes deux security definer).
RETIRÉ 12:05Z : pas de « Letzte Erinnerung » (m-R1 couvert, le reste est R1 ancien, refusé). L5 = lecture seule.
