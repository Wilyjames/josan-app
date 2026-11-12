# M4 · FAMILLE **IDEMPOTENCE** — 323 cas, 5 causes, 5 verdicts

**Juge** : M4 (lot ④ de la chaîne signée), branche `lauf4-m4-reprise`.
**Tête de départ, relue au fetch du 14.10.2026** : `origin/v2-socle` =
`27ed6541547136094bb3493ede3287b35bbf7aec` (train 64).
**Matière** : `RAPPORTS/K2-REPRISE-TRIAGE-M4.jsonl` (passe unique de K2, juge
`vergleich.mjs:9f1a88784055`). Les 323 cas portent tous sur un geste ACCEPTÉ.

> **CE QUE LE CONTRÔLE DEMANDE** (`banc/pruefer.mjs`, exécuteur `IDEMPOTENCE`) :
> l'état est posé à `nach` — le monde APRÈS un appel —, le geste est **rejoué**,
> et le monde obtenu est comparé à `nach`. Tout écart est un FAIL.

---

## LE FAIT QUI COMMANDE TOUT LE RAPPORT

**IDEMPOTENCE et DOUBLE CLICK ne sont pas deux familles : ce sont deux mesures
du même geste.**

| | |
|---|---|
| gestes en échec DOUBLE CLICK | 326 |
| gestes en échec IDEMPOTENCE | 323 |
| **gestes communs aux deux** | **317** |
| en DOUBLE CLICK seul | 9 |
| en IDEMPOTENCE seul | 6 |

**317 des 323 cas d'IDEMPOTENCE sont le même geste, sur la même porte, avec le
même écart**, déjà jugé en DOUBLE CLICK. Les deux contrôles diffèrent par le
chemin (deux appels EN VOL d'un côté, un rejeu SÉQUENTIEL de l'autre) et
tombent sur la même cause racine, puisque la cause est toujours la même :
**la porte ne reconnaît pas qu'on lui redemande ce qu'elle a déjà fait.**

**CONSÉQUENCE POUR QUI LIT LES CHIFFRES** : additionner 326 et 323 pour annoncer
« 649 défauts » serait compter chaque défaut deux fois. **Les 649 cas sont
332 gestes distincts, et 5 causes.** Les causes, leurs preuves et leurs
corrections sont instruites en détail dans **`M4-DOUBLE-CLICK.md`** ; ce
rapport donne la répartition propre à IDEMPOTENCE et ce qui lui est particulier.

---

## LES CAUSES, PAR POIDS

| # | cause | cas | verdict | état |
|---|---|---|---|---|
| ① | l'avis de la réponse part **sans identité** | **163** | **(A) DÉFAUT D'APP** | **CORRIGÉ**, banc vert |
| ③ | le banc appelle la porte en **langue d'écran** : sa clef d'idempotence n'arrive jamais | **79** | **(C) BRUIT D'INSTRUMENT** | correction exacte écrite, à router vers K2 |
| ② | la garde d'idempotence est **armée par l'id**, inerte à la création | **40** | **(A) DÉFAUT D'APP** | mesuré, **BLOQUÉ** sur la forme du correctif |
| ②b | porte de création **sans clef** (queue de 14 portes) | **23** | **(A) présumé** — classé par lecture, non rejoué un à un | à instruire |
| ④ | `bueroRepository.eintragen` : **aucune garde**, heures payables doublées | **15** | **(A) DÉFAUT D'APP** | mesuré, **BLOQUÉ** sur la forme du correctif |
| ①b | même forme que ①, trois autres portes | **3** | **(A) présumé** — non instruit | à instruire |

**323 cas, 323 rangés.**

---

## ① — 163 cas — **(A) DÉFAUT D'APP** — **CORRIGÉ**

`bestaetigungRepository.antwort`, écart `<meldungen>` SEUL sur 163 cas sur 163.
L'état ne double pas : la réponse rejouée réécrit la même entrée. C'est la
cloche de l'Einsatzplanung qui prenait une seconde ligne, mot pour mot la même,
parce que `zuweisungStatusNotif` ne portait **aucun `id`** — alors que
`sende` tient la règle « réémettre à l'identique n'est pas émettre » dans ses
deux backends, **armée par l'id**.

**Correction** (l'idiome de la voisine `schichtZuweisungNotif`, douze lignes
plus bas) : `zuweisungStatusId({ name, tag, schichtKey, status })` dans
`src/modules/notifications/ereignisse.js`, et `schichtKey: args.schichtKey`
passé au site d'appel de `src/modules/bestaetigung/repository.js` **sans
décaler une seule ligne citée par le registre**.

**Banc** : `src/__tests__/lauf4/befunde-08-die-glocke-der-antwort-ohne-identitaet.test.js`
— ROUGE sur `27ed65415` (5 échecs sur 12), VERT après la correction (12/12,
code de sortie nu 0).
**Et `banc-doublon.test.js`, qui épinglait le défaut depuis le 12.10, lit
maintenant sa fermeture par la machinerie du banc elle-même** : sur le geste
rejoué par `tagSpielen`, `IDEMPOTENCE` rend **PASS**, `abweichung: []`.

Le détail complet — la règle de production du 08.08, le témoin contraire, les
quatre bords que la correction ne franchit pas — est dans `M4-DOUBLE-CLICK.md` ①.

---

## ③ — 79 cas — **(C) BRUIT D'INSTRUMENT**

`sonstigeAntraegeRepository.checkinBuchen`. **L'app est innocente, mesuré :**

