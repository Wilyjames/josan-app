# M4 · FAMILLE **DOUBLE CLICK** — 326 cas, 5 causes, 5 verdicts

**Juge** : M4 (lot ④ de la chaîne signée), branche `lauf4-m4-reprise`.
**Tête de départ, relue au fetch du 14.10.2026** : `origin/v2-socle` =
`27ed6541547136094bb3493ede3287b35bbf7aec` (train 64).
**Matière** : `RAPPORTS/K2-REPRISE-TRIAGE-M4.jsonl`, rendu de K2 sur sa passe
unique (28 jours, 7 281 gestes, juge `vergleich.mjs:9f1a88784055`, sources
figées entre `eead3b891` et `d105fba55`).
**Règle de K2 que je ne rediscute pas** : un contrôle en échec n'est candidat
que si la porte a rendu « ok ». Les 326 cas de cette famille y satisfont tous
(0 sur geste refusé).

> **CE QUE LE CONTRÔLE DEMANDE** (`banc/pruefer.mjs`, exécuteur `DOUBLE CLICK`) :
> l'état est remis à `vor`, la porte est appelée **DEUX FOIS EN VOL**
> (`Promise.all`), et le monde obtenu est comparé à celui d'UN seul appel.
> Tout écart est un FAIL. Le registre a un échappatoire pour les portes dont
> un second clic est une seconde sortie réelle — les codes `D3`/`D5`, qui
> rendent l'essai INJOUABLE. **Aucune des 36 portes en échec ne le réclame.**

---

## LE DISCRIMINANT QUE J'AI MESURÉ AVANT DE JUGER

Avant de parler de l'app, j'ai séparé ce que l'INSTRUMENT a fait. Chaque ligne
de preuve porte `aufruf.modus` : comment le banc a construit l'argument.

| modus | ce que ça veut dire | cas DOUBLE CLICK + IDEMPOTENCE |
|---|---|---|
| `adaptateur` | le banc a bâti l'argument exprès, porte par porte | **356** |
| `objet` | l'`eingabe` du Drehbuch, en langue d'ÉCRAN, passée telle quelle | **292** |
| `signature` | les paramètres devinés sur la signature | 1 |

**En `adaptateur`, l'instrument est hors de cause** : deux portes seulement y
figurent, et ce sont les deux que l'instruction des 87 FAIL du 26.11 avait
déjà épinglées (`src/__tests__/lauf4/banc-doublon.test.js`).
**En `objet`, l'instrument est suspect pour chaque cas** et doit être innocenté
porte par porte avant d'accuser l'app.

---

## LES CAUSES, PAR POIDS

| # | cause | cas | verdict | état |
|---|---|---|---|---|
| ① | l'avis de la réponse part **sans identité** | **163** | **(A) DÉFAUT D'APP** | **CORRIGÉ**, banc vert |
| ③ | le banc appelle la porte en **langue d'écran** : sa clef d'idempotence n'arrive jamais | **78** | **(C) BRUIT D'INSTRUMENT** | correction exacte écrite, à router vers K2 |
| ② | la garde d'idempotence est **armée par l'id**, inerte à la création | **41** | **(A) DÉFAUT D'APP** | mesuré, **BLOQUÉ** sur la forme du correctif |
| ②b | porte de création **sans clef** (queue de 14 portes) | **26** | **(A) présumé** — classé par lecture, non rejoué un à un | à instruire |
| ④ | `bueroRepository.eintragen` : **aucune garde**, heures payables doublées | **15** | **(A) DÉFAUT D'APP** | mesuré, **BLOQUÉ** sur la forme du correctif |
| ①b | même forme que ①, trois autres portes | **3** | **(A) présumé** — non instruit | à instruire |

**326 cas, 326 rangés.** Rien n'est laissé « divers ».

---

## ① L'AVIS DE LA RÉPONSE PART SANS IDENTITÉ — 163 cas — **(A) DÉFAUT D'APP** — **CORRIGÉ**

**La porte** : `bestaetigungRepository.antwort`
(`src/modules/bestaetigung/repository.js:303`). 163 cas sur 163 portent le
**même et unique écart** : `<meldungen>`. Aucune clef d'état ne bouge.
C'est **UN constat, pas 163**.

