# Mission K2 — Les domaines entrent au registre, et la couverture devient un moteur (phase K2 du concept v3)

## À lire avant tout le reste : une proposition n'est pas un fait

Aujourd'hui, AUCUNE proposition de rattachement n'est fabriquée par l'app. La file de confirmation existe depuis K1 et elle est vide : un Zeiger n'arrive dans cet état que si quelqu'un le pose lui-même avec `herkunft: "vorschlag"`. Tout rattachement que le registre porte en ce moment est un fait déjà saisi par un humain dans sa source (`herkunft: "quelle"`, `bestaetigt: true`).

Le jour où K2 — ou K3 — produira des propositions, celui qui les lit doit savoir, à l'écran comme dans un export, qu'il lit une PROPOSITION et non un fait. Le modèle le refuse déjà et ne doit jamais être contourné : un Zeiger `bestaetigt: false` ne compte dans AUCUNE couverture, et `zeigerBeweisend(z)` (ouvert ET confirmé) est la seule porte d'entrée d'un Zeiger dans un calcul de preuve. Ne refiltre pas toi-même, et n'additionne jamais une proposition à une preuve « en attendant ».

Ce qui en découle pour cette mission : une couverture qui deviendrait « couverte » grâce à une proposition non confirmée serait un faux vert, et c'est le défaut le plus grave que K2 puisse produire. Un paquet d'audit s'appuierait dessus.

## Ce qui fait foi
Wortlaut 267 (« le datacenter … est la source de tout les document de tout les abteilung .. chaque autre abteilung n ont plus a faire des copie particulier mais pointe juste leur zeiger dans le document sur le datencenter »), 268 (l'app propose et prévient, l'humain décide, rien n'est inventé), 274, 276. Texte : `docs/KONZEPT-DATENCENTER-2026-09-30.md`, version 3, §8 (le moteur de couverture), §5 (le modèle), §13 (la phase K2 et sa condition de sortie). Lis-le EN ENTIER avant d'écrire une ligne, puis le concept DB (`docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md`, R1, R5, R7, R8, R13, R16), parce que la couverture est ce qui permettra à un Nachweis-Paket de dire autre chose que « Deckung nicht bewertet ».

La condition de sortie que le concept écrit pour K2, mot pour mot : « Les domaines lisent le même résultat et n'entretiennent plus de fiche documentaire concurrente ; le radar et la file de décision lisent la couverture. »

## Ce que K1 a déjà posé, et sur quoi tu t'appuies sans le refaire
K1 est livré (branche `datencenter-k1`, sha 1bc3d2fd ; fusionné par la fenêtre 1). Lis ces fichiers avant de concevoir quoi que ce soit.
- `src/lib/dokument/register.js` : le modèle PUR. La fiche (racine, catégorie d'origine, type, sens, versions avec `dateien[]` et leur `sha256`, provenance avec `quelleIds`, traitement), le Zeiger comme objet (`ziel`, `rolle`, `version`, `zeitraum`, `sids`, `gesetztVon`, `bestaetigt`, clôture avec motif). `registerWurzel` CALCULE l'identité, `zeigerId` celle d'un Zeiger ; `ficheVereinen` et `zeigerVereinen` sont des fusions en AJOUT ; `zeigerBeweisend(z)` dit si un Zeiger prouve quelque chose (ouvert ET confirmé) : c'est la fonction que ta couverture doit employer, ne refiltre pas toi-même.
- `src/modules/datencenter/registerRepository.js` : les portes, deux magasins, deux files, douze portes balayées. Dont les deux portes de retour (`ficheZuruecknehmen`, `zeigerWiederOeffnen`) et la file de confirmation (une proposition sonne, la réponse retire la question).
- `src/modules/datencenter/registerSaat.js` : le semis, à blanc par défaut, rejouable, qui compte source par source et nomme ce qui reste à vérifier.
- `src/lib/dokument/leser.js` : le contrat de lecture, et la PASSERELLE (`leseDatencenter({ register, zeiger })` : le registre prend la place de sa source par les `quelleIds`, sans doublon).
- `src/lib/dokument/nachweisPaket.js` : le manifeste, avec `befunde` et ses lacunes. Il déclare `deckung_nicht_bewertet` TANT QUE K2 n'existe pas : c'est ta sortie de phase qui lui permettra de dire autre chose, et c'est le seul endroit où ce code doit disparaître.
- La migration des deux tables est un FICHIER (`supabase/migrations/20261001010000_dokumentregister_tabellen_und_klassen.sql`), appliquée sur aucun monde.

## Ce que tu livres

### ① Les domaines, dans l'ordre que le concept donne
Le concept §13 range K2 ainsi : Tankbelege et Anfragen, puis Personalakte et `state:qualis` réunis (défaut C4), Fuhrpark, Anträge, Lohn, Aushang, Berichte ; l'Unterkunft à part, puisqu'elle n'a rien à migrer (défaut C10) ; la paie EN DERNIER parmi les domaines anciens, parce qu'elle est la plus protégée. L'ordre définitif est une décision de le propriétaire (§15 ②) : si elle n'est pas tombée, suis cet ordre et écris-le dans `offen`.

Pour CHAQUE domaine, et jamais plus d'un à la fois : son semis part du lecteur commun (il existe déjà, ne le double pas), ses écrans passent au registre SANS bouger de place, et la fiche documentaire concurrente du domaine CESSE d'être entretenue — c'est la condition de sortie, et elle se mesure : aucun module ne doit plus écrire sa propre forme documentaire pour les pièces passées au registre. `state:qualis` et la Personalakte sont le cas le plus difficile (deux cycles de vie, deux cascades de retrait, dont `nachweiseArchivieren` qui écrit dans une clé qui n'appartient pas à son module) : traite-le après les Tankbelege, pas avant.

### ② Le catalogue des exigences, versionné
Il ne s'invente pas : il part de ce que la maison a déjà (`dokumentTypen` `pflicht`, le régime `dokumentRegel`, les seuils J-30 et J-7, le blocage TÜV de `fahrzeugNutzungssperre`, l'obligation de LN par Schicht du LN-Management) et il devient versionné, avec sa SOURCE, son AUTORITÉ et ses DATES D'EFFET. **Aucune obligation nouvelle n'est inventée** : une exigence que le métier n'a pas nommée reste absente, et les exigences du concept DB (R1 à R17) n'entrent que quand le propriétaire les a arrêtées. Une modification du catalogue ne réécrit AUCUNE décision passée (§9) : une décision garde les versions de règles qu'elle a consultées.

