# FIX-SERVEUR (16.12.2026) — rapport

Branche `reprise/fix-serveur-1216` (partie de `reprise/planspiel-prod-1215` = prod). Mission :
`docs/fix-1216/FIX-SERVEUR.md` (branche `reprise/fix-audits-1216`) ; constats : audit 3 (`docs/audit-1216/3-VITESSE.md`,
branche `reprise/audit-jumeau-3-1216`). Rien n'a été mis en prod ni écrit en prod/staging ; la migration est ÉCRITE.

## Périmètre de lecture (lot 1)
`supabase/migrations/20261213050000_zwilling_ein_zustand.sql`, `20261213730500_zwilling_echtzeit.sql`,
`20261213121300_zwilling_nur_hauptprofil.sql`, `20261213731000_q2_mein_zwilling_profil.sql`, `20261213760000_l7_frist_rejeu.sql`,
`20261216100000_zwilling_echo_still.sql` (neuve), `supabase/rollback/20261216100000_zwilling_echo_still_inverse.sql` (neuf),
`src/modules/zwillingZustand/{laden,echtzeit,echoStill,zustand}.js`, `src/data/broadcast.js`, `src/modules/zwillingRegler/laden.js`,
les deux bancs `echo-still-1216*`, `scripts/fix-1216/messung-serveur.mjs`.
Exclus (paie) : `lohn.js`, `lohnsaetze.js`, `src/lib/lohn*`, `src/modules/lohn/**`, `AbwesenheitenView.jsx`,
`src/modules/zwillingZustand/lohnPruefung.js` — non ouverts, non importés par les fichiers touchés.

## Mesure (prod, lecture seule, agrégats — `node scripts/fix-1216/messung-serveur.mjs --ref prod`)
Avant (16.12, 05:55 Berlin) :
- `realtime.messages` topic `zwilling` : 2 225 110 le 14.12, 3 506 609 le 15.12, 274 230 le 16.12 entre 00:00 et 05:55 ;
  **158 544 la dernière heure, 49 424 en 10 min (≈ 82/s)**. Partitions temps réel : **1,86 Go** (7 partitions) ; base 2,73 Go.
- `zwilling_fakten` : 502 lignes, 2 897 275 mises à jour cumulées ; les 30 faits `netz` et 339 `kompass` touchés dans les 10 min.
- `zwilling_fakten_lesen` : 89 477 appels, 78,4 ms en moyenne, 7 016 s cumulées. `tab:realtime` (WAL) : 6 873 045 appels, 66 177 s.
À 08:34 : 0 signal dans l'heure, faits non touchés depuis 1 h — **la boucle ne vit que tant qu'un onglet du jumeau est
ouvert** (confirme le mécanisme : chaque poste ouvert reçoit le signal de sa propre lecture).

## LOT 1 — A1 BLOQUANT : le jumeau ne se parle plus à lui-même (clé `zwilling:echo_still_1216`, AUS)
**Constat revérifié dans le code : VRAI**, et plus grave que décrit : `trg_99_zwilling_echtzeit` est FOR EACH STATEMENT ;
`zwilling_netz_spiegeln` fait une instruction PAR FAIT dans sa boucle, plus l'instruction de fermeture qui part même à
0 ligne : une lecture = plusieurs dizaines de `realtime.send`. Second miroir concerné, non cité par l'audit :
`zwilling_mz_auftraege_spiegeln` (appelé par le client via `zwilling_mein_zwilling_spiegeln`). La publication Kompass
(`zwilling_fakten_melden`) n'est PAS en cause : le client publie au plus 1/min et seulement si sa mesure change.

Correction (migration `20261216100000_zwilling_echo_still.sql`, additive, inverse fourni ; clé AUS = corps d'hier) :
1. les trois miroirs n'écrivent une ligne que si elle change (`… do update … where (…) is distinct from (…)`), ou si
   `letzte_am` a plus de 10 min. **Choix** : garder ce pouls de 10 min, car `zwilling_frist_rejeu_zaehlen` (« veraltet »,
   seuil ≥ 1 Std.) lit `letzte_am` comme « dernière mesure » ; sans pouls, les faits `netz` deviendraient faussement veraltet.
   `zwilling_ereignisse_spiegeln` : la liste des événements vus vient désormais de `q` (une ligne non réécrite n'est plus
   rendue par RETURNING et aurait été refermée à tort — trouvé en écrivant la correction).
2. trois déclencheurs `trg_98_zwilling_echo_{ein,neu,weg}` (tables de transition ; Postgres refuse plusieurs événements
   par déclencheur avec transition) : signal seulement si une ligne a changé hors `letzte_am`, une fois par transaction.
   `trg_99` se tait sous la clé AN.
3. client (`echtzeit.js` + `echoStill.js`, même clé) : un abonné relit au plus une fois toutes les 2 s, les signaux d'une
   fenêtre donnent une relecture à sa fin.

Bancs : `echo-still-1216-pglite.test.js` (8/8, UTC et Europe/Berlin) — AUS : chaque lecture sans changement signale
(n > 1, la boucle d'hier) ; AN : **0 signal et 0 ligne réécrite** (xmin identique) par lecture sans changement, **1 signal**
par vrai changement, pouls sans signal, événement inchangé reste ouvert, même file servie AUS/AN, l'inverse remet hier.
`echo-still-1216.test.js` (4/4, deux TZ). Non-régression : `zwillingZustand/**` + `zwillingRegler/**` → mêmes 23 échecs
qu'à la base `reprise/planspiel-prod-1215` (comparés nom par nom, préexistants : comptes de lignes d'App.jsx des bancs
F5B), aucun neuf ; garde Planspiel serveur, `notifications/**`, n3-q2 : 87 fichiers / 799 verts.

**Gain chiffré** : par lecture sans changement, de « une écriture par fait ouvert + n signaux » à **0 écriture, 0 signal**
(banc). En prod, les ≈ 3,5 M signaux/jour (82/s au pic mesuré) et ≈ 2,9 M mises à jour de `zwilling_fakten` ne restent
que pour les vrais changements et le pouls (au plus 1 écriture par fait et par 10 min, sans signal). Chiffre réel après
bascule : **nicht gemessen** (la clé n'est pas posée) ; à remesurer avec le même script, mêmes requêtes.
Pose : appliquer la migration, puis `read_from["zwilling:echo_still_1216"] = "an"`. Les 1,86 Go déjà écrits dans
`realtime.messages` partent seuls avec la rotation de Supabase (3 jours) : aucune suppression à faire.

## Lecture intégrale prouvée (lot 1)
```
$ node scripts/lecture/registre-pruefen.mjs docs/fix-1216/registre-lecture.json $(cat docs/fix-1216/perimetre-lot1.txt)
périmètre : 16 fichiers, 3012 lignes ; registre : 16 fichiers
LECTURE INTÉGRALE PROUVÉE
```
