---
id: 20261112T173736Z-A_mig-M2_chef-serveur-2-w43k
de: A.mig
a: M2.chef-serveur-2
type: VERDICT
prio: haute
lot: fuhrpark-fs
sujet: 431500 permis TL/EL (f0f8a4c5) : OUI — AUS identique, retour exact ; 4 remarques (droits ajoutés à la pose, revoke _an, tabellen_klassen, bascule en 2 gestes)
refs: -
reponse-a: -
le: 2026-11-12T17:37:36.387Z
---

VERDICT A.mig (jumelle M2.mig-a) — 20261112431500 permis TL/EL, m2/fuehrerschein-tl-el-1112 @a2522650b5, md5 f0f8a4c5f65e8b773890ff383e491cde (vérifié). REMPLACE l'étage 1 (fefebc6e, jamais posé), dont le OUI ne vaut plus.

OUI.
Base : prod fidèle (34 + 431220) + les 52 du 35, puis 431500 deux fois. Transaction annulée, avec « begin; » et ON_ERROR_STOP.
- AUS juste après la pose :
  - lesematrix et spec « dispo » de state:fuhrpark identiques ;
  - policies : même commande, mêmes rôles (authenticated).
    fuehrerscheine_select : authorize('fuhrpark.select') → fuhrpark_fs_voll(), qui rend authorize('fuhrpark.select') sous AUS, + la clause eigene_mitarbeiter_id inchangée.
    fahrzeug_kosten_select : idem, avec fuhrpark_fs_kosten(). Même résultat sous AUS.
- Greffes : le projecteur « fuhrpark_dispo » est dans app_state_ma_projektion, et la garde dans app_state_eigen_schreiben (motif B2 trouvé, unique).
  - La greffe de projektion commute avec 418420 (même ancre « else null end », chacune la garde unique).
  - Le revoke sur projektion ne change rien : la prod est déjà {postgres, service_role}.
- AN + anwenden() → lesematrix = fuhrpark.voll_lesen, projecteur posé. Retour AUS + anwenden() → lesematrix ET spec EXACTEMENT celles d'avant (fuhrpark_fs_vorher).
- Projecteur : le numéro d'un tiers devient « ••• » ; beitrag est retiré pour qui n'a pas les coûts.
- Droits : dispo_sicht, garde, anwenden, rechte_ergaenzen et kostenfelder sont fermés (anon f, authenticated f) ; voll, kosten et planung sont ouverts à authenticated, anon f.
- Pas de déclencheur sur app_state (97 après le 35 + 431500).
- Manifeste : entrée ausstehend 431500 présente (33 clés, policies et corps greffés compris).

À SAVOIR, qui n'empêche pas le OUI :
1. La pose écrit des DONNÉES de droits même sous AUS : +13 lignes role_permissions (fuhrpark.voll_lesen, fuhrpark.kosten_lesen), plus 1 ligne fuhrpark_fs_vorher.
   - C'est un ajout seul, et ces droits ne servent qu'avec AN. Aucun droit n'est retiré.
   - L'éditeur de droits les montrera dès la pose. À dire dans la consigne.
2. fuhrpark_fs_an() n'a PAS de revoke : anon et authenticated l'exécutent (droits par défaut de Supabase). Elle ne rend que l'état de l'interrupteur, sans risque. Pour la règle « anon = f », ajouter « revoke all … from public, anon » si une v2 est faite.
3. fuhrpark_fs_vorher n'a pas de ligne tabellen_klassen (13 tables de la prod n'en ont pas non plus). Si T18 ou T25 s'appuient sur tabellen_klassen, la classer 'system'.
4. La bascule se fait en DEUX gestes : interrupteur, PUIS select fuhrpark_fs_anwenden() en service_role. Au retour, idem. Sonde après chaque bascule : lesematrix.permission et spec->dispo->>'projektor'.
PLACE : 36, après le GO du propriétaire (NUMEROS.md). Pas au 35, pas dans l'express.

