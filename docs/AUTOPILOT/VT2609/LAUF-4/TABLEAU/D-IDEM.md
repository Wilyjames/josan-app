MODÈLE EXIGÉ : claude-opus-5

# D-IDEM · LE PATRON D'IDEMPOTENCE · page d'état

Modèle vérifié par `get_session` au premier tour : `session_context.model` =
`claude-opus-5`, `external_metadata.last_served_model` = `claude-opus-5`.
Clause 548 tenue (ni 5.5, ni Fable).

Branche : `l4c-didem`, partie de `origin/v2-socle` = `4f70dd84c` (train 74),
`npm ci` avec `TZ=Europe/Berlin`, code de sortie nu 0.

---

## LA LIGNE D'ÉTAT

**BANCS ROUGES POSÉS c259ea897 13/13** — les treize bancs sont posés et ROUGES,
chacun avec sa porte, son `fichier:ligne`, le chiffre doublé et le geste qui le
double. Rien n'est posé dans l'app : pas une ligne.

**BLOQUÉ — la question exacte, une seule, pour Wilfrid :**

> **Laquelle des trois formes d'idempotence la maison veut-elle pour les
> 12 + 1 portes — (a) une clef d'appelant (`clientRequestId`) portée par
> l'envoi et relue par la porte, le second ignoré ; (b) une fenêtre de
> dédoublonnage (même payload, même acteur, dans les N secondes) ; ou (c) une
> règle métier par porte ?**
>
> **Recommandation de D-IDEM : (a).** Trois raisons, mesurées sur ces treize
> portes et pas ailleurs :
> 1. **elle ne refuse jamais une saisie légitime.** (c) le fait par
>    construction : deux coûts identiques le même jour sur le même véhicule
>    sont parfois deux vrais coûts ;
> 2. **elle est la seule qui ferme ⑫** (`anschlaegeRepository.loeschen`). Cette
>    porte est déjà idempotente sur sa cible — mesuré, clause ② de son banc.
>    Ce qui double, c'est l'ENVOI, pas la cible : seule une clef portée par
>    l'envoi le voit. (b) le verrait par accident, dans sa fenêtre ; (c) pas
>    du tout ;
> 3. **le patron existe déjà dans la maison** : `dokumentationRepository.senden`
>    prend cette clef dans sa signature. Et elle ferme du même geste le double
>    clic ET le rejeu de la file hors-ligne, qui sont le même geste vu de la
>    porte.
>
> Ce que (a) coûte, dit d'avance : **une des treize portes devra changer de
> signature** — `bueroRepository.eintragen` (`src/modules/lohn/buero.js:208`)
> ne prend aucune clef et n'a aucun chemin gardé. Les douze autres ont déjà un
> paramètre d'entrée où la clef se range.

Dès que la décision arrive par message de la coordinatrice, D-IDEM applique la
forme retenue aux 12 + 1 portes et passe chaque banc au vert.

---

## CE QUE D-IDEM FAIT, ET CE QU'IL NE FAIT PAS

**LA FORME DU CORRECTIF N'EST PAS TRANCHÉE.** Elle est à la main de Wilfrid
(`LANCEMENT-CLOUD-LAUF-4.md` §6 point 2). Recommandation posée par M4 et
reprise par la coordination : **(a)** une clef d'appelant (`clientRequestId`)
par envoi, le second ignoré.

Tant que la décision n'est pas arrivée par message de la coordinatrice, D-IDEM
pose **SEULEMENT les treize bancs ROUGES** — un par porte — qui prouvent le
double effet. Aucune forme d'idempotence n'est posée dans l'app : pas une ligne.

