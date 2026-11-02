# K16 · le schéma de nommage des ancres, proposé à vérification

13.10.2026. Modèle (clause 548) : `claude-opus-5`. Branche `lauf4-k16-tutorial`, partie du socle 439002bca.

UN ÉCART À DIRE D'ABORD : la coordination exige que le schéma soit PROPOSÉ et VÉRIFIÉ AVANT la pose. Les deux premiers paquets ont été posés AVANT que cette exigence m'arrive, donc ce document arrive après eux. Je ne le présente pas comme une vérification faite : c'est la proposition, soumise maintenant, pour les ancres déjà posées ET pour celles qui suivront. S'il est refusé, les deux paquets se reprennent, et le banc dira où.

## La règle, en une phrase

L'ANCRE EST STABLE, L'IDENTITÉ EST À CÔTÉ. L'ancre nomme un CHAMP ou une valeur d'ÉNUMÉRATION du code ; elle ne porte jamais un indice, un chiffre, une date, un nom propre ni un mot traduit. Ce qui désigne l'OBJET vit dans des attributs de donnée, à côté de l'ancre, jamais dedans. Le joueur vise les deux ensemble dans un seul sélecteur d'attributs, ce que `selektorVon` accepte déjà (`istSelektor`, `scripts/v10/schirm/proben/_hauswahl.mjs`).

POURQUOI PAS DANS L'ANCRE : une ancre indicée (« k2-gemeldet-3-2 ») se périme au premier réordonnancement et rend illisible toute recette d'écran. C'est la raison pour laquelle les ancres de la grille sont stables aujourd'hui, et ce n'est pas ce défaut qu'il faut corriger : il manquait seulement de quoi désigner la cellule.

## Le schéma par module

| Module | Ancre (stable) | Identité (attributs) | Pourquoi ces attributs |
|---|---|---|---|
| Statut de trajet du Mitarbeiter | `ma-anwesenheit-<statut>`, le statut venant de `FAHRT_STATUS` | `data-schicht` | une Schicht porte un id unique : il suffit |
| Grille du Wochenplan | `k2-funktion`, `k2-gemeldet`, `k2-abgerechnet` | `data-tag`, `data-kasten`, `data-zeile`, et `data-ma`, `data-baustelle` en lecture | JOUR + CHAMP + LIGNE, comme exigé. Mesuré : deux lignes VIDES du même Kasten, le même jour, n'ont ni homme ni chantier distinct, et poser une Schicht COMMENCE sur une ligne vide. Le Kasten et la ligne sont les identifiants que l'app emploie déjà (`<semaine>:<kasten>:<ligne>:<jour>` pour les lignes fraîches, et la même paire pour la couleur de Bestätigung) |

## La preuve de pose, à la discipline de M7

