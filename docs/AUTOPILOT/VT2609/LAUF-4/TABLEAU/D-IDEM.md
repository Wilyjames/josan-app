MODÈLE EXIGÉ : claude-opus-5

ADRESSE : `session_019VhQA8s5CXuwfRr4c2eGQN`

# D-IDEM · LE PATRON D'IDEMPOTENCE · page d'état

## LA DÉCISION DE WILFRID — TRANCHÉE, À NE PLUS REDISCUTER

**Wilfrid, le 15.10.2026, mot pour mot** (relayé par COORD) :

> « **Forme (a) : un `clientRequestId` par envoi, le second ignoré.**
> Transmets-le à D-IDEM pour les 12 + 1 portes. »

C'est donc la **forme (a)** pour les treize : un identifiant de demande par
**ENVOI**, et le second envoi porteur du même identifiant est **IGNORÉ** — pas
rejoué, pas refusé, aucune erreur rendue à l'appelant. Le premier envoi fait foi.

*Note de datation, pour qu'aucune relecture ne trébuche* : les commentaires
posés dans le code portent `14.10.2026`, qui est le jour de la POSE dans cette
fenêtre ; la date ci-dessus est celle de la DÉCISION telle que COORD la relaie.
Les deux sont justes et ne disent pas la même chose.

Modèle vérifié par `get_session` au premier tour : `session_context.model` =
`claude-opus-5`, `external_metadata.last_served_model` = `claude-opus-5`.
Clause 548 tenue (ni 5.5, ni Fable).

Branche : `l4c-didem`, partie de `origin/v2-socle` = `4f70dd84c` (train 74),
`npm ci` avec `TZ=Europe/Berlin`, code de sortie nu 0.

---

## RECYCLE — ET LA PASSATION, ÉCRITE POUR LA FENÊTRE SUIVANTE

**RECYCLE D-IDEM `2ab73af44`** — **le socle `c925412a2` (train 81) EST DÉJÀ
FUSIONNÉ ici**, sans conflit, et les 13 bancs rejoués dessus sont verts : la
fenêtre neuve n'a donc rien à rebaser, elle part de cette tête.

> **LE QUOTA N'EST PAS LE CONTEXTE — DEUX JAUGES, DEUX §.** COORD écrit « le
> quota est revenu » : c'est la jauge d'usage du **§4 point 6**
> (`rate_limit_info`), et elle est en effet `allowed`. La borne qui arrête cette
> fenêtre est l'autre, le **§4 point 1** : `context_usage.used_tokens`, à
> **plus de 420 000** pour 300 000 — une fenêtre pleine coûte à CHAQUE tour,
> quota ou pas, et c'est exactement ce que le recyclage existe pour éviter.
> Cette fenêtre fait donc ce que la règle dit : ce qui est court et sûr, puis
> elle pousse et s'arrête. **Les 22 portes restantes sont pour la fenêtre
> neuve**, qui lira cette page et travaillera à bas coût.

Cette fenêtre a dépassé la borne :
`context_usage.used_tokens` = **416 892**, soit 1,4 fois les 300 000 du §4
point 1. Elle pousse, écrit sa passation et s'arrête ; elle n'ouvre PAS la
campagne de mesure des 39 avis, qui est précisément le travail qu'une fenêtre
neuve fait pour moins cher.

### ⚠ LE PIÈGE À NE PAS SE TENDRE : NE PAS REPARTIR DU SOCLE NEUF
COORD écrit « SOCLE NEUF : `origin/v2-socle` = `352cd8aa4`, train 78. Pars de
là. » **Mesuré à l'instant : `git merge-base --is-ancestor HEAD origin/v2-socle`
répond NON — le travail de D-IDEM n'est PAS dans le train 78.** Repartir du
socle neuf au sens littéral jetterait les 13 portes, leurs 13 bancs et les
10 écrans émetteurs. La fenêtre suivante fait donc l'inverse :

```
git checkout l4c-didem && git merge origin/v2-socle   # on AMÈNE le socle à soi
```

et jamais `checkout -B l4c-didem origin/v2-socle`. Si `src/` entre en conflit :
`merge --abort` et le dire, c'est une exclusion motivée, pas un arbitrage.

### LE VOLUME RÉEL DE MA PART DE LA FILE — DEUX CHIFFRES, AVANT DE PLANIFIER
Compté sur `BEFUNDE-M4-PART-D-APP.jsonl` du socle `ddb4f1d77`, champ `chez` :
93 lignes, **D-IDEM 36**, (à attribuer) 17, D3 16, D2 15, D1 9. Les 36 sont donc
bien à moi, plus du double de n'importe quel autre lot. **Mais la part NEUVE est
beaucoup plus petite que 36, et c'est le chiffre qui compte :**

| | |
|---|---|
| lignes `chez: D-IDEM` | **36** |
| dont **déjà VERTES** (les 13 portes de cette fenêtre) | **13** |
| dont **retirée à D-IDEM** par COORD (`lnAnfrageRepository.anfordern` → D2) | **1** |
| **restant à instruire** | **22** |
| **défauts établis parmi ces 22** | **0** — aucune n'a encore été rejouée |

Les 13 déjà vertes, nommées pour qu'on ne les réinstruise pas :
`kfzKostenSpeichern`, `bueroRepository.eintragen`, `berichtSpeichern`,
`zielSpeichern`, `rueckRepository.erfassen`, `eigeneKostenSpeichern`,
`dokumentSpeichern`, `kostenSpeichern`, `inventarSpeichern`,
`ereignisSpeichern`, `lnHochladen`, `bewertungHinzufuegen`,
`anschlaegeRepository.loeschen`.

**Les 22 restantes** : `anschlaegeRepository.erstellen`,
`fuhrparkRepository.fahrzeugAnfrageStellen`, `abschlussRepository.schliessen`,
`fgProblemRepository.melden`, `materialRepository.qrEinzelKategorieSetzen`,
`zeitbefundRepository.korrigieren`, `fuhrparkRepository.panneMelden`,
`fuhrparkRepository.fahrzeugDokumentAnlegen`, `dokumentAblage.papierLnAnlegen`,
`dossierRepository.ketteVermerken`, `zeitbefundRepository.abwesenheitEintragen`,
`nichtkonformitaetenRepository.erklaerungAnfordern`,
`kraftstoffRepository.tankbelegDirektAnlegen`,
`nichtkonformitaetenRepository.massnahmeHinzufuegen`,
`zeitbefundRepository.abrechnungNachtragen`, `dokumentationRepository.archivieren`,
`dokumentationRepository.erstellen`, `dokumentationRepository.senden`,
`dokumentAblage.nachfuehren`, `global.globalDemoAktivieren`,
`backup.adminProtokolleLoeschen`, `backup.dashboardsZuruecksetzen`.

> **TROIS DE CES 22 NE RESSEMBLENT PAS À DES PORTES D'APP** et sont les
> premières candidates au « pas un défaut » que COORD attend :
> `global.globalDemoAktivieren` (l'activation de la démo),
> `backup.adminProtokolleLoeschen` et `backup.dashboardsZuruecksetzen` (des
> remises à zéro d'administration). Un rejeu y est peut-être le geste MÊME que
> la maison autorise — c'est la seconde question (« ce qui passe, est-il
> AUTORISÉ à passer ? »), pas un garde à bâtir.
> Et `dokumentationRepository.senden` est la porte que M4 citait comme le
> PATRON de la forme (a) : elle prend déjà une clef d'appelant. La réinstruire
> comme un défaut serait répéter l'erreur de ② `berichtSpeichern`.

### ⚠ MON PROPRE CHIFFRE DE 50 EST À RETIRER, PAS À CITER
COORD tranche : « ne cite NI 39, NI 48, NI 72 : D1-B a obtenu les trois, tous
faux, plus 58 sites d'appel indécidables où l'objet passe par une variable ».
**Mon compte de 50 ci-dessous appartient à cette même famille et ne doit pas
être cité non plus** — il a la faiblesse exacte que D1-B a trouvée : un parse
statique ne voit pas l'objet qui arrive par une variable. Je le laisse écrit
pour mémoire, avec son outil, et non comme un résultat.

**LA FORMULATION EST CORRIGÉE PAR D1-B, ET LA MIENNE ÉTAIT TROP LARGE** :
réfutée sur `kraftstoffRepository.belegErgaenzen`
(`kraftstoff/repository.js:1267`) — redéposer LE MÊME fichier ne change rien au
magasin, et l'avis REPART quand même : deux avis, deux `id` fabriqués. Donc ce
n'est pas « la porte peut rejouer » (ma classe ① mesurait l'ÉCRITURE) mais :
**un avis empile si sa porte peut être RAPPELÉE, même quand elle n'écrit rien.**
La mesure doit donc compter **les lignes d'avis**, pas les lignes du magasin —
c'est un banc différent de celui que j'avais prévu.

### LE VOLUME DES AVIS, MESURÉ — GARDÉ POUR MÉMOIRE, PAS COMME RÉSULTAT
Parse par équilibrage d'accolades sur tout `src/` hors `__tests__`, chaque appel
`melde({…})` / `.sende({…})`, `id:` cherché **au premier niveau** de l'objet (un
`id:` imbriqué, dans `ref:` par exemple, n'est pas la clef d'identité de l'avis) :

| | |
|---|---|
| appels d'avis trouvés | **208** |
| **sans `id` au premier niveau** | **50** |
| fichiers concernés | **17** |

Têtes : `kraftstoff/repository.js` 8, `legacy/App.jsx` 6,
`statistik/befunde.js` 6, `unterkunft/repository.js` 5,
`fahrgemeinschaft/repository.js` 4, `statistik/repository.js` 4.

> **JE MESURE 50, D1 EN ANNONCE 39, ET C'EST LA PREMIÈRE CHOSE À TRANCHER —
> AVANT TOUTE MESURE DE PORTE.** L'écart est une question de DÉFINITION, pas de
> code : mon compte inclut `lib/` (`backup.js` 2, `assistent/geste.js` 1) et des
> fichiers qui ne sont peut-être pas des portes d'app du tout
> (`statistik/befunde.js` 6 — des constats, `legacy/App.jsx` 6 — de l'écran).
> Construire le sous-ensemble sur deux définitions différentes le bâtirait sur
> du sable. **Étape 0 : reprendre la liste de D1 nommément et dire, site par
> site, lesquels des 50 elle retient et pourquoi.**

### LA CLASSE NEUVE DE K2 — « ÉCRIT À CÔTÉ » — MESURÉE, ET ELLE N'EST PAS OÙ ON LA CHERCHERAIT
COORD me demande de chercher dans mes 36 la forme de `markAlleGelesen` : une
porte idempotente qui écrit **au mauvais destinataire**, pire qu'une porte qui
écrit deux fois puisque le second tour ne la révèle pas. Relevé fait.

**① LE MÉCANISME EST CONFIRMÉ, À LA LIGNE EXACTE.**
`src/modules/notifications/logic.js:137`, dernière ligne de la comparaison :

```js
return n.an === "ma:*" || n.an === "ma:" + who.id;
```

C'est le repli, atteint quand `who.art` n'est pas `"dispo"` et que l'avis n'est
pas adressé à un compte. Si `who.id` est absent, le terme devient littéralement
`"ma:undefined"` : **seule la branche `"ma:*"` matche encore, donc seuls les avis
DIFFUSÉS sont marqués lus, jamais ceux de l'homme visé.** Le geste réussit, le
monde bouge, et il a bougé ailleurs. Et deux lignes plus haut,
`if (istKontoZiel(n.an)) return !!who.kontoId && …` : un `kontoId` absent rend
de la même façon illisibles les avis adressés à un compte nommé — c'est le
second champ que COORD nomme.

**② ET VOICI CE QUI ÉVITE UNE GRANDE CAMPAGNE FAUSSE — À LIRE AVANT DE CORRIGER
QUOI QUE CE SOIT.** J'ai relevé la forme `"ma:" + <variable>` dans tout `src/` :
**plus de 100 sites d'appel**, dans 25 fichiers (`kraftstoff` 20,
`antraege` 15, `verwaltung` 9, `notifications/ereignisse.js` 9, `fuhrpark` 8…).

> **CE N'EST PAS LE DÉFAUT. C'EST LA CONVENTION DE LA MAISON POUR ENVOYER.**
> Le champ `an` d'un avis EST la chaîne `"ma:<id>"` — c'est ce que le magasin
> range et ce que la comparaison relit. Le piège du descripteur de D1 porte sur
> la **LECTURE** (`notificationsRepository.list` veut `{ art: "ma", id }`), pas
> sur l'écriture. Qui prendrait « le descripteur, jamais la chaîne » pour une
> consigne générale irait « corriger » cent sites d'envoi corrects et casserait
> la messagerie entière. **Le défaut est dans le `who` INCOMPLET que l'appelant
> fabrique, jamais dans le `"ma:" + id` de l'envoi.**

