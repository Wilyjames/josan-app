# PREUVE-T4 — relecture adverse H2-bis tour 4 (bf019f459)

**Verdict : REJETÉ**

- Commit : bf019f459, en avance rapide depuis 2097587ee.
- Patch-id `--stable` de `git diff 2097587ee bf019f459` : 886788e89a22dbd5c338b3cc0a5edd4b07b17379, conforme.
- Les correctifs de MA-1 (mesure jsonb::text, bord exact, parcage dit) et de mi-1 à mi-4 et mi-6 tiennent.
- Le correctif mi-5 ouvre un trou de **perte de données**. Une entrée garée `spur_zu_gross`, une fois décidée, part avec une trace
  COUPÉE, et il n'existe aucune autre copie. C'est exactement le cas que MAJ-1 et M1 interdisaient. La décision passe par le bouton
  groupé « Prüfen & senden » (OfflineLeiste.jsx:288), qui confirme toutes les entrées garées d'un coup, sans montrer les valeurs.
  Ma propre remarque mi-5 du tour 3 (« la décision est sans effet ») a appelé ce correctif. Le bon geste n'était pas de faire
  partir l'écriture sans copie.

## Bloquant

**B-1 · Une décision sur une entrée `spur_zu_gross` écrase sans aucune copie** (storage.js:2400, 2387, 2413 ; OfflineLeiste.jsx:288)

`if(!eintrag.entschieden)return spurZuGrossParken(...)` laisse filer une entrée décidée :
- `imVerlauf` reste faux, et l'envoi part ;
- la trace part APRÈS l'envoi, par `spurOhneWarten`, donc par `spurDetailsKappen` (sans les valeurs au-delà de 60 Kio) ;
- de toute façon, la trace ne garde que `konflikte.slice(0,200)` ;
- `ausstand:ueberschrieben` est plein.

Sondes N1-N5 (non commitées, mesure de référence indépendante de jsonb::text) :
- **N1** : 250 conflits, garée, puis la boucle de OfflineLeiste:288, puis `ausstandSenden`.
  Résultat : `{"serveur249":"MEINS-249","KOLLEGE249":[],"trace_ueberschrieben":200}`. KOLLEGE-200..249 ne sont NULLE PART,
  ni dans le localStorage ni dans la table. C'est le scénario MAJ-1 d'origine, rouvert par un clic.
- **N2** : 5 champs de 15 000 signes, garée puis décidée. Résultat : `{"serveur":"MEINS-0--","KOLLEGE":[],"trace":["pfad"],"gekappt":{"bytes":150432}}`.
  Les cinq valeurs du collègue sont perdues.
- **N3** : garée, décidée, puis l'envoi tombe au réseau (l'entrée garde `entschieden:true`). Un collègue réécrit ensuite.
  Résultat : `{"final":"partie","serveur":"NEUER-249","gewonnen":"server","MEINS249":[],"trace":200}`.
  La saisie de la personne sur les champs 200 à 249 est perdue, alors qu'elle venait de dire « envoie la mienne ».

Le banc mi-5 (h2bis-tour4.test.js:175) ne vérifie que `W.wert(K).f0.startsWith("MEINS-")`. Il ne cherche jamais où sont passées
les valeurs écrasées.

Correctif suggéré : décidée et sans trace entière possible, l'entrée ne part QUE si la valeur écrasée est conservée. Il faut
une copie à part entière, par exemple dans le Papierkorb (ou une liste dédiée), écrite AVANT l'envoi. Sinon, l'entrée reste
garée avec un refus nommé, et seul `ausstandVerwerfen` reste offert. Il faut aussi effacer `entschieden` quand l'état du serveur
change entre la décision et l'envoi (N3).

## Mineurs
- **mi-a · grund en clair au journal** (storage.js:1264). `fileJournal("verworfen",key,e,motiv)` écrit le texte tapé
  (OfflineLeiste.jsx:330, `a.text`). L'en-tête dit « JAMAIS une valeur ». Je ne le juge pas bloquant :
  - le même texte et le nom de la personne sont déjà en clair sur le même appareil, dans `ausstand:papierkorb`
    (`verworfenGrund`, `verworfenVon`, storage.js:1262) ;
  - le texte part aussi en clair au Verlauf serveur (`ausstandSpur(...,motiv,akteur)`, storage.js:1258) ;
  - le journal n'ajoute donc aucune exposition.
  À hacher, comme mi-4, ou à dire dans l'en-tête.
