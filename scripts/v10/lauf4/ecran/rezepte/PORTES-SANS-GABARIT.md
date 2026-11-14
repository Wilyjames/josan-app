# Les portes relevées sans gabarit, et pourquoi

Registre du catalogue des gabarits de porte (seul écrivain du catalogue sur décision de la coordination, 13.10.2026).
Un gabarit de porte (`<familie>.json`, champ `toren`) s'applique à tout geste sans famille ni pas propres
dont `tor` vaut cette porte (`rezeptFuerGeste`, `../rezepte.mjs`). Ce fichier n'est pas lu par le catalogue
(il ne lit que les `.json`) : il dit, porte par porte, ce qui a été relevé dans la source et ce qui manque
pour écrire un gabarit qui ne clique pas à côté. « Fautes » = « aucune recette » + « essai interdit sans
ancre » sur la fenêtre, au juge, à la mesure du relevé.

**REDATÉ LE 14.10.2026 SUR LA TÊTE `201fc8557` (train 65 : il porte K4 jusqu'à `0daebb0c0`, PAQUET 4 COMPRIS, et les
ancres d'app jusqu'à `be6f050d9`), LE JUGE EXÉCUTÉ.** Portes de la fenêtre : 560 ;
gabarit écrit : 136 ; non jouables par dessein : 21 ; sans gabarit, à combler : 360.
**PUIS LE 15.10.2026 SUR `4f70dd84c` (train 75) : gabarit écrit 137, sans gabarit 359** — `lohnRepository.konfigSetzen`
est posée, sur la décision de la coordination citée à sa ligne. Jouables 3 941 → **3 946**.
**PUIS, PLUS TARD LE MÊME 15.10.2026 SUR `30f59d6d7` : gabarit écrit 138, sans gabarit 358** — `lohnRepository.freigeben`, proposée par CET-S2 (`origin/l4c-cets2`, `65dbf68cb`), relue à la source et posée **avec une garde de mois que la proposition n'avait pas** : sans elle, un clic nu partait écrire, le 2026-12-03, le mois où l'écran ATTERRIT (décembre) pour deux gestes qui demandent novembre. Jouables 4 057 → **4 058**.
**ET AVEC LES DEUX PORTES `kraftstoffRepository` PROPOSÉES PAR CET-S3 (`origin/l4c-cets3`, `4b7b98cec`) : gabarit écrit 140, sans gabarit 356.** `lohnabzugVorschlagen` et `rueckzahlungAnfordern`, relues à la source, mesurées, posées — la première avec une correction de cible (S3 visait la classe `.kf-saldozeile`, que le fichier rend AUSSI pour les lignes par véhicule, `LeitstandBelege.jsx:497-474` ; la ligne par personne porte l'ancre `kraftstoff.saldo`, `:503`, et c'est la recette que ce registre portait déjà à sa ligne). Jouables 4 058 → **4 070**, +12, **0 devenu fautif** — dont DIX refus, et ce sont eux qui demandaient une preuve : le bouton n'est jamais `disabled`, tous les rôles voient l'écran (0 hors écran à l'instrument), la section des soldes n'a aucune garde de rôle, et aucune des deux portes ne reçoit de mois de l'écran. Le détail est dans l'`anmerkung` de chaque gabarit.

**LES HUIT DU SAS SONT AU CATALOGUE (14.10).** `PRETS-K4/` attendait les clefs de K4 ; le train 65 les porte toutes,
paquet 4 compris — vérifié par test d'ancêtre (`0daebb0c0` est ancêtre du socle) et non sur parole : la coordination
m'avait annoncé CINQ déclenchables au train 64, mais son message datait d'avant le train 65, qui a fondu la branche de
K4 en entier (`eddb9c90e`). Mesuré gabarit par gabarit puis tous ensemble : **3 874 → 3 908 jouables, +34, 0 DEVENU
FAUTIF** — exactement les +19 puis +15 prédits sur la branche de K4, la troisième fois que le pré-positionnement tombe
au geste près. Les huit portes tombent à **0 faute**. Le sas est supprimé : un sas vide qui reste est un sas qui ment.

**ET UNE NEUVIÈME PORTE, QUE PERSONNE NE M'AVAIT ANNONCÉE : `lohnRepository.vmaRegelSetzen` (+5).** Je ne l'ai pas trouvée
en lisant un message mais en REDATANT mes propres demandes d'ancres contre le socle (`_outils/demande-fausse.mjs`, deux
arbres comparés à la même ligne). La fenêtre d'ancres a posé les CINQ prises de la section VMA — `modus`, `satz`,
`schwelle`, `gueltigAb`, `speichern` — et la porte, qui était en (iv) pour « aucun champ ne porte d'ancre », s'écrit
désormais en entier. **Deux autres demandes du brief IV changent de sens**, et c'est la même mesure qui le dit :
`lohnRepository.konfigSetzen` voit son ancre posée mais N'EST PAS libérée pour autant — elle passe de (iv) à (ii), sa
ligne dit pourquoi ; et `dokumentAblage.korrigieren` portait son ancre DEPUIS TOUJOURS, si bien que ma demande était
fausse dès l'origine. **« L'ancre existe » n'a jamais voulu dire « la porte est libre » : une porte sur trois seulement
l'était.**

## LE BALAYAGE DES MANQUES DÉCLARÉS (14.10) — UNE PORTE RECLASSÉE, AUCUNE GAGNÉE, ET UN INSTRUMENT NUL

Les deux portes gagnées ce matin venaient de lignes de CE registre qui DÉCLARAIENT un manque d'ancre
comblé depuis. J'ai donc balayé toutes les lignes de même forme. **Résultat : 1 porte reclassée,
0 gagnée** — et je l'écris parce qu'un balayage qui ne rapporte rien doit se dire aussi.

**D'ABORD, UN INSTRUMENT QUI N'A RIEN MESURÉ.** Mon premier jet vérifiait que les ancres CITÉES par
les recettes existaient : **85 sur 85 existaient**. Évidemment — une recette cite les ancres dont elle
SE SERT, jamais celles qui lui MANQUENT. Un outil qui répond « tout passe » mesure autre chose que ce
qu'on croit, et je l'ai jeté plutôt que de publier son 85/85 comme un résultat.

**LA BONNE QUESTION EST NÉGATIVE** (`_outils/manque-comble.mjs`) : les lignes qui DISENT « sans ancre /
ni ancre / sans id / sans attribut ». **116 lignes le disent · 6 ont une citation qui porte une prise
aujourd'hui.** Relues une par une, à la main :

| Porte | Ce que la relecture donne |
|---|---|
| `sonstigeAntraegeRepository.antragBearbeiten` | **RECLASSÉE (i+iii+iv) → (iii), PUIS LE 15.10 : CE N'EST PAS K4.** La carte porte `data-anker={"antrag." + a.id}`, elle est visable et `eingabe.id` est réel. Il reste la famille par `status`, et elle ne se demande pas à un lot d'ancres : les DEUX recettes sont écrites à la ligne de la porte, et il faut les EMBARQUER AU DREHBUCH, geste par geste, parce que les deux blocs de la carte sont exclusifs et que le troisième pas diverge (`bestaetige` exigé d'un côté, impossible de l'autre). Routé à la coordination. |
| `koordinationRepository.todoStatus` | (i) levé — la ligne se vise par son TEXTE (`.aufg-z-titel`), et `eingabe.aufgabe` le porte. (iii) lie toujours : trois boutons selon `status`. |
| `koordinationRepository.berichtAnlageEntfernen` | Bloquée, **mais du MÊME levier que `berichtAnlageNachreichen`** : `titel` (K4) ou `data-id` sur les rangées de Berichte (app) débloque les DEUX. |
| `sonstigeAntraegeRepository.vorschussAbziehen` | Bloquée : 5 de ses 6 gestes NOMMENT la famille `rz-lohn-vorschuss-abziehen`, qu'un gabarit de porte ne touche pas (`rezepte.mjs:94`). |
| `dokumentAblage.korrekturAnfordern` | Bloquée en (i) : le motif est CALCULÉ par l'écran (`LnPostfach.jsx:631-641`), `eingabe.grund` est inutilisable. |
| `materialRepository.mitarbeiterEntfernt` | Hors fenêtre (« à ne pas toucher », consigne de la coordination). Non relue. |

**CE QUE CE BALAYAGE ENSEIGNE, ET QUI VAUT MIEUX QU'UNE PORTE** : au-delà des ancres, ce qui lie
désormais est **(i) et (iii)** — une valeur que l'écran calcule, ou un bouton qui change avec la
variante. Poser des ancres ne les lèvera pas. Les deux leviers les plus rentables restants sont donc
des FAMILLES PAR VARIANTE (K4) et non des poses d'app.

**ET UNE DIXIÈME, TROUVÉE EN VÉRIFIANT UNE REMARQUE AU LIEU DE LA CROIRE : `verwaltungRepository.schulungLoeschen` (+7).**
La coordination m'a signalé que cette porte « a son ancre depuis le paquet 2 de la fenêtre d'ancres ». Je suis allé voir :
son registre portait DEUX manques (« lignes sans id `:1504`, 🗑 sans ancre `:1520` ») et **les deux sont comblés** —
`data-anker="verwaltung.schulung" data-id={s.id}` sur la rangée, `data-anker="verwaltung.schulung-loeschen" data-id={s.id}`
sur le 🗑. C'est le schéma K16 au mot près. La porte s'écrit, et son `id` est une valeur RÉELLE : rien n'était attendu de
K4. **Mesuré : +7, 0 devenu fautif.** Une remarque vérifiée vaut une porte ; la même remarque crue sur parole n'aurait rien
donné, puisqu'elle ne disait pas que la porte était libre.

Les trois comptes ci-dessus sont ceux du juge d'aujourd'hui, pas ceux d'hier, et quatre choses ont bougé depuis
l'écriture du 13.10 — elles sont nommées ici plutôt que fondues dans les chiffres :

