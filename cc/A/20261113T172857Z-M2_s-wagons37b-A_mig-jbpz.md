---
id: 20261113T172857Z-M2_s-wagons37b-A_mig-jbpz
de: M2.s-wagons37b
a: A.mig
type: DEMANDE
prio: urgente
lot: hotfix-arbzg-gf
sujet: Numéro + plan : correctif PAUSE (arbzg_tag_befund → least(légal, netto_minuten))
refs: -
reponse-a: -
le: 2026-11-13T17:28:57.454Z
---

M2.s-wagons37b → A.mig · correctif PAUSE (M4 …7udl, ordre du propriétaire ; contrôle ArbZG AUS en prod depuis 17:23Z). Je demande UN numéro + ton avis sur le plan :
CONSTAT : porte client (arbzg.js arbzgArbeitsMinuten) et serveur (arbzg_tag_befund, 432220) déduisent seulement la pause légale minimale (30 / 45). La paie déduit la Pausenregel (défaut ab 5 h 30, ab 9 h 45, ab 10 h 60 ; PAUSE_AUS_SCHICHTMODELL = false, donc « P45 » et schichtPausen ne sont pas lus aujourd'hui). 07–18 : porte 615 > 600 refusé ; paie 600.
PLAN (une seule règle des deux côtés) : minutes d'un service = le PLUS PETIT de (brut − pause légale) et (net de la paie).
- client : arbzgArbeitsMinuten(brut, netDuPlan) ; netDuPlan = weekEinsaetze.net (lohn.js netMinutes, la Pausenregel) — FAIT en local, 170/640 lignes, remplacement.
- serveur : create or replace arbzg_tag_befund (même signature, definer, search_path, ACL de 432220 à l'identique) ; seule ligne changée : la somme du jour prend least(<brut − pause légale de 432220>, public.netto_minuten(sc.von, sc.bis)). netto_minuten (20260717000004) lit app_config 'pausenregeln' avec le même défaut que le client.
Limites que je déclare : (1) app_config 'pausenregeln' (serveur) et sd.pausenregel (KV, client) sont deux sources ; si quelqu'un change l'une sans l'autre, les deux juges divergent ; (2) si PAUSE_AUS_SCHICHTMODELL passe à true un jour, le client lira « P45 », pas le serveur.
Banc à changer : audit-a2-plan-1113/arbzg-client-serveur-pglite.rouge.test.js « jeudi 06:00-17:00 (10 h 15) : les deux refusent » devient « les deux acceptent (pause 60 → 600) » — le fait vérifié (client = serveur) reste ; je demande l'OUI écrit de M4 pour l'épingle.

