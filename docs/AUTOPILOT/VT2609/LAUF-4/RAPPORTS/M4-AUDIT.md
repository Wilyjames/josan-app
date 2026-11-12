# M4 · FAMILLE **AUDIT** — 234 cas, 4 causes, 4 verdicts

**Juge** : M4, branche `lauf4-m4-reprise`. **Tête** : `v2-socle` =
`27ed6541547136094bb3493ede3287b35bbf7aec` (train 64).
**Matière** : `RAPPORTS/K2-REPRISE-TRIAGE-M4.jsonl` — 234 cas, tous sur un
geste que la porte a ACCEPTÉ, répartis sur **86 portes**.

> **CE QUE LE CONTRÔLE DEMANDE** (`banc/pruefer.mjs`, exécuteur `AUDIT`) :
> entre l'état d'avant et celui d'après, il doit exister une entrée neuve au
> journal (`state:eventlog`), **au nom de l'acteur qui a joué**, et portant le
> motif quand la porte en exige un. Le registre a un échappatoire : un `code`
> au stand rend l'essai INJOUABLE avec la phrase « la porte n'écrit pas
> elle-même au journal ».

---

## LA RÉPARTITION, PAR LA FORME DU MOTIF

| forme | cas | ce que la mesure dit |
|---|---|---|
| **B** · une entrée EXISTE, mais sous un autre nom | **78** | 78 portes, 1 cas chacune |
| **A** · aucune entrée du tout | **153** | dont **145** sur une seule porte |
| **C** · le motif manque | **3** | trois portes de suppression du Fuhrpark |

---

## ① LE CONTRÔLE COMPARE UN LIBELLÉ DE COMPTE À UN NOM DE PERSONNE — 76 cas — **(B) DÉFAUT DE CONTRÔLE**

**C'est la découverte qui commande ce rapport, et elle se compte.**

Le contrôle exige `e.akteur === wer`, où
`wer = k.param("AUDIT").akteur || k.akteur.name` (`pruefer.mjs`, exécuteur
`AUDIT`). Or `k.akteur.name` vient du monde VT2609, et dans ce monde le `name`
d'un profil **est un LIBELLÉ DE COMPTE qui porte le rôle** :

```
src/__tests__/vt2609/welt/datensatz.json
  teamleiter    → "VT2609 Teamleiter · Marco Lenz"
  einsatzleiter → "VT2609 Einsatzleitung · Marek Wolf"
  lnb           → "VT2609 LN-Management · Carla Ihde"
```

Et l'app, elle, écrit **la personne**. Exemple mesuré, `kontrolleRepository.setzen` :

| | |
|---|---|
| ce que le contrôle attendait | `« VT2609 Teamleiter · Marco Lenz »` |
| ce que le journal porte | `« Marco Lenz »`, `rolle: "teamleiter"`, avec son motif |

**C'est le même homme.** Le contrôle échoue sur la ponctuation d'un libellé.

**LA MESURE, sur les 78 cas, un par un** :

| | |
|---|---|
| l'attendu est le **libellé de compte** et le vu est **la même personne** | **76** |
| l'attendu et le vu désignent vraiment deux choses différentes | **2** |

**76 cas sur 78.** Et l'app a raison : la doctrine n°159 de la maison
(`src/lib/verlauf.js`, en-tête — « LE JOURNAL DISAIT LE RÔLE DEUX FOIS ET LA
PERSONNE ZÉRO FOIS », mesurée en production sur 310 entrées) exige précisément
que la case « qui » porte une PERSONNE et non un rôle. Le libellé
« VT2609 Teamleiter · Marco Lenz » porte le rôle ; `« Marco Lenz »` ne le porte
pas. **Le contrôle reproche à l'app d'appliquer la règle de la maison.**

**PREUVE EN EXÉCUTANT** (que la cause est bien là et pas ailleurs) :
`logEreignis` inscrit le nom de l'acteur de session **mot pour mot**, sans
réduire le libellé — mesuré : session nommée
`« VT2609 Einsatzleitung · Marek Wolf »` → entrée au nom de
`« VT2609 Einsatzleitung · Marek Wolf »`. Les portes en échec, elles, passent
un `akteur` EXPLICITE — la personne — et c'est lui qui gagne. Les deux systèmes
de nommage se croisent **dans le contrôle**, pas dans l'app.

