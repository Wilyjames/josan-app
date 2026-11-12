# RAPPORT — a/rev-bestaetigung-1111 (revue 07, domaine bestaetigung, 11.11.2026)

## Où on en est
**Tout le travail est FINI, commité et poussé.** Rien d'inachevé. Base `claude/coord-trains-27-28-pamhni`, puis fusionnés : l'audit `a/mod-bestaetigung-1111` @ **7142ed0a47** et `origin/coord/train-ecrans-5`, par merge, jamais par rebase.

**Prochaine étape (hors fenêtre) :**
1. Le coordinateur joue la migration 20261111310000 en staging.
2. le propriétaire prend les décisions ci-dessous.
3. La prod passe sur la phrase de le propriétaire.

## Corrections (périmètre `src/modules/bestaetigung`)
| id | ce qui change pour l'utilisateur | hash |
|---|---|---|
| D4 + D6 | Board « Wer hat nicht bestätigt » ouvert : « überfällig », le tri et le badge suivent l'heure. Une absence accordée sort la Schicht de « fällig » sans recharger. | 6fa0b7f6d8 |
| D5 | À l'ouverture du Wochenplan, les confirmations ne restent plus bloquées jusqu'à 8 s derrière le rapprochement des absences. | 49f3b13fee |
| D3 | Après un Kasten dupliqué ou une rangée effacée, « Rückgängig » d'un retour validé marche encore, et le cas d'absence nomme toujours la bonne Schicht (`positionen.js`). | 1787ee08e7 |
| P002-1 | Une Schicht confirmée sous l'ancienne graphie du nom ne disparaît plus de Stunden et de la paie. | d70da21af5 |
| L1 | eslint du module à 0 (2 erreurs qui existaient déjà). | 4c02274546 |
| D7 TRANCHÉ | Le motif d'un refus reste écrit tant que la porte ne l'a pas accepté. | 1562022a46 |
| D1 TRANCHÉ | Au board, « ✕ » après un « ✓ » dont la validation a échoué inscrit bien le refus (`sendeSchluessel.js`). | da4ef61aa8 |
| D2 POUR LE PROPRIÉTAIRE | « Ganze Woche abgelehnt » ne retire plus les heures des Schichten déjà travaillées (derrière un interrupteur AUS). | 09b9d7d314 |
| A1 | Après le renommage d'un Mitarbeiter, un retour WhatsApp en attente se valide sur ses Schichten (repli client). | b10b2767aa |
| F30 | Le renommage côté serveur emporte retours et cas ouverts et recopie les relances ; le repli client fait de même. | 195d637474 |

Verdict sur l'audit : M1 (0064acfddc), M2 (0dfc761679) et M3 (7142ed0a47) sont BONS.

Deux bancs existants ont été réécrits, aussi stricts qu'avant :
- `bugs947/l09/S095-4-S096-7-S096-8` : `minute` reste exigé dans les dépendances, `ausserSig` est accepté en plus.
- `bugs947/l09/S095-S096-board` : la clé d'envoi doit passer par `rufSchluesselFuer` avec la réponse.

## Migration (NON posée)
`supabase/migrations/20261111310000_f30_umbenennen_rueckmeldungen_faelle_erinner.sql`

- **Ce qu'elle change :** `mitarbeiter_umbenennen` est redéfinie avec la même signature, les mêmes droits, les mêmes gardes et les mêmes grants que sa seule définition existante (20261029110100). En plus :
  - `state:erinner` est recopié sous le nom neuf, l'ancienne clé reste ;
  - les entrées « offen » de `state:warueck` et `state:planungsfaelle` prennent le nom neuf, l'ancien est gardé dans `name_vorher` ;
  - elle est idempotente et ne supprime rien.
- **Droits :** aucun n'est élargi. Si la garde des parts refuse un magasin (c'est le cas de la Verwaltung sur `state:warueck`), ce magasin reste tel quel, le renommage aboutit comme hier, et le résultat porte `verweigert`.
- **Manifeste :** entrée `ausstehend` ajoutée ; `node scripts/db-manifest.mjs vergleich` → 0 écart.
- **Retour en arrière :** rejouer la définition de 20261029110100.

