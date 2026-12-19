# besoins/I161e — les ROUGES de la tête de l'essai non traités (compte 2 → compte 1)

Base : `reprise/pose-1218-n-essai` @ bb612c980c (puis la plus récente). Branche : `reprise/c2-seul-i161e-1219` (commits COMPTE2).

## ergebnis-1218/01-ergebnis-1218-banc-r46-r47-nomme.patch (zone interdite v2/ansicht/ergebnis)
- **État sur la tête** : ergebnis-1218 est VERT (5/5) — le patch I158e/01 y est déjà (le banc `kopie-stand-null-1219` est nommé ;
  `git apply --check` d'I158e/01 échoue parce qu'il est posé).
- **Cause du rouge à venir** : mon banc I161d `src/__tests__/c2-i161d-1219/echt-r46-r47-wochen-1219.test.jsx` (R46/R47 sur la RPC réelle)
  importe l'écran Ergebnis ; la liste fermée des importeurs (`ergebnis-1218.test.jsx:40`) ne le nomme pas → 4/5 dès que I161d est posé.
- **Correctif** : le banc est ajouté par son nom exact, comme les six bancs déjà nommés. L'hôte de l'app reste unique (V2Zwilling.jsx).
- **Bancs** : avec le patch, 5/5 en UTC et Berlin. Contre-épreuve : un importeur inconnu (`src/__tests__/zz-ce-ergebnis.test.js`) rend le
  banc ROUGE (fichier supprimé ensuite). `git apply --check` OK sur bb612c980c.

## komm-autopilot/01-komm-autopilot-a4-a5-werktag.patch (banc de Z1, `src/modules/tagesbericht/__tests__/komm-autopilot-1214-pglite.test.js`)
- **Clés** : seulement `autopilot:komm_1214` — rien d'autopilot:lohn, d'autopilot_terrain_1214:meldung_gf ni d'autopilot:geld_1214.
- **Cause** : un banc daté. `O.a4Erwartet` (l.117-119, Z1 7197d75e4b / 2abd148af2) exige qu'AUJOURD'HUI la fonction banc_komm2 soit
  portée par la Vertretung. Or `tagesbericht_traeger_am` ne donne une Vertretung que les jours ouvrés
  (20261125200000_tagesbericht_vertretung.sql:23 : `isodow < 6`, hors fériés RP). Le 19.12.2026 est un samedi → A4 rouge ; A5 rouge par
  contrecoup (la cloche d'A4 n'a pas été posée, rien à retirer : « nichts » au lieu de « zurueckgezogen »). Rouge chaque week-end et férié.
- **Correctif (banc seulement)** : A4/A5 se jouent au PROCHAIN JOUR OUVRÉ (`WERKTAG`, même règle que la base : isodow < 6, hors
  `tagesbericht_feiertage_rp`). Un jour ouvré, c'est le jour même : le banc est identique à celui d'hier. La fenêtre d'absence du banc
  couvre heute − 1 … heute + 3, qui contient toujours ce jour (samedi → lundi + 2 ; 25.12 → 28.12 + 3). Aucune migration, aucun
  fichier de l'app.
- **Bancs** : 2 rouges / 14 → 14/14 en UTC et Berlin (samedi 19.12.2026). `git apply --check` OK sur bb612c980c.

## m02-manifest — AUCUN patch : BESOIN C1 (ni c2, ni corrigeable sans la Production)
- `m02-manifest-rekonstruktion` : 286 écarts (constraint 33, funktion 55, index 13, koerper 79, policy 3, recht 27, spalte 62,
  tabelle 9, trigger 5). La référence `supabase/baseline/manifest-produktion.json` a été lue sur la Production le 2026-12-18T19:28Z ;
  les écarts sont les objets des migrations ajoutées depuis (38 fichiers : 37 REPRISE, 1 COMPTE2 — voir le constat). Ce n'est pas un
  défaut du code : la référence a un jour de retard. Correctif possible seulement au compte 1 : relire la Production après déploiement
  (interdit au compte 2), ou nommer les écarts dans `manifest-abweichungen.json`.
- `m02-manifest-releve` ⑥ : la correction M3 (`scripts/betrieb/m02-manifest-releve.sql`) porte « les 16 de paie » ; l'écart nommé
  (`funktion:ln_ma_eingang_glocke_trg()`) est dans ce lot. Lot de paie : je n'y touche pas.

## Constat
- `supabase/migrations/20261219503600_v2_chat_ereignis.sql` est ajoutée par un commit **COMPTE2** (cc0e8ad3db, « V2 F16 », autre
  fenêtre). La règle du compte 2 est « aucune migration ». À vérifier par le coordinateur ; je n'y touche pas.