**La cause, lue dans le code.** `antwort` appelle `melde(zuweisungStatusNotif(…))`
dès que `args.status` est posé (l.315-317). Le magasin, lui, est idempotent :
la même réponse réécrit la même entrée. Mais l'avis ne portait **aucun `id`**.

**Pourquoi l'absence d'`id` suffit à tout expliquer.** La maison a sa règle,
écrite et **mesurée en production le 08.08** :
« RÉÉMETTRE À L'IDENTIQUE N'EST PAS ÉMETTRE »
(`src/modules/notifications/repository.js`, en-tête du backend KV). Elle est
tenue **trois fois** (backend démo `sende`, backend KV `sende`, et le lot
`sendeAlle` du KV) — et elle est **ARMÉE PAR L'ID** : sans `id`, `sende` empile.

**Le témoin qui désignait la correction** : douze lignes plus bas dans le même
fichier, `schichtZuweisungNotif` frappe un `id` stable par
`schichtZuweisungId(maId, ziel)`, et rend `null` quand le ciblage est
incomplet. La porte voisine savait le faire ; la réponse du Mitarbeiter, non.

**PREUVE EN EXÉCUTANT** (avant correction, tête `27ed65415`) : deux appels
identiques à `antwort` → `state:conf2` identique à l'horodatage près,
**avis : 1 → 2**, les deux `"Hasan Yildiz: bestätigt"` à `dispo:einsatzleiter`,
mot pour mot.

**LA CORRECTION LA PLUS PETITE** — l'idiome de la maison, pas un idiome neuf :
- `src/modules/notifications/ereignisse.js` : `ZUWEISUNG_STATUS_PRAEFIX` +
  `zuweisungStatusId({ name, tag, schichtKey, status })`, qui rend `null` sur
  un ciblage incomplet ; `zuweisungStatusNotif` accepte `schichtKey` et pose
  `...(id ? { id } : {})`.
- `src/modules/bestaetigung/repository.js` : `schichtKey: args.schichtKey`
  ajouté **sur la ligne existante** — aucune ligne n'est décalée, et les
  lignes que le registre cite (151, 185, 303, 315, 316) sont intactes.

Ce que la correction fait, et ce qu'elle ne fait pas :
- même réponse rejouée → même id, même contenu → **rien n'est écrit** ;
- même statut, **motif neuf** → même id, contenu neuf → la ligne est
  **remplacée** (la cloche dit le motif d'aujourd'hui, pas deux motifs côte à
  côte) ;
- **statut qui change** → id différent → une seconde ligne, comme avant ;
- deux Schichten, ou deux hommes → deux lignes, jamais confondues ;
- un geste qui **ne nomme pas sa Schicht** n'invente aucune clef : l'avis garde
  son identifiant libre et le comportement d'avant.

**LE BANC** : `src/__tests__/lauf4/befunde-08-die-glocke-der-antwort-ohne-identitaet.test.js`
(12 essais). ROUGE sur `27ed65415` : **5 échecs**. VERT après la correction :
**12/12, code de sortie nu 0.**

**ET LE BANC QUI ÉPINGLAIT LE DÉFAUT EST RELU.**
`src/__tests__/lauf4/banc-doublon.test.js` tenait ce constat depuis le 12.10 et
son en-tête annonçait qu'il tomberait « le jour où la maison le ferme ». Il est
tombé, et il lit maintenant la fermeture **par la machinerie du banc elle-même**
(`tagSpielen`, le même chemin que les 28 jours) : sur le geste rejoué,
`DOUBLE CLICK` et `IDEMPOTENCE` rendent **PASS**, `abweichung: []`.
C'est la preuve que les 163 cas de cette famille tombent — et les 163 de
l'autre avec eux.

---

## ③ LE BANC APPELLE LA PORTE EN LANGUE D'ÉCRAN — 78 cas — **(C) BRUIT D'INSTRUMENT**

**La porte** : `sonstigeAntraegeRepository.checkinBuchen`
(`src/modules/antraege/repository.js:1616` → `kv.checkinBuchen` l.1427).