Le banc `src/__tests__/lauf4/k16-anker-fahrtstatus.test.js` (11 essais) a été REJOUÉ sur le PARENT de la pose (`1c188f33a`, les deux fichiers source ramenés à cet état) : HUIT essais sur onze ont rougi, chacun sur sa propre pose. Les trois qui passent sont les témoins de lecture (la source est lue, la grille est bien celle-là, l'ancre ne porte pas de chiffre), et c'est juste : ils doivent passer des deux côtés. Le correctif a ensuite été restauré, DIFF VÉRIFIÉ NUL contre la tête, et le banc rend 11 sur 11.

## Ce que ce banc ne prouve pas

Il lit la SOURCE, et il le dit dans son en-tête : la maison n'a ni jsdom ni happy-dom, et la fonction de l'app Mitarbeiter ne se rend pas sans la moitié de l'état de l'app. Que ces ancres soient ATTEIGNABLES à l'écran reste à mesurer, et aucune preuve d'écran n'entre dans cette livraison : aucun Vite lancé, aucun navigateur ouvert.

## Questions avant la suite

1. Le schéma ci-dessus est-il vérifié ? Le troisième gisement (44 gestes, les cartes de Kraftstoff, dont l'ancre existe mais se répète sur chaque carte d'une liste) attend ce feu vert, parce qu'il appliquera exactement la même règle avec `data-anfrage` et `data-beleg`.
2. Les gestes ne visent encore AUCUNE de ces ancres : le câblage est le périmètre des lots de gestes. Qui le prend ?

## Le schéma ÉCRIT, et vérifiable contre les ancres littérales du code

Les quatre ancres de la grille, telles qu'elles sont ÉCRITES dans `src/legacy/App.jsx`. LES NUMÉROS DE LIGNE SONT RETIRÉS, sur la recommandation de PLAN_TAG et parce qu'elle a eu raison : ma première version citait la ligne 10540 pour `k2-funktion`, et sur la tête `3f2d84297` cette ligne porte un commentaire, pas l'ancre. Un numéro appartient à un arbre et se périme à chaque train, il y en a eu dix-neuf en une nuit ; une ancre se retrouve par son nom.

| écriture littérale | forme | identité posée |
|---|---|---|
| `data-anker="k2-funktion"` | attribut, sur le `select` de la cellule | `data-tag`, `data-kasten`, `data-zeile`, `data-ma`, `data-baustelle` |
| `anker="k2-gemeldet"` | PROP d'un composant (`NamensWahl`), qui la rend ensuite en `data-anker` | les mêmes, par `kennung` |
| `anker="k2-abgerechnet"` | PROP, comme ci-dessus | les mêmes, par `kennung` |
| `ankerName="kasten-uhrzeit"` | PROP (`GeduldigesFeld`) | AUCUNE : pas encore posée, elle attend le feu vert |

DEUX DE CES ANCRES NE SE TROUVENT PAS PAR `data-anker=` : elles passent en PROP à un composant qui les rend. PLAN_TAG l'a mesuré en vérifiant ce schéma (le code porte 2 040 ancres littérales et 2 067 en prop), et c'est à savoir pour tout instrument qui cherche une ancre par son écriture littérale seule.

La forme du sélecteur, écrite une fois pour toutes :

    [data-anker="<CHAMP>"][data-tag="<JOUR ISO>"][data-kasten="<KASTEN>"][data-zeile="<LIGNE>"]

## Trois exemples RÉELS, pris sur des gestes du Drehbuch du 30.11

Les trois sont des gestes existants de `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-30.v3.json`, tous écartés aujourd'hui faute de prise.

1. `2026-11-30|einsatzleiter|schicht-setzen|M01-B01-0600#v3`, eingabe `{datum: 2026-11-30, maId: m01, baustelle: B01, von: 06:00, bis: 18:00, funktion: 325 BÜP}`. La cellule du nom, une fois l'homme posé : `[data-anker="k2-gemeldet"][data-tag="2026-11-30"][data-ma="m01"]`.
2. `2026-11-30|einsatzleiter|schicht-setzen|M02-B05-0600#v3`, eingabe `{maId: m02, baustelle: B05, funktion: 375 HIB}`. Le choix de fonction de sa cellule : `[data-anker="k2-funktion"][data-tag="2026-11-30"][data-ma="m02"]`.
3. Le même geste AVANT d'avoir un homme, c'est à dire la ligne encore vide où tout commence : `[data-anker="k2-funktion"][data-tag="2026-11-30"][data-kasten="0"][data-zeile="3"]`. C'est le cas que « LIGNE » rend possible : sans le Kasten et la ligne, deux lignes vides du même chantier le même jour sont indiscernables.

DEUX USAGES, ET C'EST VOULU. Une cellule DÉJÀ remplie se vise par ce que le geste connaît (le jour et l'homme) ; une ligne VIDE se vise par sa position (le jour, le Kasten, la ligne), parce qu'il n'y a encore aucune donnée à nommer. Les deux passent par le même schéma.

## Une réserve mesurée sur `data-baustelle`

Il porte `clean(b.titles[d])`, c'est à dire le TITRE du chantier CE JOUR (`src/lib/woche.js:558`, un texte libre de sept cases), et non l'identifiant que le geste écrit (`baustelle: "B01"`). Il ne vaut donc rien comme identité et je ne le compte pas comme telle : il reste pour la lecture humaine d'une preuve. Si PLAN_TAG le préfère, il se retire, ou il se remplace par l'adresse du Kasten (`b.addr`), elle aussi un texte. Aucun identifiant de chantier ne vit dans la structure de la semaine.

## Les trois interdictions nouvelles, notées pour ce périmètre