## Interrupteurs
- `read_from["bestaetigung:woche_ablehnung_kommend"]` : **AUS** par défaut. Runbook : `docs/schalter/bestaetigung-woche-ablehnung.md`.

## Décisions POUR LE PROPRIÉTAIRE
1. D2 : allumer `bestaetigung:woche_ablehnung_kommend` ? Ma recommandation : AN.
2. F30 : donner à la Verwaltung la part « bestaetigung » sur `state:warueck`, ou laisser la garde des parts faire passer `mitarbeiter_umbenennen` ? C'est élargir un droit. Sans cela, un renommage fait par la Verwaltung laisse les retours WhatsApp en attente sous l'ancien nom.

## Bancs (codes nus)
- `src/__tests__/rev-bestaetigung-1111` (r1–r8), `src/__tests__/mod-bestaetigung-1111`, `src/modules/bestaetigung/__tests__`, `w4/r33-mitarbeiter-umbenennen-pglite`, `w2/m02-manifest-rekonstruktion-pglite`, `w4/r35-q4-qm-nur-lesend-pglite`, `zeitbefund r33` : **exit 0**.
- Bancs qui lisent `UnbestaetigtBoard` : **exit 0** (38 fichiers). Bancs qui lisent `SchichtBestaetigung` : **exit 0** (30 fichiers).
- Bancs qui lisent la liste des migrations (`szenario.28`, `migrationen-versionen-eindeutig`, `komm-vertrag`, `w2-glocke-rueckzug`) : **exit 0**.
- Banc large (381 fichiers liés au domaine) : **exit 1**. 7 tests rouges sur 6525, tous identiques sur la base sans mes changements :
  - `dokumentation/buecher` ;
  - `w2-datenschicht` (clos par le train 29) ;
  - `sante-prod/s1-waechter-uhr-ticken` (décision n° 32, lot H) ;
  - `einsatzsteuerung/hotfix-0611-rpc-relecture-pglite`.
- `npx eslint` sur les fichiers touchés : **exit 0**.
- Fichiers à invariant : `App.jsx` 22520, `styles.js` 21440, `roles.js` 1901 lignes ; `git diff --numstat` vide.

## Fautes hors périmètre
Le détail est dans `docs/REVUE-1111/bestaetigung-hors-perimetre.md` :
- **H2 :** `lib/schichtSpeicher.js`, exporter `zeileNachLoeschung` (facultatif, propreté).
- **H3 :** `App.jsx:20705`, `antworte` devrait rendre `true` en cas de succès et `false` en cas d'échec.
- **H4 et H5 :** les rouges déjà présents sur la base. À regarder en priorité : la garde SQL de confirmation (`hotfix-0611-rpc-relecture-pglite`) ne rejette plus, c'est pour la fenêtre einsatzsteuerung.

## Reprise M1.c-antraege (11.11.2026, propriétaire de bestaetigung)
- Tête reprise : ebf9558afc. `a/mod-bestaetigung-1111` @7142ed0a47 y est déjà (merge-base --is-ancestor). Train `origin/coord/train-ecrans-5` @ac82d59cc9 : déjà contenu (0 derrière), rien à fusionner.
- Bancs rejoués sur cette tête : `npx vitest run src/modules/bestaetigung` → **0** (43 fichiers, 418 tests) ; `src/__tests__/rev-bestaetigung-1111 src/__tests__/mod-bestaetigung-1111` → **0** (12 fichiers, 39 tests) ; `npx eslint src/modules/bestaetigung` → **0** ; `node scripts/db-manifest.mjs vergleich` → **0** (0 écart ; 20261111310000 seulement en pglite = non posée).
- Fichiers tenus par un lot non fondu (propres commits du lot, pas ses merges) : `__tests__/w3-bestaetigung-plan-durchfuehrung.test.jsx` (Lot C 8387ae5d5). Tranché (PROTOCOLE §5) : les autres fichiers de bestaetigung que `git diff --name-only train...lot` liste n'y figurent que parce que le lot a fusionné une tête plus ancienne de CETTE branche ; ils ne portent aucun commit propre du lot, donc pas de collision.
- **POINT D'ARRÊT** : wagon rendu à A (18 devant, 0 derrière). Suite : revue en profondeur de ce qui n'a pas été couvert (CSS 390/820/1440 du board et de SchichtBestaetigung, collisions deux postes), sur cette même branche.