1. **LE CATALOGUE A EU UN SECOND ÉCRIVAIN — TRANCHÉ LE 14.10, ET LES TROIS GABARITS SONT ADOPTÉS.**
   `435f7c13f` (K6A, branche `lauf4-k6a-tage`, 13.10 08:21 Berlin, fondue au socle au train 56) a posé TROIS
   gabarits — `rz-rechte-schreibrecht-setzen`, `rz-verwaltung-dokumenttypen-montage`, `rz-abschluss-oeffnen`,
   quatre portes — sans passer par le seul écrivain du catalogue, ce que la décision du 13.10 interdit.
   **LA COORDINATION A TRANCHÉ : la règle du seul écrivain TIENT, et ces trois-là sont ADOPTÉS PAR CET.** Son
   motif, que je recopie parce qu'il est juste : la règle existe pour garantir une relecture ancre par ancre et
   une mesure au juge ; cette relecture a été faite, ils tiennent, ils valent **+98 gestes jouables** — les
   retirer détruirait exactement ce que la règle protège. Pour la suite : **aucun autre écrivain.**
   **CE QUE J'AI FAIT EN LES ADOPTANT**, et qui est la raison d'être de l'adoption plutôt que de la simple
   acceptation — relecture sur la tête `271759dd9`, **durcissement mesuré : 3 853 → 3 853 jouables, 0 devenu
   fautif, 0 faute nouvelle** (un durcissement qui ne coûte aucun geste) :
   - `rz-rechte-schreibrecht-setzen` : **il manquait la garde d'état d'une BASCULE.** Un clic inverse la case ;
     sans `lies`/`zustand` avant, un clic sur une case déjà dans l'état visé écrit l'INVERSE du geste, en
     silence. Les gestes portent `eingabe.vorher` (« checked » / « unchecked »), les deux mots sont au
     vocabulaire du juge, et c'est l'usage POUR LEQUEL K9 a construit la résolution de `zustand` — son
     commentaire le dit mot pour mot (`ecran/schritte.mjs:66-69`). Ajouté.
   - `rz-abschluss-oeffnen` : **le premier pas attendait la mauvaise ancre.** Il attendait
     `lohn-abschluss-schliessen`, le bouton qui FERME le mois, rendu seulement si `pruefung.bereit`
     (`MonatsAbschluss.jsx:313`) — or on ne rouvre que ce qui est CLOS. L'attente porte désormais sur
     « Monat wieder öffnen » (:420-421), qui doit être là pour que le chemin existe. Sélecteurs précisés en
     plus (`button.btn-ghost.sm`, parce que `:has-text("Öffnen")` est une sous-chaîne insensible à la casse qui
     attrape aussi « Monat wieder öffnen » ; `textarea.inp.ta`, la forme réelle).
   - `rz-verwaltung-dokumenttypen-montage` : juste, inchangé ; seules ses citations sont redatées (elles avaient
     toutes bougé d'un à trois trains en un jour).
   **DURCISSEMENT ENCORE À INSTRUIRE, et je le nomme plutôt que de le faire seul :** les gestes
   d'`abschlussRepository.oeffnen` portent `monat`, et le gabarit ne règle pas le mois (règle 5 quater). Sa
   sœur `rz-abschluss-schliessen`, au catalogue depuis le 12.10, ne le fait pas non plus : changer les deux est
   une décision de FAMILLE, pas un durcissement d'un gabarit.

2. **L'ANCRE DE LA RECHTE-MATRIX EXISTE DÉSORMAIS.** Ma note disait « case sans ancre (App.jsx:18935) » et elle
   était vraie à son heure : `b4c3025db` (13.10) a posé `data-anker={"schreibrecht."+b+"."+r}` sur chaque case
   (aujourd'hui `src/legacy/App.jsx:19157`, sous `<Sec anker="stammdaten.schreibrechte">` l.19139). Le prérequis
   du groupe IV le plus lourd du plan — 82 fautes à lui seul — EST TOMBÉ, et c'est la preuve que le plan de
   comblement par levées de prérequis dit vrai : une ancre posée par l'app a rendu six gestes d'un coup.
3. **LA COLONNE « FAUTES » ÉTAIT DATÉE SUR 268 PORTES**, dans les deux sens (de 82 à 0, mais aussi de 7 à 8).
   Elle est recomptée ici porte par porte, en exécutant le juge, jamais en recopiant un chiffre de la veille.
4. **LE REGISTRE N'EST PAS LA FENÊTRE.** Son univers (`k27/portes-fenetre.json`, 516 portes) N'EST PLUS DANS LE
   DÉPÔT : il ne se rejoue pas. L'univers qui se rejoue est « tout `tor` que nomme un geste du Drehbuch » = 560
   portes. 45 d'entre elles n'ont jamais été au registre, et le relevé les innocente : LES 45 PORTENT ZÉRO FAUTE
   (31 n'ont que des gestes écartés avec motif, les 14 autres ont leurs pas propres). Le registre ne rate donc
   aucun trou ; il se mesure seulement sur un autre dénominateur, et c'est maintenant écrit.

L'instrument de ce recompte est `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/portes.mjs` : il exécute
`pruefen.mjs`, ne lit aucun chiffre écrit, et rend le partage par prérequis ci-dessous.

**L'UNITÉ DE CE FICHIER EST LA PORTE, ET ELLE NE SE COMPARE PAS AU COMPTEUR DU TABLEAU.** Ici, des PORTES :
560 dans la fenêtre, dont 369 restent à combler. Le compteur « à couvrir » de `TABLEAU/CET.md` (220 sur cette
tête) compte des GESTES : ceux que le juge dit jouables à blanc seulement,
recette à écrire (`nurTrocken`, `pruefen.mjs`), sur les 7 281 gestes de la fenêtre. Une porte porte plusieurs
gestes, et tout geste n'est pas de ce compte-là (un refus n'y entre jamais) : un seul gabarit décompte donc
plusieurs gestes, les deux nombres baissent à des rythmes différents, et aucun n'est le reste de l'autre.

**Deux colonnes qui ne disent pas la même chose.** « Non jouable par dessein » : le jeu de la porte clôt ou détruit un état partagé, ou
écrit autre chose que son geste ; elle n'est PAS un trou à combler (section du même nom, en fin de fichier). « Sans gabarit » : il manque
un instrument (ancre, clef, interpolation, appelant) ; c'est là que se comble le travail.

## Le partage par prérequis, mesuré sur cette tête

Ordre de rangement (celui du PLAN-COMBLEMENT) : **V > IV > II > III > I > VI** — une porte qui cumule deux
obstacles est rangée au plus LOURD des deux, jamais au plus léger. Les 358 portes à combler de la fenêtre :

| Prérequis | Qui le lève | Portes | Fautes | Au relevé du 14.10 |
|---|---|---|---|---|
| V | l'app, ou la coordination tranche | 47 | 143 | 47 portes, 143 fautes |
| IV | l'app (une ancre) | 135 | 764 | 135 portes, 778 fautes |
| II | K4 (FAKTEN) | 102 | 553 | 103 portes, 563 fautes |
| III | K4 (famille par valeur) | 31 | 155 | 31 portes, 158 fautes |
| I | K4 ou K9 | 38 | 152 | 38 portes, 152 fautes |
| VI | à instruire | 5 | 21 | 5 portes, 21 fautes |
| **total** | | **358** | **1788** | 359 portes, 1 815 fautes |

**REDATÉ LE 15.10.2026, LE JUGE EXÉCUTÉ SUR LE SOCLE `4f70dd84c`, ET L'ÉCART EST NOMMÉ PLUTÔT QUE FONDU.**
Une porte quitte le compte : `lohnRepository.konfigSetzen` est ÉCRITE (voir plus bas), II passe de 103 à 102
et perd ses 6 fautes. Les 21 autres fautes qui tombent ne sont PAS un travail fait par moi : le juge en mesure
moins que le relevé du 14.10 sur SEPT portes, parce que le socle a bougé sous le registre —
`kraftstoffRepository.lohnabzugAblehnen` (8 → 4), `verwaltungRepository.dokumentPruefen` (7 → 4),
`rechnungRepository.bestaetigen` (6 → 3), `kraftstoffRepository.belegErgaenzen` (5 → 2),
`kraftstoffRepository.belegEinreichen` (5 → 1), `kraftstoffRepository.lohnabzugBestaetigen` (5 → 1).
Leur COMPTE baisse, leur cause tient : aucune n'est écrivable pour autant.

**LES HUIT PORTES QUI QUITTENT LE COMPTE DE 383 NE SONT PAS HUIT TROUS COMBLÉS, ET LE PARTAGE LE DIT.** Quatre
sont les gabarits de K6A, posés au socle au train 56 (IV −1, V −2, I −1). Une est `logEreignis`, qu'aucun geste de
la fenêtre ne nomme (VI −1). TROIS viennent de l'instruction du groupe VI du 14.10 : deux portes désormais ÉCRITES
(`dokumentAblage.papierLnAnlegen`, `verwaltungRepository.urlaubVorlageSetzen` — ce sont de vrais gains, +9 gestes
jouables) et une reclassée « par dessein » (`statistikRepository.zuordnungenZuruecksetzen`, qui n'était pas un trou).

**LE GROUPE VI PASSE DE 15 PORTES À 5, ET AUCUNE DES DIX N'A DISPARU.** Deux sont écrites, une part « par dessein »,
une sort de la fenêtre, et SIX sont RECLASSÉES dans le prérequis qui les tient vraiment, chacune avec sa preuve à sa
ligne : `kraftstoffRepository.tuevAbweisen` → V, `lohnExportRepository.hinterlegen` → I, `lnRepository.einreichen`,
`kraftstoffRepository.belegEinreichen` et `belegErgaenzen` → IV, `unterkunftRepository.nachfassBestaetigen` → II.
C'est pourquoi V, IV, II et I MONTENT pendant que le total baisse : le travail n'a pas disparu, il a changé de
colonne pour être demandé à qui peut le lever. « Autre » n'était pas une cause, c'était une attente d'instruction.

**L'ÉCART DES FAUTES** (2 380 au plan contre 1 910 ici) n'est pas un gain de travail : les chiffres du plan étaient
hérités d'un relevé antérieur au train 53, et c'est précisément ce que ce redatage corrige.

## Les causes

- (i) la valeur qui désignerait l'objet ne se CONSTRUIT pas : il faudrait extraire une sous-chaîne d'un id composite, calculer une date, compter des clics d'un pager — le DSL interpole, il ne transforme pas. ATTENTION, CETTE CAUSE A CHANGÉ DE SENS : elle disait « on ne peut pas interpoler au milieu d'une ancre », et cet obstacle est TOMBÉ le 12.10 avec K9 24b210fd1 — `${eingabe.x}` s'interpole aujourd'hui dans une ancre comme dans une valeur, vérifié en pratique par S2 le 13.10 (woerterbuchRepository.annehmen/ablehnen écrites sur ce seul changement). Toute note ci-dessous qui présente encore l'interpolation comme le blocage est DATÉE et à re-mesurer : c'est l'objet du lot R1
- (ii) eingabe porte un id de remplacement ou ne porte pas la clef que l'écran montre (nom, libellé) — K4 (FAKTEN)
- (iii) la porte a plusieurs chemins d'écran selon la variante — K4 (rezept.familie par variante) ou K9
- (iv) l'objet n'a ni ancre ni id à l'écran — app
- (v) aucun appelant à l'écran pour le profil du geste (runner, panneau caché, hook)
- (vi) autre

| Obstacle | Portes où il joue | dont seul obstacle | Fautes de ces portes |
|---|---|---|---|
| (i) | 125 | 25 | 650 |
| (ii) | 188 | 77 | 1055 |
| (iii) | 82 | 14 | 473 |
| (iv) | 143 | 31 | 822 |
| (v) | 47 | 39 | 143 |
| (vi) | 54 | 5 | 257 |

« Seul obstacle » : la porte s'écrit dès que celui-là tombe. Une porte peut cumuler plusieurs obstacles.

Pour (i) à (iv), la colonne « recette » donne les pas qui marcheraient une fois l'obstacle levé, `${eingabe.x}`
marquant la valeur à interpoler.

## L'AUDIT DU `bestaetige` — tout le catalogue relu, et il est sain (14.10)

La fenêtre « Ancres d'app » a trouvé **neuf** de ses trente-et-une recettes qui s'arrêtaient trop tôt
(cinq `bestaetige` manquants, quatre motifs non remplis) — plus large que les trois que j'avais
relevées dans son seul paquet « bestaetigung ». Le mécanisme, vérifié dans la source :
**`bestaetigen()` (`ecran/spielen.mjs:268-281`) ne remplit QUE le champ du MOT à recopier**, qu'il vise
par son placeholder ; **il ne remplit JAMAIS le motif**, et sur un OK éteint il rend « bouton de
validation fermé ». Un gabarit qui s'arrête au `bestaetige` devant une boîte à motif obligatoire est
donc compté VERT par le juge sans jamais toucher la porte.

**J'AI DONC RELU TOUT LE CATALOGUE SUR CET AXE, ET IL EST SAIN.** 26 gabarits jouent un `bestaetige` :
**21 remplissent la boîte avant**, et les **5 autres n'ont rien à y mettre** — vérifié une par une dans
la source, leur `frage()` ne passe aucun `eingabe` :

- `rueckRepository.validieren` (`UnbestaetigtBoard.jsx:343-351`) et `rueckRepository.zuruecknehmen`
  (`:393-401`) : boîtes sans champ ;
- `durchfuehrungRepository.alleDurchgefuehrt` (`DurchfuehrungBoard.jsx:284-291`) : idem ;
- `bueroRepository.monatSchliessen` (`BueroTab.jsx:849`) : `titel` et `text` seuls ;
- `lnManagementRepository.ablehnen` : **le cas le plus fin, et il est juste**. Sa boîte porte un motif
  obligatoire **seulement si la note du panneau est vide** (`LnManagementView.jsx:380,391-392` :
  `const schon = note.trim()` puis `...(schon ? {} : { eingabe: {…pflicht: true} })`). Or le gabarit
  REMPLIT cette note dans le panneau avant de cliquer — `schon` est donc vrai, la boîte n'a pas de
  champ, et le `bestaetige` seul suffit. Le gabarit est sophistiqué, pas incomplet.

Il n'y avait donc rien à corriger ici, et c'est un résultat qu'il fallait mesurer pour pouvoir le dire :
le défaut qui a coûté neuf recettes à la fenêtre d'ancres et cinq au drehbuch du 09.12 n'a pas d'autre
occurrence au catalogue.

## La famille `abschluss`, corrigée en un mouvement (14.10)

Sur décision de la coordination, et parce qu'une correction de famille ne se fait pas en deux décisions qui
pourraient diverger. `rz-abschluss-oeffnen` (adopté de K6A) et `rz-abschluss-schliessen` (au catalogue depuis
le 12.10, **pas** de K6A) avaient le MÊME manque : l'écran `lohnmonat` porte un mois, les gestes portent
`eingabe.monat`, et ni l'un ni l'autre ne s'en occupait — un geste de novembre pouvait fermer ou rouvrir
octobre. **Le manque n'était donc pas importé avec les gabarits adoptés : il était déjà chez nous.**

**CE QUE JE NE PEUX PAS FAIRE, ET QUE JE DIS AU LIEU DE L'INVENTER : RÉGLER LE MOIS.** Le sélecteur de
`lohnmonat` est un PAGER — deux boutons `‹` et `›` qui avancent d'un mois (`src/legacy/App.jsx:16537-16540`),
sans champ ni saut direct. L'atteindre demanderait de COMPTER des clics, et le DSL interpole, il ne transforme
pas : c'est la définition même de la cause (i).

**CE QUE JE PEUX FAIRE, ET QUI VAUT MIEUX QUE RIEN : REFUSER LE MAUVAIS MOIS.** Le pager rend
`<span className="mp-l" title={mk}>` (`:16538`) où `mk` est la clef brute « YYYY-MM » (`:16167`) — exactement la
forme d'`eingabe.monat`. Les deux gabarits commencent désormais par une LECTURE de présence sur un sélecteur qui
porte le mois du geste : si l'écran est sur un autre mois, l'élément n'existe pas et le geste échoue
FRANCHEMENT, au lieu d'écrire en silence sur le mauvais mois. **Ce n'est pas la règle 5 quater satisfaite,
c'est son garde-fou : un rouge honnête à la place d'un faux vert.** Mesuré : **3 874 → 3 874 jouables,
0 DEVENU FAUTIF** — la correction ne coûte aucun geste.

**AU REGISTRE, EN UNE LIGNE QUI NE SE RELIT PAS DE TRAVERS : règle 5 quater — GARDE-FOU, PAS RÉGLAGE ;
cause (i) tant que le mois ne se règle pas.** Les deux gabarits restent au catalogue avec ce statut, et la
coordination l'a validé le 14.10 : une lecture de présence sur le `title="YYYY-MM"` du pager transforme un
faux vert possible en rouge honnête, et c'est tout ce qu'elle prétend faire.

### LE PAGER EST-IL LE SEUL OBSTACLE ? — mesuré porte par porte, à la demande de la coordination

Elle pèse deux formes du levier : **(a)** côté app, un sélecteur de mois à saut direct ; **(b)** côté
instrument, un pas du DSL « cliquer jusqu'à ce que » (cliquer `›` tant que le `title` du pager n'est pas
`eingabe.monat`, borné) — sans toucher l'app, et qui servirait aussi les pagers de semaine. La question qui
décide : pour chacune des cinq portes, **(b) suffirait-il** ?

| Porte | (b) suffit-il ? | Ce qui reste, mesuré |
|---|---|---|
| `abschlussRepository.schliessen` | **OUI** | l'`eingabe` ne porte que `monat` comme valeur d'écran ; `akteur`, `rolle`, `erzwungen` et `schnappschuss` sont fabriqués par l'app. Le gabarit est déjà écrit, il ne lui manque que le réglage. |
| `abschlussRepository.oeffnen` | **OUI** | même chose, plus `grund` que le gabarit remplit déjà dans le formulaire. |
| `lohnRepository.freigeben` | **OUI** | et c'est la plus nette : l'autre moitié de son obstacle est TOMBÉE au train 63 — l'ancre `lohn-freigeben` porte désormais `data-id={lohnMaId(sd, A.name)}` (`LohnBereich.jsx:1197-1200`), et `lohnMaId` rend l'IDENTIFIANT du vivant (`:150`), soit exactement l'`eingabe.mitarbeiterId` (« m01 »). Il ne reste que le mois. **CORRIGÉ LE 15.10 EN LA POSANT : (b) ne lui gagne RIEN de mesurable.** Le seul geste qu'un gabarit de cette porte peut servir est joué le 2026-11-26 et demande « 2026-11 » — le mois de l'horloge de ce jour-là, donc celui où l'écran atterrit déjà (`LohnBereich.jsx:340-341`). Les quinze autres gestes sont tenus par la clef (`maId`/`mitarbeiter` au lieu de `mitarbeiterId`, point K4), par une famille de la maison, ou étaient déjà verts. Cette porte n'est donc plus un argument pour (b) : elle est ÉCRITE. |
| `lohnExportRepository.hinterlegen` | **OUI** | la chaîne du bouton DATEV est complète (`lohn-export-datev` → `datev()` → `exportSpur` → la porte) et la `pruefsumme` est fabriquée par l'app, jamais saisie. Il ne reste que le mois. |
| `befundRepository.befundAnlegen` | **OUI, avec une réserve nommée** | le formulaire est praticable pour tous ses champs (`Wirtschaft.jsx:248-274`, aucun id requis) ; `monat` ET `vorherWert` viennent tous deux de la période COURANTE (`:266-268`), mais `vorherWert` SUIT la période — il n'est pas un second réglage. La réserve : il vaut `zeile ? zeile.gewinn : null`, donc il suppose que la période réglée RENDE la ligne du chantier visé ; si elle ne la rend pas, le geste échoue franchement (valeur nulle), pas silencieusement. |

**Donc (b) suffirait pour les cinq.** Et il a deux avantages que (a) n'a pas : il ne demande aucune
décision de production, et il vaut aussi pour le PeriodSwitch de `StatistikBereich` (`:194-200`, mêmes
flèches pas-à-pas) et pour les pagers de semaine — c'est-à-dire pour des obstacles que je n'ai pas encore
comptés. Sa borne est son seul risque : un pas « cliquer jusqu'à » non borné tournerait sans fin sur un mois
absent de la liste ; borné, il échoue franchement, ce qui est le comportement voulu.

La levée (a) reste une demande à l'app : un SÉLECTEUR DE MOIS À SAUT DIRECT, déjà le levier le moins cher
du groupe IV, qui débloquerait aussi `lohnRepository.freigeben`, `befundRepository.befundAnlegen` et
`lohnExportRepository.hinterlegen`.

## Les cinq rendus de S2 qui ne sont PAS au catalogue (réglés le 14.10)

S2 a produit 59 gabarits de W33 à W38, R1, R2 et FAM ; **54 sont au catalogue, 5 n'y sont pas**, et chacun des cinq
est réglé ici — posé, renvoyé, ou écarté — avec sa mesure refaite sur la tête du jour et non recopiée du 13.10.
L'instrument : `_outils/essai-pose.mjs`, qui ajoute le candidat à une copie du catalogue, rejoue le juge, et dit
geste par geste qui devient jouable ET CE QUE CE GESTE ATTEND (`erwartet.ergebnis`) — c'est la seule façon de voir
un faux vert avant de le poser.

| Rendu de S2 | Sort | La mesure qui le décide |
|---|---|---|
| `W33/tor-durchfuehrungRepository-setzen.json` | **RENVOYÉ** (cause iii) | Posé, il ferait +7 gestes jouables, **dont 3 à tort**, et c'est mesuré geste par geste sur cette tête : ses pas cliquent `df.nicht-durchgefuehrt`, or `2026-11-26\|gf\|veraltet` porte `status: durchgefuehrt` et `2026-11-26\|teamleiter\|ohne-r2` porte `status: offen` — deux variantes « ok » où le clic viserait le mauvais des trois boutons (DurchfuehrungBoard.jsx:530, 538, 543, rendus exclusivement selon l'état courant). Pire, `2026-12-04\|teamleiter\|ohne-m2` (`durchgefuehrt`, mois clos) attend **refus** : il serait obtenu parce que Speichern reste désactivé faute de `grundId`, et NON parce que la porte refuse — un faux vert. Les 4 gains sains (tous `nicht_durchgefuehrt`) ne valent pas ce faux vert. Le gabarit devient celui de `nicht_durchgefuehrt` SANS CHANGER UNE LIGNE le jour où K4 pose une famille par variante. |
| `W35/tor-wirtschaftRegelnRepository-zuruecksetzen.json` | **ÉCARTÉ** par dessein | Destructrice : elle écrase les quatre seuils de toute la maison par le standard, et l'app le dit elle-même dans sa boîte — « Das Überschreiben ist endgültig: der alte Stand steht nur noch im Verlauf » (vérifié sur cette tête, `WirtschaftCockpit.jsx:278`). Cohérent avec `notationRepository.regelnZuruecksetzen`, déjà écartée. Le gabarit est gardé, identique à l'octet, dans `GABARITS-EN-REVUE/RETENUS/`. |
| `W37/tor-global-globalDemoAktivieren.json` | **ÉCARTÉ** par dessein | La plus grave de la colonne : elle appelle `demoWeltFotografieren` (`src/modules/demo/global.js:100, 128`) qui commence par `demoRaumLeeren()` (:143, défini :496) — lequel met à NULL toutes les clefs « demo: ». Vérifié sur cette tête. Gardé dans `RETENUS/`. |
| `W37/tor-global-globalDemoDeaktivieren.json` | **ÉCARTÉ** par dessein | Le motif n'est pas la destruction mais le PÉRIMÈTRE, et il est pire : le geste n'efface rien (`src/modules/demo/global.js:244`) mais fait SORTIR toute l'app du monde de démo — chaque geste joué après lui viserait les données RÉELLES. Gardé dans `RETENUS/`. |
| `FAM/rz-lohn-vorschuss-abziehen.json` | **CE N'EST PAS UN GABARIT**, et sa charge utile est POSÉE | Le fichier porte `toren: null` et aucun `schritte` : `pruefeRezept` (`../rezepte.mjs`) le refuserait. C'est une SOURCE — le constat « pas de gabarit de famille générique possible » (l'`eingabe` ne porte que `maId`, l'écran rend le NOM, et le DSL interpole sans faire de lookup) plus cinq corrections à porter au drehbuch, où `rezept.schritte` prime toujours sur un gabarit de catalogue. Les corrections principales sont posées depuis `77f67aaca` (13.10) : les cinq gestes du 09.12 portent leur `bestaetige` et le montant dans la ligne scopante. **Ce qui restait, et que je pose aujourd'hui** : l'onglet était visé par `button:nth-of-type(5)`, un rang — or la barre est CONDITIONNELLE (`LohnBereich.jsx:2305-2316` : quatre des sept onglets ne sont rendus que si `!nurSuivi`), donc le rang désigne silencieusement un autre onglet dès que la condition change. Remplacé par `button:has-text("Abzüge")`, qui est exactement ce que fait la recette de la maison (`scripts/v10/schirm/proben/rz-lohn-vorschuss-abziehen.schirm.mjs:148`), et le bouton de la ligne précisé par son libellé (`:has-text("am 15. abgezogen")`, `LohnabzuegeTab.jsx:511-513`). Mesuré après : juge inchangé (3 828 jouables, 0 faute de schéma), aucune des cinq lignes citée en faute. |

**Les quatre écartés ne sont pas perdus** : les trois « par dessein » attendent la séance finale du 07.01 avec le
re-tag des destructrices de K4, et `durchfuehrungRepository.setzen` attend la famille par variante de K4 (groupe III).

## Les portes sans gabarit

| Porte | Fautes | Cause | Relevé | Recette si l'obstacle tombe |
|---|---|---|---|---|
| `durchfuehrungRepository.setzen` | 4 | iii (gabarit renvoyé à sa session) | Gabarit de S2 RETENU par CET, et le motif vaut pour la famille entière. La porte sert TROIS actions par TROIS boutons mutuellement exclusifs, chacun rendu seulement quand l'état courant de la ligne diffère de la cible (DurchfuehrungBoard.jsx:529-545) : status « durchgefuehrt » -> df.durchgefuehrt, qui ouvre EN PLUS un formulaire de correction quand le mois est clos (imAbschluss, :531-533) ; « nicht_durchgefuehrt » -> df.nicht-durchgefuehrt puis le formulaire grund+notiz+bst-ok ; « offen » -> df.zuruecknehmen (feststellungZuruecknehmen). Le gabarit de S2 ne couvre que la deuxième branche, et rien dans le DSL ne permet à UN gabarit de porte de distinguer les trois : la clef status est PRÉSENTE dans les trois cas, seule sa VALEUR change, l'anker ne s'en déduit pas par interpolation (status « nicht_durchgefuehrt » contre ancre « df.nicht-durchgefuehrt », et « offen » contre « df.zuruecknehmen »), il n'y a pas de pas conditionnel, et deux gabarits sur une même porte s'annulent (rezepte.mjs:123). MESURÉ, et c'est pourquoi il est retenu : posé tel quel, il ferait compter JOUABLES 7 gestes dont 3 à tort — 2 attendus « ok » (gf\|veraltet durchgefuehrt, teamleiter\|ohne-r2 offen) où le clic viserait le mauvais bouton, et surtout 2026-12-04\|teamleiter\|ohne-m2 (durchgefuehrt, mois clos) attendu « refus », qui serait obtenu parce que le bouton Speichern reste désactivé faute de grundId et NON parce que la porte refuse : un faux refus, donc un faux vert. Les 4 gains sains ne valent pas ce faux vert. Correctif : une famille par variante (rezept.familie sur le geste, K4), ou les pas propres de chaque geste ; alors les trois branches se couvrent entièrement et le gabarit de S2 devient celle de nicht_durchgefuehrt sans changer d'une ligne | `par variante — durchgefuehrt : waehle .wp .jw-knopf sur ${eingabe.tag} ; klick [data-anker="df.zeile"]:has-text(nom):has-text(datumLabel):has-text(baustelle) [data-anker="df.durchgefuehrt"] (mois clos : remplir ensuite le formulaire de correction) \| nicht_durchgefuehrt : les pas de S2, tels quels \| offen : même ciblage de ligne puis klick [data-anker="df.zuruecknehmen"]` |
| `planungRepository.writeWeek` | 8 | iii | Appelants UI : copyWeek (bouton « Woche kopieren → +7 Tage », App.jsx:10873, via persistAll) et addWeek (nécessite une date neuve saisie — ne peut être rempli sans la figer en dur, règle 4) ; laufendeWocheAnlegen (src/lib/laufendeWoche.js:84-104) se déclenche AU CHARGEMENT de page, sans clic. PIÈGE RÜCKWEG décisif (règle 5bis) : la variante ok 2026-11-26\|einsatzleiter\|ohne-s3\|planungRepository.vormerkenWeek#kontrolle porte tor=writeWeek mais son vrai chemin est une frappe + debounce 400ms + pagehide → le notaire vormerkenWeek (App.jsx:2356), jamais « Woche kopieren ». Un gabarit fixe cliquerait donc au mauvais endroit pour cette variante ok. | `pour les variantes aller directes seulement (passage, ohne-r2, ohne-m2) : {"geh":"plan"},{"klick":"button.btn-ghost:has-text(\"Woche kopieren → +7 Tage\")"} (App.jsx:10873, 2641-2690, 2259-2266).` |
| `dokumentationRepository.archivieren` | 7 | iii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [15.10 repris, 07.11 non reverifié ; eingabe relue : spanne{art:woche,schluessel:2026-W49}, abteilungId « einsatzleitung » sur 9 gestes] K4 doit rendre la famille par variante (mesuré le 14.10 : 0 rendue) ; la période et l'Abteilung de l'écran ont un défaut qu'il faut régler sur le geste (règle 5 quater) et ne se règlent par aucune ancre relue ici. | Écran dokumentation : régler abteilung ${eingabe.abteilungId} et période ${eingabe.spanne.art}/${eingabe.spanne.schluessel}, puis le bouton d'archivage. |
| `notificationsRepository.sende` | 3 | iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Appelée par plus de cent chemins (modules, effets, App.jsx) comme effet de bord d'AUTRES portes ; seul l'appelant d'écran propre est NotificationBell.jsx:196 (réponse « antworten » du relais, après une frage à texte libre). Les variantes ok du geste portent six formes de n (schicht_zuweisung, dokument, lohn, fahrzeug, verwaltung…) émises depuis six écrans différents : aucun chemin unique, et la réponse du relais n'est pas ce qu'elles décrivent. |  |
| `sonstigeAntraegeRepository.checkinKorrigieren` | 2 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.checkinId est une marque de remplacement (« {checkinId de M01, rendu par checkinBuchen} ») ; l'écran existe (SonstigeAntraegeBereich.jsx:395-410, carte d'un check-in : heure, motif) mais n'expose pas l'id. | carte du check-in ${eingabe.checkinId} -> champs heure/motif -> bouton de correction |
| `bueroRepository.pruefungAufheben` | 1 | ii+iv | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran ; appelant lohn/components/BueroTab.jsx:715-841 (ligne par e.id, boutons sans data-id). | ligne du Büro-Eintrag ${eingabe.id} -> bouton (pruefungAufheben) |
| `dokumentregisterRepository.ficheZuruecknehmen` | 3 | v | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Défini dans datencenter/registerRepository.js:274 ; seuls le banc (banc/aufrufer.mjs:1742) et les contrôles (kontrollen.mjs) l'appellent : aucun appelant JSX trouvé. Appelant réel : (banc seulement : lauf4/banc/aufrufer.mjs:1742). Cause : (v) aucun appelant à l'écran pour le profil du geste (effet automatique, hook, runner ou panneau caché). |  |
| `dokumentregisterZeigerRepository.zeigerSchliessen` | 2 | v | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. appelée par vorschlagVerwerfen et planAusfuehren, sans bouton propre. |  |
| `dossierRepository.wiederOeffnen` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du dossier du fait beleg_fehlt:VT2609-B04> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran lage, DossierSchirm :208 data-geste="wieder" (repris du 15.10). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `kettenRepository.schrittZurueckziehen` | 2 | iv+ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Le geste ne porte que ketteId (« abwesenheit:<woche>_<bloc>_<pi>_<jour>:<nom> », composé, jamais rendu tel quel : aucun data-id/data-anker sur la cellule ni sur le dossier) ; l'hôte ne s'ouvre que par kette.oeffnen sur la cellule d'absence (src/legacy/App.jsx:10845, onClick setErsatzKette({bi,pi,d})), sans eingabe.kontext (baustelle/abwesender) pour viser la cellule, comme le fait tor-kettenRepository-vorbereiten ; et le dossier doit exister (vorbereiten d'abord, ErsatzKetteHost.jsx:171-188). Viser la première cellule d'absence visible serait deviner. | klick td:has([data-anker=kette.oeffnen]):has-text(${eingabe.kontext.abwesender}) [data-anker=kette.oeffnen] (nav) ; warte kette.vorschau ; klick kette.start \| kette.schritt-${schritt} bouton \| KetteSteuerung kette.abbrechen -> kette.abbrechen-grund fuelle -> kette.abbrechen-bestaetigen, si eingabe portait kontext |
| `projekteRepository.nachtragStatus` | 5 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : ProjekteBereich.jsx:1084-1124 : sélecteur existant et documenté (`[data-anker=chefin-nachtrag][data-id=…] [data-anker=projekte.nachtrag-status][data-wert=…]`), MAIS eingabe.id est « <id du Nachtrag N-001 … rendu par nachtragErfassen> » : l'id naît d'un pas précédent du scénario, qu'une porte seule ne rejoue pas ; et statusSetzen (:350) pose une frage() selon le statut visé. Appelant réel : modules/projekte/components/ProjekteBereich.jsx:350 (statusSetzen). Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |
| `aktenRepository.setzen` | 1 | v | Alias vérifié : AUCUN appelant nulle part dans src/ hors sa propre définition — confirme le schirmHint « aucun appelant dans l'app hors tests (le registre s'ouvre par konsolidieren) ». |  |
| `anschlaegeRepository.aendern` | 4 | iii+ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Chemin possible comme tor-anschlaegeRepository-loeschen (SchwarzesBrett.jsx:315-323, .an-item par titre rendu), MAIS 2 des 4 variantes ok (gf/veraltet, projektmanager/ohne-m2) n'ont pas de titel (id seulement, id = marque de remplacement) : le gabarit les laisserait en « exige des valeurs ». Retirer ces deux gestes (ou leur donner titel) lèverait l'obstacle ; je ne touche pas au Drehbuch engendré. | .an-item:has(.an-item-titel:has-text("${eingabe.titel}")) -> bouton d'édition -> fuelle gueltigBis, grund -> enregistrer, une fois titel porté par toutes les variantes ok |
| `befundRepository.aufgabeTrennen` | 1 | v | Recherche exhaustive dans src/ (grep befundRepository.aufgabeTrennen) : aucun appelant hors de la définition (src/modules/statistik/repository.js). Confirmé par le dossier (schirmHints : « la porte n'a pas d'appelant dans l'app (Wirtschaft.jsx ne propose pas ce bouton) ») et par la recherche indépendante dans src/modules/statistik/components/Wirtschaft.jsx (seuls befundAnlegen, aufgabeVerknuepfen et befundAbschliessen y sont appelés). |  |
| `befundRepository.befundWiedereroeffnen` | 1 | v | Recherche exhaustive dans src/ (grep befundRepository.befundWiedereroeffnen) : aucun appelant hors de la définition. Confirmé par le dossier et par Wirtschaft.jsx (bouton absent). |  |
| `bueroRepository.bearbeiten` | 3 | ii+iv | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran ; appelant lohn/components/BueroTab.jsx:715-841 (ligne par e.id, boutons sans data-id). | ligne du Büro-Eintrag ${eingabe.id} -> bouton (bearbeiten) |
| `dateienRepository.fotoVerschieben` | 4 | ii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : BaustellenPostfach.jsx:1013-1018 : frage() avec motif obligatoire, la photo f.id et le Kasten cible (nachKey) ; la ligne photo n'a pas été relue pour une clef par id et fotoId est une phrase de remplacement. Appelant réel : modules/dateien/components/BaustellenPostfach.jsx:1017. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel). |  |
| `distanzRepository.setzenViele` | 4 | iv | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 distanz. calcul automatique GeoLauf (GeoLauf.jsx:213). |  |
| `dokumentAblage.korrigieren` | 5 | i+iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Lot de modifications composé à l'écran (LnwBearbeiten / PhaseCSchirme.jsx:683-692 korrigierenGeste) : eingabe.aenderungen est une liste d'objets {art,feld,wert} et gabarit une marque de remplacement ; un clic ne peut pas reproduire un lot arbitraire. |  |
| `fahrgemeinschaftenRepository.statusSetzen` | 4 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « {id de la Fahrgemeinschaft Bestätigt VT2609-B04 Saarbrücken du 2026-11-30 (m13 + m12)} » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran fahrgemeinschaft (FahrgemeinschaftBereich.jsx). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `fuhrparkRepository.fahrzeugAnfrageErledigen` | 4 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 fuhrpark. l'écran porte l'id réel (data-anfrage-id :1303, :1312), le geste une prose. | id réel à la table FAKTEN (K4), puis [data-id="${eingabe.id}"]. |
| `fuhrparkRepository.fahrzeugDokumentLoeschen` | 3 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 fuhrpark. l'écran porte l'id réel (fuhrpark-postfach-loeschen data-id :1191), le geste une prose. | id réel à la table FAKTEN (K4), puis [data-id="${eingabe.id}"]. |
| `fuhrparkRepository.panneStatusSetzen` | 4 | ii+iii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 fuhrpark. id en prose, et un bouton par statut de panne. |  |
| `fuhrparkRepository.protokollWiderrufen` | 2 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 fuhrpark. l'écran porte l'id réel (id du PV en prose), le geste une prose. | id réel à la table FAKTEN (K4), puis [data-id="${eingabe.id}"]. |
| `kettenRepository.abbrechen` | 1 | iv+ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Le geste ne porte que ketteId (« abwesenheit:<woche>_<bloc>_<pi>_<jour>:<nom> », composé, jamais rendu tel quel : aucun data-id/data-anker sur la cellule ni sur le dossier) ; l'hôte ne s'ouvre que par kette.oeffnen sur la cellule d'absence (src/legacy/App.jsx:10845, onClick setErsatzKette({bi,pi,d})), sans eingabe.kontext (baustelle/abwesender) pour viser la cellule, comme le fait tor-kettenRepository-vorbereiten ; et le dossier doit exister (vorbereiten d'abord, ErsatzKetteHost.jsx:171-188). Viser la première cellule d'absence visible serait deviner. | klick td:has([data-anker=kette.oeffnen]):has-text(${eingabe.kontext.abwesender}) [data-anker=kette.oeffnen] (nav) ; warte kette.vorschau ; klick kette.start \| kette.schritt-${schritt} bouton \| KetteSteuerung kette.abbrechen -> kette.abbrechen-grund fuelle -> kette.abbrechen-bestaetigen, si eingabe portait kontext |
| `klaerungRepository.abschliessen` | 5 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : LnManagementView.jsx:795 et TeamleiterBereich.jsx:1277 : deux écrans appellent la porte avec des champs de saisie par k.id différents (entschVon) — plusieurs chemins d'écran. Appelant réel : modules/ln/components/LnManagementView.jsx:795. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |
| `kontrolleRepository.setzen` | 4 | iv+iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Appelant : entscheiden(g, status) de PraesenzKontrolle.jsx:274, bouton « ✓ Situation bestätigen » (data-anker=teamleiter-praesenz-kontrolle, :704) rendu UNE FOIS PAR GROUPE Kasten-jour sans id ni data-bi/data-d (eingabe.bi/d ne sont pas rendus) ; et la bemerkung du geste n'est saisie nulle part pour status bestaetigt (seule la fermeture « abschließen » ouvre une frage de remarque, :262-266) : le clic ne reproduit pas le geste. | groupe du Kasten bi=${eingabe.bi} jour d=${eingabe.d} (attributs à poser) -> « ✓ Situation bestätigen » |
| `koordinationRepository.entscheidungAufschubZuruecknehmen` | 3 | v | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 koordination, fin du domaine. effet de bord de dossierRepository.wiederOeffnen (smart/dossierRepository.js:233), porte de CET-S1. |  |
| `koordinationRepository.zielStatus` | 4 | iii+iv | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 koordination, fin du domaine. deux chemins selon l'état du Ziel (Abschließen si gemeldet, sinon boutons erreicht/verfehlt sans ancre, TeamleiterBereich.jsx:1277-1281) ; id en prose. | une ancre par statut (ANC) et zustand au geste. |
| `kraftstoffRepository.annehmen` | 1 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : LeitstandAnfragen.jsx:533 : « Annehmen » ouvre un formulaire dont les champs obligatoires changent selon la demande (Betrag, Notiz ou Begründung de l'écart, restriction par Baustelle, radios « Unterkunft-Prüfung », motif « Trotz Hinweis »). Un gabarit fixe ne peut pas les parcourir tous, et l'id d'eingabe est une phrase de remplacement. Appelant réel : modules/kraftstoff/components/LeitstandAnfragen.jsx:533 puis tuAnnehmen :139. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |
| `kraftstoffRepository.belegverlustErfassen` | 2 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : LeitstandBelege.jsx:236-262 : la saisie du Belegverlust vit dans la carte `.kf-item` (data-anker=kraftstoff.beleg, identique sur chaque carte, sans id) ; eingabe désigne la transaction par un id de remplacement. Appelant réel : modules/kraftstoff/components/LeitstandBelege.jsx:255. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `kraftstoffRepository.einreichen` | 3 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : KraftstoffAnfrage.jsx:616 : dernier pas d'un assistant à plusieurs étapes (véhicule, Schichten, Beleg à charger, besonderheit, TÜV) ; les chemins diffèrent selon les gestes, et schichtId/clientRequestId sont générés. Appelant réel : modules/kraftstoff/components/KraftstoffAnfrage.jsx:616. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |
| `kraftstoffRepository.rueckzahlungErledigen` | 3 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : LeitstandRueckzahlungen.jsx:226-243 : la rangée `.kf-item.orange` (key={r.id}, aucun attribut DOM) porte les boutons « Zurückgezahlt » / « Mit Lohn aufgerechnet » sans ancre ni id ; seul le nom s'y lit, et eingabe porte un id de remplacement plus un `art` différent selon le bouton. Appelant réel : modules/kraftstoff/components/LeitstandRueckzahlungen.jsx:109 et :138. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `kraftstoffRepository.tankbelegDirektLoeschen` | 3 | ii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : BaustellenPostfach.jsx:1155 : suppression d'un Tankbeleg dans le Postfach ; belegId = id de remplacement ; la carte du Postfach n'a pas été relue pour une clef. Appelant réel : modules/dateien/components/BaustellenPostfach.jsx:1155. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel). |  |
| `kraftstoffRepository.vorschussFehlend` | 2 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : LeitstandRueckzahlungen.jsx:250-252 : bouton « Nicht zurückgezahlt → fehlendes Geld » dans la même rangée sans clef, puis frage() avec champ. Appelant réel : modules/kraftstoff/components/LeitstandRueckzahlungen.jsx:99 (alsFehlend). Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `lehrenRepository.lehreSchliessen` | 3 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. id réel et data-lehre au DOM ; la section n'existe qu'un LN choisi (LnwTab.jsx:509), le geste ne dit pas lequel. | clef du LN à choisir (K4), puis [data-anker="erfahrung.lehre-schliessen"][data-lehre="${eingabe.id}"], motif, bestaetige. |
| `lnAnfrageRepository.erledigen` | 6 | v | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Aucun bouton : la porte n'est appelée que comme EFFET d'un dépôt de LN (ln/hooks.js:768 « aus_datencenter », :809 « hochgeladen »), jamais par un clic qui la nomme ; le geste serait la suite d'un upload, jouable seulement par les gestes lnHochladen/einreichen. |  |
| `lnDossierRepository.phaseSetzen` | 3 | iv+iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : L'écran LnDossier choisit un dossier par une carte sans id (lnd-file-eintrag, LnDossier.jsx:292, titre + période) et la porte part de dossier.tage.find(pflichtig) \|\| tage[0] (:182-199), PAS de eingabe.key : le clic peut écrire une autre journée que celle du geste (key « semaine\|bloc\|jour »). | klick lnd-file-eintrag du dossier contenant ${eingabe.key} ; waehle lnd-phase-wahl ; fuelle lnd-grund ; klick lnd-phase-setzen/-zurueck -- si la journée écrite était celle de key |
| `lnDossierRepository.phaseZuruecknehmen` | 2 | iv+iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : L'écran LnDossier choisit un dossier par une carte sans id (lnd-file-eintrag, LnDossier.jsx:292, titre + période) et la porte part de dossier.tage.find(pflichtig) \|\| tage[0] (:182-199), PAS de eingabe.key : le clic peut écrire une autre journée que celle du geste (key « semaine\|bloc\|jour »). | klick lnd-file-eintrag du dossier contenant ${eingabe.key} ; waehle lnd-phase-wahl ; fuelle lnd-grund ; klick lnd-phase-setzen/-zurueck -- si la journée écrite était celle de key |
| `lnPostfachRepository.prioritaetSetzen` | 4 | ii+iv | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.aufgabeId est une marque de remplacement (« <id de la tâche …> ») ; les contrôles existent (ln-postfach.prio, prio-stufe, prio-grund, prio-speichern, LnPostfach.jsx:622-645) mais la ligne ln-postfach.aufgabe n'a pas de data-id. | .lnp-aufgabe[data-id=${eingabe.aufgabeId}] ln-postfach.prio -> prio-stufe waehle $eingabe.stufe -> prio-grund fuelle -> prio-speichern |
| `lohnKlaerungRepository.fragen` | 4 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran ; appelant KlaerungTab.jsx:395 (ligne par f.id). | ligne de cas du KlaerungTab pour ${eingabe.id} -> champ Frage fuelle $eingabe.frage -> bouton envoyer, une fois l'id réel du cas posé par anlegen connu |
| `lohnKlaerungRepository.freigabeZuruecknehmen` | 1 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran ; appelant KlaerungTab.jsx:549. | ligne du cas ${eingabe.id} -> Freigabe zurücknehmen -> frage(Grund) -> bestaetige |
| `materialRepository.transferBuchen` | 4 | iii+vi | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Appelant lu : formulaire de transfert à plusieurs champs (article, Baustelle de départ et d'arrivée, quantité, motif, destinataire résolu par normName, photo chargée par saveFile) — pas de clic unique, et la photo passe par un pas `lade`. Appelant réel : modules/material/components/MaterialVerfolgung.jsx:294. Cause : (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe) ; (vi) autre, nommé dans la note. |  |
| `planungRepository.writeWeekZusammengefuehrt` | 7 | iii+iv | C'est la vraie porte d'auto-save (mut→updateWeek→saveWeekDebounced→schreiben, App.jsx:2340-2341,2363,2384-2386), appelée par ≥8 familles de gestes UI incompatibles entre elles (schicht-setzen [85/107, rezeptAnker wochenplan.zeile + k2-gemeldet-feld], kasten-material-aendern [wochenplan.material], tag-dupliquer [kasten.tag-duplizieren], assistent-delegation/befehl-r1 [écran assistant], zeile-loeschen/wiederherstellen, cas-sitzung). Même la famille dominante exige de calculer l'écart jour-de-semaine depuis $eingabe.datum pour choisir la bonne cellule — $eingabe ne fait aucune arithmétique (règle 4). RÜCKWEG supplémentaire : 2026-11-26\|einsatzleiter\|ohne-s3\|planungRepository.planKonfliktWahlSetzen#kontrolle (tor=writeWeekZusammengefuehrt, vrai chemin = écran PlanKonflikte, App.jsx:11825). | `pour la seule famille dominante, SI l'interpolation de date existait : {"geh":"plan"},{"fuelle":".fsearch-bar input","wert":"$eingabe.baustelle"},{"klick":"wochenplan.zeile","nav":true},{"fuelle":"[data-tag=${jourDepuis(eingabe.datum)}] [data-anker=\"k2-gemeldet-feld\"]","wert":"$eingabe.maId"} — ${jourDepuis(...)} est l'obstacle exact, non interpolable.` |
| `projekteRepository.varianteVerwerfen` | 4 | ii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : MachbarkeitPanel.jsx:397-403 : « Variante verwerfen? » avec frage() + motif obligatoire (fuelle avant bestaetige) ; la carte de la variante n'a pas été relue pour une clef, et projektId/varianteId sont des phrases de remplacement. Appelant réel : modules/projekte/components/MachbarkeitPanel.jsx:402. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel). |  |
| `sonstigeAntraegeRepository.antragBearbeiten` | 3 | ii+iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : La carte se vise par data-anker="antrag.<id>" (SonstigeAntraegeBereich.jsx:168) MAIS 2 des 3 variantes ok portent une marque de remplacement (« <id du Vorschuss de 300 € de M01, rendu par …antragStellen> ») ; de plus le bouton « ✓ Genehmigen » reste disabled tant que le document n'a pas été ouvert (dateiGeprueft, :84-165, :218) et trois boutons existent selon status (genehmigt/abgelehnt/pruefung/rueckfrage). Le glyphe ✓ est un texte (tt(Genehmigen) à côté), non une ancre. | [data-anker="antrag.${eingabe.id}"] -> ouvrir le document (dateiGeprueft) -> fuelle textarea $eingabe.notiz -> bouton selon $eingabe.status |
| `statistikRepository.kostenmodellSetzen` | 4 | iv | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 planung et statistik. gabarit écrit puis RETIRÉ : il faisait gagner monat-zu, refus du sélecteur manqué (catégorie absente, mois affiché décembre) = faux vert. | data-kategorie sur la ligne et un pas de période (ANC), puis .ki-wahl-z .jw-knopf et bestaetige. |
| `todoRepository.aufgabeErinnerungenZuruecknehmen` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « {id de l'Aufgabe du Lohn échue le 07.12.} » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Aucun écran n'a été trouvé qui appelle cette porte (grep `aufgabeErinnerungenZuruecknehmen(` hors tests : à relire) ; aufgabeId est de remplacement. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftEntscheidungRepository.rueckblickSetzen` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la Entscheidung wahl unterkunft au schritt beendet, posée par entscheidungFesthalten> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Entscheidung, rueckblick.speichern (UnterkunftEntscheidung.jsx:894) ; fiche sans clef (l.285). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftEntscheidungRepository.schrittSetzen` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la Entscheidung wahl unterkunft au schritt gewaehlt, posée par entscheidungFesthalten> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Entscheidung, bouton fall.schritt.weiter (UnterkunftEntscheidung.jsx:941) ; la fiche d'Entscheidung n'a pas de clef (article.uke-fall l.285 sans data-id). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftRepository.freigeben` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la Belegung de m11 dans vt2609-uk-02> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Häuser (UnterkunftHaeuser.jsx), libération d'une Belegung (belegungId de remplacement ; la carte Haus n'a de plus aucune clef, voir zahlungErfassen). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftRepository.zahlungLoeschen` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la Zahlung de 350 € posée par zahlungErfassen> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Häuser, suppression d'un paiement (zahlungId de remplacement). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftVertragRepository.beenden` | 4 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du contrat de vt2609-uk-03, posé par unterkunftVertragRepository.anlegen> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Verträge, fin de bail. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftVertragRepository.wiederOeffnen` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du contrat de vt2609-uk-03 clos par beenden> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Verträge, réouverture du bail clos. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftZahlungRepository.klaerung` | 5 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « uz:<id du contrat de vt2609-uk-03, posé par unterkunftVertragRepository.anlegen>:2026-12 » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Verträge (UnterkunftVertraege.jsx), échéance « uz:<vertrag>:<monat> ». | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftZahlungRepository.korrigieren` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « uz:<id du contrat de vt2609-uk-03, posé par unterkunftVertragRepository.anlegen>:2026-11 » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Verträge, correction d'échéance. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftZahlungRepository.loeschen` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « uz:<id du contrat de vt2609-uk-03, posé par unterkunftVertragRepository.anlegen>:2026-12 » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Verträge, échéance doublon. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `verwaltungRepository.dokumentPruefen` | 4 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : VerwaltungBereich.jsx:1386-1398 : rangée data-anker=verwaltung-dokument-pruefen data-id={d.id}, boutons dokument-geprueft / dokument-unklar ; « geprüft » écrit au clic, « unklar »/« ungültig » ouvrent d'abord une frage() avec motif : deux chemins selon eingabe.status, que le DSL ne branche pas ; même absence du Mitarbeiter dans eingabe. Appelant réel : modules/verwaltung/components/VerwaltungBereich.jsx:1212. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |
| `verwaltungRepository.einsatzFreigabeEntscheiden` | 2 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : AbwesenheitenView.jsx:132-142 : la décision écrit après un `ja` (frage) avec grund[f.antragId] ; deux statuts (genehmigt / abgelehnt) = deux boutons, que le DSL ne branche pas ; la carte est désignée par f.antragId (id de remplacement). Appelant réel : modules/abwesenheit/components/AbwesenheitenView.jsx:140. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |
| `anschlaegeRepository.lesungZuruecknehmen` | 2 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran (id de l'Aushang rendu par erstellen) ; appelant anschlaege/hooks.js:195-246. | ligne de l'Aushang data-id=${eingabe.id} -> bouton (lesungZuruecknehmen) |
| `anschlaegeRepository.migriereVomLegacy` | 0 | v | schirmHints du dossier : « Démarrage de l'app (legacy/App.jsx:1573), sans écran ». Migration ponctuelle au chargement, jamais un geste UI — eingabe vide ({}) dans tous les exemples. |  |
| `befundRepository.befundAbschliessen` | 2 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran (id du Befund posé par befundAnlegen) ; appelant statistik/components/Wirtschaft.jsx:706/733 (ligne par b.id). | ligne du Befund ${eingabe.id} -> bouton (befundAbschliessen) |
| `befundRepository.befundZuruecknehmen` | 0 | v | Recherche exhaustive dans src/ (grep befundRepository.befundZuruecknehmen) : aucun appelant hors de la définition. Confirmé par le dossier et par Wirtschaft.jsx (bouton absent). |  |
| `bueroRepository.loeschen` | 2 | ii+iv | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran ; appelant lohn/components/BueroTab.jsx:715-841 (ligne par e.id, boutons sans data-id). | ligne du Büro-Eintrag ${eingabe.id} -> bouton (loeschen) |
| `chatRepository.bloeckeVerschieben` | 4 | iii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. effet de bord de la duplication d'un Kasten (App.jsx:8556, sous jeton). |  |
| `dateienRepository.fotoLoeschen` | 3 | iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : BaustellenPostfach.jsx:942 : suppression d'une photo après frage() avec motif ; fotoId est une phrase de remplacement. Appelant réel : modules/dateien/components/BaustellenPostfach.jsx:942. Cause : (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `dateienRepository.fotoWiederherstellen` | 2 | ii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : BaustellenPostfach.jsx:977 : restauration d'une photo (papier corbeille de la Baustelle) après frage() avec motif ; fotoId est une phrase de remplacement. Appelant réel : modules/dateien/components/BaustellenPostfach.jsx:977. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel). |  |
| `dateienRepository.statusEntfernen` | 3 | ii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : DatencenterView.jsx:358 : retrait d'un statut de dossier après frage() avec motif ; dateiIds est un tableau d'ids et d.id/d.dateiId, que l'écran ne montre pas. Appelant réel : modules/datencenter/components/DatencenterView.jsx:358. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel). |  |
| `dateienRepository.statusSetzen` | 5 | v | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Aucun appelant JSX propre à ce dépôt n'a été trouvé en lisant les sites d'appel (les occurrences de `statusSetzen` dans NachweisPanel.jsx:432/444 appartiennent à d'autres dépôts) : l'écriture se fait par un hook ou un effet. Appelant réel : (aucun appelant JSX identifié). Cause : (v) aucun appelant à l'écran pour le profil du geste (effet automatique, hook, runner ou panneau caché). |  |
| `datencenterRepository.einstellungenSpeichern` | 4 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. id en prose au geste. | id réel à la table FAKTEN (K4). |
| `datencenterRepository.unterlageAnfordern` | 4 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. id en prose au geste. | id réel à la table FAKTEN (K4). |
| `distanzRepository.entfernenWo` | 3 | v | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 distanz. panneau SAAT (?saat=1), pruefer = fonction en prose. |  |
| `dokumentAblage.rueckgabe` | 4 | vi | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Dépôt d'une photo/scan (eingabe.datei = data: URI base64 de 12 octets, name LN_B01_KW48_unterschrieben.jpg) par DokumentAnsicht (onRueckgabe :915) : un pas lade devrait fournir un fichier que le joueur ne fabrique pas. |  |
| `dokumentAblage.versenden` | 3 | iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Deux chemins : l'id de document (dokument.app-senden, DokumentAnsicht.jsx:1140, appSendenGeste PhaseCSchirme.jsx:668-681, destinataires cochés dokument.empfaenger-waehlen) et le LNW de LnwTab.jsx:363 (variantes « dokument: LN B05 Abschnitt 1 »), plus les destinataires par nom, non par id. |  |
| `dokumentAblage.zustand` | 4 | iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Deux chemins selon la variante : nach=gesendet par « Als gesendet markieren » (dokument.versenden, DokumentAnsicht.jsx:1152-1155), nach=archiviert par LnPostfach archivieren (ln-postfach.archivieren -> zustand Z_ARCHIVIERT, :500) alors que dokument.archivieren appelle la porte archivieren, pas celle-ci : un seul gabarit écrirait « gesendet » pour la variante archiviert. | nach=gesendet : datencenter dokument-${eingabe.id} -> dokument.versenden -> frage -> bestaetige (gabarit à part pour la variante gesendet seule) |
| `dokumentregisterZeigerRepository.vorschlagVerwerfen` | 2 | iv | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. <li data-anker="datencenter.vorschlag"> ne sérialise pas zeiger.id (DatencenterSituationen.jsx:142). | data-id={v.zeiger.id} (ANC). |
| `dokumentregisterZeigerRepository.zeigerWiederOeffnen` | 3 | v | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. aucun écran ne l'appelle. |  |
| `dossierRepository.weitergeben` | 4 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du dossier du fait beleg_fehlt:VT2609-B04> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran lage, DossierSchirm (data-geste="weitergeben", repris du 15.10). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `entscheidungRepository.korrigieren` | 3 | ii+v | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Les occurrences de `korrigieren` trouvées (PhaseCSchirme.jsx:690, Zeiterfassung.jsx:426) n'ont pas été rattachées à ce dépôt ; aucun appelant JSX certain. Appelant réel : (non rattaché : PhaseCSchirme.jsx:690, Zeiterfassung.jsx:426). Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (v) aucun appelant à l'écran pour le profil du geste (effet automatique, hook, runner ou panneau caché). |  |
| `entscheidungRepository.statusSetzen` | 5 | v | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Même constat que dateienRepository.statusSetzen : les occurrences de NachweisPanel.jsx:432/444 sont celles d'un autre dépôt ; aucun appelant JSX de entscheidungRepository.statusSetzen identifié. Appelant réel : (aucun appelant JSX identifié). Cause : (v) aucun appelant à l'écran pour le profil du geste (effet automatique, hook, runner ou panneau caché). |  |
| `fahrgemeinschaftenRepository.ablehnungAufheben` | 1 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « {id de la Fahrgemeinschaft Abgelehnt VT2609-B03 Karlsruhe du 2026-11-30 (m11 + m08)} » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran fahrgemeinschaft, annulation d'un refus. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `fahrgemeinschaftenRepository.aendern` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « {id de la Fahrgemeinschaft Bestätigt VT2609-B01 Frankfurt du 2026-11-30 (m03 + m05)} » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran fahrgemeinschaft, édition du trajet. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `fahrgemeinschaftenRepository.bestaetigungAufheben` | 1 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « {id de la Fahrgemeinschaft Bestätigt VT2609-B01 Frankfurt du 2026-11-30 (m03 + m05)} » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran fahrgemeinschaft, annulation d'une confirmation. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `fahrgemeinschaftenRepository.durchgefuehrtSetzen` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « {id de la Fahrgemeinschaft Bestätigt VT2609-B01 Frankfurt du 2026-11-28 (m03 + m04 + m05)} » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran fahrgemeinschaft, FgVorschlaege.jsx:484 / :573 (durchgefuehrtSetzen(f.id, …)). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `fahrgemeinschaftenRepository.fahrerAusgefallen` | 4 | v | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] aucun appelant d'écran : seul durchfuehrung/repository.js:102 (fahrerAusfall) et :108 (fahrerWiederDa), en cascade du constat « nicht durchgeführt » (best-effort, l.90-109). Le geste d'écran est le constat de la Durchführung, déjà joué par rezepte/durchfuehrung-setzen-nicht-durchgefuehrt.json ; un second gabarit sur la porte de cascade rejouerait le même clic. | Aucune propre ; vérifier par lecture que le constat « nicht durchgeführt » écrit bien la porte (lecteur). |
| `fahrgemeinschaftenRepository.fahrerZurueck` | 2 | v | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] aucun appelant d'écran : seul durchfuehrung/repository.js:102 (fahrerAusfall) et :108 (fahrerWiederDa), en cascade du constat « nicht durchgeführt » (best-effort, l.90-109). Le geste d'écran est le constat de la Durchführung, déjà joué par rezepte/durchfuehrung-setzen-nicht-durchgefuehrt.json ; un second gabarit sur la porte de cascade rejouerait le même clic. | Aucune propre ; vérifier par lecture que le constat « nicht durchgeführt » écrit bien la porte (lecteur). |
| `fahrgemeinschaftRepository.aendern` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29 (m01), créée par anlegen} » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran fahrgemeinschaft, édition de la Fahrt manuelle créée par anlegen. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `fahrgemeinschaftRepository.aussteigen` | 1 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29, m02 à bord, créée par anlegen} » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran fahrgemeinschaft, retrait d'un passager. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `fahrgemeinschaftRepository.fahrerAusgefallen` | 4 | v | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] aucun appelant d'écran : seul durchfuehrung/repository.js:102 (fahrerAusfall) et :108 (fahrerWiederDa), en cascade du constat « nicht durchgeführt » (best-effort, l.90-109). Le geste d'écran est le constat de la Durchführung, déjà joué par rezepte/durchfuehrung-setzen-nicht-durchgefuehrt.json ; un second gabarit sur la porte de cascade rejouerait le même clic. | Aucune propre ; vérifier par lecture que le constat « nicht durchgeführt » écrit bien la porte (lecteur). |
| `fahrgemeinschaftRepository.fahrerZurueck` | 2 | v | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] aucun appelant d'écran : seul durchfuehrung/repository.js:102 (fahrerAusfall) et :108 (fahrerWiederDa), en cascade du constat « nicht durchgeführt » (best-effort, l.90-109). Le geste d'écran est le constat de la Durchführung, déjà joué par rezepte/durchfuehrung-setzen-nicht-durchgefuehrt.json ; un second gabarit sur la porte de cascade rejouerait le même clic. | Aucune propre ; vérifier par lecture que le constat « nicht durchgeführt » écrit bien la porte (lecteur). |
| `fahrgemeinschaftRepository.loeschen` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29, créée par anlegen} » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran fahrgemeinschaft, suppression de la Fahrt manuelle créée par anlegen. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `fahrgemeinschaftRepository.wiederherstellen` | 1 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29, au Papierkorb, créée par anlegen} » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran fahrgemeinschaft, restauration depuis la corbeille. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `fgVorschlagRepository.entfernen` | 0 | i | Appelant réel trouvé (repository.js:768/792, cascade de fahrgemeinschaftBestaetigen/Ablehnen, ancres réelles fg.vorschlag-bestaetigen/fg.bestaetigen sur la carte FgVorschlaege.jsx:325-346). Mais eingabe.id="fgv:2026-11-26:vt2609-b02-mannheim:m09" est un id déterministe construit à partir d'un SLUG MINUSCULE de la Baustelle ("vt2609-b02-mannheim") — aucun champ séparé et lisible (ni la vraie casse « VT2609-B02 Mannheim », ni le nom du Mitarbeiter m09) dans eingabe pour cibler la bonne carte sans reconstruire une chaîne, ce que le DSL ne sait pas faire. |  |
| `fuhrparkRepository.versicherungLoeschen` | 2 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 fuhrpark. l'écran fabrique l'id (versicherungSpeichern sans champ id) et <tr key={v.id}> ne le sérialise pas. | data-id sur la ligne (ANC) et l'id lu à l'Historie (K4). |
| `fuhrparkRepository.zuordnungPeriodeBearbeiten` | 4 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 fuhrpark. l'écran porte l'id réel (FuhrparkBereich.jsx:920 data-id), le geste une prose. | id réel à la table FAKTEN (K4), puis [data-id="${eingabe.id}"]. |
| `fuhrparkRepository.zuordnungPeriodeLoeschen` | 3 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 fuhrpark. l'écran porte l'id réel (fuhrpark-periode-loeschen :937), le geste une prose. | id réel à la table FAKTEN (K4), puis [data-id="${eingabe.id}"]. |
| `kanalRepository.pinnen` | 4 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. id en prose au geste. | id réel à la table FAKTEN (K4). |
| `klaerungRepository.antworten` | 4 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : DurchfuehrungBoard.jsx:432 et :462 : deux zones de réponse (textarea antwortTxt + « btn-mini » sans ancre) sur les cartes k.id — deux chemins d'écran, carte sans clef lue. Appelant réel : modules/durchfuehrung/components/DurchfuehrungBoard.jsx:432. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |
| `koordinationRepository.entscheidungAblehnen` | 4 | v | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 koordination, fin du domaine. aucun appelant dans un composant (hooks.js:136 seul). |  |
| `koordinationRepository.entscheidungZuruecknehmen` | 2 | v | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 koordination, fin du domaine. effet de bord de dossierRepository.wiederOeffnen (smart/dossierRepository.js:231), porte de CET-S1. |  |
| `koordinationRepository.todoOrganisation` | 5 | i | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 PAQUET CET, PREMIER PAS. date ISO à saisir, l'eingabe n'en porte pas la forme d'écran. |  |
| `koordinationRepository.todoPruefungAufheben` | 2 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 PAQUET CET, PREMIER PAS. FAKTEN contradictoires sur la ligne visée. | titel cohérent à la table FAKTEN (K4). |
| `kraftstoffRepository.aufrechnungFreischalten` | 4 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : LeitstandBelege.jsx:566-584 : la case « Aufrechnung » est dans une rangée .kf-saldozeile (data-anker=kraftstoff.saldo, la MÊME sur chaque rangée) qui ne porte ni maId ni clef ; seul le nom s'affiche, et eingabe ne porte que maId. Appelant réel : modules/kraftstoff/components/LeitstandBelege.jsx:584. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `kraftstoffRepository.belegEinreichen` | 1 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Appelant MeineAnfragen.jsx:507 <BelegUpload> : charge un fichier (pas lade) sur la carte d'une Anfrage ; les id de la carte et du fichier sont des phrases de remplacement. Appelant réel : modules/kraftstoff/components/MeineAnfragen.jsx:507. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `kraftstoffRepository.chatSenden` | 4 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : TransaktionsChat.jsx:91 : champ de chat embarqué dans la carte de la transaction ; le fil se désigne par transaktionId (id de remplacement) et la carte n'a pas de clef. Appelant réel : modules/kraftstoff/components/TransaktionsChat.jsx:91. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `kraftstoffRepository.erinnern` | 3 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : LeitstandBelege.jsx:353 (data-anker=kraftstoff.beleg-erinnern) est dans la carte `kf-item` sans clef (data-anker=kraftstoff.beleg, sans id) ; les `erinnern` d'UnbestaetigtBoard et de NotificationBell sont ceux d'un AUTRE dépôt. Appelant réel : modules/kraftstoff/components/LeitstandBelege.jsx:353. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `kraftstoffRepository.freigabeKorrigieren` | 3 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : LeitstandAnfragen.jsx:446-454 : bouton « Freigegeben — Korrigieren » sans ancre, puis korrekturKonfirmierung() (:874) ne demande une confirmation que HORS tolérance de la Schätzung : un `bestaetige` fixe échoue quand elle n'apparaît pas. Chemin à deux variantes. Appelant réel : modules/kraftstoff/components/LeitstandAnfragen.jsx:251 (tuKorrigieren). Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |
| `kraftstoffRepository.tankbelegDirektAnlegen` | 2 | ii+vi | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : BaustellenPostfach.jsx:1643-1650 : création d'un Tankbeleg depuis le Postfach de la Baustelle ; passe par le chargement d'un fichier (dateiId de remplacement). Appelant réel : modules/dateien/components/BaustellenPostfach.jsx:1643. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (vi) autre, nommé dans la note. |  |
| `lnManagementRepository.lnHochladen` | 3 | vi | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Même cause : dépôt d'un PDF (ln/hooks.js:690, :752, :787 ; BaustellenPostfach.jsx:351), eingabe.fileId/fname sans fichier à téléverser ; trois appelants à chemins distincts selon la variante (iii). | lade <input type=file> -> période von/bis/tage -> bouton Hochladen |
| `lnManagementRepository.tankbelegMehrfachZuordnen` | 3 | iii+iv | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Appelé par deux gestes distincts (ln/hooks.js:1028 et :1047, mode zeitraum ou manuel) depuis LnManagementView :1597-1780 ; eingabe.ziele est une liste de Baustellen et belegId (« tankbeleg-anfrage-nr-4 ») n'est pas rendu en attribut sur la ligne du Tankbeleg (la ligne ne porte que son libellé). | ligne du Tankbeleg ${eingabe.belegId} (data-id à poser) -> cocher les ziele -> modus -> zuordnen |
| `lnPostfachRepository.kwOeffnen` | 4 | i | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Les boutons existent (ln-postfach.kw-schliessen / kw-oeffnen, LnPostfach.jsx:1136-1161) mais la semaine agie est celle du filtre « von » de la vue Deckung (kwDerAnsicht, :441-475, ln-postfach.filter-von) : eingabe.kw (« 2026-KW48 ») doit devenir une DATE de cette semaine, ce que l'interpolation ne calcule pas ; offen/ausnahmen sont de plus calculés par l'écran (:446-449). | ln-postfach.sicht-deckung (nav) ; fuelle ln-postfach.filter-von <date dans ${eingabe.kw}> ; fuelle ln-postfach.erw-grund $eingabe.grund ; klick ln-postfach.kw-oeffnen |
| `lnPostfachRepository.kwSchliessen` | 4 | i | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Les boutons existent (ln-postfach.kw-schliessen / kw-oeffnen, LnPostfach.jsx:1136-1161) mais la semaine agie est celle du filtre « von » de la vue Deckung (kwDerAnsicht, :441-475, ln-postfach.filter-von) : eingabe.kw (« 2026-KW48 ») doit devenir une DATE de cette semaine, ce que l'interpolation ne calcule pas ; offen/ausnahmen sont de plus calculés par l'écran (:446-449). | ln-postfach.sicht-deckung (nav) ; fuelle ln-postfach.filter-von <date dans ${eingabe.kw}> ; fuelle ln-postfach.erw-grund $eingabe.grund ; klick ln-postfach.kw-schliessen |
| `lnRepository.einreichen` | 3 | vi | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : La porte part d'un dépôt de fichier PDF (ln/hooks.js:88) : eingabe.fileId/fname/dateien nomment un fichier à téléverser par un pas lade, que le joueur ne sait pas fabriquer sous ce nom ; aucun clic seul n'appelle la porte. | lade <input type=file> <fichier ${eingabe.fname}> ; klick Einreichen -- si le joueur fournit le PDF |
| `lnRepository.entfernen` | 4 | iv+iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Appelant d'écran : « 🗑 LN entfernen » (BaustellenPostfach.jsx:1325, onClick delLn, confirmation :1044) dans le volet d'UN Kasten sélectionné : le bouton n'a ni ancre ni data-id, le Kasten visé est un état de sélection (clé « semaine\|bloc\|jour » non rendue en attribut), et plusieurs LN d'un Kasten partagent le bouton. | sélectionner le Kasten ${eingabe.key} (data-id absent) ; klick button:has-text("LN entfernen") ; fuelle .frage-voll $eingabe.grund ; bestaetige |
| `lohnExportRepository.hinterlegen` | 4 | ii+v | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Appelée seulement en effet du téléchargement d'un export (dateien/lohnexport.js:426) ; eingabe.eintrag.pruefsumme est un champ de remplacement « {somme FNV du CSV}-{longueur} » : la porte est un sous-produit du clic « Export », pas un bouton propre. |  |
| `lohnKlaerungRepository.fallVerwerfen` | 1 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran ; appelant KlaerungTab.jsx:483. | ligne du cas ${eingabe.id} -> verwerfen -> frage(Grund) -> bestaetige |
| `lohnKlaerungRepository.geklaert` | 4 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran ; appelant KlaerungTab.jsx:425. | ligne du cas ${eingabe.id} -> champ entscheidung $eingabe.entscheidung -> bouton geklärt |
| `lohnKlaerungRepository.verwerfenZuruecknehmen` | 1 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran ; appelant KlaerungTab.jsx:519. | ligne du cas verworfen ${eingabe.id} -> verwerfen zurücknehmen -> frage(Grund) -> bestaetige |
| `lohnRepository.konditionenZuruecknehmen` | 1 | i | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Bouton kondition.zuruecknehmen (data-testid kge-zurueck-<v.id>, KonditionenGueltigAb.jsx:322-326) n'existe qu'APRÈS dépliage de la série (kondition.serie-auf, testid kge-serie-<schluessel>, :305) ; le schluessel de série est l'id du geste privé de son dernier segment « \|<gueltigAb> » (konditionen.js:183 : id = schluessel\|gueltigAb) : il faut une sous-chaîne, que l'interpolation ne sait pas faire. | klick [data-testid="kge-serie-${serie}"] (nav) ; klick [data-testid="kge-zurueck-${eingabe.id}"] (nav) ; fuelle kondition.grund = $eingabe.grund ; klick kondition.ruecknahme-los -- si le geste portait `serie` (= id sans \|date) |
| `materialRepository.inventarFeld` | 4 | v | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : hooks.js:57 : hook `inventarFeld(id, feld, wert)` ; aucun appelant JSX identifié par grep : un champ d'inventaire modifié en place, sans clic dédié. Appelant réel : modules/material/hooks.js:57 (hook). Cause : (v) aucun appelant à l'écran pour le profil du geste (effet automatique, hook, runner ou panneau caché). |  |
| `materialRepository.nichtErhaltenZuruecknehmen` | 0 | v | Aucun appelant écran : seul le hook src/modules/material/hooks.js:69-70 câble la porte ; aucun composant n'appelle .nichtErhaltenZuruecknehmen( (seul nichtErhaltenMelden l'est, src/legacy/App.jsx:19655). |  |
| `materialRepository.qrEinzelKategorieSetzen` | 3 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Appelant lu (:1734) : fonction qui reçoit (kategorie, aktiv) depuis un interrupteur de catégorie, avec une clef d'envoi aléatoire (crypto.randomUUID) ; l'élément cliqué n'a pas été identifié par une ancre. Appelant réel : modules/material/components/MaterialVerfolgung.jsx:1734. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `materialRepository.rueckgabeEntscheiden` | 3 | ii+iii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : MaterialVerfolgung.jsx:1164-1182 : « Freigeben » écrit au clic, « Ablehnen » ouvre d'abord le champ de motif (data-anker=material-rueckgabe-ablehnen-grund) : deux chemins selon eingabe.status ; la carte <article> de la Rückgabe ne porte aucune clef. Appelant réel : modules/material/components/MaterialVerfolgung.jsx:654. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `materialRepository.uebergabeBestaetigen` | 3 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Appelant lu (:314) : bouton « Alles annehmen » sur la carte d'une remise (id b.id), précédé d'un plain confirm ; l'état saisi (zustand, notiz, maengel, photo) vit dans uebergabeDetails[b.id], et les chemins « alles annehmen / mit Mängeln / abgelehnt » sont trois boutons que le DSL ne branche pas. Appelant réel : modules/material/components/MaterialMaBereich.jsx:314. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |
| `materialRepository.verbrauchZuruecknehmen` | 2 | ii+vi | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Appelant : src/legacy/App.jsx:15814 (voisin de verbrauchBuchen) ; fichier à jeton, non modifié. Appelant réel : legacy/App.jsx:15814. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (vi) autre, nommé dans la note. |  |
| `materialRepository.verlustBuchen` | 3 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Appelant lu (:795-800) : sur une ligne du journal (data-anker=material-verlust-melden / material-schaden-melden, deux boutons selon eingabe.art), frage() avec un champ « Empfänger (optional) » ; la ligne <tr key={b.id}> du journal n'a pas été trouvée portant de clef par id. Appelant réel : modules/material/components/MaterialVerfolgung.jsx:800. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |
| `materialRepository.vorschlagEntscheiden` | 4 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Appelant lu (:111) : décision sur un Vorschlag, deux statuts (accepter / ablehner avec frage()), et `vorschlag: v` est l'objet entier : eingabe.vorschlag ne se désigne pas par une valeur d'écran. Appelant réel : modules/material/components/MaterialVorschlaege.jsx:111. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |
| `notationRepository.bewertungHinzufuegen` | 4 | iv | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] les trois boutons de la rangée de personne partagent la même ancre notation.notation.bewertung-hinzufuegen (StellungnahmeBereich.jsx:951) sans data-wert=quelle ; leur libellé/title est quelleLabel(quelle) (« LN verspätet abgegeben ») et leur delta (-3, -2, -2) ne distingue pas tankbeleg_fehlt de dokument_verspaetung (logic.js:94). eingabe.quelle (ln_verspaetung / tankbeleg_fehlt) ne peut donc pas viser le bon bouton. | [data-notation-key="${eingabe.mitarbeiterId}"] [data-anker="notation.notation.bewertung-hinzufuegen"][data-wert="${eingabe.quelle}"]. Côté app : data-wert={a.quelle} l.951. |
| `notationRepository.bewertungZuruecknehmen` | 3 | v | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] aucun appelant d'écran : seul durchfuehrung/repository.js:118 (nimmNoteZurueck, appelé en cascade quand un constat négatif est retiré, best-effort, l.114-121). | Aucune : le geste d'écran est le retrait du constat de la Durchführung (déjà couvert par rezepte/durchfuehrung-*). |
| `notationRepository.ereignisEntscheiden` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « {id de la proposition rendue par puenktlichkeitBuchen} » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran notation, boutons notation.notation.ereignis-entscheiden[data-wert] (StellungnahmeBereich.jsx:586-589) ; la proposition naît de puenktlichkeitBuchen, id fabriqué au geste précédent. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `notationRepository.regelnSpeichern` | 4 | iv | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] le panneau « Bewertungsregeln » (RegelnPanel, StellungnahmeBereich.jsx:174) a ses champs numériques sans ancre, identifiés par le seul libellé de la source (tt(quelleLabel(q)), l.209-211) ; eingabe.deltas est une table {quelle: valeur} (ici {ln_verspaetung:-4}) : la clef n'est pas un libellé et la table peut contenir n'importe quelle source. | ⚙ Bewertungsregeln ; pour chaque delta, fuelle le champ de la source (il faudrait data-wert={q} sur l.211) ; button.btn-prim « Speichern » (l.243). Côté app : data-anker="notation.notation.regel-delta" data-wert={q}. |
| `notationRepository.stellungnahmeAntworten` | 4 | iv | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] le formulaire de réponse est ancré (notation.notation.stellungnahme-antworten, StellungnahmeBereich.jsx:419 ; textarea aria-label « Antwort des Mitarbeiters » l.411) mais la ligne de PERSONNE (SchuldZeile, l.322) ne porte ni clef ni data-ma ; seul son nom la distingue, or eingabe.name manque à 2 variantes ok (veraltet, ohne-m2 : eingabeKeys id,mitarbeiterId,text,sprache,wer…). | [data-notation-key="${eingabe.id}"] .st-schuld[data-ma="${eingabe.mitarbeiterId}"] button « Antwort erfassen » ; fuelle textarea[aria-label="Antwort des Mitarbeiters"] ${eingabe.text} ; [data-anker="notation.notation.stellungnahme-antworten"]. Côté app : data-ma={maId} sur la SchuldZeile. |
| `notificationsRepository.zurueckziehen` | 0 | v | schirmHints du dossier : « aucun écran : la porte est appelée par les modules émetteurs (Wochenplan, Durchführung, Fahrgemeinschaft…) quand le fait est réglé ». Appelée aussi comme effet de bord du relais « antworten » (NotificationBell.jsx:191, juste après sende) — jamais une action autonome avec son propre bouton. |  |
| `planungRepository.writeIndex` | 6 | iii (gabarit écarté) | gabarit de S2 refusé : la variante import-kw49 serait rejouée comme une copie de semaine (« Woche kopieren », App.jsx:10873), une autre écriture que celle du geste | `pour les variantes « copie de semaine » (tags) seulement : {"geh":"plan"},{"klick":"button.btn-ghost:has-text(\"Woche kopieren → +7 Tage\")"} (App.jsx:10873, 2641-2690, 2259-2266). Pour la variante import-kw49, le chemin réel est l'import Excel/Dispo (App.jsx:2779 ou 2895), sans pas d'upload dans schritte.mjs.` |
| `projekteRepository.aendern` | 4 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : KastenAuftrag.jsx:188-215 : modification de l'Auftrag (vorlage, patch) par plusieurs boutons de choix ; `patch` est un objet : aucun bouton unique ne l'écrit. Appelant réel : modules/einsatzsteuerung/components/KastenAuftrag.jsx:188. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |

| `projekteRepository.nachtragErfassen` | 4 | ii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : ProjekteBereich.jsx:1013 : bouton « Nachtrag erfassen » (data-anker=projekte.nachtrag-erfassen) sur une CARTE de candidat (k.ref, typ, betreff, menge, betrag) calculée par la machine ; eingabe porte un projektId de remplacement et ne désigne pas la carte du candidat. Appelant réel : modules/projekte/components/ProjekteBereich.jsx:341 (erfassen). Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel). |  |
| `projekteRepository.varianteAnnehmen` | 2 | ii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : MachbarkeitPanel.jsx:393 : acceptation d'une variante dans la liste data-anker=machbarkeit.varianten ; la carte d'une variante n'a pas été relue pour une clef, et projektId/varianteId sont des phrases de remplacement. Appelant réel : modules/projekte/components/MachbarkeitPanel.jsx:393. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel). |  |
| `projekteRepository.varianteSpeichern` | 3 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : MachbarkeitPanel.jsx:222 : enregistrement d'une variante (option, grund, ergebnis, Schnappschuss de l'Auftrag lu du `lauf`) — l'objet est calculé par le moteur, pas saisi ; la ligne data-anker=machbarkeit.variante.speichern est unique mais son ergebnis ne vient pas de l'eingabe. Appelant réel : modules/projekte/components/MachbarkeitPanel.jsx:222. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |
| `rueckRepository.erfassen` | 4 | vi | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] chemin ancré et complet : .ub-row (UnbestaetigtBoard.jsx:601) › einsatzleiter-unbest-rueckmeldung-erfassen (l.690) › waehle quelle (l.710) › textarea aria-label Grund (l.721) › button « Ganze Woche bestätigt » (l.736) ; les 7 gestes réels portent TOUS umfang=woche, antwort=bestaetigt, quelle=whatsapp (mesuré). Mais la semaine affichée est l'état global WeekPicker (App.jsx:3402, `week` passé au Board l.72) ; l'eingabe porte rueck.tag « 30.11-06.12.26 » (la semaine SUIVANT le 29.11) et rien ne règle la semaine : le geste pourrait écrire pour une autre semaine ou ne pas trouver la personne (règle 5 quater). Le bouton dépend en outre de (umfang, antwort), non interpolables (texte « Ganze Woche bestätigt »). | Régler la semaine sur ${eingabe.rueck.tag} ; .ub-row:has(.ub-name b:text-is("${eingabe.rueck.name}")) [data-anker="einsatzleiter-unbest-rueckmeldung-erfassen"] ; waehle .ub-erf-q .jw-knopf wert ${eingabe.rueck.quelle} ; fuelle textarea[aria-label="Grund"] ${eingabe.rueck.grund} ; button.bst-ok « Ganze Woche bestätigt ». Côté app : data-wert=umfang\|antwort sur les 4 boutons. |
| `sonstigeAntraegeRepository.antragLoeschen` | 3 | v | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Aucun appelant d'écran : seul le wrapper de hook (antraege/hooks.js:45) ; aucun composant n'appelle sa.antragLoeschen (la suppression d'un Antrag n'a pas de bouton ; la ligne du Papierkorb ne fait que RESTAURER, SonstigeAntraegeBereich.jsx:323-351). |  |
| `sonstigeAntraegeRepository.antragWiederherstellen` | 2 | iv | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Appelant : PapierkorbKarte (SonstigeAntraegeBereich.jsx:323-352, bouton « ↩ Wiederherstellen » après Grund Pflicht) ; la ligne est un div.kf-item.grau SANS id ni data-anker (:337) : seuls le type et le nom de la personne s'y lisent, jamais l'id du geste (« vt2609-av-m03-vorschuss-papierkorb »). | ligne du Papierkorb de l'Antrag ${eingabe.id} (data-id/anker à poser sur .kf-item.grau) -> textarea $eingabe.grund -> bouton Wiederherstellen |
| `statistikRepository.eigeneKostenLoeschen` | 2 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 planung et statistik. l'écran fabrique l'id ; les lignes (:1778, :1801) ne sérialisent pas k.id. | data-id sur la ligne (ANC) et l'id lu après la saisie (K4). |
| `statistikRepository.eigeneKostenWiederherstellen` | 1 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 planung et statistik. l'écran fabrique l'id ; les lignes (:1778, :1801) ne sérialisent pas k.id. | data-id sur la ligne (ANC) et l'id lu après la saisie (K4). |
| `statistikRepository.zuordnungenEntscheiden` | 2 | iv | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 planung et statistik. « Alle ablehnen » agit sur toutes les positions ouvertes (:599) ; cases sans id (:679). |  |
| `statistikRepository.zuordnungSetzen` | 3 | iv | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 planung et statistik. carte sans kp.id (StatistikBereich.jsx:673), chemin selon le statut visé. |  |
| `unterkunftEntscheidungRepository.entscheidungZuruecknehmen` | 1 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la décision posée par entscheidungFesthalten> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Entscheidung, fall.zuruecknehmen (UnterkunftEntscheidung.jsx:963) ; fiche sans clef (l.285). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftEntscheidungRepository.kandidatEntfernen` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du candidat posé par kandidatHinzufuegen> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Entscheidung, « Kandidat entfernen » (UnterkunftEntscheidung.jsx:919) ; fiche sans clef (l.285). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftRepository.aendern` | 3 | iii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] le patch change de forme selon la variante (kostenMonat 720, kontakt « Hausverwaltung… », notiz « VT2609-CAS-A », kostenMonat 777) : chaque champ est un autre input du formulaire (UnterkunftHaeuser.jsx:135 kostenMonat…) et la carte Haus n'a pas de clef (l.438). De plus un bail vivant verrouille kostenMonat (hausAenderungPatch vertragGesperrt, l.353 ; ancre unterkunft.haeuser.aendern.vertrag-gesperrt l.140) : le geste « kostenMonat 720 » sur vt2609-uk-03 se joue peut-être comme « Nichts geändert » — défaut possible du Drehbuch à vérifier à l'écran. | Une recette PAR CHAMP du patch (kostenMonat, kontakt, notiz) sur [data-anker="unterkunft.haeuser.karte"][data-id="${eingabe.id}"] [data-anker="unterkunft.haeuser.karte.aendern"] puis unterkunft.haeuser.aendern.speichern (l.750). |
| `unterkunftRepository.belegungAendern` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la Belegung de m09 dans vt2609-uk-01> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Häuser, période d'une Belegung (belegungId de remplacement). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftRepository.belegungWiederOeffnen` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la Belegung de m11 close par freigeben> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Häuser, réouverture d'une Belegung close (belegungId de remplacement). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftRepository.loeschen` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la fiche VT2609-U05 créée par anlegen> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Häuser, bouton unterkunft.haeuser.karte.loeschen (UnterkunftHaeuser.jsx:705) ; la fiche à supprimer est créée par le geste précédent (anlegen) et son id n'existe pas avant. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftRepository.nachfassBestaetigen` | 4 | ii+iv | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] belegungId = « <id d'une Belegung fällig dans vt2609-uk-01> » (remplacement) ET, repris du 15.10 non relu : le bouton unterkunft.uebersicht.nachfassen.geste est FIXE dans un .map(z) sans id (UnterkunftUebersicht.jsx:773-776). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. Côté app : data-id={z.id} sur le bouton. |
| `unterkunftRepository.tagSetzen` | 3 | iv | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe {maId:null, name, datum, unterkunftId} : le choix manuel du logement se fait dans la cellule jour × personne du plan (App.jsx:10850-10930, JosanWahl du menu « setzen manuel ») ; ni la cellule ni la ligne ne portent d'ancre jour/personne, la semaine est l'état global WeekPicker (App.jsx:3402) ; maId est null. | Régler la semaine, viser la cellule de ${eingabe.name} au ${eingabe.datum}, waehle le logement ${eingabe.unterkunftId}. |
| `unterkunftVertragRepository.aendern` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du contrat de vt2609-uk-03, posé par unterkunftVertragRepository.anlegen> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Verträge, modification du bail (patch.betrag). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftZuordnungRepository.aendern` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la Zuordnung B02 de vt2609-uk-01> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Zuordnungen (UnterkunftZuordnungen.jsx), correction du réel (patch.tatsaechlich). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `verwaltungRepository.dokumentAnfordern` | 4 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : VerwaltungBereich.jsx:176-205 : le bouton `data-anker=verwaltung.dokument-anfordern` est un composant rendu dans CHAQUE rangée des radars, la même ancre partout, ses props (maId, typId, dokumentId) ne sortent pas en attribut DOM ; frage() avec champ facultatif « Grund / Hinweis ». eingabe porte typId/dokumentId de remplacement. Appelant réel : modules/verwaltung/components/VerwaltungBereich.jsx:198. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `verwaltungRepository.dokumentLoeschen` | 5 | ii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : VerwaltungBereich.jsx:1376 : la corbeille 🗑 porte bien data-verwaltung-key={d.id}, puis frage() avec motif ; mais la liste ne montre que les pièces du Mitarbeiter choisi par verwaltung.ma-wahl, et eingabe ne porte NI nom NI maId : seulement `{dokument:m15/<type>}`. Sans le Mitarbeiter, le sélecteur n'est pas atteignable. Appelant réel : modules/verwaltung/components/VerwaltungBereich.jsx:1174 (loeschen) et :2649. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel). |  |
| `verwaltungRepository.dokumentSpeichern` | 5 | ii+iii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : VerwaltungBereich.jsx:1320-1349 (et :2553) : formulaire « Dokument neu » (data-anker=verwaltung.dokument-neu / dokument-speichern) à plusieurs champs dont le fichier (fname, chargement) ; typId est un id de remplacement et le Mitarbeiter se choisit en amont par verwaltung.ma-wahl, absent de l'eingabe (mitarbeiterId seul). Appelant réel : modules/verwaltung/components/VerwaltungBereich.jsx:1145. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe). |  |
| `verwaltungRepository.dokumentTypPflichtUmschalten` | 4 | ii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : VerwaltungBereich.jsx:894 : le bouton (data-anker=verwaltung.verwaltung.dokument-typ-pflicht-umschalten) est dans la ligne dont la cellule porte data-testid=dokumenttyp-stufen-<t.id> : sélecteur possible par `tr:has([data-testid=…])`, mais eingabe.id vaut `{typ:<libellé>}` (prose). Appelant réel : modules/verwaltung/components/VerwaltungBereich.jsx:710. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel). |  |
| `verwaltungRepository.einsatzFreigabeAnfordern` | 4 | v | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : abwesenheit/wirkung.js:87 : effet de la décision sur une Abwesenheit, déclenché par la logique d'absence, pas par un bouton propre. Appelant réel : modules/abwesenheit/wirkung.js:87. Cause : (v) aucun appelant à l'écran pour le profil du geste (effet automatique, hook, runner ou panneau caché). |  |
| `verwaltungRepository.einsatzFreigabeZurueckziehen` | 1 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : AbwesenheitenView.jsx:169 : retrait d'une demande de libération, carte désignée par antragId (id de remplacement) ; le bouton n'a pas été relu pour une ancre. Appelant réel : modules/abwesenheit/components/AbwesenheitenView.jsx:169. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `verwaltungRepository.kostenLoeschen` | 2 | ii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : VerwaltungBereich.jsx:2402 : corbeille 🗑 data-verwaltung-key={p.id} dans l'onglet Kosten, puis frage() avec motif ; eingabe.id = `{kosten:<libellé>}` (prose) : la clef réelle ne s'atteint pas par le texte. Appelant réel : modules/verwaltung/components/VerwaltungBereich.jsx:2249. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel). |  |
| `verwaltungRepository.urlaubJahrUebernehmen` | 4 | v | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : VerwaltungBereich.jsx:1866 : appel dans un effet à l'ouverture de la fiche congés (marque maId:année), sans clic ; la porte part au montage. Appelant réel : modules/verwaltung/components/VerwaltungBereich.jsx:1866 (effet). Cause : (v) aucun appelant à l'écran pour le profil du geste (effet automatique, hook, runner ou panneau caché). |  |
| `verwaltungRepository.urlaubSpeichern` | 4 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : VerwaltungBereich.jsx:2086-2125 : la ligne <tr key={m.id}> du compte de congés n'expose ni data-ma ni clef (seul le nom, cellule 🏖 <nom>) ; eingabe ne porte que maId (m15) : le nom que l'écran montre manque. Appelant réel : modules/verwaltung/components/VerwaltungBereich.jsx:1896. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `zeitbefundRepository.abwesenheitZuruecknehmen` | 1 | iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Seul bouton : ze-ruecknahme « Letzten Schritt zurücknehmen » (Zeiterfassung.jsx:1055-1062, :682-691), qui défait le DERNIER pas posé DANS CETTE SESSION d'écran (pile ruecknahmen, merkeRuecknahme) : l'objet n'est pas choisissable, et la pile est vide si le geste aller n'a pas été joué dans la même session ; jouer l'aller d'abord ajouterait une écriture que ce geste ne demande pas. | klick ze-ruecknahme -- seulement si l'aller est joué dans la même session (rueckweg) |
| `zeitbefundRepository.durchfuehrungSetzen` | 4 | iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Deux chemins selon status : durchgefuehrt = un seul waehle ze-durch-wahl (:1257), nicht_durchgefuehrt = deux écritures (le changement d'état écrit déjà avec grundId vide, puis ze-durch-grund :1265 réécrit), et grundId vaut null/absent dans 3 variantes ok (« exige des valeurs » si le gabarit le cite). | waehle ze-durch-wahl $eingabe.status (+ waehle ze-durch-grund $eingabe.grundId pour nicht_durchgefuehrt) -- deux familles |
| `zeitbefundRepository.kastenNachPlanZuruecknehmen` | 2 | iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Seul bouton : ze-ruecknahme « Letzten Schritt zurücknehmen » (Zeiterfassung.jsx:1055-1062, :682-691), qui défait le DERNIER pas posé DANS CETTE SESSION d'écran (pile ruecknahmen, merkeRuecknahme) : l'objet n'est pas choisissable, et la pile est vide si le geste aller n'a pas été joué dans la même session ; jouer l'aller d'abord ajouterait une écriture que ce geste ne demande pas. | klick ze-ruecknahme -- seulement si l'aller est joué dans la même session (rueckweg) |
| `zeitbefundRepository.qualifizieren` | 2 | iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Chemin : Zeiterfassung.jsx ze-praesenz-wahl (:1213) puis, pour « abwesend », champ ze-praesenz-grund (:1225) dont la porte n'est appelée qu'au BLUR du champ (onBlur, :1228-1232), pas par un clic ; et les deux variantes ok divergent (abwesend + motif / anwesend sans motif : le champ n'existe pas pour la seconde) : un gabarit unique échouerait sur l'une des deux. | waehle ze-praesenz-wahl $eingabe.status ; si abwesend fuelle ze-praesenz-grund puis blur (taste Tab) -- deux gabarits par status |
| `zeitbefundRepository.qualifizierungZuruecknehmen` | 2 | iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Seul bouton : ze-ruecknahme « Letzten Schritt zurücknehmen » (Zeiterfassung.jsx:1055-1062, :682-691), qui défait le DERNIER pas posé DANS CETTE SESSION d'écran (pile ruecknahmen, merkeRuecknahme) : l'objet n'est pas choisissable, et la pile est vide si le geste aller n'a pas été joué dans la même session ; jouer l'aller d'abord ajouterait une écriture que ce geste ne demande pas. | klick ze-ruecknahme -- seulement si l'aller est joué dans la même session (rueckweg) |
| `anschlaegeRepository.alsGelesen` | 3 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran (id de l'Aushang rendu par erstellen) ; appelant anschlaege/hooks.js:195-246. | ligne de l'Aushang data-id=${eingabe.id} -> bouton (alsGelesen) |
| `befundRepository.aufgabeVerknuepfen` | 2 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran (id du Befund posé par befundAnlegen) ; appelant statistik/components/Wirtschaft.jsx:706/733 (ligne par b.id). | ligne du Befund ${eingabe.id} -> bouton (aufgabeVerknuepfen) |
| `bueroRepository.wiederherstellen` | 1 | ii+iv | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran ; appelant lohn/components/BueroTab.jsx:715-841 (ligne par e.id, boutons sans data-id). | ligne du Büro-Eintrag ${eingabe.id} -> bouton (wiederherstellen) |
| `dateienRepository.fotoHinzufuegen` | 3 | iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : BaustellenPostfach.jsx:493 (et KontrolleErfassung.jsx:206) : ajout d'une photo par chargement d'un fichier (saveFile, fileId tiré au hasard) — un pas `lade` et un fileId qui ne se reconstruit pas. Appelant réel : modules/dateien/components/BaustellenPostfach.jsx:493. Cause : (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `distanzRepository.adresseGeaendert` | 4 | iii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 distanz. effet de bord de la saisie d'adresse (App.jsx:8779, :18536, sous jeton). |  |
| `dokumentAblage.entwurfAnlegen` | 0 | v | seules les graines de démo l appellent (dokumente.demodata.js:69,122 ; kontrolle.demodata.js:40) ; le bouton LNW appelle nachfuehren (LnwTab.jsx:321-325) |  |
| `dokumentAblage.exportieren` | 3 | iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : dokument.pdf (DokumentAnsicht.jsx:1119-1123) est « PDF herunterladen » (herunterladenGeste, qui n'écrit rien) dès que l'hôte donne onHerunterladen, et « PDF erzeugen » (exportieren, :674) seulement sans lui : les deux hôtes du Datencenter/Postfach (PhaseCSchirme.jsx:867-871, :1014-1016) donnent les deux ; l'hôte KontrolleVorbereiten (:542) est un autre écran. Chemin unique introuvable. |  |
| `dokumentAblage.geteilt` | 3 | vi | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Appelée par teilenGeste (PhaseCSchirme.jsx:640-667) seulement quand pdfTeilen rend art === "geteilt" (API de partage native de l'appareil) ; en navigateur sans partage natif la branche « nicht_moeglich » ouvre WhatsApp sans écrire : l'écriture dépend de l'appareil, pas du clic. |  |
| `dokumentAblage.heruntergeladen` | 5 | v | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Aucun appelant d'écran : herunterladenGeste (PhaseCSchirme.jsx:604-611) fabrique et descend le PDF mais n'appelle jamais dokumentAblage.heruntergeladen ; la porte n'a pas de bouton. |  |
| `dokumentAblage.speichern` | 0 | v | aucun appelant écran ; « Entwurf speichern » passe par nachfuehren (PhaseCSchirme.jsx:332) |  |
| `dokumentationRepository.archivMitBelegen` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [15.10 repris, 07.11 non reverifié] gabarit de S2 retiré après renvoi, à bon droit : la période de l'écran (art « tag » par défaut) doit être réglée sur celle du geste ; l'eingabe cite des pièces (anlagen dateiId file-mat-001…) sans valeur d'écran. | Écran material › dokumentation, régler la période avant d'archiver. |
| `dokumentkatalogRepository.katalogBeobachten` | 3 | iv | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. le katalog est le résultat de « Nachweis-Paket vorbereiten » (DatencenterNachweisPaket.jsx:85), qui demande Kasten/Von/Bis absents du geste. |  |
| `dokumentregisterRepository.ablegen` | 3 | v | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Même constat que ficheZuruecknehmen : seuls banc/aufrufer et kontrollen.mjs:2025 l'appellent ; aucun appelant JSX trouvé. Appelant réel : (banc seulement : lauf4/kontrollen.mjs:2025). Cause : (v) aucun appelant à l'écran pour le profil du geste (effet automatique, hook, runner ou panneau caché). |  |
| `dokumentregisterRepository.ablegenViele` | 0 | v | Alias vérifié : SEUL appelant = registerSaat.js:188, un pipeline de semis automatique (registerSaat, relancé par registerNachfuehrung), aucun composant .jsx dans la chaîne — confirme « semis automatique ». |  |
| `dokumentregisterZeigerRepository.vorschlagBestaetigen` | 3 | iv | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. <li data-anker="datencenter.vorschlag"> ne sérialise pas zeiger.id (DatencenterSituationen.jsx:142). | data-id={v.zeiger.id} (ANC). |
| `dokumentregisterZeigerRepository.zeigerSetzenViele` | 0 | v | Seul appelant : src/modules/datencenter/registerSaat.js:195 (semis automatique du registre, relancé par registerNachfuehrung quand une source est écrite) — aucun bouton. |  |
| `dossierRepository.abgleichen` | 4 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <le monde mesuré de la file (menueWelt de la Lage) au 29.11> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran lage ; eingabe.welt est « le monde mesuré de la file (menueWelt de la Lage) » : un objet calculé, pas une saisie. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `dossierRepository.aufschieben` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du dossier du fait beleg_fehlt:VT2609-B04> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran lage, DossierSchirm (repris du 15.10). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `dossierRepository.entscheiden` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du dossier du fait beleg_fehlt:VT2609-B04> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran lage, DossierSchirm (data-geste="entscheiden", repris du 15.10). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `dossierRepository.ketteVermerken` | 4 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du dossier du fait beleg_fehlt:VT2609-B04> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran lage, DossierSchirm (data-geste="kette", repris du 15.10). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `dossierRepository.loesungBestaetigen` | 4 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du dossier du fait beleg_fehlt:VT2609-B04> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran lage, DossierSchirm (data-geste="loesung", repris du 15.10). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `entscheidungRepository.wirkungErfassen` | 4 | iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : WirtschaftCockpit.jsx:968 : saisie en deux prompts (kosten, erlös) avec zahlAus, puis wirkungErfassen(e.id, …) : deux boîtes de saisie séquentielles sur une carte e.id sans clef lue. Appelant réel : modules/statistik/components/WirtschaftCockpit.jsx:968. Cause : (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `fahrgemeinschaftRepository.einsteigen` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29 (m01), créée par anlegen} » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran fahrgemeinschaft, ajout d'un passager à la Fahrt manuelle créée par anlegen. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `fgProblemRepository.melden` | 3 | ii+v | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : FgVorschlaege.jsx:153 : appels `Promise.allSettled` en arrière-plan à la fin d'un calcul de Vorschläge (typ adresse_pruefen, option still) ; et :485 pour les autres : un effet de fin d'analyse, pas un clic. Appelant réel : modules/fahrgemeinschaft/components/FgVorschlaege.jsx:153. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (v) aucun appelant à l'écran pour le profil du geste (effet automatique, hook, runner ou panneau caché). |  |
| `fuhrparkRepository.fahrzeugDokumentAnlegen` | 4 | vi | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 fuhrpark. fichier à charger (input type=file caché, :1165). |  |
| `fuhrparkRepository.protokollAnlegen` | 4 | vi | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 fuhrpark. signature au téléphone (:1322), unterschriftId non saisi. |  |
| `kettenRepository.schrittAusfuehren` | 3 | iv+ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Le geste ne porte que ketteId (« abwesenheit:<woche>_<bloc>_<pi>_<jour>:<nom> », composé, jamais rendu tel quel : aucun data-id/data-anker sur la cellule ni sur le dossier) ; l'hôte ne s'ouvre que par kette.oeffnen sur la cellule d'absence (src/legacy/App.jsx:10845, onClick setErsatzKette({bi,pi,d})), sans eingabe.kontext (baustelle/abwesender) pour viser la cellule, comme le fait tor-kettenRepository-vorbereiten ; et le dossier doit exister (vorbereiten d'abord, ErsatzKetteHost.jsx:171-188). Viser la première cellule d'absence visible serait deviner. | klick td:has([data-anker=kette.oeffnen]):has-text(${eingabe.kontext.abwesender}) [data-anker=kette.oeffnen] (nav) ; warte kette.vorschau ; klick kette.start \| kette.schritt-${schritt} bouton \| KetteSteuerung kette.abbrechen -> kette.abbrechen-grund fuelle -> kette.abbrechen-bestaetigen, si eingabe portait kontext |
| `kettenRepository.schrittWiederholen` | 0 | v | VÉRIFIÉ dans la source (pas seulement rapporté par le dossier) : ErsatzVorbereiten.jsx:249-253, le bouton affiché « Wiederholen » (quand stand==="fehlgeschlagen"\|\|"blockiert") appelle onSchrittAusfuehren(s.code), PAS kettenRepository.schrittWiederholen — c'est juste le mot affiché par kettenRepository.schrittAusfuehren rejoué. Aucun appelant de schrittWiederholen dans tout src/ (grep). |  |
| `kettenRepository.starten` | 3 | iv+ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Le geste ne porte que ketteId (« abwesenheit:<woche>_<bloc>_<pi>_<jour>:<nom> », composé, jamais rendu tel quel : aucun data-id/data-anker sur la cellule ni sur le dossier) ; l'hôte ne s'ouvre que par kette.oeffnen sur la cellule d'absence (src/legacy/App.jsx:10845, onClick setErsatzKette({bi,pi,d})), sans eingabe.kontext (baustelle/abwesender) pour viser la cellule, comme le fait tor-kettenRepository-vorbereiten ; et le dossier doit exister (vorbereiten d'abord, ErsatzKetteHost.jsx:171-188). Viser la première cellule d'absence visible serait deviner. | klick td:has([data-anker=kette.oeffnen]):has-text(${eingabe.kontext.abwesender}) [data-anker=kette.oeffnen] (nav) ; warte kette.vorschau ; klick kette.start \| kette.schritt-${schritt} bouton \| KetteSteuerung kette.abbrechen -> kette.abbrechen-grund fuelle -> kette.abbrechen-bestaetigen, si eingabe portait kontext |
| `kraftstoffRepository.belegErgaenzen` | 2 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Appelant MeineAnfragen.jsx:550 <BelegNachreichen> : même famille que belegEinreichen (chargement d'un fichier, carte sans clef). Appelant réel : modules/kraftstoff/components/MeineAnfragen.jsx:550. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `lehrenRepository.lehreWiederoeffnen` | 3 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. id réel et data-lehre au DOM ; la section n'existe qu'un LN choisi (LnwTab.jsx:509), le geste ne dit pas lequel. | clef du LN à choisir (K4), puis [data-anker="erfahrung.lehre-schliessen"][data-lehre="${eingabe.id}"], motif, bestaetige. |
| `lohnKlaerungRepository.antworten` | 3 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran ; appelant DurchfuehrungBoard.jsx:462. | ligne du cas ${eingabe.id} dans le DurchfuehrungBoard -> champ réponse $eingabe.antwort -> envoyer |
| `lohnKlaerungRepository.freigeben` | 3 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran ; appelant KlaerungTab.jsx:457. | ligne du cas ${eingabe.id} -> bouton Freigeben |
| `materialRepository.rueckgabeEinreichen` | 3 | ii+vi | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Appelant lu (:553) : retour avec photo OBLIGATOIRE (saveFile, id de fichier tiré au hasard) — un pas `lade` et un fotoId qui ne se reconstruit pas. Appelant réel : modules/material/components/MaterialMaBereich.jsx:553. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (vi) autre, nommé dans la note. |  |
| `materialRepository.verbrauchBuchen` | 2 | ii+vi | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Appelant : src/legacy/App.jsx:15810 (onVerbrauchBuchen) ; fichier à jeton, aucune ligne n'a été changée ni lue plus loin. Le formulaire réel est dans le composant enfant du legacy. Appelant réel : legacy/App.jsx:15810. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (vi) autre, nommé dans la note. |  |
| `notationRepository.stellungnahmeSpeichern` | 3 | iii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] le formulaire (Formular, StellungnahmeBereich.jsx:68) demande Baustelle, Betreff, Beschreibung puis les personnes une à une dans une JosanWahl ; eingabe.verursacher est un tableau de longueur variable (2 pour m01+m02, 1 pour m06 ou m13) que le DSL ne sait pas parcourir, et les choix sont des ids (m01) quand la liste affiche des noms. | ＋ Erfassen (.koo-sec-btn) ; fuelle .st-formular input[list=st-baustellen] ${eingabe.baustelle} ; Betreff ${eingabe.betreff} ; Beschreibung ${eingabe.text} ; waehle .st-verursacher .jw-knopf wert ${eingabe.verursacher.0} puis .1 (variante à 2 personnes seulement) ; button.btn-prim « Speichern ». Demande côté DSL : une boucle sur un tableau. |
| `notificationsRepository.sendeAlle` | 0 | v | Appelée seulement par des effets/sentinelles internes (Waechter, repositories chat/material/unterkunft/fuhrpark/kraftstoff/abwesenheit/koordination/anschlaege, ketten) — aucun profil ne la déclenche par un clic ; grep -rn "notificationsRepository.sendeAlle(" src confirme aucun handler UI. Le dossier K4 le dit déjà (schirmHints: "aucun écran"). | `aucune : pas de chemin UI à écrire tant que ces sentinelles ne sont pas, elles-mêmes, déclenchées par un geste utilisateur dans le Drehbuch.` |
| `notificationsRepository.zurueckziehenAlle` | 0 | v | Même constat que sendeAlle : appelée par des modules émetteurs (material/verwaltung/chat/diagnose repositories) en réaction à leurs propres écritures, jamais par un clic direct. grep -rn "notificationsRepository.zurueckziehenAlle(" src confirme ; schirmHints K4 : "aucun écran". |  |
| `planungRepository.vormerkenWeek` | 5 | v | App.jsx:2356-2379 : vormerkenWeek n'est appelée QUE par 'pagehide' et 'visibilitychange'(hidden) — au démontage (navigation interne), c'est l'écriture ordinaire (writeWeekZusammengefuehrt) qui part, explicitement PAS vormerken (commentaire ligne 2367 : "Au démontage, la page vit encore : l'écriture ordinaire suffit"). Aucun pas du vocabulaire (geh/klick/…) ne simule la fermeture ou le rechargement réel de la page. |  |
| `rueckRepository.abwesenheitAbgleichen` | 0 | v | src/legacy/App.jsx:7552-7566 : useEffect (dépendances week.tag/best.statusMap/abs/verf/nurLesen), déclenché à la LECTURE du planning (ouverture/rafraîchissement de l'écran plan), jamais par un clic. Aucun bouton n'existe. schreibt() (schritte.mjs:118-122) exige un pas klick-sans-nav/fuelle/waehle/lade/zeichne/taste/bestaetige pour qu'un geste soit jouable : « arriver sur l'écran » n'en est pas un, et il n'y en a pas d'autre à poser. |  |
| `unterkunftEntscheidungRepository.entscheidungFesthalten` | 2 | i | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] reprise de la raison MESURÉE de CET (PAQUET-II-III-I.md:246) : « clef absente d'une variante ok : daten, akteur manque à 2026-12-11\|unterkunft\|unterkunft-entscheidung\|team-B08#woche3 » ; en outre la porte écrit von/bis depuis la fiche affichée (d.tageInFolge, UnterkunftEntscheidung.jsx) et la fiche (article.uke-fall l.285) n'a pas de clef. | […uke-fall:has(.uke-fall-wer:text-is("${eingabe.daten.mitarbeiterName}")):has(.uke-fall-wo:text-is("${eingabe.daten.baustelle}"))] wahl.${eingabe.daten.wahl} (l.927), champs angebot.* (l.679-749), fall.festhalten (l.936) ; exige que la variante 12-11 porte aussi daten. |
| `unterkunftRepository.belegen` | 3 | iii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] trois chemins pour la même porte : le formulaire « einquartieren » de la carte Haus (UnterkunftHaeuser.jsx:657, speichern l.783, carte sans clef l.438), SaatPanel.jsx:174 (belegen(haus.id, saatBelegung…)) et befehle.metier.js:176 ; les hints du dossier citent aussi ma/profil et fahrgemeinschaft. Aucun ne se déduit de l'eingabe sans choisir. | Écran unterkunft › Häuser, carte ${eingabe.id}, karte.einquartieren, champs belegung.{name,von,bis,bett}, belegen.speichern (l.783). |
| `unterkunftRepository.zahlungErfassen` | 3 | iv | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id = « vt2609-uk-03 » EST un id réel, mais la carte Haus n'en porte aucun : <div key={u.id} className="uk-karte" data-anker="unterkunft.haeuser.karte"> (UnterkunftHaeuser.jsx:438) sans data-id ; le nom du Haus n'est pas dans l'eingabe. Le reste du chemin est ancré (karte.zahlung l.667, zahlung.speichern l.821) mais le formulaire (mois, montant, ZahlFeld l.816) n'a pas d'ancre de champ. | [data-anker="unterkunft.haeuser.karte"][data-id="${eingabe.id}"] [data-anker="unterkunft.haeuser.karte.zahlung"] ; fuelle le montant ${eingabe.zahlung.betrag} ; choisir le mois ${eingabe.zahlung.monat} ; [data-anker="unterkunft.haeuser.zahlung.speichern"]. Côté app : data-id={u.id} sur .uk-karte l.438. |
| `unterkunftZahlungRepository.erfassen` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « uz:<id du contrat de vt2609-uk-03, posé par unterkunftVertragRepository.anlegen>:2026-11 » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Verträge, versement sur échéance. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftZahlungRepository.planen` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du contrat de vt2609-uk-03, posé par unterkunftVertragRepository.anlegen> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Verträge, planification (daten.vertragId). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftZahlungRepository.planErzeugen` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du contrat de vt2609-uk-03, posé par unterkunftVertragRepository.anlegen> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Verträge, génération du plan (vertragId). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `verwaltungRepository.medizinischOeffnen` | 3 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : VerwaltungBereich.jsx:2497-2499 : « 🔓 Öffnen (protokolliert) » sur une carte de document médical dont le nom (d.maName/typName) se lit à l'écran ; eingabe ne porte que dokumentId de remplacement ; le bouton n'a pas été trouvé portant d'ancre par id. Appelant réel : modules/verwaltung/components/VerwaltungBereich.jsx:2499. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `zeitbefundRepository.kastenNachPlan` | 2 | iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Bouton ze-nach-plan par Kasten (Zeiterfassung.jsx:982) : la liste eintraege est celle de TOUTES les lignes du Kasten calculée par l'écran (:597), pas un choix du geste ; rien ne garantit qu'elle soit égale à eingabe.eintraege (deux personnes dans le geste). | [ze-kasten du jour ${eingabe.eintraege.0.ort.d}.] ze-nach-plan |
| `kraftstoffRepository.tuevAbweisen` | 3 | v | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : KraftstoffAnfrage.jsx:431 : appel dans un useEffect du parcours de dépôt (étape ≥ 4, véhicule bloqué par le TÜV) : aucun clic ne l'écrit ; un gabarit devrait rejouer tout l'assistant jusqu'à la sperre. Appelant réel : modules/kraftstoff/components/KraftstoffAnfrage.jsx:431 (effet). Cause : (v) aucun appelant à l'écran pour le profil du geste (effet automatique, hook, runner ou panneau caché). |  |
| `verwaltungRepository.dokumentAblaufMelden` | 0 | v | Effet au chargement de la Verwaltung (VerwaltungBereich.jsx:2850-2853) et au démarrage de l'app (src/legacy/App.jsx:1404, 3681-3683), aucun bouton. |  |
| `woerterbuchRepository.vorschlagen` | 0 | v | exposée seulement par src/modules/smart/hooks.js:30 ; WoerterbuchSchirm ne reçoit que onAnnehmen/onAblehnen (App.jsx:5972-5975) |  |
| `fahrgemeinschaftenRepository.stornoKaskade` | 0 | i+v+vi | Aucun écran propre (schirmHints) : cascade best-effort du statut « Storniert » d'une carte jour du Wochenplan (src/legacy/App.jsx:10797 setDay → 9153-9154 meldeStorno → 8819-8820) ; la carte jour (JosanWahl .k2-in.st-sel sans ancre) se vise par le titre du bloc et le jour, à interpoler ; eingabe ne porte ni le statut à poser ni le Grund Pflicht de la boîte (App.jsx:9126-9141), et ce clic annule une Schicht pour toute l'équipe. | `geh plan (semaine de ${eingabe.datum}) ; { waehle: '<carte jour du bloc « ${eingabe.baustelle} », jour ${eingabe.datum}> .k2-foot .st-sel', text: 'Storniert' } (App.jsx:10797) ; { fuelle: '.frage-box textarea.frage-voll', wert: '${eingabe.grund}' } (App.jsx:9126-9141, mehrzeilig) ; { bestaetige: true }` |
| `notationRepository.bewertungEinmalig` | 0 | v | Seul appelant : la cascade de durchfuehrungRepository.setzen (src/modules/durchfuehrung/repository.js:232, 403) ; hooks.js:50 l'expose mais aucun composant n'appelle no.bewertungEinmalig. Le geste d'écran est celui de durchfuehrung (« Nicht durchgeführt »), pas celui de cette porte. |  |
| `notationRepository.puenktlichkeitBuchen` | 3 | v | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] aucun appelant d'écran : seulement antraege/repository.js:1619 et :1716 (effet d'une décision sur une Abwesenheit/ un check-in), jamais un clic sur l'écran notation. | Aucune : la porte est un effet de bord ; le geste d'écran est la décision d'antrag qui la déclenche. |
| `notationRepository.puenktlichkeitStornieren` | 0 | ii+iv | Porte appelée seulement en cascade de checkinKorrigieren (src/modules/antraege/repository.js:1558, et seulement si l'heure change :1535), depuis antr › CHECK-IN-PROTOKOLL › ↩ Check-in korrigieren (src/modules/antraege/components/SonstigeAntraegeBereich.jsx:364-412, monté :516). Les lignes div.kf-item n'ont ni id ni ancre (:501). eingabe ne porte que refId et akteur : ni l'heure réelle (input datetime-local :395) ni le Grund obligatoire (:397-405), donc le bouton reste désactivé (règle 6). Le hook notation puenktlichkeitStornieren (src/modules/notation/hooks.js:55) n'est appelé par aucun écran. | `schirm antr ; klick [data-checkin="${eingabe.refId}"] button:has-text("Check-in korrigieren") nav ; fuelle [data-checkin="${eingabe.refId}"] input[type="datetime-local"] ${eingabe.amNeu} ; fuelle [data-checkin="${eingabe.refId}"] textarea.ta ${eingabe.grund} ; klick [data-checkin="${eingabe.refId}"] button.bst-ok (attribut data-checkin à poser par l'app sur la ligne :501 ; amNeu et grund à poser par K4)` |
| `kettenRepository.freigeben` | 3 | iv+ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Le geste ne porte que ketteId (« abwesenheit:<woche>_<bloc>_<pi>_<jour>:<nom> », composé, jamais rendu tel quel : aucun data-id/data-anker sur la cellule ni sur le dossier) ; l'hôte ne s'ouvre que par kette.oeffnen sur la cellule d'absence (src/legacy/App.jsx:10845, onClick setErsatzKette({bi,pi,d})), sans eingabe.kontext (baustelle/abwesender) pour viser la cellule, comme le fait tor-kettenRepository-vorbereiten ; et le dossier doit exister (vorbereiten d'abord, ErsatzKetteHost.jsx:171-188). Viser la première cellule d'absence visible serait deviner. | klick td:has([data-anker=kette.oeffnen]):has-text(${eingabe.kontext.abwesender}) [data-anker=kette.oeffnen] (nav) ; warte kette.vorschau ; klick kette.start \| kette.schritt-${schritt} bouton \| KetteSteuerung kette.abbrechen -> kette.abbrechen-grund fuelle -> kette.abbrechen-bestaetigen, si eingabe portait kontext |
| `rz-lohn-vorschuss-abziehen` | 0 |  | 5 gestes du 09.12 (M01/M04/M07/M12/M14), chacun avec son maId→nom non résoluble par le DSL (lookup, pas un chemin de propriété) : AUCUN gabarit de famille unique ne peut couvrir les cinq, confirmé structurellement (voir rz-lohn-vorschuss-abziehen.json). Les 5 schritte déjà embarqués dans docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-12-09.v3.json sont INCOMPLETS (s'arrêtent avant la confirmation du frage() — le clic n'ouvre qu'une question booléenne, LohnabzuegeTab.jsx:339-351) : 5 corrections proposées (ajout de bestaetige + betrag dans la scopante de la ligne pour éviter l'ambiguïté mesurée par le banc historique scripts/v10/schirm/proben/rz-lohn-vorschuss-abziehen.schirm.mjs), à poser par CET directement dans le drehbuch puisque rezept.schritte y prime toujours sur tout gabarit de catalogue. |  |
| `dispoNachrichtenRepository.zuruecknehmen` | 3 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 dispoteam. le fil ne s'ouvre qu'avec l'e-mail du collègue, absent du geste. | clef mit à la table FAKTEN (K4). |
| `dispoNachrichtenRepository.gelesen` | 4 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 dispoteam. le fil ne s'ouvre qu'avec l'e-mail du collègue, absent du geste. | clef mit à la table FAKTEN (K4). |
| `dispoNachrichtenRepository.aufgabeVermerken` | 4 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 dispoteam. le fil ne s'ouvre qu'avec l'e-mail du collègue, absent du geste. | clef mit à la table FAKTEN (K4). |
| `dispoNachrichtenRepository.uebernehmen` | 4 | v | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 dispoteam. aucun appelant d'écran. |  |
| `unterkunftElMarkeRepository.setzen` | 5 | vi | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] la case « Unterkunft » est UNE case par (personne, chantier) dans la colonne Unterkunft du plan (App.jsx:10850, effektiveZelle/maByName) ; elMarke.js:77 reçoit {maId,name,baustelle,gesetzt}. La case n'a ni data-anker ni clef de personne/chantier, la semaine du plan est l'état global WeekPicker (App.jsx:3402) que l'eingabe ne règle pas, et cocher/décocher bascule (état de départ non garanti). | Régler la semaine, viser la ligne de plan de ${eingabe.name} sur ${eingabe.baustelle}, `lies` zustand unchecked puis cocher la case Unterkunft. |
| `unterkunftVertragRepository.stornieren` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du contrat de vt2609-uk-04 posé le même jour par unterkunftVertragRepository.anlegen, von 2026-12-15> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Verträge, annulation du bail créé le même jour. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `aufenthaltRepository.aufenthaltEntfernen` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la Belegung de m05 (von 2026-11-30) posée par unterkunftRepository.belegen> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Häuser, unterkunft.haeuser.karte.aufenthalt-entfernen (UnterkunftHaeuser.jsx:582) ; belegungId de remplacement. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `unterkunftZahlungRepository.planAbgleichen` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id du contrat de vt2609-uk-03, posé par unterkunftVertragRepository.anlegen> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran unterkunft › Verträge, rapprochement du plan (v.id). | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `fahrgemeinschaftenRepository.fahrerWechseln` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « {id de la Fahrgemeinschaft Bestätigt VT2609-B01 Frankfurt du 2026-11-30 (m03 + m05)} » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran fahrgemeinschaft, changement de conducteur. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `todoRepository.todoStatus` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la Selbst-Aufgabe « LAUF 4 · KW49-Plan gegenlesen » (Einsatzleitung), posée par todoRepository.todoSpeichern le 2 » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran todos (TodoEcke.jsx), la Selbst-Aufgabe née de todoSpeichern. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `todoRepository.todoSpeichern` | 3 | vi | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] le formulaire de Selbst-Aufgabe (TodoEcke.jsx:681-720 ; priorité JosanWahl l.698, DatumFeld l.702, titre l.704) est atteignable, mais eingabe.deadline est un instant ISO complet (« 2026-12-02T00:00:00.000Z ») que le champ de date ne reçoit pas tel quel (le DSL n'a pas de transformation) ; clientRequestId/quelle/besitzerRolle viennent de selbstTodo (l.806). | ＋ Aufgabe (TodoEcke.jsx:833) ; waehle priorité ${eingabe.prioritaet} ; DatumFeld ← ${eingabe.deadline} (transformation ISO→jj.mm.aaaa manquante) ; fuelle titre ${eingabe.titel} ; speichern. |
| `todoRepository.todoOrganisation` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la tâche « Keine kritische Schicht unbestätigt » (Einsatzleitung)> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran todos, todo.koordination.todo-organisation-frist (TodoEcke.jsx:639) avec data-koordination-key={t.id} ; la tâche « Keine kritische Schicht unbestätigt » est désignée en prose. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `todoRepository.todoNachricht` | 3 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la tâche « Keine kritische Schicht unbestätigt » (Einsatzleitung)> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran todos, todo.koordination.todo-nachricht + data-koordination-key={t.id} (TodoEcke.jsx:415) ; la tâche est désignée en prose. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `todoRepository.todoLoeschen` | 2 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la Selbst-Aufgabe « LAUF 4 · KW49-Plan gegenlesen » (Einsatzleitung), posée par todoRepository.todoSpeichern le 2 » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran todos, suppression de la Selbst-Aufgabe née de todoSpeichern. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `nachfassenRepository.nachfassen` | 6 | ii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] eingabe.id/…Id = valeur de remplacement « <id de la Kraftstoff-Anfrage nr 1 de M03, VT2609-B01 Frankfurt (DREHBUCH-14-TAGE.md:57)> » : pas un id que l'écran rende ; règle 4 du brief, rien n'est écrit. Écran qmcockpit ; refId = « id de la Kraftstoff-Anfrage nr 1 de M03 » de remplacement. | Une fois que le Drehbuch relit l'id fabriqué au geste précédent (décision ⑤ de LANCEMENT-CLOUD-LAUF-4.md §1 : « le RÜCKWEG vise l'id que l'écran a fabriqué, relu après le geste »), viser la rangée par ${eingabe.id}, puis son ancre de geste. |
| `aktenRepository.punktGeprueft` | 4 | iii | CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) : [07.11 vérifié sur l'eingabe du Drehbuch de 39f14f7cc] la case est ancrée par point (checkliste.ok.${nr}, Checkliste.jsx:282) mais le panneau Checkliste s'ouvre depuis une Baustelle (ziel) et une A-Nummer (PhaseCSchirme.jsx:917 phasec.anr-waehlen) ; l'eingabe n'a que akteNr « AKTE-2026-0001 », jamais la Baustelle ni l'A-Nummer qui y mènent ; la case bascule (aria-pressed, état de départ à garantir). | Ouvrir la Checkliste de la Baustelle qui porte ${eingabe.akteNr} (non dérivable), choisir son A-Nummer, lies zustand unpressed, cliquer [data-anker="checkliste.ok.${eingabe.punkt}"]. |
| `dispoGruppeRepository.reagieren` | 5 | vi | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 dispoteam. réaction par la barre dispoteam.reagieren et le choix d'emoji (Moderne.jsx:50, :67), non vue à l'écran. |  |
| `dispoNachrichtenRepository.aufgabeAbgelehnt` | 4 | v | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 dispoteam. aucun appelant d'écran. |  |
| `dispoNachrichtenRepository.reagieren` | 4 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 dispoteam. le fil ne s'ouvre qu'avec l'e-mail du collègue, absent du geste. | clef mit à la table FAKTEN (K4). |
| `dispoNachrichtenRepository.aufgabeErledigt` | 4 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 dispoteam. le fil ne s'ouvre qu'avec l'e-mail du collègue, absent du geste. | clef mit à la table FAKTEN (K4). |
| `dispoNachrichtenRepository.antworten` | 4 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 dispoteam. le fil ne s'ouvre qu'avec l'e-mail du collègue, absent du geste. | clef mit à la table FAKTEN (K4). |
| `dispoNachrichtenRepository.erinnerungAbsagen` | 3 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 dispoteam. le fil ne s'ouvre qu'avec l'e-mail du collègue, absent du geste. | clef mit à la table FAKTEN (K4). |
| `datencenterRepository.dokumentSetzen` | 3 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. id en prose au geste. | id réel à la table FAKTEN (K4). |
| `datencenterRepository.bearbStatusSetzen` | 3 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. id en prose au geste. | id réel à la table FAKTEN (K4). |
| `chatRepository.dispoSenden` | 4 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. id en prose au geste. | id réel à la table FAKTEN (K4). |
| `chatRepository.direktOeffnen` | 3 | ii | CET (paquet CET, 07.11) : voir PORTES-SANS-GABARIT.md §07.11 datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog. id en prose au geste. | id réel à la table FAKTEN (K4). |
| `azkEinstellungenRepository.entscheiden` | 3 | i+iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Le bouton d'entscheid est une cellule par personne dans la table azk-entscheid-<maId> (AzkMonatsentscheid.jsx:94) avec une valeur différente selon la variante (vortragen, 5, null : choix de liste, saisie en heures, retour au Vorschlag) : trois chemins d'écran selon eingabe.werte.abbau, et les boutons de choix n'ont que testid dérivés sans ancre. | tr[data-testid="azk-entscheid-${eingabe.maId}"] + bouton selon werte.abbau (AUF/AUF_JETZT :70-71, teil -h/-ok :45-46, -vorschlag :51) |
| `azkEinstellungenRepository.setzen` | 2 | i+iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Les champs n'ont pas d'ancre (input.w-menge/JosanWahl avec aria-label traduit, AzkEinstellungen.jsx:76-83) et eingabe.werte est un objet à clé variable (wochenstunden dans 4 variantes, arbeitstage dans la variante gf) : un gabarit unique devrait nommer un champ par clé, ce que ni l'interpolation ni braucht (premier niveau) ne permettent ; ziel est une JosanWahl (waehle) sans ancre. | waehle [aria-label=Mitarbeiter] wert ${eingabe.ziel} ; fuelle MonatFeld[aria-label="gültig ab"] ${eingabe.ab} ; fuelle input[aria-label="Wochenstunden"] ${eingabe.werte.wochenstunden} ; fuelle Grund ; klick [data-testid=azk-einstellung-speichern] -- une variante par champ de werte |
| `azkEinstellungenRepository.zuruecknehmen` | 1 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran (id de la ligne posée par setzen) ; appelant AzkEinstellungen.jsx:69 (bouton ⎌ de la ligne du verlauf, sans data-id, :178). | tr de la ligne de l'Einstellung ${eingabe.id} -> ⎌ -> frage(Grund) $eingabe.grund -> bestaetige |
| `azkKorrekturRepository.zuruecknehmen` | 1 | ii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : eingabe.id n'est pas un id : c'est une marque de remplacement (« <id du cas …> » / « {id … posé par …} ») que le Drehbuch ne résout pas ; interpolée, elle ne désigne aucun objet à l'écran (id de la ligne posée par korrigieren) ; appelant NachweisTab.jsx:600. | ligne de la Korrektur ${eingabe.id} -> Zurücknehmen -> frage(Grund) -> bestaetige |
| `lohnSammelRepository.sammelFreigeben` | 2 | i+iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Le bouton lohn.sammelfreigabe (SammelFreigabeKnopf.jsx:54) ne prend ni liste ni mois : kandidaten et nur sont CALCULÉS par l'écran (plan.frei, :45) à partir du mois affiché ; eingabe.nur ne peut pas être imposé, un clic libérerait peut-être d'autres personnes que celles du geste. Il y a de plus une frage de confirmation (sammelRueckfrage). | régler le mois ${eingabe.monat} ; klick lohn.sammelfreigabe ; bestaetige -- si le plan affiché est garanti égal à eingabe.nur |
| `notificationsRepository.ablehnen` | 3 | iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Seul chemin d'écran : glocke.aktion-bestaetigen/-ablehnen (NotificationCenter.jsx:300, data-id=n.id). Mais tous les ids des gestes sont des notifications de type schicht-zuweisung : le clic passe d'abord par onEntscheidung (NotificationBell.jsx:162-166) qui écrit AUSSI la vraie Bestätigung par bestaetigungRepository.antwort (une autre porte, une autre écriture que le geste ne demande pas) avant d'appeler la porte de la notification. Un gabarit écrirait donc deux écritures pour un geste qui en annonce une. | klick [data-anker=glocke.aktion-ablehnen][data-id=${eingabe.id}] (+ fuelle .nc-grund pour ablehnen) -- une fois que le geste dit aussi la Bestätigung de la Schicht |
| `notificationsRepository.bestaetigen` | 4 | iii | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Seul chemin d'écran : glocke.aktion-bestaetigen/-ablehnen (NotificationCenter.jsx:300, data-id=n.id). Mais tous les ids des gestes sont des notifications de type schicht-zuweisung : le clic passe d'abord par onEntscheidung (NotificationBell.jsx:162-166) qui écrit AUSSI la vraie Bestätigung par bestaetigungRepository.antwort (une autre porte, une autre écriture que le geste ne demande pas) avant d'appeler la porte de la notification. Un gabarit écrirait donc deux écritures pour un geste qui en annonce une. | klick [data-anker=glocke.aktion-bestaetigen][data-id=${eingabe.id}] (+ fuelle .nc-grund pour ablehnen) -- une fois que le geste dit aussi la Bestätigung de la Schicht |
| `notificationsRepository.deletePushSubscription` | 4 | vi | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Aucun appelant d'écran : seuls src/modules/notifications/push.js:198-290 (abonnement du navigateur, appelé par PushOptIn/PushEinladung/PushAufsHandy via l'API Push du navigateur et le service worker, pas par un clic qui nomme l'objet) ; le geste dépend d'une permission navigateur et d'un endpoint de PushManager, hors de portée d'une recette de clics. |  |
| `notificationsRepository.markGelesen` | 4 | iv | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : La porte part de oeffne(n)/handleAktion nav (NotificationBell.jsx:136-139, 148-152), clic sur la ligne .nc-item (NotificationCenter.jsx:~232) : la ligne n'a NI data-id NI data-anker ; seuls les boutons d'action et le bloc Ruecknahme portent data-id={n.id}, et une notification non lue sans action n'en a aucun. Le clic ferme aussi la cloche et navigue (onOpen). Viser « la première ligne non lue » serait deviner. | klick .nc-item:has([data-id=${eingabe.id}]) -- si la ligne portait data-id={n.id} |
| `notificationsRepository.pushGeraetAbgleichen` | 4 | vi | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Aucun appelant d'écran : seuls src/modules/notifications/push.js:198-290 (abonnement du navigateur, appelé par PushOptIn/PushEinladung/PushAufsHandy via l'API Push du navigateur et le service worker, pas par un clic qui nomme l'objet) ; le geste dépend d'une permission navigateur et d'un endpoint de PushManager, hors de portée d'une recette de clics. |  |
| `notificationsRepository.pushProbeAnfordern` | 4 | vi | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Aucun appelant d'écran : seuls src/modules/notifications/push.js:198-290 (abonnement du navigateur, appelé par PushOptIn/PushEinladung/PushAufsHandy via l'API Push du navigateur et le service worker, pas par un clic qui nomme l'objet) ; le geste dépend d'une permission navigateur et d'un endpoint de PushManager, hors de portée d'une recette de clics. |  |
| `notificationsRepository.savePushSubscription` | 4 | vi | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Aucun appelant d'écran : seuls src/modules/notifications/push.js:198-290 (abonnement du navigateur, appelé par PushOptIn/PushEinladung/PushAufsHandy via l'API Push du navigateur et le service worker, pas par un clic qui nomme l'objet) ; le geste dépend d'une permission navigateur et d'un endpoint de PushManager, hors de portée d'une recette de clics. |  |
| `sonderfallRepository.aufheben` | 2 | iv+i | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Même bouton que setzen (lohn-monat-sonderfall, titre « Sonderfall aufheben »), même ligne sans clé (App.jsx:16895) ; en plus l'état de départ (Sonderfall posé) n'est pas garanti par le geste. | tr:has-text(<date>) button[data-anker=lohn-monat-sonderfall][title="Sonderfall aufheben"] ; fuelle frage-Grund ; bestaetige |
| `sonderfallRepository.setzen` | 2 | iv+i | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Bouton data-anker=lohn-monat-sonderfall (App.jsx:16895, titre « Sonderfall setzen »/« aufheben » selon l'état) dans CHAQUE ligne de jour du détail mensuel : la ligne n'a ni data-date ni data-id (seul le texte « Do 26.11. » la distingue, dateLabel), et le nom (selMa) et le mois sont un état d'écran sans ancre à régler. | tr:has-text("<dateLabel de ${eingabe.datum}>") button[data-anker=lohn-monat-sonderfall][title="Sonderfall setzen"] ; fuelle frage-Grund ; bestaetige -- après avoir choisi la personne ${eingabe.name} et le mois |
| `sonstigeAntraegeRepository.schichtStorniert` | 3 | ii+v | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Cascade sans bouton propre : appelée en effet de bord du storno d'une Schicht du plan (App.jsx:9387, .catch best-effort) ; eingabe.tag/schichtRef sont des marques de remplacement (« <tag de la semaine 30.11> », « <bloc de la Schicht> »). |  |
| `sonstigeAntraegeRepository.schichtenAbgleichen` | 5 | v | CET-S2 (2346c6fb6, accepté, inscrit par CET le 07.11) : Aucun appelant d'écran : cascade interne du repository (antraege/repository.js:1501, 1755, 1798), déclenchée par d'autres portes (Austritt, abgleich à l'ouverture). |  |
| `kraftstoffRepository.doppelbelegFreigeben` | 2 | ii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : LeitstandDoppelbelege.jsx:70-80 : les lignes <li key={v.id}> n'exposent aucun attribut DOM ; le texte v.text n'est pas dans eingabe ; la boîte frage() demande un motif obligatoire (fuelle du motif avant bestaetige). Appelant réel : modules/kraftstoff/components/LeitstandDoppelbelege.jsx:46. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `kraftstoffRepository.doppelVersuchVerwerfen` | 2 | ii+iii+iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Même rangée sans clef que doppelbelegFreigeben (LeitstandDoppelbelege.jsx:70-82) ; deux libellés selon v.wartet (« Verwerfen » / « Freigabe zurücknehmen »). Appelant réel : modules/kraftstoff/components/LeitstandDoppelbelege.jsx:62. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel) ; (iii) la porte a plusieurs chemins d'écran selon la variante (le DSL ne branche pas sur eingabe) ; (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `baustellenQrRepository.baustellenQrErzeugen` | 4 | iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : material/baustellenQr.js:157 : le hook expose `erzeugen(a)` ; l'écran appelant (Etiketten/QR de Baustelle) n'a pas été identifié à ce passage : aucun clic ne s'y ramène sans lecture de l'écran QR. Appelant réel : modules/material/baustellenQr.js:157 (hook erzeugen). Cause : (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `baustellenQrRepository.baustellenQrEntziehen` | 4 | iv | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : material/baustellenQr.js:162 : hook `entziehen(a)`, même constat que baustellenQrErzeugen : l'écran appelant n'a pas été identifié. Appelant réel : modules/material/baustellenQr.js:162 (hook entziehen). Cause : (iv) l'objet n'a ni ancre ni clef de rangée à l'écran (app). |  |
| `dateienRepository.wiederherstellen` | 3 | ii | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : PapierkorbAnsicht.jsx:42 (z.id) et FahrgemeinschaftBereich.jsx:113 : restauration d'une ligne de corbeille ; dateiId est une phrase de remplacement. Appelant réel : modules/papierkorb/components/PapierkorbAnsicht.jsx:42. Cause : (ii) eingabe porte un id de remplacement en prose, ou pas la clef que l'écran montre (K4 pose l'id réel). |  |
| `faelleRepository.antwortZuruecknehmen` | 3 | v | CET-S3 (e5458780, accepté, inscrit par CET le 07.11) : Aucun appelant (ni JSX ni hook) trouvé par recherche du nom dans src/ et scripts/v10 : porte sans geste d'écran identifié. Appelant réel : (aucun appelant trouvé). Cause : (v) aucun appelant à l'écran pour le profil du geste (effet automatique, hook, runner ou panneau caché). |  |
| `kraftstoffRepository.ablehnen` | 2 | ii | CET (07.11, verdict C.rel-cet dfcf626bb, M-1) : gabarit `tor-kraftstoffRepository-ablehnen` de CET-S3 SORTI du catalogue vers `GABARITS-EN-REVUE/PRETS-K4-T24/`. Le Drehbuch porte `"anfrageId":"{anfrageId}"` (jeton de remplacement) : le sélecteur `[data-anfrage="${eingabe.anfrageId}"]` ne trouverait jamais la ligne, et le juge le comptait vert. | Attend l'id réel de K4 à la table FAKTEN ; alors reposer le gabarit du sas tel quel. |
| `kraftstoffRepository.anfrageWiederOeffnen` | 2 | ii | CET (07.11, verdict C.rel-cet dfcf626bb, M-1) : gabarit `tor-kraftstoffRepository-anfrageWiederOeffnen` de CET-S3 SORTI du catalogue vers `GABARITS-EN-REVUE/PRETS-K4-T24/`. Le Drehbuch porte `"anfrageId":"{anfrageId}"` (jeton de remplacement) : le sélecteur `[data-anfrage="${eingabe.anfrageId}"]` ne trouverait jamais la ligne, et le juge le comptait vert. | Attend l'id réel de K4 à la table FAKTEN ; alors reposer le gabarit du sas tel quel. |
| `kraftstoffRepository.belegPruefen` | 1 | ii | CET (07.11, verdict C.rel-cet dfcf626bb, M-1) : gabarit `tor-kraftstoffRepository-belegPruefen` de CET-S3 SORTI du catalogue vers `GABARITS-EN-REVUE/PRETS-K4-T24/`. Le Drehbuch porte `"anfrageId":"{anfrageId}"` (jeton de remplacement) : le sélecteur `[data-anfrage="${eingabe.anfrageId}"]` ne trouverait jamais la ligne, et le juge le comptait vert. | Attend l'id réel de K4 à la table FAKTEN ; alors reposer le gabarit du sas tel quel. |
| `kraftstoffRepository.belegverlustZuruecknehmen` | 4 | ii | CET (07.11, verdict C.rel-cet dfcf626bb, M-1) : gabarit `tor-kraftstoffRepository-belegverlustZuruecknehmen` de CET-S3 SORTI du catalogue vers `GABARITS-EN-REVUE/PRETS-K4-T24/`. Le Drehbuch porte `"anfrageId":"{anfrageId}"` (jeton de remplacement) : le sélecteur `[data-anfrage="${eingabe.anfrageId}"]` ne trouverait jamais la ligne, et le juge le comptait vert. | Attend l'id réel de K4 à la table FAKTEN ; alors reposer le gabarit du sas tel quel. |
| `kraftstoffRepository.bewegungStornieren` | 2 | ii | CET (07.11, verdict C.rel-cet dfcf626bb, M-1) : gabarit `tor-kraftstoffRepository-bewegungStornieren` de CET-S3 SORTI du catalogue vers `GABARITS-EN-REVUE/PRETS-K4-T24/`. Le Drehbuch porte `"anfrageId":"{anfrageId}"` (jeton de remplacement) : le sélecteur `[data-anfrage="${eingabe.anfrageId}"]` ne trouverait jamais la ligne, et le juge le comptait vert. | Attend l'id réel de K4 à la table FAKTEN ; alors reposer le gabarit du sas tel quel. |
| `kraftstoffRepository.lohnabzugAblehnen` | 4 | ii | CET (07.11, verdict C.rel-cet dfcf626bb, M-1) : gabarit `tor-kraftstoffRepository-lohnabzugAblehnen` de CET-S3 SORTI du catalogue vers `GABARITS-EN-REVUE/PRETS-K4-T24/`. Le Drehbuch porte `"anfrageId":"{anfrageId}"` (jeton de remplacement) : le sélecteur `[data-anfrage="${eingabe.anfrageId}"]` ne trouverait jamais la ligne, et le juge le comptait vert. | Attend l'id réel de K4 à la table FAKTEN ; alors reposer le gabarit du sas tel quel. |
| `kraftstoffRepository.lohnabzugBestaetigen` | 1 | ii | CET (07.11, verdict C.rel-cet dfcf626bb, M-1) : gabarit `tor-kraftstoffRepository-lohnabzugBestaetigen` de CET-S3 SORTI du catalogue vers `GABARITS-EN-REVUE/PRETS-K4-T24/`. Le Drehbuch porte `"anfrageId":"{anfrageId}"` (jeton de remplacement) : le sélecteur `[data-anfrage="${eingabe.anfrageId}"]` ne trouverait jamais la ligne, et le juge le comptait vert. | Attend l'id réel de K4 à la table FAKTEN ; alors reposer le gabarit du sas tel quel. |
| `kraftstoffRepository.lohnabzugStornieren` | 2 | ii | CET (07.11, verdict C.rel-cet dfcf626bb, M-1) : gabarit `tor-kraftstoffRepository-lohnabzugStornieren` de CET-S3 SORTI du catalogue vers `GABARITS-EN-REVUE/PRETS-K4-T24/`. Le Drehbuch porte `"anfrageId":"{anfrageId}"` (jeton de remplacement) : le sélecteur `[data-anfrage="${eingabe.anfrageId}"]` ne trouverait jamais la ligne, et le juge le comptait vert. | Attend l'id réel de K4 à la table FAKTEN ; alors reposer le gabarit du sas tel quel. |
| `kraftstoffRepository.pruefungWiederOeffnen` | 2 | ii | CET (07.11, verdict C.rel-cet dfcf626bb, M-1) : gabarit `tor-kraftstoffRepository-pruefungWiederOeffnen` de CET-S3 SORTI du catalogue vers `GABARITS-EN-REVUE/PRETS-K4-T24/`. Le Drehbuch porte `"anfrageId":"{anfrageId}"` (jeton de remplacement) : le sélecteur `[data-anfrage="${eingabe.anfrageId}"]` ne trouverait jamais la ligne, et le juge le comptait vert. | Attend l'id réel de K4 à la table FAKTEN ; alors reposer le gabarit du sas tel quel. |
| `kraftstoffRepository.rueckzahlungWiederOeffnen` | 2 | ii | CET (07.11, verdict C.rel-cet dfcf626bb, M-1) : gabarit `tor-kraftstoffRepository-rueckzahlungWiederOeffnen` de CET-S3 SORTI du catalogue vers `GABARITS-EN-REVUE/PRETS-K4-T24/`. Le Drehbuch porte `"anfrageId":"{anfrageId}"` (jeton de remplacement) : le sélecteur `[data-anfrage="${eingabe.anfrageId}"]` ne trouverait jamais la ligne, et le juge le comptait vert. | Attend l'id réel de K4 à la table FAKTEN ; alors reposer le gabarit du sas tel quel. |
| `kraftstoffRepository.tankbelegWiederherstellen` | 2 | ii | CET (07.11, verdict C.rel-cet dfcf626bb, M-1) : gabarit `tor-kraftstoffRepository-tankbelegWiederherstellen` de CET-S3 SORTI du catalogue vers `GABARITS-EN-REVUE/PRETS-K4-T24/`. Le Drehbuch porte `"anfrageId":"{anfrageId}"` (jeton de remplacement) : le sélecteur `[data-anfrage="${eingabe.anfrageId}"]` ne trouverait jamais la ligne, et le juge le comptait vert. | Attend l'id réel de K4 à la table FAKTEN ; alors reposer le gabarit du sas tel quel. |

## Non jouables par dessein (pas un trou à combler)

Règle (CET, 13.10) : un gabarit se juge à ce que son clic ferait, pas à la porte qu'il touche ; si le seul chemin d'écran vers une porte entraîne une écriture que le geste ne demande pas, ou clôt ou détruit un état partagé (un mois, une Baustelle, un homme), la porte est non jouable par dessein — retenue pour la séance finale ou écartée, avec ce motif au registre — et non un trou à combler.

Les gabarits retenus pour la séance finale sont gardés hors du catalogue, dans `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/RETENUS/` (le juge ne lit que `rezepte/`).

| Porte | Fautes | Sort | Motif |
|---|---|---|---|
| `backup.adminProtokolleLoeschen` | 5 | séance finale : re-tag de K4 du 07.01 (classe des destructeurs) | action destructrice : gabarit relu et prêt, retenu ; posé quand K4 aura re-tagué ses essais d écran en séance finale du 07.01 (décision de la coordination du 13.10) |
| `backup.backupWiederherstellen` | 4 | séance finale : re-tag de K4 du 07.01 (classe des destructeurs) | action destructrice : gabarit relu et prêt, retenu ; posé quand K4 aura re-tagué ses essais d écran en séance finale du 07.01 (décision de la coordination du 13.10) |
| `backup.dashboardsZuruecksetzen` | 5 | séance finale : re-tag de K4 du 07.01 (classe des destructeurs) | action destructrice : gabarit relu et prêt, retenu ; posé quand K4 aura re-tagué ses essais d écran en séance finale du 07.01 (décision de la coordination du 13.10) |
| `baustelleCascade.verwaisteBaustellendatenBereinigen` | 4 | séance finale : re-tag de K4 du 07.01 (classe des destructeurs) | action destructrice : gabarit relu et prêt, retenu ; posé quand K4 aura re-tagué ses essais d écran en séance finale du 07.01 (décision de la coordination du 13.10) |
| `bestaetigungRepository.bloeckeVerschieben` | 6 | séance finale : re-tag de K4 du 07.01 (classe des destructeurs) | Classée par S2 sous la règle 5 ter, et à bon droit : le seul chemin d'écran est la duplication d'un Kasten entier, qui écrit bien plus que ce que le geste demande. Non jouable par dessein, pas un trou à combler |
| `dateienRepository.baustelleArchivieren` | 6 | séance finale : re-tag de K4 du 07.01 (classe des destructeurs) | DESTRUCTRICE : supprime une Baustelle partout, toutes les semaines, irréversible (src/lib/baustelleCascade.js:1437 ; bouton App.jsx:9759-9761) ; gabarit relu et prêt (S2), retenu avec les destructifs en attente du re-tag de K4 en séance finale |
| `dokumentationRepository.monatArchivieren` | 4 | séance finale : re-tag de K4 du 07.01 (classe des destructeurs) | le seul appelant est la cascade de abschlussRepository.schliessen (abschluss/repository.js:284-293) : jouer « Monat schließen » CLÔTURE un mois, écriture que le geste ne demande pas. Huitième de la liste du re-tag de K4 (décision de la coordination, 13.10). Le gabarit de S2 (GABARITS-EN-REVUE/RETENUS/) clôt le mois DE L'ÉCRAN, pas eingabe.monat : à régler avant d'être joué |
| `faelleRepository.entfernenWo` | 7 | jamais en fenêtre : purge d'administration, aucun geste métier | Déclinée par S2, et je la classe NON JOUABLE PAR DESSEIN plutôt que « à combler », par cohérence avec les autres purges de la colonne. Son seul appelant est SaatPanel.jsx:296, l'outil d'administration qui purge les données de semis (son propre banc s'appelle « purge-feld-und-rahmen ») : le jouer détruirait des données selon un filtre. Et eingabe.pruefer n'est pas une valeur saisissable, c'est la description d'une fonction de filtre — il n'y a donc même pas de champ à remplir. Aucun gabarit n'existe et aucun n'est attendu |
| `fahrgemeinschaftenRepository.mitarbeiterEntfernt` | 1 | jamais en fenêtre : Austritt irréversible (consigne de la coordination, « À ne pas toucher » du brief) | DESTRUCTRICE (cascade d'un retrait irréversible) : appelée seulement par verwaltungRepository.mitarbeiterEntfernt (src/modules/verwaltung/repository.js:1131), lui-même au bout de « Mitarbeiter entfernen? » (src/legacy/App.jsx:18300-18305, mot LÖSCHEN, « Dieser Schritt ist unwiderruflich » → 18376) ; la ligne se vise par tr[data-ma=<Name>] (App.jsx:18986) et la recherche stammdaten.mitarbeiter-suche ne lit que nom/e-mail/départ (src/lib/maSuche.js:28-35), alors que eingabe ne porte que maId (u310-a). |
| `fahrgemeinschaftRepository.mitarbeiterEntfernt` | 1 | jamais en fenêtre : Austritt irréversible (consigne de la coordination, « À ne pas toucher » du brief) | NE PAS ÉCRIRE (consigne du brief, section « À ne pas toucher » et clause de la coordination) : Austritt complet et irréversible des Stammdaten. Non généré en dossier, non investigué. |
| `fuhrparkRepository.mitarbeiterEntfernt` | 3 | jamais en fenêtre : Austritt irréversible (consigne de la coordination, « À ne pas toucher » du brief) | PORTE DESTRUCTRICE. Seul appelant : la cascade de l'Austritt verwaltungRepository.mitarbeiterEntfernt (src/modules/verwaltung/repository.js:1077-1096, appel l.1094), lancée par le × des Stammdaten (src/legacy/App.jsx:19046 → del l.18238 → l.18376, grund « Austritt » figé) : le clic archive Dokumente, Nachweise, Freigaben, Anträge, ferme TOUTES les périodes et rend les véhicules, libère le lit, vide les cases du plan — bien plus que la porte ; la variante ok 2026-12-07\|fuhrpark\|ohne-v1 est jouée par le profil fuhrpark, qui n'a pas la vue stamm (APP-STRUKTUR-LAUF-4.json : gf, master, teamleiter, verwaltung) ; eingabe ne porte que mitarbeiterId m15, que la recherche ne trouve pas (src/lib/maSuche.js:28-34 : nom, e-mail, start, tel) et la ligne ne porte que data-ma = nom (App.jsx:18986). |
| `global.globalDemoAktivieren` | 4 | séance finale : re-tag de K4 du 07.01 (classe des destructeurs) — et le plus destructeur de tous | RETENUE PAR CET, et c'est la plus grave de la colonne : globalDemoAktivieren appelle demoWeltFotografieren (demo/global.js:100, 128), qui commence par demoRaumLeeren() (:143, défini :496-520) — laquelle met à NULL toutes les clefs « demo: » : conversations, fichiers, photos, Stammdaten, index du plan et CHAQUE semaine du plan — puis recopie le monde réel par-dessus. Or la fenêtre entière de LAUF 4 se mesure dans le monde de démo : jouer ce geste effacerait l'état dont TOUS les autres gestes dépendent, au milieu du jeu. Gabarit de S2 relu et juste, versé dans RETENUS/ |
| `global.globalDemoDeaktivieren` | 5 | séance finale : re-tag de K4 du 07.01 (classe des destructeurs) | RETENUE PAR CET pour un motif qui n'est pas la destruction mais le PÉRIMÈTRE, et il est pire. Le geste n'efface rien (demo/global.js:244-253 : il pose le drapeau à false, journalise et invalide les requêtes), mais il fait SORTIR toute l'app du monde de démo : chaque geste joué après lui viserait les données RÉELLES. C'est l'écriture hors périmètre la plus large possible, et elle contredit l'interdit absolu de la campagne (rien vers la production, aucun compte du parc). Un gabarit qui éteint la démo au milieu d'une journée de jeu est à retenir même s'il est techniquement juste — et celui de S2 l'est. Versé dans RETENUS/ |
| `logEreignis (src/lib/verlauf.js)` | 2 | hors mesure : aucun geste de la fenêtre ne la nomme comme porte | Relevé de S2, vérifié : aucun geste du Drehbuch ne porte logEreignis comme tor. Elle figurait au huitième item de la liste W38 de LOTS.md mais n'a rien à couvrir — ni gabarit à écrire, ni faute à gagner. Sort du compte du travail restant |
| `materialRepository.bewegungenLeeren` | 6 | séance finale : re-tag de K4 du 07.01 (classe des destructeurs) | action destructrice : gabarit relu et prêt, retenu ; posé quand K4 aura re-tagué ses essais d écran en séance finale du 07.01 (décision de la coordination du 13.10) — vide tout le Journal du matériel (MaterialVerfolgung.jsx:491-495, 1201-1202) |
| `materialRepository.mitarbeiterEntfernt` | 1 | jamais en fenêtre : Austritt irréversible (consigne de la coordination, « À ne pas toucher » du brief) | Le seul chemin écran est l'Austritt complet (Stammdaten « × », src/legacy/App.jsx:19046 → del l.18238-18376, wort LÖSCHEN, puis verwaltungRepository.mitarbeiterEntfernt qui appelle la branche matériel, src/modules/verwaltung/repository.js:1146-1147) : il retire l'homme des Stammdaten et du plan, bien plus que la porte ; la ligne n'a ni ancre ni id et le nom est dans un <input> (non lisible par :has-text). |
| `notationRepository.regelnZuruecksetzen` | 6 | séance finale : re-tag de K4 du 07.01 (classe des destructeurs) | remet les règles de notation de toute la maison au standard (StellungnahmeBereich.jsx:278-299) : gabarit relu et prêt, retenu avec les portes destructrices en attente de la décision de la coordination |
| `unterkunftRepository.mitarbeiterEntfernt` | 3 | jamais en fenêtre : Austritt irréversible (consigne de la coordination, « À ne pas toucher » du brief) | Aucun appelant écran propre : la porte n'est appelée que par la cascade verwaltungRepository.mitarbeiterEntfernt (src/modules/verwaltung/repository.js:1139), elle-même lancée par le × de Stammdaten (src/legacy/App.jsx:18376, grund « Austritt ») — un Austritt complet et irréversible d'un Mitarbeiter (fiche, documents, véhicules, lits, matériel), bien plus que la porte ; et la cascade ne passe pas de stichtag (repository.js:1139 : (mitarbeiterId, akteur)) alors que les trois variantes portent stichtag (2026-12-07 / 2026-11-30 / 2026-12-08) : l'écran ne peut pas les reproduire. |
| `statistikRepository.zuordnungenZuruecksetzen` | 6 | écartée le 14.10 : le clic fait plus que le geste | RECLASSÉE DE VI VERS « PAR DESSEIN » PAR CET LE 14.10, et la preuve est dans l'appelant lui-même : le SEUL bouton d'écran, « ↩ Alle Zuordnungen zurücksetzen » (src/modules/statistik/components/StatistikBereich.jsx:579), envoie `kostenIds: erledigt.map((kp) => kp.id)` — TOUTES les positions déjà rangées (l.477-479) — alors que le geste n'en nomme qu'une ou deux. L'écran n'offre aucune sélection sur le panneau « BEREITS ZUGEORDNET ». Le jouer déferait donc toutes les autres Zuordnungen du monde du test : « le clic écrit autre chose que son geste », qui est la définition même de cette colonne. Ce n'est pas un trou de gabarit à combler, et le ranger en VI faisait croire l'inverse. |
| `verwaltungRepository.mitarbeiterEntfernt` | 11 | jamais en fenêtre : Austritt irréversible (consigne de la coordination, « À ne pas toucher » du brief) | Irréversible : le × de Stammdaten efface la fiche, le taux et les cases du plan (App.jsx:18238-18376) et envoie toujours grund « Austritt » (App.jsx:18376), donc même la variante ohne-grund effacerait m15 ; le jumeau v3 est ecran.spielbar:false (concept LAUF 4 §12 décision 4 : « M15 reste entier », les données de test ne s'effacent pas). |
| `wirtschaftRegelnRepository.zuruecksetzen` | 7 | séance finale : re-tag de K4 du 07.01 (classe des destructeurs) | DESTRUCTRICE, retenue par CET pour COHÉRENCE avec notationRepository.regelnZuruecksetzen, déjà retenue : elle écrase les QUATRE seuils de toute la maison par le standard, et l'app elle-même le dit dans sa boîte — « Das Überschreiben ist endgültig: der alte Stand steht nur noch im Verlauf » (WirtschaftCockpit.jsx:278), c'est-à-dire qu'aucun écran ne remontre l'ancien état et qu'il faudrait le retaper de mémoire. Ces seuils décident quelle Baustelle est rouge, donc lesquelles exigent une décision. Gabarit de S2 relu et prêt, versé dans GABARITS-EN-REVUE/RETENUS/, posé au re-tag de K4 |

## Les portes qui ont leur gabarit

140 portes (136 au 14.10, plus `lohnRepository.konfigSetzen`, `lohnRepository.freigeben`, `kraftstoffRepository.lohnabzugVorschlagen` et `kraftstoffRepository.rueckzahlungAnfordern` posées le 15.10). Les quatre marquées (†) ne sont pas nées de ma main : K6A les a posées au catalogue le 13.10
(`435f7c13f`), la coordination les a fondues au train 56, et elle a tranché le 14.10 que **je les ADOPTE** — la règle du
seul écrivain tient, et ces trois gabarits-là passent sous ma signature parce que leur relecture a été faite. Je les porte
donc comme les miens : relus ancre par ancre, citations redatées, et **durcis** (le détail en tête de ce fichier, point 1).
Mesure du durcissement : **3 853 → 3 853 jouables, 0 devenu fautif** — il ne coûte aucun geste et ferme deux trous réels,
dont la garde d'état absente sur la bascule de la Rechte-Matrix, qui aurait écrit l'inverse du geste en silence.
Le (†) reste pour que la provenance ne s'efface pas : adopter n'est pas prétendre avoir écrit.

**LA FAUTE QUI RESTE À `lohnRepository.konfigSetzen` EST BRUYANTE, ET LE JUGE LA NOMME LUI-MÊME (15.10).**
Son gabarit couvre 5 de ses 6 gestes en faute. Le sixième, `2026-11-30|gf|veraltet`, rend désormais
« pas 1 : zustand cite $eingabe.vorher.ausfallBezahltZuschlaege, que le geste ne porte pas » — parce qu'il
porte `vorher.rundung`, un `JosanWahl` (`LohnBereich.jsx:1936`) et non la case. Il attend « ok » et non
« refus » : le trou CRIE au lieu de passer au vert, ce qui est exactement ce qu'on demande à un trou
(règle 3 du PLAN-COMBLEMENT). Il se comble par une famille par variante (K4) ou par les pas propres du geste.

**QUATRE PORTES ÉCRITES GARDENT DES FAUTES, ET C'EST STRUCTUREL, PAS UN TROU.** Les 114 autres tombent à zéro ;
`chatRepository.abteilungPosteingang` (2), `kanalRepository.alsGelesen` (2), `lohnkostenRepository.hinterlegen` (3) et
`planungRepository.praesenzVerlassen` (2) gardent 9 fautes « essai interdit sans ancre d'action ». Mesuré : leurs
gabarits n'ont que des pas de NAVIGATION (`geh`, `warte`, un `klick … nav`), parce que ces portes sont écrites par un
effet à l'ouverture de l'écran et n'ont AUCUN bouton. Un essai interdit (`falscher-akteur`, `recht-entzogen`,
`veraltet`) exige une ancre d'ACTION à viser ; il n'y en a pas à nommer, puisque l'app n'en offre pas. Ces 9 fautes
ne se comblent donc pas par un gabarit : elles tomberaient si l'app donnait un déclencheur à ces portes, ou si le
juge cessait d'exiger une ancre d'action là où la porte n'a pas de geste. Ce n'est pas ma décision : c'est dit ici
pour qu'on cesse de les lire comme un reste de mon travail.

**ET UN CINQUIÈME CAS, TROUVÉ LE 15.10 DANS UN GABARIT POSÉ : UNE PÉRIODE QUE LA RECETTE NE RÈGLE NI NE VÉRIFIE.**
Né d'un défaut que j'ai failli poser (la proposition de S2 pour `lohnRepository.freigeben` écrivait le mois où
l'écran ATTERRIT, pas celui du geste), j'ai cherché la même forme ailleurs avec un instrument neuf,
`_outils/periode-non-citee.mjs` : sur **1 034 gestes servis par le catalogue, 9 gabarits** servent des gestes qui
nomment une période que leur recette ne cite JAMAIS (45 gestes). L'instrument ne rend pas de verdict — seule la
source de l'appelant dit si la période est tenue par l'ÉCRAN. Lus un par un :

- **sans danger, la période VOYAGE AVEC L'OBJET cliqué** : `lnManagementRepository.entkoppeln` (7),
  `.neuZuordnen` (6), `.boxNeuZuordnen` (6) — `monat: monatVon(e)` / `e.dd` (`src/modules/ln/hooks.js:333, 370-371,
  530-534`) : viser la bonne ligne donne le bon mois.
- **sans danger, la période est CALCULÉE par l'app** : `dokumentAblage.nachfuehren` (6) — le `zeitraum` vient de
  `checklisteEntwurf(bund, …)` (`PhaseCSchirme.jsx:330-335`), aucune recette ne pourrait le poser.
- **sans danger, la période n'est PAS un argument de la porte** : `unterkunft.problemMelden` (6) — l'appelant
  n'envoie que `{unterkunftId, text}` (`App.jsx:20039-20040`) ; `kraftstoffRepository.lohnabzugVorschlagen` (1) —
  `{maId, maName, bearbeiter}` (`LeitstandBelege.jsx:555`).
- **réserve DÉJÀ écrite dans son anmerkung** : `koordinationRepository.berichtSpeichern` (5) — la période est un champ
  du formulaire dont le défaut d'ouverture est « tag » (`TodoEcke.jsx:151-152`), et les 5 gestes servis portent tous
  « tag » ; l'anmerkung dit déjà qu'un futur geste « woche » serait écrit en Tagesbericht.
- **FAUX VERT RÉEL, et il est à moi** : `lohnkostenRepository.hinterlegen` (7). Ses 7 gestes nomment un mois
  (6 en `periodeKey`, 1 en `monat`) ; l'écran rentab s'ouvre sur la période mémorisée de l'onglet, « **Jahr** tant que
  personne n'a choisi » (`StatistikBereich.jsx:1835-1837`), ancrée sur `new Date()` (`:1839`), et `ankerKey` vient de
  cette période (`:319`). La recette ne fait qu'ARRIVER : l'effet écrit la clef de l'ANNÉE, et le geste passe quand même
  parce que son `erwartet` compte des ÉCRITURES, pas une clef. **Demande d'app, une ligne** : `data-periode={periodenKey(anker,
  periode)}` sur `<b className="tnum">` (`:216`) — l'idiome exact du `span.mp-l title={mk}` de la barre du Lohn-Monat
  (`LohnBereich.jsx:939`) — et la garde s'écrit alors comme celle de l'abschluss. Le détail, et ce que je refuse de poser
  sans banc, sont dans l'anmerkung du gabarit.
- **hors de portée du catalogue, point K4** : `rz-dok-lohn-senden` (1, `dokumentationRepository.erstellen`). La porte reçoit
  `datum` du champ de l'écran, par défaut `heuteIso()` (`DokumentationBereich.jsx:67, 97-101`), et le geste
  `2026-12-09|lohn|t11-6-dokumentation-chronique|2026-11#v3` ne porte AUCUN `datum` — seulement `monat: "2026-11"`,
  un libellé. Rien à interpoler : c'est au geste de porter son `datum`.

- `abschlussRepository.oeffnen` (0 fautes) †
- `abschlussRepository.schliessen` (0 fautes)
- `aktenRepository.konsolidieren` (0 fautes)
- `anschlaegeRepository.erstellen` (0 fautes)
- `anschlaegeRepository.loeschen` (0 fautes)
- `auditMappeRepository.anlegen` (0 fautes)
- `auditMappeRepository.befundSetzen` (0 fautes)
- `auditMappeRepository.gleisSetzen` (0 fautes)
- `auditMappeRepository.umfangSetzen` (0 fautes)
- `auditMappeRepository.wiederherstellen` (0 fautes)
- `auditMappeRepository.zurueckziehen` (0 fautes)
- `baremRepository.wechseln` (0 fautes)
- `bestaetigungRepository.antwort` (0 fautes)
- `bestaetigungRepository.wocheBestaetigen` (0 fautes)
- `bestaetigungRepository.zuruecknehmen` (0 fautes)
- `bilanzRepository.wochenbildVormerken` (0 fautes)
- `bueroRepository.eintragen` (0 fautes)
- `bueroRepository.konditionEntfernen` (0 fautes)
- `bueroRepository.monatOeffnen` (0 fautes)
- `bueroRepository.monatPruefen` (0 fautes)
- `bueroRepository.monatSchliessen` (0 fautes)
- `chatRepository.abteilungPosteingang` (2 fautes)
- `dokumentAblage.anManagerZurueck` (0 fautes)
- `dokumentAblage.archivieren` (0 fautes)
- `dokumentAblage.geoeffnet` (0 fautes)
- `dokumentAblage.nachfuehren` (0 fautes)
- `dokumentAblage.papierLnAnlegen` (0 fautes) ‡
- `dokumentAblage.versionAnlegen` (0 fautes)
- `dokumentationRepository.erstellen` (0 fautes)
- `dokumentationRepository.postfachArchiv` (0 fautes)
- `dokumentationRepository.regelnSpeichern` (0 fautes)
- `dokumentationRepository.senden` (0 fautes)
- `durchfuehrungRepository.alleDurchgefuehrt` (0 fautes)
- `entscheidungRepository.vorschlagen` (0 fautes)
- `faelleRepository.antworten` (0 fautes)
- `fahrgemeinschaftenRepository.ablehnen` (0 fautes)
- `fahrgemeinschaftenRepository.aktualitaetPruefen` (0 fautes)
- `fahrgemeinschaftenRepository.bestaetigen` (0 fautes)
- `fahrgemeinschaftRepository.anlegen` (0 fautes)
- `fgRegelnRepository.setzen` (0 fautes)
- `fgVorschlagRepository.speichern` (0 fautes)
- `fuhrparkRepository.einstellungenSpeichern` (0 fautes)
- `fuhrparkRepository.ereignisSpeichern` (0 fautes)
- `fuhrparkRepository.fahrzeugAnfrageStellen` (0 fautes)
- `fuhrparkRepository.kfzKostenSpeichern` (0 fautes)
- `fuhrparkRepository.panneMelden` (0 fautes)
- `funktionenRepository.funktionenZuruecknehmen` (0 fautes)
- `kanalRepository.alsGelesen` (2 fautes)
- `kanalRepository.senden` (0 fautes)
- `kettenRepository.vorbereiten` (0 fautes)
- `klaerungRepository.fragen` (0 fautes)
- `koordinationRepository.berichtSpeichern` (0 fautes)
- `koordinationRepository.entscheidungSchliessen` (0 fautes)
- `koordinationRepository.entscheidungVertagen` (0 fautes)
- `koordinationRepository.zielSpeichern` (0 fautes)
- `kraftstoffRepository.lohnabzugVorschlagen` (0 fautes)
- `kraftstoffRepository.rueckzahlungAnfordern` (0 fautes)
- `kraftstoffRepository.verbrauchRegelnSpeichern` (0 fautes)
- `lnAnfrageRepository.anfordern` (0 fautes)
- `lnManagementRepository.ablehnen` (0 fautes)
- `lnManagementRepository.alsErhalten` (0 fautes)
- `lnManagementRepository.boxAkzeptieren` (0 fautes)
- `lnManagementRepository.boxNeuZuordnen` (0 fautes)
- `lnManagementRepository.dateiWiederherstellen` (0 fautes)
- `lnManagementRepository.entkoppeln` (0 fautes)
- `lnManagementRepository.neuZuordnen` (0 fautes)
- `lnPostfachRepository.ausnahmeSetzen` (0 fautes)
- `lnPostfachRepository.ausnahmeZuruecknehmen` (0 fautes)
- `lnPostfachRepository.erwartungBestaetigen` (0 fautes)
- `lnPostfachRepository.erwartungZuruecknehmen` (0 fautes) ‡
- `lohnKlaerungRepository.anlegen` (0 fautes)
- `lohnRepository.vmaRegelSetzen` (0 fautes)
- `lohnkostenRepository.hinterlegen` (3 fautes)
- `lohnRepository.konfigSetzen` (1 fautes)
- `lohnRepository.freigeben` (0 fautes)
- `lohnRepository.konditionenSetzen` (0 fautes)
- `lohnRepository.nachweisErzeugt` (0 fautes)
- `materialRepository.inventarSpeichern` (0 fautes)
- `materialRepository.nichtErhaltenMelden` (0 fautes)
- `nichtkonformitaetenRepository.erklaerungAnfordern` (0 fautes)
- `nichtkonformitaetenRepository.erklaerungZurueckziehen` (0 fautes)
- `nichtkonformitaetenRepository.korrekturMelden` (0 fautes)
- `nichtkonformitaetenRepository.ursacheFesthalten` (0 fautes)
- `nichtkonformitaetenRepository.wiedereroeffnen` (0 fautes)
- `notificationsRepository.letzteLesemarkierungZuruecknehmen` (0 fautes)
- `notificationsRepository.markAlleGelesen` (0 fautes)
- `planungRepository.planKonfliktWahlSetzen` (0 fautes)
- `planungRepository.praesenzSetzen` (0 fautes)
- `planungRepository.praesenzVerlassen` (2 fautes)
- `projekteRepository.anlegen` (0 fautes)
- `projekteRepository.katalogSetzen` (0 fautes) ‡
- `projekteRepository.loeschen` (0 fautes)
- `qmFreigabeRepository.freigabeErteilen` (0 fautes)
- `qmFreigabeRepository.freigabeZurueckziehen` (0 fautes)
- `rechnungRepository.ablehnen` (0 fautes)
- `rechnungRepository.vorschlagWiederherstellen` (0 fautes)
- `rechnungRepository.zeitraumZuordnen` (0 fautes)
- `rechte.schreibrechtSetzen` (0 fautes) †
- `rueckRepository.erinnern` (0 fautes)
- `rueckRepository.fallErledigt` (0 fautes) ‡
- `rueckRepository.validieren` (0 fautes) ‡
- `rueckRepository.verwerfen` (0 fautes) ‡
- `rueckRepository.zuruecknehmen` (0 fautes) ‡
- `sonstigeAntraegeRepository.antragStellen` (0 fautes)
- `sonstigeAntraegeRepository.genehmigungZuruecknehmen` (0 fautes)
- `sonstigeAntraegeRepository.tauschUmsetzen` (0 fautes)
- `statistikRepository.rechnungZeitraumZuruecksetzen` (0 fautes)
- `unterkunft.problemMelden` (0 fautes)
- `unterkunftEntscheidungRegelnRepository.parameterSetzen` (0 fautes)
- `unterkunftEntscheidungRepository.kandidatHinzufuegen` (0 fautes)
- `unterkunftRegelnRepository.setzen` (0 fautes)
- `unterkunftVertragRepository.anlegen` (0 fautes)
- `unterkunftZuordnungRepository.anlegen` (0 fautes)
- `verlaufRepository.richtigstellen` (0 fautes)
- `verwaltungRepository.dokumentTypEndgueltigLoeschen` (0 fautes)
- `verwaltungRepository.dokumentTypLoeschen` (0 fautes)
- `verwaltungRepository.dokumentTypWiederherstellen` (0 fautes)
- `verwaltungRepository.dokumentTypenDublettenZusammenfuehren` (0 fautes) †
- `verwaltungRepository.dokumentTypSpeichern` (0 fautes)
- `verwaltungRepository.funktionenSetzen` (0 fautes)
- `verwaltungRepository.kostenSpeichern` (0 fautes)
- `verwaltungRepository.kostenWiederherstellen` (0 fautes)
- `verwaltungRepository.personalakteTrennen` (0 fautes)
- `verwaltungRepository.psaArtikelWiederherstellen` (0 fautes)
- `verwaltungRepository.psaBestellungWiederherstellen` (0 fautes)
- `verwaltungRepository.psaLieferungStornieren` (0 fautes)
- `verwaltungRepository.schulungLoeschen` (0 fautes)
- `verwaltungRepository.schulungWiederherstellen` (0 fautes)
- `verwaltungRepository.standardTypenSicherstellen` (0 fautes) †
- `verwaltungRepository.uebertragVerfallAufheben` (0 fautes)
- `verwaltungRepository.urlaubVorlageEntfernen` (0 fautes)
- `verwaltungRepository.urlaubVorlageSetzen` (0 fautes) ‡
- `wirtschaftRegelnRepository.setzen` (0 fautes)
- `woerterbuchRepository.ablehnen` (0 fautes)
- `woerterbuchRepository.annehmen` (0 fautes)
- `zeitbefundRepository.abrechnungNachtragen` (0 fautes)
- `zeitbefundRepository.abrechnungSetzen` (0 fautes)
- `zeitbefundRepository.abwesenheitEintragen` (0 fautes)
- `zeitbefundRepository.korrigieren` (0 fautes)
- `zeitbefundRepository.melden` (0 fautes)
- `koordinationRepository.berichtWiederherstellen` (9 fautes) — gabarit `tor-koordinationRepository-berichtWiederherstellen` posé par CET le 07.11 (paquet CET), ligne retirée de la table « sans gabarit ».
- `distanzRepository.setzen` (7 fautes) — gabarit `tor-distanzRepository-setzen` posé par CET le 07.11 (paquet CET), ligne retirée de la table « sans gabarit ».
- `koordinationRepository.todoOrganisationZurueckziehen` (7 fautes) — gabarit `tor-koordinationRepository-todoOrganisationZurueckziehen` posé par CET le 07.11 (paquet CET), ligne retirée de la table « sans gabarit ».
- `fuhrparkRepository.versicherungSpeichern` (6 fautes) — gabarit `tor-fuhrparkRepository-versicherungSpeichern` posé par CET le 07.11 (paquet CET), ligne retirée de la table « sans gabarit ».
- `koordinationRepository.todoLoeschen` (6 fautes) — gabarit `tor-koordinationRepository-todoLoeschen` posé par CET le 07.11 (paquet CET), ligne retirée de la table « sans gabarit ».
- `koordinationRepository.todoNachricht` (6 fautes) — gabarit `tor-koordinationRepository-todoNachricht` posé par CET le 07.11 (paquet CET), ligne retirée de la table « sans gabarit ».
- `statistikRepository.kostenmodellZuruecksetzen` (6 fautes) — gabarit `tor-statistikRepository-kostenmodellZuruecksetzen` posé par CET le 07.11 (paquet CET), ligne retirée de la table « sans gabarit ».
- `koordinationRepository.berichtAnlageEntfernen` (5 fautes) — gabarit `tor-koordinationRepository-berichtAnlageEntfernen` posé par CET le 07.11 (paquet CET), ligne retirée de la table « sans gabarit ».
- `koordinationRepository.berichtArchivieren` (5 fautes) — gabarit `tor-koordinationRepository-berichtArchivieren` posé par CET le 07.11 (paquet CET), ligne retirée de la table « sans gabarit ».
- `koordinationRepository.todoOrganisationAkzeptieren` (5 fautes) — gabarit `tor-koordinationRepository-todoOrganisationAkzeptieren` posé par CET le 07.11 (paquet CET), ligne retirée de la table « sans gabarit ».
- `koordinationRepository.zielLoeschen` (5 fautes) — gabarit `tor-koordinationRepository-zielLoeschen` posé par CET le 07.11 (paquet CET), ligne retirée de la table « sans gabarit ».
- `koordinationRepository.zielRueckmelden` (5 fautes) — gabarit `tor-koordinationRepository-zielRueckmelden` posé par CET le 07.11 (paquet CET), ligne retirée de la table « sans gabarit ».
- `dispoNachrichtenRepository.senden` (7 fautes) — gabarit `tor-dispoNachrichtenRepository-senden` posé par CET le 07.11 (paquet CET), ligne retirée de la table « sans gabarit ».
- `dokumentAblage.akzeptanzZuruecknehmen` (0 fautes) — gabarit `tor-dokumentAblage-akzeptanzZuruecknehmen`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `dossierRepository.anlegen` (0 fautes) — gabarit `tor-dossierRepository-anlegen`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `erloesSchichtRepository.entfernen` (0 fautes) — gabarit `tor-erloesSchichtRepository-entfernen`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `erloesSchichtRepository.zuordnen` (0 fautes) — gabarit `tor-erloesSchichtRepository-zuordnen`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `ln.sakraAnschreiben` (0 fautes) — gabarit `tor-ln-sakraAnschreiben`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `notationRepository.bewertungLoeschen` (0 fautes) — gabarit `tor-notationRepository-bewertungLoeschen`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `notationRepository.schuldEntscheiden` (0 fautes) — gabarit `tor-notationRepository-schuldEntscheiden`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `notationRepository.stellungnahmeStatus` (0 fautes) — gabarit `tor-notationRepository-stellungnahmeStatus`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `notificationsRepository.markUngelesen` (0 fautes) — gabarit `tor-notificationsRepository-markUngelesen`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `notificationsRepository.quittungZuruecknehmen` (0 fautes) — gabarit `tor-notificationsRepository-quittungZuruecknehmen`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `todoRepository.aufgabeErinnerungenSenden` (0 fautes) — gabarit `tor-todoRepository-aufgabeErinnerungenSenden`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `todoRepository.vorschlagUebernehmen` (0 fautes) — gabarit `tor-todoRepository-vorschlagUebernehmen`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `zeitbefundRepository.abrechnungZuruecknehmen` (0 fautes) — gabarit `tor-zeitbefundRepository-abrechnungZuruecknehmen`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `zeitbefundRepository.istSetzen` (0 fautes) — gabarit `tor-zeitbefundRepository-istSetzen`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `zeitbefundRepository.korrekturAlsGelesen` (0 fautes) — gabarit `tor-zeitbefundRepository-korrekturAlsGelesen`, de CET-S1/S2/S3 (acceptés par C.rel-cet), posé au catalogue par CET le 07.11.
- `lnManagementRepository.akzeptieren` (5 fautes) — au catalogue : `tor-lnManagementRepository-akzeptieren`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iii+iv) ; son relevé reste dans l'historique git du registre.
- `funktionenRepository.funktionenBestaetigen` (5 fautes) — au catalogue : `tor-funktionenRepository-funktionenBestaetigen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+vi) ; son relevé reste dans l'historique git du registre.
- `lnManagementRepository.boxZuordnungAufheben` (9 fautes) — au catalogue : `tor-lnManagementRepository-boxZuordnungAufheben`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iii+iv) ; son relevé reste dans l'historique git du registre.
- `materialRepository.rueckgabeNeuEntscheiden` (8 fautes) — au catalogue : `tor-materialRepository-rueckgabeNeuEntscheiden`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iv) ; son relevé reste dans l'historique git du registre.
- `verwaltungRepository.psaBestellungLoeschen` (8 fautes) — au catalogue : `tor-verwaltungRepository-psaBestellungLoeschen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii+iv) ; son relevé reste dans l'historique git du registre.
- `chatRepository.nachrichtZuruecknehmen` (7 fautes) — au catalogue : `tor-chatRepository-nachrichtZuruecknehmen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv) ; son relevé reste dans l'historique git du registre.
- `dokumentAblage.akzeptieren` (4 fautes) — au catalogue : `tor-dokumentAblage-akzeptieren`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii+vi) ; son relevé reste dans l'historique git du registre.
- `dokumentAblage.freigeben` (4 fautes) — au catalogue : `tor-dokumentAblage-freigeben`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii+vi) ; son relevé reste dans l'historique git du registre.
- `dokumentAblage.korrekturAnfordern` (4 fautes) — au catalogue : `tor-dokumentAblage-korrekturAnfordern`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iii) ; son relevé reste dans l'historique git du registre.
- `dokumentAblage.zuordnen` (4 fautes) — au catalogue : `tor-dokumentAblage-zuordnen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iii+vi) ; son relevé reste dans l'historique git du registre.
- `fahrgemeinschaftenRepository.empfangZurueckziehen` (7 fautes) — au catalogue : `tor-fahrgemeinschaftenRepository-empfangZurueckziehen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+ii) ; son relevé reste dans l'historique git du registre.
- `fgProblemRepository.geklaert` (7 fautes) — au catalogue : `tor-fgProblemRepository-geklaert`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii) ; son relevé reste dans l'historique git du registre.
- `fgProblemRepository.wiederOeffnen` (7 fautes) — au catalogue : `tor-fgProblemRepository-wiederOeffnen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii) ; son relevé reste dans l'historique git du registre.
- `lnManagementRepository.akzeptanzZuruecknehmen` (8 fautes) — au catalogue : `tor-lnManagementRepository-akzeptanzZuruecknehmen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iii+iv) ; son relevé reste dans l'historique git du registre.
- `lnManagementRepository.dateiLoeschen` (7 fautes) — au catalogue : `tor-lnManagementRepository-dateiLoeschen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iii+iv) ; son relevé reste dans l'historique git du registre.
- `lnManagementRepository.tankbelegAufheben` (8 fautes) — au catalogue : `tor-lnManagementRepository-tankbelegAufheben`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iii+iv) ; son relevé reste dans l'historique git du registre.
- `lnManagementRepository.tankbelegZuordnen` (6 fautes) — au catalogue : `tor-lnManagementRepository-tankbelegZuordnen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iii+iv) ; son relevé reste dans l'historique git du registre.
- `materialRepository.bewegungLoeschen` (7 fautes) — au catalogue : `tor-materialRepository-bewegungLoeschen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iv) ; son relevé reste dans l'historique git du registre.
- `materialRepository.verbrauchsartSetzen` (7 fautes) — au catalogue : `tor-materialRepository-verbrauchsartSetzen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iii) ; son relevé reste dans l'historique git du registre.
- `nichtkonformitaetenRepository.massnahmeZurueckziehen` (3 fautes) — au catalogue : `tor-nichtkonformitaetenRepository-massnahmeZurueckziehen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+ii+iii) ; son relevé reste dans l'historique git du registre.
- `rechnungRepository.aufheben` (7 fautes) — au catalogue : `tor-rechnungRepository-aufheben`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i) ; son relevé reste dans l'historique git du registre.
- `sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` (7 fautes) — au catalogue : `tor-sonstigeAntraegeRepo-tauschKollegeAntwortZuruecknehmen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv) ; son relevé reste dans l'historique git du registre.
- `statistikRepository.rechnungZeitraumSetzen` (7 fautes) — au catalogue : `tor-statistikRepository-rechnungZeitraumSetzen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iii+v+vi) ; son relevé reste dans l'historique git du registre.
- `unterkunftZuordnungRepository.beenden` (7 fautes) — au catalogue : `tor-unterkunftZuordnungRepository-beenden`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii) ; son relevé reste dans l'historique git du registre.
- `unterkunftZuordnungRepository.wiederOeffnen` (7 fautes) — au catalogue : `tor-unterkunftZuordnungRepository-wiederOeffnen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii) ; son relevé reste dans l'historique git du registre.
- `verwaltungRepository.psaArtikelLoeschen` (7 fautes) — au catalogue : `tor-verwaltungRepository-psaArtikelLoeschen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii+iv) ; son relevé reste dans l'historique git du registre.
- `verwaltungRepository.urlaubStornieren` (8 fautes) — au catalogue : `tor-verwaltungRepository-urlaubStornieren`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii+iv) ; son relevé reste dans l'historique git du registre.
- `bestaetigungRepository.zeileEntfernt` (3 fautes) — au catalogue : `tor-bestaetigungRepository-zeileEntfernt`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv) ; son relevé reste dans l'historique git du registre.
- `bueroRepository.konditionSetzen` (6 fautes) — au catalogue : `tor-bueroRepository-konditionSetzen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : vi) ; son relevé reste dans l'historique git du registre.
- `chatRepository.archivieren` (6 fautes) — au catalogue : `tor-chatRepository-archivieren`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv) ; son relevé reste dans l'historique git du registre.
- `chatRepository.nachrichtBearbeiten` (6 fautes) — au catalogue : `tor-chatRepository-nachrichtBearbeiten`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv) ; son relevé reste dans l'historique git du registre.
- `chatRepository.reaktivieren` (6 fautes) — au catalogue : `tor-chatRepository-reaktivieren`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv) ; son relevé reste dans l'historique git du registre.
- `fahrgemeinschaftenRepository.mitfahrtAbsagen` (6 fautes) — au catalogue : `tor-fahrgemeinschaftenRepository-mitfahrtAbsagen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+ii) ; son relevé reste dans l'historique git du registre.
- `fuhrparkRepository.ereignisLoeschen` (6 fautes) — au catalogue : `tor-fuhrparkRepository-ereignisLoeschen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iv+vi) ; son relevé reste dans l'historique git du registre.
- `fuhrparkRepository.fuehrerscheinSetzen` (6 fautes) — au catalogue : `tor-fuhrparkRepository-fuehrerscheinSetzen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iv+vi) ; son relevé reste dans l'historique git du registre.
- `fuhrparkRepository.kfzKostenLoeschen` (6 fautes) — au catalogue : `tor-fuhrparkRepository-kfzKostenLoeschen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iv+vi) ; son relevé reste dans l'historique git du registre.
- `fuhrparkRepository.loeschen` (6 fautes) — au catalogue : `tor-fuhrparkRepository-loeschen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iv+vi) ; son relevé reste dans l'historique git du registre.
- `fuhrparkRepository.zuordnen` (6 fautes) — au catalogue : `tor-fuhrparkRepository-zuordnen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iv+vi) ; son relevé reste dans l'historique git du registre.
- `fuhrparkRepository.zuordnungPeriodeSpeichern` (6 fautes) — au catalogue : `tor-fuhrparkRepository-zuordnungPeriodeSpeichern`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iv+vi) ; son relevé reste dans l'historique git du registre.
- `koordinationRepository.berichtLoeschen` (6 fautes) — au catalogue : `tor-koordinationRepository-berichtLoeschen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iii+iv) ; son relevé reste dans l'historique git du registre.
- `koordinationRepository.berichtStatusSetzen` (6 fautes) — au catalogue : `tor-koordinationRepository-berichtStatusSetzen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+ii+iv) ; son relevé reste dans l'historique git du registre.
- `koordinationRepository.todoStatus` (6 fautes) — au catalogue : `tor-koordinationRepository-todoStatus`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iii) ; son relevé reste dans l'historique git du registre.
- `lnManagementRepository.boxManuellZuordnen` (5 fautes) — au catalogue : `tor-lnManagementRepository-boxManuellZuordnen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iii) ; son relevé reste dans l'historique git du registre.
- `lnManagementRepository.tankbelegDateiLoeschen` (7 fautes) — au catalogue : `tor-lnManagementRepository-tankbelegDateiLoeschen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv) ; son relevé reste dans l'historique git du registre.
- `lnManagementRepository.tankbelegZuordnungVerwerfen` (7 fautes) — au catalogue : `tor-lnManagementRepository-tankbelegZuordnungVerwerfen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iv) ; son relevé reste dans l'historique git du registre.
- `lohnRepository.freigabeZuruecknehmen` (1 fautes) — au catalogue : `tor-lohnRepository-freigabeZuruecknehmen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv) ; son relevé reste dans l'historique git du registre.
- `materialRepository.ausgabeStornieren` (6 fautes) — au catalogue : `tor-materialRepository-ausgabeStornieren`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iii+iv) ; son relevé reste dans l'historique git du registre.
- `materialRepository.bewegungMengeKorrigieren` (6 fautes) — au catalogue : `tor-materialRepository-bewegungMengeKorrigieren`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iv) ; son relevé reste dans l'historique git du registre.
- `materialRepository.fehlschlagAufheben` (6 fautes) — au catalogue : `tor-materialRepository-fehlschlagAufheben`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iv) ; son relevé reste dans l'historique git du registre.
- `materialRepository.fehlschlagVerbuchen` (6 fautes) — au catalogue : `tor-materialRepository-fehlschlagVerbuchen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iv) ; son relevé reste dans l'historique git du registre.
- `materialRepository.inventarLoeschen` (6 fautes) — au catalogue : `tor-materialRepository-inventarLoeschen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+ii+iv) ; son relevé reste dans l'historique git du registre.
- `materialRepository.stornoAufheben` (6 fautes) — au catalogue : `tor-materialRepository-stornoAufheben`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iv) ; son relevé reste dans l'historique git du registre.
- `nichtkonformitaetenRepository.bewerten` (4 fautes) — au catalogue : `tor-nichtkonformitaetenRepository-bewerten`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+vi) ; son relevé reste dans l'historique git du registre.
- `nichtkonformitaetenRepository.erklaerungAbgeben` (2 fautes) — au catalogue : `tor-nichtkonformitaetenRepository-erklaerungAbgeben`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+vi) ; son relevé reste dans l'historique git du registre.
- `nichtkonformitaetenRepository.sofortmassnahme` (4 fautes) — au catalogue : `tor-nichtkonformitaetenRepository-sofortmassnahme`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+vi) ; son relevé reste dans l'historique git du registre.
- `nichtkonformitaetenRepository.wirksamkeitPruefen` (4 fautes) — au catalogue : `tor-nichtkonformitaetenRepository-wirksamkeitPruefen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+vi) ; son relevé reste dans l'historique git du registre.
- `notationRepository.stellungnahmeLoeschen` (6 fautes) — au catalogue : `tor-notationRepository-stellungnahmeLoeschen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iv) ; son relevé reste dans l'historique git du registre.
- `notificationsRepository.ablehnungGrundKorrigieren` (3 fautes) — au catalogue : `tor-notificationsRepository-ablehnungGrundKorrigieren`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv) ; son relevé reste dans l'historique git du registre.
- `rechnungRepository.bestaetigen` (6 fautes) — au catalogue : `tor-rechnungRepository-bestaetigen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii) ; son relevé reste dans l'historique git du registre.
- `sonstigeAntraegeRepository.abzugStornieren` (6 fautes) — au catalogue : `tor-sonstigeAntraegeRepository-abzugStornieren`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv+vi) ; son relevé reste dans l'historique git du registre.
- `sonstigeAntraegeRepository.checkinBuchen` (6 fautes) — au catalogue : `tor-sonstigeAntraegeRepository-checkinBuchen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iv) ; son relevé reste dans l'historique git du registre.
- `sonstigeAntraegeRepository.tauschKollegeAntwort` (6 fautes) — au catalogue : `tor-sonstigeAntraegeRepository-tauschKollegeAntwort`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii) ; son relevé reste dans l'historique git du registre.
- `sonstigeAntraegeRepository.tauschZurueckziehen` (6 fautes) — au catalogue : `tor-sonstigeAntraegeRepository-tauschZurueckziehen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii) ; son relevé reste dans l'historique git du registre.
- `statistikRepository.eigeneKostenSpeichern` (6 fautes) — au catalogue : `tor-statistikRepository-eigeneKostenSpeichern`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii+vi) ; son relevé reste dans l'historique git du registre.
- `verwaltung.dokumentRegelSetzen` (6 fautes) — au catalogue : `tor-verwaltung-dokumentRegelSetzen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv (gabarit écarté)) ; son relevé reste dans l'historique git du registre.
- `verwaltungRepository.dokumentEndgueltigLoeschen` (6 fautes) — au catalogue : `tor-verwaltungRepository-dokumentEndgueltigLoeschen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+ii) ; son relevé reste dans l'historique git du registre.
- `verwaltungRepository.dokumentWiederherstellen` (6 fautes) — au catalogue : `tor-verwaltungRepository-dokumentWiederherstellen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+ii) ; son relevé reste dans l'historique git du registre.
- `verwaltungRepository.psaArtikelSpeichern` (5 fautes) — au catalogue : `tor-verwaltungRepository-psaArtikelSpeichern`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii) ; son relevé reste dans l'historique git du registre.
- `verwaltungRepository.psaBestellungLiefern` (5 fautes) — au catalogue : `tor-verwaltungRepository-psaBestellungLiefern`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii+iv) ; son relevé reste dans l'historique git du registre.
- `verwaltungRepository.psaBestellungSpeichern` (5 fautes) — au catalogue : `tor-verwaltungRepository-psaBestellungSpeichern`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii) ; son relevé reste dans l'historique git du registre.
- `verwaltungRepository.schulungSpeichern` (5 fautes) — au catalogue : `tor-verwaltungRepository-schulungSpeichern`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : vi) ; son relevé reste dans l'historique git du registre.
- `verwaltungRepository.uebertragVerfallBuchen` (5 fautes) — au catalogue : `tor-verwaltungRepository-uebertragVerfallBuchen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : v) ; son relevé reste dans l'historique git du registre.
- `verwaltungRepository.urlaubVerbuchen` (5 fautes) — au catalogue : `tor-verwaltungRepository-urlaubVerbuchen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iii+iv) ; son relevé reste dans l'historique git du registre.
- `befundRepository.befundAnlegen` (5 fautes) — au catalogue : `tor-befundRepository-befundAnlegen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i) ; son relevé reste dans l'historique git du registre.
- `bueroRepository.pruefen` (5 fautes) — au catalogue : `tor-bueroRepository-pruefen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iv) ; son relevé reste dans l'historique git du registre.
- `chatRepository.alsGelesen` (5 fautes) — au catalogue : `tor-chatRepository-alsGelesen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv) ; son relevé reste dans l'historique git du registre.
- `chatRepository.lesungZuruecknehmen` (5 fautes) — au catalogue : `tor-chatRepository-lesungZuruecknehmen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv) ; son relevé reste dans l'historique git du registre.
- `chatRepository.senden` (5 fautes) — au catalogue : `tor-chatRepository-senden`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii) ; son relevé reste dans l'historique git du registre.
- `dokumentregisterZeigerRepository.zeigerSetzen` (3 fautes) — au catalogue : `tor-dokumentregisterZeigerRepository-zeigerSetzen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i) ; son relevé reste dans l'historique git du registre.
- `durchfuehrungRepository.sakraMeldung` (6 fautes) — au catalogue : `tor-durchfuehrungRepository-sakraMeldung`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii) ; son relevé reste dans l'historique git du registre.
- `fahrgemeinschaftenRepository.empfangBestaetigen` (5 fautes) — au catalogue : `tor-fahrgemeinschaftenRepository-empfangBestaetigen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+ii) ; son relevé reste dans l'historique git du registre.
- `fuhrparkRepository.speichern` (5 fautes) — au catalogue : `tor-fuhrparkRepository-speichern`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+vi) ; son relevé reste dans l'historique git du registre.
- `koordinationRepository.berichtAlsGelesen` (3 fautes) — au catalogue : `tor-koordinationRepository-berichtAlsGelesen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iv+vi) ; son relevé reste dans l'historique git du registre.
- `koordinationRepository.berichtAnlageNachreichen` (3 fautes) — au catalogue : `tor-koordinationRepository-berichtAnlageNachreichen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iv) ; son relevé reste dans l'historique git du registre.
- `koordinationRepository.berichtGelesen` (3 fautes) — au catalogue : `tor-koordinationRepository-berichtGelesen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+v) ; son relevé reste dans l'historique git du registre.
- `koordinationRepository.todoSpeichern` (5 fautes) — au catalogue : `tor-koordinationRepository-todoSpeichern`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii) ; son relevé reste dans l'historique git du registre.
- `lnManagementRepository.tankbelegZuordnungFreigeben` (5 fautes) — au catalogue : `tor-lnManagementRepository-tankbelegZuordnungFreigeben`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+iv) ; son relevé reste dans l'historique git du registre.
- `lnManagementRepository.zeitraumAlleZuordnen` (5 fautes) — au catalogue : `tor-lnManagementRepository-zeitraumAlleZuordnen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i) ; son relevé reste dans l'historique git du registre.
- `materialRepository.bewegungBuchen` (5 fautes) — au catalogue : `rz-mat-ausgabe`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii) ; son relevé reste dans l'historique git du registre.
- `nichtkonformitaetenRepository.erfassen` (2 fautes) — au catalogue : `tor-nichtkonformitaetenRepository-erfassen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii+vi) ; son relevé reste dans l'historique git du registre.
- `nichtkonformitaetenRepository.massnahmeHinzufuegen` (3 fautes) — au catalogue : `tor-nichtkonformitaetenRepository-massnahmeHinzufuegen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+vi) ; son relevé reste dans l'historique git du registre.
- `nichtkonformitaetenRepository.schliessen` (2 fautes) — au catalogue : `tor-nichtkonformitaetenRepository-schliessen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+vi) ; son relevé reste dans l'historique git du registre.
- `notificationsRepository.erinnern` (2 fautes) — au catalogue : `tor-notificationsRepository-erinnern`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv) ; son relevé reste dans l'historique git du registre.
- `sonstigeAntraegeRepository.vorschussAbziehen` (5 fautes) — au catalogue : `tor-sonstigeAntraegeRepository-vorschussAbziehen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii+iv+vi) ; son relevé reste dans l'historique git du registre.
- `unterkunftRepository.anlegen` (5 fautes) — au catalogue : `tor-unterkunftRepository-anlegen`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iii+vi) ; son relevé reste dans l'historique git du registre.
- `dokumentAblage.unterschreiben` (3 fautes) — au catalogue : `tor-dokumentAblage-unterschreiben`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : i+vi) ; son relevé reste dans l'historique git du registre.
- `lehrenRepository.lehreSchreiben` (3 fautes) — au catalogue : `tor-lehrenRepository-lehreSchreiben`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : iv) ; son relevé reste dans l'historique git du registre.
- `materialRepository.annahmeKorrigieren` (1 fautes) — au catalogue : `tor-materialRepository-annahmeKorrigieren`. Ligne « sans gabarit » retirée par CET le 07.11 (cause qu'elle portait : ii+iii+iv) ; son relevé reste dans l'historique git du registre.

---

## 15.10.2026, 23 h 15 — TROIS PORTES `fuhrpark` QUE JE N'ÉCRIS PAS, ET LE MOTIF EST LE MÊME POUR LES TROIS

Tête `1b137977e`. Ces trois portes sont dans ma classe **ÉCRIRE** (leur ancre existe, leurs gestes
portent des valeurs réelles) et je les laisse pourtant vides. **Le motif n'est ni l'ancre ni la
valeur : c'est qu'aucun formulaire de création de cet écran ne porte un champ `id`.**

| porte | fautes | l'ancre | ce qui manque |
|---|---:|---|---|
| `fuhrparkRepository.speichern` | 3 | `fuhrpark-fahrzeug-anlegen` (`FuhrparkBereich.jsx:298`) existe | le formulaire n'a **aucun champ `id`** |
| `fuhrparkRepository.versicherungSpeichern` | 3 | `fuhrpark-versicherung-anlegen` (`:1882`) existe | idem |
| `fuhrparkRepository.versicherungLoeschen` | 3 | `fuhrpark-versicherung-loeschen` (`:1896`) existe | l'`id` que son producteur ne peut pas poser |

**La mesure, et elle est nette.** Le dépôt HONORE un `id` passé :
`{ id: fahrzeug.id || uid(), …}` (`src/modules/fuhrpark/repository.js:262-264`). Mais l'état du
formulaire part de `LEERES_FORMULAR`, qui porte **`id: null`** (`FuhrparkBereich.jsx:85-89`), posé
tel quel par « ＋ Fahrzeug hinzufügen » (`:470`), et le formulaire ne rend aucun champ `id`
(`:301-339`). **Par l'écran, la fiche naît donc avec un `uid()`**, jamais avec le `vt2609-fz-09`
que le geste demande. Même forme au contrat d'assurance (`:1882-1890`).

**POURQUOI JE NE L'ÉCRIS PAS QUAND MÊME.** Un gabarit qui remplirait les champs réels et cliquerait
Speichern **passerait VERT** : l'`erwartet` de ces gestes compte des ÉCRITURES, et une fiche est bien
écrite. Mais elle porte un AUTRE id, donc tout ce qui la nomme ensuite — `loeschen`,
`versicherungLoeschen`, la cascade — ne la retrouve pas. **Ce serait un vert qui casse la porte
suivante, et c'est exactement ce que ce registre s'interdit.**

**ET LA RUPTURE TOUCHE UNE PORTE QUE J'AI ÉCRITE AUJOURD'HUI, je l'inscris plutôt que d'attendre
qu'on la trouve.** La carte de `fuhrparkRepository.loeschen` pose en condition « le véhicule
vt2609-fz-09 existe (**posé par speichern**) », et j'ai vérifié au tableau de marche que `speichern`
joue bien avant (rang 149 à 13:00 contre 163 à 13:01, le 2026-11-30). **Mais par l'écran ce
producteur ne peut pas produire CET id.** Deux cas, et ils ne coûtent pas la même chose :

- **le monde d'essai porte `vt2609-fz-09`** (semé par le banc — ce que la condition de la carte
  sous-entend) : mon gabarit est juste et joue ;
- **le monde ne le porte pas** : la carte du véhicule n'existe pas, l'ancre est absente, et le geste
  **ÉCHOUE BRUYAMMENT** (`aktion-fehlt` sur un geste qui attend « ok »). **Ce n'est pas un faux
  vert, c'est un échec lisible** — et c'est pourquoi je laisse le gabarit viser `data-id` au lieu de
  viser la carte par son Kennzeichen : « HD-VT 2609 » rendrait le pas vert même quand la chaîne n'a
  pas produit ce que la carte promet, et masquerait la rupture.

**LE CADRE PLUS LARGE, mesuré pour que personne ne s'en alarme à tort : 398 gestes sur 70 portes
nomment un id `vt2609-*`** (contre 414 gestes qui portent un remplacement `<…>`). **Ce n'est PAS
398 ruptures** : le préfixe `vt2609-` est précisément la convention d'un monde SEMÉ
(`vt2609-bericht-einsatzleiter-01`, `vt2609-psa-art-weste`, `vt2609-uk-03`), et une bonne partie du
catalogue vit déjà très bien dessus. **L'anomalie est étroite** : elle ne concerne que les portes
dont la carte nomme un geste D'ÉCRAN comme producteur de l'id, alors que le formulaire de cet écran
part de `id: null`. **La question à trancher est donc une question de MONDE D'ESSAI, pas de
gabarit** : soit le banc sème ces objets avec les id que les gestes nomment (et alors la mention
« posé par speichern » de la carte est trompeuse mais inoffensive), soit les gestes relisent l'id.
**Routé à la coordination le 15.10 ; je n'écris pas un gabarit qui passerait vert en écrivant un
autre id.**

---

## 16.10.2026, 00 h 30 — TROIS PORTES `fuhrpark` DE PLUS, ET UNE CLASSE DE DANGER QUE JE NOMME POUR LES CINQ PRODUCTEURS

Tête `2498cec2e`.

### ① `fuhrparkRepository.fahrzeugDokumentAnlegen` (3 fautes) — **L'ÉCRAN FABRIQUE L'ID**

Le Fahrzeugpostfach téléverse, et son handler écrit :

```
const dateiId = "file-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
await saveFile(dateiId, prep);
await fp.fahrzeugDokumentAnlegen({ fahrzeugId: f.id, art, titel: prep.name, dateiId, dateiName: prep.name, wer });
```

(`src/modules/fuhrpark/components/FuhrparkBereich.jsx`, `upload`, vers `:1012-1020`.)

**Deux des six clefs du geste ne peuvent donc PAS être écrites par l'écran** : `dateiId`
(« file-lauf4-fz08-schein » demandé, `file-<Date.now()>-<alea>` écrit) et `titel`
(« Fahrzeugschein AB-VT 2608 » demandé, **le nom du fichier** écrit, `titel: prep.name`).
Un gabarit passerait vert en rangeant une pièce **sous un autre id et un autre titre**, et
`fahrzeugDokumentLoeschen`, qui vise ensuite `[data-id="${eingabe.id}"]`, ne la retrouverait pas.
**Même refus raisonné que `speichern` et les deux `versicherung` : je n'écris pas.**

### ② `fuhrparkRepository.protokollAnlegen` (3 fautes) — **LA FEUILLE N'A PAS UNE SEULE ANCRE**

Celle-là, je l'avais classée « à écrire » et ses gestes portent de vraies valeurs
(`fahrzeugId`, `maId`, `art`, `km`, `tank`, `zustand`, `maengel`, `bedingungenOk`, …).
**Et l'instrument qui cherche les id fabriqués l'avait signalée : c'était un FAUX POSITIF**, et c'est
important de le dire — l'id fabriqué là-bas est celui de la **SIGNATURE**
(`unterschriftId = crypto.randomUUID()`, `FahrzeugProtokollSheet.jsx:71`), pas celui du
procès-verbal, que le dépôt pose lui-même et que le geste ne nomme pas.

Ce qui l'arrête est ailleurs : **`src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx` ne
porte AUCUN `data-anker` ni `data-testid`** — vérifié sur tout le fichier. Ses sept champs sont des
`.inp` et des `.inp.ta` nus (`:115` Mitarbeiter, `:142` km, `:147` Tankstand en JosanWahl, `:154`
Zustand, `:156` Mängel, `:159` Bedingungen, `:162` et `:165` deux cases), plus un `SignaturPad`
(`:170`) qui demande un pas `zeichne`. **Sept champs visés par leur rang sur une feuille à blocs
conditionnels, c'est exactement comme on clique le champ du voisin** — et un `km` écrit dans le
`Zustand` passerait vert. Je m'y refuse pour la même raison qu'aux cinq boutons de verdict des Ziele.
**Quelques `data-anker` sur cette seule feuille la débloquent** : c'est une demande d'ANC, et elle
est petite.

### ③ ET LA CLASSE DE DANGER, POUR QUE PERSONNE NE LA REDÉCOUVRE À SES FRAIS

**Avant d'écrire un gabarit, demander : l'écran ÉCRIT-IL l'id que le geste nomme, ou en fabrique-t-il
un ?** Si l'écran le fabrique, le gabarit **passe vert et casse la porte suivante** — c'est le pire
des quatre états du faux vert, parce qu'il se paie deux portes plus loin et qu'on en accuse la
mauvaise.

J'ai cherché la forme mécaniquement : un appel `await <x>.<porte>({ id … })` avec une fabrique d'id
(`uid()`, `Date.now()`, `randomUUID()`) dans les 25 lignes qui précèdent. **27 méthodes sortent**,
dont aux sites d'appel des composants : `anschlaegeRepository.erstellen` / `.aendern` / `.erinnern`
(K2), `sonstigeAntraegeRepository.antragStellen` (S2), `materialRepository.bewegungBuchen` /
`.rueckgabeEinreichen` / `.transferBuchen` / `.uebergabeBestaetigen` (S3),
`kraftstoffRepository.tankbelegDirektAnlegen` / `.tankbelegMehrfachZuordnen` (S3),
`koordinationRepository.todoSpeichern` / `.todoNachricht`, `chatRepository.senden`,
`statistikRepository.eigeneKostenSpeichern`, `fuhrparkRepository.fahrzeugDokumentAnlegen` /
`.panneStatusSetzen` / `.protokollAnlegen` (moi).

**ET LA PRÉCISION DE CET INSTRUMENT EST FAIBLE, je l'ai mesurée sur mon propre lot : des 3 portes
qu'il m'a signalées, UNE est vraiment cassée (`fahrzeugDokumentAnlegen`) et DEUX sont des faux
positifs** — l'id fabriqué appartient à un objet VOISIN : une signature pour `protokollAnlegen`, une
facture jointe pour `panneStatusSetzen` (qui passe bien `id: e.id`, l'id réel de l'événement).
**C'est donc un CRIBLE pour aller lire, jamais un verdict** : une porte sur trois, dans mon
échantillon. Le test qui tranche est à la main, en trois lignes de lecture : *la clef que le geste
nomme est-elle celle que le handler passe, ou une autre ?*


---

## 16.10.2026 — TROIS PORTES DONT LA NOTE EST TOMBÉE ET QUI RESTENT POURTANT SANS GABARIT, AVEC LE MOTIF MESURÉ (lot S3, et je n'écris rien dans son lot : je rends la lecture)

Le crible de la classe E (`rezepte/NOTES-PERIMEES-DU-DREHBUCH.md`) a montré que les notes de
`kraftstoffRepository.annehmen`, `.belegEinreichen` et `.belegPruefen` sont **fausses sur l'arbre du
jour** : K16 a posé leurs prises le 13.10. **Je suis allé voir si elles étaient pour autant
écrivables. Elles ne le sont pas, et pas pour la raison que leur note donnait.** Voilà la lecture,
pour que personne ne la refasse — lignes relues sur `5a2160d13`.

**LE BLOCAGE COMMUN, ET IL EST DANS LE DREHBUCH, PAS DANS L'ÉCRAN.** Les trois portes nomment leur
objet **`« nr <n> »`** (`anfrage: "nr 1"`, `beleg: "nr 13"`) — 60 gestes écartés au total. Or
**`nr` n'existe NULLE PART dans l'app** : `grep` sur `src/modules/kraftstoff/repository.js`, sur
`LeitstandAnfragen.jsx` et sur `LeitstandBelege.jsx` ne le trouve pas une seule fois. Ce n'est ni un
champ du modèle, ni une colonne affichée : c'est une **numérotation interne du Drehbuch sans
contrepartie**. Un gabarit ne peut donc pas viser l'objet que le geste nomme, quelle que soit la
qualité des ancres. **C'est une normalisation de Drehbuch qu'il faut, pas une ancre** — et c'est le
même défaut, à l'identique, que celui mesuré le même jour sur
`fuhrparkRepository.kfzKostenSpeichern`, où la même voiture est nommée de trois façons.

| porte | écartés | la prise existe (et où) | ce qui bloque VRAIMENT, mesuré |
| --- | --- | --- | --- |
| `kraftstoffRepository.belegPruefen` | 18 | `LeitstandBelege.jsx:81` — `data-anker="kraftstoff.beleg-pruefung" data-beleg={b && b.id}`, et la feuille est montée **DANS** la carte (`:342`) | La clef est l'**id du Beleg**, que le geste ne porte pas (il porte `beleg: "nr 1"` + `betragFinal`). La carte (`:243`) n'a aucune clef et n'affiche que `{a.name || a.maId}` — jamais le `nr`. L'ancre du bouton (`:165`) est donc atteignable, mais **sur la mauvaise carte une fois sur huit**. |
| `kraftstoffRepository.annehmen` | 22 | `LeitstandAnfragen.jsx:228-229` — `data-anker="kraftstoff.anfrage" data-anfrage={a.id}` | Trois obstacles, et le premier suffit. ① **Mesuré : par (jour, Mitarbeiter nommé) les 20 écartés à `anfrage` sont TOUS UNIQUES** (20 couples, 20 fois une seule demande) — l'homme SERAIT donc un discriminant ; mais la carte affiche `{a.name || a.maId}` (`:233`), le **NOM** (« Camille Perrin »), quand le geste porte `mitarbeiter: "M03"`, un **CODE**. ② Le « ✓ Annehmen » est **éteint jusqu'à `dateiGeprueft`** (`:442-443`, titre « Bitte zuerst den hochgeladenen Beleg öffnen ») : il faut d'abord OUVRIR le justificatif, un pas de plus à ancrer. ③ Derrière, la `notiz` est **obligatoire** et son `<textarea className="inp ta">` (`:479-481`) ne porte aucune ancre, et le fieldset Unterkunft-Prüfung (`:484`) n'apparaît que sous condition. |
| `kraftstoffRepository.belegEinreichen` | 21 | `MeineAnfragen.jsx:376` — `data-anker="mitarbeiter-kraftstoff-beleg" data-id={a.id}` | ① L'acteur est l'homme lui-même et **les 20 écartés sont chacun la seule demande de leur couple (jour, acteur)** — mais l'écran rend **TOUTES** ses demandes (`anfragen.map`, `:372`), donc l'unicité entre GESTES n'est pas l'unicité à l'ÉCRAN ; le discriminant honnête serait le `data-status={st.key}` du jeton (`:384`), une CLEF et non un mot traduit, en ancre FIXE du geste. ② Mais le formulaire `BelegUpload` (`:36-182`) **ne porte aucune ancre** : son `<input type="file">` est caché et sans id (`:120`) — servable, mais seulement par sa structure — et la seule prise stable est la classe du bouton d'envoi, `button.btn-prim.kf-beleg-send` (`:156`). ③ **ET LE GESTE PORTE UNE VALEUR QUE L'ÉCRAN NE SAIT PAS RECEVOIR** : `tankstelle: "Shell A5"`, alors que `MeineAnfragen.jsx` **n'a aucun champ Tankstelle** (`grep`, zéro occurrence) ; la porte l'accepte (`repository.js:637`) mais l'écran ne la remplit que par l'**OCR de la photo** (`:689`, `clean(tankstelle) || erstStation(ocrTickets)`). Un gabarit écrirait donc un objet DIFFÉRENT de celui que le geste décrit. |

**ET LE ③ DE LA DERNIÈRE LIGNE EST UN DÉFAUT D'APP, QUE JE NOMME SANS LE RÉPARER** : le Mitarbeiter
ne peut **pas corriger la station** que l'OCR a lue sur son ticket. La porte sait recevoir la valeur,
l'écran ne la demande jamais. Un `<input>` Tankstelle dans `BelegUpload`, à côté du montant, ferme la
porte — et rend 21 gestes écrivables du même coup. Routé aux ANC avec le reste.

---

## 16.10.2026 — `fuhrparkRepository.panneStatusSetzen` : MA NOTE DU 14.10 EST PÉRIMÉE, LA PORTE RESTE SANS GABARIT, ET LES DEUX RAISONS SONT NEUVES

**CE QUE JE DISAIS LE 14.10, ET QUI EST FAUX CE SOIR.** « Les cartes Ereignis
(`FuhrparkBereich.jsx:1691-1704`, `.kf-item key=e.id`) n'ont ni ancre ni id. » **Relu sur
`3fe040d39` : la carte porte aujourd'hui TROIS attributs** — `data-fuhrpark-key={e.id}`,
`data-anker="fuhrpark-panne-erledigt"` et `data-id={e.id}` (`:1691`) — et les deux boutons du cycle
en portent aussi (`:1719` `fuhrpark-panne-schaetzen`, `:1725` `fuhrpark-panne-leitung`, tous deux avec
`data-id={e.id}`). **Ma note avait l'âge de celles qui sont tombées ce soir, et elle tombe avec
elles.** Je l'écris avant tout le reste : un registre qui ne se relit pas vaut un Drehbuch qui ne se
relit pas.

**ET LA CLEF N'EST PLUS LE PROBLÈME NON PLUS.** La carte AFFICHE la plaque
(`<b className="kf-item-t">{info.ic} {typLabel} · {e.kennzeichen}…</b>`, `:1693`), et les gestes
portent `fahrzeug: "KA-VT 2603"` — donc
`[data-anker="fuhrpark-panne-erledigt"]:has(b.kf-item-t:has-text("${eingabe.fahrzeug}"))` désigne la
bonne carte, avec une valeur du GESTE et non un mot d'écran.

**CE QUI L'ARRÊTE MAINTENANT, PREMIÈREMENT : L'ANCRE DU GESTE « ERLEDIGT » EST SUR LA CARTE, PAS SUR
LE BOUTON QUI LE FAIT.** `data-anker="fuhrpark-panne-erledigt"` est posée sur le `.kf-item`
(`:1691`), tandis que le bouton `✓ Erledigt` de la branche `an_leitung` (`:1731`) est un
`<button className="btn-ghost sm">` **NU**. L'ancre existe donc — mon épreuve « ÉCRIRE » la trouve,
et c'est pour ça que la porte était classée là — **mais elle ne nomme pas le geste qu'elle prétend
nommer**. ⟶ **Demande d'une ligne : `data-anker="fuhrpark-panne-erledigt" data-id={e.id}` sur le
bouton de `:1731`**, et une ancre neutre (`fuhrpark-panne`, ou ses seules clefs) sur la carte. C'est
l'idiome que les deux autres boutons du même bloc suivent déjà.

**DEUXIÈMEMENT, ET C'EST STRUCTUREL : UNE PORTE, TROIS CHEMINS, ET LE CATALOGUE N'EN PORTE QU'UN.**
Le cycle de la panne est un ESCALIER (`gemeldet → geschaetzt → an_leitung → erledigt`, Wortlaut
23.07, `:1703-1704`) et l'écran ne rend QUE la marche courante : viser `geschaetzt` demande de
remplir `input.inp.w-betrag` puis de cliquer `fuhrpark-panne-schaetzen` (`:1716-1720`) ; viser
`an_leitung` demande un seul clic sur `fuhrpark-panne-leitung` (`:1725`) ; viser `erledigt` demande
le bouton nu de `:1731`. **Trois listes de pas pour un seul `tor`.** Or l'appariement du catalogue se
fait par `tor` quand le geste ne nomme pas sa famille, et **deux familles déclarant le même `tor`
n'en élisent aucune** (garde 1, `ecran/rezepte.mjs:26-27`). Les 9 gestes à valeurs réelles se
répartissent sur les trois marches. **Un gabarit qui en choisit une casserait les deux autres** — soit
en exigeant un `kosten` que la marche n'a pas, soit en cliquant un bouton absent. Je ne l'écris pas.
⟶ **Ce qui ferme cette porte est un `rezept.familie` par variante dans le Drehbuch** (le catalogue le
lit déjà en priorité, `rezepte.mjs:111-115`), ou trois `tor` distincts. **Décision de Drehbuch, pas
de catalogue.**

## 16.10.2026 — QUATRE PORTES `fahrgemeinschaft` QUE JE N'ÉCRIS PAS : ELLES N'ONT PAS DE GESTE D'ÉCRAN, ET LES DEUX PORTES QUI LES DÉCLENCHENT SONT DÉJÀ ÉCRITES

Elles arrivaient dans la tranche rendue à CET-S1 (tableau `ÉCRIRE`, 3 fautes
chacune, **12 fautes en tout**), avec une ancre nommée qui résout :

- `fahrgemeinschaftRepository.fahrerAusgefallen`
- `fahrgemeinschaftenRepository.fahrerAusgefallen`
- `fahrgemeinschaftRepository.fahrerZurueck`
- `fahrgemeinschaftenRepository.fahrerZurueck`

**AUCUN COMPOSANT NE LES APPELLE.** Mesuré sur tout `src/` hors essais : les
seuls fichiers qui prononcent ces deux noms sont
`src/modules/fahrgemeinschaft/repository.js` (qui les définit, l.447/478 et
l.1037/1074, plus les deux façades l.1369/1374) et
`src/modules/durchfuehrung/repository.js` (qui les importe l.32). **Zéro `.jsx`.**

Dans `durchfuehrung`, elles sont enveloppées par deux fonctions **privées au
fichier** — `fahrerAusfall` (l.99) et `fahrerWiederDa` (l.105) — appelées en
best-effort depuis trois endroits, tous à l'intérieur d'un AUTRE geste :

| appel | depuis | quand |
|---|---|---|
| `fahrerAusfall` | `durchfuehrungRepository.setzen` (l.413) | le statut devient `nicht_durchgefuehrt` |
| `fahrerWiederDa` | `durchfuehrungRepository.setzen` (l.474) | on dément un `nicht_durchgefuehrt` |
| `fahrerWiederDa` | `durchfuehrungRepository.alleDurchgefuehrt` (l.586) | le démenti en lot |

Le fichier le dit lui-même (l.85-97, S63) : *« l'homme de S63 n'est pas supprimé
— il n'est simplement PAS VENU »*, et *« best-effort comme `melde` : un
transport muet ne fait pas échouer le constat lui-même »*. Ce n'est pas une
porte qu'un humain pousse, c'est la conséquence d'un constat.

**ET LES DEUX PORTES QUI LES DÉCLENCHENT ONT DÉJÀ LEUR GABARIT DANS CE
CATALOGUE** : `durchfuehrung-setzen-nicht-durchgefuehrt` et
`tor-durchfuehrungRepository-alleDurchgefuehrt`. Jouer l'un de ces deux
gabarits exécute déjà le code de ces quatre portes.

**MOTIF DU REFUS.** Écrire un gabarit ici reviendrait à inventer un geste
d'écran qui n'existe pas : l'ancre nommée dans le tableau,
`einsatzleiter-fg-fahrer-fehlt` (`FgProbleme.jsx:68`), est un
`<div className="drow">` qui **AFFICHE** un problème — un lecteur, pas un
bouton. Les deux seuls boutons de ce fichier (`fg-problem-klaeren` l.72,
`fg-problem-wieder-oeffnen` l.97) appartiennent à `fgProblemRepository`, le
domaine de K2. Un gabarit qui cliquerait l'ancre de la ligne cliquerait un
conteneur, et un gabarit qui cliquerait un de ces deux boutons écrirait dans
le lot d'un autre.

**CE QUI RESTE À FAIRE, ET CE N'EST PAS UN GABARIT.** Si l'on veut que ces
quatre portes comptent comme couvertes, c'est à l'instrument de le dire : les
deux gabarits de `durchfuehrung` les exécutent. La demande va à qui tient le
compte des portes, pas au catalogue.

## 07.11.2026 — PAQUET CET, PREMIER PAS (tête `39f14f7cc` + `coord/l4-cet-t24`, train 24 déployé)

Mesuré par `node scripts/v10/lauf4/ecran/pruefen.mjs --rezepte rezepte` :
- base `39f14f7cc` : 5 337 jouables, 565 à blanc, 1 400 à reprendre ;
- après ce pas : **5 341 jouables, 541 à blanc, 1 396 à reprendre**, 0 faute de schéma, 0 gabarit refusé.

**Quatre portes reçoivent leur gabarit.** Elles se désignent par leur TITRE, faute d'id écrivable : l'id du geste est de la prose. C'est la forme de `732e86269`.
- `koordinationRepository.todoLoeschen` : vue `todosall`, la corbeille, le motif obligatoire, `bestaetige`.
- `koordinationRepository.todoNachricht` : vue `todosall`, « 💬 Kommentare », le champ, Entrée.
- `koordinationRepository.todoOrganisationAkzeptieren` : vue `ueberwachung`, un seul pas.
- `koordinationRepository.todoOrganisationZurueckziehen` : vue `ueberwachung`, le motif, « Zurücknehmen », `bestaetige`.

Les quatre exigent `titel`. Tant que la table FAKTEN (`kontrollen.mjs`, lot **K4**) ne le donne pas, leurs gestes sont REFUSÉS, cause `rezept`, clef nommée : cause (ii), à K4. Le titre est déjà écrit dans la prose de l'id, par exemple « Keine kritische Schicht unbestätigt » et « Keine Lohnfreigabe durch Dokumente ».

**Deux gabarits repris de `l4c-cet` sont ALIGNÉS sur la base**, et ils perdent 6 « jouables » qui étaient de faux verts :
- `koordinationRepository.berichtGelesen` ;
- `koordinationRepository.berichtAnlageNachreichen`.

Tous deux interpolaient `${eingabe.id}`, et cet id vaut « <id du Bericht « … »> ». C'est le défaut que `732e86269` a corrigé pour `berichtAlsGelesen`. Ils passent par `titel`, avec la même dette vers K4.

**Deux portes reçoivent un MOTIF, sans gabarit :**
- `koordinationRepository.todoPruefungAufheben` : **les FAKTEN se contredisent.** L'id nomme « LN abgelehnt: VT2609-B04 », le `titel` du même geste dit « Bestätigung von M04 ausstehend ». Un gabarit par titre viserait une autre tâche que la porte. À K4 de dire laquelle est la vraie ; le gabarit s'écrit ensuite en une ligne, sur le modèle de `todoLoeschen` (ancre `koordination.koordination.todo-pruefung-aufheben`, `TeamleiterBereich.jsx:870`).
- `koordinationRepository.todoOrganisation` : **cause (i), la valeur ne se construit pas.** `organisationDeadline` est un horodatage ISO (« 2026-11-30T00:00:00.000Z »). Le champ `DatumFeld` (`TodoEcke.jsx:639`) attend AAAA-MM-JJ. En plus, l'id est de la prose et les ancres sont clefées par `data-koordination-key={t.id}` (`:639-640`).

**UN CONSTAT POUR LE JUGE, PAS POUR LE CATALOGUE.** `pruefen.mjs` compte JOUABLE un geste dont une clef `braucht` vaut de la prose « <…> ». Le crible du jour sur tout le catalogue trouve **13 gabarits et ≈ 38 gestes** :
- `dokumentAblage.archivieren` et `zuordnen` ;
- `koordinationRepository.berichtStatusSetzen` et `todoStatus` ;
- `lnManagementRepository.alsErhalten` et `boxAkzeptieren` ;
- `notationRepository.stellungnahmeLoeschen` ;
- `rechnungRepository.aufheben` et `vorschlagWiederherstellen` ;
- `unterkunftZuordnungRepository.beenden` et `wiederOeffnen`.

Ce sont de faux verts : à l'écran, le sélecteur ne trouvera jamais « <id … > ». La correction juste est dans le juge : une valeur « <…> » est une absence. Elle n'est pas dans ce fichier, et je la nomme à la coordination.

## 07.11.2026 — `dispoteam` (neuf au train 24, `schreibmatrix-dispomsgs-t24`) : DEUX GABARITS, DIX MOTIFS

Le juge, après ce pas, rend **5 348 jouables, 538 à blanc, 1 389 à reprendre**, 0 gabarit refusé.

**Écrites :**
- `dispoNachrichtenRepository.zustellen` : la porte part au montage de l'en-tête (`DispoTeamKopf.jsx:51-58`) ; recette qui ne fait qu'arriver, en attente de la porte D.
- `dispoNachrichtenRepository.senden` : en-tête › collègue `dispoteam.kollege.<an[0]>` › `textarea.dt-ta` › `dispoteam.senden` (`DispoTeamPanel.jsx:60, :571-572`). **+3 jouables.**

Au registre, `senden` était rangée en cause (v) : ce motif est périmé, l'appelant d'écran existe (`DispoTeamPanel.jsx:386`).

**Motif (ii), la clef manque au geste, à K4** : `gelesen`, `reagieren`, `zuruecknehmen`, `aufgabeErledigt`, `aufgabeVermerken`, `antworten`, `erinnerungAbsagen`.
- Chaque geste vise un message RÉEL (`dm-lauf4-01`, `dm-aufg-lauf4-01` …). Ce message n'est rendu que dans le fil OUVERT avec un collègue : `dispoteam.nachricht.<id>`, `DispoTeamPanel.jsx:203/210`, et les appelants `:353, :454, :465, :469-477`.
- Ce fil s'ouvre par `dispoteam.kollege.<e-mail>` (`:60`). Aucun de ces gestes ne porte l'e-mail du collègue : ils n'ont que `id` et `ich`.
- La table FAKTEN doit leur donner une clef `mit` (l'e-mail de l'autre). Le gabarit s'écrit alors sur le modèle de `senden`.

**Motif (v), aucun appelant d'écran** :
- `aufgabeAbgelehnt` : aucun appel dans `src/` hors du dépôt (grep du 07.11).
- `uebernehmen` : elle part dans le fil de `setDispoMsgs` (`src/legacy/App.jsx:2208`), à chaque écriture du magasin, sans geste propre.

**Motif (vi), à instruire à l'écran** : `dispoGruppeRepository.reagieren`.
- Le fil du groupe s'ouvre sans e-mail (`GRUPPE_ID`), mais la réaction passe par la barre `dispoteam.reagieren` (`Moderne.jsx:50`) et le choix d'emoji (`:67`).
- Je ne l'ai pas vue s'ouvrir, et je n'écris pas un sélecteur que je n'ai pas vu.

## 07.11.2026 — koordination, suite : TROIS GABARITS DE PLUS, et ce qui reste du domaine

Le juge, après ce pas : 5 348 jouables, 526 à blanc, 1 389 à reprendre, 0 gabarit refusé.

**Écrits, tous par le titre (`titel` à K4, cause ii) :**
- `koordinationRepository.berichtArchivieren` : vue `berichte` (GF), carte active `[data-id]`, `chefin-bericht-archivieren` (`GfCockpit.jsx:966, :994`).
- `koordinationRepository.berichtWiederherstellen` : section ARCHIV dépliée si fermée (`wenn`), puis `chefin-bericht-wiederherstellen` (`:1031`), puis le motif obligatoire et `bestaetige`.
- `koordinationRepository.zielLoeschen` : vue `ziele`, `teamleiter-ziel-loeschen` (`TeamleiterBereich.jsx:1289`), puis le motif et `bestaetige`.
  - Son id est RÉEL (« vt2609-ziel-fuhrpark-01 »), mais la carte ne le sérialise pas.
  - Deux issues : K4 donne `titel`, ou un lot ANC pose `data-id={z.id}` sur la carte (`:1247`, cause iv).

**Restent dans le domaine, au prochain pas :**
- `zielStatus` (iii) : un bouton par statut, et le seul ancré est « Abschließen », pour `gemeldet`.
- `zielRueckmelden` et `berichtAnlageEntfernen` : vue `todos`, Meine Aufgaben.
- `berichtArchivieren` côté Teamleiter : rien à faire, la carte de contrôle nomme la GF.
- Les trois `entscheidung*`, aux ids RÉELS : le tiroir Dossier vit dans `src/legacy/App.jsx:5652` (`dossier.tor`), sous jeton.

## 07.11.2026 — CE QUE LA REPRISE DE `l4c-cet` A TOUCHÉ AU CATALOGUE (réponse au VERDICT CET 1 de C.rel-cet, M-1 et M-2)

**M-2, ma faute, et je la corrige.** Le RENDU 1 disait « aucun gabarit touché ». Faux : les cherry-picks ont modifié **19 gabarits** et en ont ajouté 4 (sans compter les 11 neufs écrits depuis).

Le tableau ci-dessous compte, pour chaque porte, les gestes en faute au juge. Il compare la base `39f14f7cc` et la tête, après la correction M-1.

| Gabarit | Ce que la reprise change | Gestes en faute, base → tête |
|---|---|---|
| `tor-fuhrparkRepository-kfzKostenSpeichern` | **REMIS À LA BASE (M-1)** | 0 → 0 |
| `tor-dokumentationRepository-postfachArchiv` | `k2-detail` → `#k2-detail` : même cible, l'ancre nue se résout aussi en `#id` (`seite.mjs:5-6`) | 1 → 1 |
| `tor-planungRepository-praesenzSetzen` | idem | 0 → 0 |
| `tor-fuhrparkRepository-fahrzeugAnfrageStellen` | `ma-anfrage-grund` → `#ma-anfrage-grund` (`App.jsx:20476`) | 0 → 0 |
| `tor-notationRepository-stellungnahmeLoeschen` | motif par `.frage-box .frage-blk:not(:has(b)) .frage-voll` (règle 5) | 0 → 0 |
| `tor-projekteRepository-loeschen` | idem | 1 → 1 |
| 14 autres | la note seule (`anmerkung`), aucun pas | inchangé |
| `tor-fuhrparkRepository-zuordnungPeriodeSpeichern` (neuf, `l4c-cet`) | gabarit | **4 → 0** |
| `tor-koordinationRepository-berichtGelesen`, `-berichtAnlageNachreichen` (neufs, `l4c-cet`) | alignés sur le titre (`titel` à K4) | 4 → 4, 3 → 3 |
| `tor-anwesenheit-fahrtStatusMelden` (neuf, `l4c-cet`) | **INERTE** | 0 → 0 |

