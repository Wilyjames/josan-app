# RELECTURE C1 · POSE M — relecture indépendante (compte 2, fenêtre C2-RELECTURE-C1-POSE-M, lot F40)

Écrit le 19.12.2026. La pose relue est `origin/reprise/pose-1218-m` @ `2a5c88e806`. Le diff est fait contre `origin/reprise/pose-1217-l` (686 fichiers).
J'ai fait une première lecture @ `01d6ccb576`, puis j'ai relu les 4 commits ajoutés depuis (`a3830bcbfd`, `9a80406053` et leurs fusions). Ils ne changent que des commentaires et la liste `LAUF_LESER` : aucune logique n'est touchée.

**Ce que j'ai relu :**
- les intérieurs du Planspiel (`src/modules/planspiel1215/lesen/innen/**`, `lesen/quartiere.js`, `zentrale.js`, `fil.js`, `fiche.js`, `host/innen*.js`, `host/baustellenQuelle.js`, `host/puls.js`) ;
- le Worker PERF-LAUF (`v2/anschluss/laufWorker.js`, `laufHintergrund.js`, `echt.js` laufVorbereiten/laufAbschliessen) ;
- le dossier R6 / Lot E (`v2/dossier/speicher.js`) ;
- TERRAIN L1/L2/L3 (`v2/anschluss/l1.js`, `v2/propagation/l2.js`, `r10.js`, `audit1218.js`, `ereignisse.js`, `dossier.js`) ;
- les 8 migrations de la pose m et leurs 8 inverses.

**Ce que j'ai respecté :**
- Paie : aucun fichier de paie n'a été ouvert. Aucun fichier relu n'importe directement `lohn*`, `woche.js`, `vertretungQuelle.js` ou `AbwesenheitenView`.
- Aucun fichier existant n'a été modifié.

**Les bancs :**
- `src/__tests__/c2-relecture-pose-m/relecture-pose-m.test.js` (JS, 12 tests) ;
- `src/__tests__/c2-relecture-pose-m/relecture-pose-m-pglite.test.js` (PGlite, monde complet `_welt.js`, 6 tests).

Chaque bug a deux tests :
- un `it` « constat », vert, qui décrit le comportement fautif d'aujourd'hui ;
- un `it.fails` « attendu », vert tant que le bug existe. Le jour du correctif, il passe rouge : retirer alors `.fails`.

**Version rouge :** remplacer `it.fails(` par `it(`. Je l'ai vérifiée : 6/6 et 3/3 échouent, chacun sur sa bonne assertion. Par exemple `['2026-12-07']` au lieu de `['2026-12-14']`, ou `{offen:true}` au lieu de `{offen:false}`.

**Les contrôles :**
- chaque fichier lancé seul, `--maxWorkers=1`, en UTC et en Europe/Berlin : 6 passed + 6 expected fail, et 3 passed + 3 expected fail ;
- `grep -E 'failed|skipped|:: *$'` : vide.

## Bugs CONFIRMÉS (par banc)