**L'app est INNOCENTE, et je le montre en exécutant** :

| appel | checkins écrits | propositions de note |
|---|---|---|
| deux fois **avec** `zuweisungRef` | **1** | **1** |
| deux fois **sans** `zuweisungRef` | 2 | 2 |

La garde existe et fonctionne — `if (zuweisungRef && schonEingecheckt(S.checkins, zuweisungRef)) return …`
(l.1443). Elle porte même son motif en toutes lettres (« Le check-in n'est pas
idempotent, et la note double avec lui » — 02.09.2026, R18/A6). **Elle est
armée par `zuweisungRef`, et le banc ne le lui donne jamais.**

**La preuve que c'est le banc.** La ligne de preuve du 29.11 porte
`aufruf.modus: "objet"` : il n'existe **aucun adaptateur** pour cette porte
dans `scripts/v10/lauf4/banc/aufrufer.mjs`, donc l'`eingabe` du Drehbuch est
passée telle quelle comme argument unique. Et cette `eingabe` est en langue
d'ÉCRAN :
`{"mitarbeiter":"M10 Tobias Reim","baustelle":"VT2609-B03 Karlsruhe","schicht":"29.11.2026 06:00-18:00 (Sonntag, SZ)","funktion":"150 SA","geste":"📍 Ich bin vor Ort","am":"2026-11-29T07:40"}`
(`docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-29.stoerung.json`).
La porte attend `{ zuweisungRef, mitarbeiterId, startIso, baustelle }` : seul
`baustelle` tombe juste. `zuweisungRef` arrive `undefined`, la garde est morte,
et la porte écrit deux pointages.

**LE SENS VOYAGE AVEC LE CHIFFRE** : ces **78 cas** (et les **79** jumeaux en
IDEMPOTENCE, **157 en tout**) **tomberont sans que l'application ait changé
d'une ligne**. Quiconque citera cette baisse comme un progrès de l'app la
citera à faux — exactement comme pour les CLOSED MONTH de K2.

**LA CORRECTION EXACTE, chez son propriétaire** (K2 — `aufrufer.mjs`) :
- **Fichier** : `scripts/v10/lauf4/banc/aufrufer.mjs`
- **Où** : la table `AUFRUFER` (l.665 et suivantes).
- **Quoi** : ajouter une entrée `"sonstigeAntraegeRepository.checkinBuchen"`
  bâtie comme l'adaptateur `antwort` juste au-dessus — résoudre l'Einsatz par
  `einsatzFinden({ maId, baustelle, datum, schicht })`, puis rendre
  `args: [{ zuweisungRef: <la ref de la zuweisung trouvée>, mitarbeiterId: ma.id,
  startIso: <début de la Schicht>, baustelle: f.e.baustelle }]`.
- **La preuve que ça suffit** : la table mesurée ci-dessus. Avec la ref, la
  porte écrit **un** pointage et **une** proposition de note ; sans elle, deux.

**UNE OUVERTURE, QUI N'EST PAS MON VERDICT ET QUE JE NE TRANCHE PAS.** Jouée
sans `zuweisungRef` **ni** `mitarbeiterId`, la porte a quand même rendu « ok »
et écrit une présence anonyme — que l'écran ne montre pas (la ligne de preuve
porte « 0 ligne(s) au écran des Anträge »). Une présence est « die Grundlage
der LN-Prüfung » ; qu'elle s'écrive sans Zuweisung ni homme est une question
d'entrée, pas de double clic. **Je la signale, je ne la juge pas** : aucun
contrôle de la famille ne l'a levée, et l'instruire serait élargir mon lot en
cours de route.

---

## ② LA GARDE EST ARMÉE PAR L'ID, ET UNE CRÉATION N'EN A PAS — 41 cas — **(A) DÉFAUT D'APP**

**La forme, la même sur 12 portes** : `const alt = x.id && S.<table>.find((y) => y.id === x.id);`
puis `if (alt && <inchangé>) return alt;`. **La garde protège une MODIFICATION
rejouée ; elle est inerte sur une CRÉATION, qui n'a pas encore d'id.**