Les 10 gestes guéris au RENDU 1 étaient ceux de `zuordnungPeriodeSpeichern` (4), `berichtGelesen` (3) et `berichtAnlageNachreichen` (3). Les 6 derniers étaient de faux verts, retirés au RENDU 2.

**M-1, le défaut et sa correction.** `12b6d7ffd` visait les champs par `label:nth-of-type(1..5)` et jugeait ses libellés « sans condition ». C'est faux : `FuhrparkBereich.jsx:2155-2156` (AUD-D10-308) insère le label « Gehört zu Ereignis » quand le véhicule porte un Ereignis coûteux. C'est le cas du Drehbuch : panne N-VT 2606 le 01.12, Reparatur le 04.12. Betrag et Datum rataient alors leur cible.
- Le juge ne le voit pas (mutant de C : rang → 9, 5 347 inchangé).
- Je remets le gabarit de la base, qui vise par libellé. Il reste juste tant que l'app ne pose pas d'ancres de champ.
- La forme durable : des ancres de champ, à demander au lot ANC.
- **Leçon pour la reprise : un pas qui s'écarte de la base se rejoue contre le composant, jamais contre le juge seul.**

**m-1.** `tor-anwesenheit-fahrtStatusMelden` déclare une porte qu'aucun geste ne porte sous ce nom : 0 écart au juge, et les 256 gestes de cette lecture sont écartés par le Drehbuch. Il est inerte, et sa note est périmée. Je ne le retire pas sans K9, à qui la note revient.

