# zwilling:echo_still_1216

**Clé** : `read_from["zwilling:echo_still_1216"] = "an"` (AUS par défaut). FIX-SERVEUR (16.12.2026), audit 3, point A1
(BLOQUANT) : **le jumeau ne se parle plus à lui-même**. Clé lue côté serveur (migration
`20261216100000_zwilling_echo_still.sql`, fonction `zwilling_echo_still_an()`) ET côté client
(`src/modules/zwillingZustand/echoStill.js`) → entrée dans `ETAT-CIBLE.json`.

**AUS** (absente, ≠ « an », carte illisible) : comportement d'hier, identique — les quatre fonctions redéfinies prennent
le chemin d'hier (`where not v_still or …` est toujours vrai ; `zwilling_echtzeit_melden` émet comme hier ; les nouveaux
déclencheurs `trg_98_zwilling_echo_*` sortent sans rien faire ; le client passe l'abonné d'hier tel quel). Prouvé par
`echo-still-1216-pglite.test.js` ① et ⑤, `echo-still-1216.test.js` ①, et les bancs existants `zwillingZustand/**`,
`zwillingRegler/**` (mêmes 23 échecs qu'à la base, aucun neuf).

**AN** :

| Où | Ce qui change |
|---|---|
| `zwilling_netz_spiegeln`, `zwilling_ereignisse_spiegeln`, `zwilling_mz_auftraege_spiegeln` | Une ligne n'est réécrite que si ses colonnes visibles changent, ou si `letzte_am` a plus de 10 min (la « dernière mesure » reste juste à 10 min près pour `zwilling_frist_rejeu_zaehlen`). |
| déclencheurs `trg_98_zwilling_echo_{ein,neu,weg}` (7 tables du Zwilling) | `realtime.send('zwilling')` seulement si l'instruction a changé une ligne (hors `letzte_am`), une fois par transaction. `trg_99_zwilling_echtzeit` se tait. |
| client, `echtzeit.js` | Un abonné relit au plus une fois toutes les 2 s ; les signaux d'une fenêtre donnent UNE relecture à sa fin. |

**Effet attendu (mesuré en prod le 16.12, lecture seule)** : 2 225 110 signaux le 14.12, 3 506 610 le 15.12, jusqu'à
≈ 82/s (49 424 en 10 min à 05:55) ; ces signaux ne partent plus que sur un vrai changement (au banc : 0 signal par
lecture sans changement, 1 par changement). À remesurer après la bascule par `scripts/fix-1216/messung-serveur.mjs`.

**Paie** : aucune table de paie lue, aucun fichier de paie ouvert.

**Rollback** : clé AUS. Serveur : `supabase/rollback/20261216100000_zwilling_echo_still_inverse.sql` (remet les quatre
corps d'hier, retire les déclencheurs et les deux fonctions neuves ; aucune donnée effacée).
