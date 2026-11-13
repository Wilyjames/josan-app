# Outils de relecture d'A.mig (relève 13.11 04:45Z)
- build-a36.sql : construit la base « prod après le 36 » depuis p34d. Il faut : p34d (prod d'avant le 35, droits Supabase par défaut) + les fichiers du 35 (VC39) et du 36 + m431340k.sql + la conversion CRLF des 6 corps (blocs DO). Les chemins pointent vers l'ancien scratchpad : remplace-les par supabase/migrations/<fichier> d'une copie de ee18deeb2c.
- Contrôles après construction : ln_* avec CR = 5 ; md5(prosrc) event_log_partition_anlegen = 7e4fffc1 ; teilrecht state:dokumente : 8 parts (dateien 6b2163b4, …, sicherung 1e75a136).
- t*.sql : les poses d'essai (begin/rollback) des verdicts de 04:10–04:27Z. psql -d a36 -f <fichier> depuis un dossier qui contient les migrations.