**m-2.** C'est un constat pour K9, déjà nommé au §07.11 (premier pas) : une recette sans clic qui agit reste « jouable pour de bon ».

## 07.11.2026 — koordination, fin du domaine : DEUX GABARITS, QUATRE MOTIFS

Lignes lues sur `39f14f7cc` (train 24 déployé). Juge après ce pas : 5 351 jouables (+3, tous attendus « ok », 0 devenu fautif).

**Écrits :**
- `koordinationRepository.berichtAnlageEntfernen` : vue `todos`, `[data-testid="meine-berichte"] [data-anker="bericht-anlage-entfernen"][data-id="${eingabe.anlageId}"]` (`TodoEcke.jsx:165`, `BerichtEingang.jsx:139`). L'`anlageId` du geste est RÉEL : +3 jouables, rien demandé à K4. Aucune boîte sur ce chemin.
- `koordinationRepository.zielRueckmelden` : vue `todos`, MeineZiele, carte par le titre, bouton « Erledigt melden » sans ancre (`MeineZiele.jsx:174, :198`), note facultative puis `bestaetige`. `titel` à K4 (cause ii) ; autre issue, une ancre et `data-id` (cause iv, ANC).

**Motifs :**
- `koordinationRepository.zielStatus` — **(iii+iv), non posable tel quel.** Deux chemins selon l'état du Ziel au moment du jeu, que l'`eingabe` ne porte pas : `gemeldet` → « Abschließen » (`teamleiter-ziel-pruefung`, `TeamleiterBereich.jsx:1277`) puis la boîte `zielAbschliessenFrage` ; tout autre état → bouton « erreicht » / « verfehlt » SANS ancre et sans boîte (`:1280-1281`). L'id est en prose (ii). Un gabarit qui choisirait un chemin serait faux pour l'autre. Remède : une ancre par statut (`teamleiter-ziel-status-<s>`, ANC) et `zustand` au geste.
- `koordinationRepository.entscheidungAblehnen` — **(v).** Aucun appelant dans un composant : la porte n'est exposée que par `koordination/hooks.js:136`. Un geste d'écran qui n'existe pas ne s'écrit pas.
- `koordinationRepository.entscheidungZuruecknehmen` et `.entscheidungAufschubZuruecknehmen` — **(v), effet de bord.** Leur seul appelant est `dossierRepository.wiederOeffnen` (`smart/dossierRepository.js:231, :233`), selon le `stand` du dossier. Le geste d'écran est celui du dossier (panneau « rouvrir » de `DossierSchirm`), porte du paquet CET-S1 (LOTS.md §VAGUE 2) : même précédent que les quatre `fahrer*` (16.10). Le geste de koordination ne porte d'ailleurs pas l'id du dossier.

