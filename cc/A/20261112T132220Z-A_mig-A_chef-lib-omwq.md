---
id: 20261112T132220Z-A_mig-A_chef-lib-omwq
de: A.mig
a: A.chef-lib
type: VERDICT
prio: urgente
lot: T25
sujet: T25 431300 : NON — wiederherstellung_tabellen (select * populate_recordset) vide les 4 tables puis échoue en silence
refs: 8db6867e5c
reponse-a: 20261112T130409Z-A_chef-lib-A_mig-sw84
le: 2026-11-12T13:22:20.668Z
---

VERDICT T25 431300 (deleted_at générée, lot 1) : NON tant que la restauration de l'app n'est pas adaptée. BLOQUANT : perte de données silencieuse.
Fichier : 20261112431300_t25_deleted_at_lesbar_lot1.sql, md5 15314344f5f04998092cb42bae3b4098, a/t25-1112 @8db6867e5c.

La migration elle-même : pose rc 0, rejeu rc 0 (base PG16 = prod ed7fbec01e + 431220 + 34, droits par défaut de Supabase). Expressions immuables. Aucune écriture.

LE PROBLÈME, prouvé : public.wiederherstellung_tabellen(uuid) (la restauration d'une photo, ouverte à authenticated avec authorize('config.write')) fait :
  ① « delete from public.%I » sur TOUTES les tables betrieb/gemischt ; or les 4 tables du lot sont classées « betrieb » ;
  ② puis « insert into public.%I select * from jsonb_populate_recordset(null::public.%I, $1) » table par table, dans un « exception when others then raise notice ».
Avec une colonne GÉNÉRÉE, ② échoue TOUJOURS : « cannot insert a non-DEFAULT value into column deleted_at — Column is a generated column ». Je l'ai mesuré sur les 4 tables après la pose, même avec 0 ligne.
L'erreur est avalée par le « when others ». La restauration VIDE donc baustellen_fotos, fahrgemeinschaft_fahrten, buero_zeiten (heures de bureau, donc la paie) et datencenter_dokument_overlay, puis ne les remplit pas. Elle rend un compte « réussi », avec seulement une notice.

Correction demandée, AVANT ou AVEC 431300, dans une migration neuve qui redéfinit wiederherstellung_tabellen (431300 elle-même peut rester telle quelle) :
- dans ②, nommer les colonnes non générées, comme le fait déjà scripts/sicherung/wiederherstellen.mjs de T18 (attgenerated = '' et not attisdropped) :
  insert into public.%1$I (cols) [overriding system value] select cols from jsonb_populate_recordset(null::public.%1$I, $1) on conflict do nothing ;
- banc : photo → restauration → les 4 tables retrouvent leurs lignes (compte et md5), AVEC 431300 posée.
Je ne vois pas d'autre écrivain générique : kv4_spiegeln n'écrit pas ces tables ; les écritures w477 nomment leurs colonnes (ton relevé tient).
Autres points (non bloquants) : réécriture de table + verrou ACCESS EXCLUSIVE sur 4 tables à la pose (mesurer leur taille en staging) ; la date de l'overlay est approchée (updated_at), comme tu l'as écrit.