**La porte de tête** : `fuhrparkRepository.kfzKostenSpeichern`
(`src/modules/fuhrpark/repository.js:665`), **24 cas**. Son propre commentaire
écrit la règle voulue, mot pour mot :
« 17.09.2026 (Gate Sweep (7)) — la même ligne de coût, reposée telle quelle,
n'est pas un second coût : ni écriture, ni ligne de Verlauf. » (l.687-689).

**PREUVE EN EXÉCUTANT** :

| deux appels identiques | lignes de coût | somme |
|---|---|---|
| **sans** `id` (une création — le cas du double clic) | **2** | **600 €** |
| **avec** l'`id` rendu par le premier appel | 1 | 300 € |

**Le double clic sur « enregistrer un coût » comptabilise 300 € deux fois.**
La règle écrite par la maison n'est honorée que sur le chemin de la
modification ; le chemin de la création — le seul qu'un double clic emprunte —
est ouvert. Et le registre du Gate Sweep donne `DOUBLE CLICK` **« gruen »** à
cette porte **en citant cette garde même** (l.689), c'est-à-dire une garde qui
ne peut pas se déclencher pour le cas joué.

**Les 12 portes de cette cause** (cas DOUBLE CLICK + IDEMPOTENCE confondus) :
`kfzKostenSpeichern` 48, `koordinationRepository.berichtSpeichern` 10,
`koordinationRepository.zielSpeichern` 4, `rueckRepository.erfassen` 4,
`statistikRepository.eigeneKostenSpeichern` 2, `verwaltungRepository.dokumentSpeichern` 2,
`verwaltungRepository.kostenSpeichern` 2, `materialRepository.inventarSpeichern` 2,
`fuhrparkRepository.ereignisSpeichern` 2, `lnManagementRepository.lnHochladen` 2,
`notationRepository.bewertungHinzufuegen` 2, `anschlaegeRepository.loeschen` 1.
**Quatre d'entre elles portent de l'argent.**

### **BLOQUÉ** — la question exacte, pour le propriétaire

Le défaut est établi et mesuré. **La FORME du correctif dépasse mon rôle** : il
ne se pose pas sur une porte, il se pose sur un PATRON suivi par douze portes,
et chacune des trois formes possibles change le comportement de l'app pour des
saisies légitimes.

> **Laquelle des trois la maison veut-elle ?**
> **(a)** une **clef d'appelant** (`clientRequestId`) portée par l'écran et
> relue par la porte — c'est déjà ce que fait `dokumentationRepository.senden`,
> qui la prend dans sa signature : le patron existe dans la maison ;
> **(b)** une **fenêtre de dédoublonnage** : un même payload, même acteur,
> dans les N secondes, rend la ligne déjà écrite ;
> **(c)** une **règle métier par porte** (deux coûts identiques le même jour
> sur le même véhicule sont un doublon ; deux heures de bureau sur le même
> créneau sont un doublon) — la plus juste, la plus chère, et la seule qui
> puisse refuser une saisie légitime.
>
> **(a) est celle que je recommande** : elle ne refuse jamais rien, elle est
> déjà dans la maison, et elle ferme le double clic ET le rejeu de la file
> hors-ligne — qui est le même geste vu du serveur.

Je ne pose rien tant que la réponse n'est pas venue : un correctif de ce
patron touche douze portes dont quatre portent de l'argent, et il n'y a qu'un
guichet pour la production.

---

## ②b LA QUEUE DES PORTES DE CRÉATION — 26 cas — **(A) PRÉSUMÉ, non rejoué un à un**

14 portes, 1 à 9 cas chacune (`anschlaegeRepository.erstellen` 9,
`fuhrparkRepository.fahrzeugAnfrageStellen` 6, `abschlussRepository.schliessen` 3,
puis onze portes à 2 cas). Toutes en `modus: "objet"`, toutes posant un
enregistrement neuf par `uid()`/`rid()` sans relecture préalable.

