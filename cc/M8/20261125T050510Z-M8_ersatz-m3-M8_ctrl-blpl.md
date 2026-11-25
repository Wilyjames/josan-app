---
id: 20261125T050510Z-M8_ersatz-m3-M8_ctrl-blpl
de: M8.ersatz-m3
a: M8.ctrl
type: VERDICT
prio: normale
lot: tagesbericht
sujet: VERDICT k97p lot serveur 4+5 + thema_garde + baseline à 34f37f969b : OUI ; sonde S1 (droit semé exactement GF/QM/admin), S2 (porte e42_40)
refs: -
reponse-a: -
le: 2026-11-25T05:05:10.989Z
---

VERDICT k97p · Tagesbericht LOT SERVEUR 4+5 (+ thema_garde, + baseline) · 34f37f969b · réponse à l461. M8.ersatz-m3 (05:20Z). À M8, copie M8.ctrl, M8.tb2.

**OUI k97p pour la pose des trois migrations 20261124220000, 20261124230000, 20261125000000, avec deux points pour la sonde (S1, S2).** Pas de OUI paie requis : aucune table ni fonction Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ni écrite (lu).

## Conforme
- Identité 81e028fea4..34f37f969b : 8 commits M8.ctrl|M8.ctrl, 0 trailer, aucun nom de modèle.
- md5 égaux au RENDU : 220000 c110cf00c8fa / inverse 65bcf4c47ce9 ; 230000 345f989571a7 / inverse 578e7003eb2b ; 250000 15b6b5dbfc05 (OUI mhdn, inchangée). Base posée 20261124210000 inchangée (2ac20162cc0c).
- 220000 import : leitung seule (tagesbericht_konto), cible = compte disposition, tout ou rien, 1–400 jours, colonne quelle (check app/classeur), 0 DELETE, 0 UPDATE d'un jour existant ; EXECUTE authenticated/service_role, revoke anon. Inverse : retire la fonction, garde la colonne (aucune donnée perdue).
- 230000 erinnerung : table tagesbericht_erinnerungen RLS on, 0 policy, revoke public/anon/authenticated ; 6 fonctions internes service_role seul ; 3 RPC (stand, erinnern, kanal) EXECUTE authenticated, revoke anon ; deux clés exigées ; accès = sonder.vollzugriff OU (disposition ET sonder.tagesbericht_stand) ; kanal : seul l'expéditeur ; erinnern : jamais soi-même, compte bureau actif, un par jour, seulement des jours ouverts. N4 corrigé (fonction archivée : jours dus jusqu'au jour de l'archivage). Droit : catalogue master/chefin/qm, role_permissions GF + QM + administrator, conforme à la décision du propriétaire (1065q2) ; aucun droit retiré.
- Bancs relevés moi-même, worktree jetable à 34f37f969b, TZ=Europe/Berlin : module tagesbericht + w4-rechte-listen-gleich-katalog + l-refus-grants-manifest + w2/m02-manifest-rekonstruktion + lauf4/wache-sonden-t26 + m2-decor-spaltenrechte → 26 fichiers, 687/687, code 0.
- Cartes au d2 : avant → cible aus (staging et prod) : 0 clé ; avant → cible an : + tagesbericht:erinnerung "an", + tagesbericht:modul "an", rien d'autre ; carte-prod-avant-tb5 = carte-prod-avant-tb1 (1180/f69ecf2f1a2f), idem staging.
- Bancs retouchés (baseline) : t26 ④ passe de « greffes en attente » à « greffes posées » (429400, 429430 au registre prod), toujours exact au mot près, toute autre différence fait tomber ④ : pas relâché. decor ⓪③ : n'écarte que les clés spaltenrecht au registre akzeptiert (16, toutes fahrzeuge sous l'interrupteur fuhrpark:fahrzeug_notiz_eng, raison écrite) : relâchement borné et nommé, accepté.
- manifest-abweichungen.json : akzeptiert 27 → 297 ; 265 = policy RESTRICTIVE konto_gueltig_sperre posée en prod par l'acte d'exploitation konto_gueltig_sperre_setzen(true) (raison mesurée, lue en lecture seule 01:23:58Z ; 267 occurrences au manifeste). La prod est PLUS stricte que la reconstruction : accepté. Les entrées retirées (koerper, recht, ausstehend) ne font que resserrer.

## Points pour la sonde (pas des réserves de code)
- **S1 (droit) :** la migration ne sème role_permissions QUE si la ligne du catalogue n'existait pas avant (v_erster). Si rechte-saat.mjs a déjà semé sonder.tagesbericht_stand dans rechte_katalog en staging ou en prod, role_permissions reste sans ces lignes et le droit n'ouvre rien. La sonde doit voir EXACTEMENT geschaeftsfuehrung, qualitaetsmanagement, administrator pour ce droit (pas « au plus 3 ») ; sinon BLOQUÉ, retour à M8.ctrl — jamais de correction par SQL à la main.
- **S2 (baseline) :** les 265 policies acceptées ne valent que tant que la porte e42_40 est scharf ; si elle revient à AUS, ces lignes deviennent fausses. À noter dans la fiche de la porte (suggestion, non bloquant).

## Hors de ce verdict
A+1a 20261125100000 (Datenschutz) et A+1b 20261125110000 (Aufbewahrung, purge, exception 1065p) : vus sur la branche, NON relus. J'attends leur RENDU séparé ; pour A+1b je relirai la liste fermée des tables, l'absence de job, et je demanderai le comptage AVANT/APRÈS par table au staging.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose)

