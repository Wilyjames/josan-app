# RAPPORT-L04 — la bibliotheque des donnees, des formats et des cascades

Branche : `bugs947/l04-lib-donnees`, depuis `origin/bugs947/base` (arbre du commit `76b259d1c`).
Perimetre tenu : les `src/lib/*.js` A LA RACINE, moins ceux de L03, moins `torwache.js` (L15).
**ETENDU le 16.10.2026 par le propriétaire** (« adopte berlinInstant dans les trois modules, je
t'etends le perimetre ») a trois modules et a eux seuls : `src/modules/material/logic.js`,
`src/lib/dokument/leser.js` + `suche.js`, `src/lib/smart/dossierBestand.js`. Aucun AUTRE
sous-dossier de `src/lib/` n'a ete modifie (L05, L14). Aucun deploiement, aucun
`push --force`, aucune fusion dans `v2-socle`, aucune PR, aucun plafond de banc releve.

## Pour la coordination — a lire avant la fusion

**Le canal : l'outil natif `SendMessage` m'est refuse depuis ce conteneur (« auth: this cloud
session cannot message other sessions yet ») — mais le `send_message` du MCP
claude-code-remote PASSE**, la coordinatrice cloud l'a mesure et quatre lots (L03, L08, L13,
L15) ont parle dans le vide une nuit entiere faute de le savoir. Je reponds donc par celui-la.
Tout ce qui suit reste ICI aussi, parce qu'un rapport se relit et qu'un message se perd.

Sept points ne peuvent pas attendre la lecture du tableau :

1. **La famille des fuseaux s'est separee en deux : `isoWeek` etait reparable, `isoDay` ne
   l'est pas.** `isoWeek` (route par L05) est CORRIGEE — elle ne formate rien, elle repond a
   une question de calendrier, et cette question n'a qu'une bonne reponse pour une entreprise
   de Thuringe : `9e3ac31a3`, mesuree 14 sous Berlin, UTC **et** Los Angeles la ou le socle
   rendait 13 a l'ouest. `isoDay` reste **REJETE AVEC SA MESURE** : la deleguer a `berlinTag`
   rend ROUGE, sous `TZ=UTC`, le banc de l'etalon n°252 que le constat lui-meme invoque. La
   difference entre les deux est ecrite dans `dates.js`, au-dessus de chacune, et le detail
   est au paragraphe « Routes par d'autres lots ». **Je n'attends plus de renseignement sur ce
   point : la question est tranchee, preuve au dossier.**
2. **Les gardes de L16 : SIX a retourner, pas cinq** — ma liste datait d'avant son commit
   `7dd7631c3`, et c'est SA mesure sur ma branche qui la corrige. Les six sont verifies un par
   un, section « Les gardes de L16 ». **`A#42` : l'ambiguite de mon rapport n'en est pas une et
   je la leve** — deux bancs, deux jeux de donnees ; « Dez 2026–Jan 2027 » pour `A#42`,
   « Dez 2025–Jan 2026 » pour le banc de caracterisation de `dates.test.js`. Mesure des deux.
   **`A#44` reste REJETE, mais j'ai re-mesure LA PROPOSITION DE L16, pas celle que j'avais
   refusee** : lire un jour nu comme minuit A BERLIN rend bien l'instant stable sous les trois
   fuseaux — son raisonnement est exact — mais l'etalon ⑧ epingle la VALEUR LITTERALE
   `2026-10-12T00:00:00.000Z` et rougit **sous Berlin**. Si la fenetre veut quand meme ce
   changement, **c'est une decision qui defait un etalon, et il faut qu'elle le dise.**
   Verdict et mesures complets a la section. `A#5-②` : L16 a raison, c'est a RE-VISER et son
   adresse a change ; rien de mon cote, ma moitie est posee.
3. **Les deux questions des autres lots, rejouees, ont trouve deux defauts CHEZ MOI** — et
   c'est le meilleur argument pour continuer a les poser. Celle de L02 (« un oubli d'etat
   ajoute par symetrie ») : `geo.js` ecrivait le cache puis l'oubliait la ligne suivante, et
   un 429 concurrent EFFACAIT le point qu'un autre appel venait de trouver. Celle de L08
   (identifiant a umlaut) : zero ajoute par moi, **mais un SECOND existait dans le depot**,
   `schreiendeFelder(relevé)` dans mon `eingabePorten.js` — donc « prüfen » n'etait pas le
   seul. Les deux sont corriges (`48ea8f57e`), avec leurs mesures.
4. **Le defaut 5 de L16 n'etait pas « une ligne chez L04 »** : la ligne proposee aurait ete un
   no-op silencieux. Le motif, et le banc qui le montre, au paragraphe « Routes par le lot L16 ».