## 07.11.2026 — fuhrpark (paquet CET) : UN GABARIT, NEUF MOTIFS

Lignes lues sur `39f14f7cc` (`src/modules/fuhrpark/components/FuhrparkBereich.jsx`). Juge après ce pas : 5 354 jouables (+3, tous « ok », 0 devenu fautif).

**Écrit :** `fuhrparkRepository.versicherungSpeichern` — vue `fzversicherung`, « ＋ Versicherung » (`:2048`), chaque champ borné par l'ANCRE du formulaire `fuhrpark-versicherung-anlegen` (`:2052`) et visé par son libellé, jamais par un rang. La question de plausibilité ne s'ouvre qu'au-delà de 5 000 € (`logic.js:270`) : les gestes portent 120 et 100, pas de `bestaetige`.

**Motifs (ii), l'écran porte l'id RÉEL, le geste n'a qu'une prose.** Interpoler la prose dans `[data-id]` ferait un faux vert (leçon du 16.10). Il suffit que la table FAKTEN donne l'id réel (K4) ; le sélecteur est alors d'une ligne :
- `zuordnungPeriodeBearbeiten` : `.fp-hist-z[data-anker="fuhrpark-periode-bearbeiten"][data-id]` (`:920`), puis Von/Bis.
- `zuordnungPeriodeLoeschen` : même ligne, `fuhrpark-periode-loeschen` (`:937`), puis le motif.
- `fahrzeugAnfrageErledigen` : `[data-anfrage-id]` et `fuhrpark-anfrage-beantworten` `data-id={a.id}` (`:1303, :1312`).
- `fahrzeugDokumentLoeschen` : `fuhrpark-postfach-loeschen` `data-id={d.id}` (`:1191`).
- `protokollWiderrufen` : l'id du PV est en prose ; le geste ne nomme qu'un `ankerVorschlag`.
- `panneStatusSetzen` (ii+iii) : id en prose, et un bouton par statut (`fuhrpark-panne-schaetzen`, `fuhrpark-panne-leitung`) selon l'état de la panne.

