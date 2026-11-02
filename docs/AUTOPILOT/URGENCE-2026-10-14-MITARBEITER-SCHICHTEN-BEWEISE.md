# URGENCE 14.10.2026 · les Mitarbeiter sans Schichten · LES PREUVES

Wilfrid, 14.10 : « les mitarbeiter n ont pas acces a leur schichts sur l application et sur l app », puis « les mitarbeiter sont bloquer parcek rien ne marchent », puis « corrige tout selon ton vorschlag », puis « donne moi ttes les preuves ».

Chaque chiffre ci-dessous a été MESURÉ par une commande, à l'heure indiquée, et la commande est nommée. Rien n'est déduit d'un horaire ni d'un nom de commit.

## 0. La cause, mesurée AVANT le correctif (staging, 14.10 vers 15:50 UTC)

Même code et même interrupteur que la production (`read_from.planung = tables` depuis le 10.10). Sous l'identité d'un compte `mitarbeiter` (compte 7d2e3491…, `set local role authenticated` + `request.jwt.claims`, transaction annulée) :

```
plan_select = false · plan_wochen visibles = 0 · plan:index visible = 1 · plan:week:* visibles = 9
select public.plan_woche_lesen('12.10-18.10.26')
→ ERROR: 42501: Keine Berechtigung, den Wochenplan zu lesen
   CONTEXT: PL/pgSQL function plan_woche_lesen(text) line 15 at RAISE
```

Le rôle `mitarbeiter` n'a AUCUNE ligne dans `role_permissions` (production : `ma_rechte = null`, 71 comptes actifs). Le serveur refusait donc CHAQUE semaine ; le client levait ; chaque écran jetait la semaine (`.catch(() => null)`) : écran Mitarbeiter, Tank-Anfrage, Bestätigung, LN. Une seule cause pour « rien ne marche ». La copie KV de chaque semaine (écrite dans le même geste que la table) restait lisible : c'est elle que le correctif fait lire.

Production, cloche, avant le second lot : 74 avis sans adresse `an` (56 pour des comptes Mitarbeiter, tous non lus, du 02.10 au 14.10 07:21), écrits par les aides serveur de juillet et jetés par le lecteur en mode tables.

## A. Paquet servi par les deux mondes (2026-10-14T16:15:00Z)
- https://josan-cockpit.de → index-vB79tyG2.js
  - morceau planung-BbnC6f_e.js : littéral `Keine Berechtigung/i` (règle istRechtRefus) présent 1 fois
- https://josan-app-staging.josan-cockpit.workers.dev → index-vB79tyG2.js
  - morceau planung-BbnC6f_e.js : littéral `Keine Berechtigung/i` (règle istRechtRefus) présent 1 fois

## B. Témoin local du déploiement
```json
{
  "paket": "index-vB79tyG2.js",
  "zeit": 1791988327508,
  "iso": "2026-10-14T14:32:07.508Z",
  "commit": "5074eaaf2",
  "welt": "staging"
}

```

## C. Git
- branche urgence-schichten, tête locale : 7fcb0f358 URGENCE 14.10, cote serveur : le Mitarbeiter lit sans exception, et un avis du serveur porte son adresse
- tête sur origin : 7fcb0f358
- commits du lot :
  - 7fcb0f358 URGENCE 14.10, cote serveur : le Mitarbeiter lit sans exception, et un avis du serveur porte son adresse
  - 9d7785893 Registres LAUF 4 recales sur les 25 lignes inserees dans planung.js
  - 5074eaaf2 URGENCE 14.10 : le Mitarbeiter lisait « keine Schicht » depuis la bascule du plan en tables
- arbre : 0 fichier(s) modifié(s)

## D. Les deux mondes, en lecture seule (16:15:09Z)
### production
```json
[ { "migrations_total": 129, "migration_1410": 1, "planung": "tables", "notifications": "tables", "plan_lesen_ohne_exception": true, "avis_adressiert": true, "avis_ohne_adresse_offen": 0, "ma_konten": 71 }]
```
### staging
```json
[ { "migrations_total": 129, "migration_1410": 1, "planung": "tables", "notifications": "tables", "plan_lesen_ohne_exception": true, "avis_adressiert": true, "avis_ohne_adresse_offen": 0, "ma_konten": 20 }]
```

## E. Staging, SOUS L'IDENTITÉ d'un compte Mitarbeiter (set local role authenticated + request.jwt.claims, transaction annulée)
### E1. Compte 7d2e3491… (mitarbeiter sans droit plan.select) : la semaine, les clés KV du plan
```json
[ { "plan_select": false, "plan_woche_lesen": { "grund": "kein_recht", "woche": null, "gelesen": null, "version": null }, "plan_wochen_sichtbar": 0, "kv_index_sichtbar": 1, "kv_wochen_sichtbar": 9 }]
```
### E2. Compte m01 (3b0af743…) : sa cloche
```json
[ { "avis_sichtbar": 107, "an_mich_adressiert": 107, "ohne_adresse": 0, "ungelesen": 107 }]
```

## F. Bancs rejoués maintenant (16:15:43Z), code de sortie nu
### F1. Client (planung.js) : témoin + chemin tables 532
     Test Files  2 passed (2)
          Tests  12 passed (12)
    EXIT=0
### F2. Serveur (migration 20261014170000) : banc PGlite + gardiens LAUF 4 + 532 plan
     Test Files  5 passed (5)
          Tests  46 passed (46)
    EXIT=0