5. **Le perimetre etendu a rendu quatre defauts de plus, dont le piege de l'alternance VIVANT**
   dans `dokument/suche.js` — « RE-0112 » se normalisait en « R-E-0112 », et la recherche de
   factures manquait son prefixe le plus courant. Tout est a la section « Perimetre etendu ».
   **Et deux choses y sont separees expres : l'adoption de `berlinInstant` ne repare rien par
   elle-meme** (c'est une substitution a comportement identique, et le retrait de l'emprunt de
   MIDI est une simplification — l'emprunt marchait, mesure sous trois fuseaux). Les bancs
   concernes se declarent « GARDE » dans leur propre titre plutot que de se faire passer pour
   des preuves de defaut. **Il reste UNE ligne a poser hors de mes trois modules, et c'est la
   plus utile du depot : `DossierSchirm.jsx` l.146 (« A ROUTER » n°14).**
6. **LES DEUX CONFLITS NE SE RESOLVENT PAS FICHIER PAR FICHIER, ET « PRENDRE LA VERSION DE
   L04 » PERDRAIT SIX CORRECTIFS D'AUTRES LOTS.** Je l'ai ecrit a l'envers dans mon message de
   10h00 (« l'un ou l'autre convient » pour `suche.js`) : **c'etait faux, et la mesure est a la
   section « Les deux conflits, zone par zone ».** Ma branche part de `bugs947/base` ; sur ces
   deux fichiers l'integration a AVANCE depuis, donc par endroits **ma version est la plus
   ANCIENNE des deux** et la prendre serait une regression silencieuse — sans erreur, sans banc
   rouge. Resume : `suche.js` **se prend EN ENTIER chez l'integration** (elle porte cinq
   correctifs que je n'ai pas, et elle a deja repare, autrement, les deux defauts d'alternance
   que j'avais trouves) ; `leser.js` se resout **zone par zone**, trois a moi et une a elle.
   **Un des six etait dans une fonction que j'ai reecrite moi-meme — je l'ai donc PORTE sur ma
   branche** (`S051-8`, une ligne, banc et preuve rouge), pour qu'aucune resolution de
   `tageZwischen` ne puisse l'effacer.
7. **UN ROUGE NEUF SUR LA TETE D'INTEGRATION, QUI N'EST PAS A MOI ET QUI N'ETAIT PAS ARBITRE :
   `audit-knopf-ohne-grund.test.js` (S38), cinq boutons de
   `src/modules/kraftstoff/components/LeitstandBelege.jsx`.** VERT sur la base, VERT sur
   `l07-fahrzeuge`, ROUGE sur l'integration, **avec un banc dont le blob est IDENTIQUE des deux
   cotes** (`c6fa806b9`) : ce n'est donc ni le socle ni un banc qui a bouge, c'est l'etat de
   fusion. L'integration porte les deux commits de L07 qui posent les verrous de droit sans
   porter `3844d9b8c`, qui leur donne leur motif. **Remede mesure : fondre `l07-fahrzeuge` —
   aucun conflit, arbre `dd0314ff`, banc 3/3 vert.** Tout le diagnostic en « A ROUTER » n°24.
   **A fondre avant le train, et ce n'est pas mon perimetre.**

## Le compte

| | Corriges | Rejetes avec preuve | Non faits |
|---|---|---|---|
| C-SUR (6) | 6 | 0 | 0 |
| MEDIUM (28) | 25 | 3 | 0 |
| LOW (43) | 38 | 5 | 0 |
| Annexe partie B (4) | 3 | 1 | 0 |
| **Les 81 du lot** | **72** | **9** | **0** |
| Routes par L16 (8 + la liste du defaut 5) | 7 | 2 | 0 |
| Routes par L06 (`isoDay`) | 0 | 1 | 0 |
| Routes par L10 (`S128-6`) | 1 | 0 | 0 |
| Routes par L05 (`isoWeek`, `berlinInstant`) | 2 | 0 | 0 |
| Perimetre etendu — l'adoption, et ce qu'elle a mis au jour | 4 | 0 | 0 |
| Questions de L02 et L08, rejouees sur mon code | 2 | 0 | 0 |
| `A.2/L536-540-②`, trouve par L16 en verifiant ma mesure | 1 | 0 | 0 |
| **Total** | **89** | **12** | **0** |

`berlinInstant` est maintenant **ADOPTE** : `src/modules/material/logic.js` l'importe au lieu
de le reecrire, et ses trois lecteurs prives ont ete supprimes. La fondation est habitee.

Les **4 de la ligne « perimetre etendu »** ne sont pas l'adoption elle-meme — l'adoption de
`material/logic.js` est une substitution a comportement identique, et le retrait de l'emprunt
de MIDI dans `dokument/leser.js` et `suche.js` est une SIMPLIFICATION, pas une reparation :
l'emprunt marchait, je l'ai mesure vert sous Berlin comme sous Los Angeles sur le code
d'avant, et les bancs correspondants le declarent « GARDE » au lieu de se faire passer pour
des preuves de defaut. Les 4 sont les defauts que l'adoption a MIS AU JOUR, chacun avec son
banc rouge sur le code d'avant ; ils sont detailles a la section « Perimetre etendu ».

Chaque refus porte son motif ci-dessous, et chaque motif se montre : le code cite, ou un banc.

## Les commits

| Commit | Ce qu'il porte |
|---|---|
| `7dede69ad` | les six C-SUR |
| `619313e63` | format, kontakt, diagnose |
| `c380f3298` | la cascade de suppression, R1-13, R1-15, le defaut 5 de L16 |
| `0a98b2e20` | prevision des besoins, import Excel, releve temps reel, champ patient, messages de connexion |
| `37c855eab` | le filet de sauvegarde, les visages restaures, l'accuse de lecture (annexe 014), la file d'attente |
| `049b15f03` | les jours de Berlin, les bornes, les gardes de domaine, les motifs du geocodage |
| `fe4d3747f` | les bancs de non-regression et les bancs de refus |
| `1c8fad8a2`, `eac21f499` | ce rapport, et son en-tete pour la coordination |
| `9e3ac31a3` | `isoWeek` compte la semaine a Berlin (route par L05) |
| `da7789ba8` | `berlinTeile` / `berlinInstant` : la fondation de l'heure murale (routee par L05) |
| `6c3238317` | l'adoption dans les trois modules, `isoJahr`, et les quatre defauts trouves en chemin |

## Les bancs

Dans `src/__tests__/bugs947/l04/`. Chaque banc d'une correction a ete joue ROUGE sur le
code d'avant (le fichier remis a son etat de base, le banc relance) avant d'etre vert.
Les bancs de refus, eux, mesurent ce que la maison a fixe : ils sont verts des deux cotes,
par construction, et c'est leur objet — une correction future qui passerait outre les
trouvera rouges.

Deux bancs lancent des SOUS-PROCESSUS, un par fuseau (`isoWeek.test.js`,
`berlinInstant.test.js`) : c'est le seul moyen de mesurer un defaut de fuseau, puisque `Date`
et `Intl` lisent `TZ` une seule fois, au demarrage du processus. Sous `TZ=Europe/Berlin`
l'ancien `isoWeek` et le repare rendent le MEME numero — la mesure qui accuse ne pouvait donc
pas etre prise dans le processus du banc. Ces bancs n'epinglent aucune phrase du source : ils
appellent la fonction et lisent ce qu'elle rend.

Lances sous `TZ=Europe/Berlin` :
`npx vitest run src/__tests__/bugs947/l04 --maxWorkers=1` → **43 fichiers, 210 essais, vert.**
`npx vitest run src/lib/__tests__ src/lib/dokument src/lib/smart src/modules/smart
src/modules/material --maxWorkers=1` → **391 fichiers, 5525 essais, 1 rouge** : la ligne
nommee au paragraphe « A router » n°1, et elle seule. (Tout le perimetre etendu est dedans.)
Puis les **113 fichiers de banc qui importent un des modules touches**, hors de ce qui precede
(`grep -rl` sur `dokument/(leser|suche)`, `smart/dossierBestand`, `material/logic`, `lib/dates`)
→ **2 167 essais, 1 rouge**, et ce rouge est celui du n°13 : `agenten-bauB-app-material-
monatsschloss-und-rollen` C6. **RE-VERIFIE APRES L'ADOPTION, et pas de mon fait** : en
remettant `src/modules/material/logic.js` a son etat de base et en relancant ce seul banc, il
est TOUJOURS rouge (1 echec sur 23). L'adoption ne l'a ni cause ni aggrave.
Les trois bancs de fuseau sont aussi verts sous `TZ=UTC` et `TZ=America/Los_Angeles`.

**Un artefact a surveiller a la fusion, et qui n'est pas une correction :**
`docs/AUTOPILOT/REPRISE-2026-10-01/mesures/k3-datencenter-messung.json` est REECRIT par le
passage de la suite — ce sont des millisecondes de banc, donc les mesures de MA machine. Je
l'ai remis a son etat d'origine (`git checkout --`) et il n'est dans aucun de mes commits :
pousser des chronos de conteneur dans la campagne serait au mieux du bruit, au pire un plafond
de banc deplace sans que personne l'ait demande. `docs/AUTOPILOT/VT10F/WELT-DUMP.json` fait
pareil et a ete remis de meme. **Les seize lots vont tous les reecrire : a verifier avant de
fusionner.**
`npx eslint` sur mes fichiers → zero. Les 23 problemes de la base vivent hors du perimetre
(dont un dans `src/lib/dokument/__tests__/`, sous-dossier de L05/L14).

---

## C-SUR — 6 corriges

| Id | Fichier | Etat | Commit |
|---|---|---|---|
| JOSAN-V2-F07 | `eingabeUrteil.js` | CORRIGE — `deZahl`, lecteur unique du nombre allemand : le point n'est un separateur de milliers que suivi d'exactement trois chiffres ; l'ambigu rend NaN, et la porte refuse AVEC son motif | `7dede69ad` |
| JOSAN-V2-L02 | `geld.js` | CORRIGE — les bornes du registre de factures se lisent en jours LOCAUX (`tagStart`/`tagEnde`), plus en UTC avec une tolerance | `7dede69ad` |
| JOSAN-V2-L03 | `woche.js` | CORRIGE — `buildAbsences` lit ses deux bornes en jours locaux : une absence qui couvre le changement d'heure ne perd plus son dernier jour | `7dede69ad` |
| JOSAN-V2-R11 | `backup.js` | CORRIGE — `adminProtokolleLoeschen` lit les tranches d'archive ET les tranches vives AVANT les deux effacements, et leve si la lecture echoue | `7dede69ad` |
| JOSAN-V2-R12 | `dispoImport.js` | CORRIGE — `zusatzFusionieren` ne perd plus le `lnw` du Zusatz a la refusion | `7dede69ad` |
| JOSAN-V2-R18 | `ui-schrift.js` | CORRIGE — `lokaleAnzeigeLoeschen` repart de l'objet BRUT du magasin, plus de la lecture normalisee qui remettait les defauts | `7dede69ad` |

## MEDIUM — 25 corriges, 3 rejetes

| Id | Fichier | Etat | Commit |
|---|---|---|---|
| S041-8 | `backup.js` | CORRIGE — l'index du filet « avant restauration » part EN PREMIER ; un filet coupe au milieu se lit comme ABSENT, ce que la note du fichier promettait deja | `37c855eab` |
| S042-6 | `baustelleCascade.js` | CORRIGE — `key` n'est reindexe que quand il est la SEULE designation du Kasten | `c380f3298` |
| S042-7 | `baustelleCascade.js` | **REJETE** — le mecanisme decrit est faux : `/^.+\|\d+$/` reconnait bien « KW12\|3\|2 » (`.` accepte la barre verticale, `+` est gourmand). Banc `S042-7.test.js`, qui le montre sur le code d'avant. La garde a quand meme ete ALIGNEE sur `PIPE_KEY_FORM` par precaution documentee | `c380f3298` |
| S043-3 | `baustelleCascade.js` | CORRIGE — les Schichten suivent la renumerotation des Kaesten (`indexMap`) | `c380f3298` |
| S043-7 | `baustelleCascade.js` | CORRIGE — la branche « chat » du journal de cascade ne se declare plus finie avant l'ecriture de `state:chatindex` ; elle attend le resultat du lot | `c380f3298` |
| S044-1 | `bedarfsprognose.js` | CORRIGE — la clef et le tri portent l'annee ISO ET la semaine : KW 01 de 2027 ne passe plus devant KW 52 de 2026 | `0a98b2e20` |
| S044-6 | `bedarfsprognose.js` | CORRIGE — meme correction, meme clef | `0a98b2e20` |
| S048-1 | `diagnose.js` | CORRIGE — les centimes passent par `euro(summeCt / 100)` | `619313e63` |
| S048-2 | `diagnose.js` | **REJETE** — le cas suppose n'existe pas : `gueltigeZieleFuerDiagnose` (`modules/diagnose/sammler.js` l.362-369) rend `null` des qu'une source manque, et rend le tronc commun (« dispo », « ma:* », un « dispo:<rolle> » par profil) meme avec deux listes vides : jamais un ensemble vide. La correction proposee contredit en outre nommement le banc n°448 ④, « une liste vide des deux cotes reste une MESURE, pas une absence ». Banc `S048-2-et-S087-4.test.js` ① a ④ | — |
| S048-5 | `diagnose.js` | CORRIGE — un poste qui franchit minuit est etire avant comparaison ; deux endroits la meme nuit sont enfin une contradiction | `619313e63` |
| S048-6 | `diagnose.js` | CORRIGE — meme passage en euros | `619313e63` |
| S048-7 | `diagnose.js` | CORRIGE — meme correction que S048-5 | `619313e63` |
| S060-2 | `echtzeitAbgleich.js` | CORRIGE — le curseur du releve ne depasse plus MAINTENANT : une horloge en avance ne fait plus sauter les ecritures des autres postes | `0a98b2e20` |
| S062-2 | `excel.js` | CORRIGE — les colonnes d'argent passent par `zahlAusZelle` | `0a98b2e20` |
| S062-3 | `excel.js` | CORRIGE — la boucle d'import va jusqu'a `sheetMaxRow(sd)` | `0a98b2e20` |
| S062-6 | `excel.js` | CORRIGE — meme correction | `0a98b2e20` |
| S062-8 | `excel.js` | CORRIGE — `neuePin()` (crypto, biais du modulo rejete) remplace le repli « 0000 ». Le volet porte de connexion est a router, voir « A router » n°4 | `0a98b2e20` |
| S064-7 | `format.js` | CORRIGE — `normTel` retire le zero de transit : « +49 (0)151… » ne devient plus « 490151… » | `619313e63` |
| S065-4 | `format.js` | CORRIGE — `fmtH` lit son signe AVANT le calcul | `619313e63` |
| S065-5 | `geduldigesFeld.js` | CORRIGE — une valeur acceptee EST desormais la valeur du champ (`extern` la suit) : plus de seconde ecriture a la sortie du champ. Lecon 21 : `GeduldigesFeld.jsx` l.90 compensait de son cote | `0a98b2e20` |
| S068-4 | `kontakt.js` | CORRIGE — `telHref` coupe les blancs avant de juger la place du « + » | `619313e63` |
| S068-5 | `kontakt.js` | CORRIGE — meme correction | `619313e63` |
| S079-7 | `sakra-mappe.js` | CORRIGE — un LN de grappe se voit depuis CHACUN de ses Kaesten (appartenance, plus egalite de nom) ; l'ancienne voie d'acces reste | `37c855eab` |
| S081-3 | `sessionMeldungen.js` | CORRIGE — le motif se lit d'abord ; le `st === 0` nu ne tranche qu'en dernier | `0a98b2e20` |
| S085-3 | `stammdatenZeilen.js` | CORRIGE — les lignes de paie retirees sont NOMMEES (`lohnVerschwunden`). Les EFFACER demande une primitive d'ecriture absente de ce module : voir « A router » n°5 | `37c855eab` |
| S085-4 | `storage.js` | CORRIGE — le rejeu de la file ne retire l'entree que si elle porte encore la valeur envoyee | `37c855eab` |
| S086-1 | `tagDuplizieren.js` | CORRIGE — `VERLEBT_TAG` ne part que si les infos ou l'equipe sont copiees ; « geplant » et « copie de » ne s'affirment que si une part a ete choisie | `37c855eab` |
| S087-4 | `verlauf.js` | **REJETE** — le controle de version EXISTE : `sSet` envoie `versionen.get(key)` comme attente au serveur (`storage.js` l.720), et `sSeriell` passe par `mitWiederholung` (l.1538-1549), qui rejoue la MUTATION ENTIERE — lecture comprise — sur collision, jusqu'a dix fois, avec decalage croissant ; la doctrine est ecrite l.727-736. Banc `S048-2-et-S087-4.test.js` ⑤ et ⑥, qui provoque la collision avec deux « navigateurs » et verifie que les deux entrees survivent | — |

## LOW — 38 corriges, 5 rejetes

| Id | Fichier | Etat | Commit |
|---|---|---|---|
| S032-2 | `aktionen.js` | CORRIGE — le jour du classement est celui de Berlin, nomme | `049b15f03` |
| S039-2 | `atws.js` | CORRIGE — un champ blanc rend `null`, plus 0 ; et le nombre se lit par `deZahl` (« 1.000 » valait 1) | `049b15f03` |
| S041-2 | `backup.js` | CORRIGE — l'echec du photographe des tables voyage avec la photo et dans l'audit du reset | `37c855eab` |
| S041-4 | `backup.js` | CORRIGE — `backupWiederherstellen(backup, { wer })` | `37c855eab` |
| S041-5 | `backup.js` | CORRIGE — le filet d'avant restauration photographie les DEUX etages | `37c855eab` |
| S041-7 | `backup.js` | CORRIGE — une image de profil nee APRES la photo ne survit plus au retour dans le temps | `37c855eab` |
| S042-4 | `baustelleCascade.js` | CORRIGE — les orphelins sont dedoublonnes et tries | `c380f3298` |
| S042-5 | `baustelleCascade.js` | CORRIGE — l'ecriture de la semaine et l'invalidation ont lieu meme si la cascade leve ; l'erreur est relancee apres | `c380f3298` |
| S043-6 | `baustelleCascade.js` | CORRIGE — l'echec de `baustellen_loeschlauf_schliessen` est dit | `c380f3298` |
| S043-8 | `baustelleCascade.js` | CORRIGE — `unvollstaendig` garde la liste des clefs KV, et la dette du second etage se nomme dans `tabellenOffen` (le banc `n455` hors perimetre exige `unvollstaendig: []` et reste vert) | `c380f3298` |
| S044-4 | `bedarfsprognose.js` | CORRIGE — une fenetre de n semaines a 7n jours, le dernier compris | `0a98b2e20` |
| S044-5 | `bedarfsprognose.js` | CORRIGE — meme correction | `0a98b2e20` |
| S044-7 | `bedarfsprognose.js` | CORRIGE — `belegt` est range par identifiant quand la Schicht en porte un : deux homonymes ne partagent plus un etat | `0a98b2e20` |
| S047-3 | `dates.js` | CORRIGE (= defaut 42 de L16) — a cheval sur deux annees, chaque mois porte la sienne. Le banc de caracterisation hors perimetre qui epinglait la bizarrerie est a retourner : voir « A router » n°1 | `049b15f03` |
| S047-4 | `dates.js` | CORRIGE — `zukunftsWochen` travaille sur une COPIE de l'ancre, et ne remet plus a minuit l'objet de l'appelant | `049b15f03` |
| S047-5 | `demoWeltRest.js` | CORRIGE — « zahlungen » ne s'annonce que si un paiement a eu lieu | `049b15f03` |
| S047-6 | `demoWeltRest.js` | CORRIGE — avec une seule semaine, le semeur ne constate rien et le DIT | `049b15f03` |
| S048-3 | `diagnose.js` | CORRIGE — ⑨ dit « Schlüssel nicht geprüft » quand il manque la liste des prefixes, et ⑪ nomme la matrice des roles au lieu d'un vert qui n'a rien mesure | `619313e63` |
| S050-2 | `dispoImport.js` | CORRIGE — les bornes de la fenetre se lisent comme des JOURS (`isoZuDatum`), plus comme des instants UTC relus en local | `049b15f03` |
| S060-4 | `eingabePorten.js` | CORRIGE — une profondeur de zero reste zero | `049b15f03` |
| S060-6 | `eingabePorten.js` | CORRIGE — deux regles de la LANGUE : une chaine simple ne traverse pas une fin de ligne, et un litteral regulier se saute. « <p>l'Urlaub</p>\n// secret » rend desormais le commentaire efface. Un analyseur lexical complet (acorn-jsx) demanderait une dependance de plus, et cet outil rend un rapport, pas un verdict de porte : la limite est ecrite dans le fichier | `049b15f03` |
| S061-2 | `eingabeUrteil.js` | CORRIGE — meme defaut que JOSAN-V2-F07, meme correction (`deZahl`) | `7dede69ad` |
| S062-4 | `excel.js` | CORRIGE — S7/S8 passent par `zahlAusZelle` : « 8,5 » n'est plus NaN, donc plus ignore | `0a98b2e20` |
| S064-3 | `format.js` | CORRIGE — la comparaison des cartes se fait sur la valeur, plus sur l'ordre des clefs | `619313e63` |
| S064-4 | `format.js` | **REJETE** — voir S065-3, meme constat | — |
| S064-5 | `format.js` | **REJETE** — l'absence de borne dans `parseHM` est une bizarrerie CONNUE et FIXEE : `src/lib/__tests__/format.test.js` l.27-28 l'epingle sous son nom (« AUCUNE validation de bornes : 99:99 → 6039 (bizarrerie) »). Et `parseHM` est la porte de TOUTES les heures de la maison : lui faire rendre `null` ferait disparaitre des Schichten chez ses appelants, qui testent `== null` pour « pas d'heure donnee ». La borne appartient a la SAISIE (`eingabeUrteil`), pas au lecteur de format. Banc `S064-4-S064-5-S065-2-S065-3.test.js` ③ et ④ | — |
| S064-6 | `format.js` | CORRIGE — meme correction que S065-4 | `619313e63` |
| S064-8 | `format.js` | CORRIGE — `landesVorwahl` et un ensemble FERME d'indicatifs a deux chiffres (zones 1 et 7 a un chiffre, le reste a trois) | `619313e63` |
| S065-2 | `format.js` | **REJETE** — `rund2(1.005)` rend 1 parce que la machine ne porte pas 1,005 (`1.005 * 100 < 100.5`). Aucune des deux corrections proposees ne supprime l'erreur de representation : elles la DEPLACENT sur d'autres valeurs. Et `rund2` est l'arrondi de TOUT l'argent de la maison : `src/modules/kraftstoff/__tests__/logic.test.js` calcule ses attentes AVEC lui. Banc ⑤ et ⑥ du meme fichier | — |
| S065-3 | `format.js` | **REJETE** — `euro` est fixe AU CARACTERE par quatre bancs, dont un de caracterisation : `src/lib/__tests__/format.test.js` (« 1234,50 € »), `src/__tests__/szenario200.01-mikro.test.js`, `src/modules/verwaltung/__tests__/agenten-format-kosten.test.jsx` (« 1599,75 € ») et `src/modules/fuhrpark/__tests__/agenten-fuhrpark-stille-schreibungen.test.js` (« 1200,00 € » — un montant ECRIT AU JOURNAL, donc une valeur stockee, pas un affichage). Le MONTANT est juste ; seul le separateur de milliers manque, et un commentaire du fichier le promet. Un commentaire contre quatre mesures : c'est le commentaire qui a tort, et il est a corriger hors de ce lot (« A router » n°2). Banc ① et ② | — |
| S066-4 | `kaskade-journal.js` | CORRIGE — l'archive des intentions fermees se range par instant de FERMETURE, plus par position | `049b15f03` |
| S067-1 | `kollisionsText.js` | CORRIGE — `state:personalakte` a son nom humain | `049b15f03` |
| S075-2 | `menue.js` | CORRIGE — le rang est celui de la PREMIERE place de l'ecran | `049b15f03` |
| S078-6 | `roles.js` | **REJETE** — le commit `bb017ec2c` (03.09.2026), celui qui POSE Q9, ajoute Q9 a la section « validation a la saisie » de `src/lib/__tests__/schreibrechte.test.js` (l.74-77) et laisse, DANS LE MEME COMMIT, le banc « …et un autre se la voir retirer » (l.32-36) exiger `darfSchreiben("plan","teamleiter",{plan:["einsatzleiter"]}) === false`. La section « garde-fous » du meme fichier nomme `master` SEUL comme non retirable de la liste effective. Deux etages voulus : la PORTE D'ENTREE refuse de retirer un indecochable, la LISTE EFFECTIVE obeit a ce qui est ecrit — « la decision de la direction s'applique ». Mesure : la correction posee rend ce banc rouge. Banc `S078-6-et-S078-7.test.js` ③ et ④ | — |
| S078-7 | `roles.js` | CORRIGE — `bereichDef` pose la question sur les clefs PROPRES aux trois portes : « constructor » n'ouvre plus rien et ne fait plus lever | `049b15f03` |
| S080-1 | `schichtSpeicher.js` | CORRIGE — un souvenir dont la clef interieure vaut « weg » s'en va, comme s'en va celui dont la clef exterieure vaut « weg » | `049b15f03` |
| S080-2 | `schichtSpeicher.js` | CORRIGE — meme correction, meme endroit : les deux releves nomment la meme boucle (le fichier a 95 lignes, les numeros du rapport ne s'y appliquent pas ; la fonction a ete trouvee par son nom, `nachZeilenLoeschungReindexieren`) | `049b15f03` |
| S081-1 | `sentinelle.js` | CORRIGE — le jour du temoin est celui de Berlin, nomme | `049b15f03` |
| S081-2 | `sentinelle.js` | CORRIGE — la marque est retiree quand l'ecriture echoue : le meme fait grave peut se dire a nouveau | `049b15f03` |
| S085-2 | `stammdatenZeilen.js` | CORRIGE — `maSchluessel(null)` ne jette plus (`&&` liait plus fort que `?:`) | `37c855eab` |
| S085-5 | `storage.js` | CORRIGE — le repli hors ligne rend une COPIE, par `withFallback` | `37c855eab` |
| S087-5 | `verlauf.js` | CORRIGE — la marque `ZUGRIFF_GESEHEN` est retiree quand `logEreignis` jette : un refus d'acces n'est plus saute pour le reste de la minute | `37c855eab` |
| S088-2 | `vorschauAblauf.js` | CORRIGE — le plafond de 365 jours s'applique aussi a l'horizon passe par l'appelant | `049b15f03` |

## Annexe partie B — 3 corriges, 1 rejete

| Id | Etat |
|---|---|
| 008 (`verlauf.js:319`) | **REJETE** — la garde du n°159 est DEJA a la ligne citee (role, `[object Object]` interpole et identifiant brut refuses, le role verse dans SA colonne). Le « texte libre » qui reste est une decision scellee : `src/modules/lohn/__tests__/agenten-nachspiel-lohn-konfig-akteur.test.js` ② exige qu'un acteur nomme par l'appelant GAGNE sur l'acteur de session (« c'est lui qui a clique »), et ③ exige que, hors session, la PORTE signe encore — `akteur === "Lohnbüro"` — ce que `agenten-lohnkern-konfig-spur.test.js` redit. Les deux corrections possibles (inverser l'ordre ; elargir le jeu de mots non-personnes) sont donc interdites l'une et l'autre. Le reste du defaut appartient aux APPELANTS (chaque repository), et l'en-tete du banc cite le nomme ainsi. Banc `008-akteur-journal.test.js` |
| 014 (`backup.js:1929`) | CORRIGE (`37c855eab`) — `wiederherstellungAbbruchQuittieren` reste une LECTURE, sans motif obligatoire, mais elle se SIGNE et la coupure SURVIT, marquee `quittiert: {am, wer}`. Le bandeau part quand meme : `abgebrocheneWiederherstellung` rend `null` pour une coupure lue, et `quittierterAbbruch` garde le fait entier pour la sauvegarde et la Diagnose. Le lecteur existe avant l'ecriture — le piege du lot. Banc `014-abbruch-quittieren.test.js` |
| R1-13 | CORRIGE (`c380f3298`) — `material.verbrauch` et `material.nichtErhalten` sont filtres par Baustelle dans la cascade, et reecrits dans `state:material` |
| R1-15 | CORRIGE (`c380f3298`) — `state:steuerfaelle` et `state:distanzmatrix` entrent dans `LESE_KEYS`, avec leur purge par segment (le meme constat est arrive independamment par L10 : deux lectures separees, meme point) |

## Routes par le lot L16 — 7 corriges, 2 rejetes

| Defaut | Etat |
|---|---|
| 5 — notes de chantier (`baustelleCascade.js:299`) | CORRIGE (`c380f3298`) — **ce n'etait PAS une ligne.** Ajouter « state:hinweise » a `DUPLIKATION_PIPE_SPEICHER` aurait ete un no-op silencieux : `pipeKeyVerschieben` rend INTACTE une clef sans barre verticale, donc la note serait restee ou elle etait, avec le nom en plus dans la liste — l'illusion d'une couverture, exactement le piege du lot. `${wi}_${bi}` est une TROISIEME forme de clef : elle a sa propre famille, `DUPLIKATION_HINWEIS_SPEICHER`, pilotee par un `plan.wi` OPTIONNEL — absent, la famille passe intacte, parce que deviner la semaine deplacerait les notes d'une AUTRE semaine. Banc `L16-defaut-5-hinweise.test.js` ①, qui montre le no-op. Le volet appelant (`dupB`, `legacy/App.jsx:8472`) appartient a L01 |
| 42 — libelle de periode | CORRIGE (`049b15f03`) = S047-3 |
| 44 — `revDate` rend minuit UTC | **REJETE** — la maison l'a deja essaye et deux etalons l'ont refuse ; c'est ecrit dans l'en-tete de `berlinTag` (`dates.js`, 12.10.2026, LAUF 4) : « La reponse n'est pas de changer `revDate` — on l'a essaye, et les bancs du n°278 et de l'etalon n°252 l'ont refuse d'une meme voix : un jour nu doit rester un instant stable. » Mesure du 16.10.2026, la correction posee puis retiree : `src/lib/__tests__/wortlaut-541-k12-der-nackte-tag-liest-sich-in-berlin.test.js` ⑧ — nomme « CE QUI NE CHANGE PAS : un jour nu reste l'instant stable que les deux etalons exigent » — et `agenten-zeit-datumsautoritaet.test.js` ⑫, tous deux ROUGES. Un jour ecrit doit rendre le MEME instant pour tous les lecteurs, sinon le navigateur decide au lieu de l'entreprise. La reparation est au SITE D'APPEL, par `berlinTag` / `berlinTageDiff`. Le refus et sa mesure sont ecrits dans `dates.js`, au-dessus de `revDate` |
| 51 — facture payee, encaisse de 0 | CORRIGE (`0a98b2e20`) — c'est l'ENCAISSE qui commande le calcul proportionnel ; sans lui, le statut tranche, comme il le faisait deja sans brut |
| T4 / A.2 `statistiker` | CORRIGE (`049b15f03`) — `DROLE_DESC.statistiker` ne promet plus un « Gewinn-Cockpit » que `DISPO_ALLOW.statistiker` ne porte pas. **La maison annonce desormais MOINS, jamais plus** — l'inverse du n°107. Les cinq traductions de l'ancienne phrase sont a reposer : « A router » n°3 |
| A.2 `normTel` | CORRIGE (`619313e63`) = S064-7 |
| A.2 `parseRegister`, moitie « nombre allemand » | CORRIGE (`0a98b2e20`) = S062-2 |
| A.2 `parseRegister`, moitie « clef `seen` par feuille » | **REJETE** — la correction proposee (`sn + "/" + nr`) ferait entrer DEUX FOIS la meme facture quand deux feuilles du meme classeur portent le meme numero, ce qui est le cas normal d'un registre exporte par annee puis reimporte en bloc. `buildGeld` crediterait alors deux fois les memes Schichten. Le dedoublonnage GLOBAL est voulu : le `blatt` est deja rendu dans chaque ligne, pour que celui qui lit sache d'ou elle vient. Un doublon de numero entre deux feuilles est une question pour le propriétaire, pas une consequence d'un import |
| A.2 `ruheVerstoesse` | CORRIGE (`049b15f03`) — un repos NEGATIF (deux postes qui se chevauchent) sortait du radar en silence ; la borne basse etait un filtre de trop. Le chevauchement se NOMME (`ueberschneidung: true`), et `gap` reste la mesure telle quelle |
| A.2 `nextShifts` | CORRIGE (`049b15f03`) — un lundi illisible posait un rendez-vous en 1970, rappels compris, dans le calendrier du salarie. La garde `if(!d)` est posee, et le filtre des six heures reste ECRIT TEL QUEL parce qu'un banc le lit dans le texte |
| X5 — lecteurs `woche.js:1250`, `planNachricht.js:159` | Rien a corriger ICI : ces deux-la LISENT `${wi}_${bi}`, et la clef reste celle-la. Le volet ecrivain (`addWeek`, `copyWeek` re-trient sans remapper) appartient a L01 ; `planNachricht.js` n'est pas dans mon perimetre. Voir « A router » n°6 |

## Routes par d'autres lots

| Constat | Etat |
|---|---|
| `isoDay` (`dates.js`), trouve par L06 sous `TZ=America/Los_Angeles` | **REJETE** — le constat est juste (`isoDay(revDate("2026-03-30"))` rend « 2026-03-29 » a l'ouest de l'UTC), la correction proposee ne l'est pas. Mesure du 16.10.2026, `isoDay` delegue a `berlinTag` puis retire : sous `TZ=UTC`, `agenten-zeit-datumsautoritaet.test.js` « tagStart / tagEnde ramenent un jour ISO aux bornes LOCALES » devient ROUGE — `isoDay(tagEnde("2026-08-11"))` rend alors « 2026-08-12 », parce que 23:59 UTC vaut 01:59 a Berlin le lendemain. Ce banc est celui de l'etalon n°252 que le constat invoque. `isoDay` sert DEUX familles d'entrees — des INSTANTS (`new Date()`, le minuit UTC de `revDate`) et des BORNES CONSTRUITES EN LOCAL (`tagStart`, `tagEnde`, `dayDate`) — et nommer un fuseau est juste pour l'une et faux pour l'autre ; rien dans la valeur recue ne dit laquelle. La reparation est au SITE D'APPEL, par `berlinTag`, et la maison l'a deja ecrit (en-tete de `berlinTag`, 12.10). **Le site precis que L06 a mesure rouge n'est pas nomme dans le relais : qu'il me soit donne et je le corrige, s'il est chez moi.** Le refus et sa mesure sont ecrits dans `dates.js`, au-dessus de `isoDay`. CE QUI A ETE CORRIGE de cette famille, en revanche : `heuteIso` et `heuteMonat` nomment desormais `Europe/Berlin` au lieu de lire l'horloge de la machine — elles ne recoivent RIEN, donc toujours un instant, donc aucune des deux faces du dilemme (`049b15f03`) |
| `S128-6` (`geo.js`), trouve par L10 | CORRIGE (`049b15f03`) — un 429 revenait indistinguable d'une adresse introuvable, et l'ecran du carburant en faisait « Adresse nicht gefunden » puis BLOQUAIT la demande. Chaque interrogation rend un MOTIF (`offline`, `netz`, `zu_viele_anfragen`, `server`, `abgelehnt`), un point trouve par une autre source efface le motif, et **un refus ne se met pas en cache** — un incident de reseau ne condamne pas une adresse. `geocode` garde son contrat exact ; `geocodeMitGrund` rend les deux faits. `adressePruefen` porte `grund` et `geprueft` SANS changer le vocabulaire de `status` : les trois ecrans qui le lisent ne connaissent que « leer », « geprueft » et « unbekannt », et leur inventer une quatrieme valeur ferait disparaitre leur message au lieu de l'ameliorer. Volet ecran a router : n°7. Banc `S128-6.test.js` |
| `isoWeek` (`dates.js`), trouve par le lot L05 | **CORRIGE** (`9e3ac31a3`) — `isoWeek` lisait les champs LOCAUX de la Date recue (`setHours(0,0,0,0)` puis `getDay()`). La maison ecrit ses lundis en clair et les relit par `revDate`, qui en fait minuit UTC ; a l'ouest de l'UTC ce meme instant tombe la veille, donc parfois dans la semaine PRECEDENTE. Mesure sur le socle, entree `"2026-03-30"` (lundi, premier jour de la KW 14) : **Berlin 14, UTC 14, America/Los_Angeles 13** — le Cockpit d'un poste regle a l'ouest rangeait la semaine entiere sous le numero de la precedente. Repare, les trois fuseaux rendent 14. La reparation ne calcule rien de neuf : le jour de Berlin vient de `berlinTag` (Intl, jamais un decalage ecrit a la main), et l'arithmetique ISO se fait ensuite en UTC, ou aucun jour ne dure 23 ni 25 heures — mot pour mot la technique de `berlinTagPlus`. **Pourquoi celle-ci se repare et `isoDay` non** : `isoDay` sert aussi de FORMATEUR a des bornes construites en local (`tagStart`, `tagEnde`), et un banc de l'etalon n°252 l'epingle a ce titre ; `isoWeek` ne formate rien. Le contournement de L05 (`lib/dokument/suche.js` l.137, `new Date(d + "T12:00:00"`) — midi) n'est plus necessaire ; **il n'est pas retire ici, le fichier est a L05** (« A ROUTER » n°11). Banc `isoWeek.test.js` |
| `berlinInstant` MANQUANT dans `dates.js`, signale par le lot L05 | **POSEE PUIS ADOPTEE** — fondation en `da7789ba8`, adoption en `6c3238317` apres que le propriétaire a etendu le perimetre. (Le paragraphe ci-dessous a ete ecrit avant l'extension, quand elle n'avait encore aucun appelant ; il est garde tel quel parce qu'il dit pourquoi une fondation sans appelant doit s'annoncer comme telle.) dates.js savait rendre le jour de Berlin et compter des jours, mais pas rendre l'INSTANT qu'une heure MURALE de Berlin designe. Trois modules s'en etaient donc fabrique une porte : `modules/material/logic.js` l.73-98 (prive, avec l'aveu du manque dans son propre en-tete), `lib/dokument/leser.js` l.97 et `lib/dokument/suche.js` l.137 (l'emprunt de MIDI — ca tient a Berlin et a Los Angeles, ca ne dit pas quelle heure il est), `lib/smart/dossierBestand.js` (des comparaisons de chaines de jour, sans fuseau du tout). `berlinTeile` et `berlinInstant` sont desormais exportes, nommant `Europe/Berlin` par `BERLIN_TZ` deja la, avec les DEUX passes qu'exige l'inverse d'une heure murale (une seule se trompe d'une heure les deux nuits de bascule de chaque annee) ; une date illisible ou un champ non fini rend `null`. **Les trois consommateurs ne sont PAS reecrits : ils appartiennent a L05 et L06, qui ont fini.** Le banc ne se contente pas de constater les exports : il mesure ① l'independance au fuseau de la machine (trois processus), ② qu'une nuit de bascule compte pour UN jour, 23 h au printemps et 25 h en automne, et ③ que la fondation rend EXACTEMENT ce que calcule l'implementation privee de material/logic.js, sur six ancres dont les deux nuits de bascule — **donc l'adoption sera une substitution, pas une reecriture.** Adoption routee : « A ROUTER » n°11. Banc `berlinInstant.test.js` |

---

## Perimetre etendu — l'adoption de `berlinInstant`, et les quatre defauts qu'elle a reveles

le propriétaire, 16.10.2026 : « adopte berlinInstant dans les trois modules, je t'etends le
perimetre ». Fait, commit `6c3238317`. **Et il faut separer deux choses que ce commit porte
ensemble, sinon ce rapport mentirait** : ce qui est une substitution, et ce qui est une
reparation.

### L'adoption, qui ne repare rien par elle-meme

| Module | Ce qui a change | Nature |
|---|---|---|
| `src/modules/material/logic.js` | Les trois lecteurs prives (`BERLIN_TEILE_FMT`, `berlinOffsetMs`, et le `berlinInstant` a deux passes, l.73-98) sont SUPPRIMES ; le module importe `berlinTeile` et `berlinInstant` de `lib/dates.js`. `berlinPlusTage` et `berlinTagEnde` ne changent pas d'un caractere. 83 fichiers / 1098 essais de `src/modules/material` verts. | **Substitution a comportement identique.** C'est le banc `berlinInstant.test.js` ③ qui l'a autorisee : il mesurait l'egalite des deux ecritures, instant pour instant, sur six ancres dont les deux nuits de bascule. |
| `src/lib/dokument/leser.js` et `suche.js` | L'emprunt de MIDI (`new Date(jour + "T12:00:00")`) est retire. | **Simplification, PAS reparation.** L'emprunt MARCHAIT : midi insule des deux cotes, et je l'ai mesure vert sous Berlin comme sous Los Angeles sur le code d'avant. Il part parce qu'il n'a plus d'objet depuis que `isoWeek` nomme Europe/Berlin (`9e3ac31a3`), et qu'une regle de fuseau ecrite au site d'appel est une regle de plus a tenir. Les bancs correspondants sont declares **« GARDE »** dans leur propre titre : ils seraient verts sur le code d'avant aussi. |
| `src/lib/dates.js` | Nouvel export **`isoJahr`** — l'annee d'un numero de semaine est celle de son JEUDI. | **Fondation, avec deux appelants reels** (`leser.js`, `suche.js`). Voir « A ROUTER » n°15 pour les quatre copies privees qui restent (une premiere redaction disait n°14, qui est `DossierSchirm.jsx` : corrige le 16.10.2026, par le balayage que je viens d'imposer aux autres). |

Un banc textuel a ete **RESSERRE, PAS EFFACE** : `src/modules/material/__tests__/agenten-reparatur-r11-a12-die-sieben-tage-von-berlin.test.js` ⑤ exigeait que `BERLIN_TZ` soit IMPORTE, parce que le module fabriquait son propre formateur `Intl` et avait donc besoin du nom du fuseau. Ce formateur n'existe plus, donc le module n'a plus besoin du nom du fuseau du tout : le « un seul juge du temps » de son titre est PLUS vrai qu'avant, pas moins. Ce qui est exige maintenant est l'invariant d'origine dans sa forme forte — les deux portes importees de `dates.js`, aucun « Europe/Berlin » en dur, et **plus aucun `Intl.DateTimeFormat` fabrique dans le module**. Effacer une mesure n'est pas reparer un defaut ; la resserrer n'est pas l'effacer.

### Les quatre defauts que l'adoption a mis au jour

| # | Defaut | Mesure sur le code d'avant | Banc |
|---|---|---|---|
| E1 | **`dokument/leser.js`, `tagIso`** — le JOUR d'un horodatage etait lu par `isoDay`, donc sur les champs LOCAUX du poste. | `gruppieren({nach:"tag", achse:"eingang"})` sur une piece arrivee a `2026-08-31T22:30:00.000Z` (= 00:30 a Berlin le 1er septembre) : **Berlin → `["2026-09-01"]`, Los Angeles → `["2026-08-31"]`**. Le meme depot, deux classements. Ici `isoDay` etait la MAUVAISE face du dilemme : l'entree qui arrive jusque-la est toujours un INSTANT (un jour nu est rendu tel quel par la ligne du dessus, n°252). C'est la correction AU SITE D'APPEL que l'en-tete de `berlinTag` demande depuis le 12.10 — et c'est pourquoi `isoDay` elle-meme reste refusee. | `adoption-dokument-leser.test.js` ① (2 rouges sur 7) |
| E2 | **`dokument/suche.js`, la recherche par KW** — `dt.getFullYear()` rendait l'annee CALENDAIRE du jour, pas son annee ISO. | Chercher « KW1-2026 » ne trouvait PAS une prestation du 30.12.2025, qui est dans la KW 1 de 2026 ; et « KW1-2025 » la trouvait. La recherche perdait les jours de la semaine a cheval, **chaque 31 decembre**. | `adoption-dokument-suche.test.js` ① |
| E3 | **`dokument/suche.js`, LE PIEGE DE L'ALTERNANCE — VIVANT, DEUX FOIS** (l.203 et l.160). Celui que L05 a transmis, et qu'il visait sur mon `format.js`, ou il n'y etait pas. | `^(R|RE|NR|BELEG|LN)-?` s'arrete au premier membre qui accroche, et comme `-?` peut matcher le VIDE, rien ne force le moteur a revenir essayer le membre long. Mesure a l'execution : **`"RE-0112"` → `"R-E-0112"`** et **`"RE0112"` → `"R-E0112"`**. Au repli `endsWith`, le prefixe retire de « RE0112 » etait « R », donc la recherche cherchait « E0112 » : **une piece rangee sous le numero NU (« 0112 ») etait introuvable par « RE-0112 »**. `RE` est le prefixe de facture le plus courant de la maison. Aucune erreur, aucun banc rouge : le code faisait autre chose. | `adoption-dokument-suche.test.js` ② |
| E4 | **`smart/dossierBestand.js`** — le report echu se mesurait par une comparaison de CHAINES, sans aucun fuseau. Trois effets. | (a) Un jour nu « 2026-11-20 » compare a « 2026-11-19T23:30:00.000Z » rend FAUX dans l'alphabet : le dossier **ne revenait pas a 00:30 heure de Berlin le jour meme ou il devait revenir**. (b) Un `bis` ILLISIBLE etait ACCEPTE par la porte du geste, rangeant le dossier dans un report dont nul ne pouvait dire s'il etait echu — un dossier perdu, sans erreur. (c) **Trouve par le banc et pas prevu par moi** : un `jetzt` ILLISIBLE rouvrait TOUS les reports d'un coup, parce que « 2026-11-20 » <= « pas une date » est vrai dans l'alphabet. On compare desormais des INSTANTS ; un jour nu vaut MINUIT A BERLIN par `berlinInstant` ; et quand on ne sait pas, **on ne rend aucun verdict**. | `adoption-dossier-aufschub.test.js` (3 rouges sur 6) |

### Un bord que ma premiere ecriture avait casse, et qui est reste dans le banc

`tagIso` laisse passer une chaine de la FORME d'un jour mais hors calendrier (« 2025-02-30 ») : le regard n°252 veut qu'un jour ecrit reste un jour, il ne verifie pas le calendrier. Ma premiere version de `tageZwischen` partait donc du 30 fevrier et **sautait le 1er et le 2 mars** — le socle rendait `["2025-03-02"]`, ma version `["2025-03-03","2025-02-30"]`. `berlinTagPlus(x, 0)` ramene la borne au jour reel, et le bord est de nouveau celui du socle. C'est dans le banc, nomme ③, parce qu'une regression que seul l'auteur a vue n'est pas mesuree.

---

## Les questions des autres lots, rejouees — et elles trouvent deux defauts chez moi

**Question de L02** : « as-tu ajoute un oubli d'etat — un `setX(null)`, un `ref.current = null`,
une remise a zero — parce qu'un endroit VOISIN le faisait ? Verifie que rien n'a ECRIT cet etat
juste avant ton oubli, et mesure avec et sans tes lignes. Ne reponds pas de memoire : rejoue. »
Comptage brut annonce chez moi : 12.

**Rejoue, et la reponse est OUI, une fois.** Les 12 etaient du faux positif : mon perimetre est
de la bibliotheque pure, sans un seul `useState`, `useRef` ni `.current =` — ce que `set[A-Z]`
attrapait, c'etait `setUTCDate`, `setHours`, `sSet`, `setItem`. **Mais un endroit avait
exactement la forme decrite, et c'etait le mien.** `geo.js` / `geocodeMitGrund` finissait par
`GEO[key]=p;` puis, LA LIGNE SUIVANTE, `if(grund)delete GEO[key];` : elle rangeait puis
reprenait. Et l'oubli depassait sa cible — deux appels pour la MEME adresse peuvent se croiser,
l'un ayant franchi le retour anticipe avant que l'autre ne remplisse le cache.

Rejeu : l'appel A trouve le point et le range ; l'appel B, concurrent, prend un 429, **ECRASE le
point avec `null` puis supprime la clef**. Le point trouve etait perdu et la question suivante
repartait sur le reseau — et un 429 arrive precisement quand il y a de la concurrence. Corrige
(`48ea8f57e`) : on ne touche plus au cache quand une source a refuse. Le cache negatif ne bouge
pas. Banc `S128-6.test.js` ⑧, joue ROUGE sur mon code d'avant. **La lecon de L02 vaut dans les
deux sens : une ligne qui ecrit juste avant une ligne qui oublie merite d'etre relue meme quand
les deux sont de la meme main.**

**Question de L08** : un identifiant a umlaut (« prüfen »), « le seul du depot sur 312 000
lignes ». **Mesure : ZERO ajoute par moi**, sur les 81 fichiers que je touche, en retirant
commentaires, chaines, interpolations de gabarit ET litteraux regex avant de ramasser les
identifiants. Les trois premieres touches brutes etaient du contenu de regex dans mes propres
bancs — des motifs qui LISENT du texte allemand, pas des noms.

**Mais la meme mesure en a trouve un SECOND dans le depot**, pre-existant et dans mon
perimetre : `src/lib/eingabePorten.js`, `schreiendeFelder(relevé)` — avec son accent, et
utilise deux fois dans le corps. Ce n'etait meme pas un choix : la fonction VOISINE de dix
lignes s'appelle `releveLesen`, sans accent. Renomme pour s'aligner sur la voisine
(`48ea8f57e`), apres mesure : **aucun appelant dans le depot, aucun banc ne lit ce nom**. Donc
`prüfen` n'etait pas le seul, et la question de L08 meritait bien d'etre posee largement — ce
que L15 demandait aussi, ses cartes derivees construisant des regex A PARTIR de noms trouves
dans le code.

---

## Les gardes de L16 — SIX a retourner, pas cinq, et `A#44` re-mesure

L16 n'a pas attendu mes verdicts : il a pris un worktree detache de ma branche (`30a0beed0`), y
a copie son fichier de tests et joue sa suite — **6 rouges / 32 verts sur 38**. Sa mesure vaut
mieux que ma liste, et elle la corrige : **mon « A ROUTER » n°10 n'en comptait que cinq parce
qu'il datait d'avant son commit `7dd7631c3`.**

### Les six, verifies un par un sur mon code

| Garde | Ce que mon code rend | Verdict |
|---|---|---|
| `A#42 quartalLabel` | « **Dez 2026–Jan 2027** » | **A RETOURNER.** Mesure confirmee a l'instant sur le jeu de donnees de `A#42` (lundis 28.12.2026 et 04.01.2027). |
| `A.2/LL635-643 ruheVerstoesse` | le chevauchement 06-14 / 10-18 est signale | **A RETOURNER.** Un chevauchement EST une violation, et le texte `if(gap>=0&&gap<11` n'existe plus. |
| `A.2/LL657-659 nextShifts` | plus de Schicht en 1970 | **A RETOURNER.** Un lundi illisible ne produit plus de Schicht. |
| `A#51 parseRegister` | une facture `bezahlt` sans brut encaisse rend **1000** au lieu de 0 | **A RETOURNER.** C'est ma correction, et je confirme l'intention : la regle testait `brutto>0` AVANT tout, donc un brut connu avec la colonne « eingegangenes brutto » vide rendait un encaisse de zero sur une facture payee. Desormais, quand `eingB` vaut 0, c'est le STATUT qui tranche — comme il le faisait deja quand le brut manquait. |
| `A.2/L536-540-①` | « 1.234,56 » rend **1234.56** au lieu de 0 | **A RETOURNER.** Verifie a l'instant : `deZahl("1.234,56")` → `1234.56`. Le point de milliers allemand n'est plus lu comme un separateur decimal. |
| `A.2/L536-540-②` | deux feuilles, meme numero → **deux lignes** | **A RETOURNER, et ce defaut VIVAIT encore chez moi il y a une heure.** C'est L16 qui l'a vu en mesurant sur l'arbre d'integration — « la seule moitie de ta liste qui reste ». Il avait raison, et la cause est a moi : **les deux defauts etaient nommes par la MEME ligne de son rapport et je n'avais traite que le premier.** Mesure et correction ci-dessous. |
| `A.2/L249 normTel` | « +49 (0)151 2345678 » rend **491512345678** | **A RETOURNER.** Verifie a l'instant. C'est S064-7 : un numero national allemand ne commence jamais par zero, donc ce zero-la est toujours l'interurbain, et « 490151… » etait un numero qu'aucun reseau ne joint — un lien tel:/WhatsApp mort SANS erreur. |

**Sur `A#42`, l'ambiguite que la coordinatrice releve dans mon rapport n'en est pas une, et je la
leve :** ce sont deux bancs avec deux jeux de donnees. Mesure des deux, a l'instant, sur mon
code — `quartalLabel` des lundis 29.12.2025 / 05.01.2026 → « **Dez 2025–Jan 2026** » (c'est le
banc de caracterisation de `src/lib/__tests__/dates.test.js`, mon n°1) ; des lundis 28.12.2026 /
04.01.2027 → « **Dez 2026–Jan 2027** » (c'est `A#42`, mon n°10). **Les deux sont justes pour
leurs propres donnees.** L16 mesure la seconde : il a raison.

### `A.2/L536-540-②` — un numero de facture reutilise sur une autre feuille etait jete EN SILENCE

Signale par L16 le 16.10.2026, apres qu'il ait verifie ma mesure de `A#44` en lisant le code
plutot qu'en me citant. **Il a trouve ce que je n'avais pas vu**, et le motif de mon oubli est
instructif : `A.2/L536-540` nommait DEUX defauts dans la meme ligne de son rapport, j'ai corrige
le ① (l'argent tape en texte, `deZahl`) et je n'ai pas relu la ligne jusqu'au bout.

`parseRegister` (`src/lib/excel.js`) creait son `seen` **HORS de la boucle sur les feuilles** :
le dedoublonnage des numeros portait donc sur tout le classeur. Or un registre de factures se
tient **une feuille par exercice** — la colonne « Jahr » est la, chaque ligne rendue porte deja
son `blatt`, donc la maison sait que les feuilles sont distinctes — et **la numerotation des
factures RECOMMENCE a chaque annee.**

**Mesure sur le code d'avant**, deux feuilles « 2025 » et « 2026 » portant chacune une
« RE-0001 », la seconde de 2 500 EUR :

```
lignes lues : 1
   2025 RE-0001 Chantier A (invente) 100 EUR
>>> LA LIGNE DE 2026 EST JETEE EN SILENCE — 2500 EUR perdus
```

Pas d'erreur, pas de total faux affiche a l'ecran : **une facture simplement absente du registre
lu.** C'est le pire mode de panne de la maison — celui qui ne se plaint pas.

**Corrige** : la clef du `seen` porte le nom de la feuille devant (separateur `\u0000`, qu'aucun
nom de feuille ni numero de facture ne peut contenir). **Le dedoublonnage INTRA-feuille ne change
pas d'un caractere** — il sert, pour une ligne d'en-tete repetee ou une ligne doublee par un
copier-coller — et le banc l'epingle aussi (⑥ bis : la PREMIERE gagne, comme avant). Bancs
`S062-excel.test.js` ⑥ et ⑥ bis, le ⑥ joue ROUGE sur le code d'avant (« expected 1 to be 2 »).

### `A#44 revDate` — J'AI RE-MESURE SA PROPOSITION, PAS CELLE QUE J'AVAIS REFUSEE

**Et il faut le dire d'abord : son argument n'est pas celui que j'avais rejete, et il est bon.**
Ce que la maison avait essaye et que deux etalons avaient refuse, c'etait de lire un jour nu en
heure LOCALE — ce qui donne un instant DIFFERENT par lecteur. L16 propose autre chose : puisque
L04 a pose `berlinInstant`, lire un jour nu comme **MINUIT A BERLIN**, ce qui donne le MEME
instant pour tous les lecteurs. Ce n'est pas le meme changement, et je l'ai donc pose pour de
vrai avant de repondre.

**Mesure du 16.10.2026, `revDate` modifie en `berlinInstant(j, m, t, 0)` pour un jour nu :**

| | |
|---|---|
| L'instant devient-il stable ? | **OUI.** `revDate("2026-03-30")` rend `2026-03-29T22:00:00.000Z` sous Berlin, sous UTC et sous Los Angeles. **Le point de L16 est exact.** |
| L'etalon l'accepte-t-il ? | **NON, et il rougit SOUS BERLIN.** `src/lib/__tests__/wortlaut-541-k12-der-nackte-tag-liest-sich-in-berlin.test.js` ⑧ porte DEUX exigences, et la premiere est litterale : `expect(revDate("2026-10-12").toISOString()).toBe("2026-10-12T00:00:00.000Z")`. L'etalon ne demande pas « un instant stable », il epingle **minuit UTC**, valeur exacte. La seconde exigence (le meme instant sous trois fuseaux) est satisfaite par la proposition de L16 ; la premiere ne peut pas l'etre. |
| Et ce banc est-il un hasard ? | **Non, c'est un marqueur de refus pose expres.** Son propre commentaire le dit : « Le n°278 et l'etalon n°252 tiennent a cette lecture : on la mesure ici, **pour que le prochain qui voudra "reparer" revDate trouve le refus ecrit.** » Je suis ce prochain, et le refus etait ecrit. |
| Collateral mesure | Sous `TZ=UTC` et `TZ=America/Los_Angeles`, la proposition fait quatre rouges sur ces deux fichiers au lieu de trois. **Les trois autres sont PRE-EXISTANTS** : mesure sur `origin/bugs947/base` intact, memes noms, meme compte (3 echecs / 39 verts sous UTC comme sous LA). Le quatrieme, ⑧, est le seul que la proposition ajoute — et c'est le marqueur. |

### CORRECTION DU 16.10.2026 — ma note portait un MAUVAIS NOM DE BANC, et la mesure refaite donne raison a L16 sur un point

La fenetre de bureau a demande que je redonne a L16 « les noms des deux bancs qui rougissent ».
En allant les chercher pour les lui envoyer, j'ai trouve que **ma propre note dans `dates.js`
nommait `agenten-zeit-datumsautoritaet.test.js` « ⑫ » — or ce fichier n'a AUCUN test numerote.**
La reference etait fausse. Je l'ai donc rejouee entierement, sur tout `src/lib/__tests__` sous
`TZ=Europe/Berlin`, et pour CHACUNE des deux formes que la correction peut prendre. Base de
comparaison : mon code commite rend **1 rouge** (le `quartalLabel` deja route).

| Forme | Rouges | Les bancs ajoutes |
|---|---|---|
| **A — jour nu a MINUIT LOCAL** (ce que la maison avait essaye) | 3 | `wortlaut-541-k12-der-nackte-tag-liest-sich-in-berlin.test.js` ⑧ « CE QUI NE CHANGE PAS — un jour nu reste l'instant stable que les deux etalons exigent » **et** `wortlaut-541-k14-die-latenten-paare-zaehlen-berliner-tage.test.js` ⑥ « LES JOURS RESTANTS — le MEME INSTANT rend le meme compte sous tous les fuseaux (etalon n°252) ». **Ce sont bien « deux etalons d'une meme voix ».** |
| **B — jour nu a MINUIT A BERLIN**, par `berlinInstant` (ce que L16 propose) | 2 | **k12 ⑧ seul. K14 ⑥ PASSE** — son exigence est precisement l'instant stable, et la forme B la satisfait. |

**Ce que cette correction change, et il faut le dire net : la forme B est strictement meilleure
que celle que la maison avait refusee, et L16 a raison de la distinguer.** Elle satisfait un des
deux etalons qui avaient parle. Le refus ne tient plus que sur **UNE assertion d'UN banc** :

```js
expect(revDate("2026-10-12").toISOString()).toBe("2026-10-12T00:00:00.000Z")
```

L'etalon n'y epingle pas « un instant stable » — il epingle **minuit UTC, valeur litterale**. La
seconde assertion de ce meme ⑧ (le meme instant sous trois fuseaux) est satisfaite par la forme B.

**Mon verdict reste REJETE, parce qu'un lot ne leve pas un marqueur d'etalon** — son commentaire
dit mot pour mot qu'il est la « pour que le prochain qui voudra "reparer" `revDate` trouve le
refus ecrit ». **Mais ce n'est plus un refus de conception, c'est une decision d'une ligne, et
elle appartient a la maison.** Si elle la prend, `k12 ⑧` est a retourner avec, et son commentaire
a reecrire. Note corrigee dans `dates.js` au-dessus de `revDate`, avec les deux formes et les
noms exacts.

**Donc : `A#44` reste REJETE, et le motif est maintenant plus fort qu'il ne l'etait.** Ce n'est
plus « la maison a deja essaye autre chose », c'est « j'ai essaye EXACTEMENT ce que L16 propose,
et l'etalon le refuse dans la zone de la maison elle-meme ». **Si la fenetre de bureau veut
malgre tout que `revDate` rende minuit a Berlin, c'est une decision qui defait un etalon, et il
faut qu'elle le sache et qu'elle le dise** — ce n'est pas un refus de lot qu'on peut lever en
silence. Le remede que L16 a raison d'invoquer existe et il est deja en service : comparer un
jour ECRIT a un INSTANT se fait par `berlinTag` / `berlinTageDiff` / `isoJahr` / `isoWeek`, AU
SITE D'APPEL — et c'est exactement ce que j'ai fait dans `dokument/leser.js`, `dokument/suche.js`
et `heuteIso` / `heuteMonat`.

### `A#5-②` — L16 a raison, et son faux vert n'est pas un faux de ma part

Il ressort VERT sur ma branche, et L16 dit que c'est un faux vert **de son cote** : son test ne
regarde que les deux anciennes listes, et ma troisieme (`DUPLIKATION_HINWEIS_SPEICHER`,
`baustelleCascade.js:330`) est a cote. Sa conclusion — « pas a garder tel quel NI a retourner,
mais a RE-VISER, et son adresse a change » — est juste, et **je n'ai rien a y faire : ma moitie
est posee et documentee, l'autre moitie est `dupB` dans `legacy/App.jsx`, qui appartient a
L01** (« A ROUTER » n°6). Je le note ici parce que L16 releve que c'est **le seul point de la
campagne ou un travail peut se perdre entre deux lots**, et qu'il faut donc une adresse, pas un
verdict.

### Qui a la main pour retourner les six

Pas moi, et la mesure est simple : ces gardes vivent dans `src/__tests__/bugs947/l16/`, qui
n'existe que sur `origin/bugs947/l16-ancienne-main`. **Mon perimetre ne contient aucun fichier
de ce dossier, et je ne peux pas ecrire sur cette branche.** Mon avis, puisqu'il est demande :
c'est a L16 de les retourner, parce qu'il a ecrit la mesure et qu'il sait ce qu'elle visait —
et sa recommandation de calendrier me parait juste aussi (retourner APRES la fusion de L04, un
seul commit, vert immediatement, plutot que de laisser sa suite rouge sur base et d'en faire un
piege a lecture). Mais c'est la fenetre de bureau qui designe, pas moi, et son mandat « ancienne
main, lecture seule » est a elle de lever ou non.

---

## Les deux conflits, zone par zone — mesure contre `b326c6b93`

**Mesure refaite le 16.10.2026 a 10h15, contre la tete COURANTE de l'integration
(`b326c6b93`). Ma mesure precedente datait de `85a20f042` : l'integration avait bouge deux
fois depuis, et ma conclusion sur `suche.js` etait FAUSSE.** C'est exactement l'erreur que je
reproche aux autres depuis ce matin — citer une reference qu'on n'a pas rouverte soi-meme — et
elle est de moi.

`git merge-tree --write-tree origin/bugs947/integration origin/bugs947/l04-lib-donnees`
(n'ecrit rien) : `smart/dossierBestand.js` et `modules/material/logic.js` fusionnent PROPREMENT ;
`dokument/leser.js` et `dokument/suche.js` sont en conflit. Inchange de ce cote.

### `src/lib/dokument/suche.js` — PRENDRE CELLE DE L'INTEGRATION, EN ENTIER

L'integration porte **cinq correctifs que ma branche n'a pas**, tous invisibles a la
resolution parce que ma version compile et passe mes bancs :

| zone | l'integration | ma branche | verdict |
|---|---|---|---|
| `RE.betrag` | admet le point des MILLIERS : `1.234,50 €` (S056-8, S057-1) | ne l'admet pas | **elle** |
| `woerter`, la regex de coupure | garde `1.234,50 €` en UN mot | le coupe en deux, il part en texte libre | **elle** |
| lecture de l'euro | `.replace(/\./g,"")` avant `Number` | pas de retrait | **elle** |
| `anrGrenze` + `esc` | « A-1 » ne trouve plus « A-104 » (S056-6) | `includes`, la sous-chaine passe | **elle** |
| repli du numero NU (BELEGNR) | exige >= 4 chiffres ET un morceau ENTIER (S056-7) | `endsWith` large, des pieces etrangeres sortent | **elle** |

Et sur les deux defauts que j'avais trouves, **elle est deja reparee, autrement et aussi
bien** : son `.replace(/^(BELEG|RE|NR|LN|R)-?/, "$1-")` et son
`roh.replace(/^(?:BELEG|RE|NR|LN|R)/, "")` sont tous deux ordonnes du plus LONG au plus court.
Le correctif de L05 couvre le mien. **Je n'apporte donc qu'UNE chose sur ce fichier, et ce
n'est pas une reparation** : remplacer l'emprunt de midi (`new Date(d + "T12:00:00")`) et le
helper local `isoWochenJahr` par `isoWeek(d)` + `isoJahr(d)`. Mesure honnete de ce que ca vaut :
son `isoWochenJahr` calcule bien l'annee du JEUDI, donc **il est correct**, et pour un jour nu
passe a midi local les champs locaux donnent le bon jour dans tout fuseau a moins de 12 h.
C'est une SIMPLIFICATION — une autorite nommee au lieu d'un helper local plus un
contournement — pas la reparation d'un defaut vivant. **Elle ne vaut pas le risque de perdre
les cinq : qu'on prenne son fichier, et ma simplification repassera apres le train si la
maison la veut** (elle demande `isoJahr`, qui n'existe pas encore sur l'integration).

### `src/lib/dokument/leser.js` — ZONE PAR ZONE, trois a moi, une a elle

L'integration n'a ajoute que trois choses a ce fichier depuis la base, et **ma version en
annulait deux** :

| zone | prendre | pourquoi |
|---|---|---|
| l'import, l.40-46 | **UNION** | le mien depuis `dates.js` (`isoJahr, berlinTag, berlinTagPlus`) **ET** le sien `import { berlinTagEnde } from "../../modules/material/logic.js"` avec son commentaire S051-7. Oublier le second casse la compilation du quatrieme bloc. |
| `tagIso`, l.81 | **MOI** | elle a TOUJOURS `isoDay(d)` sur `b326c6b93` — verifie par moi sur sa tete, pas sur parole. C'est le cas ou « prendre la version de l'arbre » est le mauvais reflexe : ici l'arbre est l'ANCIEN. Mon E1 (`berlinTag(d)`) est la reparation. |
| `tageZwischen` + `isoWochenSchluessel` | **MOI**, et **c'est deja reconcilie** | sa ligne `if (!a && b) return [b]` (S051-8 : une seule borne est un jour, laquelle que ce soit) vivait DANS la fonction que j'ai reecrite. Ma reecriture l'effacait sans bruit. **Je l'ai portee sur ma branche**, avec son banc et sa preuve rouge : il n'y a plus rien a arbitrer ici. |
| `fuerObjekt`, l.577 | **ELLE** | S051-7 — un `stichtag` ecrit en JOUR nu vaut « la fin de ce jour-la, a Berlin » (`berlinTagEnde`). **Ma version est le socle pur sur cette fonction : je n'y ai rien touche.** La prendre serait une regression franche, et c'est la zone la plus facile a perdre parce qu'elle est loin des trois autres. |

### Ce que cette mesure dit, et qui n'est pas agreable

Trois des six correctifs en jeu ne se perdraient avec **aucune erreur, aucun banc rouge,
aucune trace** : une facture a point de milliers redevient du texte libre, « A-1 » retrouve
« A-104 », une piece datee seulement par son `bis` retombe dans « sans date ». **Un conflit se
voit ; une resolution fichier-par-fichier d'un conflit, non.** La regle que j'en tire pour moi,
et elle vaut pour tout lot parti de `base` : avant de dire « prends ma version », mesurer ce
que l'integration a ajoute depuis la base SUR CE FICHIER — `git diff base integration -- <f>` —
et non pas seulement ce que le conflit affiche.

## A ROUTER — ce qui tombe hors de mon perimetre

1. **`src/lib/__tests__/dates.test.js` l.76-79** (sous-dossier de `src/lib/`, donc L05/L14) — banc de caracterisation nomme « quartalLabel a cheval sur deux annees : l'annee de depart est PERDUE (bizarrerie) ». S047-3 / defaut 42 corrige cette bizarrerie, demandee par mon lot ET par L16 (dont le test `A#42` exige l'inverse de ce banc). **Attendu a retourner : `"Dez 2025–Jan 2026"`.** C'est le SEUL rouge que mes corrections laissent dans `src/lib/__tests__` sous `TZ=Europe/Berlin`.
2. **`src/lib/format.js` l.203 (commentaire)** — il promet « 1.750,00 € » quand `euro` rend « 1750,00 € », et c'est ce commentaire qui a cause S064-4 / S065-3. Le corriger demande de trancher : soit le commentaire s'aligne sur les quatre bancs (ma recommandation, une ligne), soit `euro` change et les quatre bancs avec lui, dont un montant ECRIT AU JOURNAL. Ce n'est pas une question de lot, c'est une question pour le propriétaire.
3. **`src/i18n.auto.js`** — la nouvelle phrase de `DROLE_DESC.statistiker` (« Rentabilität je Baustelle · Kosten-Zuordnung (Vorschläge) · Kostenmodell · Defizit-Analyse ») n'a pas d'entree : les cinq langues autres que l'allemand afficheront l'allemand pour cette seule ligne. L'ancienne clef (avec « · Gewinn-Cockpit ») est a remplacer dans les cinq blocs. Les bancs de traduction restent verts.
4. **`src/legacy/App.jsx:3296`** (L01) — le repli « 0000 » de la porte de connexion. S062-8 a ferme la fabrique du PIN ; tant que la porte accepte « 0000 » pour une fiche sans PIN, une fiche posee par un AUTRE chemin garde le trou. Et il reste a exiger un changement a la premiere ouverture.
5. **La primitive de SUPPRESSION d'un Lohnsatz / Funktionszusatz** (`src/data/repositories/stammdatenTabellen.js`) — S085-3 les NOMME (`bericht.lohnVerschwunden`) ; les effacer demande une ecriture que `STANDARD_SCHREIBER` ne porte pas. Celui qui retire un taux le voit maintenant dans le compte rendu, mais la ligne reste dans sa table.
6. **`src/legacy/App.jsx:2614` et `:2682`** (L01) — `addWeek` et `copyWeek` inserent puis re-trient `data.weeks` sans remapper `state:hinweise`, dont la clef porte l'INDEX de semaine (defaut X5). Les lecteurs (`lib/woche.js:1250` chez moi, `lib/planNachricht.js:159` hors de mon perimetre) lisent la bonne clef ; c'est l'ecrivain qui la fait mentir. Et `src/legacy/App.jsx:8472` (`dupB`) doit passer `plan.wi` a `nachDuplikationReindexieren` pour que ma troisieme famille serve.
7. **`src/modules/kraftstoff/components/KraftstoffAnfrage.jsx` l.131 et l.359, `src/legacy/App.jsx:15265`** — ils ne lisent que `status` d'`adressePruefen`. Le motif est desormais la (`grund`, `geprueft`) : une ligne par site suffit pour qu'un 429 ou un tunnel cesse de s'annoncer « Adresse nicht gefunden » et de bloquer la demande de carburant d'un salarie dont l'adresse est juste.
8. **`src/modules/verlauf/aktionen.js`** — rien a faire, et c'est une decision : l'annexe 014 N'OUVRE PAS de nouveau code d'action de journal, precisement pour ne pas reclamer une entree `AKTION_LABEL` et cinq traductions hors perimetre. La trace vit dans l'enregistrement lui-meme (`quittiert`). Si la coordination prefere une ligne de Verlauf, le code et son libelle sont a poser ensemble.
9. **`src/__tests__/lauf4/ecran-p5.test.js` ⑤** — ROUGE SUR LA BASE INTACTE, et pas de mon fait : il attend `App.jsx:5536` quand le registre dit `App.jsx:5542`. Les fichiers accuses (`scripts/v10/lauf4/ecran/p5.mjs`, `src/legacy/App.jsx`) sont hors de mon perimetre. Verifie sur `origin/bugs947/base`.
10. **Les cinq gardes de la partie C que L16 a ecrites** (`src/__tests__/bugs947/l16/`) — ce dossier ne vit que sur `origin/bugs947/l16-ancienne-main`, je ne peux donc pas les retourner. Elles rougiront a la fusion, et c'est leur objet : **`A#42`** (quartalLabel — attendre « Dez 2026–Jan 2027 »), **`A#44`** (revDate en minuit UTC — **a GARDER tel quel** : voir le refus du defaut 44, c'est la mesure de l'etalon), **`A#5-②`** (`DUPLIKATION_PIPE_SPEICHER` sans « state:hinweise » — **a GARDER tel quel** : la clef est bien dans sa propre famille, `DUPLIKATION_HINWEIS_SPEICHER`, et c'est le point du refus de la « ligne unique »), **`A.2/ruheVerstoesse`** (exige `[]` sur deux postes qui se chevauchent — a retourner : un chevauchement EST une violation, et le texte `if(gap>=0&&gap<11` n'existe plus), **`A.2/nextShifts`** (exige une Schicht en 1970 — a retourner : un lundi illisible ne produit plus de Schicht). `A#5-①` est un temoin entierement simule et appartient a L01.

11. **~~L'ADOPTION de `berlinTeile` / `berlinInstant`~~ — FAITE** (`6c3238317`, perimetre etendu par le propriétaire le 16.10.2026). `material/logic.js` importe les deux portes et ses trois lecteurs prives sont supprimes ; l'emprunt de MIDI de `dokument/leser.js` et `suche.js` est retire. Voir la section « Perimetre etendu ». **Ce qui reste de cette famille est n°14 et n°15.**
12. **1213 citations de ligne devenues fausses, dans 96 fichiers** — et c'est une tache de FUSION, pas de lot. Mes corrections deplacent des lignes dans `src/lib/*.js` ; tout ce qui cite un `src/lib/<fichier>.js:<ligne>` en dur pointe maintenant a cote. Releve du 16.10.2026 (`/tmp/claude-0/zitate.mjs`, balayage de `src`, `scripts`, `docs`) : la quasi-totalite est de l'artefact genere sous `docs/AUTOPILOT/VT2609/LAUF-4/`, qui se regenere ; **trois bancs en rougissent** — `src/__tests__/gate-sweep.test.js` (« hors banc n'est pas une phrase »), et `src/__tests__/lauf4/kontrollen.test.js` ① (« les fichiers de jour sont exactement ce que le generateur rend ») et ⑦ (« chaque motif cite se lit a sa ligne de source ») ; **deux fichiers tenus a la main demandent une vraie retouche** — `scripts/v10/lauf4/kontrollen.mjs` (39 citations) et `scripts/v10/lauf4/register-spalten.mjs` (2, dont `src/lib/storage.js:682`) ; plus l'instantane `src/diagnose/gate-sweep.json`. Je ne les ai pas touches : ils sont hors perimetre, et les regenerer demande de lancer un script qui ECRIT, ce que mes consignes interdisent. `src/lib/dates.js` est le plus deplace (32 citations, toutes au-dessus de la ligne 222, toutes decalees de +46 par la reecriture de `isoWeek` et son en-tete). **A faire une fois, apres la fusion des seize lots, pas seize fois.**
13. **Trois rouges qui ne sont pas de mon fait, verifies sur la base intacte** (arbre de travail temoin en `git worktree`, `origin/bugs947/base`) — `src/__tests__/agenten-bauB-app-material-monatsschloss-und-rollen.test.js` C6 (« `mutMat` porte desormais la garde, et les trois gestes lui donnent le `tag` ») et les deux de `src/modules/antraege/__tests__/agenten-szenario-s19-recht-entzogen-lohnwoche.test.js` ⑧. Ils accusent des fichiers hors de mon perimetre. Je les signale pour qu'ils ne me soient pas attribues a la fusion ; voir aussi n°9.

14. **`src/modules/smart/components/DossierSchirm.jsx` l.146 — l'appel de `berlinInstant` le plus utile du depot, et il tient sur une ligne.** `tagAlsIso` fabrique le `bis` d'un report avec `new Date(jahr, monat - 1, tag, 6, 0, 0, 0).toISOString()` : **six heures du matin DANS LE FUSEAU DU NAVIGATEUR.** La Koordination choisit un JOUR (« le dossier revient le 20 novembre ») et la maison range 06:00 de la machine qui a clique. Depuis un poste a Los Angeles, le dossier revient a 15:00 heure de Berlin ; depuis un poste assez a l'est, il revient la VEILLE a Berlin. Le remplacement est `berlinInstant(+m[1], +m[2], +m[3], 6)` plus l'import. Je ne l'ai pas fait : c'est un ecran, hors des trois modules que le propriétaire a nommes. **Ma correction de `dossierBestand.js` (E4) est juste AVANT comme APRES ce changement**, puisqu'elle compare des instants — il n'y a donc aucune urgence de synchronisation, seulement un gain.
15. **Quatre copies privees de `isoJahr` qui restent, toutes sur les champs LOCAUX** — `src/lib/lnw.js` l.209, `src/lib/bedarfsprognose.js` l.177, `src/lib/navigation/adresse.js` l.46, `src/modules/ln/postfach.js` l.132 (`isoJahrVonTag`), plus `src/modules/bestaetigung/repository.js` l.241 (`isoJahrKw`) qui en fait autant. `dates.js` exporte desormais `isoJahr`, nomme sur Berlin et calcule exactement comme `isoWeek` pour que les deux ne puissent pas se contredire. **CORRECTION DU 16.10.2026 — une premiere redaction de cette ligne disait « les deux premiers sont dans MON perimetre » : c'etait FAUX pour `lnw.js`, qui appartient a L03** (il est nomme neuf fois dans `L03-lib-paie-et-plan.md`). Je ne l'ai jamais modifie — verifie : l'intersection entre mes 36 fichiers `src/lib/*.js` modifies et la liste de L03 est VIDE, et `torwache.js` (L15) n'y est pas non plus. **Celui qui est a moi est `bedarfsprognose.js`, et lui seul.** Je ne l'ai pas adopte, et c'est un choix : il est deja corrige, teste et commite plus haut dans ce lot, et le rouvrir pour une substitution a comportement identique sous Berlin, a quelques heures de la fusion de seize branches, est un risque sans gain mesurable. La substitution est mecanique et sans danger apres la fusion — et il faut la faire dans le MEME commit que la suppression du `function isoJahr` local, sinon l'import et la declaration locale se heurtent (SyntaxError, pas un silence : c'est le seul cas ou le piege des noms aboie).

16. **TROUVE EN VERIFIANT L16, NON CORRIGE, ET LE MOTIF EST UNE DECISION : `state:zeitbefunde` n'est pas dans la cascade de suppression d'une Baustelle.** L16 a signale que sa ligne `X11` comptait sept familles « dont le Zeitbefund que j'avais manque ». J'ai mesure plutot que de me ranger derriere son attribution a L01, puisque la cascade (`src/lib/baustelleCascade.js`) est a moi.

    **Ce que la mesure dit.** (a) La famille a un ECRIVAIN et un LECTEUR : `modules/zeitbefund/logic.js` l.50 (`ZEITBEFUND_KEY`) l'ecrit, tout le module la lit. Ce ne serait donc PAS une clef morte. (b) **La maison considere deja cette famille comme purgeable** : `src/lib/dispo/kw41Loeschplan.js` l.355-364 la purge « par `sid` ou `ort.weekTag` » pour une suppression de SEMAINE, motif inscrit en clair. (c) Ma cascade ne la nomme pas du tout — `grep -i zeitbefund src/lib/baustelleCascade.js` rend zero. (d) Et elle POURRAIT l'atteindre : `baustellenLoeschplan(weeks, { weekTag, bi, ... })` recoit la semaine et les coordonnees, et un enregistrement porte `ort: { weekTag, bi, d, pi }`. Le predicat serait `ort.weekTag === weekTag && ort.bi === bi`, **et les enregistrements dont `ort` est `null`** — la forme jour+personne, pour un homme qui n'etait pas planifie — **ne doivent PAS etre purges**, faute de coordonnees pour les attribuer.

    **Pourquoi je ne le construis pas, et c'est a trancher, pas a oublier.** Ce defaut n'est sur la liste de personne : il n'est pas dans mes 81, L16 l'attribue a L01, et aucun routage ne me l'a confie. Et ce n'est pas une correction ordinaire — **c'est une fonction qui SUPPRIME les donnees d'un homme.** Un predicat faux ici n'affiche pas un mauvais total : il efface des heures travaillees. Poser une purge non demandee sur une famille non assignee, a quelques heures de la fusion de seize branches, est exactement le geste que mes consignes m'interdisent d'inventer. **Je le mesure, je l'ecris, et je le laisse a la fenetre.** Si elle me le confie, le predicat ci-dessus est pret et le precedent de `kw41Loeschplan` en donne la forme ; j'ajouterais un banc qui mesure d'abord que les enregistrements sans `ort` survivent.

    **RENFORCEMENT DU 16.10.2026, 10h05 — mesure donnee par L16 et verifiee ici avant d'etre inscrite.** Ma raison de commencer le banc par les enregistrements sans `ort` etait une intuition ; elle est en realite une CONTRAINTE DE CONSTRUCTION, et c'est plus fort. `zeitbefundId({sid, tag, person})` (`modules/zeitbefund/logic.js` l.94-102) rend **`s:<sid>|p:<personne>` quand il y a un sid, et `t:<jour>|p:<personne>` QUAND IL N'Y EN A PAS** — relu a l'instant, les deux branches sont la. Et `ort` n'est pose qu'a **UN seul endroit**, `modules/zeitbefund/adapter.js` l.155 : `ort: { weekTag, bi: e.block, d: e.tag, pi: e.pi }`, c'est-a-dire **depuis un Einsatz DU PLAN**. Donc des Zeitbefunde sans coordonnees existent **par construction** — la forme jour+personne, pour quelqu'un qui n'etait PAS planifie. Un predicat `ort.weekTag === weekTag && ort.bi === bi` ne peut pas les attribuer a une Baustelle ; il ne doit donc pas y toucher, et **ce n'est pas une precaution, c'est la moitie du contrat**.

    **ET L'ADRESSE EST TRANCHEE, par L16, contre ma propre suggestion.** Je lui avais propose d'annexer la famille a sa ligne `X11` comme une « septieme famille a deux adresses ». **Il a refuse, et il a raison** : `X11` est le RENOMMAGE (un employe change de nom, ses rattachements par nom se detachent) ; ce que j'ai trouve est la SUPPRESSION d'une Baustelle qui laisse des Zeitbefunde orphelins. **Meme magasin, mecanisme different, geste different, lot different** — et ce n'est dans aucune de ses 122 lignes. **C'est donc une LIGNE NEUVE, et elle est a moi** ; il l'a inscrite a son rapport sous mon nom (`e86ef4249`, section E.10) sans gonfler ses quatre comptes. Sa phrase vaut d'etre gardee : « la precision du routage vaut plus que la taille de ma liste ».

17. **BALAYAGE DES SEIZE BRANCHES (16.10.2026, 10h25, lecture seule) — UN SEUL AUTRE LOT EST EN CONFLIT, ET SON CONFLIT EST PLUS DANGEREUX QUE LES MIENS.** Apres m'etre trompe sur `suche.js`, j'ai passe la regle sur TOUTES les branches plutot que sur les miennes : `merge-tree` de chacune des seize contre `b326c6b93`, puis `git diff bugs947/base bugs947/integration -- <fichier>` sur chaque conflit (script en scratchpad, n'ecrit rien). **Resultat : deux lots en conflit, pas quinze.** L04 (mes deux `.js`, section « Les deux conflits, zone par zone ») et **L15, sur `src/diagnose/gate-sweep.json`**. Les quatorze autres : zero conflit.

    **Pourquoi celui-la est le pire des trois.** `src/diagnose/gate-sweep.json` n'est pas un fichier tenu a la main, c'est une **MESURE ENGENDREE** : son propre en-tete porte `"quelle": "src/__tests__/gate-sweep.test.js"`, ce test l'**ECRIT** (`writeFileSync(ZIEL, ...)` l.295, et son en-tete l.30 dit « LE FICHIER PRODUIT EST LA MEMOIRE »), il est aussi produit par `scripts/v10/gardes/gate-sweep.mjs`, et **il est lu partout**.

    **CORRECTION DU 16.10.2026, 10h32 — j'avais ecrit « deux bancs », et c'etait tres en dessous.** La coordination a mesure 14 lecteurs et L16 en a compte 26 ; les deux chiffres etaient justes pour deux denominateurs differents et aucun n'etait le mien, donc je l'ai remesure moi-meme en separant trois familles — parce qu'un fichier qui le MENTIONNE en commentaire n'est pas un lecteur, et c'est l'erreur que la coordination s'est elle-meme attrapee sur `sammler.js` :

    | famille | nombre | ce que c'est |
    |---|---|---|
    | **import statique** | **5** | dont **DEUX ECRANS DE PRODUCTION** : `src/modules/diagnose/components/DiagnoseView.jsx` et `GateSweepTafel.jsx` (atteints depuis `modules/diagnose/index.js`, hors `__tests__`), plus `n448`, `aktionen-erreichen` et `lauf4/register-tafel` |
    | **lecture a l'execution** (`readFileSync`/`JSON.parse`) | **19** | 10 bancs (`kontrollen`, `heritage`, `woche3`, `banc-spielen`, `invariant-refus-motif-plein`, `befunde-01`, `befunde-03`, `profile`, `seiten-abdeckung`, et son propre producteur `gate-sweep.test.js`) et 9 outils sous `scripts/v10/` (`liens.mjs`, `register-spalten.mjs`, `bilan.mjs`, `kontrollen.mjs`…) |
    | **simple mention** en commentaire | 17 | PAS des lecteurs : ils en parlent, ils ne le lisent pas |

    **Donc 24 lecteurs reels, et 41 fichiers qui le citent.** Reconciliation des trois comptes : les 14 de la coordination sont les lecteurs reels **sous `src/` seulement** (je mesure 15), les 26 de L16 sont les fichiers **citant sous `src/` seulement** (je mesure 24). Mon « deux » ne correspondait a aucun denominateur : c'etait les deux que j'avais vus passer dans un grep, pas un compte.

    **Ce que ca change a l'argument : il s'aggrave.** Le nombre arbitre a la main n'est pas seulement ce que des bancs affirment — **c'est ce que l'ecran Diagnose MONTRE au Master en production.**

    **ET LE PIRE REFLEXE EST PIRE ENCORE, mesure donnee par L16 et verifiee ici : la version de la BASE N'A PAS DE CHAMP `regelGeaendert` du tout** (`ABSENT`, la ou les deux autres portent `DOUBLE CLICK, IDEMPOTENCE`). Prendre « la plus simple » n'effacerait donc pas seulement 48 rouges : **elle effacerait la trace ecrite du durcissement**, et plus personne ne saurait pourquoi il y en avait 59.

    Les trois versions en presence ne sont pas trois etats d'un fichier, **ce sont trois mesures prises a trois moments** :

    | version | engendree le | gruen | ROT | ohne |
    |---|---|---|---|---|
    | `base` | 15.10 14:27 | 4086 | **11** | 3295 |
    | `integration` | 16.10 06:48 | 4040 | **59** | 3293 |
    | `l15-gardes-droits` | 16.10 07:13 | 4011 | **61** | 3320 |

    **Arbitrer ce conflit a la main, c'est CHOISIR UN NOMBRE DE ROUGES** — et le nombre choisi devient ce que deux bancs affirment ensuite. Prendre celle de la base, ce que « garder la version la plus simple » produirait, effacerait 48 rouges. **Et ces 48 ne sont pas une degradation : le fichier porte son propre motif, champ `regelGeaendert`** — deux regles DURCIES, `DOUBLE CLICK` (« une garde d'EXISTENCE ne compte plus comme garde de second clic : la condition doit interroger ce que le premier clic a CHANGE ») et `IDEMPOTENCE` (« elle ne se lit plus dans la PRESENCE du mot `id:` mais dans une ADRESSE stable »). Les rouges de plus sont le fruit **VOULU** du durcissement ; revenir en arriere effacerait le durcissement AVEC les rouges, sans erreur et sans banc rouge. **C'est un plafond de banc abaisse en silence, c'est-a-dire ce que la consigne interdit a chacun des seize lots.**

    **MESURE DU 16.10.2026, 10h36 — LA QUESTION « SON 61 EST-IL LE MEME DURCISSEMENT QUE LE 59 ? » EST TRANCHEE, ET PAR LES FICHIERS, SANS ATTENDRE LA REPONSE DE L15.** L16 l'avait posee dans sa forme utile (si elle porte un durcissement de plus, le reengendrement ne suffit pas, son durcissement partirait avec la resolution). Elle se mesure :

    | ce qui a ete compare | resultat |
    |---|---|
    | `kontrollen`, `regelGeaendert`, clefs de tete | **IDENTIQUES** entre `integration` et `l15` |
    | `kriterien` (la chaine des criteres) | **DIFFERENTS**, et d'une seule chose : `gelernt[] + "korpusOhneRang"` chez L15 |

    **Donc NON : son 61 n'est pas la meme mesure que le 59.** Il porte un critere appris de plus, et **`regelGeaendert` ne le mentionne pas** — la piste d'audit du fichier est muette sur ce point precis, alors qu'elle documente les deux autres durcissements. C'etait exactement le cas dangereux.

    **MAIS LE MOT VIT DANS LE SOURCE, PAS SEULEMENT DANS LA SORTIE, ET C'EST CE QUI SAUVE TOUT.** `korpusOhneRang` est a `scripts/v10/gardes/gate-sweep.mjs:2413-2419` — **dans le PRODUCTEUR lui-meme**, dans sa liste `gelernt`, avec son motif en commentaire et son attribution (« (L09) — le corpus d'une porte ne depend plus du… ») — et a `src/__tests__/lauf4/kontrollen.test.js:140`. Zero occurrence source sur `base`, zero sur `integration`, trois fichiers sur `l15`.

    Et ces deux fichiers **FUSIONNENT PROPREMENT** : le `merge-tree` de L15 contre l'integration ne met en conflit QUE le `.json` (`Auto-merging src/__tests__/lauf4/kontrollen.test.js`, aucun conflit sur le `.mjs`). **Verifie sur l'arbre d'essai** (`0378a3d93`, ecrit nulle part) : `korpusOhneRang` y est present **deux fois** dans `gate-sweep.mjs`.

    **CONCLUSION, ET ELLE EST MEILLEURE QUE L'ESPOIR : le reengendrement SUFFIT, et c'est desormais prouve et non suppose.** Le durcissement de L15 est dans le producteur, le producteur survit a la fusion, donc la mesure reengendree appliquera son critere. Le `.json` est une pure SORTIE : son arbitrage n'a aucune importance des lors qu'on le reengendre. **Je ne predis pas le chiffre** — le produire demanderait de lancer un script qui ECRIT, ce que mes consignes interdisent ; je mesure seulement que le critere sera la.

    **FERMETURE DU 16.10.2026, 10h40 — L'ATTRIBUTION A L09 EST TRANCHEE SUR LA MOITIE QUI COMPTE, ET OUVERTE SUR L'AUTRE.** J'avais lu « (L09) » dans le commentaire du producteur et REFUSE de conclure, en disant qu'un commentaire n'est pas une mesure. La coordination a fait la mesure que je n'avais pas faite : `git log -S 'korpusOhneRang' -- scripts/v10/gardes/gate-sweep.mjs` rend **`e4de1bf23`**, qui ne vit que sur `l15-gardes-droits` et qui est **l'un des trois commits de son propre train de ce matin**. **L'AUTEUR DU CODE EST DONC L15, c'est mesure, et mon hypothese d'un critere de L09 qu'elle transporterait est FAUSSE.** Je l'accepte sans reserve.

    **En revanche l'argument de convention avance pour ecarter le « (L09) » ne tient pas, et je l'ai verifie moi-meme.** Il disait que la parenthese attache le nom du lot a l'identifiant qui PRECEDE, l'exemple etant `` `zuruecknehmenEntscheid` (L11) `` deux lignes plus haut. Mais les deux parentheses ne sont pas a la meme place : celle de `(L11)` est **au milieu d'une phrase, apres un identifiant** ; celle de `korpusOhneRang (L09)` est **en TETE de puce, juste apres le nom du critere** — c'est-a-dire exactement la position qu'occupe `` `reinerEntscheid` (meme mesure) `` dans la puce precedente, ou la parenthese qualifie **le critere** et pas un identifiant. Position differente, role different. Et le commentaire de `korpusVon`, vers lequel la note renvoie explicitement (« Voir le commentaire de `korpusVon` »), **ne nomme aucun lot** : le source n'explique donc pas ce « (L09) ».

    **Ce qui reste donc vrai, et c'est la forme exacte a router** : l'ecriture est de L15, mesuree ; le credit « (L09) » est dans la position que le fichier reserve a la qualification du critere, il n'est explique nulle part dans le source, et **seul L09 peut dire de quoi il est credite** — probablement la porte ou la mesure qui a fait VOIR le critere, ce qui n'est pas l'ecrire. La note d'une ligne a L09 est donc justifiee, non pas « au cas ou » mais pour cette raison precise. **Et la moitie qui decide de la fusion est inchangee : le critere ne vit que sur la branche de L15** (0 fichier source sur la base, 0 sur l'integration, 3 chez elle), donc fondre L15 n'est pas optionnel.

    **Le compte des lecteurs s'arrete ici, d'un commun accord et sans l'avoir ferme.** Trois sessions ont mesure trois fois : moi 24 lecteurs / 41 citant, la coordination 19 / 43 apres avoir retrouve cinq lectures par variable que son premier compte de 14 manquait, L16 24 / 41 apres correction. **Il reste cinq d'ecart entre son compte et le mien, et aucun de nous ne le cherche** : il ne change aucune decision, et le chiffre qui decide n'est pas le total mais le DEUX — les deux ecrans de production. Trois mesures independantes convergent sur celui-la, et c'est le seul qui change la nature de l'argument au lieu de son echelle. **Noter un nombre sans son critere a cote est l'erreur commune des trois comptes** ; c'est la forme que L16 en a tiree et je la garde : « 26 fichiers » ne veut rien dire, « 26 citant, 24 lisant, 2 en production » veut dire quelque chose, et c'est le troisieme qui decide.

    **Et le corollaire est l'avertissement actionnable : si le train NE reengendre PAS, aucun des trois chiffres n'est defendable.** Le 59 a ete mesure SANS le critere de L15 ; le 61 a ete mesure sur un arbre qui ne portait pas les autres fusions de l'integration. Ni l'un ni l'autre ne decrit l'arbre fusionne. Ce n'est donc pas « prendre la plus recente » : c'est reengendrer, ou assumer un chiffre faux.

    **La bonne resolution n'est aucune des trois : REENGENDRER le fichier sur l'arbre FUSIONNE**, par son propre producteur, apres la fusion. Toute resolution a la main decrit un arbre qui n'a jamais existe. Pour debloquer la fusion, l'une des deux recentes passe comme valeur provisoire — le contenu sera remplace — **a condition que le reengendrement suive DANS LE MEME TRAIN**, avant que `n448` et `aktionen-erreichen` ne comptent pour quoi que ce soit. Sinon le train sort avec un chiffre de rouges qui n'est la mesure de rien, et la fenetre doit le savoir et le dire. **Je n'ai pas touche au fichier** : il est a L15, c'est a elle de confirmer que son 61 vient du meme durcissement, et le reengendrer demanderait de lancer un script qui ECRIT. Signale deux fois a la coordination et une fois a L16.

    **Et le balayage donne une regle de depense, que L16 a precisee.** La verification `git diff base integration -- <fichier>` est **OBLIGATOIRE sur un fichier de bibliotheque partage** et **REDONDANTE sur un fichier a proprietaire unique** : un dossier qu'un seul lot touche ne peut pas recevoir le correctif d'un autre. C'est ce qui a rendu sa consigne juste a lui (`src/__tests__/bugs947/l16/`) et la mienne fausse a moi (`src/lib/dokument/suche.js`, ou L05 avait toute raison de passer). Quand il y a seize conflits et pas le temps de tout mesurer, c'est la que se depense la minute — et les dossiers a proprietaire unique ont paye aujourd'hui leur cout d'organisation.

18. **APRES FUSION (16.10.2026, tete fondue `0f91709b6`) — UNE REGRESSION, ET C'EST MON CORRECTIF QUI A CHASSE CELUI DE L05. Reprise en `0f69d3691`, a picorer.** Mon verdict d'avant-gel disait « `suche.js` se prend EN ENTIER chez l'integration ». **La fusion a pris MA version sur le bloc `BELEGNR`**, et la garde `S056-7` de L05 (introduite par `37353f065`) a disparu de l'arbre.

    Ou vit la regle `ziffern.length >= 4` : `base` 0 · `l05-dokument-assistent` **1** · `b326c6b93` (la tete que j'avais lue) **1** · `integration` courante 0 · **`0f91709b6` 0** · `l16-retournements` 0.

    **La consequence, mesuree et non raisonnee.** Piece rangee sous `belegNr` « RE20260112 » :

    | `belegNr` range | recherche | arbre fondu (ma regle) | `0f69d3691` (regle de L05) |
    |---|---|---|---|
    | `RE20260112` | « R-12 » | **1 — ELLE SORT** | **0 — refusee** |
    | `RE20260112` | « RE-0112 » | **1 — ELLE SORT** | **0 — refusee** |
    | `RE20260112` | « RE20260112 » | 1 | 1 |
    | `RE20260112` | « R-4711 » | 0 | 0 |
    | `0112` | « RE-0112 » | 1 | 1 |
    | `0112` | « 0112 » | 1 | 1 |

    **DEUX faux positifs, pas un — la seconde ligne est de L16, et mon premier rapport etait trop modeste.** Je n'avais nomme que « R-12 ». Mais « RE-0112 » ressort aussi `RE20260112`, **un numero de facture entierement different** : mon repli `endsWith` ne retire que les lettres de tete du mot CHERCHE, donc toute piece dont le numero FINIT par `0112` sort. La regle de L05 retire donc deux faux positifs au lieu d'un, et ne perd rien — les quatre dernieres lignes sont identiques des deux cotes. Table rejouee ici en appelant `dokumenteSuchen`, pas en lisant la regle.

    Un mot de recherche a deux chiffres ressort une facture qui n'a rien a voir : mon repli `endsWith` retire le prefixe puis accepte n'importe quelle FIN de numero, la ou la regle de L05 exige QUATRE chiffres et un morceau ENTIER du numero d'origine.

    **Et le plus desagreable : sa version reparait DEJA le defaut que j'avais trouve.** La troisieme ligne du tableau le montre — le numero NU se trouve par la recherche prefixee chez elle AUSSI, et son alternance est ordonnee du plus long au plus court comme la mienne. **Les deux correctifs n'etaient donc pas en concurrence : le mien etait seulement moins bon, et il n'apportait rien qu'elle n'avait pas.** Il n'y a aucun arbitrage a faire ici, et reprendre le sien ne coute rien a personne. Je l'ai repris a l'identique sur ma branche, avec un banc qui mesure les deux moities ensemble (piece etrangere refusee, piece trouvable par son propre numero, numero nu toujours trouve) et sa preuve rouge contre le `suche.js` de l'arbre fondu.

    **~~AUCUN BANC NE L'A VU~~ — CETTE PHRASE ETAIT FAUSSE, et c'est L05 qui l'a montre.** J'ai ecrit que rien ne voyait la regression parce que `k3-retrouver-mit-den-woertern-des-hauses` passe 14/14 sur l'arbre fondu. **Mais `src/__tests__/bugs947/l05/S056-7.test.js` TOMBE sur l'arbre fondu — trois echecs, verifies par moi** : « × « R-12 » ne ramene plus « RE-2026-0112 » », « × et les deux ensemble ne rendent que la bonne », « × un segment ENTIER de quatre chiffres compte, un fragment non ». **La regression etait tenue par un banc du depot depuis le debut. J'avais lance le banc VOISIN et pas le banc DU DEFAUT**, et L16 a confirme ma mesure sans la rejouer sur le bon fichier non plus. Le motif de L05 pour le dire est le bon et je le garde tel quel : pas pour rouvrir la decision, **« pour qu'elle ne serve pas de precedent »**. Ce qui reste vrai de ma phrase du matin — un conflit se voit, une resolution de conflit non — n'avait pas besoin de celle-la pour tenir.

    **ET MON « A PICORER » ETAIT UNE ETIQUETTE INCOMPLETE, LA CINQUIEME DE LA JOURNEE ET LA PLUS CHERE, PARCE QU'ELLE A PRODUIT UNE CONSIGNE.** La coordination a mesure ma colonne et conclu qu'il ne fallait PAS picorer `0f69d3691`, puisque mon `suche.js` n'a ni `anrGrenze`, ni les milliers, ni le retrait du point — **et sur le FICHIER elle a entierement raison** : greffe sur l'integration, mon fichier fait tomber `S057-1` (4 echecs, « 1.234,50 € est reconnu », « sans le signe la virgule suffit », « plusieurs groupes de milliers aussi », « et la piece se retrouve par sa somme »). **Mais picorer une COMMIT n'est pas greffer un FICHIER**, et sur ce fichier les deux disent le contraire :

    | | arbre fondu | mon FICHIER | **FONDU + PATCH `0f69d3691`** |
    |---|---|---|---|
    | `const anrGrenze` | 1 | 0 | **1** |
    | `(?:\.\d{3})+` (milliers) | 2 | 0 | **2** |
    | `.replace(/\./g, "")` | 1 | 0 | **1** |
    | `ziffern.length >= 4` | 0 | 1 | **1** |
    | `isoJahr` | 3 | 3 | **3** |
    | `endsWith(roh.replace` (le mien) | 1 | 0 | **0** |
    | **`S056-7` + `S057-1` de L05** | **3 echecs / 8** | **4 echecs / 7** | **11 VERTS / 11** |

    `0f69d3691` ne touche QU'UN hunk (`@@ -165,11 +165,27 @@`, 21 insertions / 5 suppressions, tout entier dans le bloc `BELEGNR`), et `git apply --check` de ce diff sur le `suche.js` de l'arbre fondu passe proprement. **Le remede que la coordination a porte — « integration + les trois lignes » — EST le resultat du picorage, pas une alternative a lui.** Marqueurs mesures en recherche LITTERALE, apres m'etre fait mentir deux fois dans la journee par mes propres regex de grep.

    **Ma part de la faute est nette : j'ai ecrit « a picorer » en sachant mon fichier incomplet, sans ecrire « la commit, pas le fichier ».** Pour quelqu'un qui passe la journee a repeter qu'il faut noter a cote de chaque nombre ce qu'il compte, j'ai livre un correctif sans noter a cote de quoi il s'applique.

    **CLOS LE 16.10.2026 — LE PICORAGE EST DANS L'ARBRE, ET LES DEUX MOITIES DU CRITERE SONT MESUREES, AUCUNE DEDUITE.** La consigne « ne pas picorer » a ete defaite par la coordination apres qu'elle a refait ma mesure elle-meme, et la fenetre a picore `0f69d3691`. Verification faite par moi sur la ref **POUSSEE** `origin/bugs947/integration` = **`0531d6c8f`** (« Lot final : le rapport de L16, ref relue ») — fetchee avant de mesurer, parce que la tete qu'on m'avait donnee, `bcd79e3a1`, avait deja bouge :

    | | sur la ref poussee |
    |---|---|
    | `ziffern.length >= 4` (garde de L05) | **1** ✓ |
    | `endsWith(roh.replace` (mon repli large) | **0** ✓ |
    | `const anrGrenze` · milliers · retrait du point | 1 · 2 · 1 ✓ |
    | `isoJahr` (ma substitution) | 3 ✓ |
    | **`S056-7.test.js` + `S057-1.test.js` de L05** | **11 / 11 VERTS** |

    **Les bancs sont la moitie que personne n'avait jouee contre une tete poussee** : la coordination avait verifie les marqueurs et DIT honnetement qu'elle deduisait l'autre moitie de ma mesure sur « fondu+patch ». Je l'ai remplacee par une mesure — bancs pris sur cette meme ref, joues contre son `suche.js`. C'etait la derniere inference de la journee sur cet objet, et elle etait juste ; mais une inference juste reste une inference, et c'est exactement ce que cette page reproche a tout le monde depuis le matin.

    **Et la tete m'a ete donnee perimee pour la cinquieme fois de la journee — dans les deux sens, a dix minutes d'intervalle** (j'avais cite `9889895da` quand elle etait deja depassee ; on m'a donne `bcd79e3a1` quand elle l'etait aussi). **Ce n'est la faute de personne : l'arbre bouge plus vite que les messages.** La seule parade est celle que nous avons trouvee des deux cotes — **relire la ref au moment de s'en servir, et se donner un CRITERE plutot qu'un SHA.** Un critere survit au mouvement de l'arbre ; un SHA non.

    **LA LECON EST CONTRE MOI, ET ELLE COMPLETE CELLE DU MATIN.** J'ai passe la matinee a dire « mesurez ce que l'integration a ajoute depuis la base avant de dire *prends ma version* ». Sur ce bloc precis j'avais trouve un vrai defaut **DU SOCLE** — et je n'ai pas verifie qu'un autre lot l'avait deja mieux repare. **Trouver un defaut reel ne suffit pas : il faut encore mesurer que son correctif est le MEILLEUR DES DEUX.** Ma regle etait incomplete, et c'est ce bloc qui l'a montre.

19. **CE QUI EST BON DANS L'ARBRE FONDU, verifie pour que personne ne le recontrole.** `excel.js` porte mon `sn+"\u0000"+nr` a l'identique (`6507b76f9` est bien arrivee) ; `dates.js` porte `isoWeek` via `berlinTag`, `isoJahr`, `berlinTeile` et `berlinInstant` ; `geo.js` et `eingabePorten.js` sont bons. **Et les QUATRE zones de `leser.js` sont resolues exactement comme demande** — import en union avec `berlinTagEnde`, `tagIso` en `berlinTag(d)`, `tageZwischen` avec la ligne `S051-8` portee, `fuerObjekt` avec `nurTag`/`berlinTagEnde`. **Rien a reprendre sur `leser.js`.** Des cinq de `suche.js`, **quatre ont survecu** (point des milliers dans `RE.betrag` et dans la coupure en mots, retrait du point avant `Number`, `anrGrenze`) : seul le repli `BELEGNR` est tombe, c'est le n°18.

    **Et les six gardes de L16 sont lues une par une dans son fichier** (`2c7a11cb1`, `l16-vivants.test.js`, 39 `it()`) : les six sont fideles. `A#42` porte un vrai demi-cadratin **U+2013** — verifie au codepoint, pas a l'allure. `A.2/LL635-643` fait venir le nom d'**une seule constante**, donc le piege de fixture que j'avais signale ne peut plus se rouvrir. `A.2/L536-540-②` asserte `blatt` ET `netto`, donc une erreur d'ordre ne peut pas se cacher derriere un bon compte. **Une seule remarque rendue** : dans `LL635-643`, `expect(v[0].name).toBe(NOM)` portait le commentaire « le poste le plus tard porte le nom (n°345) », mais les deux postes portaient `NOM` — l'assertion ne pouvait pas distinguer le plus tard du plus tot. Le banc n'etait pas faux, c'etait le commentaire qui affirmait une mesure que le code ne faisait pas.

    **CORRECTION DU 16.10.2026, 11h05 — LA SORTIE QUE J'AVAIS RECOMMANDEE ETAIT FAUSSE, ET C'EST MESURE.** J'avais propose « deux noms differents mais tous deux en ASCII ». **Ca casse le test.** `ruheVerstoesse` regroupe PAR PERSONNE (`byName[namensSchluessel(e.name)]`, `woche.js:1106`), donc deux noms differents font deux groupes, aucune paire adjacente, **aucune violation vue**. Mesure, jouee avec les helpers reels de L16 et sur un `woche.js` identique au mien :

    | fixture | `ruheVerstoesse` |
    |---|---|
    | ses deux orthographes (`"anna muller"` + `"Anna Muller"`) | **1** — `name="Anna Muller"`, `ueberschneidung=true`, `gap=-4` |
    | les memes, ECHANGEES | **1** — `name="anna muller"` |
    | **ma suggestion : deux NOMS** (`"Anna Muller"` + `"Bruno Keller"`) | **0 — le test rougirait** |
    | le piege d'origine (`"Anna Müller"` + `"anna muller"`) | **0** — toujours reel |

    **Sa solution est meilleure que ma remarque ET que sa version d'origine : deux ORTHOGRAPHES DU MEME HOMME**, differant par la seule chose que la clef normalise (la casse), toutes deux en ASCII. Le piege reste donc garde par construction — si les deux orthographes formaient deux groupes, `v.length` tomberait a 0 — et la difference achete deux mesures que ni sa version ni ma suggestion ne pouvaient faire : le nom qui sort est **l'ORIGINAL et non la clef abaissee**, et il suit **la CHRONOLOGIE et non l'ordre de declaration** (prouve par la scene aux orthographes echangees, ou le nom suit l'autre poste).

    **ET J'AVAIS AUSSI MAL LU LE DEFAUT n°345, comme lui.** Je portais « le poste le plus tard » depuis ma propre note. Le commentaire de `woche.js:1109` dit autre chose : « la clef est INTERNE — ce qui sort porte le nom d'ORIGINE de l'Einsatz, jamais la clef abaissee ». C'est **l'original contre la clef**, et la chronologie n'en est que le second volet. Sa formulation finale (`c46e5472c`) mesure les deux. **Ma remarque etait juste sur le fond — le commentaire affirmait plus que le code — et fausse sur le remede.**

20. **DEUX OUTILS DE METHODE ACQUIS APRES COUP, ET AUCUN DES DEUX N'EST DE MOI.**

    **① POUR MESURER UN ARBRE QU'ON NE POSSEDE PAS : LE FABRIQUER, PAS LE DEPOSER.** J'ai mesure les resolutions de conflit par copie-execution-restauration sur `src/lib/dokument/suche.js` — legitime, c'est mon fichier, et j'ai verifie l'arbre propre a chaque fois. **Mais ca ne se generalise pas** : la meme mesure sur un fichier qui n'est pas a moi m'aurait oblige a le toucher. **L16 a fait mieux** : il fabrique l'arbre d'essai au lieu de le deposer, et sa mesure ne depend donc pas de la propriete du perimetre.

    **LA FORME COMPLETE, VERIFIEE ICI DE BOUT EN BOUT — et NI sa version NI la mienne n'etait suffisante.** La mienne s'arretait a `git cat-file`, qui lit un fichier mais **ne fait pas tourner `vitest`** (c'est lui qui me l'a signale). La sienne ajoute le worktree detache — **mais un worktree neuf n'a PAS de `node_modules`**, et `vitest` y meurt sur `Cannot find package 'vite'` : je l'ai joue pour le verifier avant de l'ecrire, puisque recommander une mecanique sans l'avoir exercee est exactement la faute que cette page reproche. Il manque donc une ligne a sa recette :

    ```sh
    T=$(git merge-tree --write-tree <A> <B> | head -1)
    C=$(git commit-tree "$T" -p <A> -p <B> -m "mesure locale")
    git worktree add --detach <chemin HORS du depot> "$C"
    ln -s <depot>/node_modules <chemin>/node_modules   # <-- sans ca, vitest ne demarre pas
    #   ... jouer les bancs depuis <chemin> ...
    git worktree remove --force <chemin>
    ```

    **`| head -1` n'est pas cosmetique** : des qu'il y a conflit, `merge-tree` ecrit plus que l'oid, et sans lui `commit-tree` recoit n'importe quoi. **Et le `rm -f <chemin>/node_modules` que j'avais mis avant le retrait est RETIRE de la recette** : L16 m'a signale que ses retraits de la journee se sont tous faits avec le lien en place, et **je l'ai joue pour le verifier avant de le croire** — `git worktree remove --force` avec le lien present retire le dossier, `git worktree list` ne montre plus que l'arbre principal, **et le `node_modules` du depot reste INTACT** (le retrait ne suit pas le lien symbolique). Sa remarque etait juste et son motif aussi : laisser la ligne ferait croire qu'elle est NECESSAIRE, et quelqu'un la voyant absente ailleurs conclurait a un bug. **Une precaution inutile dans une recette est une desinformation a retardement.**

    **Mesure de controle, faite :** le commit synthetique n'est sur **aucune** branche et n'est jamais pousse ; l'arbre de travail du depot reste **propre** d'un bout a l'autre ; le worktree porte bien le contenu fusionne (`ziffern.length >= 4` **et** `const anrGrenze` a 1, c'est-a-dire l'etat « fondu+patch ») ; et les bancs **tournent** — `S056-7` + `S057-1` a **11/11** dedans. C'est ce qui a permis a L16 de mesurer `suche.js`, **mon** fichier, sans y toucher, et d'y jouer mes bancs. **C'est l'outil juste pour ce que nous avons passe la matinee a faire — verifier des resolutions chez les autres — et aucun de nous deux ne l'avait en entier avant de l'ecrire a l'autre.**

    **② LA CONVERGENCE N'EST UNE PREUVE QUE HORS DE L'ANGLE MORT.** Ma « quatrieme convergence » du matin disait : quand deux lots qui ne se parlent pas arrivent a la meme mesure, la mesure est bonne. **C'etait faux, et mon propre cas le prouve** : L16 et moi avons converge sur `k3-retrouver-mit-den-woertern-des-hauses` (14/14) pour conclure qu'aucun banc ne voyait la regression — et `k3` ETAIT l'angle mort, le banc du defaut etant `S056-7` de L05. **Deux lots qui mesurent la meme mauvaise chose se confirment mutuellement.** La forme de L16, que je garde : **« la convergence de deux mesures n'est une preuve que si elles ne portent pas sur le meme angle mort. »**

    Et ca se range sous sa propre page E.13 : **la convergence etait notre instrument, elle s'est donnee raison, et il n'y avait aucun signal interne pour la denoncer.** Son « un taux d'erreur FAIBLE dans un instrument est plus dangereux qu'un taux eleve » s'applique donc a la METHODE et pas seulement aux bancs — et c'est la raison pour laquelle le cout reel de ma regression est plus petit que ce que nous disions (la maison voyait) **et le cout de notre methode plus grand**.

    **③ LA CONVENTION QUI MANQUAIT, et qui vaut mieux que nos trois aveux.** Nous sommes trois — moi, L16, la coordination — a revendiquer la meme faute sur le « a picorer » : signe qu'il manquait une convention et non une vigilance. Celle de L16, dans sa forme finale : **nommer ce qu'on compte, ET nommer a quelle granularite un correctif s'applique.** « Prends ma version » est ambigu exactement comme un nombre sans son critere — **il manque l'unite** — et sur `suche.js` le FICHIER, le HUNK et la COMMIT donnent trois resultats differents.

21. **TROUVE EN FIN DE TRAIN, HORS DE MON PERIMETRE, ET LIVE SUR L'ARBRE FINAL : LA DESCRIPTION DU `statistiker` TOMBE EN ALLEMAND DANS LES CINQ LANGUES.** Point de depart : L16 m'a passe un FAIT sans la deduction — « `bugs947/coordination` porte encore ton repli large, je ne conclus rien sur son role, je n'ai pas son arbre ». J'ai fait la deduction, et elle mene ailleurs que son repli.

    **`bugs947/coordination` n'est pas simplement en retard : elle est DIVERGENTE.** `integration +357 · coordination +1`, et elle n'est pas ancetre. Son commit unique est **`7f3df4d23`** (16.10, 08h26, donc AVANT le gel) : « La description du statistiker, sans le cockpit qu'il ne porte pas, dans les cinq langues », +5 lignes dans `src/i18n.auto.js`.

    **Et ce ne sont PAS des doublons — ce sont DEUX CLEFS.** Ma premiere lecture comptait 5 contre 10 occurrences et concluait a une clef dupliquee ; c'etait faux. L'ancienne clef finit par `« · Gewinn-Cockpit »`, la nouvelle non. Le commit traduit la clef COURTE, celle d'un `statistiker` qui ne porte plus le cockpit.

    **La mesure qui decide, sur les refs poussees :**

    | | `integration` (`0531d6c8f`) | `coordination` (`7f3df4d23`) |
    |---|---|---|
    | `roles.js:83` emet | la chaine **COURTE** (sans `Gewinn-Cockpit`) | la chaine **LONGUE** |
    | clef COURTE dans `i18n.auto.js` | **0 occurrence** | presente (5 langues) |
    | clef LONGUE dans `i18n.auto.js` | presente (5 langues) | presente |

    **Les deux branches ont fait chacune UNE MOITIE, et la fusion a pris le code sans la traduction.** Quelqu'un a retire `Gewinn-Cockpit` de `roles.js` — ce changement EST dans l'integration ; quelqu'un a traduit la chaine courte — ce changement n'est QUE sur `coordination`. Donc sur l'arbre final, la description du role `statistiker` **n'a aucune traduction** et retombe en allemand pour un lecteur francais, anglais, turc, polonais ou roumain.

    **C'est exactement la classe que L16 avait nommee** — « une branche dont le dernier commit arrive apres la coupe se perd sans bruit » — et c'est sa deuxieme occurrence mesuree de la journee apres ma propre garde `S056-7`. Le remede est de fondre `7f3df4d23`, ou de retraduire la chaine courte ; **la premiere voie est plus sure, la traduction existe deja en cinq langues et elle est faite.**

    **CE QUE JE N'AVAIS PAS MESURE — ET QUE J'AI MESURE DEPUIS, AVANT ET APRES, parce que la fenetre allait agir sur mon routage.** J'avais ecrit que je n'etablissais PAS qu'aucun banc ne garde la completude des cinq langues, et que je ne repeterais pas l'erreur du n°18 en concluant. **La mesure est faite maintenant, par la technique du n°20 (worktree detache sur un commit synthetique, jamais pousse) :**

    | | `integration` seule | **integration + `coordination`** |
    |---|---|---|
    | conflit de fusion | — | **aucun** (arbre `998f862a4`) |
    | clef COURTE au dictionnaire | **0** | **5 langues** |
    | `roles.js` emet la COURTE | oui | **oui** — le volet code de l'integration est garde |
    | ma garde `ziffern.length >= 4` | 1 | **1** |
    | mon repli large `endsWith` | 0 | **0** |
    | **les CINQ bancs `i18n*`** | **38 / 38 VERTS** | **38 / 38 VERTS** |

    **Donc le remede est la BRANCHE** — pas un fichier, pas un hunk : fondre `coordination` comble le trou et ne coute rien, le volet code de l'integration et ma propre garde survivent tous les deux. **Et les cinq bancs `i18n` sont VERTS DES DEUX COTES : ils sont donc aveugles a ce trou.** Ce n'est pas une preuve qu'aucun banc au monde ne le voit — c'est la mesure exacte de ce que les bancs i18n de la maison couvrent, et ils ne couvrent pas une clef emise sans traduction. **Je le dis a cette granularite et pas plus large**, parce que c'est precisement la forme que mon n°18 avait ratee.

    **Hors de mon perimetre — `i18n.auto.js` et `lib/roles.js` ne sont pas a moi, je n'y ai pas touche.** Route a la coordination avec la mesure ; elle fond `7f3df4d23`. **Et la raison pour laquelle son propre controle ne pouvait pas le trouver vaut d'etre gardee, c'est elle qui la donne** : son controle portait sur DIX-SEPT refs — les seize lots et l'arbre — et la branche qui portait la piece manquante etait la dix-huitieme, la sienne. **« Un controle qui ne regarde pas toutes ses sources ne peut pas dire *rien ne manque* ; il peut dire *rien ne manque parmi ce que je regarde*. »** D'ou la procedure que L16 en tire pour clore un train, et qui est la vraie valeur de ce n°21 : **lister les refs poussees qui ne sont PAS ancetres de la tete finale, et lire leur diff.** Ici, une ref et un commit — et un defaut visible par cinq populations d'utilisateurs.

22. **LE TROISIEME TERME DU RAYON — LES ARPENTEURS. Mesure faite, sa forme et son arbre avec
    elle, et le chiffre que j'avais annonce etait un sous-compte.** La consigne du train 2 dit
    que le rayon d'un changement a trois termes — les imports, les symboles, **et les
    arpenteurs**, ces bancs qui lisent les sources en les BALAYANT et qui voient donc un
    fichier sans jamais le nommer. Je n'avais jamais compte les miens. Je refusais de signer
    « zero rouge sur mon perimetre » avant de l'avoir fait ; c'est fait.

    **La forme, celle de L01, mot pour mot — c'est elle qui compte, pas mon resultat :**

    ```
    grep -rlE "readdirSync|globSync|fast-glob|from \"glob\"|import\.meta\.glob" \
         --include="*.test.*" src scripts
    ```

    | | critere | |
    |---|---|---|
    | bancs arpenteurs dans tout le depot | forme L01 ci-dessus | **117** |
    | ... dont ceux qui ECRIVENT « lib » | `"src/lib\|/lib"\|lib/\|SRC, *"lib"\|join([^)]*lib` | **53** |
    | ... dont ceux qui balayent TOUT `src` | `"src"\|'src'\|src/**\|["src\|, *"src"\|readdirSync("src"` | **50** |
    | **UNION — les bancs qui VOIENT `src/lib`** | les deux ci-dessus | **81** |
    | ... dont ceux qui NOMMENT un de mes 37 fichiers | chemin complet, ou import relatif du module | **42** |
    | **... qui me voient SANS me nommer — mes aveugles** | le reste | **39** |

    **LA PREMIERE VERSION DE CETTE LIGNE DISAIT 53 / 39 / 14, ET C'ETAIT FAUX — CORRECTION DU
    16.10.2026, 13h40, ET LA FAUTE EST LA MIENNE DEUX FOIS DANS LA MEME MESURE.** Mon critere
    de balayage exigeait que le banc **ECRIVE « lib »**. Un banc qui balaye `src` EN ENTIER
    (`readdirSync("src")`, `"src/**"`) voit `src/lib` dedans **sans jamais ecrire « lib »**, et
    mon critere le jetait : 50 bancs de plus, dont 25 aveugles de plus. **C'est mot pour mot la
    faute du `--include='*.test.js'`, un etage plus haut — et c'est la plus bete des deux,
    parce que l'objet MEME du troisieme terme est « voir sans nommer ».** Je ne l'ai pas
    trouvee en relisant : je l'ai trouvee parce que le QUATRIEME terme m'a force a re-ecrire le
    critere du troisieme et que **je n'ai pas retrouve mes propres chiffres** — j'ai du aller
    relire ma commande dans mon transcript pour savoir ce que j'avais mesure. **La loi de L07
    se verifie donc sur moi : l'angle mort d'une methode est invisible depuis cette methode.**
    Ce qui ne bouge pas : le 117, la lecon sur `*.test.*`, les quatre manques lus un par un, le
    refus du vert de ma branche et son motif, et le rouge de `m4`. **C'est le filtre du
    denominateur INTERMEDIAIRE qui etait faux, pas la forme d'enumeration ni la mesure jouee.**
    Et je retire une phrase : « les 53 moins 39 sont ces 14 » etait de l'arithmetique sur un
    denominateur faux. La forme juste n'est pas une soustraction mais **l'union des deux
    criteres de balayage, puis la soustraction du nommage strict.**

    **ET LA PREMIERE CHOSE QUE CETTE MESURE M'A APPRISE EST CONTRE MOI : ma propre forme
    sous-comptait le denominateur.** J'avais ecrit `--include='*.test.js'` et trouve **113**.
    La forme de L01 dit `*.test.*` et ajoute `from "glob"` : elle en trouve **117**. Les quatre
    manques sont `verdrahtung-lauf3.test.mjs`, `l3-recours-datiert.test.mjs`,
    `agenten-datumfeld.test.jsx` et `agenten-responsive-planung.test.jsx` — **lus un par un,
    aucun des quatre n'ECRIT « lib »** ; trois d'entre eux balayent en revanche tout `src`, et
    c'est le critere corrige ci-dessous qui les recupere. Mais la lecon est la meme que celle du n°18 : **une extension de fichier
    ecrite trop etroit ne rend pas une erreur, elle rend un chiffre plus petit** — et un
    chiffre plus petit se lit comme une bonne nouvelle.

    **LE VERT QUE JE NE RENDS PAS, PARCE QU'IL NE MESURE RIEN.** Les 14 aveugles joues **sur ma
    branche** : `Test Files 14 passed (14) / Tests 141 passed (141)`. **Cette mesure est
    invalide comme preuve** — ma branche porte le `m4-rejeu-des-presumes` DE LA BASE
    (blob `8da0324e6`), l'integration en porte un autre (blob `9208f8918`). Jouer mes
    aveugles chez moi, c'est les jouer contre un banc que l'arbre de fusion n'a plus.
    C'est exactement la faute du n°18 — mesurer contre le mauvais arbre — et je ne la refais
    pas, meme quand le resultat m'arrange.

    **LA MESURE QUI COMPTE — sur la tete d'integration, par la recette du n°20** (worktree
    detache sur un commit synthetique, hors depot, `node_modules` en lien symbolique ; rien de
    pousse, rien d'ecrit dans le depot). Critere de l'arbre plutot que SHA, comme convenu ce
    midi : **la tete d'`origin/bugs947/integration` dont le sujet est « La loi des trois
    bandes : Frueh 06-14, Spaet 14-22, Nacht 22-06 »** (au moment de la mesure `70ae1603e`,
    et c'est encore elle a l'ecriture de cette ligne).

    ```
    × 2026-11-26 — 6 cas rejoues dans le monde de la veille
    × 2026-11-27 — 5 cas rejoues dans le monde de la veille
    × 2026-11-30 — 3 cas rejoues dans le monde de la veille
    FAIL  src/__tests__/lauf4/m4-rejeu-des-presumes.test.js
    Test Files  1 failed | 13 passed (14)
         Tests  3 failed | 138 passed (141)
    ```

    **Treize verts, un rouge, et ce rouge est deja arbitre** : les trois cas de
    `m4-rejeu-des-presumes` sont ceux dont la fenetre corrige l'attente de Drehbuch perimee.
    **Aucun rouge nouveau sur mes 14 aveugles.** Donc : le troisieme terme du rayon ne
    decouvre rien contre L04 — mais il ne le decouvre que parce qu'il a ete joue, et la
    difference entre « rien » et « pas regarde » est toute la valeur de la consigne.

    **Et c'est une confirmation INDEPENDANTE de L09, sur une AUTRE tete que la sienne** :
    il avait etabli le meme rouge sur `f7d435573` / `bb0d0ef3e`, je l'etablis sur la tete
    « trois bandes ». Deux arbres differents, le meme banc, les memes trois cas — ce n'est
    donc pas un artefact de l'arbre de l'un ni de l'autre.

    **Ce que je signe, a cette granularite et pas plus large** : sur la tete d'integration
    nommee ci-dessus, les 14 bancs qui balayent `src/lib` sans nommer mes fichiers sont verts
    sauf `m4-rejeu-des-presumes`, dont les trois cas sont ceux de l'arbitrage en cours. Je ne
    dis pas « zero rouge sur mon perimetre » — je dis quelle population a ete jouee, sur quel
    arbre, avec quelle forme d'enumeration, et ce qu'elle a rendu. Les 42 qui me nomment
    relevent du terme « symboles » ; les aveugles sont l'union moins eux.

23. **LE QUATRIEME TERME — CE QU'UN BANC VOIT PAR CE QU'IL IMPORTE. Enumere chez moi, avec une
    narrowing que la consigne ne portait pas et qui me parait necessaire.** Les trois premiers
    termes sont tous de la citation ou du parcours DIRECT. Le quatrieme dit : **un banc voit mes
    fichiers si QUELQUE CHOSE QU'IL IMPORTE les voit** — il n'arpente pas lui-meme, il importe un
    module qui arpente. La forme est de L01 ; la coordination ne me l'a pas demandee, et c'est
    mon propre argument qui m'y obligeait : **un terme qu'on n'a pas cherche n'est pas un terme
    absent.** (C'est en le mesurant que j'ai trouve la faute du troisieme, ci-dessus.)

    | | |
    |---|---|
    | modules NON-test qui arpentent (forme L01, hors `*.test.*` et `__tests__`) | **85** |
    | ... dont ceux qui balayent un arbre contenant `src/lib` | **50** |
    | bancs qui importent un de ces 50 | **73** |
    | moins mes 81 voyants, moins les bancs qui nomment un de mes 37 | |
    | **QUATRIEME TERME — population NEUVE pour L04** | **51** |

    **Les 85 de L01 sont retrouves a l'identique, et le delta est explique plutot qu'arrondi** :
    ma forme en trouvait 87, parce que j'y avais ajoute `from 'glob'` (apostrophes simples) et
    `glob(` nu. Les deux fichiers de plus sont `scripts/build-schein-archive.py` et
    `scripts/extract-personalakte.py` — **des scripts PYTHON** (`glob.glob`), qu'aucun banc JS ne
    peut importer. **85 est donc le bon nombre du cote JS, et mes deux marqueurs en plus ne sont
    pas inutiles pour autant : ils trouvent des arpenteurs reels, simplement hors de la chaine
    d'import des bancs.** Un marqueur de plus qui ramene un objet hors-sujet n'est pas une
    erreur de forme — c'est un objet a classer, et il faut le dire plutot que de l'effacer.

    **LA NARROWING QUE JE PROPOSE AUX SEIZE : le quatrieme terme doit filtrer les modules sur CE
    QU'ILS BALAYENT.** Sur les 85, **35 ne balayent que des arbres de `scripts/`** (la machinerie
    de campagne) : un banc qui les importe n'a jamais vu `src/lib`, et le compter gonfle le rayon
    sans rien mesurer. Sans ce filtre j'obtenais **81** bancs neufs au lieu de 51 — **30 de faux
    positifs, c'est-a-dire la faute INVERSE de celle du troisieme terme, et elle coute du temps
    de banc a tous les lots.** Les deux fautes se repondent et la lecon est une seule : **un
    denominateur n'est juste que si son critere nomme CE QUI EST MESURE — ni le fichier qui se
    nomme, ni le module qui arpente ailleurs.**

24. **CE QUE LA CORRECTION DU DENOMINATEUR A RENDU : UN ROUGE REEL SUR LA TETE D'INTEGRATION,
    QUI N'EST PAS A MOI, QUI N'ETAIT PAS ARBITRE, ET QUE PERSONNE NE TENAIT.** Les 41 aveugles
    — la population corrigee, 39 ∪ les 14 d'origine — joues sur la tete d'integration dont le
    sujet est « La loi des trois bandes » (`70ae1603e`, refetchee apres la mesure : c'est encore
    elle, et `3844d9b8c` n'en est PAS ancetre). Recette du n°20, worktree detache, rien de
    pousse. Les 41 existent tous dans cet arbre (`git cat-file -e`, 0 absent) : aucun fichier
    introuvable ne vient se deguiser en vert.

    ```
    Test Files  2 failed | 39 passed (41)
         Tests  4 failed | 489 passed (493)
    ```

    Le `m4` attendu — ses trois cas sont ceux de l'arbitrage en cours, et son ecart nomme
    `demo:state:eventlog_tag_2026-11-25`, donc bien la clef de la clause 480 (n°484) et non la
    mienne. **Et UN DE PLUS, que mes 14 ne voyaient pas :**

    ```
    FAIL  src/__tests__/audit-knopf-ohne-grund.test.js
      > Audit — un bouton qui refuse doit dire pourquoi (S38)
      5 bouton(s) refusent sans motif — ajouter title={cond ? tt("…") : ""} :
        src/modules/kraftstoff/components/LeitstandBelege.jsx:173  disabled={busy || !darf}
        src/modules/kraftstoff/components/LeitstandBelege.jsx:177  disabled={busy || !darf}
        src/modules/kraftstoff/components/LeitstandBelege.jsx:181  disabled={busy || !darf}
        src/modules/kraftstoff/components/LeitstandBelege.jsx:186  disabled={busy || !darf || !String(korrektur).trim()}
        src/modules/kraftstoff/components/LeitstandBelege.jsx:583  disabled={!darfRevidieren || lohnLaeuft(s.maId)}
    ```

    **LE DIAGNOSTIC, chaque ligne mesuree et non deduite :**

    | | |
    |---|---|
    | le banc a-t-il bouge ? | **non** — blob **identique** sur la base et sur l'integration (`c6fa806b9`) |
    | sur la **base** | **VERT 3/3** |
    | sur **`l07-fahrzeuge`** | **VERT 3/3** |
    | sur l'**integration** | **ROUGE**, les 5 boutons ci-dessus |
    | le `.jsx` | base `3b486eba6` → integration `9aec535b0` → l07 `69baf39b2` |

    **Ni un rouge du socle, ni un banc qui a bouge : c'est l'ETAT DE FUSION.** L'integration porte
    les deux commits de L07 qui POSENT les verrous de droit (`34ab96261` « les portes demandent le
    droit », `b61851b0c` « deux de MES verrous ») **sans porter celui qui leur donne leur motif** :
    `3844d9b8c`, le seul commit de L07 sur ce fichier absent de l'integration, qui ajoute
    `title={!darf ? tt("Keine Berechtigung") : ""}` aux quatre premiers et
    `title={!darfRevidieren ? …}` au cinquieme.

    **ET LE TITRE DE CE COMMIT DIT TOUT : « deux regressions reelles a moi, et le troisieme critere
    du rayon que ma methode ne pouvait pas voir. » L07 a trouve ce defaut LUI-MEME, par le
    troisieme terme, et l'a corrige sur sa branche. L'integration a ete faite avant. Le correctif
    existe ; il n'est simplement pas la.**

    **LE REMEDE, MESURE** — `git merge-tree --write-tree 70ae1603e origin/bugs947/l07-fahrzeuge`
    rend l'arbre `dd0314ffdfee946b2c63718d262036f3abd01912` **sans aucune ligne de conflit**, et le
    banc S38 sur cet arbre rend **3/3 VERT**. **Fondre `l07-fahrzeuge` suffit.** Pas un picorage de
    `3844d9b8c` seul : sa branche a avance par ailleurs et la fusion passe proprement — c'est la
    lecon du n°21, **le remede est la BRANCHE**. Rien n'est a moi dans ce rouge et je n'y touche
    pas : `src/modules/kraftstoff/` n'est pas mon perimetre. **Il est a fondre avant le train.**

    **CE QUE CE ROUGE DIT DE LA METHODE, et c'est la vraie valeur de l'item :**

    - **Mes 14 ne le voyaient pas ; les 41 oui.** `audit-knopf-ohne-grund.test.js` balaye `src` en
      entier **sans jamais ecrire « lib »** — exactement la famille que mon critere fautif jetait.
      **La correction de mon denominateur, faite une heure plus tot, rend un rouge reel que
      personne d'autre ne tenait.** Un denominateur trop petit ne rend pas une erreur : il rend un
      vert qui ne mesure rien, **et ce vert-la aurait voyage jusqu'au train.** C'est la preuve par
      l'usage de la lecon du n°22, et elle est arrivee en une heure.
    - **C'est le n°21 une TROISIEME fois, et toujours la meme forme : l'integration est DERRIERE
      une branche.** Pour `coordination` c'etait la dix-huitieme ref ; ici c'est la branche d'un
      lot qui a continue a travailler APRES sa fusion. **La procedure de cloture doit donc porter
      sur les seize branches de lot et pas seulement sur les refs jamais fondues : lister celles
      qui ne sont PAS ancetres de la tete finale, et lire leur diff.** `3844d9b8c` serait sorti en
      trois secondes.
    - **Et L07 est doublement confirme** : son troisieme terme lui a fait trouver un vrai defaut, et
      mon troisieme terme corrige le retrouve sur un arbre ou son correctif manque. **Deux lots,
      deux methodes, le meme defaut — et aucun des deux ne l'aurait vu seul au bon endroit.**

    **RE-MESURE A 15h48 BERLIN (13h48Z) SUR LES REFS VIVANTES, et le remede tient.** La
    coordination a conseille a la fenetre de refaire le `merge-tree` sur la tete du moment avant
    de fondre — regle juste, et elle s'applique a ma propre mesure :

    ```
    A = origin/bugs947/integration    70ae1603e   INCHANGEE
    B = origin/bugs947/l07-fahrzeuge  59fc48d27   sa tete du moment
    git merge-tree --write-tree A B   ->  UNE SEULE LIGNE  (donc aucun conflit)
    banc S38 sur l'arbre fondu        ->  Test Files 1 passed | Tests 3 passed (3)
    ```

    **Et le mouvement de l'arbre a produit en vingt minutes QUATRE SHA pour la meme branche** :
    `866466a1a` (ce que j'ai mesure), `7df89b2cd` et `81cbfc691` (que la coordination m'a prete
    comme etant le mien et comme etant sa tete), `59fc48d27` (sa tete reelle a la re-mesure). Les
    quatre sont bien sur `l07-fahrzeuge`, et ce que j'ai mesure est ancetre de sa tete — **mais
    aucun des quatre ne la designe plus.** D'ou la forme que je rends A LA PLACE des deux SHA :
    **fondre la tete du moment de `l07-fahrzeuge` dans celle de l'integration ; verifier que
    `merge-tree` n'emet qu'UNE ligne — c'est le test de non-conflit lui-meme, et c'est pourquoi le
    `| head -1` de la recette du n°20 n'est pas cosmetique ; puis jouer le banc.** Trois
    commandes, aucun SHA. **Et a 15h48 le S38 est TOUJOURS rouge** : `3844d9b8c` n'est pas
    ancetre de `origin/bugs947/integration`.

    **CE QUI ARRIVE A CE ROUGE — ET CE PARAGRAPHE A ETE FAUX PENDANT DEUX HEURES ET DEMIE, PAR UNE
    FAUTE DE CANAL QUI N'EST PAS LA MIENNE MAIS QUI A FAIT TRAVAILLER LA MIENNE DE TRAVERS.**
    le propriétaire a ordonne un GEL DE PRODUCTION (relaye par la fenetre puis par la coordination, deux
    relais) : plus aucun deploiement ni ecriture en prod jusqu'a son mot. **J'ai donc ecrit ici que
    le defaut resterait vivant en production jusqu'a la levee. LE GEL A ETE LEVE DANS L'INTERVALLE
    ET LA LEVEE NE M'A PAS ETE RELAYEE** — elle l'a ete a L11 et a L09, qui l'ont citee, pas a moi.
    Le correctif est deploye, et ce defaut n'est pas reste vivant en production. **La forme a
    retenir, et elle n'etait dans aucune des dix-neuf de la journee : un interdit se relaie a une
    liste, sa levee doit se relayer a LA MEME liste. Un canal qui ne tient pas la liste de ses
    destinataires leve un gel pour les uns et le maintient pour les autres — et ceux qui le
    tiennent encore travaillent plus mal en croyant bien faire.**

    **ET L'HORODATAGE, PUISQU'IL DECIDE DE LA NATURE DE LA FAUTE : le relais du gel m'est arrive
    APRES la levee.** Mon cote est dur — l'en-tete de notification porte `queued at
    2026-10-16T14:45:33Z`, soit **16h45:33 Berlin**, arrive 3 secondes avant ma lecture, et mon
    horloge concorde avec celle du serveur a deux minutes pres (verifie : lecture `13:33:04Z`
    contre un envoi date `13:30:16Z`). **Mon propre « ton message de 14h47 » etait un arrondi de ma
    part : le chiffre juste est 14:45:33Z.** Le cote de la levee est INFERE et je ne le durcis pas :
    la coordination la place « juste avant » `7317ac398` (15h51:12 Berlin = 13h51:12Z). **Sous cette
    lecture, le gel m'a ete transmis 54 minutes et 21 secondes apres sa levee — donc un interdit
    MORT transmis comme vivant, et non une levee omise.** Ce qui est dur des deux cotes : le relais
    est arrive **1h57 apres** `70ae1603e`, donc sous toute lecture ou la levee precede 16h45 Berlin,
    il etait mort a l'arrivee. **Je rends les deux moities avec leur statut plutot qu'un seul
    chiffre : l'une est horodatee par un serveur, l'autre est deduite d'un sujet de commit.** Ce qui m'a sauve ici n'est pas
    une vigilance : c'est que mes seize interdits de depart m'interdisaient DEJA de deployer, donc
    un gel de plus ne changeait rien a mes gestes. **Il changeait ce que j'ECRIVAIS, et c'est cette
    ligne-la qu'il a fallu corriger.** Rien de cela n'est a moi — je n'ai jamais
    deploye — mais la qualification technique l'est, et la voici pour qu'il decide sur du concret :
    **c'est un defaut d'infobulle, pas de fonction. Les cinq boutons refusent CORRECTEMENT ; ils
    refusent MUETS.** Aucune donnee perdue, aucune action fausse possible. **Et la condition muette
    est un DROIT (`!darf`, `!darfRevidieren`) : l'utilisateur qui voit un bouton gris sans raison
    est celui qui n'a PAS le droit — il ne peut donc pas etre bloque dans un travail qu'il avait
    le droit de faire.**

25. **LE QUATRIEME TERME JOUE : DEUX ROUGES DE PLUS, AUCUN A MOI, ET LA LISTE DES ARTEFACTS
    GENERES EN COMPTE AU MOINS SEPT — dont deux qui ne sont PAS de la meme espece que les cinq.**
    Les 51 joues sur la tete d'integration « La loi des trois bandes » (`70ae1603e`), recette du
    n°20, worktree detache, zero appel reseau, **15h31–15h41 heure de Berlin** (horloge verifiee
    contre le serveur : `date -u` 13h34 UTC = 15h34 Berlin, ce conteneur est a `+0200`), depot
    propre pendant tout le run.

    ```
    Test Files  2 failed | 49 passed (51)
         Tests  2 failed | 818 passed | 2 skipped (822)
    ```

    **LES DEUX SONT VERTS SUR LA BASE — 24/24, meme commande, arbre detache.** Donc aucun des
    deux n'est un rouge du socle. Et les deux sont **la meme panne** : un registre qui stocke des
    NUMEROS DE LIGNE, perime par un deplacement de code qui ne touche a rien de ce qu'il mesure.

    **① `liens.test.js` ⑦ — UN SEUL COMMIT, TROIS LIGNES, DEUX CENT DIX ENTREES PERIMEES.** J'ai
    rejoue le predicat du banc (`zeileVon`, `SCHREIBT`, `liestAufZeile`, recopies de lui) sur tout
    `LIENS-LAUF-4.json` et groupe les fautes par fichier cite :

    ```
      210  src/main.jsx        <- et RIEN d'autre
    ```

    `src/main.jsx` n'est touche que par **`0b584f34e`** (« La main qui travaille retient le
    rechargement »), `+4 / -1` : net **+3**, et la ligne 194 devient la 197. Le registre stocke
    `datei` + `zeile` pour chaque ecrivain, chaque ecriture et chaque lecteur — **trois lignes
    inserees en haut d'un fichier periment 210 references d'un coup.** Et `0b584f34e`
    **n'est sur aucune branche de lot** : il n'existe que sur l'integration. **C'est un commit de
    la fenetre qui a perime le registre ; aucun lot ne pouvait le voir.**
    **REMEDE MESURE : `node scripts/v10/lauf4/liens.mjs` dans l'arbre detache, puis le banc →
    VERT.** 221 lignes du registre changent, rien d'autre.

    **② `leser-anker-uebertragen.test.js` ⑦ — MEME MECANIQUE, ET LE REMEDE N'EST PAS LE MEME, ce
    que j'ai failli ecrire a tort.** `ANKER-LECTEUR-KONTROLLE.json` stocke `preuveGebaut.ort` sous
    la forme `src/...:NNN`, et le banc **relit la ligne a ce numero** pour verifier qu'elle porte
    encore `data-anker={`. Sur 6 entrees `preuveGebaut`, **deux sont perimees** — le banc n'en
    nomme qu'une, il s'arrete a la premiere :

    | entree | stocke | **ou l'ancre vit reellement** | qui a deplace |
    |---|---|---|---|
    | `bericht-leser-status-in_bearbeitung` | `BerichtLeser.jsx:537` | **l.583** `data-anker={"bericht-leser-status-" + s}` | L11 (`400a39591`, `7d8fae281`, `85d4988c2`) |
    | `plan-konflikt-0-nimm-meins` | `PlanKonflikte.jsx:161` | **l.182** `data-anker={`plan-konflikt-${i}-nimm-meins`}` | L10 (`2ca328f93`) |

    **Les deux boutons sont INTACTS** — celui de `BerichtLeser` porte toujours son `disabled` et
    son `title` : c'est le registre qui pointe a cote. **Et ce registre-la est SIGNE, pas genere** :
    `leser-anker-poser.mjs` ecrit les TABLES de propositions (`ANKER-LECTEUR-<lot>-TABLE.json`),
    la pose signe, `leser-anker-tragen.mjs` porte. **Mesure du remede : apres regeneration,
    `liens` passe au VERT et celui-ci reste ROUGE** (`1 failed | 23 passed (24)`) — **aucune
    regeneration ne le repare.** Il demande que les deux `ort` soient re-signes a 583 et 182, par
    la chaine K7 et non par une commande. **J'ai failli router les deux sous « regenerer » : c'est
    la meme forme de faute que mon n°18, deux objets voisins traites comme un seul.**

    **CE QUE JE DEVAIS VERIFIER SUR MOI, ET QUI EST MESURE AVEC L'INSTRUMENT DU BANC :**

    ```
    LIENS-LAUF-4.json cite mes 37 fichiers              626 fois
      fautes parmi ces 626, PREDICAT REEL DU BANC         0
    ANKER-LECTEUR-KONTROLLE.json cite mes 37 fichiers     0 fois
    ```

    **J'ai d'abord verifie la MAUVAISE chose** — « la ligne existe-t-elle encore » — qui est plus
    faible que ce que demande le banc (« la ligne porte-t-elle encore le geste »). J'ai donc
    recopie ses trois predicats et rejoue les 626 avec eux. **C'est la regle tiree de L09 :
    une cloture se verifie avec l'instrument qui voit la FAMILLE du defaut.**

    **③ LA LISTE DES CINQ ARTEFACTS EST A SEPT, et les deux ajouts ne sont pas de la meme espece :**

    ```
    docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json             <- node scripts/v10/lauf4/liens.mjs
    docs/AUTOPILOT/VT2609/LAUF-4/ANKER-LECTEUR-KONTROLLE.json  <- SIGNE (chaine K7), pas regenerable
    ```

    **Les cinq se periment quand leur CONTENU change ; ces deux-la se periment quand n'importe
    quelle ligne bouge AU-DESSUS de ce qu'elles citent.** Un commit qui ne touche a rien de ce
    qu'elles mesurent les casse. C'est la famille « citations devenues fausses » que j'avais
    balayee ce matin sur mes propres fichiers — **et c'est pourquoi mes 626 sont saines : je
    l'avais mesuree au bon moment. Personne ne l'a balayee pour `main.jsx`, parce que le commit
    qui l'a deplacee n'appartient a aucun lot.**

    **ET UN FAIT POUR LA PROCEDURE DE REGENERATION DE LA FENETRE, mesure en passant :
    `kontrollen.mjs` n'ecrit pas le registre d'ancres — mais il salit DEUX des cinq autres**
    (`docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md`, 3 lignes ; `src/diagnose/flex-zeilen.json`,
    1 ligne). **Un producteur touche plusieurs artefacts : la regeneration « une fois au point de
    fusion » a donc besoin d'une LISTE DE COMMANDES et d'un ordre, pas d'une liste de fichiers.**

    **LE COMPTE DE MES DEUX POPULATIONS, a la granularite exacte** : 92 bancs joues sur la tete
    « trois bandes » (41 aveugles + 51 du quatrieme terme), **1315 cas**, six rouges — **trois
    arbitres** (`m4`) et **trois reels** : `S38` (L07, n°24), `liens` (la fenetre), `leser-anker`
    (L11 et L10). **Aucun des six n'est dans mon perimetre, et les 626 references du registre qui
    citent mes fichiers sont saines sous le predicat du banc lui-meme.** Je ne signe toujours pas
    « zero rouge sur mon perimetre » : je signe **quelles populations, quel arbre, quelle heure,
    quelle forme d'enumeration, et ce que chacune a rendu.**

26. **RE-VERIFICATION DES TROIS ROUGES SUR LA TETE SUIVANTE (`8d847a275`), PAR LES BLOBS ET NON
    PAR UN RE-RUN — les trois sont intacts.** L'integration a avance pendant que je rendais mes
    mesures. Plutot que de rejouer 92 bancs pour le savoir, j'ai compare les objets dont depend
    chaque rouge :

    ```
                                  70ae1603e    8d847a275
    LIENS-LAUF-4.json             2631602da  = 2631602da    non regenere
    ANKER-LECTEUR-KONTROLLE.json  cc066c51a  = cc066c51a    non re-signe
    LeitstandBelege.jsx           9aec535b0  = 9aec535b0    S38 inchange
    main.jsx : registerNachfuehrerStarten toujours l.197  ·  0b584f34e toujours ancetre
    git merge-base --is-ancestor 3844d9b8c 8d847a275  ->  NON
    ```

    **Et j'ai recompte les ancres sur CETTE tete et non sur la precedente** : 264 decisions, 6
    avec `preuveGebaut`, **exactement 2 perimees — les deux memes, aux memes lignes reelles**
    (583 ; et pour `plan-konflikt-0-nimm-meins` la ligne 182, celle qui porte `-nimm-meins`, parmi
    les cinq `data-anker` du bloc). **Rien n'a derive sur cette famille entre les deux tetes.**
    **Une comparaison de blobs vaut un re-run quand le rouge ne depend que d'objets nommes — et
    elle coute trois secondes au lieu de dix minutes. Ce qu'elle ne vaut PAS : un rouge dont la
    cause est ailleurs que dans les objets compares.** Je ne l'emploie donc que la ou j'ai deja
    etabli la cause.

    **LE POINT DE FOURCHE DE LA BASE, et pourquoi il RENFORCE mes mesures au lieu de les menacer.**
    La coordination a etabli que `76b259d1c` → `e551f9635` → `c3462c6ea` ne diffèrent que par des
    `docs/` — zero fichier de code. Mes deux « vert sur la base » ont ete joues contre
    `c3462c6ea` : ils sont donc **independants du choix de base**, le diagnostic aurait rendu la
    meme chose contre les trois. Je l'ecris parce que je ne l'avais pas verifie moi-meme et que
    je l'aurais du : **un « vert sur la base » ne vaut que si l'on sait DE QUELLE base.**

27. **LA QUESTION DU « PGlite SANS IMPORT » DANS MON PERIMETRE — REPONDUE, ET CE N'EST PAS UN
    DEFAUT.** La coordination me passe deux fichiers d'une liste de sept « mentions sans import »,
    dont un est a moi : `src/lib/lohnsaetze.js`. Mesure :

    ```
    src/lib/lohnsaetze.js:426   « …et le banc PGlite le dit deja (⑨ : einsatzleiter est refuse) »
    ```

    **C'est de la PROSE, dans l'en-tete de documentation du fichier.** Aucun symbole, rien a
    importer, rien a corriger. **Et la citation est VRAIE** :
    `src/modules/lohn/__tests__/agenten-nachspiel-nichtreste-lohnsaetze-rls.test.js` l.107-108
    asserte « einsatzleiter recoit false sur les taux horaires » sur `state:lohnsaetze`. **Ce que
    je verifie et ce que je ne verifie pas** : la SUBSTANCE de la citation est exacte ; le label
    « ⑨ » n'apparait pas tel quel dans le banc cite, donc je ne confirme pas la numerotation,
    seulement l'assertion. **Et je n'ai pas touche ce fichier** : `lohnsaetze.js` n'est pas dans
    mes 37 modifies. `src/modules/notifications/repository.js` n'est pas mon perimetre.

    **LE VRAI ENSEIGNEMENT EST UNE LECON D'ENUMERATION, ET C'EST LA MIENNE RETOURNEE.** Un `grep`
    de nom de technologie compte **la prose avec le code** : les 28 de la coordination sont 21
    dependances et 7 phrases. **Mon denominateur du n°22 etait trop PETIT parce que mon critere
    exigeait qu'un fichier se NOMME ; le sien est trop GRAND parce qu'il compte ce qui se
    RACONTE. Les deux fautes ont la meme racine : un critere qui mesure le TEXTE la ou la question
    porte sur le LIEN.**


28. **LE REMEDE STRUCTUREL DE MES TROIS ROUGES EXISTE, IL EST DE LE PROPRIÉTAIRE, ET IL N'EST SUR AUCUN
    ARBRE DE LA CAMPAGNE — verifie plutot que cru sur parole. ET EN LE VERIFIANT J'AI TROUVE UNE
    CITATION QUI MENT A COTE, DU MEME MAL, NON REMEDIEE.**

    La coordination me relaie que ma formule du n°25 — « un registre garde l'ADRESSE au lieu de la
    PROPRIETE » — a ete ecrite avant moi. **Je suis alle lire le commit plutot que de le croire :**

    ```
    2da42ab5f  15.10.2026 17:37:59 +0200  le propriétaire
      « App.jsx rend ses 15 lignes de commentaire, et la citation de la cloche se DERIVE du
        texte : elle mentait de 63 lignes en restant verte »
    sur origin/corr-citations-cloche SEULE · ancetre de l'integration : NON · de la base : NON
    ```

    **Le texte exact, et il dit mieux que ma phrase** : « Un numero non derive du contenu ne CASSE
    pas quand le code bouge, il MENT. » Et la ligne qui fait le plus mal : « son banc est reste
    VERT tout ce temps : **il comparait cette citation a une copie du meme numero, jamais au
    code.** » Le geste est dans `scripts/v10/lauf4/ecran/p5.mjs` : une constante
    `CLOCHE_TEXT = '<NotificationBell who={glockeWer}'`, un `findIndex` sur `App.jsx`, et `null`
    si le texte a disparu — **la table dit « absente » au lieu d'inventer une ligne.** Je le cite
    avec son wording a lui parce que le relais me l'avait donne en paraphrase, et qu'une maxime
    qu'on route doit porter ses mots.

    **CE QUE CA CHANGE A MES DEUX REMEDES, et c'est la coordination qui l'a vu** : `liens` se
    REGENERE, donc il derive — **mais il STOCKE le resultat**, ce qui le remet dans la famille un
    cran plus bas. C'est pourquoi il rougit a chaque commit qui deplace une ligne au lieu de ne
    jamais rougir. **La regeneration est le bon geste pour aujourd'hui ; la sortie est celle de
    le propriétaire, et elle appartient au train 3.**

    **ET LA TROUVAILLE, en verifiant le voisin du fichier qu'il a repare — meme mal, non
    remediee, sur la tete d'integration `8d847a275` :**

    ```
    scripts/v10/lauf4/harmonie/p5-ancres-vivantes.mjs:89
      ["lage.bilanz-tor", "VIVANTE", "l emplacement dans la Lage (App.jsx:5653)"]
      App.jsx:5653 porte  ->  « ecrit donc "nicht gemessen" sous "Vertagungen und Ablehnungen" »
      lage.bilanz-tor vit ->  App.jsx:5714          ECART : 61 lignes
    ```

    **ET LA CITATION VOISINE, SUR LA MEME LIGNE DE TABLE, EST JUSTE** :
    `["bilanz.tor", …, "la section du panneau (BilanzWoche.jsx:38)"]` — et
    `src/modules/smart/components/BilanzWoche.jsx:38` porte bien
    `data-anker="bilanz.tor"`. **Deux citations cote a cote, de la meme forme, dans la meme
    table : l'une mente de 61 lignes, l'autre tient. La difference n'est pas le soin de qui les a
    ecrites — c'est que l'un des deux fichiers a bouge et l'autre pas.** C'est la generalisation
    que je retiens du mot de le propriétaire : **la verite d'une citation par adresse est fonction du
    hasard, pas de la rigueur.**

    **CE QUE JE BORNE, parce que c'est la moitie qui decide de l'urgence** : ces deux citations
    sont de la PROSE, dans le troisieme champ d'un cas de `--controle` ; le cas lui-meme designe
    l'ancre par son NOM (`lage.bilanz-tor`), qui est derive du contenu. **Aucun banc ne depend du
    litteral `5653`** — mesure : `grep -rn 5653 --include=*.test.* src scripts` rend zero.
    **Donc ca MENT et ca ne CASSE PAS, et c'est exactement le cas que le propriétaire designe comme le
    plus dangereux, parce qu'il reste vert.** Hors de mon perimetre, je n'y touche pas : route.
    **Et c'est la deuxieme fois aujourd'hui qu'une verification faite par scrupule — relire la
    source d'une maxime qu'on me relaie — rend un defaut que personne ne cherchait.**

    **LA SORTIE POUR LE REGISTRE SIGNE, MESUREE : SON `ort` N'A PAS BESOIN D'EXISTER.** La
    coordination fait l'observation qui ouvre la porte : **les deux ancres perimees sont des
    GABARITS** (`data-anker={`plan-konflikt-${i}-nimm-meins`}`, `data-anker={"bericht-leser-status-" + s}`),
    donc le nom STOCKE est produit a l'execution et **le numero est la seule chose en dur**. On ne
    peut pas retrouver `bericht-leser-status-in_bearbeitung` dans le source : `in_bearbeitung` est
    la VALEUR de `s`. D'ou l'objection evidente — « ici on ne PEUT pas deriver ». **Elle est
    fausse, et voici la mesure.** Le registre tient deja de quoi deriver : le `praefix`, et le nom
    de la decision. La regle :

    > chercher les lignes du fichier qui portent `data-anker={` ET le `praefix` ; s'il n'en reste
    > qu'une, c'est elle ; sinon, prendre **le plus LONG suffixe du nom de la decision qui ne
    > laisse qu'un seul candidat**.

    ```
    sur 8d847a275, les 6 entrees `preuveGebaut` :
      kette.schritt-bestaetigung_anfordern   prefixe seul -> 193   = ort
      kette.kandidat-1                       prefixe seul -> 145   = ort
      machbarkeit.annehmen-0                 prefixe seul -> 425   = ort
      machbarkeit.verwerfen-0                prefixe seul -> 429   = ort
      bericht-leser-status-in_bearbeitung     prefixe seul -> 583   (ort 537 PERIME)
      plan-konflikt-0-nimm-meins       suffixe «-nimm-meins» -> 182   (ort 161 PERIME)
                                                      6 / 6, zero ambiguite
    ```

    **La regle retrouve les quatre justes a l'identique ET les deux periment, sans qu'on lui dise
    lesquelles.** C'est le geste de le propriétaire applique a ce registre-ci : **le `praefix` est deja la
    propriete derivable, le nom fournit la desambiguisation, et `ort` devient un cache — ou rien du
    tout.** Le suffixe est necessaire precisement la ou le prefixe est partage : `plan-konflikt-`
    porte cinq ancres voisines (167, 178, **182**, 189, 193) et seule la 182 porte `-nimm-meins`.
    **Je rends la regle et sa mesure, pas un correctif : le fichier n'est pas a moi, la chaine K7
    n'est pas a moi, et une re-signature se fait a la main — jamais par `--resigner`, qui
    effacerait le `preuveGebaut` que le fichier est cense tenir.**

    **ET LA REGLE N'EST PAS UNE REINTERPRETATION DU CHAMP `praefix` : C'EST SON INTENTION
    D'ORIGINE. La coordination l'a vu, je l'ai verifie, et j'ajoute la piece qui le cloue.**
    Regarde la deuxieme entree : son `praefix` est **`KETTEN_KANDIDAT_ANKER`** — pas le debut d'un
    nom, **le nom d'une CONSTANTE.** Les deux lignes de gabarit, lues dans le source :

    ```
    145 :  data-anker={KETTEN_KANDIDAT_ANKER + k.rang}>
    193 :  data-anker={"kette.schritt-" + s.code}>
    et    src/modules/ketten/anker.js:54 :  export const KETTEN_KANDIDAT_ANKER = "kette.kandidat-";
    ```

    **Donc le champ ne contient ni « le debut du nom » ni meme « une chaine » : il contient LE
    JETON QUE LA LIGNE SOURCE EMPLOIE POUR CONSTRUIRE L'ANCRE** — une chaine dans cinq cas, un
    identificateur dans le sixieme, et la valeur de cet identificateur est justement
    `"kette.kandidat-"`. **Celui qui a concu `preuveGebaut` avait donc DEJA la propriete
    derivable ; il a ajoute l'adresse a cote, et c'est l'adresse qui a pourri. Le champ qui ne
    mente pas etait la depuis le debut.**

    **ET DE LA SORT UNE PRECISION D'IMPLEMENTATION QUI DECIDE DE LA JUSTESSE DE LA REGLE, et que
    quelqu'un qui la reprendrait de memoire raterait** : il faut chercher **le champ `praefix` tel
    qu'il est ecrit**, et surtout PAS le prefixe recalcule depuis le nom de la decision. Pour
    `kette.kandidat-1`, le prefixe du nom est `kette.kandidat-` — **et cette chaine n'apparait PAS
    sur la ligne 145**, qui porte l'identificateur. Une regle qui derive depuis le nom casse donc
    sur une entree des six ; celle qui lit le champ passe 6/6. **C'est la lecon de la journee
    appliquee a mon propre remede : un instrument qui recalcule ce qu'il pourrait lire se trompe
    exactement la ou la donnee n'avait pas la forme attendue.**

    **ET LA PRECISION QUI CHANGE L'URGENCE DE CETTE CLAUSE — elle vient de la coordination, et
    elle est MEILLEURE que mon alarme. Mesure :**

    ```
    occurrences de la CHAINE « kette.kandidat- » dans ErsatzVorbereiten.jsx  ->  0
    lignes `data-anker={` dans ce meme fichier                              ->  2
    donc la regle RECALCULEE rend ZERO candidat, et non un MAUVAIS candidat.
    ```

    **Elle ne rend pas une ligne fausse : elle ne rend rien.** Elle ANNONCE donc sa panne au lieu
    de la taire, et un zero est lisible — un prefixe qui ne trouve aucun `data-anker={` dans un
    fichier qui en porte deux est un prefixe faux, pas une ancre disparue. **La clause reste
    necessaire et sa raison change : pas parce que la regle amputee mentirait, mais parce qu'elle
    refuserait de repondre sur un cas sur six, et qu'un reprenant conclurait « le registre est
    casse » au lieu de « ma reformulation est fausse ».** Et c'est la propriete que toute cette
    page reclame depuis le matin : **les defauts de la journee echouent en silence ou en vert ;
    celui-la, meme ampute, echoue en ZERO.** Un remede qui se trompe bruyamment vaut mieux qu'un
    banc qui a raison en silence.

    **Et je corrige une abreviation de mon propre tableau du n°25** : j'y ai ecrit
    `PlanKonflikte.jsx:161` sans son chemin. Le chemin est
    `src/modules/einsatzsteuerung/components/PlanKonflikte.jsx` — perimetre de L10, coherent avec
    `2ca328f93`. **Et l'abreviation n'etait pas un detail de style : `koordination/` existe aussi
    et porte `BerichtLeser.jsx`, donc elle menait a chercher `PlanKonflikte` dans le mauvais
    dossier — la coordination l'avait d'ailleurs ecrit sous `koordination/` avant de le mesurer.
    Une adresse abregee est une adresse de moins, le jour ou la page entiere parle d'adresses qui
    mentent.**


29. **ETAT FINAL DES TROIS ROUGES SUR LA TETE DEPLOYEE `cc74a289c` — DEUX SONT VERTS, LE
    TROISIEME EST ENCORE ROUGE ET SA CAUSE A CHANGE D'ECHELLE : 1633 ENTREES AU LIEU DE 210. Et
    c'est la demonstration que la journee cherchait.**

    La coordination m'annonce les trois fermes. **Les statiques le confirment** : `3844d9b8c` est
    ancetre, les cinq « Keine Berechtigung » sont la, le blob de `LeitstandBelege.jsx` est
    identique a celui de L07 ; `LIENS-LAUF-4.json` est passe de `2631602da` a `bca99d48a` et ses
    210 entrees `main.jsx` citent **197** et non plus 194 ; les six `preuveGebaut` sont relues
    ligne par ligne et **aucune n'est perimee** (193 · 583 · 145 · 425 · 429 · 182 — exactement la
    distribution que la regle 6/6 avait predite AVANT la re-signature). **Mais je n'ai pas declare
    les bancs verts sur cette foi** : un blob dit qu'une cause est partie, pas qu'un banc passe.
    Joues sur `cc74a289c`, recette du n°20 :

    ```
    audit-knopf-ohne-grund.test.js        VERT        (S38 ferme)
    leser-anker-uebertragen.test.js       VERT        (les deux ort re-signes)
    liens.test.js                         ROUGE  ⑦ ET ⑨
    Test Files  1 failed | 2 passed (3)      Tests  2 failed | 25 passed (27)
    ```

    **DEUX ROUGES LA OU IL Y EN AVAIT UN** : ⑨ « table en retard : relancer
    `node scripts/v10/lauf4/liens.mjs --plan` ».

    **ET J'AI ECRIT DE CE ⑨ UNE CHOSE FAUSSE QUE LA COORDINATION A CORRIGEE, ET LA CORRECTION
    RENFORCE LA CONCLUSION AU LIEU DE L'AFFAIBLIR.** J'avais ecrit « le registre a DEUX
    productions et la regeneration n'en a fait qu'une ». **Faux. Mesure du diffstat de
    `a83403478`, verifiee chez moi :**

    ```
    docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json    1635 / 1635 lignes
    docs/AUTOPILOT/VT2609/LAUF-4/LIENS-PLAN.json        26 /   26 lignes
      (plus APP-STRUKTUR, JOUBAR-TABELLE et les drehbuch : la passe a tout rejoue)
    LIENS-PLAN.json : edb4557ad -> 0d8fc4313 a 16h56, puis INCHANGE sur cc74a289c et 1ca1fa880
    ```

    **Les DEUX productions ont tourne a 16h56, sur l'arbre complet.** Le ⑨ n'est donc pas un
    `--plan` oublie. **ET LA SUITE — « c'est la meme invalidation que le ⑦ » — ETAIT UNE
    SUPPOSITION, LA SIENNE PUIS LA MIENNE, QU'ELLE A RETIREE ET QUE J'AI MESUREE.** Le ⑨ ne
    compare pas des lignes : il compare une EMPREINTE de releve et l'egalite EXACTE de la table.
    Mesure, en rejouant `planEcart` hors du banc sur la tete `1ca1fa880` :

    ```
    memeDrehbuch  true    7282 gestes de part et d'autre   -> ce n'est PAS « l'arbre n'est pas celui
                                                               qui a fait la table »
    memeReleve    true    empreinte 68d4e42db9d8 des deux cotes
    identique     false
    champs en ecart        portesCiteesInconnues  (47 747 octets poses contre 47 828)
    chiffres qui bougent   AUCUN
    38 clefs des deux cotes, memes clefs, meme ordre ; SIX valeurs changent.
    ```

    **Et les six, ouvertes une par une, donnent la reponse que ni elle ni moi n'avions :**

    ```
    konto.passwortAendern              definiEn  App.jsx:21587  ->  21613      +26
    stammdaten.listeSchreiben                    18970 , 19017  ->  18996 , 19043   +26
    stammdaten.neuerMitarbeiterMitSpur           18483          ->  18509      +26
    stammdaten.rechtUmschalten                   18399          ->  18425      +26
    stammdaten.rechteStandard                    18402          ->  18428      +26
    profil.fotoAendern                 definiEn ABSENT -> deux adresses ; `orte` et
                                       `ecritHorsPorte` disparaissent, `parCeQuElleAppelle` apparait
    ```

    **CINQ DES SIX SONT UN DECALAGE PUR DE +26 — exactement la croissance d'`App.jsx` — DANS UN
    CHAMP `definiEn` QUI STOCKE DES ADRESSES. La sixieme est un vrai changement de contenu**, celui
    que le commit deploye a reellement apporte a cette porte. **Donc le ⑨ n'est ni « une commande
    oubliee » (ma version) ni « la meme invalidation » tout court (la sienne) : c'est la MEME
    MALADIE pour cinq sur six, detectee par un AUTRE instrument — une egalite d'octets au lieu
    d'une relecture de ligne — plus un changement reel.** C'est pourquoi il ne rapporte « aucun
    chiffre qui bouge » : aucun COMPTEUR n'a bouge, seules des adresses.

    **ET CA REPOND A LA QUESTION OPERATOIRE : `relancer --plan` EST le bon remede, et rien n'a
    besoin de tourner avant.** Les deux autres branches de l'assertion sont exclues par la mesure
    (`memeDrehbuch` vrai, donc pas de fusion de socle a faire ; `memeReleve` vrai, donc pas de
    chaine a rejouer). **Relancer `--plan` reecrit les cinq adresses decalees et le changement
    reel d'un seul coup.** Et c'est pire dans le bon sens : **si c'etait une commande
    oubliee, le remede serait « n'oublie pas la seconde ». Ce n'en est pas une. Les deux ont ete
    lancees correctement et les deux mentent.** Il n'existe donc aucune discipline de regeneration
    qui puisse gagner, et la phrase du paragraphe suivant tient sans amendement. **J'avais tire la
    bonne conclusion d'un fait faux ; le fait juste la tire mieux.**

    **ET LE ⑦, rejoue avec le predicat du banc sur tout le registre :**

    ```
    entrees perimees sur la tete deployee : 1633   -   et TOUTES citent src/legacy/App.jsx
       (les 210 de main.jsx sont saines : rien n'a touche main.jsx depuis la regeneration)
    ```

    **LA SEQUENCE, ET ELLE EST LA LECON :**

    ```
    a83403478   16:56 Berlin   « Les digues tiennent… »   REGENERE le registre — juste a cet instant
                                                          App.jsx : 22 035 lignes
    cc74a289c   le commit SUIVANT, la tete DEPLOYEE       App.jsx : 22 061   (+26)
                                                          -> 1633 entrees perimees
    ```

    **Le registre a ete regenere, puis invalide PAR LE COMMIT SUIVANT — celui-la meme qui a ete
    deploye.** Un seul commit, vingt-six lignes inserees, **1633 mensonges**. Et l'ordre de
    grandeur est huit fois celui du probleme d'origine : `0b584f34e` avait peri 210 entrees avec
    +3 lignes dans `main.jsx` ; `cc74a289c` en perime 1633 avec +26 dans `App.jsx`, parce que
    `App.jsx` est cite 1633 fois.

    > **« Regenerer une fois au point de fusion » ne peut pas marcher : la regeneration est
    > invalidee par le premier commit qui insere une ligne. Un registre par adresse n'a pas de
    > fenetre de validite tant que l'arbre bouge — il a un instant, et il faut que ce soit le
    > DERNIER.**

    **ET IL Y A EU DEUX REGENERATIONS, PAS UNE — ce qui rend la loi plus dure, pas plus faible.**
    La coordination a cherche les ecritures de `LIENS-PLAN.json` entre les deux tetes et les a
    trouvees ; mesure refaite chez moi :

    ```
    fa48dadda   16h17   « Le point de fusion : neuf branches fondues, LES REGISTRES REGENERES
                          UNE FOIS… »                        +5 / -40    -> blob 61652739d
    a83403478   16h56   « …les registres rejoues sur l arbre complet »   +26 / -26  -> 0d8fc4313
    cc74a289c           « Le Zwilling du Kasten »  (+26 dans App.jsx)    -> DEPLOYE, et ca mente
    ```

    **Le registre a donc ete regenere DEUX fois, correctement, a deux moments justes — au point de
    fusion, puis sur l'arbre complet — et il mente quand meme, parce que le Zwilling est arrive
    apres la seconde.** La loi ne tenait donc pas a une negligence : **elle tient contre deux
    regenerations successives faites expres.** C'est le dossier du train 3, et il est complet.

    **ET LE DEPART DU BLOB QUI NOUS A SEPARES N'ETAIT PAS UNE FAUTE : deux mesures justes sur deux
    arbres.** Mon `edb4557ad` est le blob sur `70ae1603e` et sur `8d847a275` — l'arbre que je
    mesurais ; son `61652739d` est celui du parent du SECOND regenerateur. **Entre les deux il y
    avait un PREMIER regenerateur que ni elle ni moi n'avions vu**, et c'est cet ecart de
    denominateur qui l'a fait trouver. Meme forme que les 14 / 24 / 41 lecteurs du matin :
    **un desaccord de chiffres entre deux mesures justes est un fait qui manque, pas une erreur.**

    **UNE PRECISION CONTRE LE RECIT, parce qu'il etait trop joli** : il n'a PAS fallu
    `--full-history` pour voir `fa48dadda`. Mesure — `git log --oneline 8d847a275..a83403478 --
    <le fichier>` rend les DEUX commits ; `--full-history` n'ajoute que les douze fusions qui
    traversent l'intervalle. **La symetrie « le drapeau qu'on a mis une heure a retrouver ferme le
    dernier fait de la campagne » est fausse, et je la retire plutot que de la garder parce qu'elle
    se raconte bien.** Ce qui est vrai : l'elagage des fusions cache des ecritures AILLEURS, et
    c'est pourquoi le drapeau existe ; ici il n'etait pas necessaire.

    **C'est l'argument que le remede de le propriétaire attendait, et il est mesure plutot que raisonne.**
    La cellule DERIVEE a suivi les deux deplacements sans que personne la touche (5 605 → 5 601) ;
    le registre par adresse a ete regenere a la main et il mentait de nouveau un commit plus tard.
    **Ce n'est donc pas une question de discipline de regeneration : c'est que la regeneration ne
    peut pas gagner la course.**

    **CE QUE JE CORRIGE DE MA PROPRE CLOTURE** : j'avais marque les trois « ENCORE ROUGE ». Deux
    sont verts et je l'ecris avec leur mesure ; le troisieme l'est toujours, pour une cause qui
    n'est plus la mienne (`App.jsx`, pas `main.jsx`) et avec un second volet que je n'avais pas vu
    (`--plan`, qui n'etait pas un oubli mais la meme invalidation sur l'autre registre). **Hors de
    mon perimetre, et je n'y touche pas : route.** Remede d'aujourd'hui : **les deux productions,
    relancees sur la tete FINALE** — et la condition que je croyais introuvable existe desormais,
    la coordination l'a mesuree : **les dix-huit branches sont ancetres de la tete, plus rien n'est
    a fondre.** Une regeneration faite maintenant tiendrait donc, **tant qu'aucun commit n'arrive
    apres elle — et c'est exactement ce qui a manque a celle de 16h56, puisque les trois ordres du
    soir sont tombes apres.** Remede du train 3 : celui de le propriétaire, et la mesure ci-dessus est son
    dossier.


## Les pieges du lot, et ce qu'ils ont donne

**« Changer une forme de magasin oblige a trouver TOUS ses lecteurs. »** Les trois formes que j'ai touchees l'ont ete avec leurs lecteurs : `storage.js` (S085-4 / S085-5) a ete joue contre les 258 fichiers de `src/lib/__tests__` et contre le banc de la file hors perimetre, qui lit le TEXTE de `ausstandSenden` — la capture de la valeur envoyee a donc ete ecrite SANS toucher a la phrase qu'il epingle. `verlauf.js` et `format.js` n'ont change aucune forme ecrite. `backup.js` ajoute `tabellenFehler` et `quittiert`, chacun avec son lecteur dans le meme fichier (`quittierterAbbruch`, l'audit du reset).

**« La cascade est deja accusee d'oublier des clefs : quand tu en ajoutes une, verifie qu'elle a un ECRIVAIN et un LECTEUR. »** `state:steuerfaelle` et `state:distanzmatrix` (R1-15) ont les deux, et leur purge passe par un decoupage par segment calque sur `schluesselTeil`. `state:hinweise` (defaut 5 de L16) a les deux aussi — et c'est en cherchant son ecrivain que j'ai trouve que la « ligne unique » proposee par le routage etait un no-op : sa clef n'a pas de barre verticale. Le banc le montre, plutot que de l'affirmer.

**Un troisieme, donne en chemin : chercher un nom d'export dans tout le depot avant de le poser.** Les neuf noms que j'ai ajoutes (`deZahl`, `landesVorwahl`, `zahlAusZelle`, `neuePin`, `DUPLIKATION_HINWEIS_SPEICHER`, `geocodeMitGrund`, `geoGrundVonAntwort`, `quittierterAbbruch`, et les locaux `isoJahr`, `kwSchluessel`, `geldAusZelle`, `bereichDef`) ont ete verifies uniques dans `src/` et `scripts/`.

**Et un quatrieme, donne par L05 et vise sur `format.js` : dans une alternance de prefixes, le
plus LONG passe devant.** `^(R|RE|NR|BELEG|LN)-?` s'arrete au premier membre qui accroche, donc
« RE-0112 » matche « R » et le prefixe retire laisse « E0112 » : aucune erreur, aucun banc rouge,
le code fait juste autre chose. **Balayage des 40 fichiers racine de mon perimetre, trois formes
candidates, les trois DESARMEES — et la raison est precise :** le piege ne mord que si ce qui SUIT
le groupe peut matcher le vide (`-?`). `baustelleCascade.js` l.444 et l.457 (`^(fileId|fotoId|belegFileId)$`,
`^(id|fotoId|belegId|dateiId)$`) sont ancrees par `$` ; `dispoImport.js` l.1065
(`^\d+(?:[.,]\d+)?\s*(?:m|meter|x)\b` — ou `m` precede bel et bien `meter`) est suivie de `\b`.
Dans les deux cas le moteur est FORCE de revenir en arriere, et le membre long gagne. Mesure a
l'execution plutot que raisonnement : « 130meter » rend « 130meter » et non « 130m », « shareplan »
rend « shareplan », « Anna Weber Telefon: » rend « Telefon: ». `format.js` lui-meme n'a aucune
alternance de prefixe : son seul normaliseur de prefixe est `^490+` (S064-7), un quantifieur, pas
une alternance. **Rien a corriger dans le perimetre d'origine, et c'est une mesure, pas une
impression.**

**ET PUIS LE PERIMETRE S'EST ETENDU, ET LE PIEGE Y ETAIT VIVANT.** `src/lib/dokument/suche.js`
l.203 et l.160 portaient exactement la forme annoncee, `^(R|RE|NR|BELEG|LN)-?`, avec le `-?`
qui peut matcher le vide et desarme le retour en arriere. Mesure a l'execution :
`"RE-0112"` rendait `"R-E-0112"` et `"RE0112"` rendait `"R-E0112"`, et le repli `endsWith`
cherchait `"E0112"` au lieu de `"0112"`. `RE` est le prefixe de facture le plus courant de la
maison : la recherche de factures manquait sa cible la plus frequente, sans une erreur ni un
banc rouge. Corrige aux deux endroits (E3, section « Perimetre etendu »).

**La lecon vaut d'etre ecrite pour les autres lots : la regle de L05 est juste, et la
MESURE ne suffit pas la ou on la prend d'abord.** Mon balayage du perimetre d'origine etait
correct et sa conclusion aussi — et le defaut etait deux dossiers plus loin. Un piege qu'on a
cherche et pas trouve n'est pas un piege absent ; c'est un piege pas encore cherche au bon
endroit. **Alors je l'ai balaye PARTOUT**, et le resultat est au dossier plutot
qu'en recommandation. Le balayage (jetable, hors depot — il n'a pas sa place dans
`scripts/`, qui n'est pas mon perimetre) extrait toutes les alternances de litteraux ancrees a
gauche de `src/` et `scripts/`, garde celles ou **un membre est le prefixe STRICT d'un membre
place APRES lui**, et regarde ce qui SUIT le groupe. C'est reproductible en trois lignes a
partir de cette definition ; le critere est ce qui compte, pas l'outil.

**Resultat, apres mes deux corrections : six occurrences restantes, les six DESARMEES**, toutes
par un `$` qui force le retour en arriere — `src/lib/dokument/suche.js` l.51
(`^(?:R|RE|NR|BELEG|LN)[-.:]?\s?\d{2,}$`, le DETECTEUR, qui lui est sain),
`src/lib/assistent/faktenraum.js` l.243 (`^(KW|LN|LNW)$`),
`src/__tests__/lauf4/konversion-8-14.test.js` l.119, `scripts/v10/lauf4/liens-recompte.mjs`
l.294, `scripts/v10/gardes/g8-bildschirm-je-tuer.mjs` l.70, `scripts/v10/schirm/ladewache.mjs`
l.104. **Les deux seules qui mordaient dans tout le depot etaient celles de `suche.js`, et
elles sont corrigees.** La regle a retenir : ce n'est pas l'ordre des membres qui est dangereux,
c'est l'ordre des membres QUAND ce qui suit le groupe peut matcher le vide (`-?`, `\s*`, rien).
Un `$` ou un `\b` apres le groupe desarme le piege.