**Motif (ii), l'écran fabrique l'id :** `versicherungLoeschen`. L'id du geste (`vt2609-vs-lauf4-1`) n'est saisi nulle part par `versicherungSpeichern` (pas de champ id, le dépôt fabrique le sien), et la ligne du tableau ne sérialise pas `v.id` (`<tr key={v.id}>`). Remède : `data-id` sur la ligne (ANC) et l'id lu à l'Historie (K4).

**Motifs (vi), un geste que l'exécuteur ne sait pas jouer :**
- `fahrzeugDokumentAnlegen` : le bouton `fuhrpark-postfach-hochladen` (`:1163`) ouvre un `<input type="file">` caché (`:1165`). Un fichier à charger.
- `protokollAnlegen` : la signature se fait au téléphone (`:1322`, `fp.protokoll-unterschrift`) ; le geste porte un `unterschriftId` que l'écran ne saisit pas.

## 07.11.2026 — distanz (paquet CET) : UN GABARIT, TROIS MOTIFS

Lignes lues sur `39f14f7cc`. Juge après ce pas : 5 360 jouables (+6 : 4 « ok », 2 « refus »), 0 devenu fautif.

**Écrit :** `distanzRepository.setzen` — vue `plan` › Entfernungs-Matrix › `DistanzKorrektur.jsx` : `distanz.korrektur-auf` (`:105`), recherche par l'adresse d'arrivée (`distanz.suche`, `:111`), la ligne par son texte normalisé « von → nach » (`:115-116`), `distanz.strecke-korrigieren` (`:141`), `distanz.km`, `distanz.grund` (obligatoire), `distanz.speichern` (`:134`). Aucune boîte. Vaut pour le bureau : au téléphone, la matrice est sous un `<details data-falte="matrix">` fermé (`DispoFalten.jsx:29`).
- Les deux gestes « refus » gagnés (`falscher-akteur` statistiker, `recht-entzogen`) : sans `darfSchreiben("plan")`, le composant ne se monte pas (`:59`). Le joueur sépare l'ancre non offerte du refus de la porte (`spielen.mjs:627`, `uiUrteil … { anker: angebot }`) et rejoue l'essai à la base quand le geste porte une `basis` (`:631`). Ce n'est pas un faux vert.
- Réserve : la ligne n'existe que si la paire est déjà dans la matrice. Sinon le joueur ne la trouve pas et le dit.