### ③ Le moteur de couverture (§8), avec ses huit résultats
`vollstaendigkeit` juge déjà une Baustelle en cinq états. Le moteur en rend HUIT, et les trois neufs sont le cœur de la mission : **partiellement couvert** (les jours, personnes, signatures ou éléments encore manquants sont NOMMÉS), **en conflit** (des sources ou versions incompatibles empêchent une conclusion), **non évalué** (une source, une règle ou une donnée nécessaire est indisponible). La règle qui ne cède jamais : l'inconnu ne devient ni « couvert » ni « manquant », et une absence d'accès ne prouve pas une absence de pièce. Un pourcentage de complétude dit son périmètre et ne cache jamais une exigence bloquante derrière des éléments secondaires satisfaits.

Chaque résultat porte son EXPLICATION : l'exigence applicable et sa version, les versions justificatives acceptées, et pourquoi. Le `deckung` du contrat de lecture (aujourd'hui toujours `null`) se remplit par là.

### ④ Les lecteurs du même résultat
Le radar « nicht planbar », la file de décision (`src/lib/entscheidungen.js`), le Planungsassistent, les deux Postfächer et le Morgen-Digest lisent CE résultat, pas un calcul à eux. Le Datencenter apporte le résultat documentaire ; les autres causes de non-planifiabilité restent chez leurs autorités. Toute exception permise par une règle garde son autorité, son motif et sa portée, et ne transforme pas une pièce manquante en pièce reçue.

### ⑤ Ce que la couverture donne au Nachweis-Paket
Quand la couverture existe pour un objet et une période, `nachweisPaketManifest` cesse de déclarer `deckung_nicht_bewertet` pour CET objet et cette période, et `bewertung` cesse d'être `"nicht_bewertet"`. Tu ne touches pas au reste du manifeste : `vollstaendig` ne devient vrai QUE si toutes les exigences applicables sont couvertes ET qu'aucune source n'a manqué. Un export réussi n'est jamais une preuve de complétude.

## Règles
Arbre séparé, jamais `git push`, commits fréquents en français, WIP nommé. Tu ne touches PAS `src/legacy/App.jsx`. N'applique AUCUNE migration sur AUCUN monde (la production appartient à le propriétaire) ; toute table neuve est un FICHIER, avec sa classe dans `tabellen_klassen`, sa clé dans `lib/backup.js` et dans la portée de la sortie d'usine (`modules/demo/global.js`) : les trois obligations ensemble, et un banc qui les mesure. Aucune donnée personnelle (noms inventés « … Muster », chantier « Musterstadt », A-Nummer « A-MUSTER-… »). Gardes jamais affaiblies ; `x || {}` interdit ; `null` ≠ `[]` ; six langues par `scripts/i18n-logik.cjs` ; codes d'action avec leur libellé (banc k1676).

**Toute porte neuve doit être VUE par le balayage.** Exporte chaque magasin dans la forme canonique `seriellesRepository(CLÉ, _objetNu, { nurLesen, wache: torWache("<domaine>", { ohneWache: [] }) })`, domaine en LITTÉRAL dans l'appel, et vérifie porte par porte avec `node scripts/v10/gardes/gate-sweep.mjs --tor <repository>.<porte>` : un total vert ne prouve rien sur une porte qu'il ne voit pas (mesuré en K1, douze portes invisibles derrière une façade). Gate Sweep zéro rouge, registre régénéré. **Vérifie la porte de RETOUR avant de poser celle de l'aller** : ce que la couverture pose (une acceptation, un refus de preuve) doit pouvoir se reprendre, avec son motif.

Bancs à deux étages et CIBLÉS seulement (RAM courte, rien sous 500 Mo libres) : un banc n'est pas un navigateur. Mesure au moins ces cas, que le concept §13 nomme : une pièce reçue tard (elle justifie une période passée, elle ne prouve pas que la maison la possédait au moment de la planification), un LN qui traverse deux KW, une source indisponible, le retrait d'un Zeiger qui fait tomber une couverture, une version signée ensuite remplacée, une recherche sous droits restreints. Et prouve chaque garde par un mutant.

## Rapport (structuré, en français)
branche, sha, fichiers, bancs, api (les signatures exactes, parce que d'autres fenêtres appelleront ta couverture sans te lire), offen (les décisions de le propriétaire : l'ordre des domaines, la bascule de lecture vers les tables, les autorités d'acceptation là où le métier ne les a pas définies, les exigences bloquantes et leurs exceptions, les durées de conservation R10), resume. K3 suit, sur ton rapport.
