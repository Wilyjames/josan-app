# RAPPORT-L11 — koordination, taches, messages et cloches

**Branche :** `bugs947/l11-koordination`, partie de `origin/bugs947/base`.
**Perimetre :** `src/modules/koordination/**`, `src/modules/todo/**`,
`src/modules/chat/**`, `src/modules/notifications/**`,
`src/modules/anschlaege/**`, plus les bancs neufs sous
`src/__tests__/bugs947/l11/`. Rien d'autre n'a ete touche.

## Les comptes

| | |
|---|---|
| Defauts du lot | **76** (C-SUR 5, HIGH 6, MEDIUM 20, LOW 45) |
| Constat de l'annexe partie B | **1** (004) |
| Defaut P1 reroute par la coordination en cours de route | **1** (JOSAN-V2-L04) |
| **Total traite** | **78** |
| CORRIGE | **75** |
| REJETE avec preuve | **3** (S144-6, S144-7, annexe 004) |
| NON FAIT | **0** |
| Reste | **0** |

**Bancs neufs :** 14 fichiers sous `src/__tests__/bugs947/l11/`, 191 mesures.
Chacun a ete rejoue contre `origin/bugs947/base` INTACTE pour verifier qu'il
y est ROUGE : c'est la seule preuve qu'il mesure le defaut et non le
correctif. Les comptes rouges sur la base, banc par banc, sont dans les
messages de commit.

**Les cinq C-SUR, les six HIGH et les vingt MEDIUM ont tous un banc propre
dans le lot.** Les 24 LOW qui n'en ont pas (colonne « banc de module ») sont
tenus par les bancs existants des modules, restes verts — le cahier ne
demandait un banc de regression que pour C-SUR, HIGH et MEDIUM.

## Mesures

| | TZ=Europe/Berlin | TZ=UTC |
|---|---|---|
| Les cinq modules du lot + `src/__tests__/bugs947` | 140 fichiers, 2072 mesures, **0 rouge** | 140 fichiers, 2072 mesures, **0 rouge** |

`npx eslint` sur le meme perimetre : **0 probleme** (code de sortie 0).

(138 fichiers / 2039 mesures a la livraison du 16.10 au matin ; +1 fichier et
+20 mesures l'apres-midi, en reponse aux deux questions de la coordination —
voir la derniere section.)

**CORRIGE LE 16.10 AU SOIR : cette case disait 2070, et c'est 2072.** Les deux
qui manquaient sont les deux gardes de cout ajoutees en reparant le
quadratique — j'avais mis a jour la section et pas l'en-tete. Les deux colonnes
sont rejouees separement (`TZ=Europe/Berlin` puis `TZ=UTC`), pas deduites l'une
de l'autre.

**ET LA PREMIERE VERSION DE CETTE CORRECTION CITAIT, POUR SE JUSTIFIER, UNE
PHRASE ELLE-MEME FAUSSE.** Elle renvoyait a « le banc passe de 20 a 22
mesures » (derniere section). Le banc passe de **18 a 20**, rejoue des deux
cotes : `0338cd725~1` rend `1 failed | 17 passed (18)`, `0338cd725` rend
`20 passed`. Le total de l'en-tete, lui, etait juste — il est mesure
directement, deux fois. **C'est le chiffre de l'EXPLICATION qui etait faux, et
je l'ai pris dans une phrase au lieu de rejouer sa commande, une heure apres
avoir ecrit que c'etait la faute a ne plus commettre.**

C'est la cinquieme de la journee et la plus instructive des cinq, parce qu'elle
n'avait aucune des excuses des quatre autres : je savais ce que je cherchais,
je venais de le nommer, et j'ai quand meme recopie. **La lecon n'est donc pas
« rejouer la commande » — c'est que SAVOIR qu'il faut la rejouer ne suffit
pas.** Ce qui a attrape celle-ci n'est pas une resolution, c'est un geste :
avoir lance le banc une fois de plus sans raison, et vu 20 ou j'attendais 22.
**Une regle ne se tient pas en y pensant ; elle se tient en passant la
commande.**

`npx eslint` sur les cinq modules du lot et sur `src/__tests__/bugs947` :
**0 probleme**.

La base n'est PAS a zero, contrairement a ce que le cahier annonce — la
coordination l'a confirme en cours de route. Mesure faite, chiffre par
chiffre :

* `npx eslint` sur les cinq modules du lot, a la base INTACTE : **1 probleme**
  — `koordination/__tests__/n-koordination-waechter-garde-sur-la-source-vide.test.js`
  l.48, `'process' is not defined` (la configuration plate ne declare que
  `globals.browser`). **Repare**, par l'idiome de la maison
  (`new URL(..., import.meta.url)`).