| deux appels | checkins | propositions de note |
|---|---|---|
| **avec** `zuweisungRef` | **1** | **1** |
| **sans** `zuweisungRef` | 2 | 2 |

La garde `schonEingecheckt` (l.1443) fonctionne. Le banc ne lui donne jamais sa
clef : il n'existe **aucun adaptateur** pour cette porte dans
`scripts/v10/lauf4/banc/aufrufer.mjs`, donc l'`eingabe` du Drehbuch — écrite en
langue d'ÉCRAN (`{mitarbeiter, baustelle, schicht, funktion, geste, am}`) — part
telle quelle comme argument unique, et `zuweisungRef` arrive `undefined`.
Ligne de preuve : `aufruf.modus: "objet"`.

> **LE SENS VOYAGE AVEC LE CHIFFRE.** Ces 79 cas — et les 78 jumeaux en DOUBLE
> CLICK, **157 en tout** — **tomberont sans que l'application ait changé d'une
> ligne.** C'est une correction d'instrument, exactement comme la chute des
> CLOSED MONTH de 234 à 19 chez K2. Qui la citera comme un progrès de l'app la
> citera à faux.

**Correction exacte, chez son propriétaire (K2)** : `aufrufer.mjs`, table
`AUFRUFER` — une entrée `"sonstigeAntraegeRepository.checkinBuchen"` bâtie
comme l'adaptateur `antwort` voisin (résoudre l'Einsatz par `einsatzFinden`,
rendre `{ zuweisungRef, mitarbeiterId, startIso, baustelle }`). La table
ci-dessus est la preuve que ça suffit.

---

## ② — 40 cas — **(A) DÉFAUT D'APP** — **BLOQUÉ sur la forme du correctif**

Le patron `const alt = x.id && S.<table>.find(…)` sur **12 portes** : la garde
protège une MODIFICATION rejouée, et reste inerte sur une CRÉATION.

Porte de tête `fuhrparkRepository.kfzKostenSpeichern` (24 cas), dont le propre
commentaire écrit la règle voulue (« la même ligne de coût, reposée telle
quelle, n'est pas un second coût », l.687-689). **Mesuré** : deux appels sans
`id` → **2 lignes, 600 €** ; avec l'`id` du premier → 1 ligne, 300 €.

La question exacte posée à le propriétaire — clef d'appelant (`clientRequestId`),
fenêtre de dédoublonnage, ou règle métier par porte — est dans
`M4-DOUBLE-CLICK.md` ②. **Je ne pose rien avant sa réponse** : le correctif
touche douze portes, dont quatre portent de l'argent.

---

## ②b — 23 cas — **(A) PRÉSUMÉ, non rejoué un à un**

14 portes de création, classées **par lecture de source et non par rejeu**.
Le verdict y est **présumé** et ne doit pas être cité autrement. À instruire au
prochain tour, avec le monde semé du banc.

---

## ④ `bueroRepository.eintragen` — 15 cas — **(A) DÉFAUT D'APP**

`modus: "adaptateur"` : le banc a bâti un argument complet. **L'instrument est
hors de cause.** La porte frappe `id: rid()` et ne relit rien.
**Mesuré** : deux appels identiques → **2 lignes, 8 heures au lieu de 4**, et
`banc-doublon.test.js` mène la mesure jusqu'à la paie. Même cause racine que ②,
même **BLOQUÉ**.

---

## ①b — 3 cas — **(A) PRÉSUMÉ, non instruit**

`notificationsRepository.sende`, `statistikRepository.rechnungZeitraumZuruecksetzen`,
`lohnRepository.vmaRegelSetzen` : écart `<meldungen>` seul, comme ①, mais leurs
avis ne passent pas par un constructeur de `ereignisse.js` — la correction de ①
ne les touche pas.

---

## CE QUI EST PARTICULIER À IDEMPOTENCE, ET QUE DOUBLE CLICK NE VOIT PAS

**L'exécuteur `IDEMPOTENCE` ne consulte PAS le stand du registre.** Celui de
DOUBLE CLICK se déclare INJOUABLE sur les codes `D3`/`D5` (« un second clic est
une seconde sortie réelle, qui doit sa ligne ») ; IDEMPOTENCE n'a **aucune
branche équivalente** et juge toute porte qui a rendu « ok ».

Cela se tient pour les codes que le registre possède aujourd'hui — `I0`, `D2`,
`D4` affirment tous les trois que « la répétition ne double rien », donc la
même attente. **Mais le registre n'a aucun code par lequel une porte pourrait
déclarer qu'un REJEU est légitimement une seconde écriture**, là où DOUBLE
CLICK en a deux. Les 23 cas de ②b sont précisément des portes de création : si
la maison décide qu'une création rejouée est une création légitime, c'est ce
code-là qui manque, et aucun verdict (A) ne tiendra sur elles.

**Je ne le tranche pas** : le vocabulaire du registre est `kontrollen.mjs`,
le fichier de **K4**, et l'exécuteur est `pruefer.mjs`, celui de **K2**. Je le
remonte à la coordination comme une question de forme, pas comme un verdict.

## CE QUE CE RAPPORT NE MESURE PAS

L'écran (aucune valeur relue par geste dans la colonne écran du rejeu), le
chemin des tables (le banc tourne en MEM), et la production (rien n'y est posé ;
la correction de ① est une SOURCE sur `lauf4-m4-reprise` et passe au guichet,
sur l'ordre de le propriétaire seul).