- **mi-b · la justification de mi-3 est juste.** Le journal n'est lu par aucune logique : `ausstandJournal` n'a aucun appelant
  hors des bancs, et la diagnose ne l'exporte pas. La file `ausstand:schreiben` est retirée de façon synchrone, par
  `ausstandErledigt` puis `ausstandSchreiben`, avant que la ligne « gesendet » ne soit tamponnée. Un plantage ne peut donc ni
  renvoyer l'écriture ni la retenir. Reste un défaut de lecture humaine : « eingereiht » sans « gesendet » peut faire croire à une
  écriture non partie. On le lève en recoupant avec la file vide et la valeur du serveur. Acceptable.
- **mi-c · banc** : M-C fait aussi tomber `h2/verlauf-tueren-domaenen-perf-pglite` ③ (zeitbaenke). C'est probablement la charge (bancs en série) et non le mutant.

## Ce qui tient (contournements cherchés, sans succès)
- **S1 à S8 du tour 3, rejouées sur bf019f459**, toutes corrigées :
  - S1, S2 et S3 (128) : garées `spur_zu_gross` au premier tour, sans comptage de boucle ;
  - S4 : 50 sSet, 50 lectures et 50 écritures ;
  - S5 : la ligne suivante est gardée ;
  - S6 : `gesendet` en mémoire (voulu, mi-b) ;
  - S7 : `motiv:"a-82dbf31150d6a334"` ;
  - S8 : la saisie part, mais voir B-1.
- **N4, bord exact à 64 Kio** avec une référence jsonb::text indépendante (escape_json de Postgres, « ": " » et « ", " »), par
  recherche dichotomique puis ±2 pas d'un octet. Neuf saveurs : ascii, umlaut, emoji, \u0001, \n, `"\`, U+2028, mix, CJK.
  Le dernier envoi accepté pèse toujours **65 536** octets, et l'octet suivant est **garé**. Aucune incohérence ni refus de la table, aucun « offen ».
  Exemple emoji : `dernier_parti m=13155 n=65536`, `premier_garde m=13156 spur_zu_gross`.
- Les clés réordonnées par jsonb ne changent pas la taille. Il n'y a aucun flottant hors des chaînes : dans `details`, les nombres sont
  `konflikte` et `ts`, des entiers. Les valeurs voyagent en texte JSON imbriqué, donc jsonb ne réécrit rien.
- **N5** : `\u0000` et un surrogat seul dans une valeur sont doublement échappés (texte JSON dans une chaîne), donc acceptés.
  L'écriture part avec sa trace.

## Mutants (storage.js, remis après chacun, `git diff --quiet` vérifié)
| mutant | changement | h2bis + h2 (122) | sort |
|---|---|---|---|
| M-A | borne 200 après la coupe | 2 rouges (tour3 MAJ-1, tour4 S1) | TUÉ |
| M-B | « eingereiht » en mémoire | 7 rouges | TUÉ |
| M-C | `spurZuGross` > 65 536+4096 | 3 rouges (tour4 S3, bord 64 Kio, + perf-pglite ③, voir mi-c) | TUÉ (survivait au tour 3) |
| M-D | `spurPgBytes` sans les espaces | 2 rouges (S3, bord) | TUÉ |
| M-E | la décision ne fait plus partir | 1 rouge (mi-5) | TUÉ |

## Bancs, portes, build, invariants
```
TZ=Europe/Berlin npx vitest run src/__tests__/h2bis src/__tests__/h2
 Test Files  33 passed (33)
      Tests  122 passed (122)
node scripts/v10/lauf4/liens.mjs --plan --controle   → exit 0 (« la table écrite est celle du code d'aujourd'hui (7820 gestes, 4834 liens ouverts). Rien à relancer. »)
node scripts/v10/lauf4/refus-motif-leer.mjs          → exit 0 (0 violation sur 7820 gestes)
npm run build                                        → exit 0 (built in 5.33s, OCR 8 fichiers, SW étampé)
wc -l src/legacy/App.jsx                             → 22520
```
Le commit ne touche aucun fichier drehbuch, BEWEIS, JOURS-BANC, JOUBAR, ORAKEL-*.json, WELT-DUMP.json ni gate-sweep.json.
Diff : storage.js, h2bis-tour4.test.js (neuf) et h2bis-tour3.test.js. Dans ce dernier, une seule assertion change (`l'ancienne clé`
passe de `toBe(alt)` à `toBeNull()`) : c'est le changement voulu par mi-6, pas un affaiblissement.

Sondes : le fichier jetable `src/__tests__/zzsonde/t4.test.js` (N1 à N5) n'est pas commité.
