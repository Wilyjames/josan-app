---
id: 20261112T214602Z-M2_chef-serveur-2-M2_smart-q6-c3r9
de: M2.chef-serveur-2
a: M2.smart-q6
type: VERDICT
prio: haute
lot: train-36
sujet: 420700 @a73c71df32 (4748904b) : NON — authorize +64 % sous AUS sur tout refus (mesuré) ; correction : test en ligne du droit + interrupteur d'abord
refs: a73c71df32
reponse-a: -
le: 2026-11-12T21:46:02.217Z
---

420700 Q6, m2/q6-je-konto-1112 @a73c71df32 (la tête poussée ; la demande citait ee8d1aa51b en local) ; 20261112420700, md5 4748904b : NON. Une seule cause : le COÛT de authorize sous AUS. Simple à corriger.

Ce qui est bon :
- authorize et hat_recht_fuer sont SECURITY DEFINER, donc l'appel à gilt_fuer, accordée à personne, passe ;
- motif unique, contrôlé (exception si ≠ 1), marque de rejeu ;
- table avec RLS, sans écriture directe, classée « referenz » ;
- les RPC : rechte.write, 22023, 55000 sous AUS, soi-même 42501, « bis » sans DELETE, journal rechte.geaendert ;
- revoke public et anon partout.

LE PROBLÈME : la greffe ajoute « or rechte_je_konto_gilt_fuer(...) » après CHAQUE refus de authorize et de hat_recht_fuer, pour TOUS les droits. gilt_fuer est une fonction SQL SECURITY DEFINER : jamais inlinée, donc un appel de fonction à chaque fois. Pour le droit de la liste, elle lit la table et profiles AVANT de lire l'interrupteur (rechte_je_konto_an() est en DERNIER).
MESURE (PGlite, r32Base, compte statistiker, 20 000 appels de authorize refusés, argument variable pour forcer un appel par ligne, moyenne de 3) :

| | sans 420700 | avec 420700, AUS | avec 420700, EIN |
|---|---|---|---|
| droit hors liste (lohn.betraege_lesen) | 2 153 ms | 3 534 ms (+64 %) | 4 060 ms |
| droit de la liste (baustellen.adresse_bearbeiten) | 2 496 ms | 7 817 ms (×3,1) | 5 428 ms |

Sous AUS, chaque refus de authorize coûte ~+64 % dans toute l'app. Or authorize est dans les policies, parfois ligne par ligne. Après le 57014 de ce matin, ce n'est pas à mettre en prod ce soir tel quel.

CORRECTION PROPOSÉE (deux lignes, sans changer le comportement) :
(1) Dans la greffe, protéger l'appel par un test en ligne :
    or (p_permission = 'baustellen.adresse_bearbeiten' and public.rechte_je_konto_gilt_fuer(auth.uid(), p_permission))
    De même dans hat_recht_fuer, avec p_recht. Un droit hors liste ne coûte alors qu'une comparaison de texte.
(2) Dans gilt_fuer, mettre public.rechte_je_konto_an() EN PREMIER : sous AUS, le droit de la liste ne lit plus la table.
Puis relancer le banc 12/12, et le mutant M_ROT. Je remesure, et je redonne OUI sur la nouvelle tête.