### F3. ROUGE-AVANT : le même témoin client avec le planung.js du socle (sans le correctif)
         × ① TÉMOIN : le serveur refuse le droit, la copie KV existe → la semaine vient du KV, rien ne lève 17ms
         × ② le refus de droit sans copie KV rend null, comme une semaine absente — pas une erreur 1ms
         × ④ la règle nommée : 42501 ou la phrase du serveur, rien d'autre 2ms
    ⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
          Tests  3 failed | 2 passed (5)
    (planung.js remis à 7fcb0f358 ; arbre : 0 modifié)

## G. Audit sous identité Mitarbeiter (staging, 14.10 ~16:00 UTC), 23 tables que le client lit

`count(*)` sous l'identité 7d2e3491…, une requête par table : app_state 1031 · profiles 1 · notifications 0 · app_config 17 · schichten 0 · mitarbeiter 1 · ma_funktionen 0 · konversationen 0 · konversation_teilnehmer 0 · nachrichten 0 · leistungsnachweise 0 · tankbelege 0 · kraftstoff_anfragen 0 · kraftstoff_transaktionen 0 · fahrzeuge 50 · schulungen 0 · fuehrerscheine 0 · push_subscriptions 0 · zuweisungen 0 · plan_wochen 0 · planungs_faelle 0 · divergenz_marken 14 · ansprechpartner 0. **Aucun refus** : un zéro est une policy qui filtre (ce compte n'a pas de ligne), pas une porte fermée. `eigene_mitarbeiter_id()` et `meine_lohnabrechnungen()` répondent. Clés KV fermées à ce rôle : `state:lohn*`, `state:nachweis`, `state:buero*`, `state:lohnklaerung`, `state:personalakte` (règle d'août, inchangée).

## H. Ce qui n'est PAS prouvé ici, et comment le prouver

- **L'écran d'un Mitarbeiter connecté.** Je ne peux ni créer un compte ni saisir un mot de passe. Au staging, les comptes `p-vt2609-m01@josan-test.invalid` (profil m01, 107 avis adressés, voir E2) et `p-rolle-mitarbeiter@josan-test.invalid` existent ; mots de passe dans le coffre `rollen-konten` (ne jamais lancer `rollen-konten --help`, il écrit en production). Connexion, rechargement de l'app une fois (service worker), puis : Meine Woche montre les Schichten de la semaine 12.10-18.10 ; la cloche montre ses avis.
- **Les anciens avis sans adresse** ne reviennent pas : retirés (14 par ce lot, 58 l'étaient déjà par la reprise du 10.10), motif `server_ohne_adresse_1410` dans `daten`.

## I. Reste à faire, et par qui

- Le poseur fond les trois commits de `urgence-schichten` au socle. Un `deploy:beide` du socle nu remettrait le défaut des Schichten en ligne.
- Quatre bancs de registre LAUF 4 étaient déjà rouges sur le socle nu avant ce lot (imports-pass, leser-anker ①③⑤) ; ils ne viennent pas d'ici.

## J. Le test demandé par Wilfrid : un Mitarbeiter planifié au staging, sa lecture, puis la planification retirée (14.10, 16:30–16:40 UTC)

Ordre : « creer un nouveau mitarbeiter tu le planifie et tu teste ..ensuite tu effaces ta planification..tu le fais au staging ». Je ne crée ni compte ni mot de passe : le compte test m01 (Jonas Weber, profil `mitarbeiter`, mitarbeiter_id m01) est un vrai compte Mitarbeiter du staging. Script `scratchpad/m01-planen.mjs` (session), cinq phases, chacune mesurée.

1. **Avant** : semaine 12.10-18.10.26, copie KV version 11 (14 827 signes) ÉGALE aux tables (version 2). Schichten de Jonas Weber lues par le code du client (`unpackWeek` → `weekEinsaetze` → `gleicherName`) : mardi VT2609-B01 Frankfurt 08:00-19:46 (100 SI), mercredi VT2609-B05 Darmstadt 08:00-12:58 (100 SI).
2. **Planifié** : dimanche 18.10, VT2609-B01 Frankfurt 07:00 - 15:00, 150 SA, par `plan_woche_schreiben` sous l'identité d'un Einsatzleiter du staging (ok:true, version 3, Kasten 0 écrit), puis la copie KV écrite avec la semaine RENDUE par le serveur (version 12), comme `kvKopie` le fait dans l'app.
3. **Lecture SOUS L'IDENTITÉ DE m01** : `plan_woche_lesen` → `{ grund: "kein_recht", woche: null }` sans exception ; copie KV lisible ; le code du client en tire ses TROIS Schichten, dimanche compris. Côté tables, la policy par nom lui montre ses 8 lignes `schicht_zeilen` (`eigener_namens_schluessel() = "jonas weber"`). Aucun avis serveur n'est né de cette écriture : `plan_woche_schreiben` ne pose pas de ligne `zuweisungen`, le déclencheur de juillet ne tire donc pas ici (l'app émet les siens par `glocke_senden`).
4. **Retiré** : la semaine d'avant réécrite par `plan_woche_schreiben` (version 4), copie KV remise à l'octet près (version 13).
5. **Après** : `kv_identisch_zu_vorher: true`, `tabellen_gleich_vorher: true`, Jonas Weber retrouve ses deux Schichten du mardi et du mercredi, rien de plus.

Ce test prouve le chemin de données de bout en bout (serveur → copie KV → code du client) sous l'identité réelle d'un compte Mitarbeiter. Il ne remplace pas une capture d'écran de l'app, qui demande une connexion.