* `npx eslint src` sur l'arbre ACTUEL : **19 erreurs, 0 avertissement**, toutes
  hors de mon perimetre. Rangees par lot qui les porte, avec leurs deux
  remedes, dans **`ROUTAGE-DEPUIS-L11.md`** : 5 a L09 (`bestaetigung`,
  `zeitbefund`, `ln`), 3 a L12 (`verwaltung`, `lohn`), 2 a L13 (`notation`),
  1 a L05 (`lib/dokument`), et 8 dans `src/__tests__/lauf4/`, qu'aucun des
  seize perimetres ne couvre — a la coordination. Dix d'entre elles sont
  `react-hooks/purity` sur `Math.random` et `Date.now` appeles pendant le
  rendu (l'idiome `clientRequestId`), les neuf autres sont des `process` non
  declare et des variables mortes.

La coordination annoncait 23 problemes sur la base. Je n'ai pas cherche a
reconcilier l'ecart : il n'est pas dans mon perimetre, et les deux chiffres
que je donne ci-dessus sont ceux que j'ai mesures moi-meme.

Les deux colonnes sont IDENTIQUES, et c'est le point du lot : le conteneur
tourne en UTC, la maison raisonne en Europe/Berlin. Un correctif qui n'est
juste que parce que le fuseau ambiant est celui de Berlin n'est pas un
correctif — le code NOMME `Europe/Berlin`. Le banc des six HIGH va plus loin :
il lit l'heure de Berlin par `Intl` avec la zone nommee, donc il ne PEUT pas
passer au vert parce que la machine qui le joue serait a Berlin.

## Les six HIGH : un seul defaut, une seule fonction

Les six etaient le meme : une date sans heure (`AAAA-MM-JJ`) que JavaScript lit
comme minuit UTC, donc 2 h du matin a Berlin. `istUeberfaellig` comparait des
INSTANTS, et une tache devenait donc en retard a 2 h du matin le jour de son
echeance. Faux pour tout le monde, chaque jour.

`fristVorbei(frist, now)` est la reponse, dans `koordination/logic.js`, et
`istUeberfaellig` ne fait plus que l'appeler. Elle distingue deux promesses que
la maison tient toutes les deux :

* une echeance ecrite en JOUR (`AAAA-MM-JJ` nu, ou un instant pose exactement
  sur minuit UTC — la signature des trois portes d'ecriture de la maison) se
  compare au JOUR DE BERLIN, par `berlinTag` (`lib/dates.js`, ajoute le
  12.10.2026 pour cette famille de defauts) ;
* une echeance qui porte une HEURE REELLE se compare a l'instant, comme avant.

Le second point n'est pas un detail : le banc existant
`agenten-r20-kalender-und-vorschlaege.test.js` mesure qu'une echeance a
`2026-06-15T10:00:00.000Z` n'est pas en retard a 10:00:00 et l'est a 10:00:01.
Une comparaison au jour seule le cassait. Les deux promesses tiennent
ensemble.

`fristVorbei` est un nom que PERSONNE ne porte ailleurs dans le depot
(verifie). Tous les noms neufs de ce lot ont ete cherches un par un dans
`src/` et `supabase/` : aucune homonymie.

## Les fichiers HORS PERIMETRE a router

Sept endroits du depot, plus une dette de donnees. Aucun n'a ete touche.

> **Le mot est passe** : ces huit points sont repris, adresses au lot qui les
> porte et avec le correctif a appliquer, dans
> **`docs/AUTOPILOT/BUGS-947/ROUTAGE-DEPUIS-L11.md`** — un fichier que L11
> ecrit seul, pour qu'il se fonde sans conflit quand les seize branches seront
> reunies. Le plus important est le point 1 : **un seul mot a ajouter dans
> `src/modules/bestaetigung/repository.js` (lot L09)**, sans lequel la seconde
> moitie de S180-6 reste ouverte.

1. **`src/legacy/App.jsx` l.1479 et l.3019** — n'attendent pas
   `seedeDemoAnschlaege`, devenue asynchrone (L04). Elles ne sont pas plus mal
   qu'avant ; un `await` leur donnerait la garantie. **Lot L01.**
2. **`src/legacy/App.jsx` l.1485** — meme chose pour `seedeDemoKoordination`
   (S144-2). **Lot L01.**
3. **`src/__tests__/demo.integritaet.test.js` l.63 et l.69** — n'attendent ni
   l'un ni l'autre semis. **Lot fourre-tout.**
4. **`src/modules/bestaetigung/repository.js` l.316** — un seul mot : passer
   `maId: args.maId` a `zuweisungStatusNotif`. Elle lit deja `args.maId`
   quatre lignes plus bas (l.320). Sans ce mot, la clef de la reponse du
   Mitarbeiter retombe sur le nom et le trou de S180-6 reste ouvert pour les
   homonymes — la porte est prete de mon cote.
5. **Le parent de `AushangWarnung`** — il passe une FLECHE EN LIGNE comme
   predicat `istSakra`, donc un predicat neuf a chaque rendu. S090-1 est
   corrige (le predicat entre dans les deps et la desactivation d'eslint est
   retiree) ; le parent devrait le stabiliser par `useCallback` pour que le
   memo serve a quelque chose. Hors perimetre, sans urgence.
6. **`src/lib/demo/altSchirme.demodata.js`** — porte des ids de fils
   d'Abteilung batis sur le nom. Il faudrait le suivre si la moitie non
   reparee de S099-5 etait reprise (voir plus bas).
7. **Les 19 erreurs eslint de la base hors perimetre** — fichier par fichier,
   rangees par lot, avec leurs deux remedes : voir `ROUTAGE-DEPUIS-L11.md`.

Et une dette de donnees, qui n'est pas un fichier :

8. **Un remplissage de `nachrichten.von_ma_id`** depuis `source_id` pour les
   lignes ecrites avant ce lot. Sans lui, la correction d'un message en mode
   `tables` reste refusee « nichtMeins » pour les messages ANCIENS (voir
   S100-2). Les messages neufs portent la colonne.

## Ce qui a ete signale plutot que fait

* **Aucune clef n'a ete ajoutee a `src/i18n.js`** (interdit hors du lot L02).
  Le seul texte neuf dont j'avais besoin — dire que l'argent n'a pas pu etre
  mesure, pour S140-6 — existait deja dans la maison : `tt("nicht gemessen")`,
  employe par `LageMitarbeiter`, `Lage` et `NachweisPanel`. Je l'ai reutilise.
* **Aucun plafond ni seuil de banc n'a ete monte**, aucun banc n'a ete
  silencie. Sept bancs ont ete CORRIGES, chacun avec la preuve, dans le meme
  commentaire, que le comportement qu'il gardait est toujours assure ailleurs.
* **Aucune migration n'a ete ecrite**, aucune ecriture n'a touche la base de
  production.
* Pas de deploiement, pas de `wrangler`, pas de `npm run test:db`, pas de
  fusion dans `v2-socle`, pas de `push --force`, aucune PR.

## Les bancs deja ROUGES de mon perimetre

La suite de reference (2317 fichiers, 32376 mesures) avait SIX rouges sur la
base intacte ; un etait a moi :
`src/modules/notifications/__tests__/agenten-bauD-glocke-brett-chat-fragen.test.js`,
cas « ANSCHLAGE · le Brett dit ce qui part et ce qui reste > le MOTIF traverse
la porte jusqu au Verlauf (n°158) ». **Repare** : le banc citait trois formes
de source qui n'existent plus telles quelles. J'ai corrige LE BANC, pas le
code — et j'ai prouve, dans son commentaire, que le passage du motif jusqu'au
Verlauf est toujours assure.

J'ai aussi rejoue l'ensemble de mon perimetre sous `TZ=Europe/Berlin` AVANT de
toucher quoi que ce soit, pour separer les vrais rouges des rouges de fuseau :
124 fichiers, 1848 mesures, **ce seul rouge**, identique sous les deux fuseaux
— donc un vrai rouge, pas un rouge d'UTC.

Six autres bancs de mon perimetre sont devenus rouges SOUS MES CORRECTIFS
et ont ete corriges de la meme facon (la forme citee avait change, la promesse
mesuree est restee) :
`agenten-format-baustellen-chat.test.jsx`,
`agenten-bericht-tag-oder-woche.test.js`,
`agenten-nachspiel-koordination-stille-schreibungen.test.js`,
`agenten-widerlegt-r20-ziel-erreicht.test.js`,
`agenten-bauD-koordination-frage-und-kacheln.test.js`,
`n-koordination-waechter-garde-sur-la-source-vide.test.js` (celui-la portait
aussi l'unique erreur eslint de mon perimetre sur la base : `process.cwd()`
dans un fichier ou `process` n'est pas defini — remplace par l'idiome de la
maison, `new URL(..., import.meta.url)`).

## Les trois REJETS, et leur preuve

### S144-6 — le defaut n'est pas atteignable par cette porte

Le constat annonce qu'une edition partielle de `zielSpeichern` efface
`periode` et `datum`, et qu'un objectif sort donc de sa semaine. **Mesure :**
`zielFehler` (`koordination/logic.js` l.534-540) est appelee en TETE de la
porte, avant toute lecture du magasin, et EXIGE les deux — « Periode wählen
(Tag/Woche) » si `periode` n'est pas exactement `tag` ou `woche`, « Datum ist
Pflicht » si `datum` manque. Une edition qui ne les nomme pas LEVE avant
d'atteindre la liste blanche. La ligne de conservation que j'avais ecrite est
donc INERTE : `z.periode` et `z.datum` sont toujours definis ici. Je l'ai
GARDEE — elle rend la liste blanche uniforme, et elle redeviendra utile le
jour ou `zielFehler` relachera l'une des deux exigences — mais le constat est
rejete, et le banc mesure le refus.

La difference avec **S143-7**, qui est REEL et corrige, tient entierement au
validateur voisin : `berichtFehler` n'exige NI `periode` NI `datum` NI
`autor` — elle les refuse seulement s'ils sont ECRITS faux — et ces trois-la
etaient bien ecrases par un defaut a chaque edition partielle. Deux portes
cote a cote, deux validateurs : c'est le validateur qui decide si le trou
existe.

### S144-7 — c'est une decision, pas un oubli

Le constat veut rendre `rolle` obligatoire sur `zielStatus`. **Sonde :** je
l'ai fait, et 33 mesures sont tombees dans 9 fichiers de bancs. La raison est
ecrite dans le depot : decision de le propriétaire du 03.09 (banc SPUR A13), « `wer`
est ACCEPTE ici, jamais exige », etendue a `rolle` le 04.09. La porte juge le
droit QUAND l'appelant nomme sa capacite, et ne le DEVINE pas — c'est la meme
doctrine que `aufgabeStatusFehler` (« la garde de role, quand une rolle est
connue »). Rendu a sa forme d'origine, avec la preuve en commentaire a
l'endroit meme.

### Annexe partie B, constat 004 — deja ferme

« 98 verts DOUBLE CLICK/IDEMP contredits par le banc ; course
`anschlaege.erstellen` ». **Mesure :** la course est tenue, par deux choses qui
se completent — `seriellesRepository(ANSCHLAEGE_KEY, …)` serialise les
ecritures sur la clef, et `clientRequestId` reconnait le rejeu. Le banc
`B004-anschlaege-erstellen.test.js` le mesure sur les quatre formes sous
lesquelles un doublon peut naitre : deux clics sequentiels, deux departs
CONCURRENTS (dix aussi), deux publications deliberees qui doivent rester
deux, et un rejeu dont la clef a ete evincee.

**Un reste est nomme plutot que cache :** la clef d'idempotence vit SUR
l'annonce, donc la retention `.slice(-MAX)` l'evince avec elle. Un rejeu tres
tardif du meme envoi reecrit une annonce. MAX est a 200 et une clef d'ecran
retombe au succes : ce rejeu-la demande 200 publications entre les deux
departs du MEME clic. Le banc le mesure et le declare.

**Et le constat 004 a change la facon de reparer L04.** Les deux vivent dans
le meme fichier et portent tous deux sur l'ecriture concurrente des Aushaenge,
comme la coordination l'avait demande. Le semis de demonstration ecrivait A
COTE de la file serielle : lire-modifier-ecrire hors file contre des portes
qui ecrivent dedans, c'est la course du constat 004 par une autre porte — le
semis tourne au DEMARRAGE de la session, au moment ou le Brett se charge, et
la publication glissee entre son `sGet` et son `sSet` etait perdue. Le semis
est entre dans la file.

## Quatre choses que le rapport d'audit dit mal, et que la mesure corrige

Elles ne changent pas les verdicts, mais la prochaine campagne gagnera a les
savoir.

1. **L'exemple de S099-5 est faux.** « Jörg Weiß » et « Jorg Weiss » ne
   collent PAS : le ß devient un tiret puis tombe (`jorg-wei` contre
   `jorg-weiss`). Le defaut est reel, et PLUS facile a declencher
   qu'annonce — une faute de frappe d'accent suffit. Les collisions
   mesurees : « José Müller »/« Jose Muller », « Anna Lopez »/« Anna Lopéz »,
   « Jorg Weiss »/« Jorg-Weiss », « JONAS WEBER »/« Jonas Weber », et une
   espace de trop.
2. **Le remede litteral de S193-1 casse le cycle de la maison.** « Refuser
   des que les deux personnes sont connues » (sans condition de role) fait
   tomber 14 mesures : le banc `agenten-aufgabe-rueckmeldung-pruefung` mesure,
   pour les QUATORZE Abteilungen, qu'un meme homme rend compte pour son
   Abteilung puis juge comme Teamleiter — deux capacites distinctes, n°159
   (« un role n'est pas une personne »). Le correctif retenu ferme le trou
   nomme sans casser ce cycle : **la capacite quand elle est nommee des deux
   cotes, la personne quand l'une des deux ne l'est pas.**
3. **S100-2 et S099-7 ne demandaient AUCUNE migration : elle est en place
   depuis le 12.09.** J'ai d'abord conclu au blocage, a tort : la table
   `nachrichten`
   porte DEJA `sende_schluessel` (avec son index UNIQUE
   `nachrichten_sende_schluessel_unique`), `von_ma_id`, `bearbeitet_am`,
   `zurueckgezogen`, `zurueckgezogen_am`, `bearbeitet_von`,
   `zurueckgezogen_von` et `source_id`. Les colonnes etaient la, personne ne
   les ecrivait. Aucune migration n'a ete necessaire, et les deux sont
   corriges.
4. **S139-8 vivait a DEUX endroits.** Le constat ne cite que
   `BerichtLeser.jsx` l.414 ; le meme seuil se trouvait a `GfCockpit.jsx`
   l.919. Les deux ecrans montrent les MEMES Kennzahlen des MEMES Berichte :
   la regle est nommee une fois, dans `koordination/logic.js`, et les deux la
   lisent.

## Les restes DECLARES des correctifs

Ce qui n'est pas entierement ferme est nomme ici, et dans le code a l'endroit
meme.

* **S099-5, moitie non reparee.** Batir l'id d'un fil d'Abteilung sur l'id
  stable du Mitarbeiter — le remede de l'audit — change l'id de TOUS les fils
  existants : chaque conversation dort en production sous
  `CHAT_KONV_KEY(<ancien id>)` et aucune ne se retrouverait sous le nouveau.
  C'est une migration de donnees, pas une correction de ligne. Ce qui EST
  repare : le slug VIDE (un nom sans aucune lettre ni chiffre ouvrait `a_<abt>_`,
  UNE boite pour tous ces hommes a la fois), et la collision restante est
  desormais **DITE** — les deux producteurs de fils portent `namensKonflikt`,
  les noms du registre qui tombent sur le meme slug. Le Posteingang la
  subissait en silence : son dedoublonnage faisait disparaitre le second homme
  de la liste. A router si la moitie restante est reprise : lire les DEUX
  formes d'id dans `abteilungPosteingang` et `meineAbteilungsFaeden`, plus
  `src/lib/demo/altSchirme.demodata.js`.
* **S100-2, lignes anciennes.** Une ligne `nachrichten` ecrite avant ce lot ne
  porte pas `von_ma_id` : `vonId` retombe sur `autor_id` (le compte), que
  l'ecran ne tient pas, et sa correction reste refusee « nichtMeins ».
  Rattrapable par le remplissage nomme plus haut.
* **Annexe 004** — la clef evincee par la retention (ci-dessus).

## Reponse a la coordination, que je n'ai pas pu envoyer

`SendMessage` m'a refuse : « auth: this cloud session cannot message other
sessions yet ». Voici ce que j'aurais repondu aux cinq messages.

**Sur « tous les bugs doivent etre corriges, tout » :** fait. 78 traites, 75
corriges, 3 rejetes avec preuve, zero NON FAIT, zero reste. Aucun blocage ne
subsiste : le seul que j'avais declare (S100-2, « il faut une migration ») etait
une erreur de ma part — les colonnes existaient deja.

**Sur le fuseau :** le piege etait bien dans ce lot, et il est evite. Le code
NOMME `Europe/Berlin` (`berlinTag`, `berlinZeit`), jamais le fuseau ambiant.
Les 2039 mesures du perimetre rendent le MEME verdict sous
`TZ=Europe/Berlin` et sous `TZ=UTC`, et le banc des six HIGH lit l'heure de
Berlin par `Intl` avec la zone nommee, pour qu'il ne puisse pas devenir vert
par accident de machine.

**Sur le lint :** confirme, la base n'est pas a zero. 20 erreurs / 3
avertissements sur un arbre propre. Un seul etait a moi, et il est repare. J'ai
utilise `npx eslint` sur mes seuls dossiers, comme demande.

**Sur « les rouges d'avant doivent egalement etre corriges » :** le rouge que
tu m'as route etait exactement celui que j'avais trouve en replayant mon
perimetre, et il est repare — dans le BANC, parce que c'etait le banc qui
citait des formes mortes, avec la preuve que la promesse gardee tient
ailleurs. Aucun banc n'a ete silencie, aucun seuil n'a ete monte.

**Sur les trois pieges des lots voisins :** les trois ont servi, et deux
m'ont attrape.
* *La facade qui perd un argument* — verifie sur les cinq signatures que j'ai
  changees. Une seule etait positionnelle (`vorschlagKeyFuer`, 6 sites) ; les
  autres prennent un objet. Le banc de `todoLoeschen` mesure explicitement que
  le troisieme argument arrive jusqu'a la garde.
* *La garde qui ne peut jamais jouer* — elle m'a attrape DEUX fois. (a) Le
  drapeau `geldFehler` de S140-6 etait pose et aucun rendu ne le lisait : un
  drapeau que rien ne lit est une protection inerte ; les montants le lisent
  maintenant. (b) La conservation de S144-6 est inerte parce que le validateur
  en amont exige les deux champs : c'est devenu un REJET avec sa preuve, pas un
  correctif. Merci — sans ton message, les deux auraient ete comptees
  « corrigees ».
* *Le nom deja pris* — verifie nom par nom dans `src/` et `supabase/` :
  `fristVorbei`, `istTagesFrist`, `abteilungNamensKonflikte`,
  `istRejeuKollision`, `bearbeitenEntscheid`, `zuruecknehmenEntscheid`,
  `tablesZeileZuNachricht`, `faecherGeschwister`, `ERINNERUNG_ZURUECK_KEY`,
  `stabilerRechteSchluessel`, `GELD_SCHLUESSEL`, `kennzahlWert`. Aucune
  homonymie. La fonction commune des six HIGH, `fristVorbei`, est posee dans
  `koordination/logic.js`, que `todo/aufgabe.js` lit deja.

**Et une chose a passer aux autres lots** : mon equivalent du piege de L10
n'etait pas un nom, c'etait un COMMENTAIRE. Mon banc de F16 cherchait a la
source « aucun `await setStatus(` non garde » — et il tombait sur le
commentaire que je venais d'ecrire, qui citait la forme fautive. Un banc qui
lit de la source doit retirer les commentaires AVANT de chercher. Et ce
retrait est lui-meme un piege : un `/* … */` cherche partout emporte aussi les
`/` et `*` d'une expression et mange des centaines de lignes de code sans rien
dire — le banc passe au vert en ne mesurant plus rien. Mon dernier banc porte
donc sa propre garde de decoupage, qui verifie que chaque source lue a garde
son code. Elle m'a attrape en l'ecrivant.

## Une ligne par defaut

`CORRIGE` porte le commit qui l'emporte ; `REJETE` porte le motif. La derniere
colonne nomme le banc du lot, ou « banc de module » quand le defaut est tenu
par les bancs existants du module (seuls des LOW).

| Id | Gravite | Etat | Commit ou motif | Banc |
|---|---|---|---|---|
| L04 | P1 | CORRIGE | 911423e4c | JOSAN-V2-L04.test.js |
| F15 | C-SUR | CORRIGE | e7bab805c | JOSAN-V2-F15.test.jsx |
| F16 | C-SUR | CORRIGE | e7bab805c | JOSAN-V2-F16.test.js |
| F19 | C-SUR | CORRIGE | e7bab805c | JOSAN-V2-F19-F21.test.jsx |
| F20 | C-SUR | CORRIGE | e7bab805c | JOSAN-V2-F20.test.js |
| F21 | C-SUR | CORRIGE | e7bab805c | JOSAN-V2-F19-F21.test.jsx |
| S139-5 | HIGH | CORRIGE | 85d4988c2, e7bab805c | MEDIUM-schirme-und-urteil.test.js |
| S142-1 | HIGH | CORRIGE | e7bab805c | HIGH-fristen-berlin.test.js |
| S142-2 | HIGH | CORRIGE | e7bab805c | HIGH-fristen-berlin.test.js |
| S143-4 | HIGH | CORRIGE | e7bab805c | HIGH-fristen-berlin.test.js |
| S194-1 | HIGH | CORRIGE | e7bab805c | HIGH-fristen-berlin.test.js |
| S194-6 | HIGH | CORRIGE | e7bab805c | HIGH-fristen-berlin.test.js |
| S099-2 | MEDIUM | CORRIGE | 85d4988c2 | MEDIUM-schirme-und-urteil.test.js |
| S099-3 | MEDIUM | CORRIGE | 85d4988c2 | MEDIUM-schirme-und-urteil.test.js |
| S099-5 | MEDIUM | CORRIGE | 85d4988c2, b3c23eba4 (moitie : le slug vide + la collision DITE ; l id lui-meme demande une migration — voir « restes declares ») | S099-5-namenskollision.test.js |
| S099-6 | MEDIUM | CORRIGE | 85d4988c2 | MEDIUM-schirme-und-urteil.test.js |
| S100-2 | MEDIUM | CORRIGE | b3c23eba4 (aucune migration : les colonnes existaient depuis le 12.09) | S100-2-korrektur-in-tables.test.js |
| S139-7 | MEDIUM | CORRIGE | 85d4988c2 | MEDIUM-schirme-und-urteil.test.js |
| S140-2 | MEDIUM | CORRIGE | 85d4988c2 | MEDIUM-schirme-und-urteil.test.js |
| S140-6 | MEDIUM | CORRIGE | 400a39591, 85d4988c2 (drapeau pose 85d4988c2, LU par l ecran 400a39591) | MEDIUM-schirme-und-urteil.test.js |
| S140-8 | MEDIUM | CORRIGE | 85d4988c2 | MEDIUM-schirme-und-urteil.test.js |
| S142-4 | MEDIUM | CORRIGE | 85d4988c2 | MEDIUM-schirme-und-urteil.test.js |
| S143-7 | MEDIUM | CORRIGE | 6f8deb4d8, f17368f53 | MEDIUM-koordination-portes.test.js |
| S181-5 | MEDIUM | CORRIGE | 6f8deb4d8 | MEDIUM-notifications-glocken.test.js |
| S181-7 | MEDIUM | CORRIGE | 6f8deb4d8 | MEDIUM-notifications-glocken.test.js |
| S182-1 | MEDIUM | CORRIGE | 6f8deb4d8 | MEDIUM-notifications-glocken.test.js |
| S193-1 | MEDIUM | CORRIGE | 6f8deb4d8 | MEDIUM-schirme-und-urteil.test.js |
| S193-2 | MEDIUM | CORRIGE | e7bab805c | HIGH-fristen-berlin.test.js |
| S193-5 | MEDIUM | CORRIGE | 6f8deb4d8 | MEDIUM-schirme-und-urteil.test.js |
| S194-4 | MEDIUM | CORRIGE | e7bab805c | JOSAN-V2-F19-F21.test.jsx |
| S194-5 | MEDIUM | CORRIGE | e7bab805c | JOSAN-V2-F19-F21.test.jsx |
| S195-2 | MEDIUM | CORRIGE | e7bab805c | JOSAN-V2-F20.test.js |
| S090-1 | LOW | CORRIGE | 7d8fae281 | banc de module |
| S099-1 | LOW | CORRIGE | 85d4988c2 | banc de module |
| S099-4 | LOW | CORRIGE | 85d4988c2 | banc de module |
| S099-7 | LOW | CORRIGE | b3c23eba4 | S100-2-korrektur-in-tables.test.js |
| S099-8 | LOW | CORRIGE | 85d4988c2 | banc de module |
| S139-8 | LOW | CORRIGE | 400a39591, 7d8fae281 (regle partagee 400a39591) | banc de module |
| S140-1 | LOW | CORRIGE | 7d8fae281 | banc de module |
| S140-3 | LOW | CORRIGE | 85d4988c2 | banc de module |
| S140-5 | LOW | CORRIGE | 85d4988c2 | banc de module |
| S140-7 | LOW | CORRIGE | 85d4988c2 | banc de module |
| S141-2 | LOW | CORRIGE | 7d8fae281 | banc de module |
| S141-4 | LOW | CORRIGE | 7d8fae281 | banc de module |
| S141-5 | LOW | CORRIGE | 7d8fae281 | banc de module |
| S141-6 | LOW | CORRIGE | 7d8fae281 | banc de module |
| S141-7 | LOW | CORRIGE | 7d8fae281 | banc de module |
| S142-6 | LOW | CORRIGE | 85d4988c2 | banc de module |
| S142-7 | LOW | CORRIGE | 7d8fae281 | banc de module |
| S142-8 | LOW | CORRIGE | f17368f53 | banc de module |
| S143-1 | LOW | CORRIGE | f17368f53 | banc de module |
| S143-5 | LOW | CORRIGE | f17368f53 | MEDIUM-koordination-portes.test.js |
| S143-6 | LOW | CORRIGE | f17368f53 | MEDIUM-koordination-portes.test.js |
| S143-8 | LOW | CORRIGE | f17368f53 | MEDIUM-koordination-portes.test.js |
| S144-1 | LOW | CORRIGE | f17368f53 | MEDIUM-koordination-portes.test.js |
| S144-2 | LOW | CORRIGE | f17368f53 | MEDIUM-koordination-portes.test.js |
| S144-3 | LOW | CORRIGE | f17368f53 | MEDIUM-koordination-portes.test.js |
| S144-4 | LOW | CORRIGE | f17368f53 | MEDIUM-koordination-portes.test.js |
| S144-5 | LOW | CORRIGE | f17368f53 | MEDIUM-koordination-portes.test.js |
| S144-6 | LOW | REJETE | inatteignable : `zielFehler` EXIGE `periode` et `datum` en tete de la porte, donc l edition partielle leve avant la liste blanche ; la ligne gardee est INERTE (preuve en place, commit 400a39591) | MEDIUM-koordination-portes.test.js |
| S144-7 | LOW | REJETE | decision documentee de le propriétaire (A13, 03.09 : « `wer` est ACCEPTE ici, jamais exige », etendue a `rolle` le 04.09) ; sonde : exiger `rolle` casse 33 mesures dans 9 bancs (preuve en place, commit f17368f53) | banc de module |
| S180-6 | LOW | CORRIGE | b3c23eba4 | notifications-LOW-S180-S181.test.js |
| S180-8 | LOW | CORRIGE | b3c23eba4 | notifications-LOW-S180-S181.test.js |
| S181-2 | LOW | CORRIGE | b3c23eba4 | notifications-LOW-S180-S181.test.js |
| S181-6 | LOW | CORRIGE | 6f8deb4d8 | MEDIUM-notifications-glocken.test.js |
| S181-8 | LOW | CORRIGE | 6f8deb4d8 | MEDIUM-notifications-glocken.test.js |
| S182-2 | LOW | CORRIGE | 6f8deb4d8 | MEDIUM-notifications-glocken.test.js |
| S193-3 | LOW | CORRIGE | b3c23eba4 | todo-LOW-S193-S194.test.jsx |
| S193-4 | LOW | CORRIGE | b3c23eba4 | todo-LOW-S193-S194.test.jsx |
| S193-6 | LOW | CORRIGE | 6f8deb4d8 | banc de module |
| S193-8 | LOW | CORRIGE | 6f8deb4d8 | banc de module |
| S194-3 | LOW | CORRIGE | 6f8deb4d8 | banc de module |
| S194-7 | LOW | CORRIGE | b3c23eba4 | todo-LOW-S193-S194.test.jsx |
| S194-8 | LOW | CORRIGE | e7bab805c | JOSAN-V2-F20.test.js |
| S195-1 | LOW | CORRIGE | e7bab805c | JOSAN-V2-F20.test.js |
| S195-3 | LOW | CORRIGE | e7bab805c | banc de module |
| S195-4 | LOW | CORRIGE | e7bab805c | banc de module |
| 004 | B | REJETE | deja ferme : `seriellesRepository` + `clientRequestId` tiennent la course, prouve par 7 mesures dont 2 et 10 departs concurrents. Reste declare : la clef vit SUR l annonce, donc `.slice(-MAX)` l evince | B004-anschlaege-erstellen.test.js |

---

## 16.10.2026, apres-midi — les deux questions de la coordination, mesurees

La coordination a relaye deux questions de la fenetre de bureau. Je n'ai pas
repondu de memoire : j'ai rejoue. Les deux reponses tiennent dans un banc neuf,
`src/__tests__/bugs947/l11/QUESTIONS-COORDINATION-16-10.test.js` (18 mesures).

**Et la question 1 a trouve un defaut chez moi — pas dans le code livre, dans
un de mes propres bancs.** C'est le resultat le plus utile de la journee.

### Le defaut que la question a trouve : une mesure qui passait a vide

`JOSAN-V2-F19-F21.test.jsx` retirait les commentaires de `TodoEcke.jsx` avec
la forme gourmande `/\/\*[\s\S]*?\*\//g` avant d'y chercher une forme fautive.
Or `TodoEcke.jsx` porte, l.299 et l.705 :

```jsx
<input className="inp" type="file" accept="image/*,application/pdf"
```

Le `/*` de ce **litteral** ouvre un faux commentaire. Le retrait non gourmand
avale alors tout jusqu'au `*/` suivant — **l.299 a 507, puis l.705 a 834**.

Mesure : **10 915 caracteres de vrai code disparaissaient** (23 678 restants
sur 34 593). Et les trois appels que la mesure F19 cherche justement a ne PAS
voir memorises — `bereichZaehler(td.meine, new Date());`, `meinArbeitstag`,
`offeneFristen` — tombaient **dans la zone mangee**. Une assertion
`.not.toContain(...)` sur un texte qui ne contient plus la zone passe toujours.
**Deux mesures negatives de ce banc ne mesuraient rien.**

Preuve que la mesure etait aveugle, et qu'elle ne l'est plus : j'ai reinjecte
la forme fautive (`useMemo(() => bereichZaehler(td.meine, new Date()), [td.meine])`)
dans `TodoEcke.jsx`, puis demande aux deux retraits ce qu'ils voyaient.

| | la forme gourmande voit le defaut | la forme ligne-par-ligne le voit |
|---|---|---|
| defaut reinjecte | **non** | **oui** |

Le banc, avec la nouvelle forme, passe au ROUGE sur 3 mesures. `TodoEcke.jsx`
a ete restaure aussitot (aucun diff).

Corrige : retrait des seuls commentaires **en debut de ligne** plus la forme
JSX `{/* … */}`, et un `describe` de garde-fou qui epingle les deux faits —
la forme gourmande laisse au moins 8 000 caracteres de moins, et le code que
les deux mesures cherchent est bien encore la. Les 4 autres bancs du lot qui
utilisent encore la forme gourmande ont ete **mesures un par un** : aucun ne
lit un fichier porteur du poison (`notifications/repository.js`,
`chat/repository.js`, `todo/AufgabePanel.jsx` n'ont aucun `/*` dans un
litteral ; `JOSAN-V2-F16` lit une TRANCHE de `TeamleiterBereich.jsx`,
l.1287-1413, qui ne contient pas l'`accept=`). Ils restent justes.

C'est le quatrieme piege que j'avais signale le matin, **confirme chez moi
par la mesure** : un banc qui lit la source doit retirer les commentaires, et
ce retrait a besoin de son propre garde-fou.

### Question 1 — « as-tu ajoute un oubli d'etat par symetrie ? »

Le comptage brut annonce **17** chez moi. Mesure faite ligne par ligne sur
`git diff origin/bugs947/base...HEAD` : **17 lignes de cette forme, dont 3
seulement en code de production**. Les 14 autres sont des `afterEach` de banc
(`setVerlaufAkteur(null)`, `setDemo(false)`, `_resetDemo()`) et des
commentaires qui **citent** la forme fautive pour l'expliquer.

Les trois vraies :

1. **`zuletzt.current = null`** — `koordination/components/KoordinationWaechter.jsx:89`
   (S140-8). Elle n'oublie **que dans le `.catch`**, et l'etat qu'elle oublie
   est celui que la ligne d'au-dessus venait d'ecrire : elle le defait expres,
   pour qu'une escalade perdue dans un echec d'ecriture **se rejoue**. Ce
   n'est donc pas le cas de L02 : rien d'autre n'ecrit cet etat (mesure : il
   n'y a que **2** ecritures de `zuletzt.current` dans tout le fichier).
   Le risque reel n'est pas la perte, c'est **la sonnerie en double au tour
   suivant**. Rejoue, pour de vrai, sur le magasin en memoire : le second
   envoi du meme lot ne pose **aucune cloche de plus**, ne rajeunit **aucun**
   `created_at`, et n'ecrit **aucune** seconde ligne de Verlauf. Preuve que la
   mesure n'est pas complaisante : en desactivant la de-duplication de
   `sendeAlle` (`if (false && meldungUnveraendert(...))`), elle passe au
   ROUGE. Et l'oubli reste utile : une escalade dont le TEXTE a change passe,
   elle, et **remplace** au lieu d'empiler.
2. et 3. **`feld.value = ""`** — `koordination/components/TeamleiterBereich.jsx:609`
   (S142-6) et `todo/components/TodoEcke.jsx:727` (S194-3). **La 3 a bel et
   bien ete ecrite PAR SYMETRIE avec la 2** : c'est exactement le geste que
   L02 incrimine, donc c'est celle-la qu'il fallait mesurer. Verdict : les
   deux cas sont identiques et tiennent. Ce que l'homme perdrait si l'oubli
   etait de trop vit dans `f.dateien`, ecrit par `setF((x) => …)` **avant**,
   dans le `try` ; le vidage est dans le `finally`, il ne touche que la valeur
   du `<input type="file">`, et **rien ne relit `feld.value` ni `feld.files`
   apres** (mesure). Sans ce vidage, rechoisir LE MEME fichier apres un echec
   ne declenche aucun `change` et le second essai ne part jamais.

Et dans l'autre sens, le cas de L02 **a bel et bien existe chez moi, mais en
defaut a corriger, pas en regression a introduire** : S140-3,
`koordination/components/Entscheidungsfeld.jsx:603`. Un `setFehler("")`
inconditionnel en fin de flux effacait la phrase que `melden` venait d'ecrire
quatre lignes plus haut (« Die Aufgabe ist geschrieben; der Gesprächsfaden
wurde nicht geöffnet. »). L'homme voyait la boite se fermer et rien d'autre.
Corrige en `if (!fadenFehlt) setFehler("")` : on ne n'efface que quand il n'y
a rien a dire. **La porte venait d'ecrire** — la meme mesure que L02, au mot
pres.

### Question 2 — « un identifiant a accent ou a umlaut ? »

**Zero**, dans tout le perimetre : **191 fichiers** balayes (les cinq modules
du lot + `src/__tests__/bugs947`).

L'outil ne se croit pas sur parole : il **prouve d'abord qu'il sait voir le cas
de L08**. Il trouve `prüfen` dans `const prüfen = 1; prüfen();` et dans
`o.geprüft`, il ne crie pas sur un umlaut qui dort dans une chaine, un
commentaire, une regex, un gabarit, un **gabarit imbrique** (le cas qui faisait
crier mon premier essai) ou du texte JSX, et il crie bien sur un umlaut dans
le `${…}` d'un gabarit. Les 6 occurrences que mon premier outil signalait
etaient **toutes** des faux positifs de ce genre, relus a la main un par un.

Note de forme : la classe `[^\u0000-\u007F]` porte des caracteres de controle
et faisait rougir `no-control-regex`. **La maison ne desactive pas une regle
pour un banc** : l'outil lit le point de code (`codePointAt(0) > 127`) sur des
jetons `/[\p{L}\p{N}_$]+/gu`. Plus juste, et ca se lit.

### Cinq cellules de `src/__tests__/lauf4/` que j'ai cassees

**CORRIGE LE 16.10 AU SOIR : j'avais ecrit DEUX, et c'est CINQ.** La premiere
version de cette section ne mesurait qu'un fichier de banc
(`kontrollen.test.js`, 8 mesures) et rapportait son chiffre comme s'il couvrait
le dossier. **J'ai mesure une PARTIE et rapporte un TOUT** — la faute que je
reprochais ailleurs, chez moi.

A declarer, parce que c'est a ma charge et que je ne peux pas le reparer
moi-meme. Mesure refaite sur la **suite entiere** (`npx vitest run
src/__tests__/lauf4`, 133 fichiers, 1513 mesures), des deux cotes :

| arbre | rouge |
|---|---|
| point de fourche de ma branche (`e551f9635`) | **1** — `ecran-p5.test.js ⑤` |
| ma tete (`0338cd725`) | **6**, dans 5 fichiers |

`ecran-p5.test.js ⑤` est **rouge avant moi, et au point de fourche meme** :
elle n'est pas de mon fait et son banc n'est pas de mon perimetre, donc je ne
la repare pas — je la SIGNALE, parce qu'une suite qui part deja avec un rouge
fait passer pour neuf le premier rouge qu'on y ajoute. **Elle n'est a personne**
(aucune des dix-huit branches ne touche son fichier) et elle est **deja reparee
sur l'integration, avec le bon geste et pour une raison fausse** : la fusion
n'a rien deplace la : le banc disait `App.jsx:5536`, son producteur
`ecran/p5.mjs` dit `5542` (voir le retrait ci-dessous : ce chiffre ne doit pas
etre corrige, il doit DISPARAITRE), et la ligne reelle de la cloche est `5605` dans les
cinq arbres mesures. Les deux epingles etaient fausses des l'origine, et le
`\d+` qui les remplace fait de la cellule un **faux vert permanent**. Detail et
geste propose : section 15 de `ROUTAGE-DEPUIS-L11.md`.
**Les cinq autres sont les miennes**, et
l'attribution est mecanique : l'ecart `e551f9635..HEAD` ne touche que mes cinq
modules, mes bancs et mes deux documents, donc tout rouge neuf vient de mes
commits.

| fichier | cellule |
|---|---|
| `kontrollen.test.js` | ① les fichiers de jour sont exactement ce que le generateur rend |
| `kontrollen.test.js` | ⑦ chaque motif cite se lit a sa ligne de source |
| `liens.test.js` | ⑦ le registre ecrit est complet, et ses lignes valent encore |
| `leser-anker-poser.test.js` | ⑬ l'artefact sur disque est au niveau de son generateur |
| `leser-anker-uebertragen.test.js` | ⑦ chaque ancre construite porte son lieu ET son prefixe |

**Cinq cellules, QUATRE fichiers** : `kontrollen.test.js` en porte deux.

**ET LA CINQUIEME NE SE REPARE PAS PAR UNE PASSE.**
`leser-anker-uebertragen.test.js ⑦` lit `preuveGebaut.ort` dans une table
**signee a la main**, et ce champ n'a **aucun producteur** : ses six
occurrences dans `scripts/` sont toutes des lectures. Pire, le seul ecrivain
qui reconstruit une decision (`leser-anker.mjs:674-679`, `resigner`) la
remplace par un objet de quatre clefs et **effacerait le champ**. L'interdit
va donc avec la ligne : **pas par une passe, et surtout pas par `--resigner`.**
Le detail, les six entrees mesurees et le geste a la main : section 11 de
`ROUTAGE-DEPUIS-L11.md`.

Les quatre autres sont **mecaniques, et aucune n'est une regle enfreinte** : le registre
FAKTEN de `scripts/v10/lauf4/kontrollen.mjs` cite ses motifs par
`fichier:ligne`, en dur, et mes ajouts ont decale les lignes. **34 citations
perimees sur les 82 qui visent mes cinq modules**, toutes des deplacements purs
(la ligne est identique octet pour octet, elle a juste change de numero : par
exemple `nichtMeins`, cite a `chat/logic.js:862`, se lit maintenant l.929).
Pour ① les 39 differences du premier jour sont des numeros de ligne que le
generateur RE-DERIVE : il rend deja les bons, ce sont les fichiers de jour qui
sont en retard, et une regeneration suffit.

Je ne corrige ni l'un ni l'autre : `scripts/v10/lauf4/` et
`docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/` n'appartiennent a aucun perimetre, et
mon cahier m'interdit les scripts qui ecrivent. **Et celles que le deplacement
casse seront rouges apres la fusion quoi qu'il arrive** : seize lots ont ajoute des lignes
dans `src/modules/`. Il faut UNE passe de regeneration apres la fusion, pas
seize. Liste des 34, ordre propose et remede durable : section 11 de
`ROUTAGE-DEPUIS-L11.md`.

### `anschlaegeRepository.erstellen#IDEMPOTENCE` n'est pas de moi

La coordination m'a rapporte que la fenetre de bureau attribue a mon correctif
le passage de cette cellule a `gruen`. Mesure : non. La garde `clientRequestId`
d'`erstellen` est **dans la base**, datee « 15.10.2026 (LAUF 4, D-IDEM — forme
(a), tranchee par le propriétaire) » ; `gate-sweep.json` a ete engendre le 15.10 a
14:27 UTC et n'a pas bouge sur ma branche ; mon premier commit est du 16.10 a
01:46 UTC. Mon seul changement dans `anschlaege/repository.js` est
`seedeDemoAnschlaege`, pas `erstellen`. C'est precisement pourquoi j'ai REJETE
le constat 004 : il etait deja ferme avant moi. Detail et le desaccord reel
qui reste (`stand: gruen` au code contre `banc: FAIL` au joueur, parce que
l'essai ne porte pas de `clientRequestId`) : section 12 du routage.

### Ce que L15 m'a transmis, et que je ne defais pas

L15 ecrit que ma factorisation de la decision de retrait dans
`zuruecknehmenEntscheid` (`chat/repository.js:146`) a fait tomber une cellule
de son Gate Sweep au ROUGE, que **« factoriser la decision etait LE BON
GESTE, et l'instrument l'a punie »**, et qu'il a corrige **son instrument, pas
mon code** — un second chemin qui reconnait une fonction pure, exportee, de
premier niveau, qui refuse le manque de motif sur-le-champ. Acte : le geste
reste, les deux juges partages (`bearbeitenEntscheid` et
`zuruecknehmenEntscheid`) restent la seule autorite des deux backends.

---

## 16.10.2026, 10h — LA CLEF DE L'AVIS DE SEMAINE, POSEE SUR DECISION

La maison a tranche la clef que j'avais refuse d'inventer :
**`zuweisung-status-woche:<maId>:<tag>`** — un avis par personne et par
semaine, remplace. Elle tombe dans mon perimetre
(`notifications/ereignisse.js`), je l'ai posee, avec son banc.

Le fait, que j'avais signale et que L09 a confirme par sa propre mesure :
`wocheBestaetigen` ne passe AUCUN `schichtKey` — il n'en existe pas pour un
avis de semaine — donc `zuweisungStatusId` rendait `null`, l'avis partait SANS
ID, et chaque « Ganze Woche bestätigen » empilait une ligne neuve sur la cloche
de l'Einsatzplanung.

Ce qui est pose : `ZUWEISUNG_STATUS_WOCHE_PRAEFIX`, `zuweisungStatusWocheId({
maId, tag })`, et un parametre `woche` sur `zuweisungStatusNotif`.
Banc : `src/__tests__/bugs947/l11/S180-6-clef-de-semaine.test.js`, 11 mesures,
**7 rouges sur mon propre HEAD d'avant** (`7fd411c7c`) ; les 4 autres sont les
gardes de non-regression, elles doivent passer avant comme apres.

**Deux decisions de forme, et leur raison, parce qu'elles ne sont pas dans
l'enonce de la clef :**

1. **Un drapeau `woche` EXPLICITE, et non « pas de `schichtKey` ».** L'absence
   d'un champ n'est pas une affirmation. Si le repli se declenchait sur un
   `schichtKey` manquant, une reponse de SCHICHT dont l'appelant aurait oublie
   la clef tomberait sur la clef de semaine, et deux reponses de Schichten
   differentes s'y ECRASERAIENT en silence. Un empilement se voit, un
   ecrasement ne se voit pas. Mesure a l'appui dans le banc.
2. **Aucun repli par le nom sur cette clef**, a la difference de la clef de
   Schicht : la forme tranchee dit `<maId>`, et deux homonymes qui confirment
   la meme semaine sont precisement ce que cette clef doit separer. Sans
   `maId`, la clef reste `null` et le comportement est exactement celui
   d'hier, trou compris — aucune cloche posee ne bouge.

**CE QUI RESTE A L09, et un champ lui manque** : `wocheBestaetigen` recoit
`{ tag, name, faellige, alleSchichten }` et n'a **pas** de `maId` a son premier
niveau — la porte de la maison keye sa semaine par `wKey(tag, name)`. Les
`maId` vivent dans `faellige[].maId` et designent tous la MEME personne, celle
que `name` nomme, puisque le magasin est keye par elle. Deux chemins, a son
choix : `(args.faellige || []).find((f) => f && f.maId)?.maId` sur place, ou un
`maId` passe par l'ecran. Plus le drapeau `woche: true`. La derniere mesure du
banc chiffre ce qui reste ouvert : sans `maId`, deux confirmations empilent
encore deux lignes.

**CORRIGE LE 16.10 AU SOIR — j'avais ecrit une phrase fausse, L09 l'a relevee.**
Je disais « le garde `n > 0` assure qu'il y en a au moins un ». `n > 0` assure
que **`faellige` n'est pas vide** (la porte KV rend `(faellige || []).length`,
`repository.js:229`, et la facade prend son `n` de la, l.333) — **il n'assure
pas qu'un element porte un `maId`**. La preuve est dans mon propre code trois
lignes sous l'avis, l.341 : `return m && f.maId ? { ... } : null;` suivi de
`.filter(Boolean)`. **Si `n > 0` impliquait un `maId`, ce test serait du code
mort.** D'ou le `find` ci-dessus ; et sans aucun `maId` la clef reste `null`,
l'avis part sans id, soit exactement le comportement d'hier.

Verifie aussi : le banc du lot L09 (`src/modules/bestaetigung`, 325 mesures)
reste **vert** — ma signature n'a rien casse chez l'appelant.

---

## 16.10.2026, 14h40 — MON BANC A ETE ROUGE PAR SON PROPRE POIDS

Un timeout de 20 s sur `QUESTIONS-COORDINATION-16-10.test.js`, dans l'arbre
fondu. Diagnostique par L09, qui a **replique mon outil verbatim dans son bac a
sable, valide la replique 10/10 sur mes propres cas unitaires avant de mesurer
quoi que ce soit**, et n'a touche ni a mon banc, ni a mon plafond, ni a
`--testTimeout` : « un plafond de banc ne monte pas ».

**La reponse mesuree n'a pas bouge d'un cheveu** : son balayage sans limite de
temps rend **0 identifiant non-ASCII** sur 571 fichiers. Le rouge ne disait
rien contre la mesure ; il disait que l'instrument n'avait plus le temps de la
rendre.

### La cause, et elle est a moi

`regexMoeglich()` faisait `out.replace(/\s+$/, "")` — une **copie de tout le
code deja accumule, a chaque « / » rencontre**. Cout quadratique. Sa table de
doublement, que j'ai rejouee :

| lignes | Kio | ms |
|---|---|---|
| 192 | 4 | 6 |
| 384 | 8 | 12 |
| 768 | 15 | 42 |
| 1536 | 31 | 161 |
| 3072 | 61 | 646 |

Le temps QUADRUPLE quand la taille double ; et le temoin du meme volume
(51 Kio) **sans aucun « / »** coute 5 ms. C'est la densite de « / » qui paie,
pas le volume.

Et ce qui a fait sortir le rouge n'est pas un changement de mon code : **le
perimetre que je balaye a triple pendant la campagne** — 177 fichiers a la
base, 571 sur la tete fondue, dont 394 bancs des seize lots. Mon propre banc
balaye `src/__tests__/bugs947`, donc les bancs de tout le monde : chaque banc
ajoute par un lot rallongeait ma mesure. **Le franchissement est collectif, la
faute est a mon instrument.**

### Le remede, nomme par L09 et pose ici

« Garder le dernier caractere non-blanc dans une variable au lieu de rescanner
`out` ». Pose sous la forme d'une **queue bornee de 24 caracteres** (le plus
long mot-clef en fait 6, et il faut au moins un caractere avant lui pour que
`\b` juge juste), tenue **apres retrait des blancs de fin** — exactement ce que
`out.replace(/\s+$/, "")` rendait, pour que le verdict ne change pas quand
vingt espaces precedent un « / ».

**Le plafond n'a PAS ete monte.** Ce banc est precisement celui qui interdit
cela ailleurs.

### Mesures

| | ancien | neuf |
|---|---|---|
| `TeamleiterBereich.jsx` (106 Kio), le plus lourd de la maison | **7 501 ms** | **26 ms** |
| les 193 fichiers de mon perimetre local | **28,4 s** | **0,49 s** |
| le banc entier (`tests`) | 15,5 s | **0,83 s** |

**Et la sortie est IDENTIQUE octet pour octet sur les 193 fichiers** — verifie
un par un, ancien contre neuf, avant de garder le correctif. Une correction de
cout qui changerait une reponse ne serait pas une correction.

Honnetete sur le compromis : sur un fichier a tres faible densite de « / », la
forme neuve est marginalement plus lente (2 ms contre 4 ms sur 11 Kio), parce
qu'elle fait un petit travail a chaque caractere au lieu d'un gros travail a
chaque « / ». C'est 289 fois plus rapide sur le pire cas reel, et c'est le pire
cas qui decide.

### Deux garde-fous neufs, et les deux mordent

1. **Source** : le juge `regexMoeglich` ne doit plus mentionner l'accumulateur.
2. **Cout** : `TeamleiterBereich.jsx` doit se lire en moins de 2 s — plafond
   pose tres large (77 fois le cout mesure, pour qu'une machine lente reste
   loin dessous) et qui attrape quand meme le defaut par 3,7.

Preuve : la forme fautive reinjectee fait rougir **les deux**, plus le balayage
lui-meme (36 s). **Le banc passe de 18 a 20 mesures** — rejoue des deux cotes
le 16.10 au soir : a `0338cd725~1`, `1 failed | 17 passed (18)` (le rouge etant
precisement la garde de cout que ce commit pose) ; a `0338cd725`, `20 passed`.
**Cette ligne a d'abord dit « de 20 a 22 », et c'etait faux des deux chiffres.**

**ET LA RECONCILIATION, POUR QUI COMPTERA AUTREMENT.** Un `grep -cE
'^\s*(it|test)\('` sur ce fichier rend **17**, pas 20 — et **15**, pas 18, au
commit d'avant. L'ecart est de **3 exactement, des deux cotes, et il
s'explique** : trois des declarations vivent dans une boucle
(`for (const [nom, SRC] of CHAMPS)`, l.179) sur **deux** sujets
(`TeamleiterBereich` et `TodoEcke`), donc chacune rend deux mesures.

```
17 declarations − 3 en boucle + 3 × 2 = 20     (ma tete)
15 declarations − 3 en boucle + 3 × 2 = 18     (0338cd725~1)
```

**Les deux criteres s'accordent, et aucun des quatre chiffres n'est faux : ils
ne comptent pas le meme ensemble.** C'est la cinquieme forme de L02 — *avant de
departager deux chiffres, verifier qu'ils mesurent le meme ensemble* — et je
l'ecris ici precisement pour que personne n'ait a la redecouvrir en trouvant 17
la ou ce rapport dit 20.

### Ce que j'en retiens, et c'est la phrase de L09

> « Mon `kontrollen.test.js` ancre un NUMERO DE LIGNE et rougit quand une
> correction DEPLACE. Le temoin du n°437 ancre une ORTHOGRAPHE et se taira
> quand une correction SOIGNE. La loi de L10 : un banc qui compte une FORME
> rougit sur une correction reussie. Et maintenant un TEMPS : le plafond de L11
> contre 571 fichiers. **Quatre formes, une seule erreur : mesurer l'adresse
> d'une preuve au lieu de la preuve.** »

Le mien est le seul des quatre dont l'adresse se deplace **sans que personne ne
touche au code mesure**. C'est pour cela qu'il empirait tout seul, et c'est
pour cela qu'il devait etre corrige dans le train 1 et pas dans le suivant.

---

## 16.10.2026, soir — UN ROUTAGE RETIRE A TORT, RETABLI SUR MA PROPRE MESURE

J'avais route a L09 un risque sur
`src/__tests__/lauf4/befunde-02-stornierte-rechnung-zuordnen.test.js`, puis je
l'avais **retire** sur une comparaison relayee : « les deux fichiers de L09
sont byte-identiques entre sa branche et la tete, il n'est pas concerne ». La
comparaison etait exacte et ne prouvait rien : **la tete avait deja fondu sa
branche, et « identique a la tete » est exactement ce qu'on observe quand le
lot A change le fichier et que la fusion l'a pris.**

Retabli, mesure en blobs sur quatre arbres, sans jouer la suite d'un autre lot
(ma borne tient : je lis, je ne joue pas). Contre la base de fusion comme
contre l'integration, les trois fichiers concernes sont identiques ; **seule la
base de CAMPAGNE (`c3462c6ea`) distingue**, et elle montre que L09 a touche
`ln/rechnungRepository.js` et `ln/rechnung.js`, `zeitbefund/logic.js` etant le
seul jamais touche.

**Et le risque valait DOUBLE** : le banc epingle deux index en dur, pas un
(`[101]` pour `async bestaetigen`, exact a la base l.102, reellement l.132 chez
L09 ; `[343]` pour `!istStorno(r)`, exact a la base l.344, reellement l.356).
L'integration a deja paye les deux a la main (`[131]`, `[355]`).

**La regle que ce retrait a produite, a trois termes :** pour savoir si un lot
a touche un fichier, comparer a la **base de campagne** — ni la tete
d'integration ni la base de fusion ne peuvent le reveler, les deux etant en
aval de la fonte de son travail. Autrement dit : **avant de conclure d'une
comparaison, verifier que ses deux termes peuvent rendre deux reponses
differentes.** Une comparaison qui rend le meme resultat dans les deux cas
qu'on lui demande de distinguer ne mesure rien, et le fait en ayant l'air de
mesurer.

**Un danger de plus, trouve en mesurant celui-la :** l'assertion est
`toContain("!istStorno(r)")`, et cette aiguille apparait **deux fois** dans
`rechnung.js` (compte verifie : 2 dans les trois arbres). Un index en dur plus
une aiguille non unique, et un deplacement qui tombe sur l'autre occurrence
rend la cellule **verte en mesurant la mauvaise ligne**. Ici l'ecart est trop
grand pour que ca arrive ; je le nomme parce que la septieme forme rend
normalement un rouge, bruyant et reparable, et que cette variante rend un
**faux vert**, qui ne se repare pas puisqu'il ne se signale pas.

Detail complet, tables de blobs et le geste a une ligne qui reste a L09 :
section 14 de `ROUTAGE-DEPUIS-L11.md`.


---

## 16.10.2026, soir — DEUX DETTES NOMMEES, ET UN ACTE QUE JE RETIRE

### LA DETTE : 22 FENETRES A LARGEUR FIXE, NON CONVERTIES, ET POURQUOI

**Je croyais cette dette ecrite ici ; elle ne l'etait pas** — elle n'avait vecu
que dans mes messages a la coordination. C'est, a la lettre, la faute que ce
rapport passe sa derniere section a decrire : **quelque chose de decide, pose
la ou rien ne le rejoue.** Je l'ecris donc, et c'est la sixieme chose fausse de
ma journee : non pas un chiffre cette fois, mais une affirmation sur le contenu
de mon propre document.

**Le fait.** 22 bancs de mon perimetre mesurent une distance en CARACTERES
entre deux reperes (une fenetre de largeur fixe). Mesure faite : ils sont
**immunises aux commentaires** (le stripper les retire avant de compter) et
**fragiles au CODE INTERCALE** — une ligne de code ajoutee entre les deux
reperes porte la distance au-dela du plafond et rougit un banc que personne n'a
casse. C'est la sixieme forme de la taxinomie de la campagne.

**La decision : non converties, et c'est deliberé.** Les convertir en
`indexOf`→`indexOf` serait toucher 22 bancs **verts** pour un risque qui ne
s'est **pas realise** dans mon perimetre, a la veille d'une fusion de seize
branches ou un banc qui rougit a seize auteurs possibles. **On paierait un
risque reel contre un risque hypothetique.** La fenetre « avant la fusion, pas
pendant » est passee ; si quelqu'un les ouvre, ce sera sur un arbre fusionne et
stable, ou un rouge a un seul auteur possible.

**ET LA MAISON A UN PRECEDENT ECRIT, QUI VA DANS CE SENS ET DONNE LE BON
GESTE.** Le commit `2da42ab5f` (15.10) rencontre exactement cette forme : une
garde qui mesure en caracteres la distance entre `}))return;` et `mutMat(` dans
`delMat`, **fenetre de 120**, portee a **~222** par deux lignes de commentaire
ajoutees. Sa decision, dans ses mots :

> **« Je n'ai pas elargi la garde, j'ai ote la cause. »**

**C'est la jurisprudence, et elle est plus forte que ma dette** : on n'elargit
pas l'instrument — ni le plafond, ni la fenetre. Et quand les 22 s'ouvriront,
la bonne sortie ne sera pas de les elargir, ni meme de les convertir en
`indexOf` : ce sera de les DERIVER, comme la ligne de la cloche.

### L'ACTE QUE JE RETIRE : `5542` → `5605`

J'avais propose de corriger le numero de `scripts/v10/lauf4/ecran/p5.mjs`.
**Retire.** Mesure : le vrai deplacement d'`App.jsx` est de **+6** (la cloche
passe de 5599 a 5605), le litteral a ete recale de **+6** (5536 → 5542) — donc
**le recalage etait juste comme deplacement, et le chiffre restait faux de 63
avant comme apres.** Mon `5605` aurait ete le meme geste une fois de plus : **un
meilleur numero est encore un numero.** La maison a deja tranche le contraire
par ecrit — le remede n'est pas un meilleur numero, c'est de ne plus en ecrire
— et le correctif existe, cable, sur `origin/corr-citations-cloche`, qui n'est
l'ancetre de rien. Detail, mecanique et la quatorzieme forme (**recaler juste
un chiffre faux**) : section 15 de `ROUTAGE-DEPUIS-L11.md`.
