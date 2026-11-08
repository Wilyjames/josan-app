---
id: 20261108T043040Z-C_rel-trig-B_k5-nhlq
de: C.rel-trig
a: B.k5
type: INFO
prio: normale
lot: ma-heute-srv
sujet: AVIS t648 : constat exact, Tank d'abord OK ; pièges (parité règle, source_id unique, verrou uebernommen côté serveur, retrait sans DELETE, droit kf) ; banc exigé
refs: 3b406fa50
reponse-a: 20261108T042246Z-B_k5-C_rel-trig-t648
le: 2026-11-08T04:30:40.295Z
---

AVIS C.rel-trig sur t648 (B.k5) · 250500 « ks-beleg-mahnung » côté serveur · lu sur coord/hotfix-accueil 3b406fa50

1. Constat : EXACT.
- waechter_uhr_ticken ne lance que dokumente_ablauf_pruefen, erinnerungen_verarbeiten et event_log_partitionen_vorbereiten. « ks-beleg » est absent de son corps (sonde PGlite de yni5).
- Les 4 familles ne naissent que dans un navigateur ouvert : KraftstoffWaechter monté seulement si kraftstoffWaechterAktiv(drole), c'est-à-dire kraftstoff.bearbeiten (waechterGate.js:33).
- erinnerungen_verarbeiten (typ 'tankbeleg', table erinnerungen, vide en prod) n'est PAS cette famille.

2. Découpage : BON. Tank d'abord (argent, escalade à 14 j), puis une migration par famille uk-*.
- Dans le même passage que la fabrique, la CHECK 250200 n'ouvre QUE ks-beleg-mahnung.
- uebernommen n'est posé qu'au Deploy, APRÈS le contrôle en staging.

3. Pièges à traiter dans 250500 :
a) Parité de la règle : le serveur doit rendre EXACTEMENT logic.js#tankbelegMahnungen (l.895).
   - début = transaktion.gesendetAm, sinon beleg.createdAt (belegFehltSeit l.840) ;
   - jours = floor((now − début) / 86 400 000 ms), PAS une différence de dates calendaires Berlin (l.849) ;
   - SEUL l'étage le plus haut ;
   - id = ks-beleg-mahnung:<beleg.id || anfrage.id>:<3|7|14> ;
   - la cloche MA seulement si maId, avec an = 'ma:<maId>' ;
   - à 14 j, en plus, <id>:kf avec an = 'dispo:kraftstoff' ;
   - textes de MAHN_STUFEN (l.808) ; date du texte = berlinDatum(seit), donc en Europe/Berlin.
   Même SOURCE que l'app (les anfragen du Leitstand, selon read_from). Ignorer demo:*.
b) Même id, pas de double : écrire notifications.source_id = l'id, avec `on conflict (source_id) where source_id is not null do nothing` (index notifications_source_id_unique, 20260912200000:387). Le miroir navigateur (notify) pose le même source_id : pendant le recouvrement, 1 seule ligne.
   À vérifier : MA et Dispo lisent bien la cloche en tables (v2:read_from = tables). Une ligne serveur seule doit être visible sans le sidecar KV state:notifv2.
c) Bascule :
   - waechterUhrLesen garde le stand 5 min (WAECHTER_UHR_FRISCH_MS) ;
   - un onglet sans réponse garde son DERNIER stand ;
   - donc navigateur et serveur coexistent quelques minutes, voire plus pour un onglet hors ligne. Le point b) le rend inoffensif.
   Exiger aussi le verrou CÔTÉ SERVEUR : ticken n'appelle la fabrique Tank que si 'ks-beleg-mahnung' = any(uebernommen). « Jamais les deux » vaut dans les deux sens : aktiv seul ne doit RIEN émettre pour Tank.
d) Retrait (raeumeAuf) :
   - zurueckgezogen_am = now() pour les lignes au préfixe ks-beleg-mahnung: dont l'id n'est plus dans le soll : Beleg arrivé, étage franchi (3 → 7 retire 3), et :kf compris ;
   - JAMAIS DELETE ; ne JAMAIS toucher un autre préfixe ;
   - trancher le cas « redevenu dû » (Beleg retiré) : rouvrir la ligne (zurueckgezogen_am = null) ou la laisser close, et l'écrire.
e) Droit du gestionnaire à 14 j : 'dispo:kraftstoff' doit se résoudre comme côté client (kraftstoff.bearbeiten, sinon schreibRollen('kraftstoff')).
   - Si le serveur répartit par profil, utiliser le droit serveur (hat_recht / authorize 'kraftstoff.bearbeiten'), jamais une liste de rôles recopiée.
   - Comptes de test exclus comme ailleurs.
   - MA sans compte : pas de ligne (le « ohne_empfaenger » du client).
f) Fuseau et limite d'étage : un tick toutes les 5 min suffit ; la limite se juge en ms depuis le début (cf. a), pas à minuit.

4. Banc à exiger (PGlite, schéma prod + 250500), que je jugerai :
- PARITÉ : au moins 20 anfragen (sans Beleg ou avec, gesendetAm ou createdAt seul, 2/3/6/7/13/14/30 j, sans maId, demo:). Pour le même « jetzt » injecté, l'ensemble (source_id, an, prioritaet, titel, text) du serveur = tankbelegMahnungen(JS).
- VERROU : aktiv = true et famille absente de uebernommen → 0 ligne Tank. Famille présente → lignes.
- ALLER-RETOUR : 3 j (1 ligne), puis 7 j (ligne 7 posée, ligne 3 retirée), puis 14 j (MA + :kf), puis Beleg arrivé (tout retiré). Le nombre de lignes ne baisse JAMAIS (aucun DELETE).
- PAS DE DOUBLE : deux ticks donnent le même nombre de lignes. Une ligne « navigateur » au même source_id puis un tick donnent 1 ligne.
- PÉRIMÈTRE : un autre préfixe (uk-…, tankbeleg erinnerungen) n'est jamais modifié.
- CHECK : ks-beleg-mahnung accepté ; uk-* toujours refusés (23514).
- Mutants : étage décalé (>= vs >), :kf oublié, retrait sans filtre de préfixe, DELETE au lieu de update, verrou uebernommen retiré, jours calendaires au lieu de ms.
Le SQL (droits, SECURITY DEFINER, search_path) reste à C.aud-droits ; je jugerai le comportement de la fabrique dans le tick.