## Reprise M1.c-antraege (par M2), 11.11 après-midi — wagon rev-bestaetigung n°2 pour le train 32
Base : 931156d66d (la tête ebf9558afc est déjà dans le train 31, non revertée ; migration 20261111310000 déjà posée en prod). Pas de fusion du train ici : merge normal à l'assemblage.
| faute | correction | banc (rouge avant → vert après) |
|---|---|---|
| PR-dispo-f-02 | `schichtLabel` (UnbestaetigtBoard.jsx:50) nomme la fonction : deux Schichten du même jour ne font plus deux lignes identiques | `bestaetigung/__tests__/rb1111-dispo-f-02-zwei-funktionen-zwei-zeilen.rouge.test.js` 1/3 → 3/3 |
| P051-F1 | sans droit d'écriture `bestaetigung`, plus de lien WhatsApp actif (span « WhatsApp » + REFUS_BEST, comme la relance groupée) ; aucun droit retiré, le serveur refusait déjà | `src/__tests__/parcours-051-1111/unbest-whatsapp-ohne-recht.rouge.test.jsx` repris TEL QUEL de a/parcours-051-1111 : 1/2 → 2/2 |
| F22b | imports jamais lus retirés (ligne remplacée) : s38 `DARF_RECHTE_AENDERN`, szenario.14 `BETRIEBSREGELN_ROLLEN` ; `/* global process */` de beiseite/antrag-tausch-recht-pglite : laissé (à faire APRÈS la fonte de a/q-f22b, selon A.q-f22b) | `npx eslint --quiet` des 2 fichiers → 0 |
| PR-dispo-c-06 | `kv.antwort` : la réponse du MA (non stellvertretend) dont le geste est ANTÉRIEUR à une entrée stellvertretend est refusée (« … inzwischen eingetragen — bitte neu ansehen ») ; `gesteTs` frappé une fois avant la file (`bestaetigungRepository.antwort`), donc identique au rejeu | `bestaetigung/__tests__/rb1111-dispo-c-06-rejeu-ueberholt-nicht-die-dispo.rouge.test.js` 1/3 → 3/3 |

Bancs (TMPDIR neuf) : `src/modules/bestaetigung` + 124 voisins + gate-sweep*.test.js + lauf4 + parcours-051 → 391 fichiers, 4 rouges, TOUS déjà rouges avant mes changements (même résultat avec le repository.js d'avant) : `lauf4/kontrollen.test.js` ①⑦ et `lauf4/liens.test.js` ⑦⑧ — citations de lignes de bestaetigung/repository.js et hooks.js propres au train (recalées par la chaîne d'A). PR-dispo-c-06 décale repository.js : +5 lignes après la l. ~183, +3 après la l. ~605. eslint module 0 ; build 0. Migration : aucune.

PR-gf-c-14 (PORTE DE PAIE) : `wendeRueckAn` (rueck.js) garde l'entrée d'avant dans `davor` (à plat) ; `validieren` (repository.js), au rejeu après collision, reconnaît sa propre entrée (`rueck_id`) et prend son `davor` comme « avant » → « Rückgängig » remet bien « offen ». Banc `src/__tests__/profils-1111/gf-c-14-rueck-validieren-wiederholt.rouge.test.js` repris TEL QUEL de m2/p-gf-c-1111 : 1/2 → 2/2. Bancs : module + 124 voisins + profils-1111 + parcours-051 → 170 fichiers, 0 rouge (2786 tests) ; eslint 0 ; build 0. Nouveau champ `davor` dans les entrées de state:conf2 écrites par une Rückmeldung (aucune migration, KV).

## POINT D'ARRÊT
a/rev-bestaetigung-1111 : 5 fautes faites (ci-dessus, dont PR-gf-c-14), wagon n°3 rendu à A.chef-train. Suite : PR-gf-c-10, PR-gf-c-16 sur m1/c-antraege-1111 ; PR-lohn-c-01 attend l'arbitrage de M2 (bancs contraires).
