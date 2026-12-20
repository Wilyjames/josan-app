# LOT 56 — Le pont : un Ablauf fini à la main lance ses suites (fenêtre B, 18.12.2026)

Branche `reprise/b56-pont-1218`, partie de `origin/reprise/pose-1217-k` (0879ecaa5a), plus le merge du LOT 55 (46694d7ed4), pas encore dans la pose.

## Le manque (LOT 55, (a))

V7 (`ereignisMelden`) n'était nourri que par la fin d'un ordre du **Zwilling** (`ablaufEndeMelden`). Quand une personne finissait un Ablauf dans un module, ses suites ne partaient pas. La seule détection réelle passait par les déclencheurs (verw 37, plan 1), à l'ouverture de « Mein Zwilling ».

## Ce que fait le pont (clé `vernetzung:pont_1218`, AUS)

Il faut aussi `concept:vernetzung_1217` et `vernetzung:ereignis_1217` AN.

**Registre généré** : `src/lib/vernetzung/pont.gen.js`, par `scripts/vernetzung/pont-bauen.mjs --check`, depuis la dissection D1…D5 et `ereignisse.gen.js`.

- Il couvre **92 Abläufe** sur les 324 qui ont une suite. Pour chacun, il donne **un** écrivain de son dernier pas :

  | Point de passage | Écrivains | Fichier |
  |---|---|---|
  | Verlauf (`aktion`) | 35 | `lib/verlauf.js` · `logEreignis` |
  | RPC | 28 | `supabase.rpc` |
  | Méthode de dépôt | 24 | objet exporté par le module |

- Règles du registre :
  - l'écrivain doit être **exclusif** : aucun autre geste de la dissection ne l'utilise ;
  - un seul écrivain par Ablauf, donc jamais de double signal ;
  - jamais la paie (nom « lohn », dépôts sous `src/modules/lohn`, `src/lib/lohn*`) ;
  - jamais un écrivain trop large (`planungRepository.writeWeekZusammengefuehrt`, qui écrit la semaine entière à chaque geste du plan).

**Client.** Aucune ligne ajoutée à un fichier épinglé, ni à App.jsx, ni à AssistentFrage.jsx.

- `pontHoerer.js` (toujours chargé, sans dépendance) :
  - l'oreille `pontGemeldet` ;
  - `alsZwilling` : ce que le Zwilling exécute lui-même ne repasse pas par le pont ;
  - `pontKarteGekommen` : appelé par `leser.js` à chaque carte.
- `pont.js` (chargé **seulement** clé AN) :
  - il enveloppe `supabase.rpc` (la requête part une fois, la réponse revient intacte) et les méthodes du registre sur les objets exportés ;
  - un écrivain qui **réussit** hors Zwilling déclenche `ereignisMelden({ art: "ablauf_ende", ref: "hand:<objet>", ablauf, objekt })` ;
  - un échec, un refus ou une exception : rien n'est signalé.
- Points touchés, chacun **en ajout sur une ligne existante** (le nombre de lignes ne change pas, les citations par numéro de ligne tiennent) :
  - `lib/verlauf.js` : 1 import, et l'appel dans `logEreignis` ;
  - `lib/vernetzung/ausfuehren.js` : `alsZwilling` autour de `ausfuehren` et de `rueckgaengig` ;
  - `lib/vernetzung/leser.js` : `pontKarteGekommen`.
- **Clé AUS** : `pont.js` n'est jamais chargé, l'oreille est vide, `pontGemeldet` rend la main tout de suite. L'app est la même.
  - Repassée AUS après AN : l'oreille se vide, les enveloppes restent muettes.
  - De retour à AN : l'oreille revient, sans rien recharger. Ce point est un cassé trouvé par le banc et corrigé.

**La suite suit le chemin de V7.**

- Niveau réglé au pupitre, plafond du geste, « kreis » ≤ 3, clé du domaine AUS : rien.
- **Paie** : clé lohn AUS → rien ; clé AN → jamais plus de 3, jamais seule, jamais d'écriture sans Ja.
- Aucune migration, aucun calcul de paie touché.

## Preuve

`src/__tests__/b56-pont/pont-pglite.test.js` (14) : monde du LOT 55 (toutes les migrations de pose k + 202400, carte de prod + clés `_1217`), niveaux réglés par la porte du pupitre.

| Cas | 1 | 2 | 3 | 4 | Zwilling même geste | Domaine AUS | Pont AUS |
|---|---|---|---|---|---|---|---|
| geld : `statistikRepository.zuordnungSetzen` à la main → `D4.statistik.wirtschaftsAlarme` | signal | Vorschlag | attend le Ja | Einspruch | rien | signal, aucun ordre | rien |
| verw : `verwaltungRepository.dokumentPruefen` à la main → `D4.verwaltung.nachweisAblauf` | signal | Vorschlag | attend le Ja | Einspruch | rien | signal, aucun ordre | rien |
| Verlauf → paie : « antrag_gestellt » (`logEreignis` réel) → `DL.lohn.vorschussEntscheiden` | — | Vorschlag (plafond du geste : 2) | — | 4 demandé → 3 au pupitre ; aucun ordre seul, aucune écriture | — | clé lohn AUS : rien | — |

`src/lib/vernetzung/__tests__/pont.test.js` (8) :
- registre (`--check`, exclusif, pas de paie) ;
- clé AUS (rien chargé, `logEreignis` muet) ;
- AUS → AN ;
- Verlauf ;
- RPC (une requête, réponse intacte, erreur → rien, hors registre → non touché) ;
- dépôts (même valeur, échec, exception, Zwilling, objet gelé) ;
- `pontMelden`.

## Ce qui reste (hors de ce lot)

- **232 Abläufe** ne sont pas reconnus. Leur dernier pas n'écrit que dans le KV (`state:…`), ou par un écrivain partagé avec d'autres gestes (dont `writeWeekZusammengefuehrt`).
  - Les reconnaître demande un appel explicite dans leur module (`pontGemeldet("verlauf", …)` ou une entrée de Verlauf propre au pas).
  - Proposition : un lot par domaine. Certains modules sont épinglés, donc voie C22 (fichier voisin).
- Le catalogue appelle « fin » le dernier pas listé. Pour quelques Abläufe, c'est un pas de retour : `D1.koordination.organisationAkzeptieren` finit par « Organisation zurückziehen ».
  - Le pont suit le catalogue. Corriger ces fins relève du catalogue (D1).

## Résultats

Résultats, en UTC et en Europe/Berlin :

- **116 fichiers, 1177 tests verts** dans chaque fuseau.
- Les fichiers :
  - `b56 pont-pglite` 14/14, `pont` 8/8, `b55 bout-en-bout` 55/55 ;
  - tout `src/lib/vernetzung/__tests__` ;
  - les 29 bancs qui appellent `logEreignis` ;
  - `vertretung-pglite`, `glocke-push-noetig`, `garde-paie`, `t34-keine-lohndaten`, `sim5-x04` ×9, `auto-max-pglite`, T12, wache1, wache2, `autopilot-1214` ×8.
- Fichiers générés : `pont`, wirkung, ereignisse, ketten, luecken, schutz-regler, auto-max et rassembler à jour (`--check`). Index des fiches, manifeste des clés (1124 clés) et echtzeit régénérés.
- Build factice : 140 assets (limite 400 ; +1 : `pont-*.js`, chargé seulement clé AN), aucune occurrence des hôtes réels.
- Paie : 896 fichiers identiques à l'octet à pose-1217-k.
- App.jsx, AssistentFrage.jsx et les fichiers épinglés : non touchés.