**LE SENS VOYAGE AVEC LE CHIFFRE** : **ces 76 cas tomberont sans que
l'application ait changé d'une ligne.** Correction d'instrument, à ne jamais
citer comme un progrès de l'app.

**LA CORRECTION EXACTE, chez son propriétaire (K2 — `pruefer.mjs`)**
- **Fichier** : `scripts/v10/lauf4/banc/pruefer.mjs`, exécuteur `AUDIT`.
- **La ligne** : `const treffer = neu.filter((e) => e.akteur === wer);`
- **Ce qui doit changer** : la comparaison `===` sur la chaîne brute devient la
  comparaison de la maison. `gleicherName` existe déjà
  (`src/lib/format.js:104`, bâtie sur `namensSchluessel`, et son en-tête dit
  qu'elle est **l'autorité unique** pour « est-ce le même homme ») ; il lui
  faut en plus la réduction du libellé à sa personne — **ce qui suit le dernier
  « · »** —, appliquée **aux deux côtés** de la comparaison, jamais à un seul.
- **La preuve que ça suffit** : la table ci-dessus. 76 des 78 cas sont le même
  homme des deux côtés ; les 2 autres restent rouges, et c'est ce qu'on veut.

---

## ② DEUX ENTRÉES PORTENT UN RÔLE DANS LA CASE « QUI » — 2 cas — **(A) CANDIDAT, à instruire**

Les deux cas que la correction ci-dessus **ne doit pas** éteindre :

| porte jouée par | attendu | **le journal porte** |
|---|---|---|
| `fuhrpark` | `VT2609 Fuhrpark · Dennis Baum` | **`Fuhrpark-Manager`** |
| `qm` | `VT2609 qm · p-rolle-qm` | **`Qualitätsmanagement VT2609`** |

**Ce sont des RÔLES, pas des personnes.** C'est exactement ce que la doctrine
n°159 interdit, et ce que `akteurPerson` est censée effacer au profit de
l'acteur de session — elle ne les a pas effacés, donc ces deux libellés ne sont
pas dans `ROLLEN_WORTE`. **Une famille close se réouvre si sa règle n'est pas
dans une garde** : c'est le cas ici.

Je ne pose pas de constat sur 2 cas sans les avoir rejoués un par un, et le
rejeu demande le monde semé du banc. **Verdict (A) CANDIDAT, non prouvé**, à
instruire au prochain tour. Il ne doit pas être cité comme établi.

---

## ③ LA PORTE TRACE LA FUSION, PAS L'ACTE — 145 cas — **(B) DÉFAUT DE CONTRÔLE**

**La porte** : `planungRepository.writeWeekZusammengefuehrt`
(`src/data/repositories/planung.js:812`). **145 cas, tous en `modus:
"adaptateur"`** — l'instrument est hors de cause, et la mesure est nette :
`eintraege: []`, aucune entrée.

**La cause, lue dans le code.** La porte N'ÉCRIT au journal **que si la semaine
du serveur a bougé entre deux personnes** (l.848) :

```js
// LA TRACE, seulement quand il s'est VRAIMENT passé quelque chose entre
// deux personnes : une semaine enregistrée sans que le serveur ait bougé
// ne raconte rien (le journal se remplirait toutes les 400 ms de frappe).
if (!gleichwertig(ohneStand(server), ohneStand(basis))) {
  await logEreignis({ domaene: "plan", aktion: "plan_zusammengefuehrt", … });
}
```

**Cette ligne trace la FUSION, pas la POSE.** La trace de l'acte —
`schicht_zugewiesen` — est écrite par l'écran (`src/legacy/App.jsx:9671`). Un
geste joué sans écran, et sans collègue concurrent, ne laisse donc rien : non
par oubli, mais **par une décision écrite et argumentée dans le fichier**.

