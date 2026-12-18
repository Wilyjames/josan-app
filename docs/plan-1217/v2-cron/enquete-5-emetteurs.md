# Enquête cron — 5 émetteurs de signalPlan.js « sans cron.job en prod » (V2-TERRAIN, 18.12.2026)

Lecture des migrations et des sources seulement. Prod : `docs/plan-1217/einstellung/ist-prod.json` (lu le 18.12, 20:30Z), champ `cron` et `read_from`.
Banc qui fige le constat : `src/modules/signale1216/__tests__/cron-emetteurs-1218.test.js` (UTC + Berlin, 6/6).

## Constat : les 5 sont déjà menés par un job présent en prod

| Émetteur (signalPlan) | Signal | Mené par (prod) | Chemin | Pourquoi pas de job à son nom |
|---|---|---|---|---|
| `erinnerungen-verarbeiten` | bestaetigung_offen | **waechter-uhr** (*/5) | `waechter_uhr_ticken()` étape ② appelle `erinnerungen_verarbeiten()` (dernier corps : 20261130194100) | `cron.schedule` de 20260717100002 conditionnel à pg_cron, absent à l'époque ; 20260925090100 ne l'a pas rattrapé exprès (« décision à part ») ; la Wächter-Uhr l'a repris |
| `dokumente-ablauf` | dokument_ablauf | **waechter-uhr** | étape ① appelle `dokumente_ablauf_pruefen()` ; + `ma-fristen-glocken#dok` (E6, 20261105040000) | même cause (20260718400000 conditionnel, jamais rattrapé) |
| `l7-aufgabe-eskalation` | aufgabe_faellig | **waechter-uhr** | étape ⑥ appelle `aufgabe_eskalation_fuehren(now())` (20261130131000), clé `koordination:eskalation_server_1130` = an | jamais un job : nom de source seulement |
| `autopilot-verw-nk-fristen` | nk_frist | **netz-vorschlaege** (*/15) | groupe « regel » : `tagesbericht_netz_ereignisse_regel()` lit `verw_nk_offene_schritte(now())` (20261214120700) ; clés `netz:regel_server_1204`, `autopilot:verw_1214`, `zwilling:autopilot_1214` = an | par conception « sans pg_cron, appelé par personne » (20261214180100) : le Netz relance |
| `autopilot-res-psa` | bestand_niedrig | **netz-vorschlaege** | groupe « psa » : edge function → `tagesbericht_netz_ereignisse_psa()` (20261214170100), sous `autopilot_darf('res', 1)` ; clés `autopilot:res_1214`, `zwilling:autopilot_1214` = an | jamais un job : groupe D2 du Netz |

Précisions :
- `waechter_uhr.aktiv = true` depuis 20261120233000 (l3_waechter_uhr_aktiv) ; `waechter-uhr` est dans le cron de prod.
- `netz-vorschlaege` n'est posé par aucune migration : la consigne est dans l'en-tête de `supabase/functions/netz-vorschlaege/index.ts` ; il est dans le cron de prod.
- res-psa : le niveau autopilot « res » ≥ 1 en prod : **nicht gemessen** (ist-prod ne porte pas `autopilot_stufe`). Prod : `mindest.psa.gesamt = 0` (aucun article PSA), donc aucun fait de toute façon.

## Décision : pas de migration de rattrapage

Un `cron.schedule` pour `erinnerungen-verarbeiten` ou `dokumente-ablauf` ferait tourner la même fonction deux fois (Wächter-Uhr + job) ;
pour les trois autres il n'existe aucune fonction « de job » à planifier (ce sont des noms de source). La plage 20261218480000–20261218489999 reste libre.

## Ce qui est faux, et où le corriger (proposition, non fait ici)

1. `signalPlan.js` (`vorher`, ligne 350) : les 5 noms sont des **sources**, pas des noms de cron.job. La vérification « émetteur → cron.job en prod »
   doit les ramener à leur job : `erinnerungen-verarbeiten`, `dokumente-ablauf`, `l7-aufgabe-eskalation` → `waechter-uhr` ;
   `autopilot-verw-nk-fristen`, `autopilot-res-psa` → `netz-vorschlaege`.
2. R8 (`src/modules/v2/ansicht/ueberwachung/register.js`) liste `dokumente-ablauf` et `erinnerungen-verarbeiten` parmi les 53 jobs serveur
   (relevés des `cron.schedule` des migrations) : sans job propre, ils auraient paru « nicht eingeplant ». **Fait (ordre COORD 20:47)** :
   `register.js#DURCH` les rattache à `waechter-uhr` ; l'écran dit « durch waechter-uhr » avec l'horaire et la dernière exécution
   de la Wächter-Uhr. Les deux émetteurs du Netz (nk-fristen, res-psa) ne sont pas des lignes du registre R8 (aucun `cron.schedule`
   à leur nom) : rien à marquer ; `netz-vorschlaege`, posé à la main, n'est pas non plus dans SERVER_JOBS (règle : noms des migrations).