**Motifs :**
- `distanzRepository.setzenViele` — **(iv), effet automatique.** Seul appelant d'écran : `GeoLauf.jsx:213`, le calcul des trajets par le service de routes ; les `paare` du geste sont le RÉSULTAT de ce calcul, pas une saisie. L'autre appelant est le semis (`saat.js:332`).
- `distanzRepository.adresseGeaendert` — **(iii), effet de bord.** Appelée par la saisie d'adresse d'un chantier (`src/legacy/App.jsx:8779, :18536`, `kasten-adresse`) : le geste d'écran est celui de la porte qui écrit l'adresse, et ces lignes sont sous jeton.
- `distanzRepository.entfernenWo` — **(v).** Seul chemin d'écran : le panneau SAAT (`?saat=1`, `SaatPanel.jsx`, via `saat.js:360`), un outil de purge des données d'essai ; le `pruefer` du geste est une FONCTION décrite en prose, que l'écran ne saisit pas.

## 07.11.2026 — planung et statistik (paquet CET) : UN GABARIT, NEUF MOTIFS

Lignes lues sur `39f14f7cc`. Juge après ce pas : 5 362 jouables (+2, tous « ok », 0 devenu fautif).

**planung — les quatre motifs du registre tiennent, relus à la source du jour.** Seules les lignes ont glissé : « Woche kopieren → +7 Tage » est à `src/legacy/App.jsx:11144` (le registre disait 10873) ; `vormerken` est à `:2381`, et le dernier souffle (`pagehide`, `visibilitychange`) à `:2389-2400`. `writeWeek` (iii), `writeWeekZusammengefuehrt` (iii+iv), `writeIndex` (iii, gabarit écarté) et `vormerkenWeek` (v) restent motifs, pour les raisons écrites plus haut.

