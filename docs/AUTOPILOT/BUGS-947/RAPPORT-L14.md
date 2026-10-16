# RAPPORT L14 — audit, diagnose, demo, tutorial, ketten, pflichten, erfahrung, export

**Branche :** `bugs947/l14-audit-diagnose` — base mesuree (`git merge-base`) : **`e551f9635`**, « Campagne BUGS-947 : le rapport d'audit decoupe en seize lots sans recouvrement », qui est `76b259d1c` + les seize fichiers de lot et `CONSIGNES.md`. **Aucune source touchee** (`git show --stat` : uniquement `docs/AUTOPILOT/BUGS-947/*.md`), donc les numeros de ligne du rapport d'audit etaient justes, et ils l'ont ete a la verification de chaque defaut.

**Precision mesuree apres coup, utile a la fusion.** `origin/bugs947/base` a depuis avance d'un commit, `c3462c6ea` (« Rectification : la base des lots est la VRAIE tete »), qui touche **uniquement** `docs/AUTOPILOT/BUGS-947/README.md` (12 lignes ajoutees, 3 retirees) — aucune source. **Les SEIZE branches de lot ET l'arbre d'integration forkent avant lui** (`git merge-base --is-ancestor` : seul `base` le porte). Consequence : rien de latent, mais ce README est d'une revision en retard partout, et un `git diff base..<branche>` **en deux points** le fait apparaitre comme modifie par les seize lots, ce qui est un artefact de mesure et non une collision. Mes propres mesures de collision sont en **trois points** (`base...<branche>`, depuis la base de fusion) et ne portent donc pas cet artefact : verifie, `grep -ci readme` rend 0 en trois points et 1 en deux points sur chaque branche testee.

## Les comptes

| | |
|---|---|
| Defauts du lot | **77** (C-SUR 19, MEDIUM 19, LOW 39) |
| **CORRIGES** | **60** (C-SUR 5, MEDIUM 17, LOW 38) |
| **REJETES, avec preuve** | **2** (S039-8, S066-5) |
| **TRAITABLES dans mon perimetre** | **62** — tous traites |
| **MAL ROUTES par la coordination, rendus a leur lot** | **15** (C-SUR 14, LOW 1) |
| NON FAIT | **0** |

Tout ce qui tombe dans mon perimetre de fichiers est traite : corrige, ou refuse avec sa preuve. Les 15 restants n'etaient pas a moi : la coordination a confirme que son classeur avait prefixe `src/` a l'aveugle et les a rendus a L13, L09, L07, L11, L12 et L02.

**`src/lib/planung/**` EST dans mon perimetre** — le brief l'avait omis, la coordination l'a dit explicitement. S077-5, S077-6 et S077-7 sont donc **corriges**, pas routes. Verification d'adjacence faite avant d'y toucher : `L03-lib-paie-et-plan.md` nomme bien « lib/planung » dans sa prose, mais son perimetre porte sur les fichiers a la RACINE de `src/lib/` (`plan*.js`, `lnw*.js`, `lohn.js` — sa liste nomme `src/lib/planungsVorschlaege.js` et `src/lib/planungsAssistent.js`), pas sur le REPERTOIRE `src/lib/planung/`. Aucun recouvrement.

## Deux questions de la fenetre, rejouees et non repondues de memoire

- **Identifiant accentue ou a umlaut (question de L08) : AUCUN.** Mesure mecanique, pas une relecture a l oeil : un depouilleur retire commentaires, chaines et litteraux de gabarit de chacun de mes 48 fichiers, puis cherche une lettre non-ASCII dans ce qui reste. Les seules occurrences sont du TEXTE JSX (les separateurs `·`, des icones, des fleches) et des chaines ou commentaires en allemand ou en francais. Et le meme depouillement compare **base contre HEAD** fichier par fichier ne trouve **aucun caractere non-ASCII neuf** hors chaines et commentaires. Zero identifiant accentue introduit.
- **Artefacts derives (la lecon « un artefact derive appartient a l arbre, pas a la branche ») : je n en regenere AUCUN**, et je n en partage donc aucun avec un autre lot. Les sept `src/diagnose/*.json` sont intacts (horodatage du clone, `git status` propre) ; `scripts/` jamais ouvert ; `dist/` est construit par le hook de session et `.gitignore` le couvre. Sur le CONTENU qu une regeneration produirait : j ai ajoute **exactement une** ancre neuve (`ma.nk-erklaerungen-ungelesen`, S093-4) et retire aucune ; elle n apparait dans aucun des `src/diagnose/*.json`, et les scripts qui lisent les ancres sont les sondes ponctuelles de `scripts/handbuch/`, pas les generateurs de ces artefacts. **Reserve honnete :** je ne peux pas PROUVER une derive nulle sans lancer un generateur, et le lancer est interdit (il ecrit). Ce que je peux dire est verifie ; ce que je ne peux pas, je ne l affirme pas.

## Etat des bancs et du lint

