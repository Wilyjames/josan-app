# KW47 « Main KORIDOR » : marquage P0 + allumage lohn:ohne_pause_schicht — commandes exactes (pour M4)

Prérequis : prod @9af8019d5b (contient le hotfix, écran compris). cwd = clone josan-app à jour (scripts/hotfix-1113/ohne-pause-markieren.mjs présent).
T=<dossier de travail hors dépôt> ; W=staging puis production. L'outil ne se connecte JAMAIS : lecture et écriture passent par TON outil RPC habituel (celui de l'import KW47 de 15:42Z / 16:04Z, même compte Dispo).

## A. Marquage (d'abord W=staging, puis W=production)
1. Lecture seule — ton outil RPC, compte Dispo :
   rpc plan_woche_lesen { "p_tag": "16.11-22.11.26" }   → enregistre la réponse ENTIÈRE (woche + gelesen + version) dans $T/lesen-$W.json
2. À BLANC (aucun réseau, rien écrit) :
   node scripts/hotfix-1113/ohne-pause-markieren.mjs $T/lesen-$W.json
   ATTENDU : une ligne par poste « Kasten b · Tag d : « 06:00-18:00 » → « 06:00-18:00 P0 » » (et « 18:00-06:00 » → « 18:00-06:00 P0 ») pour les SEULS Kästen dont le titre contient KORIDOR ; puis « N Zelle(n) zu markieren ». N = nombre de jours planifiés de ces 2 Kästen (7 + 7 si la semaine est pleine).
   Si une ligne vise autre chose que les 2 Kästen Main KORIDOR : STOP (option --titel "Main KORIDOR" pour serrer).
3. Arguments :
   node scripts/hotfix-1113/ohne-pause-markieren.mjs $T/lesen-$W.json --sortie $T/args-$W.json
   (contenu : { p_tag, p_woche, p_gelesen } ; p_gelesen = le « gelesen » lu en 1 → compare-and-swap : si le planificateur a écrit entre-temps, le serveur REFUSE, rien n'est écrit ; on reprend en 1.)
4. Écriture — ton outil RPC, même compte :
   rpc plan_woche_schreiben_zeile  < $T/args-$W.json
   ATTENDU : ok = true, kv = "server". Si ok ≠ true (refus CAS, ou porte ArbZG serveur 432610/432660 sans l'exception GF de KW47) : rien n'est écrit, me renvoyer la réponse (sans donnée de personne).
5. Relecture — ton outil : rpc plan_woche_lesen { "p_tag": "16.11-22.11.26" } → $T/apres-$W.json, puis
   node scripts/hotfix-1113/ohne-pause-markieren.mjs $T/apres-$W.json
   ATTENDU : « 0 Zelle(n) — nichts zu tun » (tout est marqué, idempotent).
Retour : réécrire $T/lesen-$W.json (la semaine d'avant) par le même RPC, p_gelesen = celui de $T/apres-$W.json.

## B. Contrôle visuel (règle du propriétaire) — EN LOCAL SEULEMENT
nav37 ne doit PAS ouvrir l'app du staging (règle permanente « personne n'ouvre l'app du staging ni de la prod »). Proposition : nav37 rend le Kasten marqué en local, avec la cellule « 06:00-18:00 P0 » / « 18:00-06:00 P0 » (déjà vu : …a4xr, …i2zt, défauts du hotfix 0). Si tu veux la semaine réelle, je peux fabriquer depuis $T/apres-staging.json une semaine de démo SANS nom de personne (titres et horaires seuls) pour son rendu local.

## C. Allumage (après A en staging ET en prod)
Lecture seule avant (sonde) :
  node scripts/v10/balayage/sql-mondes.mjs $W "select value->>'lohn:ohne_pause_schicht' as v from public.app_config where key='read_from'"
  ATTENDU : v = null.
Bascule :
  node scripts/v10/balayage/sql-mondes.mjs $W "update public.app_config set value = value || '{\"lohn:ohne_pause_schicht\":\"an\"}'::jsonb where key='read_from' returning value->>'lohn:ohne_pause_schicht' as v"
  ATTENDU : v = an   (le code lit exactement "an" : src/lib/ohnePauseSchicht.js, schalterAn(...) === "an")
Sonde après : la même que « avant » → v = an. Staging d'abord, puis production. err24 production 0.3 après 15 min.
Retour immédiat :
  node scripts/v10/balayage/sql-mondes.mjs $W "update public.app_config set value = value - 'lohn:ohne_pause_schicht' where key='read_from' returning value->>'lohn:ohne_pause_schicht' as v"   → v = null
Effet attendu : les postes marqués P0 = 12:00 h payées (au lieu de 11:00 h) ; tout autre poste inchangé ; la carte read_from est relue toutes les 5 min (pas de redéploiement).
Contrôle (lecture seule, sans donnée de paie sur le bus) : dans l'app LOCALE, semaine KW47 démo marquée : 12:00 h par poste KORIDOR (banc hotfix-lohn-ohne-pause-1113 le prouve déjà : 720 min AN, 660 AUS).
Aucune correction de paie par SQL : la seule écriture SQL est la clé de l'interrupteur (accord permanent, PROCEDURES « Interrupteur »).