**③ CE QUI EST À MOI, ET CE QUI NE L'EST PAS.** La ligne 137 et ses appelants
sont dans `src/modules/notifications/` — le magasin des avis, pas une de mes
36 portes. **Je n'y écris pas** : c'est le constat de K2, et le découpage est par
fonction. Ce que la fenêtre neuve doit faire sur MES 22, c'est la question
étroite, et seulement elle : *la porte envoie-t-elle un avis dont le
destinataire dérive d'un id qui peut être absent ?* Le test est le témoin
contraire de D1 — poser l'avis, puis le relire avec le `who` COMPLET de l'homme
visé ; s'il ne le voit pas alors qu'un `ma:*` passe, c'est « écrit à côté ».
Premières candidates parmi mes 22, parce qu'elles adressent un homme nommé :
`fgProblemRepository.melden`, `fuhrparkRepository.panneMelden`,
`nichtkonformitaetenRepository.erklaerungAnfordern`,
`zeitbefundRepository.abwesenheitEintragen`.

### LE DÉCOUPAGE EST PAR FONCTION, PAS PAR FICHIER — VÉRIFIÉ, RIEN À RENDRE
COORD tranche que `lnAnfrageRepository.anfordern` (`anfrageRepository.js:57`)
est **à D2, un seul propriétaire** : elle figurait sous deux `chez` dans la
file. Et dans `src/modules/lohn/buero.js`, `eintragen` est à moi tandis que
`loeschen` et `wiederherstellen` sont à D2.

**Mesuré sur mon diff, et rien n'est à rendre :**
- `git diff origin/v2-socle...HEAD --name-only | grep anfrage` → **aucun
  fichier** : D-IDEM n'a jamais écrit cette porte ;
- dans `buero.js`, la seule signature touchée est **`eintragen`** ;
  `loeschen` et `wiederherstellen` ne sont pas dans mon diff.

Si je vois un vrai défaut d'idempotence sur une porte de D2, **je le lui écris
et c'est elle qui pose** — sauf que cette fenêtre ne peut écrire à personne
(voir l'adresse plus bas), donc ça passe par cette page et par COORD.

### LES RÈGLES QUE LES AUTRES LOTS ONT PAYÉES CETTE NUIT
- **DEUX questions avant de corriger, et c'est la seconde qui sauve** : « qui,
  dans l'app réelle, appelle la porte de cette façon ? » ET « ce qui passe,
  est-il AUTORISÉ à passer ? ». **« Ça passe » n'est pas « il manque un
  garde »** : D3 bis a sauvé `kastenNachPlanZuruecknehmen` d'un garde qui
  aurait cassé la correction tardive que le §9.3 autorise.
- **Un geste de masse SAUTE au lieu de refuser** (il ne peut pas porter de
  motif par ligne) : la question est « rien ne passe, ou ça passe ? », jamais
  « y a-t-il un motif de refus ? ». Si la porte saute déjà, l'entrée de la file
  est FAUSSE et bâtir une garde casserait le geste.
- **NEUF gestes de la famille du faux vert sont des GARDES QUI MARCHENT**,
  désarmées par le repli du banc : `clean(grund)` est vrai sur un objet, donc
  « Grund ist Pflicht » ne part jamais, le banc lit « ok » contre « refus
  attendu » et marque FAIL. **Ça ressemble à un défaut d'app, c'est l'inverse
  exact.** Un rouge de cette forme ne se corrige pas : il se signale.

### LA MÉTHODE QUE COORD A POSÉE, À SUIVRE TELLE QUELLE
1. **Parcourir les sites et mesurer si la porte PEUT REJOUER** — pas déduire :
   deux appels dans un banc, et trois issues, trois classes : le second
   **passe**, **refuse**, ou **lève**. Témoin de D1 :
   `kraftstoffRepository.belegPruefen` lève « nicht prüfbar » au second appel,
   donc son avis ne peut pas doubler même sans `id`.
2. **Le sous-ensemble qui compte est l'INTERSECTION** : porte qui peut rejouer
   ET qui envoie sans `id` stable. Seul endroit où le doublon d'avis existe.
3. **Mesurer le doublon avant de proposer quoi que ce soit** : deux appels, puis
   compter les lignes d'avis. Pas de doublon = entrée fausse, COORD la raye.
4. **Interdit, et c'est la règle de COORD** : donner un `id` aux 39 en aveugle
   toucherait quatre lots pour un confort. Refusé.

### LES DEUX PIÈGES DE D1, RECOPIÉS POUR NE PAS LES REPAYER
- le destinataire de `notificationsRepository.list` est un **DESCRIPTEUR**,
  `{ art: "ma", id }`, **jamais** la chaîne `"ma:<id>"`. La chaîne déjà composée
  rend le seed de démo et zéro avis réel : un banc qui croit mesurer un silence
  mesure sa propre erreur.
- **toujours un témoin contraire**, le cas qui doit être VERT. Un rouge sur un
  témoin qui devait être vert dit que **c'est la mesure qui est fausse, pas le
  code**. C'est ce qui a sauvé D1 d'un faux défaut — et c'est aussi ce qui m'a
  évité d'inventer un défaut sur ⑫ (`anschlaege.loeschen` est idempotente au
  même id : clause ② de son banc).

### LA SECONDE DEMANDE, SI LA PREMIÈRE AVANCE VITE
L'idempotence des **portes de MASSE**, au sens précis que D1 a établi : un geste
de masse ne porte pas de motif de refus par ligne, il **SAUTE** — sa ligne
nommée dans `uebersprungen`, et `anzahl: 0`. À vérifier : rejoués, ils sautent
de nouveau **sans rien écrire**. L'un qui écrit au second tour est un vrai
défaut, et COORD veut son nom.

### CE QUI RESTE OUVERT DE L'ÉTAPE PRÉCÉDENTE, À NE PAS PERDRE
L'émetteur ④ (`UnbestaetigtBoard.jsx`) : **instruit et fermé le 15.10**, voir plus bas
dans cette page — *la validation doit-elle reprendre l'id rendu par `erfassen`
plutôt que celui de l'objet local ?* Sa porte est verte et a son banc.

**ADRESSE inchangée** : `session_019VhQA8s5CXuwfRr4c2eGQN`. Et comme la fenêtre
ne peut pas écrire à la coordinatrice (`SendMessage` refusé : « this cloud
session cannot message other sessions yet »), **ce push est le seul message** —
les deux chiffres que COORD veut toujours sont donc ici : **208 gestes d'avis
relevés, 50 sans `id`, 0 défaut établi** (aucune porte n'a encore été rejouée :
c'est la campagne que la fenêtre neuve ouvre).

---

## LE RECOMPTE EST TOMBÉ — MA PART TIENT À 97 %, ET DEUX ENTRÉES PARTENT

**Message de COORD (`session_017qh2PXsKQPdcL3zmu6KGiH`), reçu pendant le
travail** : **25 des 28 jours de preuve ont changé** depuis la publication de
la part d'app (écrite à 05:03, `e398d0c89` ; K2 a repris son rejeu à 05:52,
`cd4c3f077`). Mesure globale : 6 783 gestes / 2 579 FAIL sur la preuve
publiée, 6 784 / 2 313 sur celle d'aujourd'hui. Une entrée de D1 est passée
de 3 gestes à **zéro**.

**LA FORME EST NEUVE, ET ELLE N'EST PAS DANS MES SIX** : *une accusation
mesurée sur une preuve qui a été REMPLACÉE depuis n'est pas une accusation
fausse — elle n'a plus d'objet. Et on ne peut pas le savoir en la lisant : il
faut relire la preuve de son jour.*

**CE QUE LE RECOMPTE PEUT DÉPLACER CHEZ MOI, ET CE QU'IL NE PEUT PAS.** Je le
sépare franchement, parce que la part qui tient et la part qui bouge ne se
lisent pas pareil :

- **CE QUI BOUGE : les CHIFFRES DE GESTES.** Les 87 gestes, les 24 de
  `kfzKostenSpeichern`, les 15 de `bueroRepository.eintragen` — tous
  viennent de la preuve publiée. Si un jour de preuve a changé, ces nombres
  changent avec lui. **Je ne compte aucun geste disparu comme une correction
  à mon crédit** : c'est la mise en garde de COORD, et elle est juste.
- **CE QUI NE BOUGE PAS : les VERDICTS, parce qu'ils sont mesurés sur la
  PORTE.** Aucun de mes verdicts ne repose sur un compte de gestes. Chaque
  porte a été **appelée deux fois dans le monde à blanc**, et c'est ce
  chiffre-là qui tranche : *2 annonces pour un clic*, *2 demandes de
  véhicule*, *audit 1 → 2*, *`neu: false` et le même numéro*,
  *`wiederholung: true`*, *`REFUS: Monat ist bereits geschlossen` avec 15
  fichiers inchangés*. COORD le dit elle-même : « les trois codes que tu
  portes sont des FORMES, pas des gestes — si le patron manque à une porte,
  il lui manque indépendamment du nombre de gestes qui l'ont rencontré. »

**LE RECOMPTE DE COORD (D1, `d1-accusation-deux-preuves.mjs --toutes`, qui
reproduit les chiffres publiés de M4 sur SA preuve à 62 entrées sur 62, écart
ZÉRO) : 87 gestes publiés, 84 aujourd'hui. Je perds TROIS gestes et DEUX
entrées.**

| entrée retirée de ma file | publiés → aujourd'hui |
|---|---|
| `rueckRepository.erfassen` · `bestaetigung/repository.js:487` | 2 → **0** |
| `fgProblemRepository.melden` · `fahrgemeinschaft/repository.js:1447` | 1 → **0** |

**ET LA PRÉCISION DE COORD, QUI COMPTE PLUS QUE LE CHIFFRE** : *une entrée
tombée à zéro ne dit pas que le geste est VERT — elle dit que ce geste n'est
plus accusé SOUS CE CODE.* Zéro geste n'a disparu du rejeu. Chez moi :
`rueckRepository.erfassen` → un geste passe, **un reste FAIL sous
`D-AUDIT-LIBELLE` et `D-LECTURE-NEGATION`** — rouge ailleurs, pas chez moi et
pas sous mon code ; `fgProblemRepository.melden` → son geste **passe**.

**CE DEUXIÈME FAIT CONFIRME MON VERDICT PAR UN AUTRE CHEMIN QUE LE MIEN.**
J'avais rendu `fgProblemRepository.melden` FAUSSE ACCUSATION le matin, sur
une mesure : même problème encore ouvert → `n=1`, même id ; après `geklaert`
→ un problème neuf, et c'est AUTORISÉ. Le recompte de D1 dit la même chose
sans me lire : son geste passe aujourd'hui. Deux instruments, deux chemins,
un verdict.

**LA CAUSE DU MOUVEMENT, nommée pour qu'elle se reconnaisse si elle revient**
(COORD) : K2 a reprise son rejeu du banc **49 minutes après** la publication
de la part d'app, et sur les jours repris **le banc n'appelle plus les portes
pareil** — `modus: "adaptateur"` là où il y avait `modus: "objet",
objekt: null`. **Ce n'est pas l'app qui a changé, c'est l'APPELANT.**

**LA FORME NEUVE, ET ELLE N'ÉTAIT DANS AUCUNE DE MES SIX** : *une accusation
mesurée sur une preuve qui a été REMPLACÉE depuis n'est pas une accusation
fausse — elle n'a plus d'objet. Et on ne peut pas le savoir en la lisant : il
faut relire la preuve de son jour.*

**CE QUE LE RECOMPTE N'A PAS TOUCHÉ, ET POURQUOI** : aucun de mes verdicts ne
reposait sur un compte de gestes. Chaque porte a été **appelée deux fois dans
le monde à blanc** — c'est ce chiffre-là qui tranche. Les 34 entrées
survivantes ont donc le verdict qu'elles avaient avant le recompte, et les
deux qui partent l'avaient aussi.

**ET LES TROIS GESTES PARTIS NE SONT PAS À MON CRÉDIT.** Ils s'en sont allés
sans que j'y sois pour rien. L'addition ci-dessous les retire au lieu de les
compter.

## LA PART D APP · LES 34 ENTRÉES, UN VERDICT CHACUNE