- **Mes bancs :** `src/__tests__/bugs947/l14` — 10 fichiers, **110 cas**, verts sous `TZ=UTC`, `TZ=Europe/Berlin`, `TZ=America/New_York` et `TZ=Asia/Tokyo`. Aucun n'est juste parce que le fuseau ambiant vaut Berlin : chaque instant y est ecrit avec son decalage, et les corrections de date nomment `Europe/Berlin` explicitement (`berlinTag`, `berlinTageDiff`, `berlinZeit` de `lib/dates.js`).
- **Perimetre entier, apres corrections :** 76 fichiers, **1042 cas**, verts (`TZ=Europe/Berlin`).
- **Perimetre entier sur la base INTACTE :** 64 fichiers, **897 cas**, verts. **Aucun banc de mon perimetre n'etait rouge avant moi** — je n'ai donc aucun « rouge d'avant » a reprendre. (Mesure faite dans un arbre de travail separe sur `origin/bugs947/base`.)
- **Bancs voisins qui touchent mes modules**, tous verts : `agenten-r01-datev-buchungsstapel`, `n474-das-erzeugt-am-zeigte-nur-die-uhrzeit`, `agenten-r26-werksreset-und-ueberleben`, `agenten-widerlegt-r25-r26-reset`, `werksreset.rien-ne-casse`, `interaktion.backup-portee`, `szenario.27c-globale-demo`, `szenario200.06-chefs`, `szenario.17-cahier-komplett`, `szenario.27b-P12-admin`, `szenario.15-grenzfaelle`, `audit-schirm-rendu`, `audit.export-offline`, `demo-welt-deckung`, `agenten-11-09-rezepte-dokumentation`, `n172`, `n301`, `v10.ladewache-echter-geste`, `wortlaut-334`, `i18n.logik`, `lauf4/didem-18`, `lauf4/register-tafel`, `p2-lots-e-f-g`, `wortlaut-455-lot-f-planungsassistent`, `k-simulieren-un-champ-non-calcule-nest-pas-zero` (les trois derniers pour les S077 : `src/lib/planung`, `src/lib/assistent` et le banc d'ecran de `einsatzsteuerung`, 28 fichiers / 543 cas verts).
- **Lint :** `npx eslint` sur mes dossiers = **0**. (`npm run lint` en entier rend **23 problemes sur la base intacte, avant toute modification** — six fichiers de `src/__tests__/lauf4/`, deux de `scripts/`, et sept composants de modules hors de mon perimetre : `bestaetigung`, `koordination`, `ln`, `lohn`, `notation`, `verwaltung`, `zeitbefund`. Je n'en ai ni ajoute ni retire un seul ; la coordination les a pris.)
- **Chaque C-SUR et chaque MEDIUM corrige a desormais son banc de regression**, comme le brief l'exige. Le compte a ete verifie id par id : les cinq C-SUR (F08, F10, R09, R10, R15) et les dix-sept MEDIUM sont tous nommes dans un fichier de `src/__tests__/bugs947/l14`. Quatre manquaient encore apres le cinquieme commit — R15, S066-8, S093-3, S139-2 — et ils ont leurs deux fichiers maintenant.
- La suite complete n'a pas ete jouee : c'est le travail de la coordination.

## MAL ROUTES — rendus a leur lot (15)

Mon perimetre, tel que mon brief le fixe, plus `src/lib/planung/**` que la coordination y a ajoute : `src/modules/{audit,diagnose,demo,tutorial,ketten,pflichten,erfahrung}/**`, `src/lib/{audit,export,ketten,erfahrung,dispo,pflichten,zwilling,fitElba,planung}/**`, plus mes fichiers neufs dans `src/__tests__/bugs947/l14/`. Les defauts ci-dessous sont dans mon **fichier de lot** mais pas dans mon **perimetre de fichiers** : je ne les ai pas ouverts.

**CE N'ETAIT PAS UN TROU, C'ETAIT UNE ERREUR DE ROUTAGE.** J'avais signale que cinq fichiers n'etaient revendiques par aucun lot ; la coordination a repondu que son classeur avait prefixe `src/` a l'aveugle et que ces quinze defauts — dont huit P1 — appartenaient a L13, L09, L07, L11, L12 et L02. Ils sont rendus. Je laisse la table : elle dit ce qu'il y a a faire, et ou.

| Id | Fichier hors perimetre | Ce qu'il faut y faire | Qui le tient |
|---|---|---|---|
| JOSAN-V2-L06 | `src/modules/ln/dossierRepository.js` `monatGeschlossen` L82 | Deduire l'annee du mois du lundi : une semaine a cheval sur deux annees (29.12–04.01) controle 2027-12 au lieu de 2026-12, et on ecrit dans un mois cloture | **L09** (perimetre `src/modules/ln/**`) |
| JOSAN-V2-L15 | `src/modules/lohn/components/LohnabzuegeTab.jsx` L390 | `euro(teil ?? a.betrag)` : le toast affiche le total de l'avance au lieu du montant partiel retenu | **L12** (perimetre `src/modules/lohn/**`) |
| JOSAN-V2-L16 | `src/modules/projekte/components/ProjekteBereich.jsx` L501 | Ajouter `"pruefung"` : les Nachtraege en examen ne sont pas comptes comme ouverts | **L13** (perimetre `src/modules/projekte/**`) |
| S032-1 | `src/components/leserGeometrie.js` L64-68 | `max: Math.max(LESER_MAX_SKALA, breite, leserSkala(LESER_ZOOM.HOEHE, …))` : le zoom d'ouverture depasse le plafond et la premiere pince le rabat | **L02** |
| JOSAN-V2-L01 | `src/modules/statistik/logic.js` `expandRecurring` L1545 | Plafonner le jour au dernier jour du mois | L13 |
| JOSAN-V2-L09 | `src/modules/statistik/repository.js` `rechnungZeitraumSetzen` L452 | Controler aussi `vorher.von/bis` | L13 |
| JOSAN-V2-L10 | `src/modules/unterkunft/repository.js` `tagSetzen` L450 | `if (b.bis === datum)` | L13 |
| JOSAN-V2-L17 | `src/modules/statistik/components/StatistikBereich.jsx` `verschiebe` L198 | `d.setDate(1)` avant de changer de mois | L13 |
| JOSAN-V2-L04 | `src/modules/anschlaege/repository.js` `seedeDemoAnschlaege` | `await sGet` / `await sSet` | L11 |
| JOSAN-V2-L05 | `src/modules/ln/kanalRepository.js` `seedeDemoSakraKanal` | idem | L09 |
| JOSAN-V2-L11 | `src/modules/ln/hooks.js` `boxManuellZuordnen` L429 | Cocher apres l'ecriture, ajouter un `catch` | L09 |
| JOSAN-V2-L13 | `src/modules/ln/dossier.js` `rechnungAbgleich` L515 | Exclure `null` et `""` : une facture sans montant compte pour 0 € | L09 |
| JOSAN-V2-L07 | `src/modules/fahrgemeinschaft/repository.js` `durchgefuehrtSetzen` L1123 | `monatSperrePruefen(fg.datum)` | L07 |
| JOSAN-V2-L08 | `src/modules/fahrgemeinschaft/repository.js` `aendern` L162 | Controler aussi `neu.datum` | L07 |
| JOSAN-V2-L12 | `src/modules/fahrgemeinschaft/repository.js` `bestaetigen` L742 | Chercher la FG deja confirmee avant `pruefeKollision` | L07 |

**PAR LOT, pour une verification lot par lot** (la coordination me l'a demandee ; les trois lots que son message ne nommait pas sont determines par les declarations de perimetre des fichiers de lot, pas devines) :

| Lot | Combien | Les ids |
|---|---|---|
| **L13** | 5 (5 C-SUR) | JOSAN-V2-L01, L09, L10, L17, **L16** |
| **L09** | 4 (4 C-SUR) | JOSAN-V2-L05, L11, L13, **L06** |
| **L07** | 3 (3 C-SUR) | JOSAN-V2-L07, L08, L12 |
| **L11** | 1 (1 C-SUR) | JOSAN-V2-L04 |
| **L12** | 1 (1 C-SUR) | **JOSAN-V2-L15** |
| **L02** | 1 (1 LOW) | S032-1 |

Les trois ids en gras sont ceux que j'avais signales comme orphelins : aucun fichier de lot ne les porte dans sa liste de defauts, mais le PERIMETRE de leurs fichiers est bien declare par un lot. C'est la que le classeur de la coordination a derape, et c'est verifiable en une ligne par fichier.

**LES QUINZE SONT PRIS. ALARME LEVEE, ET C'EST MESURE.** J'avais ecrit : « si ces lots ne les prennent pas, la campagne garde quatorze P1 ouverts et mon rapport ne le montrera pas. » La coordination a verifie lot par lot, et j'ai mesure moi-meme le seul cas qui restait sans reponse :

| Lot | Etat | Preuve |
|---|---|---|
| L13 | 5 / 5 clos | ses commits `fbf25c2f4` (L01, L10, L16, L17) et `72cc3ac43` (L09), banc `l13/C-SUR-routes.test.js` |
| L09 | 4 / 4 clos | sa Tranche 2, banc `partie-C-L05-L06-L11-L13.test.js` ; `JOSAN-V2-L06` corrige **deux fois** (la fenetre ayant defait sa premiere instruction) |
| L07 | 3 / 3 clos | commit `d73b2d0a2` |
| L11 | 1 / 1 clos | dans ses 78 traites |
| L02 | 1 / 1 | routage porte nommement ; son lot est a 21/21 |
| L12 | **1 / 1 clos — mesure par moi** | voir ci-dessous |

**`JOSAN-V2-L15` (L12) : le seul dont personne n'avait de confirmation, et il est fait.** L12 n'a jamais repondu a la coordination, sur trois relances. Plutot que de laisser le defaut en suspens, je l'ai lu sur sa branche — une mesure en lecture seule, qui ne touche ni son travail ni le mien :

- sur `origin/bugs947/base`, `LohnabzuegeTab.jsx` L390 porte bien la ligne accusee : ``toast(`✂ ${tt("Vom Lohn abgezogen")} — ${euro(a.betrag)}`)`` ;
- sur `origin/bugs947/l12-lohn-verwaltung`, elle est remplacee, et le commentaire nomme le defaut : « **16.10.2026 · BUGS-947 (JOSAN-V2-L15) — LE TOAST DIT LE MONTANT REELLEMENT RETENU, PAS LE TOTAL DE L'AVANCE** » ; commit **`414613cc1`** ;
- et **L12 est alle plus loin que la correction recommandee.** Mon fichier de lot proposait `euro(teil ?? a.betrag)`. L12 objecte que le montant DEMANDE n'est pas non plus le montant pris : la porte le plafonne (`abzugKappung` sur `verfuegbar`, le Brutto du mois) avant d'ecrire. Il lit donc `abzugBetrag`, ce que la porte REND, et ne garde `teil` que comme repli. C'est plus juste que ce que mon lot demandait.

**Quatorze des dix-neuf C-SUR de mon lot etaient dans cette liste**, et aucun n'etait dans un fichier que j'aie le droit d'ouvrir. Je n'ai pas pu le dire a la coordination par message — cette session cloud n'a pas le droit d'ecrire a une autre session (`auth: this cloud session cannot message other sessions yet`) — donc ce rapport est le seul canal, et c'est par lui que la correction de routage est arrivee.

## Autres choses a router (hors de mon perimetre, trouvees en chemin)

| Fichier | Ce qu'il faut y faire | Pourquoi |
|---|---|---|
| `src/lib/unterweisung-stand.js` | Tirer le jour par `berlinTag` au lieu de `heute.getFullYear/Month/Date`, et relire `ablaufAm` autrement que par un minuit LOCAL | Meme famille que S076-1/S076-4. Ma correction de S076-4 lui passe MIDI pour contourner les deux ecarts (voir le commentaire dans `registre.js`), mais la fonction elle-meme reste au fuseau de la machine. Appartient a L03/L04. |
| `src/modules/einsatzsteuerung/components/PlanungsVergleich.jsx` L135-136 | Afficher `w.zahl.ruhenderTag` a cote de `w.zahl.ohneFunktion` : « N Zellen an Tagen ohne Schicht, nicht gerechnet. » | S077-5 a separe les deux comptes, parce que l'ancien les melangeait sous le mauvais mot. `ruhenderTag` est un champ NEUF et ADDITIF : l'ecran actuel ne lit que `ohneFunktion`, il ne casse pas, et la somme qu'il affiche (`posten = uebernommen + offen + ohneFunktion`) est conservee. Mais la cellule d'un jour au repos n'est alors NOMMEE nulle part sur l'ecran. Le fichier est a **L10** ; la clef i18n neuve qui va avec est a **L02**. |
| `src/i18n.auto.js` | Deux phrases de refus plus precises que les libelles existants que j'ai reutilises : `"Es fehlt die Angabe, ob die Maßnahme wirksam war."` (code `ohne_wirksam`, S040-2) et `"Der Speicher hat nicht geantwortet: solange die Lehren nicht gelesen sind, wird keine geschrieben."` (code `speicher_stumm`, S061-5), chacune dans les cinq langues | Les cles neuves appartiennent a L02. **Rien n'est bloque** : les deux codes existent et portent des libelles DEJA traduits (`"Wirksamkeit nicht geprüft"` et `"Der Speicher des Geräts hat nicht geantwortet."`), la garde `i18n.logik` est verte, et ce qui compte pour S040-2 est tenu — le refus ne parle plus de la question « wesentlich » de l'Auftraggeber. |

## Deux constats NEUFS, trouves en chemin — dans mon perimetre, mais pas dans mon lot

### ① `src/lib/export/datev.js` — `datevDatum` relit un jour nu dans le fuseau de la MACHINE

`datevDatum("2026-01-01")` fait `new Date("2026-01-01")` (minuit UTC) puis compose la sortie avec `dt.getDate()`, `dt.getMonth()`, `dt.getFullYear()`, qui sont LOCAUX. Mesure faite en jouant mon banc F08 sous quatre fuseaux : sous `TZ=UTC` et `TZ=Europe/Berlin` la sortie est juste (`20260101`) ; sous `TZ=America/New_York` elle rend **`20251231`** — le WJ-Beginn, les Datum-vom/bis de l'en-tete et chaque Belegdatum du Buchungsstapel partent d'un jour en arriere.

**PRECISION IMPORTANTE, mesuree apres coup : ce defaut est de la MEME FAMILLE qu'`isoDay` (`src/lib/dates.js:15`, que L07 a nomme), mais PAS du meme chemin de code — et une correction d'`isoDay` ne le repare PAS.**

`src/lib/export/datev.js` n'importe **rien** de `dates.js` : `datevDatum` ne passe jamais par `isoDay`, il compose lui-meme. Mesure des trois chemins d'entree :

| Entree | `TZ=Europe/Berlin` | `TZ=America/New_York` |
|---|---|---|
| `datevDatum("2026-01-01")` — jour nu | `01012026` | **`31122025`** |
| `datevDatum("01.01.2026")` — date allemande | `01012026` | `01012026` (sain) |
| `datevDatum(new Date(2026,0,1))` — Date locale | `01012026` | `01012026` (sain) |
| `isoDay(new Date("2026-01-01"))` | `2026-01-01` | **`2025-12-31`** |
| `isoDay(new Date(2026,0,1))` | `2026-01-01` | `2026-01-01` (sain) |

**La racine n'est donc pas « `isoDay` lit l'horloge du poste ».** C'est : **un jour nu entre dans la maison comme MINUIT UTC (`new Date("2026-01-01")`) et est ensuite relu avec des accesseurs LOCAUX.** Une Date batie depuis ses parties (`new Date(y, m-1, d)`) ou une date allemande traversent sans dommage — dans les deux fonctions. C'est un probleme de FRONTIERE d'entree, pas de formateur.

Ce que cela change pour la decision : si la fenetre repare `isoDay` et considere la famille close, **l'export DATEV reste faux**. Les deux sites sont independants et demandent chacun leur geste.

**Surface de la famille, pour mesurer le levier sans l'exagerer :** 92 sites dans `src/lib`, `src/modules` et `src/components` composent une date avec `getFullYear()` + `getMonth()` + `getDate()`. **Ce n'est PAS un compte de defauts** — le motif n'est faux que si l'entree etait un instant lu en UTC ; une Date batie localement est saine. 92 est la surface a examiner, pas le nombre de bugs. Contre-exemple pris dans mon propre perimetre : `src/lib/zwilling/machbarkeit.js` L200 et L253 portent le motif et sont **sains**, parce que le fichier parse d'abord l'ISO en Date LOCALE (`const [y,m,d] = iso.split("-").map(Number); return new Date(y, m-1, d)`). La maison connait donc deja le bon idiome.

### LE PIEGE DE LA CORRECTION, mesure — `berlinTag` n'est PAS un envelopement universel

Cinq lots convergent sur cette famille et L07 propose « un seul mot » : `isoDay` doit rendre `berlinTag(d)`. **Sur sa fonction, c'est juste.** Mais j'ai mesure la substitution sous quatre fuseaux avant de la croire universelle, et elle a UNE contre-indication nette :

| Entree | | `Europe/Berlin` | `UTC` | `America/Los_Angeles` | `Asia/Tokyo` |
|---|---|---|---|---|---|
| Date batie LOCALEMENT (`new Date(2026,0,1)`) — « le 1er janvier », tape par un humain | `isoDay` | 2026-01-01 | 2026-01-01 | 2026-01-01 | **2026-01-01** |
| | `berlinTag` | 2026-01-01 | 2026-01-01 | 2026-01-01 | **2025-12-31** |
| jour nu lu en UTC (`new Date("2026-01-01")`) | `isoDay` | 2026-01-01 | 2026-01-01 | **2025-12-31** | 2026-01-01 |
| | `berlinTag` | 2026-01-01 | 2026-01-01 | **2026-01-01** | 2026-01-01 |
| `dayDate("2026-08-31", 0)` — l'exemple de L07 | `isoDay` | 2026-08-31 | 2026-08-31 | **2026-08-30** | 2026-08-31 |
| | `berlinTag` | 2026-08-31 | 2026-08-31 | **2026-08-31** | 2026-08-31 |
| un instant du SOIR a Berlin (22:00 UTC le 31.08) | `isoDay` | 2026-09-01 | **2026-08-31** | **2026-08-31** | 2026-09-01 |
| | `berlinTag` | 2026-09-01 | **2026-09-01** | **2026-09-01** | 2026-09-01 |

**LA REGLE QUE CELA DONNE :** `berlinTag` est la bonne reponse quand l'entree est un **INSTANT** (un jour nu lu en UTC, un horodatage, une date venue du serveur) — et c'est le cas de tous les constats de L07, L16, L04 et du mien. Elle est la **MAUVAISE** reponse quand l'entree est une Date batie depuis des PARTIES DE CALENDRIER LOCALES et signifie « le jour que l'humain a nomme ». Les deux ne divergent que sur une machine a l'EST de Berlin.

**Risque reel, dit sans le gonfler :** la production est a Berlin (les deux colonnes sont identiques) et ce conteneur est en UTC (`berlinTag` y est strictement meilleur). Pour les deux fuseaux ou la maison tourne vraiment, le geste de L07 est donc sain ou meilleur. La divergence ne mord qu'a l'est de Berlin — un poste de developpement, **ou un banc joue sous un tel fuseau**. Et c'est a surveiller : je joue les miens sous `Asia/Tokyo`, donc un banc qui batit une Date locale et attend ce jour-la **rougira** apres le geste de L07. Ce rouge ressemblera a « le changement de L07 a casse quelque chose » alors qu'il dira « ce banc epinglait l'ancienne semantique ». Qu'on ne le lise pas a l'envers.

**ET LE PIEGE PRECIS POUR MON (A), pour qui le reprendra :** `datevDatum` a trois chemins, et **le chemin allemand (`01.01.2026`) batit justement une Date LOCALE depuis ses parties**. Il est correct aujourd'hui dans les quatre fuseaux. **Envelopper `datevDatum` dans `berlinTag` sans distinguer les chemins casserait donc un chemin qui marche**, sous tout fuseau a l'est de Berlin. Le geste juste ne porte que sur le chemin du **jour nu** — celui qui entre en UTC. Un seul mot ne suffit pas ici, contrairement a `isoDay`.

**Ce n'est pas urgent et je ne l'ai pas corrige :** les deux fuseaux ou l'application tourne (la production a Berlin, ce conteneur en UTC) rendent la bonne valeur, aucun banc du depot n'est rouge, et ce defaut n'est pas dans mon fichier de lot. Le corriger toucherait `datevDatum`, que beaucoup de bancs couvrent et que Q51 vient de retravailler : cela merite sa propre passe, pas un ajout en marge d'un lot. **Mon banc F08 ne l'encode pas** : il mesure que le champ 13 porte bien ce que `datevDatum8` produit, et non une chaine ecrite en dur — il est donc vert sous les quatre fuseaux.

### ② `src/lib/ketten/repository.js` — une etape DEFAITE ne se rejoue plus jamais dans son dossier

Trouve en ecrivant le banc de S066-8, et **non corrige**.

`schrittAusfuehren` reussi reecrit `kette.basis` sur la lage d'APRES le geste (L866). Le retour (`schrittZurueckziehen`) remet la cellule exactement comme elle etait — c'est sa promesse — mais **ne touche pas `basis`**. La signature enregistree decrit donc un plan qui n'existe plus, et `schrittAusfuehrbar` refuse `basis_veraendert` a chaque nouvel essai. Rouvrir le dossier ne la repose pas non plus : des que la chaine est commencee, `vorbereiten` garde la base (L649). **Defaire puis refaire l'etape 1 est donc impossible dans ce dossier**, et le motif affiche parle d'un changement de lage alors que la lage est precisement revenue a son point de depart.

**Ce refus est ANTERIEUR a ma correction** et ne depend pas d'elle : `basis` ne regarde pas `freigabe`. Avant S066-8 l'utilisateur tombait dessus directement, l'ancien oui ayant survecu au retour ; apres, il tombe d'abord sur le oui manquant, puis sur celui-ci. La correction ne l'a ni cree ni aggrave.

**Pourquoi je ne le corrige pas :** ce n'est pas un defaut de mon fichier de lot, aucun banc du depot n'est rouge, et la correction evidente — reposer `basis` au retour — **re-validerait silencieusement la lage**, ce qui est exactement ce que `basis_veraendert` existe pour empecher. Il faut decider si le retour reconnait la lage du moment ou si l'ecran doit redemander l'accord : c'est une decision de concept, pas un ajout en marge d'un lot. **Je l'ai mesure tel qu'il est** (dernier cas de `JOSAN-V2-R15-S066-8-ketten.test.js`, nomme « CONSTAT NEUF »), pour que la mesure existe le jour ou la maison le reprend.

## Ce que je n'ai pas pu verifier

- **Aucune mesure d'ecran.** Un banc n'est pas un navigateur : pour S093-1, S093-7, S093-8, S094-1, S094-2, S139-2, S139-3, S182-3 et S196-2 je mesure le marquage rendu (`renderToStaticMarkup`) et la source, jamais un pixel ni un double clic reel. La preuve d'ecran reste due.
- **Et pour S093-3 et S139-2, meme le marquage ne suffit pas**, parce que la correction ne vit pas dedans : S093-3 est dans un gestionnaire `async` que seul un clic declenche, S139-2 est une remise a zero AU RENDU qui ne se voit qu'entre deux rendus d'un arbre vivant. Ce depot n'a **ni jsdom, ni happy-dom, ni `@testing-library`** — verifie dans `package.json`. Je n'ai pas ajoute de dependance de test pour obtenir un vert (ce serait monter l'outillage du banc, ce que mon brief interdit), et je n'ai pas ecrit un banc qui mesure autre chose en faisant semblant. `S093-3-S139-2-schirme.test.js` mesure donc : les faits de SOURCE qui etaient faux avant (la forme que la maison emploie deja dans `MEDIUM-schirme.test.jsx`, qui lit `NkRegister.jsx` de la meme facon), **plus** deux choses reellement verifiables — que le libelle du message est une clef traduite dans les cinq langues de `src/i18n.auto.js`, et que `ketteId` rend bien des identifiants DIFFERENTS pour deux contextes (la premisse du defaut S139-2, sur une fonction pure). Cinq de ses sept cas sont rouges sur la base. **Un vrai clic reste du. C'est le seul endroit de mon lot ou la preuve est de second rang, et je prefere le dire que l'habiller.**
- **S063-7 (PDF)** : je mesure que le contenu descend du nombre de lignes que `splitTextToSize` annonce, pas que la page est belle. Le rendu jsPDF lui-meme n'est pas joue.
- **S088-6** : la correction est lue et raisonnee sur la structure (`nachtBefund`, `verdikt`) ; je n'ai pas construit un monde a deux origines dans la meme nuit pour la mesurer de bout en bout. Les bancs `zwilling` existants restent verts.
- **S108-x** : `DiagnoseView.jsx` n'a pas de banc d'ecran dans le depot. S108-4 et S108-7 sont mesures sur `errorLog.js` (le journal previent ses lecteurs ; la demo ne lit plus la clef reelle) ; S108-2, S108-3, S108-5 et S108-6 sont des corrections lues, sans banc.
- **Le monde de demonstration** : je n'ai lance aucun script qui seme ou remet a zero, et aucune donnee de demonstration n'a ete effacee. S108-7 **referme une LECTURE** (la demo cesse de lire `diag:errors` du monde reel), elle n'efface rien.

## Insertions signalees

Aucune dans `src/legacy/App.jsx` : **je n'y ai rien ecrit**, et il n'est pas dans mon perimetre.

**Correction d'une phrase de ce rapport.** J'y ecrivais « je ne l'ai pas ouvert, meme en lecture », et ce n'est plus vrai : pour repondre a la question de L02 sur les oublis d'etat, j'en ai LU les lignes 12118-12150 — le seul endroit qui construise le `kontext` passe a `ErsatzKetteHost`. Sans cette lecture je ne pouvais pas savoir si quelque chose ecrivait l'etat juste avant mon oubli, et la reponse etait oui. Lire n'est pas ecrire, et la lecture a trouve une regression que j'avais moi-meme introduite (section ci-dessous) ; je prefere corriger la phrase que garder une phrase propre.

**Un seul export neuf hors du fichier accuse, et il reste dans mon perimetre :** `tagAktiv` passe de prive a exporte dans `src/lib/planung/wochenVorschlag.js`. S077-5 demande a `wochenLots.js` de juger « ce jour porte-t-il une Schicht ? » avec la MEME regle que `offenePosten`, sinon il compte des postes que le brouillon n'a jamais regardes. Recopier la regle aurait pose une seconde definition qui derive ; `wochenVorschlag.js` est dans `src/lib/planung/**`, donc dans mon perimetre, et les 28 fichiers de bancs de `planung`/`assistent`/`einsatzsteuerung` restent verts (543 cas).

## Une mesure qui ne tient que sous la demo — et ce que j'en ai fait

**JOSAN-V2-F10 / S106-4 / S107-4.** Le rapport decrit une maison a moitie remise a zero : les deux controles de plafond du journal refusaient APRES `demoRaumLeeren`, apres l'effacement des blobs et apres le vidage de `KOMPLETT_LEEREN`, et tout ce qui suit le refus etait saute. La position du code est exactement celle que le rapport decrit.

**Mais la consequence n'etait pas atteignable par le chemin normal**, et je l'ai mesure avant de corriger : `sammleBackup()` (etape 1 de `werksReset`) joue le MEME controle sur les MEMES lectures et refuse « sauvegarde refusee » avant la premiere destruction. Sur une lecture tronquee, le geste refusait donc deja sans rien avoir efface.

Ce qui restait ouvert est la **fenetre entre la photo et le vidage** : si le plafond est franchi apres la photo — un autre poste qui ecrit pendant le geste —, l'ancien code detruisait la moitie de la maison puis refusait. J'ai corrige cela, et **mon banc mesure cette fenetre-la**, pas une situation que le code d'avant ne pouvait pas atteindre. Le banc echoue sur le code d'avant (les saisies, les blobs, les index et le monde demo sont vides) et passe apres.

## UNE REGRESSION QUE J AI INTRODUITE, TROUVEE EN ME RELISANT, ET CORRIGEE

Question de L02 relayee par la coordination : « As-tu ajoute un oubli d'etat — un `setX(null)`, un `ref.current = null`, une remise a zero — parce qu'un endroit VOISIN le faisait ? Verifie que rien n'a ECRIT cet etat juste avant ton oubli, et mesure. Ne reponds pas de memoire : rejoue. » J'ai rejoue. **Un de mes cinq oublis d'etat etait fautif, et c'etait exactement la forme decrite.**

**`src/modules/ketten/components/ErsatzKetteHost.jsx` — l'oubli que j'avais ajoute PAR SYMETRIE.**

Pour fermer S139-2 j'avais ajoute deux choses : une remise a zero AU RENDU branchee sur le contexte entier, et — dans l'effet d'ouverture — un `else { setKette(null); setDossier(null); }` **par symetrie avec la branche du dessus**. Le second etait la ligne fautive.

LA MESURE, de bout en bout :
1. L'etape 1 de la chaine (`plan_ersetzen`) ecrit le remplacant dans `abgerechnet`, pas dans `gemeldet` (clause 436). Mesure : la cellule passe de `{gemeldet:"Karim Muster"}` a `{gemeldet:"Karim Muster", abgerechnet:"Adel Muster"}`.
2. `src/legacy/App.jsx` L12128-12132 batit `kontext.abwesender` depuis `effektiveZelle(pd).name` — la personne **EFFECTIVE** de la cellule. Mesure : `effektiveZelle` rend `{name:"Adel Muster", quelle:"abgerechnet"}` apres le geste.
3. Donc `kontext` CHANGE apres chaque etape, et l'id recalcule par le pere passe de `abwesenheit:<sid>:karim muster` a `abwesenheit:<sid>:adel muster` — **un dossier qui n'existe pas** (verifie : `holen` ne le trouve pas).
4. Ma remise a zero au rendu, branchee sur le contexte entier, **effacait donc le dossier que le geste venait de rendre**, avec le texte de son refus. Et mon `else` l'effacait une seconde fois.

**CE QUE CELA COUTAIT A L'UTILISATEUR :** apres la PREMIERE etape reussie, le dossier disparaissait de l'ecran et les etapes 2 a 6 devenaient injouables sans rouvrir — et rouvrir calcule le nouvel id, donc le dossier d'origine etait **introuvable**. Un refus, lui, s'effacait avant d'etre lu.

**AVANT ma correction, le parcours marchait PAR ACCIDENT** : le dossier perime survivait, ce qui etait precisement le defaut S139-2. Ma correction a ferme le vrai defaut et ouvert celui-la. C'est la lecon de L02 mot pour mot : **la symetrie apparente est un mauvais guide — trois endroits oubliaient l'etat, le quatrieme ne devait pas, parce que la porte venait d'y ecrire.**

**LA CORRECTION.** L'oubli est maintenant a UN SEUL endroit (au rendu) et il porte sur la **PORTEE du dossier**, pas sur le contexte entier : `ketteId(ketteCode, { ...kontext, abwesender: "" })`. Mesure : la part de Schicht de l'id (`<code>:<sid|semaine_bloc_jour_ligne>`) est **identique** avant et apres le geste, alors que l'id complet change. On change donc de dossier quand on change de Schicht ou de chaine — pas quand la chaine deplace l'occupant de la cellule qu'elle traite. La portee est demandee a `ketteId` lui-meme pour qu'elle ne puisse pas deriver de la vraie clef ; aucune des quatre chaines a taches ne lit `abwesender` dans son `id` (verifie). Et l'`else` de l'effet est retire : une lecture vide ne prouve pas qu'il faut effacer.

**S139-2 RESTE FERME**, et c'est mesure, pas affirme : changer de Schicht (ou de chaine) change la portee, donc efface tout AVANT que l'effet ne lise la porte — un oui ne peut plus partir sur le dossier d'une autre Schicht.

**UN BANC A MOI AVAIT TORT, ET JE L'AI CORRIGE.** `S093-3-S139-2-schirme.test.js` contenait un cas qui EXIGEAIT l'`else` fautif (« l'effet a desormais sa branche else »). Il epinglait mon erreur. Il porte maintenant la regle, avec son motif ecrit sur place, et la mesure de bout en bout ci-dessus. Il est **rouge sur la base** (4 cas, le defaut d'origine) **et rouge sur ma propre version fautive** `8f595a656` (2 cas) — les deux verifies.

**LES QUATRE AUTRES OUBLIS QUE J'AI AJOUTES, rejoues un par un :**

| Ou | L'oubli | Verdict |
|---|---|---|
| `lib/audit/nichtkonformitaeten.js` | `abschluss: null, wirksamkeit: null` a la reouverture | SAIN. Pas une symetrie : mon brief l'exige mot pour mot (« rouvrir doit annuler tout ce que la cloture avait pose »). Reconstruction d'objet dans UNE mutation ; rien n'ecrit ces champs entre la lecture et l'ecriture. Banc : `JOSAN-V2-R09-R10-audit.test.js`. |
| `lib/ketten/repository.js` | `freigabe: null` sur l'etape defaite | SAIN. C'est le defaut S066-8 lui-meme, mesure dans les deux sens. La question du « quelque chose a-t-il ecrit juste avant » est celle de la mise a jour perdue : le CAS serveur et le rejeu de `sSeriell` la couvrent (meme machinerie que pour S039-8, refuse avec preuve). |
| `modules/audit/components/NkRegister.jsx` | `setRefus(null)` a l'ouverture d'un panneau | SAIN, et **ce n'est pas un oubli de moi** : le diff montre que la ligne d'avant portait deja `setRefus(null)`. Je l'ai seulement scindee en deux branches pour router le `null` vers `schliessenPanel`. Rien n'ecrit `refus` juste avant une OUVERTURE (les ecritures sont dans le geste). |
| `modules/audit/components/NkRegister.jsx` | `rufeRef.current = {}` atteint maintenant le cas `onPanel(null)` | SAIN, et c'est le but : S093-6. La clef d'envoi DOIT partir avec le panneau, sinon une mesure corrective differente repart avec la meme clef et la porte la jette en silence comme « deja envoyee ». Ici l'oubli est la correction, pas une copie du voisin. |

## Les 77 defauts, un par ligne

### C-SUR

| Id | Etat | Commit ou motif | Banc |
|---|---|---|---|
| JOSAN-V2-F08 | CORRIGE | `8d0b537bc` — `extfKopf` posait l'Erzeugt-am en JJMMAAAA + "000000" (14 chiffres, annee lue « 0309 ») ; l'EXTF attend AAAAMMJJHHMMSSFFF. Q51 avait remis les AUTRES dates de l'en-tete en AAAAMMJJ et oublie celle-ci | `JOSAN-V2-F08.test.js` (4 cas, 2 rouges avant) |
| JOSAN-V2-F10 | CORRIGE | `8d0b537bc` — les deux controles de plafond se jouent a l'etape « 1 ter », juste apres la photo et AVANT la premiere destruction ; leurs lignes sont reutilisees plus bas, pour ne pas rouvrir la fenetre entre le controle et le vidage. Voir la section ci-dessus sur ce que la demonstration pouvait et ne pouvait pas atteindre | `JOSAN-V2-F10.test.js` (4 cas, 2 rouges avant) |
| JOSAN-V2-L01 | HORS PERIMETRE | `src/modules/statistik/logic.js` — L13 | — |
| JOSAN-V2-L04 | HORS PERIMETRE | `src/modules/anschlaege/repository.js` — L11 | — |
| JOSAN-V2-L05 | HORS PERIMETRE | `src/modules/ln/kanalRepository.js` — L09 | — |
| JOSAN-V2-L06 | HORS PERIMETRE | `src/modules/ln/dossierRepository.js` — reroute par la coordination | — |
| JOSAN-V2-L07 | HORS PERIMETRE | `src/modules/fahrgemeinschaft/repository.js` — L07 | — |
| JOSAN-V2-L08 | HORS PERIMETRE | `src/modules/fahrgemeinschaft/repository.js` — L07 | — |
| JOSAN-V2-L09 | HORS PERIMETRE | `src/modules/statistik/repository.js` — L13 | — |
| JOSAN-V2-L10 | HORS PERIMETRE | `src/modules/unterkunft/repository.js` — L13 | — |
| JOSAN-V2-L11 | HORS PERIMETRE | `src/modules/ln/hooks.js` — L09 | — |
| JOSAN-V2-L12 | HORS PERIMETRE | `src/modules/fahrgemeinschaft/repository.js` — L07 | — |
| JOSAN-V2-L13 | HORS PERIMETRE | `src/modules/ln/dossier.js` — L09 | — |
| JOSAN-V2-L15 | HORS PERIMETRE | `src/modules/lohn/components/LohnabzuegeTab.jsx` — reroute par la coordination | — |
| JOSAN-V2-L16 | HORS PERIMETRE | `src/modules/projekte/components/ProjekteBereich.jsx` — reroute par la coordination | — |
| JOSAN-V2-L17 | HORS PERIMETRE | `src/modules/statistik/components/StatistikBereich.jsx` — L13 | — |
| JOSAN-V2-R09 | CORRIGE | `b1ea44e97` — `wiedereroeffnen` rend `{ abschluss: null, wirksamkeit: null }`. La cloture n'est possible QUE sur une efficacite verifiee et confirmee : en ne rendant que `abschluss`, la reouverture laissait le dossier se refermer aussitot sans aucun controle neuf, hors de la file de decision et « wirksamkeitGeprueft » pour l'Audit-Probe. Le controle d'avant reste dans la trace du Verlauf. **Le banc `s5` qui attendait `"wirksamkeit_geprueft"` apres reouverture mesurait le defaut : il mesure maintenant la regle, et verifie que la trace du controle survit** | `JOSAN-V2-R09-R10-audit.test.js` (19 cas, 17 rouges avant) |
| JOSAN-V2-R10 | CORRIGE | `b1ea44e97` — `nkWirksamkeitVeraltet` : une mesure vivante declaree faite APRES un « NON » perime le controle. Statut, etapes manquantes, file de decision et refus de cloture suivent. La cloture refuse desormais avec le mot juste (`wirksamkeit_offen`, non `fehlgeschlagen`) | idem |
| JOSAN-V2-R15 | CORRIGE | `b1ea44e97` — `schon_erledigt` et `kette_abgebrochen` se rendent avec le dossier tel qu'il est, sans ecriture ni trace : une etape terminee ne perd plus son etat sur un second clic, et une chaine interrompue ne se laisse plus ecrire (« interrompre n'efface rien », §6) | `JOSAN-V2-R15-S066-8-ketten.test.js` (10 cas, 5 rouges avant) |

### MEDIUM

| Id | Etat | Commit ou motif | Banc |
|---|---|---|---|
| S039-8 | **REJETE** | **Le defaut n'existe pas, et la preuve est dans le code.** Le rapport dit que `seriellesRepository` ne serialise qu'un client et que « the second write drops the first NK ». Or `erfassen` n'est PAS dans `nurLesen` (`nichtkonformitaeten.js:915`) : il passe donc par `sSeriell` → `mitWiederholung` (`storage.js:1515-1536`), qui **rejoue la mutation ENTIERE, lecture comprise, jusqu'a dix fois** sur une collision de version ; et `sSet` porte le compare-and-swap du n°428 cote serveur, qui refuse l'ecriture si la version a bouge. `erfassen` fait son `sGet` juste avant, donc la version est connue et la garde est armee. Une collision inter-clients est refusee puis rejouee sur l'etat frais, pas avalee — et l'identifiant est rebati sur la liste relue. Poser un CAS de plus, ou un identifiant aleatoire, ajouterait du code pour une perte que la maison empeche deja | — |
| S040-1 | CORRIGE | `b1ea44e97` — `wirksamkeitPruefen`, `korrekturMelden` et `massnahmeZurueckziehen` refusent `schon_geschlossen` : un dossier clos ne se laissait modifier pendant que `nkStatus` annoncait « geschlossen ». Ce qui est clos se rouvre d'abord, avec son motif | `JOSAN-V2-R09-R10-audit.test.js` |
| S040-5 | CORRIGE | `6296bbdd0` — `verlaufFuerProbe` rapprochait par `includes` dans les DEUX sens : avec refs `['A-9001']`, `'A-900'` et `'1'` passaient, et la ligne Verlauf se lisait `gedeckt: true` sans aucune entree pertinente. Seul l'identifiant exact compte, plus la forme composee `<cle>:<quoi>` que la maison ecrit elle-meme. Une entree SANS date ne traverse plus une periode demandee | `MEDIUM-lib.test.js` |
| S049-5 | CORRIGE | `6296bbdd0` — le rapport se classait par le nom BRUT, la suite par le nom NORMALISE : deux ecritures du meme nom inconnu faisaient deux lignes, donc deux fiches creees dont une orpheline dans les Stammdaten. Meme clef des deux cotes. L'identifiant reste dans la clef des cellules deja tranchees — la meme orthographe peut y porter deux fiches, et les fondre en perdrait une | `MEDIUM-lib.test.js` |
| S061-5 | CORRIGE | `6296bbdd0` — les trois portes prenaient `[]` pour un magasin vide alors que la lecture pouvait etre TOMBEE. `lehreSchreiben` remplacait alors toutes les lecons du depot par la seule qu'on ecrivait. *Nuance mesuree, qui corrige le rapport :* `lehreSchliessen` et `lehreWiederoeffnen` ne perdaient RIEN (la liste vide fait echouer `findeL` avant toute ecriture) — elles rendaient `unbekannte_lehre`, « cette lecon n'existe pas », pour une lecon qui existe. Le motif mentait, et c'est lui qui voyage jusqu'a l'ecran. Code neuf `speicher_stumm`, et la garde que `liste()` faisait deja | `MEDIUM-lib.test.js` |
| S064-2 | CORRIGE | `6296bbdd0` — une frontiere de mot. **Je n'ai pas pris la forme entre guillemets** que le rapport propose : elle aurait cesse d'atteindre les notifications qui nomment l'homme au milieu d'une phrase (« Ali hat den Beleg nachgereicht »), et des notifications sur un salarie retire resteraient en base — la portee du menage est gardee, seule la collision part | `MEDIUM-lib.test.js` |
| S066-5 | **REFUSE, et le motif est ecrit dans le code** | **La consequence decrite est fausse, et la correction proposee casserait la cloture.** `BEDINGUNG.fahrt_geprueft` est bien defini sans etre le `bedingungCode` d'aucune etape — mais la reponse du co-responsable de la Fahrgemeinschaft EST attendue : l'etape 5 pose DEUX taches (`AUSFUEHRER.unterkunft_fahrt` : le lit chez l'Unterkunft, la place en voiture chez la Fahrgemeinschaft), `aufgabenDesSchritts` les rend toutes deux, et `fertig("unterkunft_fahrt")` n'est vrai que quand TOUTES le sont (`repository.js:1053-1059` ; le commentaire du code le dit : « la place en voiture ne se ferme pas avec le lit »). Donner a l'etape une condition propre que RIEN n'ecrit dans `beobachtet` ferait rendre « ungelesen » pour toujours a `dossierAbschluss` (`kette.js:571-574`) : **le dossier ne se fermerait jamais.** Seule la part vraie du constat est traitee : le nom est annote, pour que la prochaine lecture ne s'y reprenne pas | — |
| S066-8 | CORRIGE | `b1ea44e97` — `schrittUmkehrbar` refuse une chaine interrompue (comme `schrittAusfuehrbar` et `schrittWiederholbar` le font deja), et l'etape defaite repart a `zu_genehmigen` **avec `freigabe: null`** : elle gardait son ancien oui et se rejouait sans reapprobation, ce qui faisait de l'etat « a approuver » un mot sans garde derriere | `JOSAN-V2-R15-S066-8-ketten.test.js` |
| S076-1 | CORRIGE | `6296bbdd0` — `pflichtenQuellen` prenait « aujourd'hui » par `toISOString()`, le jour de Greenwich : entre 00:00 et 02:00 a Berlin, une periode commencee HIER restait dans la file d'avant-depart et le vrai manque du jour s'y noyait. `berlinTag` nomme Europe/Berlin explicitement — la correction ne depend pas du fuseau de la machine | `MEDIUM-lib.test.js` |
| S076-4 | CORRIGE | `6296bbdd0` — la famille UNTERWEISUNG annoncait `umfang.stichtag = zeitraum.von` mais jugeait a l'instant present : une habilitation qui expire avant une periode FUTURE se declarait valable pour elle. Elle se juge au jour qu'elle annonce (`stichtagMoment`, a MIDI — minuit UTC retomberait sur la veille a l'ouest de Greenwich, minuit local la nuit du passage a l'heure d'ete). Le jour de repli de `stichtagVon` passe aussi par `berlinTag` | `MEDIUM-lib.test.js` |
| S077-7 | CORRIGE | `c9f82f852` — `hinten` (les noms que le Nachweis a fait RECULER, venus des Stammdaten) etait teste sur le nom BRUT de la cellule du plan, alors que le candidat etait reconnu en minuscules : « hans meier » au plan contre « Hans Meier » en base, et le recul ne portait plus — un homme sans Schein valide etait propose. Les deux cotes se comparent desormais sur la meme forme | `S077-planung-wochenLots.test.js` (12 cas, 5 rouges avant) |
| S093-1 | CORRIGE | `16f5ca8de` — la clef ne porte plus `mappe.version` : tout autre enregistrement REMONTAIT le formulaire et jetait les noms que l'auditeur venait de taper. Le formulaire reprend le magasin tant que personne n'a touche, et garde la saisie en cours sinon ; le recalage se fait au rendu, la regle `react-hooks/set-state-in-effect` de la maison refusant l'effet | `MEDIUM-schirme.test.jsx` |
| S093-3 | CORRIGE | `16f5ca8de` — `try/finally` sans `catch` : si `erfassen` levait, le Mitarbeiter voyait le formulaire se rendre la main sans un mot. Le panneau reste ouvert pour que le texte ne parte pas avec le message, et le libelle est celui que la maison emploie deja pour un envoi tombe | `S093-3-S139-2-schirme.test.js` (7 cas, 5 rouges avant) |
| S093-7 | CORRIGE | `16f5ca8de` — le bouton revient des que le verdict n'est pas « wirksam ». Le magasin n'a jamais refuse d'ecraser un verdict : c'etait l'ecran qui fermait la seule issue, et `schliessen` refusait pour toujours | `MEDIUM-schirme.test.jsx` |
| S094-1 | CORRIGE | `16f5ca8de` — l'option porte l'IDENTIFIANT, le nom reste ce qu'on lit : deux homonymes faisaient partir la question au PREMIER des deux, et un homme devait s'expliquer sur l'ecart d'un autre | `MEDIUM-schirme.test.jsx` |
| S106-4 | CORRIGE | `8d0b537bc` — meme defaut que JOSAN-V2-F10 | `JOSAN-V2-F10.test.js` |
| S107-4 | CORRIGE | `8d0b537bc` — meme defaut que JOSAN-V2-F10 | `JOSAN-V2-F10.test.js` |
| S139-2 | CORRIGE | `16f5ca8de` — la remise a zero se fait AU RENDU : dans l'effet, elle n'arriverait qu'apres la lecture de la porte, et un clic dans cette fenetre irait encore au dossier d'une autre Schicht (c'est `kette.id` qui part dans `onJa`, `onSchrittAusfuehren`, `onSchrittZurueckziehen`) | `S093-3-S139-2-schirme.test.js` |
| S182-3 | CORRIGE | `16f5ca8de` — une obligation FEHLT **non bloquante** ne touchait ni `score.blockierend.anzahl` ni `score.unbekannt` : la carte s'ouvrait sur un « gedeckt » vert au-dessus d'un detail rouge. La troisieme couleur existait deja dans le modele (`teilweise_gedeckt`, son orange, son mot) : rien de neuf n'est invente, aucune cle de langue ajoutee | `MEDIUM-schirme.test.jsx` (par le vrai chemin de donnees) |

### LOW

| Id | Etat | Commit ou motif | Banc |
|---|---|---|---|
| S032-1 | HORS PERIMETRE | `src/components/leserGeometrie.js` — **L02** | — |
| S039-3 | CORRIGE | `92626130a` — `tageZwischen` comptait des tranches de 24 h puis arrondissait : sous `TZ=Europe/Berlin`, `tageZwischen("2026-10-01","2026-10-01T23:00")` rendait **1**. Une date nue (minuit UTC, 02:00 a Berlin) melee a un horodatage se trompait d'un jour — et c'est le cas NORMAL (`festgestelltAm` est un jour, `akzeptiertAm` un instant). Jours de calendrier a Berlin, par `berlinTageDiff` | `LOW-lib.test.js` |
| S039-4 | CORRIGE | `92626130a` — la mediane rendait la valeur du BAS du milieu. **Le banc `s5` qui attendait `2` pour [2, 6] mesurait le defaut** : il mesure maintenant `4`, avec son motif ecrit | `LOW-lib.test.js` |
| S039-7 | CORRIGE | `b1ea44e97` — `nkOffeneSchritte` prenait le jour par une tranche UTC, `nkFuerProbe` le jour d'`erfasstAm` de meme : entre 00:00 et 02:00 a Berlin, une echeance d'hier n'etait pas en retard et une saisie tombait dans le mois precedent. Les deux passent par `berlinTag` | `JOSAN-V2-R09-R10-audit.test.js` |
| S040-2 | CORRIGE | `b1ea44e97` — code neuf `ohne_wirksam` : l'avis d'efficacite manquant rendait `ohne_wesentlich`, une phrase sur la question de l'Auftraggeber. Le libelle est un libelle EXISTANT deja traduit (voir « a router ») | `JOSAN-V2-R09-R10-audit.test.js` |
| S040-3 | CORRIGE | `b1ea44e97` — l'identifiant de la cloche porte l'heure du controle : un second echec identique passait pour inchange (`meldungUnveraendert`), gardait son etat « deja lu » et ne se signalait pas comme neuf | `JOSAN-V2-R09-R10-audit.test.js` |
| S049-2 | CORRIGE | `92626130a` — une clef presente mais d'une forme inattendue, et un `state:notifstatus` absent, ne poussaient aucune ligne : le plan se taisait sur une clef qu'il avait lue, et on ne pouvait pas distinguer « rien a faire » de « je n'ai pas su quoi faire » | lu |
| S061-7 | CORRIGE | `92626130a` — deux retours identiques sur la meme version citaient tous deux la PREMIERE ligne du Verlauf ; la seconde n'etait citee par personne. Une ligne deja citee ne se cite plus | lu |
| S063-4 | CORRIGE | `92626130a` — `clean(r.nr || r.anr)` ne regardait que `nr` des qu'il etait rempli : une recette manuelle dont l'`anr` est deja au registre sortait DEUX fois au Steuerberater | `LOW-lib.test.js` |
| S063-5 | CORRIGE | `92626130a` — `1.005 * 100` vaut `100.49999999999999` : le montant sortait « 1,00 ». Un epsilon proportionnel ramene la valeur sur le centime avant l'arrondi, et ne touche que les demi-centimes | `LOW-lib.test.js` |
| S063-6 | CORRIGE | `92626130a` — le negatif INVERSE le sens demande au lieu de l'ecraser : `{-100, "H"}` sortait `H 100,00` au lieu de `S`. La regle de Q50 (negatif ⇒ H pour les quatre mappeurs, qui demandent tous `S`) ne bouge pas d'un iota | `LOW-lib.test.js` |
| S063-7 | CORRIGE | `92626130a` — la meta de l'en-tete se replie (`maxWidth`) mais le contenu partait toujours de `BAND_H + 30` : la deuxieme ligne de meta et le premier bloc se superposaient. Le repli est MESURE par la meme fonction, la meme largeur et la meme police que le rendu | lu |
| S076-3 | CORRIGE | `92626130a` — sans `maDokumente` lue, chaque type comptait comme absent et le blocage valait `regime === "auch_fehlend"`, donc VRAI : un homme pouvait etre refuse d'un chantier parce qu'une lecture etait tombee. `blockierend` rend `null` et `blockierendGrund` nomme `QUELLE_STUMM` | `LOW-lib.test.js` |
| S077-5 | CORRIGE | `c9f82f852` — « ohne eingetragene Funktion » se calculait par soustraction (`frei.length - zeilen.length`) et ramassait donc aussi les cellules posees sur un jour que `tagAktiv` refuse : l'ecran accusait une saisie incomplete qui n'existe pas. Chaque cellule est nommee par ce qu'elle est (poste / sans fonction / jour au repos) ; la somme que l'ecran lit (`posten = uebernommen + offen + ohneFunktion`) est conservee, et la LIBERATION des cellules reste entiere — c'est la simulation | `S077-planung-wochenLots.test.js` |
| S077-6 | CORRIGE | `c9f82f852` — sans lundi, `offenePosten` pose `datum: null` et `freiGeworden` en faisait `new Date("nullT12:00:00")`, une Invalid Date passee a `ctxFuer` sans un mot : des propositions calculees sur un jour qui n'existe pas. Refus nomme `montag_fehlt` ; l'ecran (`PlanungsPanel.jsx` L143-144) lit deja `gemessen` et rend une liste vide, aucun affichage neuf n'est requis | `S077-planung-wochenLots.test.js` |
| S088-6 | CORRIGE | `92626130a` — un homme libre compte UNE fois par nuit, et un candidat de l'Option A ne compte plus comme remplacant ailleurs la meme nuit : on ne peut pas a la fois le deplacer et le laisser ou il est. Un chiffre de remplacants surestime fait dire oui a un Auftrag qu'on ne pourra pas tenir | bancs `zwilling` verts ; monde a deux origines non construit |
| S093-2 | CORRIGE | `92626130a` — l'heure des versions se composait en coupant l'ISO aux 16 premiers caracteres : heure de Greenwich. `berlinZeit`, la porte de la maison | lu |
| S093-4 | CORRIGE | `92626130a` — une requete en erreur rendait l'ecran MUET, comme s'il n'y avait aucune question : le Mitarbeiter ne repondait pas et le dossier attendait sa parole pour toujours. Le mot est « nicht gelesen », celui que la maison emploie partout | lu |
| S093-6 | CORRIGE | `92626130a` — « Abbrechen » passe par `schliessenPanel` : la clef d'envoi survivait, et apres un geste qui leve apres l'ecriture, la mesure suivante — DIFFERENTE — repartait avec la MEME clef et la porte la jetait comme « deja envoyee » | lu |
| S093-8 | CORRIGE | `92626130a` — `key={geste + ":" + massnahmeId}` : sans clef, React garde les `useState` du geste d'avant, et l'ancien texte etait visible, donc envoyable | lu |
| S094-2 | CORRIGE | `92626130a` — on ne montre que ce qu'on peut DESIGNER : les entrees sans identifiant sont ecartees, plutot que de fabriquer un identifiant qui n'en est pas un et de faire partager une clef et une valeur a deux chantiers homonymes | lu |
| S094-4 | CORRIGE | `92626130a` — react-query garde la derniere bonne donnee quand un refetch echoue : le crochet rendait la liste PERIMEE la ou son commentaire promettait `null`. Pour un registre dont la file de decision se derive, cela montre des ecarts clos comme ouverts et tait les neufs | lu |
| S106-2 | CORRIGE | `8d0b537bc` — le journal passait avant l'ecriture du drapeau : une ecriture tombee laissait au Verlauf un allumage qui n'avait jamais eu lieu — et c'est ce journal qui sert a savoir sous quel monde un chiffre a ete saisi | lu |
| S106-3 | CORRIGE | `92626130a` — `demoRaumLeeren` comptait chaque clef PARCOURUE, orphelines comprises. C'est la doctrine que ce fichier ecrit deja trente lignes plus bas pour le compte des blobs (« un journal qui exagere ne sert plus a rien le jour ou il faut le croire ») : elle valait pour un compteur et pas pour l'autre. **L'effacement ne change pas d'un iota** — la clef est mise a `null` dans tous les cas, orpheline comprise ; seul le COMPTE devient honnete. **Le banc R25/A10 prouvait son intention par un detour** (« deux menages de suite rendent le meme compte »), qui ne tenait que grace au defaut : il mesure maintenant son intention DIRECTEMENT — une clef nommee par les deux index ne compte qu'une fois, ce que tient le `Set` interne du menage, que je n'ai pas touche | banc R25/A10 corrige |
| S107-2 | CORRIGE | `8d0b537bc` — `bereiche: KOMPLETT_LEEREN.length + GEMISCHTE_BEREICHE + 1` : le journal annoncait « + 8 » alors que dix zones de plus sont remises a zero (neuf magasins mixtes + le plan). Le chiffre est NOMME, pour que le prochain ajout puisse le dire | lu |
| S107-3 | CORRIGE | `8d0b537bc` — meme defaut que S107-2 | lu |
| S107-5 | CORRIGE | `8d0b537bc` — une erreur de RPC revient dans `{ error }` sans lever : une marque de divergence non posee passait pour posee, et c'est precisement la marque qui doit empecher quiconque de basculer un domaine sur des tables encore pleines. Elle reste un appui, mais son echec est DIT | lu |
| S108-2 | CORRIGE | `92626130a` — `speicherSnapshot()` rendait un objet neuf a chaque rendu : l'effet de `DateiIntegritaet` relisait le `fileindex` et refaisait le balayage des orphelins a chaque frappe ailleurs dans la page — sur l'ecran qu'on ouvre justement quand la maison est lente | lu |
| S108-3 | CORRIGE | `92626130a` — quatre lectures sans `.catch` la ou leurs voisines en ont : une panne devenait une promesse rejetee sans preneur, et la carte gardait son etat par defaut sans le dire | lu |
| S108-4 | CORRIGE | `92626130a` — le journal nomme ses lecteurs (`aufFehler`) et les previent ; un lecteur qui leve n'emporte pas l'ecriture. Une erreur capturee pendant que l'ecran est ouvert restait invisible, alors que c'est l'ecran qu'on ouvre pour la voir | `LOW-module.test.js` |
| S108-5 | CORRIGE | `92626130a` — `protokolleLeeren` ne posait pas `bkBusy`, alors que son bouton et ses deux voisins en dependent : il restait cliquable pendant la sauvegarde et le vidage | lu |
| S108-6 | CORRIGE | `92626130a` — allumer la demo globale demandait confirmation, l'ETEINDRE ne demandait rien : le geste fait basculer TOUS les utilisateurs connectes dans le monde REEL en un clic, et celui qui saisissait de la recette se met a ecrire dans l'entreprise sans l'avoir decide. Les deux libelles existent deja dans les cinq langues | lu |
| S108-7 | CORRIGE | `92626130a` — `ladeDiagnose` lisait la clef REELLE `diag:errors` meme en DEMO, alors que `persist` et `pushFehler` s'en abstiennent : une session de demonstration affichait le journal d'erreurs de la production. **C'est une LECTURE qui se referme : aucune donnee de demonstration n'est effacee** | `LOW-module.test.js` |
| S109-2 | CORRIGE | `92626130a` — avec `["gruen","ohne"]` le `every` echouait, rien n'etait `offen` ni `blockiert`, et la derniere ligne retombait sur « offen » : un travail fait passait pour un travail a faire, et le registre reclamait une porte deja jouee. La colonne `code` traitait deja « ohne » comme neutre | `LOW-module.test.js` |
| S109-3 | CORRIGE | `92626130a` — `/409/` sans frontiere de mot reconnaissait le « 409 » de « Beleg 14093 fehlt » : un compte de diagnostic gonfle, et c'est ce compte qui dit si la maison va bien | `LOW-lib.test.js` |
| S131-2 | CORRIGE | `92626130a` — une requete EN ERREUR n'etait ni « j'attends » ni « je n'ai pas pu lire » : la Lage lisait « pas encore lu », un etat d'attente qui se dissipe tout seul, la ou le magasin s'etait tu. Les deux mots existent et ne disent pas la meme chose | lu |
| S139-3 | CORRIGE | `16f5ca8de` — un verrou par geste : un double clic envoyait deux appels, que le magasin refuse ou ignore (clefs d'execution idempotentes) mais que l'ecran ne retenait pas — l'utilisateur voyait passer un refus pour un geste qu'il croyait unique | lu |
| S196-1 | CORRIGE | `92626130a` — le retour d'`auftragSetzen` etait ignore a la fin d'un chapitre, alors qu'il est lu a l'OUVERTURE, vingt lignes plus haut, avec son toast : si `sessionStorage` refuse, l'ordre garde son chapitre et le Tutorial le rejoue au rechargement, sans fin visible et sans un mot | lu |
| S196-2 | CORRIGE | `92626130a` — `zeigen` posait des `setTimeout` et un `setInterval` sans garder leurs identifiants, et rien ne les coupait : apres la croix, ils CLIQUAIENT encore sur l'element reel, ECRIVAIENT dans le champ reel et appelaient `setLauf` sur un composant parti — un geste de l'application fait par un Tutorial qu'on a ferme, sur un ecran reel. Les identifiants vivent dans un `ref`, et une seule fonction les coupe : au demontage, et a la croix avant de rendre la main | lu |

## Les neuf commits

| Commit | Ce qu'il repare |
|---|---|
| `8d0b537bc` | Le refus de la sortie d'usine arrive avant la premiere destruction, et l'en-tete DATEV porte un vrai horodatage (F08, F10/S106-4/S107-4, S106-2, S107-2, S107-3, S107-5) |
| `b1ea44e97` | Rouvrir une non-conformite annule ce que la cloture supposait pose, et un refus deja fait ne bloque plus l'etape (R09, R10, R15, S040-1, S066-8, S040-2, S040-3, S039-7) |
| `6296bbdd0` | Les sources de l'audit cessent de couvrir par sous-chaine, et le jour de l'entreprise est celui de Berlin (S040-5, S049-5, S061-5, S064-2, S076-1, S076-4 ; S066-5 refuse dans le code) |
| `16f5ca8de` | Les ecrans de l'audit cessent de jeter une saisie, de confondre deux homonymes et de peindre un vert sur du rouge (S093-1, S093-3, S093-7, S094-1, S139-2, S182-3, S139-3) |
| `92626130a` | Les comptes de l'audit tombent juste, le journal de diagnostic previent ses lecteurs, et la demo ne lit plus celui du reel (les 22 LOW restants) |
| `4607b4ea8` | Le rapport du lot, et des bancs qui ne dependent plus du fuseau de la machine |
| `c9f82f852` | L'assistant de planification ne propose plus un homme que le Nachweis a fait reculer, ne mesure plus sur une date illisible, et ne confond plus un jour au repos avec une saisie incomplete (S077-5, S077-6, S077-7 — `src/lib/planung/**`, ajoute a mon perimetre par la coordination) |
| `8f595a656` | Les quatre bancs de regression qui manquaient encore a un C-SUR et a trois MEDIUM (R15, S066-8, S093-3, S139-2), et le second constat neuf sur la chaine |
| `dc7bbce23` | L hote des chaines n efface plus le dossier que le geste vient de rendre : une REGRESSION que j avais introduite en fermant S139-2, trouvee en repondant a la question de L02 sur les oublis d etat, et le banc a moi qui l epinglait, corrige |

## Interdits respectes

Aucun deploiement, aucun `wrangler`, aucun `npm run test:db`, aucun script qui ecrit, seme ou remet a zero. Aucun plafond ni seuil de banc releve — les trois bancs que j'ai modifies (`s5` sur la reouverture, `s5` sur la mediane, R25/A10 sur le compte du menage) mesuraient le DEFAUT ou le prouvaient par un detour tombe avec lui : chacun porte desormais la regle, avec son motif ecrit sur place, et dans les trois cas le comportement qu'il gardait est tenu — la trace du controle dans le Verlauf, la mediane d'un nombre impair, et le `Set` interne du menage. Aucune fusion dans `v2-socle`, aucun `push --force`, aucune PR. Aucune donnee du monde de demonstration effacee, et `werksReset` n'a jamais ete lance hors d'un banc en magasin de memoire.