| # | Fichier:ligne | Bug | Banc | Gravité | Correctif proposé (compte 1) |
|---|---|---|---|---|---|
| B1 | `src/modules/planspiel1215/lesen/innen/_schichten.js:33` (et `_innen.js:182` `isoTag`) | Le lundi de la semaine (`w.monday`, rangé par l'app comme minuit de Berlin en ISO UTC : `2026-12-13T23:00:00.000Z`) est coupé par `slice(0,10)`. Toutes les Schichten sont datées **une semaine trop tôt** : le lundi 14.12 sort daté du 07.12. Les intérieurs Baustelle et Mitarbeiter (`out.schichten`, `host/innen.js:174`) montrent donc la mauvaise KW. | JS `B1` | **grave** | Lire le lundi comme le fait déjà `host/baustellenQuelle.js:28` `montagVon` (`dayDate(monday,0)` → `isoDay`). Mieux : faire rendre à `isoTag` le **jour de Berlin** pour tout ISO qui porte une heure (`Intl`, Europe/Berlin), ce qui corrige aussi B2 et B4. |
| B2 | `src/modules/planspiel1215/lesen/innen/wochenplan.js:71` | Même cause. Le 18.12 (KW51), l'intérieur Wochenplan montre le Kasten de la **KW52** (« 2026-12-20 » tombe en KW51). Les mêmes lignes se trouvent dans `berichte.js:79` et `projekte.js:62`, que je n'ai pas exécutées. | JS `B2` | **grave** | Identique à B1. |
| B3 | `src/modules/planspiel1215/lesen/innen/mitarbeiter.js:176`, `:197`, `:198` | Pour un compte **Mitarbeiter** (`selbst = m1`), les objets disent bien « Du », mais `stand.abwesendTage`, `zahlen.schichten`, `antraege` et `tankanfragen` comptent **toute l'équipe**. On obtient 2 jours d'absence, 3 Schichten, 1 Antrag et 1 Tankanfrage d'un collègue, au lieu de 0/1/0/0. C'est contraire à la règle « un compte MA ne voit que lui-même ». La fuite est latente : aujourd'hui l'hôte passe `selbst: null` (`host/innen.js:219`), et un compte MA reçoit donc « verweigert ». Elle s'ouvre dès que `selbst` est branché. | JS `B3` | **moyenne** (latente) | Calculer les compteurs sur la liste déjà filtrée (`alle`), pas sur `Q[k]` entier. Même chose côté bureau quand `ma` est choisi. |
| B4 | `src/modules/planspiel1215/lesen/innen/kommunikation.js:60` | Les messages sont rangés par **jour UTC**. Un message du lundi 21.12 à 00:30 (Berlin, KW52) est compté dans la KW51, et un message du lundi 14.12 à 00:30 est exclu de la KW51. Même famille, non exécutés : `fahrgemeinschaft.js:90` et `antraege.js:75`. | JS `B4` | faible–moyenne | Jour de Berlin (même correctif que B1, dans `isoTag`). |
| B5 | `src/modules/planspiel1215/lesen/quartiere.js:169-172` (`lager()`) | Sans réservations lues (`res = []`), on obtient `reserviert: 0` et `zustand: "verfügbar"`, alors que la fiche dit elle-même « Daten fehlen: Material-Bewegungen ». C'est contraire à la règle « nicht gelesen au lieu de 0 ». | JS `B5` | faible | `reservierungen` absent → `reserviert: "nicht gelesen"`, et pas de verdict « verfügbar » fondé sur 0. |
| S1 | `supabase/migrations/20261218490000_v2_entscheidungsdossier.sql:69-82` (`v2_dossier_verbotene_schluessel`, corps repris en `20261218540000`) et `src/modules/v2/dossier/speicher.js:25` (`VERBOTEN`) | La garde « jamais de motif d'absence » ne bloque que certaines **clés**. Le mot le plus courant, **`grund`**, n'en fait pas partie. Exemple : `{ abwesenheit: { "anna-a": { grund: "Krankheit" } } }` est stocké (`neu: true`), puis relu par tout profil du Büro via `zwilling_entscheidungen_lesen`. Le refus côté JS (`zumSpeichern`) laisse passer de la même façon. Aucun écrivain ne le fait aujourd'hui (le Lot E arrive plus tard) : la garde est trouée avant d'être utilisée. | JS `B6` + PGlite `S1` | **moyenne** | Ajouter `grund` (clé exacte ou suffixe `(^\|_)grund$`) et `abwesenheit` aux deux listes, SQL et JS, qui doivent rester identiques. Côté SQL : nouvelle migration qui redéfinit `v2_dossier_verbotene_schluessel` (en gardant la ligne G6), avec son inverse. |
| S2 | `supabase/migrations/20261218500000_v2_ereignisse_r10.sql:126-158` | Un fait `schicht_offen` (« Schicht nicht beendet ») n'est refermé que si la Schicht est **encore dans la fenêtre de 12 Std.** Si le « Feierabend » est saisi plus tard (par exemple le lendemain matin, 15 Std. après la fin), le fait reste **ouvert pour toujours** et le signal ne s'éteint jamais. | PGlite `S2` | **moyenne** | Après la boucle, une seconde passe : fermer chaque fait `schicht_offen` ouvert (`daten ? 'r10'`) dont la Schicht n'a plus aucun `vor_ort_am` sans `feierabend_am` dans `ma_checkin_status`, sans fenêtre de temps (jointure sur `objekt_ref || ':'`). |
| S3 | `supabase/migrations/20261218525000_v2_befund_l2.sql:82-87` | `tagesbericht_traeger_am` rend `art = 'ungedeckt'` **aussi pour un conflit** (deux titulaires d'une fonction non partagée, `konflikt: true`). Le tick L2 ouvre alors « Funktion ungedeckt — Vertretung oder Übergabe klären » pour une fonction qui est couverte deux fois. | PGlite `S3` | faible–moyenne | Ajouter `and not coalesce((x.t ->> 'konflikt')::boolean, false)` au ④. Si le conflit doit sortir, en faire une autre art. |

## Hypothèses ÉCARTÉES (non confirmées par un banc, ou réfutées à la lecture)

- **Worker PERF-LAUF : un résultat différent avec et sans Worker.** J'ai tracé tout le graphe d'import de `laufWorker.js` (24 fichiers), et aucun fichier de paie n'en fait partie. Le seul état global du graphe est la carte des clés, qui est transmise (`karte`). Le second lecteur de `lib/dates.js` (`datesSchalterLeserSetzen`, posé par `backendFlag.js`) n'est pas transmis, mais aucune fonction du graphe ne l'utilise : seule `minutenSeitBasis` l'emploie, et elle n'est pas appelée (`unterkunft/logic.js` n'importe que `isoDay`, `heuteIso` et `berlinDatum`). `DATUM_STRENG` vient de l'env de build, donc il est identique dans les deux. i18n est une identité. → écarté.
- **Worker qui ne s'arrête pas, ou promesse jamais tenue.** Il n'y a ni délai ni `onmessageerror`. Un Worker muet laisserait `laufend` en attente, mais je n'ai trouvé aucune voie réelle pour cela : une erreur de calcul rend `fehler`, et une panne déclenche `onerror`, qui renvoie au calcul dans la page. Aucun banc → écarté (à noter seulement comme durcissement possible : un délai de repli).
- **Cache périmé du Worker.** Il range sous la clé `k` calculée avant l'envoi, avec la même clé que le chemin sans Worker. → écarté.
- **Dossier, `entscheiden` avec un ordre sans `schluessel`.** `zwilling_auftraege.schluessel` est `not null unique` (`20261217120400:22`). → écarté.
- **Dossier, inverses.** Les deux inverses ne retirent que des fonctions ; les tables `zwilling_entscheidungen` et `zwilling_entscheidung_messungen` restent. L'inverse G6 rend exactement le corps de 490000. → aucune donnée effacée.
- **L3 (`20261218520000`).** Le déclencheur applique exactement la règle de fin des deux relances (`20261130198600:209-214` et `:320-324`), avec les mêmes sources et le même juge. Il ne fait que retirer et avale toute erreur. L'inverse ne retire que le déclencheur et ses deux fonctions. → écarté.
- **L2 et R10, inverses.** Ils retirent le job et les fonctions, sans aucun DELETE. L'inverse L2 s'arrête (55000) s'il existe un fait `funktion`. → correct.
- **R10, panne réouverte grâce à `createdAt`.** `panneMelden` écrit toujours `createdAt` en ISO (`fuhrpark/repository.js:1512-1515`). → écarté.
- **`zwilling_buero_offen_lesen` et un `inhaber` nul.** La colonne est `not null default '{}'` (`20261213050000:32`). → écarté.
- **`vernetzung_folgen_deutsch`.** Les UPDATE sont conditionnés au texte posé, et l'inverse est symétrique. → correct.
- **Planspiel, `naechteBereit` qui compte des personnes-nuits (`quartiere.js` `gaestehaeuser()`).** Le résultat est bien 3 pour 3 personnes, mais l'unité voulue (nuit ou nuit par personne) n'est pas écrite. → non retenu comme bug.
- **Planspiel, curseur KW ignoré par la plupart des intérieurs (`wochenplan`, `kommunikation`, `berichte`…), absences des collègues visibles dans l'intérieur Baustelle pour un compte MA (`baustelle.js:167/186`, latent), ids en double dans `baustelle.js:216/223`.** Je les ai lus, mais aucun banc ne les prouve → écartés de la liste confirmée, et signalés comme pistes.

## BESOIN COMPTE 1

1. B1, B2 et B4 : corriger `isoTag` (jour de Berlin pour un ISO avec heure) dans `planspiel1215/lesen/innen/_innen.js`. C'est une zone interdite pour moi.
2. B3 : faire porter les compteurs de `mitarbeiter.js` sur la liste filtrée, **avant** de brancher `selbst` dans `host/innen.js`.
3. B5 : `quartiere.js` `lager()` doit dire « nicht gelesen » quand les réservations ne sont pas lues.
4. S1 : une migration (plage du compte 1) qui ajoute `grund` et `abwesenheit` à `v2_dossier_verbotene_schluessel`, avec son inverse et sa place dans NACH, plus la même ligne dans `speicher.js` `VERBOTEN`.
5. S2 : une passe de fermeture des `schicht_offen` sans fenêtre de temps dans `v2_ereignisse_r10_ticken` (nouvelle migration avec son inverse).
6. S3 : exclure `konflikt` du ④ de `v2_befund_l2_ticken` (nouvelle migration avec son inverse).
7. Après chaque correctif : retirer `.fails` du « attendu » concerné dans les deux bancs ci-dessus.