Socle **`2e0f72388`** (train 90, fusionné dans `l4c-didem` sans conflit).
Source lue : **`BEFUNDE-M4-PART-D-APP.jsonl`** seule — **36 entrées, 87
gestes** à la publication, **34 entrées, 84 gestes** après le recompte de D1
(ci-dessus). Recomptées par la commande, jamais à la main :

```
grep '"chez":"D-IDEM"' docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M4-PART-D-APP.jsonl
→ 36 entrées, 87 gestes
```

**AVANT TOUT CORRECTIF, L'ACCUSATION EST VÉRIFIÉE.** Les deux questions, à
chaque entrée : *qui, dans l'app RÉELLE, appelle la porte de cette façon ?* et
*ce qui passe, est-il AUTORISÉ à passer ?* « Ça passe » n'est pas « il manque
une garde ».

### CE QUE LES DEUX CONTRÔLES MESURENT — ET POURQUOI L'ÉCART ENTRE EUX SE LIT

Mesuré sur `scripts/v10/lauf4/banc/pruefer.mjs:527` et `:549`, pas de mémoire :

| contrôle | monde de départ | ce qu'il joue | comparé à |
|---|---|---|---|
| DOUBLE CLICK | `k.vor` | **deux appels EN VOL** (`Promise.all`) | `k.nach` |
| IDEMPOTENCE | `k.nach` | **un appel rejoué** | `k.nach` |

Trois conséquences, et elles tranchent plusieurs entrées :

1. **Une porte qui tombe sur DOUBLE CLICK et PASSE sur IDEMPOTENCE a une garde
   séquentielle VIVANTE.** Son seul reste est la paire en vol — et
   `seriellesRepository` (`src/lib/storage.js:1567`) met déjà chaque méthode
   dans `sSeriell(key, …)`, une file par clé : deux appels en vol s'y
   **sérialisent**. Le second voit donc l'écriture du premier.
2. **`zustandSetzen` (`banc/sandkasten.mjs:70`) baisse `setGlobalDemo(false)`**
   à chaque remise du monde. Une garde armée par un drapeau hors instantané
   n'est pas armée au banc.
3. **L'écart se mesure en NOMS DE CLEFS.** Une porte qui dépose un fichier
   frappe `file:<id>` à l'exécution : les noms du monde enregistré et ceux du
   rejeu ne coïncident jamais, et le diff les compte comme un doublement. Le
   fichier du rejeu le concède lui-même (`ecartStable:false`, 7 cas).

### LES VERDICTS

**A · CORRIGÉ, déjà, avec son banc — 12 entrées, 54 gestes** (13 et 56 à la publication ; `rueckRepository.erfassen` est tombée à zéro, sa correction et son banc ⑭ restent). Ce sont les
13 portes de la décision de Wilfrid, fermées dans cette branche avant la
remesure du train 89 ; le registre les a mesurées sur `v2-socle`, où mon
travail n'est pas encore. Rien à rouvrir : voir la table des 13 portes
plus bas, chacune avec son `fichier:ligne` et son banc.

| porte | gestes |
|---|---|
| `fuhrparkRepository.kfzKostenSpeichern` | 24 |
| `bueroRepository.eintragen` | 15 |
| `koordinationRepository.berichtSpeichern` | 5 |
| `koordinationRepository.zielSpeichern` | 2 |
| `rueckRepository.erfassen` | 2 |
| `statistikRepository.eigeneKostenSpeichern` · `verwaltungRepository.dokumentSpeichern` · `verwaltungRepository.kostenSpeichern` · `materialRepository.inventarSpeichern` · `lnManagementRepository.lnHochladen` · `notationRepository.bewertungHinzufuegen` · `anschlaegeRepository.loeschen` · `fuhrparkRepository.ereignisSpeichern` | 1 chacune |