Trois des six ancres-panneaux sont dans le Wochenplan (`plan.import-vorschau`, `plan.schicht-detail`, et les bogen du Wochenplan) : elles n'ont ni croix ni Échap, donc le clic sur leur FOND est la seule sortie neutre, et l'ancre à constater est aussi la poignée de sortie. Aucune ancre que je pose ne vit dans ces panneaux. `KontrolleVorbereiten` écrit au montage, sans clic : je n'y poserai rien et je n'ouvrirai pas cet écran depuis une Schicht dont l'Akte porte déjà un Kontrollbogen. `aufgabe-panel-starten` et `aufgabe-panel-pruefen` écrivent au clic sans champ : hors de mon périmètre, et notés pour ne pas les toucher par ricochet.

## Trois écrans que ce schéma touche, et le troisième dit de n'y rien poser

1. `wochenplan-zelle-zusatz` devient PROUVABLE par ce schéma, et c'est l'argument le plus fort pour le vérifier avant la pose : mesuré par M3, sa seule ancre de preuve est le texte du cas VIDE, aucun geste ne fait naître quoi que ce soit sur lui, et il est donc hors de ce qu'une passe peut prouver tant que la grille n'a pas d'ancre stable par champ. L'ancre qui lui manque est exactement celle de ce schéma. Un écran entier est derrière ce feu vert.
2. `wochenplan-material` et `stammdaten-kombinationen` : RIEN À POSER, et j'y veillerai. Leurs ancres de preuve sont des morceaux du panneau conditionnés aux données, le panneau est monté sans geste, et « ouverte à l'arrivée » est pour eux un verdict VRAI. Leur ajouter une ancre pour les faire ressembler aux autres serait une prise inutile.
3. `kasten-uhrzeit` (App.jsx:9991) attend toujours : c'est le troisième champ de la cellule, et il porte en plus une limite d'exécuteur (un seul champ « von-bis » que `wertAufloesen` ne sait pas composer à partir de deux valeurs). La pose seule ne le rendra pas jouable.

## Les trois panneaux du Wochenplan, cités et non recopiés

`wochenplan.soll-bogen`, `wochenplan.schichten-bogen` et `wochenplan.duplizieren-bogen` sont des PANNEAUX et non des gestes : ils se constatent, ne se cliquent pas, et aucun ne porte de croix ni d'Échap, si bien que le clic sur leur fond est la seule sortie neutre. Tout est écrit à la section D de `docs/AUTOPILOT/VT2609/LAUF-4/P5-ARRIERE-PLAN-DE-LECTURE.md`, que ce document CITE au lieu de le recopier : une copie se périmerait sans prévenir. Aucune ancre de ce schéma ne vit dans ces trois panneaux.

## CE QUE LE CHIFFRE DE CE LEVIER NE COUVRE PAS (à lire avant toute soustraction)

CETTE SECTION VOYAGE AVEC LE CHIFFRE, et elle est écrite avant lui exprès. Quand ce levier rendra son compte de gestes rendus jouables à l'écran, la tentation sera de soustraire et de croire que les gestes des portes voisines sont gagnés aussi. Ils ne le sont pas.

LA RAISON, MESURÉE sur `anwesenheit.fahrtStatusMelden` : ses 256 lignes de preuve ne sont pas jouables parce que la porte qu'elles nomment N'EXISTE PAS au registre (voir `K16-CAUSE-FAHRTSTATUS-256.md`). J'ai posé l'ancre qui manquait sur ses trois boutons, et elle est juste : le geste est ciblable à l'écran. Mais UNE ANCRE NE CRÉE PAS UNE PORTE. Ces 256 resteront hors registre avec mes ancres posées, et aucun chiffre de ce levier ne doit être lu comme les ayant fermées.

DEUX MESURES DISJOINTES, qu'il faut nommer séparément dans toute phrase qui les compte : « jouable à l'écran » se prouve par une ancre et un sélecteur ; « porte au registre » se prouve par une écriture qui passe par un repository. Un levier qui ne couvre pas ce qu'on croit qu'il couvre est la façon la plus propre de fabriquer un faux progrès, et un chiffre qui ressemble à un progrès est le plus dangereux, parce que personne ne le conteste.