**Je dis exactement ce que j'ai fait et ce que je n'ai pas fait** : ces portes
sont classées **par lecture de leur source**, pas par rejeu. Deux d'entre elles
ont résisté à un rejeu nu (il leur faut un monde semé que le banc fabrique et
que je n'ai pas remonté ici) : `abschlussRepository.schliessen` refuse sans
rôle, `anschlaegeRepository` n'expose pas la lecture que j'attendais. **Le
verdict (A) y est donc PRÉSUMÉ et non prouvé**, et il ne doit pas être cité
autrement. Elles s'instruisent au prochain tour, avec le monde du banc.

---

## ④ `bueroRepository.eintragen` — 15 cas — **(A) DÉFAUT D'APP** — déjà épinglé

`src/modules/lohn/buero.js:208`. **`modus: "adaptateur"` : le banc a bâti un
argument complet et correct. L'instrument est hors de cause.**

La porte frappe `id: rid()` à chaque appel (l.227) et ne relit **rien** : ni
clef d'appelant (elle n'en prend pas), ni le couple (homme, jour, heures).

**PREUVE EN EXÉCUTANT** : deux appels identiques → **2 lignes, 8 heures au lieu
de 4.**

Ce constat n'est pas neuf : `banc-doublon.test.js` le tient depuis le 12.10 et
le mesure **jusqu'à la paie** — les deux lignes se laissent contrôler, et la
journée devient payable deux fois. **Même cause racine que ② (aucune clef
d'idempotence sur le chemin de création), même **BLOQUÉ**, même question.**

---

## ①b TROIS PORTES À LA MÊME FORME QUE ① — 3 cas — **(A) PRÉSUMÉ, non instruit**

`notificationsRepository.sende` 1, `statistikRepository.rechnungZeitraumZuruecksetzen` 1,
`lohnRepository.vmaRegelSetzen` 1 (le double en IDEMPOTENCE : 3 de plus).
Écart `<meldungen>` seul, comme ①. Leurs avis ne passent pas par un
constructeur nommé dans `ereignisse.js` (aucun export ne les porte), donc la
correction de ① ne les touche pas. **À instruire au prochain tour.**

---

## CE QUE CE RAPPORT NE MESURE PAS

- **L'écran.** La colonne écran du rejeu de K2 ne porte aucune valeur relue par
  geste ; ces verdicts sont rendus sur l'ÉTAT et sur la CLOCHE, pas sur ce que
  l'écran montre.
- **Le chemin des tables.** Le banc tourne en MEM (`planungBackend() = "kv"`).
  Un désaccord base/porte ne peut pas s'y voir.
- **La production.** Rien de ce qui est écrit ici n'y est posé. La correction
  de ① est une SOURCE sur `lauf4-m4-reprise` ; elle passe au guichet, sur
  l'ordre de le propriétaire seul.

## UN CONSTAT COLLATÉRAL, QUI N'EST LA CAUSE D'AUCUN DE CES 326 CAS

Le registre `src/diagnose/gate-sweep.json` peint `DOUBLE CLICK` et
`IDEMPOTENCE` **« gruen »** sur des lignes qui **ne sont pas des gardes** :
- `bestaetigungRepository.antwort` : DOUBLE CLICK vert sur `if (args && args.status)`
  — la condition qui ENVOIE l'avis ; IDEMPOTENCE vert sur `const k = wKey(tag, name);`
  — un calcul de clef ;
- `bueroRepository.eintragen` : DOUBLE CLICK vert sur `if (sperre) throw new Error(sperre);`
  — le verrou de la Freigabe, sans rapport ; IDEMPOTENCE vert sur
  `const ein = { id: rid(), … }` — **la ligne même qui frappe un id neuf** ;
- `anschlaegeRepository.erstellen` : DOUBLE CLICK vert sur le garde de saisie vide.

C'est le mécanisme du **faux vert** déjà nommé par le constat ① de M4 pour
CLOSED MONTH (`befunde-01`) : le balayage se rabat sur la ligne la plus proche
qui ressemble à une garde. **Ce n'est la cause d'aucun des 326 échecs** — les
exécuteurs `DOUBLE CLICK` et `IDEMPOTENCE` ne consultent le registre que pour
les codes `D3`/`D5` et jugent la porte en la JOUANT. Je le consigne parce qu'il
fausse la lecture du registre, et il revient à **K4** (`kontrollen.mjs` et le
générateur du gate-sweep), pas à moi.