**B · FAUSSE ACCUSATION — 11 entrées, 13 gestes, chacune avec sa preuve.**
Trois ici, les neuf autres en **E** (elles portaient déjà une garde, et la
mesure l'a trouvée vivante).

| porte | forme | la preuve |
|---|---|---|
| `abschlussRepository.schliessen` (3 g) | **② garde désarmée par l'instrument** | La porte **REFUSE** le second appel : `src/modules/abschluss/repository.js:204`, `if (alt && alt.status === "geschlossen") throw new Error("Monat ist bereits geschlossen")`. **MESURÉ** : premier appel `ok` → 15 clefs `file:`, 1 `state:dokumentationen` ; second appel `REFUS: Monat ist bereits geschlossen` → **15 et 1, inchangés**, l'enregistrement du mois inchangé. L'écart publié (`file:doku-* ×30`) est la différence entre DEUX JEUX DE NOMS frappés à l'exécution pour les MÊMES 15 pièces, pas un doublement. |
| `materialRepository.qrEinzelKategorieSetzen` (1 g) | **⑤ accusation expirée par une décision datée** | **17.09.2026, Gate Sweep ⑦**, écrite dans la porte (`src/modules/material/repository.js:1441-1447`) : « j'ai voulu le refuser ici ; le banc A13 tient la règle en clair : *on n'invente pas un changement qui n'a pas eu lieu, et on ne cache pas l'écriture non plus — elle est nommée `unveraendert`* » (doctrine K1690). Et un banc VERT l'AFFIRME : `src/modules/material/__tests__/agenten-material-stille-entscheidungen.test.js:119` exige `details.unveraendert === true` sur le second clic. Poser la forme (a) ici **ferait rougir ce banc**. Second fait : ce n'est pas une porte de CRÉATION — elle POSE une valeur (`[kategorie]: !!aktiv`), elle n'empile rien ; le nom de la classe décrit mal la porte. |
| `global.globalDemoAktivieren` (1 g) | **⑤ accusation expirée par une décision datée** | **03.09.2026, Wilfrid tranche (Q2)**, `src/modules/demo/global.js:91-96` : « Le second clic NE REFAIT RIEN tant que le drapeau DURABLE dit déjà *aktiv* … Le geste devient idempotent. » Le drapeau vit hors préfixe (`app:demoglobal`, `global.js:51`) et `inDemoWelt` (`storage.js:245`) ne le redirige pas : la garde est vivante. **Le rejeu le prouve lui-même** — cette porte n'a AUCUNE ligne IDEMPOTENCE au rejeu, seulement DOUBLE CLICK. Reste la paire en vol : elle n'a pas d'émetteur. Un seul bouton l'appelle (`DiagnoseView.jsx:1013`), il porte `disabled={busy6}`, et `setBusy6(true)` est posé AVANT la boîte de confirmation (`:925`). |

**C · HORS DE MON PÉRIMÈTRE — 1 entrée, 1 geste.**

| porte | à qui | pourquoi |
|---|---|---|
| `lnAnfrageRepository.anfordern` (1 g) · `src/modules/ln/anfrageRepository.js:57` | **D2** | La propriété se lit par FONCTION, pas par fichier (arbitrage COORD) : `anfordern` est à D2. Aucun fichier `anfrage` n'est dans mon diff, et je n'y touche pas. |

**D · CORRIGÉ dans cette campagne — 10 entrées, 16 gestes. TOUTES POSÉES,
portes ET écrans, chacune avec son banc.** Bancs **didem-14 … didem-20**. Neuf sont un
EMPILEMENT nu : `id: uid()`/`rid()` à chaque appel, aucune clef, aucune garde.
La dixième est l'inverse : sa porte EST gardée, et le défaut est un cran
au-dessus.

| porte | gestes | ce que le second geste double |
|---|---|---|
| `anschlaegeRepository.erstellen` · `anschlaege/repository.js:72` | 5 | **MESURÉ : 2 annonces** pour un clic. Chacune réclame sa Lesebestätigung à toute la maison, et chacune pousse la rétention `slice(-MAX)` qui évince une annonce ancienne AVEC ses quittances. |
| `fuhrparkRepository.fahrzeugAnfrageStellen` · `fuhrpark/repository.js:1065` | 3 | **MESURÉ : 2 demandes** pour un clic, et deux cloches au `dispo:fuhrpark`. |
| `zeitbefundRepository.abrechnungNachtragen` · `zeitbefund/repository.js:787` | 1 | **DE L'ARGENT** : `minuten` × `satzCentProStunde`, payés deux fois. |
| `zeitbefundRepository.abwesenheitEintragen` · `zeitbefund/repository.js:420` | 1 | Deux absences `status: "genehmigt"` sur la même période. |
| `zeitbefundRepository.korrigieren` · `zeitbefund/repository.js:522` | 1 | Deux corrections identiques sur le même Zeitbefund. |
| `fuhrparkRepository.panneMelden` · `fuhrpark/repository.js:1294` | 1 | Deux pannes, deux cycles qui finissent par une facture. |
| `fuhrparkRepository.fahrzeugDokumentAnlegen` · `fuhrpark/repository.js:1010` | 1 | Deux pièces au dossier du véhicule pour un seul fichier. |
| `nichtkonformitaetenRepository.erklaerungAnfordern` · `audit/nichtkonformitaeten.js:716` | 1 | Deux demandes d'explication (`-E01`, `-E02`) pour une question. |
| `nichtkonformitaetenRepository.massnahmeHinzufuegen` · `audit/nichtkonformitaeten.js:548` | 1 | Deux mesures (`-M01`, `-M02`) pour une décision. |
| `kraftstoffRepository.tankbelegDirektAnlegen` · **l'accusation cite `kraftstoff/repository.js:771`, et cette ligne est GARDÉE** (17.09.2026, Gate Sweep ⑦ : même `dateiId` → le Beleg existant est rendu ; **MESURÉ** : `belege = 1`, même id). Le défaut est à l'ÉMETTEUR : `dateien/components/BaustellenPostfach.jsx:357` frappe `const fileId = uid()` à CHAQUE tentative, donc un nouvel essai présente une clef neuve et la garde ne peut pas se déclencher — le chantier paie son plein deux fois. | 1 | Deux Belege pour un seul plein. **DE L'ARGENT** : `belegBetrag`, compté par `kraftstoffProBaustelle`. |

**E · LES NEUF PORTES QUI PORTAIENT DÉJÀ UNE GARDE — mesurées une à une,
toutes FAUSSE ACCUSATION.** (Huit après le recompte :
`fgProblemRepository.melden` quitte la file, son verdict reste et D1 le
confirme par un autre chemin.) Chacune a été appelée DEUX FOIS dans le monde à
blanc, et c'est la mesure qui tranche, pas la lecture.

| porte | forme | la mesure |
|---|---|---|
| `fgProblemRepository.melden` (1 g) · `fahrgemeinschaft/repository.js:1450` | **② garde désarmée par l'instrument** (et ce qui passe est AUTORISÉ) | La garde est dans la porte : « le même problème OUVERT ne s'empile pas ». **MESURÉ** : même problème, encore ouvert → **n=1, même id**. Puis `geklaert` → une nouvelle déclaration ouvre un problème NEUF, `n=2`, statuts `["geklaert","offen"]`. Le rejeu a tourné après 410 gestes du jour (`chaine: 410`) : dans ce monde-là le problème n'était plus `offen`, et un pneu recrevé est un second problème RÉEL. Refuser cette écriture perdrait une vraie déclaration. |
| `dokumentationRepository.archivieren` (1 g) · `dokumentation/repository.js:1039` | **⑤ décision datée** | **23.09.2026, Gate Sweep ⑦**, banc ⑮. **MESURÉ** : premier appel `neu: true` ; second appel **`neu: false`**, **même numéro `DOK-2026-MA-0001`**, et le retour se fait AVANT le dépôt de la pièce — aucun fichier déposé. |
| `dokumentationRepository.erstellen` (1 g) · `dokumentation/repository.js:1135` | **⑤ décision datée** | Même garde : `erstellen` = `zusammenstellen` + `archivieren`. La porte le dit en clair (`:1148`) : « LE MÊME LIVRE, PRODUIT DEUX FOIS, SE NOMME. Le second clic sur *Erstellen* ne crée pas de seconde version : le registre reconnaît l'empreinte et rend la pièce déjà numérotée (`archivNeu: false`, banc ⑮). » |
| `dokumentationRepository.senden` (1 g) · `dokumentation/repository.js:1185` | **⑤ décision datée — la forme (a) est DÉJÀ posée, des deux côtés** | La porte **prend déjà `clientRequestId`** (`:1187`), décision du **23.09.2026** : « UN ENVOI, UNE CLOCHE, MÊME SI LE BOUTON PART DEUX FOIS. » Et l'écran la frappe : `DokumentationBereich.jsx:195`, `clientRequestId: vorschau.sendeRuf`, renouvelée seulement APRÈS un envoi réussi (`:196`) — l'idiome émetteur de la maison, déjà en place. |
| `dokumentAblage.papierLnAnlegen` (1 g) · `lib/dokument/ablage.js:1313` | **⑤ décision datée** | **01.10.2026 · Q-B1 ⑥** : « LE MÊME SCAN NE FAIT PAS DEUX PAPIER-LN » — empreinte **SHA-256 des octets** pesée AVANT le dépôt. **MESURÉ** : empreinte calculable au banc (`1f71fba7…`), second appel **`wiederholung: true`**, **une seule clef `file:`**. L'écart publié `file:dokr-* ×2` est donc UN dépôt sous DEUX noms (le nom enregistré, puis celui du rejeu), pas deux dépôts. |
| `dokumentAblage.nachfuehren` (1 g) · `lib/dokument/ablage.js:548` | **⑤ décision datée** | La porte rend **`art: "unveraendert"`** quand la dernière version porte déjà ce contenu, et la maison l'a écrit au-dessus (`:505-510`) : « un second clic ou un second appel ne change rien … la lecture de la chaîne et l'écriture tiennent dans la MÊME file de la clé (`seriellesRepository`) : deux appels simultanés ne posent jamais deux chaînes. » **MESURÉ** : `angelegt`, puis **`unveraendert`**, `docs = 1`. |
| `dossierRepository.ketteVermerken` (1 g) · `smart/dossierRepository.js:258` | **③ — et ce n'est pas la ligne qui est mal nommée, c'est la CLASSE** | La classe dit « porte de CRÉATION sans clef ». L'écriture est une **union d'ensemble** : `ketten: [...new Set([...(d.ketten || []), k])]` (`lib/smart/dossierBestand.js:483`). Noter deux fois la même chaîne ne crée rien et ne double rien — seule la ligne de chronique repart, et c'est la doctrine K1690 (nommée, pas effacée du récit). Second fait : l'écran **se ferme et navigue** aussitôt après l'appel (`App.jsx:4959-4962`, `dossierZu()` puis `go(f.ziel)`) — il n'y a pas de second geste. |
| `backup.adminProtokolleLoeschen` (1 g) · `lib/backup.js:1267` | **⑤ décision datée** | **MESURÉ** : audit **1 → 2**, et RIEN d'autre ne bouge (les magasins visés sont remis à `[]`, ce qui est idempotent). Or cette ligne-là est exactement ce que **Q48 · 02.09.2026 (décision de Wilfrid, les 245)** fait SURVIVRE à l'effacement : « la trace de QUI a remis l'app à zéro et POURQUOI reste », et `RESET-SEPTEMBER.md` : « un journal qu'on efface ne prouve plus rien ». Un second effacement réel DOIT sa ligne. Et il n'y a pas de double clic : le geste passe par une boîte qui exige un **motif obligatoire** ET le mot **LÖSCHEN** tapé (`DiagnoseView.jsx:847-854`). |
| `backup.dashboardsZuruecksetzen` (1 g) · `lib/backup.js:1017` | **⑤ décision datée** | Même mesure (**audit 1 → 2**, rien d'autre), même décision Q48, même voisinage : boîte à motif obligatoire + mot **ZURÜCKSETZEN** (`DiagnoseView.jsx:737-744`), et cet écran-là **recharge la page** après coup (`:756`). |

**L'ADDITION FERME, APRÈS LE RECOMPTE** : 54 + 13 + 1 + 16 = **84 gestes**,
et 12 + 11 + 1 + 10 = **34 entrées**. Même fichier, même commande. Les deux
entrées retirées sont `rueckRepository.erfassen` (−2 gestes, groupe A) et
`fgProblemRepository.melden` (−1 geste, groupe E) : elles gardent leur
verdict, elles quittent l'addition.

## RENDU — LES 34 ENTRÉES ONT LEUR VERDICT, LES 10 CORRECTIFS SONT POSÉS

**`npx vitest run src/__tests__/lauf4/didem-` → 20 fichiers, 124 clauses,
code de sortie nu 0.** Contre-épreuve sur les huit modules touchés
(`fuhrpark`, `zeitbefund`, `anschlaege`, `kraftstoff`, `audit`, `dateien`,
`lib/audit`, et les 20 bancs) : **215 fichiers, 2 674 essais, code de sortie
nu 0**. `npm run build` → **0**.

**LES SEPT BANCS DE CETTE CAMPAGNE**, et ce que chacun garde vivant :

| banc | portes | le témoin de l'accusation (clause ①) |
|---|---|---|
| `didem-14` | `fahrzeugAnfrageStellen` | sans clef : 2 demandes pour un clic |
| `didem-15` | `panneMelden` | sans clef : 2 pannes, donc 2 cycles qui finissent par une facture |
| `didem-16` | `fahrzeugDokumentAnlegen` | sans clef : 2 lignes pour UN seul `dateiId` |
| `didem-17` | `korrigieren`, `abwesenheitEintragen`, `abrechnungNachtragen` | sans clef : 2 corrections ; 2 absences `genehmigt` ; **240 minutes payées au lieu de 120** |
| `didem-18` | `massnahmeHinzufuegen`, `erklaerungAnfordern` | sans clef : `-M01`+`-M02` pour une décision ; `-E01`+`-E02` pour une question |
| `didem-19` | `anschlaegeRepository.erstellen` | sans clef : 2 annonces, et la rétention évince une annonce vraie avec ses quittances |
| `didem-20` | `tankbelegDirektAnlegen` | la garde du 17.09 est VIVANTE sur `dateiId`, et aveugle à un essai neuf : **241 € pour un plein de 120,50 €** |

**CHAQUE BANC PORTE AUSSI, SANS EXCEPTION** : la correction mesurée, la preuve
que **deux envois DÉLIBÉRÉS restent deux écritures** (c'est ce que la forme (a)
garantit et qu'une garde de contenu n'aurait pas pu garantir), et la preuve que
**les gardes de la maison parlent TOUJOURS avant la clef** — droit d'écriture,
véhicule inconnu, motif obligatoire, mois OUVERT, rôle de la Geschäftsführung,
annonce vide, les quatre validateurs de la Maßnahme. Une clef d'envoi ne
transforme jamais un geste refusé en geste accepté.

### TROIS CHOSES QUE CETTE CAMPAGNE A APPRISES, ET QUI NE SONT PAS DANS LE DIFF

1. **`seriellesRepository` change la lecture d'un verdict.** `storage.js:1567`
   met chaque méthode dans `sSeriell(key, …)` : sur un repository sérialisé,
   **deux appels en vol se sérialisent**. Donc une porte qui tombe sur DOUBLE
   CLICK et PASSE sur IDEMPOTENCE a une garde séquentielle vivante, et son
   échec est à chercher ailleurs que dans « il manque une garde ». Ce couple
   de verdicts a trié 8 de mes 34 entrées.
2. **L'écart se mesure en NOMS DE CLEFS, et une porte qui dépose un fichier en
   frappe un neuf à chaque exécution.** D'où l'arithmétique à faire avant de
   lire un écart : `abschlussRepository.schliessen` produit **15** pièces et
   son écart publié dit **×30** — `30 = 2 × 15`, deux jeux de noms pour les
   mêmes pièces, sur un appel dont le second est REFUSÉ. Même forme sur
   `papierLnAnlegen` : `×2` pour UN dépôt.
3. **Une garde peut être bonne et inatteignable, et c'est l'ÉMETTEUR qui le
   décide.** `tankbelegDirektAnlegen` gardait le même `dateiId` depuis le
   17.09 — et l'écran frappait un `dateiId` neuf à chaque essai. La garde
   n'était pas fausse : elle était hors de portée. **Mesurer la porte seule
   n'aurait jamais montré le défaut ; mesurer l'écran seul ne l'aurait pas
   montré non plus.**

## LA LIGNE D'ÉTAT

**13/13 VERTES 4ee8c6b68** — les treize portes sont corrigées, chacune avec son
banc, **et les 11 écrans émetteurs frappent leur clef** : la chaîne est
fermée de bout en bout sur les treize portes. Le onzième émetteur (④) est
une question à instruire, nommée plus bas — sa porte, elle, est verte.
`npx vitest run src/__tests__/lauf4/didem-` : **13 fichiers, 77 clauses, code
de sortie nu 0.** Les quatre portes qui portent de l'argent d'abord, chacune
avec son banc qui prouve le montant AVANT et APRÈS.

**CONTRE-ÉPREUVE, jouée et verte** : les neuf modules dont D-IDEM a touché une
source — `fuhrpark`, `statistik`, `verwaltung`, `koordination`, `material`,
`notation`, `anschlaege`, `lohn`, `bestaetigung`, `ln` —
**595 fichiers, 7 735 essais, code de sortie nu 0.** Aucune garde existante
n'a bougé : droit, mois clos, `freigabeSperre` et validateurs passent toujours
AVANT la clef, et aucun plafond n'a été relevé ni aucun seuil déplacé.

### ⚠ TROIS REGISTRES SONT EN RETARD SUR LE CODE — POUR LA COORDINATION
`src/` a bougé : **+173 lignes dans 10 fichiers de source**, donc des citations
`fichier:ligne` ont glissé. **Vérifié, c'est un GLISSEMENT, pas une promesse
rompue** : le motif « Keine Berechtigung » de `berichtAlsGelesen`, cité par
`kontrollen.mjs` à `koordination/repository.js:1349`, se lit intact à **1361 —
soit 1349 + les 12 lignes insérées à la l.835**. Rien n'a été perdu.

| banc | ce qu'il dit | propriétaire |
|---|---|---|
| `lauf4/kontrollen` ① et ⑦ | 2 rouges : fichiers de jour et un motif cité | **K4** (seul écrivain de `kontrollen.mjs`) |
| `lauf4/liens` ⑦ | « registre en retard sur le code », 20 entrées | **COORD** (`node scripts/v10/lauf4/liens.mjs`) |
| `lauf4/invarianten-register` | 4 ancres dont la ligne citée a glissé | **COORD** (§5.3 : « vérifie à la main `INVARIANTEN-LAUF-4.json` ») |

**D-IDEM N'Y A PAS TOUCHÉ, par règle** : `kontrollen.mjs` est le fichier de K4,
et les tables fabriquées naissent à la pose, chez la coordinatrice. C'est la
chaîne du **§5 point 3** du lancement : `recale-un-passage.mjs`, UN passage par
(fichier, base `4f70dd84c`). Lignes ajoutées par fichier, pour que le recalage
soit prévisible :

```
+28 fuhrpark/repository.js      (126 citations)   +26 verwaltung/repository.js  (241)
+23 anschlaege/repository.js    ( 26)             +17 bestaetigung/repository.js ( 52)
+15 lohn/buero.js               ( 69)             +14 notation/repository.js     ( 57)
+13 koordination/repository.js  (149)             +13 material/repository.js     (136)
+13 statistik/repository.js     ( 48)             +11 ln/managementRepository.js (100)
```

### LES DEUX FAITS D'ÉTABLI DE COORD, PRIS EN COMPTE
1. **`npm run build` avant la suite entière** : fait, code de sortie nu 0
   (8,20 s, `dist/` + OCR + Service Worker `DfQ7AzS6`). Sans lui, trois essais
   de `v10.oeil-sol-propre-port-libre.test.js` sont de faux rouges.
2. **Le train tourne sous Windows** : relu pour cela. Rien de ce que D-IDEM a
   posé ne dépend de la plate-forme — ni chemin de fichier, ni séparateur, ni
   appel shell, ni horloge locale. Les clefs sont des chaînes opaques
   (`Math.random` + suffixe), les gardes de simples `find` sur une table en
   mémoire, et les treize bancs n'ouvrent aucun fichier. Un vert ici est un
   vert là.

### CE QUE LA BRANCHE PORTE, ET RIEN D'AUTRE
25 fichiers : les 10 sources de `src/modules`, les 13 bancs, leur socle commun
`_didem-banc.js`, et cette page. **Aucun artefact fabriqué.** Jouer
`src/__tests__/gate-sweep.test.js` pour contrôler les registres avait regénéré
`src/diagnose/gate-sweep.json` et un commit l'avait emporté : il est rendu au
socle tel quel. La règle du skill nomme ce fichier — les artefacts fabriqués
naissent à la pose, chez la coordinatrice.

### ⚠ UN BANC D'UN AUTRE LOT EST À RELIRE
`src/__tests__/lauf4/banc-doublon.test.js` mesure le Bürotag doublé **en
l'attestant** : il est VERT quand le doublon existe. Son propre en-tête
l'annonce — « il tombe le jour où la maison le ferme : c'est alors qu'il faudra
le relire ». Ce jour est arrivé pour son constat ①. **Ce fichier appartient au
lot qui l'a écrit ; D-IDEM n'y a pas touché.**

> **② `berichtSpeichern` N'A RIEN EU À CHANGER, et c'est le fait le plus utile
> de ce lot** : elle PORTAIT DÉJÀ la forme (a) depuis le 23.09.2026 (Gate
> Sweep ⑦). Son banc était rouge parce que l'envoi mesuré ne portait pas de
> clef, pas parce que la porte en manquait. C'est elle qui a donné l'idiome
> aux douze autres — on n'ajoute jamais un second verrou là où un verrou vit
> déjà.

**LA DÉCISION EST ARRIVÉE** (coordination, 14.10.2026). Wilfrid a tranché la
**FORME (a)** : « un `clientRequestId` par envoi, le second ignoré ». Les treize
bancs rouges sont posés (13/13) ; la correction suit, porte par porte, dans
l'ordre du banc : rouge, correction, vert.

### LA FORME, TELLE QU'ELLE EST POSÉE
L'idiome n'est pas inventé : c'est celui que la maison tient déjà dans
`koordinationRepository.todoSpeichern` (l.334) et `berichtSpeichern` (l.1152) —
**et la clef vit SUR L'ENREGISTREMENT qu'elle a créé**, pas dans un registre à
part qui grossirait sans fin :

```js
const clientRequestId = !x.id ? (clean(x.clientRequestId) || null) : null;
const gleicherRuf = clientRequestId
  && S.<table>.find((y) => y && y.clientRequestId === clientRequestId);
if (gleicherRuf) return gleicherRuf;          // ni erreur, ni second effet
```

La clef est frappée par l'**ÉMETTEUR**, à chaque envoi, et ne se dérive jamais
d'une horloge ni d'un contenu qui peut se répéter (garde ④). Aucun plafond n'a
été relevé, aucun seuil déplacé : les gardes existantes (droit, mois clos,
`freigabeSperre`, validateurs) sont intactes et passent toujours **avant**.

### LES ÉMETTEURS SONT POSÉS — 10 FICHIERS SUR 11, LE JETON AYANT ÉTÉ ACCORDÉ

La chaîne est donc fermée de bout en bout sur douze des treize portes : l'écran
frappe la clef, la porte la relit. Idiome de la maison (`GfCockpit.jsx:336-342`)
— frappée au premier clic, **gardée tant que l'envoi n'a pas réussi**, elle
retombe après un succès ; un double clic, un F5 pendant l'envoi et un rejeu de
la file hors-ligne repartent donc avec la MÊME clef.

| écran émetteur | porte(s) | forme de la clef |
|---|---|---|
| `fuhrpark/…/FuhrparkBereich.jsx` | ① ⑨ | une par formulaire |
| `statistik/…/StatistikBereich.jsx` | ⑤ | une par formulaire |
| `verwaltung/…/VerwaltungBereich.jsx` | ⑥ ⑦ | formulaire + **une par Baustelle** (Verpflegung) + médical |
| `koordination/…/TeamleiterBereich.jsx` | ③ | une par formulaire |
| `todo/…/TodoEcke.jsx` | ② | **déjà posée depuis le 23.09** |
| `notation/…/StellungnahmeBereich.jsx` | ⑪ | **une par (homme, motif)** |
| `dateien/…/BaustellenPostfach.jsx` | ⑩ | **clef de lot + clef de case** |
| `anschlaege/…/SchwarzesBrett.jsx` (+ `hooks.js`) | ⑫ | **une par annonce**, portée par l'adaptateur |
| `lohn/…/BueroTab.jsx` | ⑬ | une par formulaire |
| `lohn/…/BueroKalender.jsx` | ⑬ | **clef de lot + (homme, jour)** |
| `src/legacy/App.jsx` | ⑧ | une par formulaire |

**Les deux pièges annoncés sont traités, pas contournés** : les boucles en lot
(`BueroKalender`, `BaustellenPostfach`) dérivent une clef PAR LIGNE de la clef
du lot — une clef unique aurait réduit un mois, ou N cases, à une seule
écriture. Et `anschlaege/hooks.js` **transporte** la clef sans la fabriquer :
c'est un passe-plat, une clef frappée là serait neuve à chaque livraison.

Deux repères de `S21` pinglaient le TEXTE d'un site d'appel pour vérifier un
ORDRE (le refus précède l'écriture) : le repère suit le site d'appel, l'intention
ne change pas.

### LE ONZIÈME ÉMETTEUR — ④ — EST INSTRUIT ET FERMÉ : LA PORTE RÉPONDAIT ELLE-MÊME

**La question était** : *la validation doit-elle reprendre l'id rendu par
`erfassen` plutôt que celui de l'objet local ?* **Réponse : oui, et ce n'était
pas un arbitrage — c'était une propriété de la porte que je n'avais pas lue.**

`bestaetigung/components/UnbestaetigtBoard.jsx` bâtit la Rückmeldung par
`neueRueckmeldung` **puis la VALIDE aussitôt** (décision de Wilfrid du 12.10).
`neueRueckmeldung` frappe un id neuf à chaque appel : sur un envoi rejoué, la
porte dédoublonne et rend le PREMIER retour, donc `rueckmeldung.id` ne désigne
plus rien de rangé et la validation viserait un introuvable — **dans un flux
qui écrit de la PRÉSENCE**. C'est ce qui m'avait arrêté.

**CE QUE LA PORTE GARANTIT, et je l'ai vérifié au lieu de le supposer** :
`rueckRepository.erfassen` rend **toujours** le retour tel qu'il est AU
MAGASIN — le neuf quand elle écrit (`return rueck`), le **premier** quand la
clef a déjà été vue (`return gleicherRuf`, `bestaetigung/repository.js:517`).
Et `befehlDefinieren` (`src/lib/befehle.js:142`) rend ce retour à l'appelant
sous `ergebnis`, que l'écran destructurait déjà pour `validieren`.

**DONC L'ÉCRAN LIT LE RETOUR RENDU** : `id: (erfasst && erfasst.id) || rueckmeldung.id`
— le repli garde l'ancien chemin si une porte ne rend rien. Et la clef est
frappée **par geste**, pas gardée dans un ref : ce tableau appelle `erfasse`
pour des noms et des Schichten différentes, et réutiliser la clef du clic
précédent ferait avaler une transcription qui concerne **quelqu'un d'autre**.

**LA PROPRIÉTÉ EST MAINTENANT TENUE PAR UN BANC** — `didem-04` clause ⑦ :
un second envoi qui porte la même clef ET un id fabriqué différent reçoit
l'id du retour RANGÉ, et l'id fabriqué n'est **nulle part** au magasin. C'est
exactement ce dont l'écran dépend.

**ET LE REPÈRE DE LA MAISON A SUIVI LE SITE D'APPEL, EN DEMANDANT PLUS
QU'AVANT** : `einsatzleiter-bestaetigt-sofort.test.js:42` pinglait
`id: rueckmeldung.id`, l'objet LOCAL. Ce que ce banc doit tenir, c'est « le
MÊME retour » — donc celui que la porte a rangé. Il exige désormais les deux
lignes : que l'écran LISE le résultat de `erfassen`, et qu'il en tire l'id,
repli compris. L'intention ne change pas ; elle est mieux gardée.

**LA CHAÎNE DE LA FORME (a) EST DONC FERMÉE SUR LES ONZE ÉMETTEURS, 11/11.**

### ⚠ CE QUE LA FORME (a) N'ÉTEINT PAS TOUTE SEULE — À LA COORDINATION
La forme (a) est **pilotée par l'émetteur** : une porte ne dédoublonne que ce
qu'elle peut RECONNAÎTRE. Un envoi sans clef double encore. **Chaque banc porte
donc une clause ⑥ qui MESURE ce reste**, au lieu de le taire — elle tombera
quand les écrans frapperont leur clef, et devra alors être relue, pas supprimée.

**LES ÉMETTEURS, RELEVÉS SITE D'APPEL PAR SITE D'APPEL** (un premier relevé par
nom de fichier comptait des mentions en commentaire : il était faux, celui-ci
est fait sur les appels réels, et c'est lui qui vaut) :

| porte | écran émetteur | clef déjà frappée ? | lot |
|---|---|---|---|
| ② `berichtSpeichern` | `todo/components/TodoEcke.jsx:116` | **OUI** | — |
| ② `berichtSpeichern` | `koordination/…/TeamleiterBereich.jsx:1242` | non | ANC |
| ③ `zielSpeichern` | `koordination/…/TeamleiterBereich.jsx:1242` | non | ANC |
| ① `kfzKostenSpeichern` | `fuhrpark/…/FuhrparkBereich.jsx` | non | ANC |
| ⑨ `ereignisSpeichern` | `fuhrpark/…/FuhrparkBereich.jsx` | non | ANC |
| ⑤ `eigeneKostenSpeichern` | `statistik/…/StatistikBereich.jsx` | non | ANC |
| ⑥ `dokumentSpeichern` | `verwaltung/…/VerwaltungBereich.jsx` | non | ANC |
| ⑦ `kostenSpeichern` | `verwaltung/…/VerwaltungBereich.jsx` | non | ANC |
| ⑩ `lnHochladen` | `dateien/…/BaustellenPostfach.jsx` | non | ANC |
| ⑪ `bewertungHinzufuegen` | `notation/…/StellungnahmeBereich.jsx` | non | ANC |
| ⑫ `anschlaege.loeschen` | `anschlaege/…/SchwarzesBrett.jsx` | non | ANC |
| ⑬ `buero.eintragen` | `lohn/…/BueroTab.jsx` | non | ANC |
| ⑬ `buero.eintragen` | `lohn/…/BueroKalender.jsx:232` | non | **libre** |
| ⑧ `inventarSpeichern` | `src/legacy/App.jsx` | non | **JETON** |
| ④ `rueck.erfassen` | — voir le piège ② ci-dessous | — | à instruire |

**② EST DÉJÀ FERMÉE DES DEUX CÔTÉS, et c'est la preuve que la chaîne marche** :
`TodoEcke.jsx:116` frappe `clientRequestId: ruf()` et la porte le relit depuis
le 23.09.2026. Son banc était rouge uniquement parce que la MESURE ne modélisait
pas l'émetteur — pas parce qu'il manquait quoi que ce soit à l'app.
`TeamleiterBereich.jsx` et `StellungnahmeBereich.jsx` portent bien un
`clientRequestId`, mais pour `todoSpeichern` et `stellungnahmeSpeichern`, PAS
pour les portes de ce lot : leur site d'appel reste à équiper.

### DEUX PIÈGES, POUR QUE LA SESSION SUIVANTE N'Y TOMBE PAS
1. **`lohn/…/BueroKalender.jsx:232` est une BOUCLE EN LOT** (« Monat
   übernehmen » écrit N journées). Une clef unique pour tout le lot
   dédoublonnerait le mois en UNE ligne. Il faut UNE clef par journée, stable
   au rejeu : la clef du lot (frappée une fois à l'appui) **plus** le jour,
   p. ex. `` `${ruf()}-${e.datum}` ``. L'identité reste la part aléatoire ; le
   jour ne fait que distinguer les lignes DANS un même envoi.
2. **`bestaetigung/befehle.js:268` est un PASSE-PLAT** — il ne doit SURTOUT pas
   frapper la clef : il est traversé à chaque livraison, donc il en fabriquerait
   une neuve par clic et la garde ne verrait jamais rien. Pour ④, la clef doit
   naître là où la Rückmeldung est BÂTIE (`neueRueckmeldung`), une fois par
   envoi. C'est à instruire, pas à improviser.

**D-IDEM N'A TOUCHÉ AUCUN DE CES FICHIERS** : onze des douze restants sont sur
la liste des 52 fichiers des lots ANC ou se prennent par jeton (`App.jsx`), et
**deux lots n'écrivent jamais le même fichier**. Le douzième
(`BueroKalender.jsx`) est libre mais c'est le piège ① : il mérite son banc à
lui, pas une ligne posée en passant.

**Question à la coordination : jeton pour ces fichiers, ou la pose de la clef
part-elle avec les lots ANC ?** La pose est une ligne par site d'appel
(`clientRequestId: ruf()`, idiome de `GfCockpit.jsx:336-342`), sauf les deux
pièges ci-dessus.

### CE QUI NE CHANGE PAS
Décision ⑤ tenue : l'IDEMPOTENCE « même dateiId » de
`berichtAnlageNachreichen` **RESTE au banc, par dessein**. D-IDEM n'y a pas
touché — aucun de ses treize fichiers ne la nomme.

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

| # | porte | où vit la clef de l'envoi | ce que le second geste doublait | banc |
|---|---|---|---|---|
| ① | `fuhrparkRepository.kfzKostenSpeichern` | clef `…/fuhrpark/repository.js:700` | **2 lignes de coût, 600 € au lieu de 300 €** 💰 | `didem-01-kfzkosten-300-devient-600` VERT |
| ② | `koordinationRepository.berichtSpeichern` | clef `…/koordination/repository.js:1164` (DÉJÀ LÀ) | 2 rapports au lieu d'un | `didem-02-bericht-deux-rapports` VERT |
| ③ | `koordinationRepository.zielSpeichern` | clef `…/koordination/repository.js:835` | 2 objectifs au lieu d'un | `didem-03-ziel-deux-objectifs` VERT |
| ④ | `rueckRepository.erfassen` | clef `…/bestaetigung/repository.js:514` | 2 retours transcrits au lieu d'un | `didem-04-rueckmeldung-deux-transcriptions` VERT |
| ⑤ | `statistikRepository.eigeneKostenSpeichern` | clef `…/statistik/repository.js:606` | **2 lignes, 500 € au lieu de 250 €** 💰 | `didem-05-eigenekosten-250-devient-500` VERT |
| ⑥ | `verwaltungRepository.dokumentSpeichern` | clef `…/verwaltung/repository.js:782` | 2 documents au dossier au lieu d'un | `didem-06-dokument-deux-pieces-au-dossier` VERT |
| ⑦ | `verwaltungRepository.kostenSpeichern` | clef `…/verwaltung/repository.js:2624` | **2 lignes, 240 € au lieu de 120 €** 💰 | `didem-07-verwaltungskosten-120-devient-240` VERT |
| ⑧ | `materialRepository.inventarSpeichern` | clef `…/material/repository.js:611` | 2 articles, **Bestand 20 au lieu de 10** | `didem-08-inventar-bestand-10-devient-20` VERT |
| ⑨ | `fuhrparkRepository.ereignisSpeichern` | clef `…/fuhrpark/repository.js:627` | **2 événements, 900 € au lieu de 450 €** 💰 | `didem-09-fahrzeugereignis-450-devient-900` VERT |
| ⑩ | `lnManagementRepository.lnHochladen` | clef `…/ln/managementRepository.js:751` | 2 lignes `ln_hochgeladen`, et un `ersetzt` né de rien | `didem-10-lnhochladen-deux-depots` VERT |
| ⑪ | `notationRepository.bewertungHinzufuegen` | clef `…/notation/repository.js:250` | 2 écritures, **−6 points au lieu de −3** | `didem-11-bewertung-moins3-devient-moins6` VERT |
| ⑫ | `anschlaegeRepository.loeschen` | clef `…/anschlaege/repository.js:275` (anneau) | **2 annonces retirées au lieu d'une**, 2 lignes `geloescht` | `didem-12-anschlag-deux-annonces-retirees` VERT |
| ⑬ | `bueroRepository.eintragen` | clef `…/lohn/buero.js:249` (+ signature :208) | 2 lignes, **8 h payables au lieu de 4 h** | `didem-13-buerotag-4h-devient-8h` VERT |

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
---

# ⬛ 15.10.2026, 10 h 40 — DEUX FENÊTRES DE D-IDEM ONT TOURNÉ EN PARALLÈLE

## BLOQUÉ `539368c94` — LA LIVRAISON TIENT, MAIS CINQ PORTES VONT PORTER DEUX VERROUS

**CE QUI S'EST PASSÉ, DIT SANS L'ARRONDIR.** La coordination a ouvert une
seconde fenêtre D-IDEM (`session_01P86EJCf5bECkRKF9MciAmi`) sur un brief
périmé de seize trains — il annonçait « socle 81, 13 bancs, 26 ROUGES,
code 1 », alors que la branche portait déjà le socle 90 et 16 bancs verts.
Les deux fenêtres ont donc instruit **les mêmes entrées restantes en même
temps**, chacune jusqu'à son RENDU. La fenêtre
`session_019VhQA8s5CXuwfRr4c2eGQN` a poussé la première (`539368c94`,
34 entrées, 10 correctifs). **Sa livraison est celle qui reste**, et la
seconde fenêtre a **retiré ses propres correctifs en double** : deux verrous
sur une porte est exactement l'erreur que ce lot a apprise sur ②
`berichtSpeichern`. Rien n'a été écrasé, rien n'a été poussé de force.

**VÉRIFIÉ PAR LA MESURE, pas sur parole** — la livraison en place est saine :
```
npx vitest run src/__tests__/lauf4/didem- --no-file-parallelism
→ 20 fichiers, 124 clauses, code de sortie nu 0        (socle 2e0f72388, train 90)
```

## ⚠ LE FAIT QUE NI L'UNE NI L'AUTRE DES DEUX FENÊTRES N'AVAIT VU, ET QUI EST POUR LE TRAIN

**CINQ DES DIX CORRECTIFS POSÉS ICI SONT DÉJÀ POSÉS PAR D1, SUR `l4c-d1`,
DANS SES PROPRES FICHIERS, ET SOUS UNE AUTRE FORME.** Mesuré en lisant son
diff (`git diff origin/v2-socle...origin/l4c-d1`), et en comparant les
plages de lignes des deux branches — jamais supposé :

| porte | fichier | ici | chez D1 |
|---|---|---|---|
| `zeitbefundRepository.abwesenheitEintragen` | `zeitbefund/repository.js` | forme (a) | **garde de CONTENU** |
| `zeitbefundRepository.abrechnungNachtragen` | `zeitbefund/repository.js` | forme (a) | **garde de CONTENU** (7 champs) |
| `nichtkonformitaetenRepository.massnahmeHinzufuegen` | `lib/audit/nichtkonformitaeten.js` | forme (a) | **garde de CONTENU** (4 champs) |
| `nichtkonformitaetenRepository.erklaerungAnfordern` | `lib/audit/nichtkonformitaeten.js` | forme (a) | **garde de CONTENU** |
| `kraftstoffRepository.tankbelegDirektAnlegen` | `kraftstoff/repository.js` | forme (a) | **garde de CONTENU** (cas SANS fichier) |

**ET LES PLAGES SE RECOUVRENT, donc ce n'est pas seulement sémantique : ce
sera un CONFLIT DE TEXTE au train.** Les hunks de D1 (`@@ -436`, `@@ -825`)
tombent à l'INTÉRIEUR des hunks posés ici (`431-465`, `801-861`). Les
`lib/audit/nichtkonformitaeten.js` et `kraftstoff/repository.js` sont des
fichiers que **D1 écrit**, et deux lots n'écrivent jamais le même fichier.
**Seule `zeitbefundRepository.korrigieren` est à D-IDEM seul** : D1 n'y
touche pas.

**UN FAIT DE PLUS SUR LA CINQUIÈME, et il dit que les deux correctifs ne sont
PAS redondants là** : la garde de D1 sur `tankbelegDirektAnlegen` conserve la
branche `dateiId ? b.dateiId === dateiId`. Or le Baustellen-Postfach envoie
**TOUJOURS** un fichier, et il frappait `uid()` à chaque essai : le chemin du
Postfach restait donc ouvert APRÈS le correctif de D1. Mesuré :
**241 € pour un plein de 120,50 €** avec une clef de fichier neuve par essai,
**120,50 €** avec la clef tenue. Sur cette porte, il faut l'un OU l'autre,
mais la question du doublon de verrou reste.

### LA QUESTION, UNE SEULE, POUR LA COORDINATION
**Sur ces cinq portes, laquelle des deux formes reste — la forme (a) posée ici,
ou la garde de contenu de D1 — et qui retire la sienne ?** D-IDEM ne retire
rien dans les fichiers de D1 et n'arbitre pas à sa place ; la réponse
appartient à la coordination, et elle est à donner **avant** la fusion des
deux branches, sinon le train la découvrira en conflit.

### ⚠ ET UNE COLLISION DE PLUS, SUR UN AUTRE LOT
**Le lot D3 écrit la MÊME FONCTION** que ce lot : `anschlaegeRepository.erstellen`
— il y ajoute une ligne `logEreignis` après le `sSet` (son entrée est le
défaut de TRACE : publier un Aushang ne laissait aucune ligne), là où ce lot
pose la garde de la clef d'envoi avant la construction de l'annonce. Les deux
changements sont indépendants et à des lignes différentes, **mais dans un même
corps de fonction** : le train le saura avant de fusionner.

### CE QUI RESTE OUVERT, ET CHEZ QUI (inchangé)
1. ~~**L'émetteur ④**~~ — **FERMÉ entre-temps** par la fenêtre `…eGQN`
   (`1dd907232`) : la porte répondait elle-même. Cet item de ma liste est
   donc PÉRIMÉ, et je le barre au lieu de le laisser traîner — c'est
   exactement le genre de ligne qui survit à sa vérité.
2. **Les onze émetteurs des lots ANC** : jeton, ou départ avec les lots ANC.
3. **La ligne 137** (`notifications/logic.js`) est **à K2**, déjà renvoyée.
4. **Trois registres fabriqués en retard sur le code** : artefacts, ils
   naissent à la pose, chez la coordinatrice.

**ET UNE DEMANDE DE MÉNAGE, POUR QUE ÇA NE SE REPAYE PAS** : cette page porte
désormais quatre « lignes d'état » de quatre fenêtres, empilées par le haut
puis par le bas — la seule en vigueur est la dernière, en fin de page. Et
**deux fenêtres d'un même lot ne doivent pas tourner ensemble** : la seconde
a coûté une journée de mesures en double, et son brief était périmé de seize
trains. Un brief qui nomme un socle doit nommer celui du jour.

---

# ⬛ 15.10.2026, 11 h — L'ARBITRAGE EST TOMBÉ, ET UN ROUGE QUE PERSONNE N'AVAIT MESURÉ

## ① LA COUPE EST ANNULÉE, ET LE CHIFFRE PÉRIMÉ EST NOMMÉ
COORD avait demandé de **couper une branche posable sans les « 13 bancs à rouge
voulu »**, sur le chiffre « 52 clauses dont 26 ROUGES, EXIT=1 attendu ».
**Mesuré : ce chiffre est celui du socle `4f70dd84c`, TRAIN 74, périmé de seize
trains** — c'est le même qui était dans le brief d'ouverture de cette fenêtre,
et il voyage de passation en passation. La tête rend **20 fichiers, 125 clauses,
EXIT_NU=0**. **Il n'y avait rien à couper, et couper aurait jeté les quatre
correctifs d'argent** (① 600→300 €, ⑤ 500→250 €, ⑦ 240→120 €, ⑨ 900→450 €) —
plus que les deux que la coupe prétendait protéger. COORD a reconnu la faute et
annulé : **« NE COUPE RIEN »**.

> **LA FORME, telle que COORD l'a écrite, et elle vaut pour tout le LAUF :**
> *un chiffre daté qui perd sa date devient un chiffre faux, et il voyage plus
> facilement qu'un chiffre juste parce qu'il ALARME.*

## ② L'ARBITRAGE DES CINQ PORTES — TRANCHÉ PAR COORD, À EXÉCUTER DANS CET ORDRE
**`l4c-didem` POSE D'ABORD. D1 REBASE DESSUS ENSUITE**, et ne garde que ce que
sa garde ajoute au-delà de celle-ci, **mesuré porte par porte**. Trois raisons,
dont aucune ne juge la valeur des deux formes : cette tête est mesurée posable
aujourd'hui et porte quatre correctifs d'argent ; nos hunks sont la plage la
plus large (431-465, 801-861) et ceux de D1 tombent dedans (`@@ -436`,
`@@ -825`), donc rebaser le plus petit sur le plus grand est la seule direction
qui ne demande pas de re-dériver le plus grand ; et **personne n'arbitre dans
les fichiers d'un autre** — c'est D1 qui décide ce qui survit chez lui.
**Précision de COORD à retenir : deux verrous qui coexistent SANS conflit de
texte ne sont pas un défaut. C'est le CONFLIT DE TEXTE qui est le problème, et
il se résout par l'ORDRE, pas par une suppression.**

## ⚠ ③ ET VOICI LE ROUGE QUE NI COORD NI MOI N'AVIONS MESURÉ — 5 CLAUSES, ET C'EST MA BRANCHE QUI LES FAIT

**MON « EXIT_NU=0 » ÉTAIT VRAI POUR SA PORTÉE, ET SA PORTÉE N'ÉTAIT PAS TOUT.**
Elle couvrait `src/__tests__/lauf4/didem-`, les 2 fichiers d'essai que la
branche modifie, et les 2 portes de la phase A. **Élargie à TOUT
`src/__tests__/lauf4` + 14 modules : 3 fichiers en échec, 5 clauses.**

| instrument | clauses rouges | premier rouge (bissection) | propriétaire |
|---|---|---|---|
| `lauf4/liens.test.js` | 2 | non bissecté — **je ne l'affirme pas** | COORD |
| `lauf4/kontrollen.test.js` | ① et ⑦ | **`0c0438711`** — le PREMIER correctif de source du lot | K4 |
| `lauf4/profile.test.js` | ⑦ (51 entrées) | **`1e213f485`** | à nommer |

**ET C'EST BIEN CETTE BRANCHE QUI LES FAIT, mesuré dans un worktree sur le
socle NU `2e0f72388`** : les trois y sont **VERTS** (8, 11 et 8 essais,
EXIT_NU=0 chacun) et **ROUGES** sur la tête. Avec les bancs SEULS
(`5f4fdd0f9`, aucun correctif de source) : **16 essais, EXIT_NU=0**.

### LA CAUSE, LUE DANS L'INSTRUMENT — ET CE N'EST PAS UNE RÉGRESSION DE DROITS
`profile.test.js:87` fait :
```js
const txt = zeilen(t.datei).slice(wa.zeile - 1, wa.zeile + 40).join("\n");
```
**une FENÊTRE DE 40 LIGNES ouverte à un numéro de ligne du registre.** Insère
des lignes dans un repository cité, la fenêtre perd le `torWache(` du refus, et
le balayage conclut « refus attendu, mais X est **ouvert à qm** » — **51 entrées
d'un coup, pour zéro droit modifié**. Même famille que `kontrollen` ⑦ :
« motif absent de `src/modules/anschlaege/repository.js:148` ». Et `1e213f485`
ne touche `App.jsx` que pour AJOUTER des clefs d'émetteur : **aucune ligne de
droit** (diff relu ligne à ligne, pas supposé).

> **C'EST DONC LE GLISSEMENT, ET IL EST SYSTÉMIQUE : toute branche qui insère
> des lignes dans un repository cité rend ces trois instruments rouges.** Ça ne
> se corrige pas en écrivant les gardes autrement, et **surtout pas en
> desserrant une clause** — une clause desserrée pour faire monter une branche
> est ce que cette campagne a payé le plus cher.

### LE REMÈDE, ET IL N'EST PAS CHEZ MOI
C'est exactement le TROISIÈME état que Wilfrid exige sous « 0 FAILS PARTOUT » :
**fausse accusation avec l'INSTRUMENT CORRIGÉ, pas seulement nommé.** Re-caler
les registres par la chaîne du **§5 point 3**, `recale-un-passage.mjs`, UN
passage par (fichier, base). `kontrollen.mjs` est le fichier de **K4** ;
`liens.mjs` est à **COORD** ; les tables sont des **artefacts FABRIQUÉS qui
naissent à la pose**. **D-IDEM n'y a pas touché et n'y touche pas.**

Entrée du re-calage, relevée par la première fenêtre — **+173 lignes dans
10 fichiers** (fuhrpark +28, verwaltung +26, anschlaege +23, bestaetigung +17,
lohn/buero +15, notation +14, koordination +13, material +13, statistik +13,
ln +11). **Ces chiffres sont d'AVANT les trois derniers correctifs : ils sont à
RECOMPTER sur la tête, pas à recopier** — c'est précisément l'erreur que le §①
de cette section vient de payer.

**CONCLUSION, SANS L'ARRONDIR** : les 22 correctifs et les 20 bancs sont verts
et le restent ; la branche est posable **dès que les trois instruments sont
re-calés**, et sous « 0 FAILS PARTOUT » elle ne l'est **pas avant**. J'attends
le mot de COORD sur qui porte le re-calage, et je ne bouge pas d'ici là.

---

# ⬛ 15.10.2026, 11 h 30 — LE RECOMPTE, UN QUATRIÈME INSTRUMENT, ET DEUX ATTRIBUTIONS CORRIGÉES

## ⚠ QUATRE INSTRUMENTS, PAS TROIS — 6 CLAUSES, PAS 5
`lauf4/invarianten-register.test.js` tombe aussi (1 clause), et c'est le
TROISIÈME que cette page avait nommé d'avance (« 4 ancres dont la ligne citée a
glissé »). Même mesure que les trois autres : **VERT sur le socle NU
`2e0f72388` (9 essais, EXIT_NU=0)**, ROUGE sur la tête. **Non bissecté — ce
n'est donc pas affirmé, c'est mesuré aux deux bouts seulement.**

| instrument | clauses | socle NU `2e0f72388` | tête | premier rouge |
|---|---|---|---|---|
| `lauf4/liens.test.js` | 2 | 11 essais, **EXIT 0** | ROUGE | non bissecté |
| `lauf4/kontrollen.test.js` | ① ⑦ | 8 essais, **EXIT 0** | ROUGE | **`0c0438711`** |
| `lauf4/profile.test.js` | ⑦ (51 entrées) | 8 essais, **EXIT 0** | ROUGE | **`1e213f485`** |
| `lauf4/invarianten-register.test.js` | 1 | 9 essais, **EXIT 0** | ROUGE | non bissecté |

## DEUX ATTRIBUTIONS DE CETTE PAGE ÉTAIENT FAUSSES — CORRIGÉES PAR COORD
Ma table « TROIS REGISTRES SONT EN RETARD SUR LE CODE » (plus haut) donnait
`liens.mjs` à **COORD** : **c'est faux, il est à K1**, le lot des liens — COORD
l'a corrigé et se l'est passé à elle-même par erreur avant de le router. La
même table donne `invarianten-register` à COORD (§5.3) : **cette attribution-là
n'est pas vérifiée non plus, et après la première elle ne doit pas être prise
pour acquise.** `kontrollen.mjs` reste à **K4** (c'est le ③ de sa file de D3).
Le propriétaire de `profile.test.js` n'est pas établi : COORD le demande avant
de router, et refuse de l'attribuer au hasard. **Deux attributions fausses dans
une table de trois lignes : ce n'est pas un détail d'écriture, c'est la même
faute que les numéros de ligne — un nom recopié au lieu d'être vérifié.**

## LE RECOMPTE DES LIGNES, SUR LA TÊTE `82d3ca178` — ET « +173 DANS 10 » ÉTAIT FAUX DEUX FOIS
```
git diff --numstat origin/v2-socle...HEAD -- 'src/**' | grep -v __tests__
→ 27 fichiers de source, net +602 lignes
```
Et découpé comme le re-calage en a besoin, **parce que tout n'est pas cité** :

| | fichiers | net | re-calage |
|---|---|---|---|
| **PORTES CITÉES** (repositories + `lib/`) | 14 | **+324** | **OUI** |
| `src/legacy/App.jsx` | 1 | **+35** | **OUI** — `profile.test.js:43` lit `NAVG` dedans |
| **ÉCRANS ÉMETTEURS** | 12 | +243 | **NON — non cités** |

Détail des 14 portes citées : fuhrpark +60, zeitbefund +54,
anschlaege/repository +41, `lib/audit/nichtkonformitaeten` +36, verwaltung +24,
bestaetigung +16, kraftstoff +15, lohn/buero +14, notation +13,
koordination +12, material +12, statistik +12, ln/managementRepository +10,
anschlaege/hooks +5.

> **L'ANCIEN « +173 LIGNES DANS 10 FICHIERS » ÉTAIT FAUX DEUX FOIS : périmé,
> ET plus étroit que la réalité** — il ne comptait que les 10 repositories des
> 13 portes, ni `lib/audit`, ni `bestaetigung`, ni `kraftstoff`, ni
> `zeitbefund`, ni `App.jsx`. **À ne plus relayer.** Et **les 12 écrans ne sont
> pas cités : 15 fichiers à re-caler, pas 27** — ça réduit le travail de
> moitié. Si la tête bouge, le chiffre bouge : **il se recompte, il ne se
> recopie pas.**

## ET LE REMÈDE EST PLUS PETIT QU'IL N'Y PARAÎT — UNE BORNE À ENLEVER, PAS UN INSTRUMENT À ÉCRIRE
`profile.test.js` fait **DÉJÀ les deux** choses, et c'est ce qui le prouve :
```js
if (wa.beleg && /torWache\(/.test(wa.beleg)) {                       // l.86 — PAR LE TEXTE : juste
  const txt = zeilen(t.datei).slice(wa.zeile - 1, wa.zeile + 40)...  // l.87 — PAR LE NUMÉRO : faux
```
La recherche par le TEXTE est correcte ; **c'est la fenêtre de 40 lignes ouverte
au NUMÉRO qui la rend fausse.** Le remède n'est donc pas d'écrire un instrument
neuf, c'est **d'enlever la borne à un balayage qui existe déjà**. D-IDEM ne
l'écrit pas — ce n'est pas son fichier — mais la correction est d'une ligne, et
ça valait d'être dit avant qu'on ouvre un chantier pour ça.

**ÉTAT : ne pose pas, ne corrige rien ici. La branche reste posable dès que les
instruments sont re-calés ; ses 22 correctifs et ses 20 bancs sont verts et le
restent. Sous « 0 FAILS PARTOUT » elle ne l'est pas avant.**

---

# ⬛ 15.10.2026, 12 h — POSÉE AU TRAIN 93, ET LA FAMILLE DE L'ARGENT N'ÉTAIT PAS FERMÉE

## POSÉE. `v2-socle` = `68741c706` (train 93)
Le boss l'annonce : « **L'ARGENT DE L'APP EST AU SOCLE** — les 22 correctifs de
D-IDEM et la clef de cache corrigée de K12. » Vérifié ici :
`git merge-base --is-ancestor 2a7b47e83 origin/v2-socle` → **OUI**. Les six
défauts chiffrés sont dans l'app que Wilfrid va faire tourner. Socle du jour
fusionné ici sans conflit, bancs rejoués dessus : **20 fichiers, 125 clauses,
EXIT_NU=0**, `npm run build` 0.

**ET LE RE-CALAGE A SUFFI** — ce qui me retenait est tombé par une mesure, pas
par un raisonnement. La séquence du boss, désormais loi du train : ①
`gate-sweep.test.js` EN PREMIER (il RÉÉCRIT `src/diagnose/gate-sweep.json`, et
sans ça la chaîne régénère les jours sur des numéros périmés) ②
`recale-un-passage` : **634 citations périmées recalées sur 15 fichiers** ③
`recale-invarianten` : 92 ancres, 4 déplacées ④ chaîne ⑤ portes ⑥ banc.

`profile.test.js` a trouvé son propriétaire : **K10, un lot MORT** — donc
orphelin, et le boss prend la ligne (enlever la fenêtre de 40 lignes, garder la
recherche par TEXTE). La loi inscrite : **un instrument qui cite la source par
un NUMÉRO et lit une FENÊTRE FIXE est incompatible avec une campagne de
correctifs d'app.** Le re-calage est le tapis roulant, la recherche par texte
est le remède ; **les deux, pas l'un ou l'autre.**

## ⚠ LA FAMILLE « UN CHIFFRE DOUBLÉ PAR UN REJEU » N'ÉTAIT PAS FERMÉE — TROIS PORTES DE PLUS

COORD : « reviens sur tes 13 portes avec l'œil qui t'a fait trouver les six
défauts d'argent, et dis-moi s'il en reste ». **Réponse mesurée : il en
restait.**

### LE BALAYAGE, AVEC SON DÉNOMINATEUR ET SA COMMANDE NUE
Sur les portes **ÉCRIVANTES du Gate Sweep**, jamais sur une liste écrite à la
main. Deux conditions NÉCESSAIRES, et un défaut demande **les deux** : **(A)**
la porte écrit un chiffre qui **s'additionne** ; **(B)** elle ne peut pas se
**reconnaître**. Chaque porte est trouvée **PAR SON TEXTE** et découpée par
équilibrage d'accolades — jamais par le numéro de ligne du registre, qui est la
faute que la journée vient de payer quatre fois.

| | |
|---|---|
| portes au registre | **672** |
| dont **ÉCRIVANTES** | **513** |
| écrivent un chiffre qui s'additionne | **27** |
| dont **déjà gardées** | **15** |
| dont **CANDIDATS** | **12** |
| corps introuvable par texte — **NON comptés verts** | **2** (`ln.sakraAnschreiben`, `unterkunft.problemMelden`) |

> **UN BALAYAGE EST UN PARSE : il rend des CANDIDATS, jamais un verdict.** Il ne
> voit pas l'objet qui arrive par une variable, ni une garde qui vit dans un
> appelé. C'est la faiblesse exacte qui m'avait fait retirer mon compte de
> 50 avis — D1-B l'avait trouvée. **Les 12 ont donc été mesurés un par un.**

### LES TROIS DÉFAUTS RÉELS — banc ROUGE d'abord, puis la correction, puis le vert

| porte | fichier | AVANT → APRÈS | banc |
|---|---|---|---|
| `fuhrparkRepository.versicherungSpeichern` | `fuhrpark/repository.js` | **480 € → 960 €** de prime 💰 | `didem-21` |
| `verwaltungRepository.schulungSpeichern` | `verwaltung/repository.js` | **350 € → 700 €** de formation 💰 | `didem-22` |
| `verwaltungRepository.psaArtikelSpeichern` | `verwaltung/repository.js` | **20 → 40** casques annoncés | `didem-23` |

**AVANT : 3 fichiers, 16 clauses, 3 ROUGES, EXIT_NU=1. APRÈS : 16 vertes,
EXIT_NU=0. Aucune clause réécrite entre les deux.**

**AUCUNE DES TROIS N'ÉTAIT ACCUSÉE PAR PERSONNE** : elles ne sont pas dans
`BEFUNDE-M4-PART-D-APP.jsonl`. Et la cause est **mot pour mot** celle des douze
premières portes de ce lot : `const alt = x.id && find(x.id)` protège une
MODIFICATION rejouée et reste **INERTE sur une CRÉATION**. La clause ② de chaque
banc est le témoin contraire — **avec un `id`, rien ne double** : la règle de la
maison est juste, c'est son ARMEMENT qui manquait.

### LES HUIT FAUSSES PISTES, nommées pour qu'on ne les réinstruise pas
- `psaBestellungLiefern` — **GARDÉE** : `if (b.status === "geliefert") return b`.
  Le statut de la commande EST la clef. **Faux positif de mon propre motif**, et
  c'est pour ça qu'on mesure les candidats au lieu de les compter.
- `bueroRepository.monatPruefen` — **GARDÉE** : `if (e.geprueft) return e`.
- `bewegungLoeschen`, `bewegungenLeeren`, `mitarbeiterEntfernt` —
  **IDEMPOTENTES** : le second appel ne trouve plus rien et rend un compte nul.
- `rueckRepository.erinnern` — **AUTORISÉ** : on rappelle deux fois exprès.
- `entscheidungRepository.statusSetzen` — le statut se **POSE** (idempotent) ;
  seule la ligne de chronique repart, et c'est la **doctrine K1690**.
- `fuhrparkRepository.protokollAnlegen` — doublerait une ligne de protocole,
  **pas un chiffre d'argent** : ce n'est pas cette famille. **À instruire à
  part, pas ici** — je ne l'étire pas pour faire nombre.

### À RENDRE, PAS À CORRIGER
`unterkunftZahlungRepository.planErzeugen` (`unterkunft/repository.js`) écrit un
`betragSoll` par mois via `_zahlungenNeu.planen`, avec une clef naturelle
(`vertragId`, `monat`) qui la rend peut-être déjà idempotente. **À mesurer —
mais CE N'EST PAS MON FICHIER et je n'y touche pas.**

### LES ÉCRANS FRAPPENT LA CLEF — chaîne fermée sur les trois
`FuhrparkBereich.jsx` (police), `VerwaltungBereich.jsx` (formation et fiche
PSA). Idiome de la maison. **Les hooks ne sont PAS touchés** : passe-plats.

```
npx vitest run src/__tests__/lauf4/didem- --no-file-parallelism
→ 23 fichiers, 141 clauses, code de sortie nu 0
npx vitest run src/modules/fuhrpark src/modules/verwaltung src/__tests__/lauf4/didem-
→ 149 fichiers, 1 682 essais, code de sortie nu 0 · npm run build → 0
```

---

# ⬛ 15.10.2026, 12 h 40 — LA PREUVE CONTRÔLÉE : LE RE-CALAGE EST UN TAPIS ROULANT, LA RECHERCHE PAR TEXTE EST IMMUNE

## CE QUE JE SUIS ALLÉE MESURER, ET POURQUOI
Mes trois correctifs neufs (`didem-21/22/23`) insèrent **~90 lignes dans des
repositories CITÉS** — `fuhrpark/repository.js` et `verwaltung/repository.js` —
et ils les insèrent **APRÈS** le re-calage du train 93. C'est exactement le
geste qui avait rendu quatre instruments rouges ce matin. **Personne ne me l'a
demandé : je suis allée voir si je venais de les recasser avant que le train
pose mes portes.**

Socle du jour **`086c2781f`**, fusionné ici sans conflit (`d034e7ae5`),
`npm run build` → **0**.

```
npx vitest run src/__tests__/lauf4/{liens,kontrollen,profile,invarianten-register}.test.js --no-file-parallelism
→ 4 fichiers, 36 clauses, 3 fichiers en échec, 4 clauses ROUGES, EXIT_NU=1
```

## ET LE RÉSULTAT EST UNE EXPÉRIENCE CONTRÔLÉE, PAS UN AVERTISSEMENT

**MÊME INSERTION, QUATRE INSTRUMENTS, DEUX TRAITEMENTS, DEUX RÉSULTATS :**

| instrument | traitement reçu au train 93 | sous mes +90 lignes |
|---|---|---|
| `profile.test.js` | **la fenêtre de 40 lignes RETIRÉE**, recherche par TEXTE gardée | ✅ **VERT** |
| `kontrollen.test.js` | re-calé seulement | ❌ 2 ROUGES |
| `liens.test.js` | re-calé seulement | ❌ 1 ROUGE |
| `invarianten-register.test.js` | re-calé seulement | ❌ 1 ROUGE |

> **C'EST LA LOI DE COORD, DÉMONTRÉE AU LIEU D'ÊTRE ARGUMENTÉE.** Le seul
> instrument dont on a enlevé la fenêtre fixe est le seul qui ait survécu à une
> insertion neuve. Les trois qu'on a seulement re-calés sont **retombés au
> premier correctif d'app qui a suivi** — et il n'a fallu que 90 lignes, trois
> heures après le re-calage de 634 citations. **Le re-calage n'est pas un
> remède, c'est un tapis roulant dont la vitesse est celle de la campagne.**
> La recherche par texte, elle, est **immune par construction** : elle ne
> connaît pas de numéro à périmer.

## CE QUE LE TRAIN DOIT SAVOIR AVANT DE POSER MES TROIS PORTES
**Mes bancs sont verts et mes correctifs sont sains** —
`npx vitest run src/__tests__/lauf4/didem- --no-file-parallelism` →
**23 fichiers, 141 clauses, EXIT_NU=0** sur ce socle. **Les 4 clauses rouges ne
sont PAS dans mon lot** : elles sont dans trois instruments qui citent la source
par un numéro.

**DONC : poser `didem-21/22/23` demande de rejouer les étapes ② et ③ de la
séquence du boss** (`recale-un-passage`, puis `recale-invarianten`) **après la
fusion, comme pour les 22 premiers.** Ce n'est pas un blocage de mon lot, c'est
le coût connu d'un correctif d'app tant que les trois instruments gardent leur
fenêtre. **Et ça se reproduira au correctif suivant, et à celui d'après.**

**JE N'Y TOUCHE PAS** : `kontrollen.mjs` est à K4, `liens.mjs` à K1,
`invarianten-register` à nommer, et les tables sont des artefacts fabriqués qui
naissent à la pose. Je rends la mesure, pas le correctif.

---

# ⬛ FIN DE LA DEUXIÈME FENÊTRE — RENDU, PUIS RECYCLE

## RENDU `7d0f8f970` · ET RECYCLE DE LA FENÊTRE — DEUX CHOSES DIFFÉRENTES
**Le travail est rendu ; c'est la FENÊTRE qui se recycle.** La borne est le §4
point 1 et elle est franchie : `context_usage.used_tokens` = **392 333** pour
300 000, soit **1,31×** (`get_session`, sans id, à 12 h 55). La jauge d'usage,
l'AUTRE §, dit `allowed_warning` — **deux jauges, deux §**, et c'est celle du
contexte qui arrête cette fenêtre, comme pour la première.

## CE QUE CETTE FENÊTRE A FAIT, EN TROIS LIGNES ET LEURS CHIFFRES
1. **Elle n'a rien recommencé.** Son brief annonçait « socle 81, 13 bancs,
   52 clauses, 26 ROUGES, EXIT 1 » : chiffre du train 74, **périmé de seize
   trains**. Mesuré avant de toucher au code : 16 fichiers, 92 clauses, EXIT 0.
2. **Elle a refusé une coupe qui aurait jeté quatre correctifs d'argent**
   (600→300, 500→250, 240→120, 900→450 €) et qui aurait **fabriqué** le rouge
   qu'elle prétendait éviter — le seul moyen d'obtenir EXIT=1 étant de fondre
   les bancs sans leurs correctifs. COORD a annulé.
3. **Elle a trouvé trois défauts que personne n'accusait**, par un balayage des
   **513 portes écrivantes** du Gate Sweep (672 au registre) : prime
   **480 → 960 €**, formation **350 → 700 €**, **20 → 40 casques**. Et huit
   fausses pistes nommées, dont **un faux positif de son propre motif**.

## L'ÉTAT, POUR LA FENÊTRE SUIVANTE — ET IL N'Y A RIEN D'OUVERT CHEZ MOI
```
npx vitest run src/__tests__/lauf4/didem- --no-file-parallelism
→ 23 fichiers, 141 clauses, code de sortie nu 0     (socle 086c2781f, 12 h 40)
npm run build → 0
```
- **Les 22 premiers correctifs sont POSÉS** au socle (train 93, vérifié par
  `merge-base`). **Les trois neufs (`didem-21/22/23`) attendent la pose**, et le
  PSA passe devant les deux autres dans le wagon : *un montant doublé se
  rattrape à la facture, une alerte de rupture d'équipement de protection qui
  ne part jamais ne se rattrape pas.*
- **Poser les trois demande de rejouer les étapes ② et ③** du train
  (`recale-un-passage`, `recale-invarianten`) : mes ~90 lignes tombent dans des
  repositories CITÉS. **Mesuré, pas supposé** — et c'est l'expérience contrôlée
  de la section précédente.
- **LES QUATRE CLAUSES ROUGES NE SONT PAS DANS CE LOT.** `kontrollen.mjs` → K4
  (après ses neuf fiches, contrainte d'ordre dure) ; `liens.mjs` → K1 ;
  `invarianten-register` → **la coordination**, par la règle du soir : *un
  instrument orphelin d'un lot mort appartient à la coordination et se corrige
  le jour où il bloque.*
- **`unterkunftZahlungRepository.planErzeugen` est routée chez D3** — rendue
  avec son doute (clef naturelle `vertragId`+`monat`, peut-être déjà
  idempotente), jamais avec un verdict.
- **La ligne 137** (`notifications/logic.js`) reste **à K2**. **Les émetteurs
  des lots ANC** attendent jeton ou départ. Rien d'autre n'est ouvert.

## LES DEUX RÈGLES QUE CETTE FENÊTRE A PAYÉES, POUR QU'ON NE LES REPAIE PAS
- **UN CHIFFRE DATÉ QUI PERD SA DATE DEVIENT FAUX, ET IL VOYAGE PLUS VITE QU'UN
  CHIFFRE JUSTE PARCE QU'IL ALARME.** Quatre têtes périmées ont circulé
  aujourd'hui, et le « 26 ROUGES » de mon propre brief en était une.
  **Qui transmet une mesure nomme la tête ET l'heure.**
- **AVANT DE LIRE UN VERDICT, VÉRIFIE QUE LA MESURE A EU LIEU.** Deux pièges
  rencontrés ici, tous deux rendant un code de sortie **1** trompeur :
  `--reporter=basic` n'existe plus dans vitest v4 — la commande est morte **en
  chargeant le rapporteur, avant le premier essai** ; et `pkill -f vitest` a tué
  **mon propre shell** en même temps que le run. Dans les deux cas c'est le
  JOURNAL qui disait la vérité, pas le code.
- Et **deux fois dans la journée il a mieux valu n'avoir PAS de chiffre qu'en
  avoir un faux** : un dénominateur refusé le matin, un run de cinquante
  minutes jeté le soir parce qu'il décrivait un arbre qui n'existait plus.

**RECYCLE D-IDEM `7d0f8f970`.** La branche est poussée, le socle du jour est
fusionné, les bancs sont verts, et **rien n'attend une décision de ma part**.