**Pourquoi (B) et non (A).** Le registre possède déjà le mot exact pour ce cas :
un `code` au stand, que l'exécuteur traduit par
« la porte n'écrit pas elle-même au journal », et qui rend l'essai
**INJOUABLE**. Cette porte ne le porte pas : son AUDIT est **« gruen »**, sur la
preuve `src/data/repositories/planung.js:850` — c'est-à-dire **sur la trace de
la fusion**, offerte comme si elle était la trace de l'acte. **C'est le même
faux vert que celui nommé par `befunde-01` pour CLOSED MONTH** : le balayage
prend la ligne la plus proche qui ressemble à une garde.

**LE SENS VOYAGE AVEC LE CHIFFRE** : **ces 145 cas — 62 % de la famille —
tomberont sans que l'application ait changé d'une ligne.**

**LA CORRECTION EXACTE, chez son propriétaire (K4 — le registre et son générateur)**
- **Fichier** : `scripts/v10/lauf4/kontrollen.mjs` (et la sortie régénérée
  `src/diagnose/gate-sweep.json`).
- **Quoi** : `planungRepository.writeWeekZusammengefuehrt` doit porter AUDIT
  **« ohne »** avec le code qui dit « la porte n'écrit pas elle-même au
  journal », et le motif doit nommer les deux faits : la porte ne trace que la
  FUSION (l.848-855, conditionnée), l'ACTE est tracé par l'écran
  (`App.jsx:9671`).
- **Et la preuve de l'AUDIT ne doit plus pointer l.850** : cette ligne n'est
  pas la trace de l'acte que le geste accomplit.

### LA RÉSERVE QUE JE NOMME, ET QUE JE NE TRANCHE PAS

Mon verdict (B) dit que le contrôle est mal formé **tel qu'il est posé**. Il ne
dit pas que tout va bien. **La trace de la pose d'une Schicht ne vit QUE dans
l'écran.** Or la maison a sa règle contraire, écrite ailleurs mot pour mot :
« le magasin est le point de passage unique — donc le dernier verrou »
(`bestaetigung/repository.js`, en-tête de `antwort`). Un appelant qui n'est pas
cet écran — la file hors-ligne, une RPC, un autre écran — pose donc des
Schichten **sans aucune ligne au journal**, et une Schicht porte des heures,
donc de l'argent.

**Ce n'est pas mon lot de le trancher** : c'est une question d'architecture, pas
un cas de cette famille, et la décision appartient à le propriétaire. Je la remonte
telle quelle, avec sa mesure : **145 gestes de pose, zéro ligne de journal
depuis la porte.**

---

## ④ LE MOTIF N'EST PAS AU JOURNAL — 3 cas — **(A) CANDIDAT, à instruire**

`fuhrparkRepository.ereignisLoeschen`, `kfzKostenLoeschen`,
`versicherungLoeschen` — trois **suppressions** du même module. Le contrôle ne
réclame le motif que là où la porte l'exige (MISSING REASON vert au registre),
et il le réclame ici. Une suppression dont le motif est demandé à la saisie mais
ne se relit pas au journal laisse un « qui » et un « quoi » sans « pourquoi ».

**3 cas, non rejoués.** **Verdict (A) CANDIDAT, non prouvé**, à instruire au
prochain tour, avec les deux de ②, dans un même constat du Fuhrpark.

---

## CE QUE CE RAPPORT NE MESURE PAS

- **L'écran** : la colonne écran du rejeu ne porte aucune valeur relue par
  geste. Et c'est précisément ce qui rend ③ visible : le banc joue la porte
  sans l'écran, et l'écran est là où vit la trace.
- **Le chemin des tables** : le banc tourne en MEM.
- **La production** : rien n'y est posé.

## CE QUE CETTE FAMILLE APPREND, ET QUI DÉPASSE LES 234 CAS

**221 des 234 cas (94 %) tomberont sans que l'application ait changé d'une
ligne** — 76 parce que le contrôle compare un libellé de compte à un nom de
personne, 145 parce que le registre promet d'une porte une trace que la maison
a délibérément mise ailleurs. Les **13 autres** (5 candidats nommés ci-dessus
et 8 cas à une porte chacun, restés dans la forme A et non instruits) sont le
seul endroit où l'app peut être en cause.

**Qui citera la chute d'AUDIT comme un progrès de l'application la citera à
faux**, exactement comme pour les CLOSED MONTH de K2.