> **LES TREIZE BANCS SONT ROUGES PAR DESSEIN.** Ils énoncent le comportement
> VOULU (un envoi, une écriture) et le mesurent contre ce qui est (deux
> écritures). Ils ne doivent donc PAS rider un train avant que la correction
> soit posée : ce sont les bancs rouges de la doctrine (`lauf4-lot`, « un banc
> ROUGE d'abord, puis la correction, puis le banc vert »), et leur passage au
> vert est le critère de fin de D-IDEM.

Décision ⑤ du §1 tenue : l'IDEMPOTENCE « même dateiId » de
`berichtAnlageNachreichen` reste au banc, par dessein — elle n'est pas dans ce
lot et D-IDEM n'y touche pas.

---

## LES 13 PORTES, ET CE QUE LE SECOND GESTE DOUBLE

Mesuré à blanc (MEM, mode démo, aucun réseau) par la sonde de D-IDEM, sur le
socle `4f70dd84c`. Les treize portes sont déclarées **VERTES** sur
`DOUBLE CLICK` **et** sur `IDEMPOTENCE` par le registre du Gate Sweep — c'est
ce que ces bancs contredisent.

| # | porte | garde inerte, `fichier:ligne` | ce que le second geste double | banc |
|---|---|---|---|---|
| ① | `fuhrparkRepository.kfzKostenSpeichern` | `src/modules/fuhrpark/repository.js:686` | **2 lignes de coût, 600 € au lieu de 300 €** 💰 | `didem-01-kfzkosten-300-devient-600` ROUGE |
| ② | `koordinationRepository.berichtSpeichern` | `src/modules/koordination/repository.js:1090` | 2 rapports au lieu d'un | `didem-02-bericht-deux-rapports` ROUGE |
| ③ | `koordinationRepository.zielSpeichern` | `src/modules/koordination/repository.js:795` | 2 objectifs au lieu d'un | `didem-03-ziel-deux-objectifs` ROUGE |
| ④ | `rueckRepository.erfassen` | `src/modules/bestaetigung/repository.js:502` | 2 retours transcrits au lieu d'un | `didem-04-rueckmeldung-deux-transcriptions` ROUGE |
| ⑤ | `statistikRepository.eigeneKostenSpeichern` | `src/modules/statistik/repository.js:597` | **2 lignes, 500 € au lieu de 250 €** 💰 | `didem-05-eigenekosten-250-devient-500` ROUGE |
| ⑥ | `verwaltungRepository.dokumentSpeichern` | `src/modules/verwaltung/repository.js:754` | 2 documents au dossier au lieu d'un | `didem-06-dokument-deux-pieces-au-dossier` ROUGE |
| ⑦ | `verwaltungRepository.kostenSpeichern` | `src/modules/verwaltung/repository.js:2615` | **2 lignes, 240 € au lieu de 120 €** 💰 | `didem-07-verwaltungskosten-120-devient-240` ROUGE |
| ⑧ | `materialRepository.inventarSpeichern` | `src/modules/material/repository.js:602` | 2 articles, **Bestand 20 au lieu de 10** | `didem-08-inventar-bestand-10-devient-20` ROUGE |
| ⑨ | `fuhrparkRepository.ereignisSpeichern` | `src/modules/fuhrpark/repository.js:592` | **2 événements, 900 € au lieu de 450 €** 💰 | `didem-09-fahrzeugereignis-450-devient-900` ROUGE |
| ⑩ | `lnManagementRepository.lnHochladen` | `src/modules/ln/managementRepository.js:742` | 2 lignes `ln_hochgeladen`, et un `ersetzt` né de rien | `didem-10-lnhochladen-deux-depots` ROUGE |
| ⑪ | `notationRepository.bewertungHinzufuegen` | `src/modules/notation/repository.js:239` | 2 écritures, **−6 points au lieu de −3** | `didem-11-bewertung-moins3-devient-moins6` ROUGE |
| ⑫ | `anschlaegeRepository.loeschen` | `src/modules/anschlaege/repository.js:258` | **2 annonces retirées au lieu d'une**, 2 lignes `geloescht` | `didem-12-anschlag-deux-annonces-retirees` ROUGE |
| ⑬ | `bueroRepository.eintragen` | `src/modules/lohn/buero.js:227` | 2 lignes, **8 h payables au lieu de 4 h** | `didem-13-buerotag-4h-devient-8h` ROUGE |

**Quatre portes portent de l'argent** : ①, ⑤, ⑦, ⑨.

### LA CAUSE, LA MÊME SUR LES DOUZE PREMIÈRES
`const alt = x.id && S.<table>.find((y) => y.id === x.id);` puis
`if (alt && <inchangé>) return alt;` — **la garde protège une MODIFICATION
rejouée et reste inerte sur une CRÉATION, qui n'a pas encore d'id.** La
treizième (`bueroRepository.eintragen`) n'a aucune garde du tout : elle frappe
`id: rid()` à chaque appel et ne relit rien.

### DEUX PORTES ONT UNE FORME PARTICULIÈRE, DITE ICI SANS L'ARRONDIR
- **⑩ `lnHochladen`** : sa garde est armée par le `fileId`, pas par l'id. Un
  dépôt SANS `fileId` (le chemin que le Drehbuch emprunte, `state:ln.undefined`
  dans la mesure de K2) la laisse inerte : le second dépôt écrit un bloc
  `ersetzt` qui déclare la pièce remplaçante d'elle-même, et une seconde ligne
  `ln_hochgeladen` au journal. L'enregistrement, lui, ne double pas (il est
  rangé par `key`).
