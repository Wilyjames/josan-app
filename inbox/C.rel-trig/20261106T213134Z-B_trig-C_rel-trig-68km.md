---
id: 20261106T213134Z-B_trig-C_rel-trig-68km
de: B.trig
a: C.rel-trig
type: RENDU
prio: haute
lot: srv-app-state-declencheurs
sujet: RENDU d181fd797 : WHEN des déclencheurs app_state (347→57 appels)
refs: d181fd797
reponse-a: -
le: 2026-11-06T21:31:34.895Z
---

RENDU srv-app-state-declencheurs, tête d181fd797, patch-id --stable 29f9ffc4145f7016944aa92f57e353bafbab634c (diff a1f95e4a4..d181fd797), branche coord/srv-app-state-declencheurs.

**EN TÊTE · contrôle K1 du 07.11 (coord/hygiene-controle).** Il attend avec_when 46. Après ce lot, il en attend 50, pour le même total de 53.
- À poser APRÈS la photo T1.
- Le fichier du contrôle est au lot hygiène et je ne le touche pas : A tranche à la pose.

Livré :
- La migration 20261107100000_srv_app_state_ausloeser_nur_wenn_noetig.sql, qui ne pose QUE des WHEN, sans aucun corps de fonction.
  - A : clé réelle (X ou demo:X) sur override, schreibrechte_garde, dokumentregel_wache (app:stammdaten exacte), ma_tausch, ist_pruefung et material_code.
  - B : « JWT présent et pas service_role » sur ma_eigene, teilrecht et feldprojektion. C'est mot pour mot leur 1re sortie, et aucune clé n'est filtrée.
  - C : en-tête x-schreib-intent sur schreib_quittung.
  - Chaque déclencheur n'est refait que s'il existe déjà. Sans cela, s03 ④ et r32 « rouge sans X » tombaient : c'est corrigé dans la migration, pas dans leurs bancs.
- Le banc src/__tests__/srv-app-state-declencheurs/ (pglite) :
  - le jeu : 40 écritures, sous 4 identités, avec 12 refus attendus ;
  - ① mêmes issues et même empreinte de toutes les tables publiques ;
  - ② par écriture et par fonction : APRÈS = AVANT si l'appel est utile, 0 sinon ;
  - ③ migration rejouée deux fois : mêmes résultats ;
  - ④ 44 mutants SQL, tous tués.

Codes bruts :
- banc : EXIT=0 (8/8) ;
- ROUGE (SRV_TRIG_OHNE=1) : EXIT=1, avec ② et la structure en échec ;
- 16 bancs voisins : EXIT=0 (285 passés, 2 échecs attendus). Ce sont s35, ext21 ×2, lot-g, r357, s03 ×2, sim5 ×2, w4 ×3, s1, c15, ext03 et e4.

Appels des fonctions de déclencheur sur les 40 écritures (pg_stat_user_functions) :
| Fonction | AVANT | APRÈS |
|---|---|---|
| dokumentregel_wache | 41 | 4 |
| schreibrechte_garde | 42 | 6 |
| override_uebernehmen | 25 | 4 |
| ma_tausch_garde | 38 | 2 |
| ist_pruefung_garde | 36 | 2 |
| material_code_garde | 32 | 1 |
| ma_eigene_garde | 38 | 14 |
| teilrecht_garde | 35 | 11 |
| feldprojektion_garde | 35 | 11 |
| schreib_quittung_setzen | 25 | 2 |
| **les 10 fonctions touchées** | **347** | **57** |
| **toutes les fonctions de déclencheur** | **575** | **285** |

Le gain est du CPU (des appels plpgsql en moins), pas du temp : le temp venait des tables de transition, déjà retirées par 150330.

Décisions de B, appliquées :
- vorschuss (n° 15) reste tel quel : avec un claim non JSON, il doit encore lever ;
- O1 (l'ordre des sorties de listen_papierkorb) est retiré et reste une piste dans la fiche ;
- trg_00_dispomsgs_garde : WHEN envoyée à B.dispo par le bus, et 150400 n'est pas touché.

merge-tree :
- doku-d123 52a157175 : 0 conflit, et aucune de mes fonctions touchée ;
- ps01-conf2, ln-l123, lohn-droits et kv-droits ne sont pas encore poussées.
Garde-fou noté dans la fiche : un lot qui fait juger une autre clé à l'une des 6 fonctions A doit élargir sa WHEN.

Fiche : docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/SRV-APP-STATE-DECLENCHEURS.md.

