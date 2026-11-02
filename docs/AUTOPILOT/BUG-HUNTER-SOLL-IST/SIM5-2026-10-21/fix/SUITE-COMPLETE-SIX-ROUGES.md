# SIM5 lot A — la suite COMPLÈTE, ses six rouges, et lesquels sont de moi

**23.10.2026** · réserve posée dans `ba1db7f52` et `5ef9bca44`, **levée ici
avec un compte**, pas avec un mot.

Suite complète jouée à `c010089bc` (`TZ=Europe/Berlin`, `--maxWorkers=1`).
**Six rouges.** Chacun tranché par **contrefactuel sur `c042973c0`** — la
base, sans mon lot — parce qu'une corrélation n'est pas une cause tant que le
contrefactuel n'est pas joué. Je me suis déjà trompé une fois dans cette
campagne en imputant à mon travail un rouge qui préexistait ; je ne refais pas
l'erreur dans l'autre sens.

| banc | sur la base | chez moi | à qui |
|---|---|---|---|
| `lauf4/liens.test.js` ⑧ | **VERT** | ROUGE | **de moi** — §1 |
| `audit-schirm-rendu.test.js` ⑨ | ROUGE | **VERT** | **de moi**, de mes commits antérieurs — **CORRIGÉ** §2 |
| `lauf4/leser-anker-poser.test.js` ⑬ | ROUGE | ROUGE | pas de moi — §3 |
| `lauf4/m4-rejeu-des-presumes.test.js` | ROUGE | ROUGE | pas de moi |
| `wortlaut-507-ln-unterschrift-scroll.test.js` | ROUGE | ROUGE | pas de moi |
| `agenten-11-09-rezepte-dokumentation.test.js` | ROUGE | ROUGE | pas de moi |

---

## 1. ⑧ `liens.test.js` — de moi, et le remède n'est PAS de ma main

```
verwaltungRepository.schulungLoeschen>kv:state:notifv2 : ni ouvert par un geste ni rendu dans sansGeste
verwaltungRepository.schulungLoeschen>tabelle:notifications : ni ouvert par un geste ni rendu dans sansGeste
```