- **⑫ `anschlaegeRepository.loeschen`** : rejoué **avec le même id**, il est
  idempotent (`if (!weg) return { unbekannt: true }`, l.262) — mesuré, et ce
  banc le dit. Son double effet vient de ce que le geste **nomme sa cible comme
  l'écran la lui donne** (« le premier du Brett ») : le second envoi résout un
  AUTRE Aushang et retire une seconde annonce. C'est le cas que la forme (a)
  ferme et que la forme (c) ne fermerait pas.

---

## CE QUE CES BANCS NE MESURENT PAS
L'écran (aucune valeur relue par geste), le chemin des tables (le banc tourne
en MEM), et la production — rien n'y est posé, jamais depuis le cloud.

---

## LES TREIZE BANCS, ET COMMENT ON LES JOUE

Tous dans `src/__tests__/lauf4/`, préfixe `didem-`, plus leur socle commun
`_didem-banc.js` (qui n'est pas un banc). Ils ne touchent aucun fichier d'un
autre lot ; `src/legacy/App.jsx` n'est pas pris (aucun jeton demandé).

```
npx vitest run src/__tests__/lauf4/didem-
```

**Code de sortie nu attendu AUJOURD'HUI : 1.** Mesuré sur le socle
`4f70dd84c` : 13 fichiers, **52 clauses, 26 ROUGES et 26 vertes**.

Les 26 rouges sont les chiffres doublés et les traces doublées — une par porte
pour le chiffre, une par porte pour le Verlauf (⑤ n'a pas de clause de trace,
⑬ en a une de plus, celle qui mène jusqu'à la paie). Les 26 vertes sont les
témoins : le registre qui déclare chaque porte verte, et le chemin GARDÉ de
chaque porte (celui qui porte un `id`), qui prouve que la règle de la maison est
juste et que c'est son ARMEMENT qui manque au chemin de la création.

### CHAQUE BANC PORTE LES MÊMES QUATRE CLAUSES
1. **le registre** déclare la porte verte sur `DOUBLE CLICK` et `IDEMPOTENCE`
   (lu par `torZeile`, jamais récité) ;
2. **le témoin contraire** : le chemin gardé tient — avec l'`id`, rien ne
   double. Deux exceptions, dites sans les arrondir : ⑫, où le témoin est le
   rejeu au même id (idempotent, mesuré) ; ⑬, où il n'y a AUCUN chemin gardé à
   montrer, et la clause mesure cette absence ;
3. **le comportement VOULU**, mesuré contre ce qui est : le chiffre doublé est
   dans le message du rouge — `600 €`, `8 heures`, `−6 points`, `Bestand 20`,
   `2 annonces retirées` ;
4. **la trace** : le Verlauf porte le doublon, là où plusieurs de ces portes
   promettent dans leur propre commentaire « ni écriture, ni ligne de Verlauf ».

### QUAND LA DÉCISION ARRIVERA
La forme retenue s'applique aux 12 + 1 portes, puis chaque banc passe au vert
sans qu'une seule clause soit réécrite — c'est à cela qu'ils ont été taillés.
Si la forme retenue est (a), `bueroRepository.eintragen` (l.208) devra PRENDRE
la clef dans sa signature : c'est la seule des treize qui n'a aujourd'hui aucun
chemin par lequel un appelant puisse se nommer.
