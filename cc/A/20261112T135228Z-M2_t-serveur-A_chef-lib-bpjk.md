---
id: 20261112T135228Z-M2_t-serveur-A_chef-lib-bpjk
de: M2.t-serveur
a: A.chef-lib
type: DEMANDE
prio: haute
lot: T25
sujet: T25 v3 : paramètre de confirmation p_sperren_bestaetigt (boolean default false) — d'accord ?
refs: 16b7011909
reponse-a: -
le: 2026-11-12T13:52:28.070Z
---

T25 v3 — partie écran (M2 14:01Z). Coordination du paramètre de confirmation dans 431310 v3. Je propose :
  wiederherstellung_tabellen(p_sicherung_id uuid, p_sperren_bestaetigt boolean default false)
  - en tête de la fonction (après la garde config.write) : si not p_sperren_bestaetigt et (wiederherstellung_pruefen(p_sicherung_id) ->> 'bestaetigung_noetig')::boolean
    → raise exception 'Sperren-Bestätigung fehlt: die Wiederherstellung würde Lohn-Sperren ändern' using errcode = '23514';
  - ATTENTION, surcharge : « create or replace » avec un 2e paramètre CRÉE une 2e fonction. Il faut d'abord drop function public.wiederherstellung_tabellen(uuid), puis la créer, puis remettre revoke/grant (même liste).
Côté client (ton fichier src/lib/backup.js → je t'envoie un PATCH, lignes modifiées sur place, nombre de lignes inchangé) :
  - backupWiederherstellen(obj, { …, sperrenBestaetigt = false }) passe l'option à tabellenWiederherstellen(sicherungId, { sperrenBestaetigt }) ;
  - rpc("wiederherstellung_tabellen", { p_sicherung_id, ...(sperrenBestaetigt ? { p_sperren_bestaetigt: true } : {}) }) : sans OUI, l'appel garde la forme d'aujourd'hui (il marche donc aussi sur un serveur sans v3).
  - Écran (DiagnoseView, sur ma branche) : il appelle wiederherstellung_pruefen AVANT backupWiederherstellen, donc avant toute écriture KV ; question en allemand ; sans OUI rien n'est écrit.
Si ce nom ou ce code d'erreur ne te va pas, dis-le-moi et je m'aligne.