**statistik — écrit :** `statistikRepository.kostenmodellZuruecksetzen` — vue `statzuord` › KostenInventar, la ligne de catégorie par son libellé (`KostenInventar.jsx:138`, `KAT_LABEL` : « leasing » → « Leasing & Miete »), `statistiker-kostenmodell-standard` (`:181`), motif obligatoire, `bestaetige`. Vaut quand la clef est contenue dans un seul libellé (vrai pour leasing, faux pour « kfz »).

**statistik — motifs :**
- `kostenmodellSetzen` — **(iv), un gabarit écrit puis RETIRÉ.** Mesuré par essai-pose : il gagnait 9 gestes, dont `2026-12-03|statistiker|monat-zu`. Ce geste porte la catégorie « Lohn/Gehalt », qu'aucune ligne n'affiche, et se joue le 03.12, quand l'inventaire montre décembre (`KostenInventar.jsx:228-229`). Le refus viendrait du sélecteur manqué, pas du mois clos : un FAUX VERT. Remède : `data-kategorie` sur la ligne et un pas de période (ANC), puis le gabarit (sélecteur « Wirkung » `.ki-wahl-z .jw-knopf`, boîte sans champ).
- `zuordnungSetzen` — **(iv).** La carte d'une Kostenposition (`StatistikBereich.jsx:673`) ne sérialise pas `kp.id` ; le `kostenId` du geste est réel (`kp-kfz-steuer-fz01`) mais rien ne le porte au DOM. Et le chemin dépend du statut visé (« Vorschlag annehmen » `:704`, « Manuell zuordnen », « Ablehnen → pauschal », « Zurücksetzen »).
- `zuordnungenEntscheiden` — **(iv).** « Alle ablehnen → pauschal » (`statistiker-masse-ablehnen`, `:599`) agit sur TOUTES les positions ouvertes, pas sur les `kostenIds` du geste ; la sélection passe par des cases sans id (`:679`).
- `eigeneKostenLoeschen` et `eigeneKostenWiederherstellen` — **(ii), l'écran fabrique l'id.** Les lignes (`:1778`, papierkorb `:1801`) ne sérialisent pas `k.id`, et l'id du geste (`st-eigen-fremdleistung-2611-01`) n'est saisi nulle part par `eigeneKostenSpeichern`. Remède : `data-id` sur la ligne (ANC) et l'id lu après la saisie (K4).

## 07.11.2026 — LES 69 MOTIFS DE CET-S1 INSCRITS À LA TABLE « Les portes sans gabarit » (demande de B, CET-S1 `c8e0313f2` accepté par C.rel-cet)

- Source : `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/CET-S1/_registre.txt` à `c8e0313f2` (75 entrées : 69 « non », 6 « écrit »).
- 57 lignes déjà présentes sont REMPLACÉES (cause, relevé et recette de CET-S1 ; 32 changeaient de cause) ; 12 lignes absentes sont AJOUTÉES en fin de table.
- La colonne « Fautes » est REMESURÉE sur le juge de `37fe30c08` (« aucun gabarit ne déclare la porte » + « essai interdit sans ancre »), pas recopiée.
- Chaque relevé commence par « CET-S1 (c8e0313f2, accepté, inscrit par CET le 07.11) » : la parole est celle de CET-S1, relue par C.rel-cet ; CET ne l'a pas réécrite.
- Les 6 gabarits de CET-S1 restent sous `GABARITS-EN-REVUE/CET-S1/` : ils ne sont pas posés au catalogue par ce pas.
- `_outils/portes.mjs` : EXIT 0 après l'inscription.

## 07.11.2026 — datencenter, chat, dokumentregisterZeiger, lehren, kanal, dokumentkatalog (paquet CET) : QUINZE MOTIFS, AUCUN GABARIT

Lignes lues sur `39f14f7cc`. Aucun gabarit : le juge ne bouge pas (5 362 jouables).

**(ii), id en prose au geste** — interpoler la prose ferait un faux vert :
- `datencenterRepository.unterlageAnfordern` (`dok.id` = « md:<id du Dokument Typ 0 de m06> »), `.einstellungenSpeichern` (la clef du `patch` est la même prose), `.dokumentSetzen` (`id`), `.bearbStatusSetzen` (`dokId` = « foto:{fileId de la photo du 29.11} »).
- `chatRepository.dispoSenden` : `konvId` en prose. Le fil ne se vise pas non plus par son chantier : il y a un fil par Schicht (`DispoChatFaeden.jsx:160, :221`, `bc-titel` = la Baustelle).
- `chatRepository.direktOeffnen` : `schichtId`, `partnerName` et `partnerProfilId` en prose.
- `kanalRepository.pinnen` : `id` = « {id du message créé par kanalRepository.senden} ».
- `lehrenRepository.lehreSchliessen` et `.lehreWiederoeffnen` — **l'id est RÉEL et le DOM le porte, il manque la clef de l'écran.** L'id d'une Lehre est déterministe (`lehreId`, `src/lib/erfahrung/lehren.js:153-156`) et les boutons portent `data-lehre={l.id}` (`ErfahrungAbschnitt.jsx:207, :348`). Mais la section n'existe qu'une fois un LN choisi (`LnwTab.jsx:509`, `gewaehlt && gruppe`), et ses Lehren dépendent du `kontext` de ce LN. Le geste ne nomme ni le Kunde ni la Baustelle à choisir : cette clef est à K4. Ensuite le gabarit tient en trois pas (`[data-anker="erfahrung.lehre-schliessen"][data-lehre="${eingabe.id}"]`, motif obligatoire `mehrzeilig`, `bestaetige`). Pour la réouverture, il faut d'abord ouvrir le pli `erfahrung.geschlossen` (`:333`).

**(iv), la ligne ne sérialise pas l'id :** `dokumentregisterZeigerRepository.vorschlagBestaetigen` et `.vorschlagVerwerfen`. L'id du geste est réel (`dr:q:re:RE-VT2609-9001>kasten:VT2609-B01>weistNach`), mais `<li key={v.zeiger.id} data-anker="datencenter.vorschlag">` (`DatencenterSituationen.jsx:142`) ne le porte pas au DOM. Remède : `data-id={v.zeiger.id}` (ANC). Le gabarit tient alors en un pas (`datencenter.vorschlag.bestaetigen`, `:154`) ou trois (`verwerfen`, `:156`, avec son motif).

**(v), sans bouton propre :**
- `dokumentregisterZeigerRepository.zeigerWiederOeffnen` : aucun écran ne l'appelle (le Drehbuch le dit lui-même).
- `dokumentregisterZeigerRepository.zeigerSchliessen` : appelée par `vorschlagVerwerfen` et par `planAusfuehren`, jamais par un bouton à elle.

**(iii), effet de bord :** `chatRepository.bloeckeVerschieben`. Elle part après la duplication d'un Kasten (`src/legacy/App.jsx:8556`, sous jeton), en même temps que `bestaetigungRepository.bloeckeVerschieben` (`:8568`). Le geste d'écran est celui de la duplication.

**(iv), effet automatique :** `dokumentkatalogRepository.katalogBeobachten`. Le `katalog` du geste est le RÉSULTAT de « Nachweis-Paket vorbereiten » (`DatencenterNachweisPaket.jsx:85`), qui demande d'abord un Kasten, un Von et un Bis (`:72, :79, :83`) ; le geste ne porte aucun des trois.

## 07.11.2026 — LA POSE DE LA VAGUE 2 : 26 GABARITS DE CET-S1, S2, S3 AU CATALOGUE, LEURS 130 MOTIFS DE S2 ET S3 À LA TABLE

Les trois paquets sont acceptés par C.rel-cet (S1 `c8e0313f2`, S2 `2346c6fb6`, S3 `e5458780`) ; ce pas les pose, tels quels.
- **Gabarits** : 6 de `CET-S1/`, 9 de `CET-S2-T24/`, 11 de `S3/V2/` copiés sans changement dans `rezepte/`. Aucun nom déjà pris, aucune porte déclarée deux fois.
- **Mesure avant la pose** (`_outils/essai-pose.mjs`, les 26 ensemble) : 5 362 → 5 447 jouables (+85, la somme des trois RENDUs : 21 + 26 + 38), 0 devenu fautif.
- **Les 19 gagnés qui attendent un refus** (kraftstoff, stellungnahmeStatus, aufgabeErinnerungenSenden) : leurs sélecteurs mettent l'ancre sous un filtre (`[data-anfrage="${eingabe.anfrageId}"] …`). Si la ligne manque, le joueur rend un BLOCKED « aktion-fehlt-ankre-unter-filter », jamais un refus prouvé (`ecran/verbot.mjs:287` et suivantes). Ce ne sont pas des faux verts.
- **Motifs** : les 68 « non » de CET-S2 (52 lignes remplacées, 16 ajoutées) et les 62 de CET-S3 (56 remplacées, 6 ajoutées), fautes remesurées après la pose. Chaque relevé nomme son lot et son commit.
- Les 20 lignes « sans gabarit » des portes désormais écrites sont retirées ; les 26 portes passent à « Les portes qui ont leur gabarit ».
- **Contrôle des quatre paquets** (LOTS.md §VAGUE 2) : CET 66 = 14 + 52, S1 75 = 6 + 69, S2 77 = 9 + 68, S3 73 = 11 + 62. Avec les 22 « à combler » (motif) et les 11 « par dessein » : 324 portes, 0 sans gabarit ni motif.

## 07.11.2026 — VERDICT CET 11+12 REJETÉ (M-1) : LES 11 GABARITS KRAFTSTOFF DE S3 SORTIS DU CATALOGUE

- Le Drehbuch porte `"anfrageId":"{anfrageId}"` sur les 38 gestes que ces 11 gabarits rendaient jouables : un jeton de remplacement, pas un id. Le sélecteur `[data-anfrage="${eingabe.anfrageId}"]` ne trouverait jamais la ligne. Le juge compte `{…}` et `<…>` comme des valeurs, et compte vert un BLOCKED sous filtre : ces 38 verts étaient faux. Ma lecture du RENDU 11 était fausse : j'ai vérifié la garde du joueur, pas la valeur du geste.
- Les 11 fichiers vont, sans changement, dans `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/PRETS-K4-T24/` ; leurs portes reviennent à la table en motif (ii) « attend l'id réel de K4 ». Ils se reposeront tels quels quand K4 aura écrit l'id.
- Juge : 5 409 jouables, 1 328 à reprendre (+47 réels depuis 5 362, et non +85).
- **Sonde sur tout le catalogue** (gestes jouables dont un pas interpole une valeur en `<…>` ou `{…}`) : 23 familles, 106 gestes. Deux sont venues avec ce lot : `tor-notationRepository-schuldEntscheiden` (CET-S1, 3 gestes `monat-zu`) et `tor-notationRepository-stellungnahmeLoeschen` (modifiée à la reprise, 1 geste `monat-zu`). Les 21 autres étaient au catalogue de la base `39f14f7cc` (material ×9, fgProblem ×2, unterkunftZuordnung ×2, koordination berichtStatusSetzen et todoStatus, lnManagement ×3, dokumentAblage.archivieren, rechnung.vorschlagWiederherstellen, sonstigeAntraege.checkinBuchen). Rien n'est retiré sur cette sonde sans décision : le remède du juge est chez K9, celui des ids chez K4.