**La cause, et elle est voulue.** `schulungLoeschen` écrit désormais dans la
file des cloches (trou ① de ma mesure : l'annulation ne prévenait personne).
Le relevé des liens inter-modules voit donc **deux liens neufs** partant de
cette porte. Ce n'est pas un défaut de mon code : c'est exactement ce que
l'ordre §0 bis exigeait.

**Le rouge est le signal attendu, et il dit à qui il parle.** Le banc l'écrit
dans son propre en-tête :

> « Un fichier fabriqué est fonction de l'arbre entier et non du lot : **la
> chaîne tourne une fois par train, chez le poseur.** […] un registre en
> retard sur le code se voit **ici, pas au jour du jeu**. »

Et pour le cas analogue des liens rayés : « *la table se refera à la prochaine
course de la chaîne.* »

**Donc je n'ai pas réécrit l'artefact** — ni à la main, ni en lançant la
chaîne depuis ma branche : un fichier « fonction de l'arbre entier » écrit
depuis un lot serait faux pour le train.

**Mais je ne me contente pas de le dire : je le prouve.** J'ai recalculé le
relevé ET la table **en mémoire** (`liensBerechnen` puis `planBerechnen`,
aucune écriture), et demandé ce que la table recalculée fait de mes liens :

```
liens du relevé FRAIS partant de schulungLoeschen : 5
   …>kv:state:eventlog      -> ouvert_par_un_geste=true
   …>kv:state:notifv2       -> ouvert_par_un_geste=true
   …>kv:state:verwaltung    -> ouvert_par_un_geste=true
   …>lokal:verlauf:offen    -> ouvert_par_un_geste=true
   …>tabelle:notifications  -> ouvert_par_un_geste=true
```

**Un geste de jeu qui existe déjà les ouvre tous les cinq.** La table posée ne
les connaît pas parce qu'elle précède mon commit — rien d'autre. **La
prochaine course de la chaîne passe au vert**, et ce n'est pas un espoir :
c'est le résultat du recalcul.

*Pour le poseur du train 4 : rien à faire de particulier. La course ordinaire
de la chaîne absorbe ces deux liens.*

---

## 2. ⑨ `audit-schirm-rendu.test.js` — de moi, et CORRIGÉ

Le contrefactuel a donné une réponse que je n'attendais pas : **le rouge
était déjà là sur la base, et il était déjà de moi.**

```
+   "ln/IstNachAblageHinweis",      ← f6ab31974 (LN garder)
+   "lohn/IstzeitFehltHinweis",     ← 456df84a0 (provenance 1:1)
+   "verwaltung/SchulungOrtFeld",   ← ce lot
```

Les trois rendent `null` **par dessein** quand il n'y a rien à dire. La
clause ⑨ tient l'inventaire **nommé** des écrans muets, et son contrat est
écrit dans le banc : *« Le jour où un écran qui peignait devient blanc, il
tombe dans cette liste et ce banc rougit : c'est la seule façon qu'a un rendu
hors ligne de voir un écran s'éteindre. »*

**J'ai poussé les deux premiers sans voir ce rouge.** La suite voisine de
chaque lot était verte ; ce banc-là vit dans `src/__tests__/`, hors du
périmètre que je rejouais. Je ne l'ai su qu'en jouant la suite **complète** —
et c'est précisément pourquoi la réserve avait été posée plutôt que tue.

**Le geste de réparation est celui que le banc demande**, et le fichier en
porte déjà le précédent, écrit par le lot X18 dans les mêmes termes :

> « INSCRITE EN RETARD, ET C'EST MA DETTE […] **la liste reste EXHAUSTIVE et
> chaque entrée garde sa raison — c'est son contrat, pas un assouplissement.** »

Les trois sont donc nommés, chacun avec sa raison et le commit qui l'a
introduit. **188/188 vert.**

### Deux choses mesurées en passant, et dites

- **Le message de l'assertion disait « ces vingt-cinq »** quand la liste en
  portait **33** (36 avec les miennes). Un compte périmé égare le prochain
  lecteur du rouge : corrigé, avec la raison sur place.
- **`schale/ZeitumstellungHinweis` est déclaré DEUX fois** (l.516 et l.584),
  par deux lots qui ne se voyaient pas. Le `[...new Set(…)]` l'absorbe, donc
  c'est inoffensif. **Je le nomme sans y toucher** : retirer le doublon
  déplacerait des lignes, et ce fichier est cité 15 fois par numéro de ligne.

### Et le 1:1 est tenu, mesuré ligne par ligne

Les onze lignes de ce fichier citées par numéro dans `docs` — l.7, 183, 232,
236, 379, 381, 384, 411, 430, 535, 565 — sont **identiques à l'octet près** à
celles de la base. Tout mon ajout vit **après la l.565**, la dernière ligne
citée de la liste. Vérifié une par une, pas déduit.

---

## 3. ⑬ `leser-anker-poser.test.js` — pas de moi, et mon effet exact dessus

Déjà rouge sur la base : l'artefact sur disque annonce **2 346** `data-anker`
littéraux quand son générateur en mesure **2 344**. Même famille que ⑧ — un
artefact et son générateur désaccordés, que la course de la chaîne réaccorde.

**Mon effet exact, parce qu'il serait malhonnête de dire « rien » :** mon lot
ajoute **une** ancre de production (`verwaltung.schulung-ort`, dans
`SchulungOrtFeld.jsx`) — 2364 → 2365 par ma méthode de comptage. Je ne cause
pas ce rouge et je ne le corrige pas ; je déplace l'un de ses nombres de +1.

**Une erreur de mesure de moi, écrite :** mon premier comptage annonçait
**+2**. Avec `grep -rh`, il n'y a plus de nom de fichier dans la sortie, donc
mon filtre `grep -v '__tests__'` s'appliquait au **texte trouvé** et non au
chemin — la seconde occurrence était celle de mon propre banc (le cas ⑭, qui
vérifie la présence de l'ancre). Le générateur du banc, lui, exclut les bancs.
Delta réel : **+1**.

---

## 4. LA COURSE A ÉTÉ ARRÊTÉE, ET N'A DONC RENDU AUCUN TOTAL

Je l'ai arrêtée moi-même, et je ne lui prête pas un décompte qu'elle n'a pas
donné. **Elle n'a jamais imprimé son `Test Files` final** : ce que j'en tiens
est la liste de ses **six fichiers en échec**, qu'elle imprime au fil de la
course. Je n'affirme donc **aucun total vert** sur la maison entière.

Pourquoi l'arrêter : la coordination a délégué le pas suivant (la Schulung
①②④⑤), et toucher aux sources pendant qu'une course les lit rend son
résultat illisible — les fichiers déjà joués l'auraient été sur un arbre, les
suivants sur un autre. J'avais par ailleurs **déjà tranché ses six rouges un
par un**, par contrefactuel sur la base : c'est une preuve plus forte que son
total, qui n'aurait fait que les recompter.

**Et ses artefacts à moitié écrits ont été rendus à leur état de
`90292ae48`** (`git checkout --`), pas gardés : un artefact d'une course
interrompue serait indistinguable d'une vraie dérive pour qui le relirait.

Une course complète sera rejouée **après** ce pas, sur un arbre stable, et
c'est elle qui réécrira ces registres proprement.

## 5. Ce que la suite avait commencé à réécrire, et que je n'ai pas touché

La course a réécrit ses propres registres — c'est leur règle, et ma consigne
est explicite : **réécrits par l'outil seul, jamais à la main.**

```
src/diagnose/seiten-abdeckung.json
docs/AUTOPILOT/VT2609/ORAKEL-2026-11-30.json
docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md
docs/AUTOPILOT/VT10F/WELT-DUMP.json
docs/AUTOPILOT/REPRISE-2026-10-01/mesures/k3-datencenter-messung.json
```

Je les ai laissés tels que l'outil les a posés, et je n'ai pas committé
pendant que la course écrivait : un artefact à moitié posé est pire qu'un
artefact en retard.
