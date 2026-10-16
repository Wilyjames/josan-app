# RAPPORT L12 — paie, administration du personnel et demandes

Branche : `bugs947/l12-lohn-verwaltung`, basee sur `origin/bugs947/base`
(= `76b259d1c` + les documents de la campagne, donc **les numeros de ligne de
l'audit sont justes sur cette base**).

Perimetre : `src/modules/lohn/**`, `src/modules/verwaltung/**`,
`src/modules/antraege/**`, et les bancs neufs dans `src/__tests__/bugs947/l12/`.

**UNE SEULE EXCEPTION, ET ELLE EST DECLAREE** : `src/modules/verlauf/aktionen.js`
(+16 lignes, un libelle d'action), que la coordination m'a route explicitement
(k1676). J'ai verifie que `src/modules/verlauf/**` n'est dans le perimetre
d'AUCUN des seize lots avant d'y toucher ; le detail est en §5.3bis. Aucun
autre fichier hors de ces trois dossiers n'a ete modifie — en particulier ni
`src/lib/lohn.js` (L03), ni `src/legacy/App.jsx` (L01), ni `src/i18n.auto.js`
(coordination), ni aucun des sept bancs rouges routes en §5.1 et §5.2bis.

Ni deploiement, ni `wrangler`, ni `npm run test:db`, ni script
d'ecriture ou de remise a zero, ni plafond de banc monte, ni fusion dans
`v2-socle`, ni `push --force`, ni pull request.

---

## 1. Le compte

| | |
|---|---|
| Defauts du fichier de lot | **62** (C-SUR 2 · HIGH 1 · MEDIUM 21 · LOW 38) |
| Annexe partie B (fin du fichier de lot) | **6** |
| **Total du lot** | **68** |
| Defauts ROUTES par la coordination, en plus | **2** (L16-9, JOSAN-V2-L15) |
| Rouges de base dans mon perimetre | **5** (2 problemes de lint, 1 banc S19, 1 banc golden zone-dependant, 1 banc zone-aveugle) |
| Bancs d'autres dossiers rougis par mes corrections | **12**, trouves par la suite complete : **5 repares** (dont 2 de pur ordre d'execution), **7 routes** (6 en §5.1, `i18n.logik` en §5.2bis) — plus k1676, corrige ici |
| **CORRIGES** | **70 / 70** |
| **REJETES** | 0 |
| **NON FAIT** | 0 |

Rien ne reste. Chaque correction de calcul, de montant ou de jour de conge
porte son banc, rouge sur `origin/bugs947/base` et vert apres.

**Bancs neufs** : 26 fichiers dans `src/__tests__/bugs947/l12/`.

**VERDICT — PERIMETRE.** `lohn`, `verwaltung`, `antraege`, `verlauf` plus les
bancs du lot : **326 fichiers, 3707 mesures, tout vert**, joues sous
`TZ=Europe/Berlin` **et** sous `TZ=UTC`, meme verdict (le conteneur tourne en
UTC, la maison se nomme en Europe/Berlin : une mesure d'argent ou de jour de
conge doit rendre le MEME verdict sous les deux). Deux bancs de mon perimetre
ne tenaient PAS cette exigence et ont ete repares pour elle (§4, derniere
section). `npx eslint src/modules/lohn src/modules/verwaltung
src/modules/antraege src/modules/verlauf src/__tests__/bugs947` → **0**.

**VERDICT — SUITE COMPLETE, ET CE QU'ELLE A CHANGE.** Jouee en entier sur ma
branche ET sur la base intacte, les deux sous `TZ=Europe/Berlin`, pour que la
difference seule compte :

| | Fichiers rouges | Mesures rouges |
|---|---|---|
| base intacte (`origin/bugs947/base`) | 6 | 9 |
| ma branche, avant reparation | 16 | 26 |
| les 12 qui sont a MOI, rejouees seules apres reparation | **7** | **15** |

Les 6 rouges de la base sont a elle et hors de mon perimetre : je ne les
compte pas comme miens et je ne les ai pas touches
(`agenten-bauB-app-material-monatsschloss-und-rollen`, `lauf4/ecran-p5`,
`band-nennt-was-wartet-n404-suite`, `agenten-bauD-glocke-brett-chat-fragen`,
`v10.oeil-sol-propre-port-libre`, `agenten-szenario-s19-recht-entzogen-lohnwoche`).

**DEUX DES SIX SONT VERTS SUR MA BRANCHE**, donc reparees par ce lot :
`agenten-szenario-s19-recht-entzogen-lohnwoche` (c'etait un rouge de base de
mon perimetre, explicitement ajoute au lot) et
`v10.oeil-sol-propre-port-libre`.

Les **12** qui restent etaient verts sur la base et rouges sur ma branche.
Ce sont les miennes, et elles se repartissent ainsi :

- **5 reparees** (§5.1 (c)) — dont une vraie regression de ma part
  (`wortlaut-249`), deux reparees **dans mes fichiers sans toucher au banc**,
  et deux qui n'etaient rouges que par l'ordre d'execution de la suite.
- **7 routees** — les **6** de §5.1 (a) et (b), plus `i18n.logik`, qui attend
  la seule clef de dictionnaire que la coordination doit poser (§5.2bis).
  Le §5.2ter en ajoute **deux**, qui ne font rougir aucun banc et que je
  n'ai pas creees : deux corps de cloche restes en allemand nu dans
  `src/modules/ln/hooks.js`, perimetre de L09.

**Aucune des 7 routees n'est un defaut de comportement** : deux sont des
mesures devenues caduques parce que j'ai repare ce qu'elles epinglaient,
quatre sont des artefacts generes en retard sur le code, la septieme est une
clef de dictionnaire. **Je n'ai silencie aucun banc, ni touche aucun des
sept fichiers.**

Rejouees seules sur l'arbre propre apres reparation, ces 12 donnent **7
fichiers rouges / 15 mesures** — exactement les 7 routees. Les 4 derniers
rouges de la suite complete sur ma branche sont les 4 rouges de base
partages, qui ne sont pas a moi.

---

## 2. Les commits

| Commit | Ce qu'il porte |
|---|---|
| `9054cd339` | JOSAN-V2-F18, JOSAN-V2-R20 |
| `deae35b4b` | S165-3 (HIGH), S165-2, S165-5 |
| `929520ba5` | S204-5, S204-1, S204-6, S204-8, S205-2, S205-3, S205-4, S204-7, R1-23, B-002, B-006 |
| `0f43a87ad` | S201-6, S202-1, S202-2, S202-3, S202-4, S202-5, S202-6, S202-7, S201-5, S201-1, S203-1, S203-2, S203-4, R1-21 |
| `5a48ee249` | L16-9 (routed) + le premier rouge de base (banc S19) |
| `414613cc1` | S161-8, S161-5, S161-7, S166-7, S167-6, S167-1, S167-3, S167-8, S168-3, S168-2, R1-4, R1-5, JOSAN-V2-L15 (routed) |
| `3a171e388` | S091-4, S091-5, S091-6, S091-7, S091-8, S092-1, S092-2, S092-4, S091-1, S091-2 |
| `d31eba51c` | S162-3, S162-8, S163-2, S163-4, S163-5, S163-7, S164-1, S164-2, S164-4, S164-5, S164-6, S164-7, S165-1, S165-4, S165-6, S166-1 |
| `3f6916fa2` | k1676 (route) — le libelle de `urlaub_nicht_angerechnet` |
| `501762a72` | **suite complete** : les 5 rouges reparees de §5.1 (c), dont ma regression `wortlaut-249` ; 2 dettes i18n evitees par reutilisation (`Kondition nicht gespeichert`, `Regel fehlt`) ; `Fall verworfen` dans `klaerung.js` |

`git log origin/bugs947/base..HEAD` en montre **douze** : les dix ci-dessus
plus deux qui ne touchent QUE ce rapport (`48dd31876`, `c532e8cd6`).

---

## 3. Les trois findings que la consigne nommait d'abord

**`urlaubStornieren` (S204-5 / R1-23 / annexe B-002 / annexe B-006)** — une
seule porte, quatre defauts. Elle ECRIT : les jours reviennent au compte, la
Freigabe devient `hinfaellig`, le Verlauf ecrit. Et elle n'avait NULLE PART de
garde de mois cloture, pendant que ses trois voisines de ce fichier
(`kostenSpeichern`, `schulungSpeichern`, `psaBestellungSpeichern`) l'ont toutes.
Un mois arrete est un mois COMPTE. Les deux bornes du conge sont desormais
gardees, pour qu'un conge a cheval sur deux mois ne rende pas des jours a un
mois ferme par sa date de FIN. La cloche au salarie n'existait que sur le chemin
ORPHELIN ; le chemin normal, celui qui rend vraiment les jours, ne lui disait
rien — elle est posee. Et `grund` est Pflicht a cette porte et n'arrivait
nulle part : le journal portait un compteur qui bouge sans son motif.

**`LohnBereich` et le brut du mois precedent (S165-3, HIGH)** — `MonatTab`
calcule le mois AFFICHE avec `kategorienJeMa`, la carte qui porte Urlaub, Krank,
Schulung et le ferie chome, donc `katBetrag`, qui entre dans le brut.
`vormonatBrutto` et `vormonate` appelaient la meme fonction SANS cette carte :
le mois precedent revenait sans un euro d'absence payee. Un mois ou quelqu'un a
pris des conges paraissait donc trop bas, et la colonne `Veraenderung` du
Pruefassistent — la seule qui pretende dire ce qui a ete paye — annoncait un
saut qui n'a jamais eu lieu. La carte se construit maintenant pour un mois
QUELCONQUE (`kategorienJeMaFuer`) et va aux trois appels.

**Les trois regles** — (1) une personne se designe par son identifiant :
`lohnZeilenVon` (S168-3) ne laisse plus le nom atteindre qu'une ligne ORPHELINE,
et `BueroTab` (S162-3) applique la meme discipline ; deux « Müller » identifies
restent deux lignes. (2) une ecriture hors de sa file perd les ecritures
concurrentes : `mitarbeiterEntfernt` passe maintenant `state:qualis` et
`state:antraege` par `sSeriell` sur LEUR clef (R1-21), et `kostenLoeschen`
relit `state:statistik` juste avant d'ecrire (S204-7). (3) l'auteur d'une ligne
de journal se derive du compte : `pflichtUmschalten` donnait l'OBJET de session
la ou sa voisine donne la chaine (S202-6).

---

## 4. Defaut par defaut

### C-SUR

| Id | Etat | Note |
|---|---|---|
| JOSAN-V2-F18 | **CORRIGE** `9054cd339` | `verschiebe` posait le jour au 1er AVANT de bouger le mois ou l'annee. Du 31.01, `setMonth` demandait un « 31 fevrier », la date debordait au 03.03 et la barre sautait de janvier a mars — fevrier invisible. Banc : 7 mesures. |
| JOSAN-V2-R20 | **CORRIGE** `9054cd339` | `tauschKollegeAntwortZuruecknehmen` ne gardait que `umgesetzt` et `genehmigt`. Il manquait la fin qui n'est ni oui ni non — `entfallen` —, la corbeille, et le refus de l'Einsatzleitung apres un « ja ». Banc : 7 mesures. Trois nouveaux motifs de refus : dette i18n declaree, voir §6. |

### HIGH

| Id | Etat | Note |
|---|---|---|
| S165-3 | **CORRIGE** `deae35b4b` | Voir §3. Banc : 10 mesures, dont la mecanique sur le moteur PUR (16 h d'Urlaub = 200,00 EUR avec la carte, 0,00 EUR sans). |

### MEDIUM

| Id | Etat | Note |
|---|---|---|
| S091-4 | **CORRIGE** `3a171e388` | `+"249,50"` = NaN, et le champ est un `inputMode="decimal"` : sur un clavier allemand la touche decimale pose une VIRGULE. Un Vorschuss avec des centimes etait impossible a demander. `betragZahl` lit les deux graphies, et la validation comme la porte l'emploient — deux lectures differentes du meme champ, et la porte ecrit un autre nombre que celui qu'on vient de declarer bon. Banc : 7 mesures. |
| S091-5 | **CORRIGE** `3a171e388` | `schichtStartIso` posait 07:00 dans le fuseau de l'APPAREIL. Ce n'est pas un affichage : `puenktlichkeit` en tire les minutes qui descendent dans la NOTE du salarie (§2.6). Un homme ponctuel etait note « spaet ». `berlinWandMs` nomme Europe/Berlin, hiver et ete, et les deux dimanches de bascule tombent du bon cote. Banc : 8 mesures, meme verdict sous les deux fuseaux. |
| S091-8 | **CORRIGE** `3a171e388` | Le retour de corbeille ne consultait aucune des deux regles d'unicite du depot. Retirer sa demande, en deposer une seconde, puis sortir la premiere produisait les deux pieces jumelles que ces portes existent pour interdire. Banc : 5 mesures. |
| S092-1 | **CORRIGE** `3a171e388` | Le verrou du mois de paie de `checkinKorrigieren` tronquait un horodatage UTC a sept caracteres : « 2026-08-31T22:30Z » est le 1er septembre a Berlin, et il verifiait AOUT. Un septembre arrete se laissait corriger entre minuit et deux heures du 1er — les heures ou l'on rattrape un pointage de la veille. Banc : 6 mesures, deux fuseaux. |
| S092-2 | **CORRIGE** `3a171e388` | `antragLoeschen` laisse le statut a « beantragt » (voulu : le retour rend la piece dans l'etat ou le clic l'a prise), et la verification de doublon ne lisait que `antragOffen`. Une demande retiree, invisible partout, refusait POUR TOUJOURS tout nouvel echange sur sa Schicht, sans que rien ne montre ce qui bloquait. Banc : 4 mesures. |
| S161-8 | **CORRIGE** `414613cc1` | `bueroRepository.pruefen` etait la derniere porte Büro sans garde de role et sans `freigabeSperre` : un droit retire disparaissait de l'ecran et laissait la porte ouverte, et des heures d'un mois DEJA LIBERE pouvaient etre validees — de l'argent qui bouge apres le depart de la fiche. Banc : 12 mesures. |
| S163-5 | **CORRIGE** `d31eba51c` | La serie PDF composait ses mois des seuls Einsätze et jours Büro valides. Un homme absent tout septembre pendant qu'une tranche de Vorschuss se coupait n'avait AUCUNE page pour ce mois — et c'est le document officiel. `abzugMonate` etait sous la main : c'est exactement la panne que l'ECRAN a payee le 03.09, et que la serie, voisine de vingt lignes, n'avait pas recue. Banc : 5 mesures. |
| S165-2 | **CORRIGE** `deae35b4b` | `vormonat = monate[mi-1]`, la case VOISINE de la barre, qui ne liste que les mois AVEC donnees : des qu'un mois du milieu est vide, l'ecart comparait deux periodes non consecutives. C'est le mois CALENDAIRE, borne en bas au premier mois tenu par l'application. |
| S165-5 | **CORRIGE** `deae35b4b` | Le meme, pour la memoire du Pruefassistent (`mi-1`, `mi-2`). |
| S167-6 | **CORRIGE** `414613cc1` | `treffer` etait neuf a chaque ligne et `verbraucht` n'etait jamais consulte : une ligne qui matche par nom et une autre par maId prenaient DEUX FOIS la meme retenue. Banc : 5 mesures. |
| S167-8 | **CORRIGE** `414613cc1` | Deux Büro valides le meme jour : le second etait sauté (`continue`), ses heures perdues sans une erreur. Elles s'ADDITIONNENT desormais, et une absence reste un jour. Banc : 12 mesures. |
| S168-3 | **CORRIGE** `414613cc1` | Le nom etait teste en OU meme sur une ligne portant un autre `maId` : un second « Müller » entrait dans les lignes de cet homme. Le nom n'atteint plus que la ligne ORPHELINE. Banc : 13 mesures. Un premier correctif trop strict cassait `agenten-ohnesatz-null-euro-haelt-die-freigabe` : affine, puis verifie. |
| S201-6 | **CORRIGE** `0f43a87ad` | `dokRufRef` n'etait remis a null qu'APRES un succes. Une ecriture retenue (file hors ligne, elle partira avec la clef K), un « Abbrechen », un NOUVEAU document — et il part avec le meme K : la garde d'idempotence reconnait K et rend l'ANCIENNE piece. Le document neuf est avale sans erreur ni ligne de journal. Banc : 6 mesures. |
| S202-1 | **CORRIGE** `0f43a87ad` | La tuile sommait les LONGUEURS de `kommendeSchulungen` sur l'equipe, et cette lecture rend par maId la sienne ET celle qui ne nomme personne : une seule Schulung de groupe affichait « 10 kommend » devant dix personnes. Extrait en fonction pure `kommendeAnzahl` et mesure. Banc : 7 mesures. |
| S203-1 | **CORRIGE** `0f43a87ad` | `zahl('1.234,50')` rendait 1,234. Le point est le separateur des MILLIERS en allemand : il tombe d'abord — **mais seulement quand une virgule est la**. Depouiller les points sans condition lirait la graphie canonique « 12.5 » comme 125, et l'edition d'une Schulung pose le NOMBRE du magasin : la correction naive introduisait un facteur dix. Banc : 9 mesures, qui tiennent les DEUX sens. |
| S203-2 | **CORRIGE** `0f43a87ad` | Meme fonction, meme correctif, `kostenSpeichern` compris. **Reserve honnete** : la part de l'audit qui dit « about 1000x too small in production » n'est pas verifiee. Les six appelants lisent des `<input type="number">`, dont la valeur n'a jamais de separateur de milliers ; aucun chemin d'interface ne fait entrer aujourd'hui une graphie allemande dans `zahl`. Le defaut est reel et corrige ; son cout en production est au conditionnel. |
| S204-1 | **CORRIGE** `929520ba5` | `schulungSpeichern` ne verifiait que la NOUVELLE date : une Schulung d'un mois clos pouvait le QUITTER, et ses `kosten` avec elle. `alt.von`/`alt.datum` et la fin de la nouvelle periode sont gardes. Banc : 8 mesures. |
| S204-5 | **CORRIGE** `929520ba5` | Voir §3. Banc : 8 mesures. |
| S204-6 | **CORRIGE** `929520ba5` | `kostenSpeichern` : idem, `alt.datum` garde. |
| S204-8 | **CORRIGE** `929520ba5` | `psaBestellungSpeichern` : idem. |
| S205-2 | **CORRIGE** `929520ba5` | `ohneSensibles(alt)` emportait `pruefung`. Un nouveau fichier ou une nouvelle date d'echeance sans nouveau controle laissait le document NEUF sous la verification de l'ANCIEN, avec le nom et la date du verificateur. Une piece changee repart a « nicht kontrolliert ». Banc : 5 mesures. |

### LOW

| Id | Etat | Note |
|---|---|---|
| S091-1 | **CORRIGE** `3a171e388` | Les deux boutons de la reponse du collegue n'etaient tenus par rien. `sGet`/`sSet` n'est pas atomique : « oui » puis « non » en deux tapes rapides lisent le meme etat, passent la porte toutes les deux, et la DERNIERE ecrit — le collegue dit oui, le plan lit non. Le verrou porte l'ID de la demande, pas un booleen, et se pose APRES la boite du motif. Banc : 6 mesures (avec S091-2). |
| S091-2 | **CORRIGE** `3a171e388` | `new Date("…T06:00")` lit la zone du navigateur. La correction d'un check-in RETIRE l'ancien point de Pünktlichkeit et pose le nouveau : le decalage entrait dans la note, et decidait aussi du mois verifie par le verrou (S092-1). |
| S091-6 | **CORRIGE** `3a171e388` | `abgerechnet !== name` a l'octet, pendant que le doublon deux lignes plus bas lit par `gleicherName`. Un espace surnumeraire refusait un echange EN FAVEUR de celui qui porte deja la Schicht, avec son propre nom en face. Banc : 3 mesures (avec S091-7, S092-4). |
| S091-7 | **CORRIGE** `3a171e388` | `abzugStornieren` lisait `a.abzuege` cru pendant que tout le module lit par `abzuegeVon`. Sur un Vorschuss d'avant la liste, l'argent etait retire du salaire et la porte de retour repondait « Dieser Abzug existiert nicht » : une coupe sans chemin de retour. Banc : 3 mesures. Le refus de type reutilise « kein Vorschuss », deja au dictionnaire — aucune dette i18n contractee. |
| S092-4 | **CORRIGE** `3a171e388` | Le journal ecrivait `nachher: "abgezogen"` en dur. Une coupe partielle ou plafonnee laisse l'Antrag « genehmigt » : le Verlauf affirmait une affaire close sur un engagement ouvert, et c'est le journal qu'on croit en cas de litige. Banc : 3 mesures. |
| S161-5 | **CORRIGE** `414613cc1` | `laufenderMonat` lisait `getFullYear`/`getMonth` locaux. Le 1er a 00:30 de Berlin, le mois UTC est encore l'ancien. `Intl` nomme Europe/Berlin. |
| S161-7 | **CORRIGE** `414613cc1` | `neuDatum` n'etait que `trim()` : « 1.2.26 » donnait le mois « 1.2.26 » pour le verrou et la Freigabe, les deux passaient, et la ligne sortait de TOUS les mois. Forme exigee. |
| S162-3 | **CORRIGE** `d31eba51c` | Deux defauts d'un seul bloc. (a) La boucle parcourait `buero` (heures VALIDEES) : un homme dont toutes les heures du mois attendent la validation n'avait ni ligne ni jeton « +x » — et c'est le seul ecran qui reclame cette validation. (b) Une ligne de chantier sans `maId` est rangee sous un NOM, et la seconde boucle demandait `je.get(maId)` : elle ouvrait une DEUXIEME ligne, et le total comptait l'homme deux fois. Union des deux mondes, et le nom ne sert que la ou il n'y a pas d'identifiant. |
| S162-8 | **CORRIGE** `d31eba51c` | Voir S166-1 : meme defaut, meme correctif. |
| S163-2 | **CORRIGE** `d31eba51c` | L'ecran montrait `summe.brutto` pendant que le PDF et l'Excel montrent `bruttoGerundet`. Avec l'arrondi regle, l'ecran et le document imprime du MEME mois affichaient deux totaux a quelques centimes l'un de l'autre. |
| S163-4 | **CORRIGE** `d31eba51c` | Le nom du fichier et le `zeitraum` du journal portaient `periodenKey(anker, periode)`, la periode ANCREE, pendant que `csvVerlauf` ecrit TOUTE la serie : « Verlauf_Anna_2026-10.csv » contenant janvier a decembre. La borne est celle des rangees QUI PARTENT (la Freigabe peut en laisser dehors), et le nom du fichier et le temoin portent desormais la MEME variable — ce que deux expressions identiques ne garantissaient pas. |
| S163-7 | **CORRIGE** `d31eba51c` | Voir S164-2 : un seul endroit, `setKonfig`. |
| S164-1 | **CORRIGE** `d31eba51c` | `regelFuer` rend `null` quand la regle est desactivee ; le `.map` ne trouvait aucun `r.id`, l'ecriture etait un NO-OP parfait, le champ controle revenait a sa valeur d'avant et rien ne disait pourquoi. On tape 30, on relache, le champ affiche 25. Le refus est dit, et il pointe la section ou se fait le clic. Un nouveau mot : dette i18n declaree, §6. |
| S164-2 | **CORRIGE** `d31eba51c` | `setKonfig` relancait le rejet apres son toast, et les quatre appelants sont des `onChange`/`onCommit` SANS catch : une « unhandled rejection » pour un echec que l'utilisateur venait de lire. La fonction rend `false`, et le mot passe par `tt()`. |
| S164-4 | **CORRIGE** `d31eba51c` | Un `satz` vide devient `+"" === 0`, et `normVmaRegel` accepte 0 (elle ne verifie que `satz >= 0`). La boite annoncait « 0,00 EUR/Tag ab 8 h » — qu'on valide en lisant « ab 8 h ». Le VMA est le seul poste EXONERE de la fiche : une regle a 0 EUR ne jette pas d'erreur, elle arrete de payer. Precedent mesure : les 910,00 EUR du BEFUND LNS-005. Le mot est une clef QUI EXISTE (« Bitte Betrag angeben. ») : aucune dette. |
| S164-5 | **CORRIGE** `d31eba51c` | Le temoin partait AVANT `setAbsenzRegel`/`absenzStandard` et ne dependait d'eux en rien : une ecriture qui echoue laissait dans le Verlauf un « unbezahlt → bezahlt » que la regle de paie n'avait pas suivi. Et cette case decide si l'Urlaub d'un contrat est PAYE. |
| S164-6 | **CORRIGE** `d31eba51c` | Le champ portait son propre `spur`, pose quand il tapait a chaque frappe. C'est aujourd'hui un `GeduldigesFeld` : `spur` journalise a la SORTIE pendant que `onCommit` LANCE une ecriture asynchrone. `zielStundenWoche` entre dans `KONFIG_LABEL` et la trace part de `setKonfig`, donc apres une ecriture qui a tenu. |
| S164-7 | **CORRIGE** `d31eba51c` | `+""` vaut 0 : le magasin enregistrait une DECISION (« cette regle paie 0 % ») la ou l'homme effacait un chiffre pour en taper un autre. Le vide reste le VIDE. Et le zero silencieux cesse de l'etre : une regle ACTIVE dont le pourcentage est vide ou nul ne paie rien (`lib/lohn.js` l.544), et un jeton ambre le dit a cote du champ. **A ROUTER** : la seconde moitie de la correction proposee — « treat '' as the default in the payroll calculation » — vit dans `src/lib/lohn.js:544`, lot L03. Voir §5. |
| S165-1 | **CORRIGE** `d31eba51c` | L'atterrissage vivait dans l'initialiseur d'un `useState`, qui ne tourne qu'une fois : `einsaetze` descend d'une `useQuery`, donc au premier rendu la liste est vide, le choix tombe sur le mois courant et n'y revient jamais. **Pas l'effet que l'audit proposait** : l'eslint de la maison refuse `setState` dans un effet (`react-hooks/set-state-in-effect`), a raison — il rendrait deux fois. L'etat porte desormais le mois CHOISI A LA MAIN (`null` tant que personne n'a clique) et le mois affiche est DERIVE. La main garde la main, et un mois vide choisi reste affiche (K-1417, decision 43). |
| S165-4 | **CORRIGE** `d31eba51c` | `heuteIso()` etait lu DANS le memo sans y figurer : un ecran laisse ouvert la nuit continuait de compter comme « a venir » (regle ⓪) des Schichten qui avaient eu lieu, et le mois se declarait cloturable sur un calendrier perime. |
| S165-6 | **CORRIGE** `d31eba51c` | `csv`, `datev` et `gesamt` n'avaient pas le try/catch que `pdf` et `xlsx` ont : une ligne mal formee levait dans un gestionnaire de clic, sans toast et sans journal. Le clic ne faisait RIEN. Le mot (« Export fehlgeschlagen ») est deja au dictionnaire. |
| S166-1 | **CORRIGE** `d31eba51c` | Avec S162-8 : le corps du tableau est filtre par `sucheTrifft`, et la ligne « Summe » lisait `res.summe`/`resA.summe` — les totaux de TOUT LE MONDE. Une recherche montrait deux hommes et un pied pour soixante-six. La somme est refaite par `freigabeSumme`, qui EXISTE pour cela depuis la decision 27 : aucune seconde autorite, donc aucun second arrondi (la panne meme que S167-3 vient de corriger). Et le pied dit lequel il est : « Summe (Auswahl) ». |
| S166-7 | **CORRIGE** `414613cc1` | `geklaert` et `freigeben` ne regardaient pas `f.verworfen` : un cas rejete pouvait etre mis a « geklärt » puis approuve, et `monatFreigeraeumt` tournait. Banc : 6 mesures. |
| S167-1 | **CORRIGE** `414613cc1` | `new Date('2026-03-01')` est minuit UTC : `dateLabel` affiche le 28.02 dans tout fuseau a l'ouest. Le jour se lit en nommant Berlin. |
| S167-3 | **CORRIGE** `414613cc1` | `summe.grund`, `zuschlagSum` et `brutto` additionnaient des valeurs arrondies sans jamais s'arrondir : le total du mois sortait a 7 300,300000000001, et `bruttoGerundet` en mode « none » rendait ce flottant — la case que l'ecran, le PDF et le CSV montrent comme le total de la masse salariale. |
| S168-2 | **CORRIGE** `414613cc1` | `vormonatBrutto ? …` traite 0 comme faux : un mois precedent a 0 EUR n'affichait aucun ecart au lieu de `+brutto`. |
| S201-1 | **CORRIGE** `0f43a87ad` | `rufen()` attrapait son propre rejet et revenait normalement, donc `vonHand` executait toujours `setWahl(... [])` : apres un refus, les codes choisis a la main etaient perdus. |
| S201-5 | **CORRIGE** `0f43a87ad` | Avec S202-3 et S202-4 : quatre `await` sans filet, dont les magasins levent vraiment. Le rejet partait non traite : aucun message, le formulaire restait ouvert, et pour deux d'entre eux « entfernt » s'affichait alors que la position et son montant etaient toujours la. |
| S202-2 | **CORRIGE** `0f43a87ad` | Avec S201-6, au formulaire de Schulung — ou les `kosten` sont en jeu ; la porte verifie aussi `zurueckgehalten()` avant le « gespeichert ». |
| S202-3 | **CORRIGE** `0f43a87ad` | Voir S201-5. |
| S202-4 | **CORRIGE** `0f43a87ad` | Voir S201-5. |
| S202-5 | **CORRIGE** `0f43a87ad` | La matrice MA × type de document lisait `now` sans l'avoir en dependance : un ecran ouvert par-dela minuit annoncait encore « laeuft ab » pour un document expire la veille. Une clef de jour entre dans les deps. |
| S202-6 | **CORRIGE** `0f43a87ad` | Voir §3, regle (3). |
| S202-7 | **CORRIGE** `0f43a87ad` | L'etiquette disait toujours « fehlt/abgelaufen sperrt ALLE Funktionen » alors que l'indice juste au-dessus bascule sur `regel` : sous `nur_abgelaufen`, un document MANQUANT ne bloque personne. **Limitation nommee** : la phrase exacte que l'audit propose (« abgelaufen/ungeprüft sperrt ALLE Funktionen ») serait une clef i18n NEUVE, et `src/i18n.js` est le lot L02. L'etiquette est donc composee de trois clefs qui existent deja dans les cinq langues. Le defaut d'exactitude est corrige ; le mot exact de l'audit est a router. |
| S203-4 | **CORRIGE** `0f43a87ad` | L'echec de la cascade de Zuordnung n'etait qu'un `console.warn` : les Stammdaten etaient ecrites, la porte annoncait un succes, et `funktionenVon` rendait encore l'ANCIENNE liste a la planification. L'erreur n'est pas relancee — les Stammdaten tiennent — elle est RAPPORTEE (`zuordnungFehler`), et l'ecran l'affiche. |
| S204-7 | **CORRIGE** `929520ba5` | Voir §3, regle (2). |
| S205-3 | **CORRIGE** `929520ba5` | `dokumentLoeschen` sur une id inconnue ecrivait « dokument_geloescht » au journal et rendait `{id}` sans rien supprimer. |
| S205-4 | **CORRIGE** `929520ba5` | `monatsWache` coupait `String(datum).slice(0,7)` : pour un HORODATAGE (`deletedAt`, UTC) ce n'est pas le mois berlinois. Un horodatage passe par `berlinTag` ; une date nue reste telle quelle. Banc : 6 mesures. |

### Annexe — partie B

| Id | Etat | Note |
|---|---|---|
| B-002 (P2) | **CORRIGE** `929520ba5` | Pas de cloche au salarie sur le chemin normal de `urlaubStornieren`. Voir §3. |
| B-006 (P3) | **CORRIGE** `929520ba5` | Motif du storno absent du journal. Voir §3. |
| R1-23 (MEDIUM) | **CORRIGE** `929520ba5` | Meme porte que S204-5 : la garde de mois clos. Voir §3. |
| R1-4 (LOW) | **CORRIGE** `414613cc1` | `buero.js` sonnait `ma:<id>` avec `ziel.view = "lohn"`. Un ouvrier n'a pas de vue `lohn` : le lien ne menait nulle part. Il mene au reiter qui porte vraiment la feuille (`tab: "stunden"`). |
| R1-5 (LOW) | **CORRIGE** `414613cc1` | `klaerung.js` envoyait la cloche de l'Einsatzleitung sur `view: "plan"`. La Klärung se repond dans `DurchfuehrungBoard` : `view: "durchfuehrung"`. |
| R1-21 (LOW) | **CORRIGE** `0f43a87ad` | Voir §3, regle (2). **Le banc est honnete sur ce qu'il ne peut pas prouver** : la course de perte d'ecriture n'est PAS reproductible sur le magasin MEM, qui est synchrone. La clause ① est structurelle (les deux clefs passent par `sSeriell` sur LEUR clef) et les clauses ②③ sont de non-regression. L'en-tete du banc le dit en toutes lettres : « un banc qui pretendrait prouver la course sur MEM mentirait ». |

### Defauts ROUTES par la coordination (hors fichier de lot)

| Id | Etat | Note |
|---|---|---|
| L16 defaut 9 | **CORRIGE** `5a48ee249` | Ma moitie. Voir §7 pour la signature que L01 attend. Banc : 14 mesures. |
| JOSAN-V2-L15 (P3) | **CORRIGE** `414613cc1` | Le toast apres un abzug lisait `a.betrag` : le Vorschuss ENTIER. Sur une coupe partielle, on confirmait 200 EUR et on lisait « 800 EUR abgezogen » — deux chiffres pour une seule ecriture, et c'est le FAUX qui restait a l'ecran. **La correction va plus loin que celle proposee** (`euro(teil ?? a.betrag)`) : le montant juste n'est pas non plus celui DEMANDE, puisque la porte le plafonne par `abzugKappung` sur le Brutto du mois AVANT d'ecrire. Demander 800 sur un mois qui porte 300 ecrit 300 ; `teil ?? a.betrag` dirait encore 800. L'ecran lit donc `abzugBetrag`, ce que la porte REND. Banc : 6 mesures, dont les trois qui mesurent la porte. |

### Rouges de base dans mon perimetre (ajoutes au lot par la coordination)

| Quoi | Etat | Note |
|---|---|---|
| `agenten-szenario-s19-recht-entzogen-lohnwoche.test.js` clause ⑧ | **CORRIGE** `5a48ee249` | 2 mesures sur 15. Les trois clauses coupaient dans le mois ECRIT EN DUR « 2026-10 ». Or `abzugFaellig` se pose a l'instant de la GENEHMIGUNG, et la regle de la maison est « jusqu'au 15 → ce mois, apres → le suivant ». Le banc mesurait donc une date, pas un droit. Il lit maintenant le mois depuis `abzugFaellig` (`faelligMonat`), et la promesse qu'il gardait — « le droit retire a l'ecran ferme la porte du depot » — est mesuree a l'identique, sans dependre du jour ou le banc tourne. `lib/torwache.js` (L15) n'a pas ete touche. |
| 2 problemes de lint (`VerwaltungBereich.jsx` et un `__tests__` de lohn) | **CORRIGE** `0f43a87ad`, `414613cc1` | `npx eslint` sur mes trois dossiers = 0. |
| `e2b-octets-ohne-kondition.test.js` | **CORRIGE** `d31eba51c` | **Rouge sur la base INTACTE sous `TZ=UTC`** (4 mesures), vert sous `TZ=Europe/Berlin` — verifie dans un worktree detache sur `origin/bugs947/base`, donc pre-existant et sans rapport avec mes corrections. Diagnostic exact : deux octets sur quatorze sorties, et seulement dans `detail`. Les HUIT seuls instants de toute la reference y vivent et portent tous `22:00:00.000Z`, la signature de minuit a Berlin — ce sont les champs `monday` et `date`, des objets `Date` que `e2b-welt.js` construit par `new Date(2026, 8, 30)` (champs de calendrier LOCAUX) et que `JSON.stringify` rend en ISO UTC. Pas un euro, pas une minute, pas un libelle : le FUSEAU DU LANCEUR, encode dans un marqueur de jour. **La reference n'est pas reecrite** — ce serait faire taire le banc, et c'est ce qu'elle existe pour interdire. Le procede est celui que la regle des sigles a etabli le 07.10 : les octets bruts d'hier passent par une regle NOMMEE, et par elle seule. Elle est consultee en DERNIER (apres l'empreinte et apres les sigles), donc aucune sortie qui passe aujourd'hui ne change de chemin, et elle est ASYMETRIQUE parce que c'est ce qui est vrai : chaque cote est relu dans le fuseau QUI L'A PRODUIT — la reference par `berlinTag`, la sortie du jour par son jour local. Les ramener tous deux par `berlinTag` ne suffirait pas : a l'est de Berlin, minuit local tombe la VEILLE a Berlin. Verifie vert sous Europe/Berlin, UTC, America/Los_Angeles, Pacific/Auckland et Asia/Kolkata. Les treize autres sorties, dont les quatre CSV et les deux Stundenzettel, restent comparees octet pour octet : elles ne portent aucun instant. **Le vrai remede est a router** : voir §5.5. |
| `antraege/__tests__/logic.test.js` — 2 clauses `schichtStartIso` | **CORRIGE** `d31eba51c` | Pas un rouge de base : **vert sur la base sous les DEUX fuseaux**, et rouge sous `TZ=UTC` apres ma correction S091-5. Le banc ecrivait par `schichtStartIso` puis relisait par `getHours()`, donc dans le MEME fuseau ambiant que l'ecriture : il etait vert sous n'importe quel fuseau, et aveugle a celui-la meme qu'il pretendait mesurer — sa clause s'intitulait « (heure locale) ». C'est pour cela que le defaut a tenu. La promesse — le jour et l'heure se combinent — est tenue, et pour la premiere fois VERIFIABLE : la mesure porte sur l'INSTANT (20.07 07:30 Berlin = 05:30Z en ete, 06:30Z en hiver), qui ne depend d'aucun fuseau de lecture. Vert sous Europe/Berlin, UTC et Pacific/Auckland. |

### Bancs du perimetre adaptes, et la preuve que rien n'est efface

Quatre bancs DE MON PERIMETRE citaient une forme qui n'existe plus apres une
correction. Aucun n'a ete affaibli pour verdir ; chacun porte dans le fichier la
note qui prouve que la promesse mesuree est tenue, et deux la mesurent plus
largement qu'avant.

- `agenten-lohnkern-datev-summe.test.js` et `agenten-nachspiel-sain-lohnkern-datev-summe.test.js` — l'ancre `katMapFuer` est devenue `kategorienJeMaFuer` (S165-3). Renommage pur ; la zone mesuree est la meme.
- `agenten-axe-r18-a5-bords-repetition-temps-poids.test.js` — « 12,50 » quitte la liste des montants REFUSES pour celle des acceptes (S091-4). La promesse gardee — « un montant illisible n'entre pas dans la chaine de l'argent » — reste gardee, et par QUATRE bords de plus (deux virgules, un point traînant, une chaine blanche, des lettres apres le nombre). La graphie allemande complete, milliers compris, entre dans la ligne du bas.
- `agenten-konf2-S30-rueckweg-auf-demselben-recht.test.js` — la fenetre de mesure autour de `abzugStornieren` etait de 1200 caracteres ; la documentation de S091-7 a pousse `istGeschlossen` hors du cadre sans que rien ne bouge dans le code mesure. La borne est desormais la METHODE SUIVANTE du depot : meme promesse, cadre plus large.
- `agenten-r01-exportfelder-und-dateiname.test.js` — deux clauses citaient `periodenKey(anker, periode)` mot pour mot (S163-4). Elles mesurent maintenant `spanne`, et surtout : le nom du fichier et le temoin du journal portent la MEME variable, ce que deux expressions identiques ne garantissaient pas. La promesse (« la sixieme porte passe par `lohnDateiname` », « le nom porte la PERIODE, pas le MODE ») est tenue, plus etroitement.

---

## 5. A ROUTER — hors de mon perimetre, deliberement non touche

### 5.1 SIX bancs `lauf4` rouges a cause de mes corrections

Trouves par la **suite complete** (326 fichiers de mon perimetre verts sous les
deux fuseaux, mais 16 fichiers rouges dans l'arbre entier contre 6 sur la base
intacte). Les **six** ci-dessous sont a moi : ils sont rouges sur ma branche et
verts sur la base. Tous vivent dans `src/__tests__/lauf4/**`, **hors de mon
perimetre** ; je n'ai truque aucune regex, silencie aucune clause et touche
aucun de ces fichiers.

**DEUX FAMILLES, ET ELLES NE SE REPARENT PAS DE LA MEME FACON.**

#### (a) Deux MESURES que ma correction a rendues caduques — a mettre a jour a la main

**`m4-avis-les-six.test.js`** — rouge PARCE QUE ma correction B-002 fait
sonner `urlaubStornieren` : la clause attend `verdict === "FAIL"` (l'avis qui
ne part pas) et lit maintenant `"PASS"`. Retirer de `SIX` l'entree
`2026-11-30|gf|passage|verwaltungRepository.urlaubStornieren#kontrolle`.
Attention : elle est guerie par une **CORRECTION D'APPLICATION**, pas par un
monde de banc plus riche — elle n'appartient donc PAS a
`GUERIES_PAR_LE_MONDE_DU_BANC`. Apres retrait, seul
`durchfuehrungRepository.setzen` (D1) reste dans la liste. **C'est un avis de
moins qui manque a l'homme : le banc doit enregistrer un progres, pas etre
desarme.**

**`d2-buero-rolle-die-haelfte-springt.test.js`** — deux mesures, par S161-8.
La clause ① attend EXACTEMENT 6 portes declarant `rolle = null` : il y en a 7
(`pruefen` a rejoint). La clause ③ attend EXACTEMENT 2 sauts de la forme
`if (rolle !== null && !darfSchreiben("buero", rolle, schreibRechte))` : il y en
a 3. Les deux comptes sont a monter, et l'en-tete du banc a completer :
`pruefen` prend l'idiome de `loeschen`/`wiederherstellen` (profil facultatif,
et quand l'ecran le nomme, il tranche), parce que quinze appelants de la maison
passent encore `(id, akteur)`. Le banc existe pour qu'un tel changement **se
voie ici et nulle part ailleurs** : c'est exactement ce qu'il vient de faire.

#### (b) Quatre ARTEFACTS GENERES devenus en retard sur le code — a REGENERER

Ces bancs comparent un fichier sur disque a ce que leur generateur rend
**depuis le code d'aujourd'hui**. Mes corrections ont deplace des lignes dans
`src/modules/antraege/repository.js`, `src/modules/verwaltung/repository.js` et
`src/modules/lohn/components/LohnBereich.jsx` : l'artefact, juste au moment ou
il a ete ecrit, cite donc des lignes d'avant. **Aucune de ces quatre n'est un
defaut de comportement** — c'est un registre a rafraichir.

**Je ne les ai pas regeneres, et c'est deliberement** : les generateurs
(`scripts/v10/lauf4/*.mjs`) ECRIVENT, et les scripts qui ecrivent sont
interdits a ce lot ; leurs artefacts sont de surcroit hors de mon perimetre.
C'est a la coordination de lancer chaque generateur **une fois mes trois
depots fusionnes**, et pas avant — regenerer trop tot ne ferait que figer un
autre etat intermediaire.

| Banc | Artefact a regenerer | Symptome exact |
|---|---|---|
| `kontrollen.test.js` ① | `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/<jour>.kontrolle.json` | `clefQuelle` dit `antraege/repository.js:538` (juste sur la base), le generateur rend `:555` |
| `liens.test.js` | `docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json` (+ `LIENS-PLAN.json`) | « registre en retard sur le code » : `verwaltung/repository.js:2743, 2932, 2972, 3015, 3050` « ne lit pas » |
| `leser-anker-poser.test.js` ⓬ | `docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md` | « l'extraction a bouge sans etre regeneree » : l'ancre `chefin-monat-oeffnen` est citee a `LohnBereich.jsx:1113` (juste sur la base), elle vit maintenant vers `:1274` |
| `befunde-03-vorschuss-ohne-spur.test.js` ⑤ | `src/diagnose/gate-sweep.json` | la ligne citee pour AUDIT de `antragStellen` ne porte plus `spure(` |

**`befunde-03` demande EN PLUS une retouche a la main**, parce qu'il epingle
des numeros de ligne **en dur** (clause ①, `SRC.split("\n")`, indices a base
zero). Valeurs a poser, relues dans `src/modules/antraege/repository.js` tel
qu'il est sur ma branche :

| Signature | Pin actuel | Pin a poser | Ligne reelle |
|---|---|---|---|
| `async antragStellen(a)` | `l[262]` | `l[266]` | 267 (base : 263) |
| `async antragBearbeiten({ id, status, not…` | `l[446]` | `l[463]` | 464 (base : 447) |
| `async vorschussAbziehen({ id, abgezogenV…` | `l[766]` | `l[783]` | 784 (base : 767) |

**UNE REMARQUE DE FOND, PUISQUE LA CAMPAGNE VA CONTINUER A DEPLACER DES
LIGNES.** Un banc qui epingle un numero de ligne en dur rougit a chaque
correction d'un autre lot, sans rien dire du comportement. Les quinze autres
lots vont en rencontrer. `befunde-03` gagnerait a chercher sa signature
(`SRC.split("\n").findIndex(…)`) au lieu de la compter, comme le font deja les
bancs du perimetre que j'ai adaptes (section 4, « Bancs du perimetre adaptes »).
Ce n'est pas mon fichier : je le signale, je ne le change pas.

#### (c) Et cinq bancs qui etaient rouges et que j'ai REPARES

La meme suite complete en a montre cinq autres, rouges sur ma branche et verts
sur la base. Ceux-la, je les ai repares — ils sont verts :

- **`wortlaut-249-…`** : **ma propre regression**. Ma correction S164-1 avait
  mis un `toast()` dans un `onChange` par touche (`setNachweisSatz`), que ce
  banc classe « crie lettre par lettre ». Le toast est retire ; le refus reste,
  et un jeton ambre **permanent** (`Regel fehlt`) le dit AVANT la frappe,
  ce qui est mieux que de le crier apres.
- **`i18n.coverage.test.js`** : voir 5.2bis — deux clefs reutilisees.
- **`der-monat-in-dem-man-lebt-laesst-sich-oeffnen.test.js`** ③ : ce banc lit
  `MonatTab` dans une **fenetre de 4000 caracteres** a partir du nom de la
  fonction et y exige l'atterrissage `monateMitDaten[monateMitDaten.length - 1]`.
  Mon commentaire S165-1, pose AU-DESSUS de la derivation, l'avait chasse de la
  fenetre (3705 caracteres sur la base, 5328 sur ma branche). **Repare dans MON
  fichier, sans toucher au banc** : la prose est descendue SOUS la mesure, il
  reste un renvoi d'une ligne au-dessus, et l'atterrissage est revenu a 3827
  (marge 133). Le banc n'a pas bouge d'une ligne.
  **A SIGNALER QUAND MEME** : la base n'avait que **255 caracteres** de marge
  dans cette fenetre. Le prochain lot qui commente `MonatTab` la fera rougir
  sans rien casser. Borner la fenetre a la `function` suivante, au lieu d'un
  compte fixe, reglerait la question pour de bon — c'est la reparation que
  j'ai faite sur `agenten-konf2-S30`, dans mon perimetre, pour le meme motif.
- **`lauf4/invariant-refus-motif-plein.test.js`** et
  **`lauf4/kontrollen-motif.test.js`** : rouges dans la suite complete,
  **verts des qu'on les rejoue** sur l'arbre propre. Ils lisent
  `src/diagnose/gate-sweep.json`, qu'un autre banc de la meme suite REECRIT
  pendant la course : ils jugeaient un fichier en train de changer sous eux.
  Rien a corriger chez moi ; **c'est une dependance d'ordre entre bancs**, et
  elle merite d'etre dite a la coordination parce qu'elle rendra n'importe
  quel lot faussement rouge, au hasard du parallelisme.

**Les artefacts reecrits pendant la course ne sont PAS dans mes commits.** La
suite complete a laisse six fichiers generes modifies dans l'arbre
(`src/diagnose/gate-sweep.json`, `seiten-abdeckung.json`, `flex-zeilen.json`,
`docs/…/WELT-DUMP.json`, `k3-datencenter-messung.json`,
`WORTLAUT-ABDECKUNG.md`) — horodatages, mesures de performance et registres
re-derives, tous hors de mon perimetre. Je les ai **rendus a leur etat
d'origine** : un lot ne commite pas le produit de sa propre course.

### 5.2 Dettes i18n — `src/i18n.js` et `src/i18n.auto.js` (lot L02)

**Trois motifs de refus neufs**, nes de JOSAN-V2-R20, attendent leurs cinq
traductions (fr, en, tr, pl, ro) dans `src/i18n.auto.js` :

- `Der Antrag ist entfallen — die Antwort lässt sich nicht mehr zurücknehmen`
- `Der Antrag ist gelöscht — die Antwort lässt sich nicht mehr zurücknehmen`
- `Die Einsatzleitung hat schon entschieden — zuerst die Entscheidung zurücknehmen`

Ils sont declares dans `OHNE_UEBERSETZUNG` du banc
`agenten-axe-r18-a8-langues-et-a15-wortlaut.test.js`, avec le paragraphe date
que le regime de ce banc exige. C'est le mecanisme documente de ce banc, pose
par lui-meme le 03.09 et paye six fois depuis ; la clause `ohne.sort()` garde la
liste honnete : elle ne peut que RETRECIR, chacune doit en sortir le jour ou
elle est payee, et un motif neuf NON DECLARE fait rougir le banc sur-le-champ.
Un quatrieme refus de la meme campagne (S091-7) n'y est PAS : il emploie
« kein Vorschuss », que `vorschussAbzugFehler` porte deja et qui est deja
traduit. **Une dette qu'on peut ne pas contracter ne se declare pas.**

### 5.2bis BLOC A POSER DANS `src/i18n.auto.js` — cinq traductions, pretes

Fichier de la coordination ; je ne l'ai pas touche. **SIX clefs**, obtenues par
un balayage de TOUTES les chaines allemandes visibles que ma branche ajoute
(`tt("…")`, `throw new Error("…")`, et la valeur d'`AKTION_LABEL`), chacune
confrontee aux cinq dictionnaires : 37 chaines ajoutees, **31 deja traduites —
donc aucune dette — et 6 sans leurs cinq langues.**

Le balayage est reproductible : `scratchpad/sweep.mjs` de cette session relit la
branche entiere, confronte chaque chaine neuve aux cinq dictionnaires, ET
recoupe le resultat avec le bloc ci-dessous (une dette non declaree, une clef du
bloc qui n'en est plus une, une clef sans ses cinq langues — les trois sont
dites). Il vaut d'etre rejoue par la coordination apres la pose : il doit
alors annoncer **zero dette**.

**ETAIENT HUIT ; DEUX ONT ETE EVITEES APRES COUP.** La suite complete a montre
que `i18n.coverage` et `i18n.logik` — VERTS sur la base intacte — etaient
rouges par ma faute, sur deux de mes phrases. Plutot que de les laisser en
dette, j'ai cherche une clef **deja traduite qui dit la meme chose** :

- `Konditionen nicht gespeichert — die Regel bleibt, wie sie war.` (S163-7 /
  S164-2) est devenue **`Kondition nicht gespeichert`** (« Condition non
  enregistree »), qui existe et est traduite dans les cinq langues. Le
  singulier est d'ailleurs plus juste : `setKonfig` enregistre UN champ a la
  fois. Que la regle d'avant reste intacte n'a pas besoin d'etre dit — rien
  n'a ete ecrit.
- `Keine aktive Regel` (S164-1, le jeton ambre) est devenue **`Regel fehlt`**
  (« Regle manquante »), egalement deja traduite cinq fois.

`i18n.coverage` est **repasse au VERT** par ces deux reutilisations.

**UNE SEULE DES SIX FAIT ENCORE ROUGIR UN BANC**, et elle ne peut pas etre
evitee : `Abwesenheit nicht auf den Urlaubsanspruch angerechnet`, le libelle
d'action de `urlaub_nicht_angerechnet` (voir 5.3bis). `i18n.logik` exige la
clef ENTIERE au dictionnaire — il ne connait pas le decoupage de `tt` sur
« — » — et **aucune phrase existante ne dit cela** : `urlaub_verbucht`
(« Urlaub verbucht ») dirait l'INVERSE de ce qui s'est passe. Ecrire un
libelle approchant pour eteindre un rouge ferait mentir le journal sur un
compteur de conges ; je ne l'ai pas fait. **`src/__tests__/i18n.logik.test.js`
reste donc rouge sur cette seule clef, et repasse au vert des qu'elle est
posee.** C'est le seul rouge de ma branche qu'une clef de dictionnaire ferme.

Des cinq autres, **aucune ne fait rougir quoi que ce soit** — personne n'aurait
ete rappele a l'ordre, et elles seraient parties en production en allemand
devant un lecteur turc ou polonais. C'est le balayage qui les a trouvees, pas
une mesure. Deux precisions qui changent leur lecture :

- **`Dokument nicht gefunden` n'est PAS une dette que L12 cree.** Elle existait
  deja **cinq fois** en litteral nu dans `verwaltung/repository.js` sur la base
  intacte ; j'en ai ajoute une sixieme a l'identique, par le meme idiome que ses
  cinq voisines, pour la meme condition. Ne traduire QUE la mienne l'aurait
  separee d'elles sans rien gagner. La clef paie donc les six d'un coup.
- **`Konditionen nicht gespeichert — …` etait deja la, nue, avant moi**
  (`LohnBereich.jsx:1747` de la base) : un allemand affiche aux six langues que
  **aucun banc ne voyait**, parce qu'une chaine nue hors de `tt()` echappe a
  `i18n.coverage`. C'est en l'enveloppant de `tt()` (S163-7) que je l'ai rendue
  VISIBLE, donc rouge. La reutilisation decrite plus haut la paie vraiment :
  le lecteur non germanophone lit enfin sa langue, ce qui n'etait pas le cas
  sur la base.

Deux autres dettes ont ete EVITEES de la meme facon pendant le lot :
`Fall verworfen` (« Cas ecarte ») au lieu d'une troisieme phrase sur le cas
verworfen dans `klaerung.js`, et `kein Vorschuss` au lieu d'un refus de type
neuf dans `antraege/repository.js` (S091-7).
**Une dette qu'on peut ne pas contracter ne se declare pas.**

```json
{
  "fr": {
    "Abwesenheit nicht auf den Urlaubsanspruch angerechnet": "Absence non imputée sur le droit à congés",
    "Datum ungültig": "Date invalide",
    "Dokument nicht gefunden": "Document introuvable",
    "Der Antrag ist entfallen — die Antwort lässt sich nicht mehr zurücknehmen": "La demande est caduque — la réponse ne peut plus être reprise",
    "Der Antrag ist gelöscht — die Antwort lässt sich nicht mehr zurücknehmen": "La demande est supprimée — la réponse ne peut plus être reprise",
    "Die Einsatzleitung hat schon entschieden — zuerst die Entscheidung zurücknehmen": "L'encadrement a déjà décidé — reprendre d'abord la décision"
  },
  "en": {
    "Abwesenheit nicht auf den Urlaubsanspruch angerechnet": "Absence not counted against leave entitlement",
    "Datum ungültig": "Invalid date",
    "Dokument nicht gefunden": "Document not found",
    "Der Antrag ist entfallen — die Antwort lässt sich nicht mehr zurücknehmen": "The request has lapsed — the answer can no longer be withdrawn",
    "Der Antrag ist gelöscht — die Antwort lässt sich nicht mehr zurücknehmen": "The request has been deleted — the answer can no longer be withdrawn",
    "Die Einsatzleitung hat schon entschieden — zuerst die Entscheidung zurücknehmen": "The site management has already decided — withdraw the decision first"
  },
  "tr": {
    "Abwesenheit nicht auf den Urlaubsanspruch angerechnet": "Devamsızlık yıllık izin hakkından düşülmedi",
    "Datum ungültig": "Tarih geçersiz",
    "Dokument nicht gefunden": "Belge bulunamadı",
    "Der Antrag ist entfallen — die Antwort lässt sich nicht mehr zurücknehmen": "Talep geçersiz kaldı — yanıt artık geri alınamaz",
    "Der Antrag ist gelöscht — die Antwort lässt sich nicht mehr zurücknehmen": "Talep silindi — yanıt artık geri alınamaz",
    "Die Einsatzleitung hat schon entschieden — zuerst die Entscheidung zurücknehmen": "Saha yönetimi zaten karar verdi — önce kararı geri alın"
  },
  "pl": {
    "Abwesenheit nicht auf den Urlaubsanspruch angerechnet": "Nieobecność nieodliczona od wymiaru urlopu",
    "Datum ungültig": "Nieprawidłowa data",
    "Dokument nicht gefunden": "Nie znaleziono dokumentu",
    "Der Antrag ist entfallen — die Antwort lässt sich nicht mehr zurücknehmen": "Wniosek wygasł — odpowiedzi nie można już wycofać",
    "Der Antrag ist gelöscht — die Antwort lässt sich nicht mehr zurücknehmen": "Wniosek został usunięty — odpowiedzi nie można już wycofać",
    "Die Einsatzleitung hat schon entschieden — zuerst die Entscheidung zurücknehmen": "Kierownictwo już zdecydowało — najpierw wycofaj decyzję"
  },
  "ro": {
    "Abwesenheit nicht auf den Urlaubsanspruch angerechnet": "Absență neimputată asupra dreptului la concediu",
    "Datum ungültig": "Dată invalidă",
    "Dokument nicht gefunden": "Document negăsit",
    "Der Antrag ist entfallen — die Antwort lässt sich nicht mehr zurücknehmen": "Cererea a devenit caducă — răspunsul nu mai poate fi retras",
    "Der Antrag ist gelöscht — die Antwort lässt sich nicht mehr zurücknehmen": "Cererea a fost ștearsă — răspunsul nu mai poate fi retras",
    "Die Einsatzleitung hat schon entschieden — zuerst die Entscheidung zurücknehmen": "Conducerea a decis deja — retrageți mai întâi decizia"
  }
}
```

### 5.2ter DEUX DETTES VIVANTES DANS `src/modules/ln/hooks.js` — NON CREEES PAR
MOI, PARTIES AU TRAIN 1 SUR DECISION DE LA FENETRE

Trouvees en verifiant une correction de la coordination sur `ttFor`, pas par le
balayage du §5.2bis : elles ne sont pas des chaines que ma branche ajoute, elles
etaient la avant moi. Deux cloches ecrites a un **salarie** dans SA langue
portent aujourd'hui un titre traduit et un corps allemand nu, dans la MEME
notification :

| ligne | titre | corps |
| --- | --- | --- |
| `hooks.js:210` | `Leistungsnachweis akzeptiert` — traduit cinq fois | `Dein Leistungsnachweis wurde akzeptiert` — **allemand nu** |
| `hooks.js:240` | `LN fehlt` — traduit cinq fois | `bitte den Leistungsnachweis in der App hochladen. Danke!` — **allemand nu** |

**Ce qui prouve l'oubli plutot que la decision** : la paire du REFUS, trois
lignes plus haut (`hooks.js:214-215`), est entierement traduite, corps compris.
Le refus parle polonais, l'acceptation non. Les deux clefs manquantes sont
absentes de `src/i18n.js` ET de `src/i18n.auto.js`, sur la base comme sur la
tete d'integration (`0531d6c8f` : 0/5 pour chacune) ; aucune ne porte de
separateur, donc l'unification de `ttFor` sur `ausWoerterbuch` ne les a ni
creees ni touchees.

`src/modules/ln/**` est le perimetre de **L09**, pas le mien : je n'ai pas
touche une ligne de ce fichier. La fenetre a tranche **TRAIN 1** — « une pose au
dictionnaire, zero code, et un ouvrier polonais lit aujourd'hui un melange dans
la MEME phrase » — et a demande le bloc exact, aux valeurs, sigles et
tutoiement **du frere**.

**LE FRERE** est `"Dein Leistungsnachweis wurde abgelehnt"`, le refus : meme
destinataire, meme fonction, trois lignes plus haut. Il n'est pas dans
`i18n.auto.js` mais dans `src/i18n.js`, lignes **311 / 769 / 1145 / 1507 /
1869**. Les dix cases ci-dessous ne changent que le participe de sa phrase, et
reprennent son dispositif de sigle — `(LN)`, le sigle allemand en parenthese
apres le substantif — et son tutoiement (Ton / Your / belge-**n** / Twoje / ta).

```json
{
  "fr": {
    "Dein Leistungsnachweis wurde akzeptiert": "Ton attestation de prestation (LN) a été acceptée",
    "bitte den Leistungsnachweis in der App hochladen. Danke!": "téléverse l'attestation de prestation (LN) dans l'app. Merci !"
  },
  "en": {
    "Dein Leistungsnachweis wurde akzeptiert": "Your proof-of-work sheet (LN) was accepted",
    "bitte den Leistungsnachweis in der App hochladen. Danke!": "please upload the proof-of-work sheet (LN) in the app. Thanks!"
  },
  "tr": {
    "Dein Leistungsnachweis wurde akzeptiert": "Hizmet belgen (LN) kabul edildi",
    "bitte den Leistungsnachweis in der App hochladen. Danke!": "lütfen hizmet belgesini (LN) uygulamaya yükle. Teşekkürler!"
  },
  "pl": {
    "Dein Leistungsnachweis wurde akzeptiert": "Twoje potwierdzenie pracy (LN) zostało zaakceptowane",
    "bitte den Leistungsnachweis in der App hochladen. Danke!": "prześlij proszę potwierdzenie pracy (LN) w aplikacji. Dzięki!"
  },
  "ro": {
    "Dein Leistungsnachweis wurde akzeptiert": "Dovada ta de prestație (LN) a fost acceptată",
    "bitte den Leistungsnachweis in der App hochladen. Danke!": "încarcă te rog dovada de prestație (LN) în aplicație. Mulțumesc!"
  }
}
```

Bloc **genere depuis les donnees puis relu par parsing** (10/10 paires
identiques, aucune clef etrangere), et ses deux clefs verifiees byte-pour-byte
contre les litteraux `ttFor(L, "…")` du fichier : un seul caractere de derive et
la pose serait muette. Essai a blanc en fusionnant le bloc et en rejouant la
composition reelle de `hooks.js` — les dix cases rendent une autre langue que
l'allemand :

```
cloche d'acceptation, pl : Przyjęto potwierdzenie usługi
                           Twoje potwierdzenie pracy (LN) zostało zaakceptowane · BAU-Nord · Cz 03.09.26
rappel LN manquant,   pl : 📄 Brak DW: BAU-Nord · 03.09.26 — prześlij proszę potwierdzenie pracy (LN) w aplikacji. Dzięki!
```

**TROIS DECISIONS ASSUMEES**, dites pour que personne ne porte ces chaines sans
les connaitre.

1. **La couture `Brak DW: … (LN)`** visible dans la ligne ci-dessus. Les deux
   sigles cohabitent dans la meme phrase parce que le titre vient de
   `ttFor(L,"LN fehlt")`, qui **localise** deja le sigle (JP / PoW / HB / DW /
   DP) et qui n'est pas a moi. La fenetre a **sorti cette question de ma
   tranchee** et l'a envoyee a L09 au train 2. J'ai donc pose `(LN)`, le sigle
   du frere, sans anticiper sa decision — et c'est le bon choix pour une raison
   de plus : il rend cette decision litteralement **un jeton par ligne**
   (`(LN)` → `(DW)`) au lieu de la noyer. L'allemand de cette clef ecrit le
   substantif en entier et ne porte aucun sigle : `(LN)` y est une glose
   ajoutee sciemment, pas un calque.
2. **pl : `zostało zaakceptowane`, pas `Przyjęto`.** Le titre voisin dit
   « Przyjęto potwierdzenie usługi ». J'ai suivi le FRERE et non le titre : son
   cadre est « … zostało odrzucone », et la paire odrzucone/zaakceptowane rend
   exactement la paire allemande abgelehnt/akzeptiert. « Przyjęto » traduirait
   « angenommen », qui n'est pas le mot du code.
3. **fr : `téléverse`, pas `merci de téléverser`.** L'allemand porte DEUX
   marques de politesse (« bitte … hochladen. Danke! ») ; « merci de
   téléverser … Merci ! » dirait merci deux fois. La maison a un precedent pour
   cette construction exacte — `"Bitte zuerst „Mitarbeiter“ oder „Disposition“
   wählen."` → `"Choisis d'abord « Employés » ou « Exploitation »."`, l'allemand
   « bitte + infinitif » rendu par un imperatif nu — donc « bitte » passe dans
   l'imperatif et « Danke! » garde « Merci ! ». en et tr gardent leur particule
   (please / lütfen) parce que leurs freres la gardent. Aucune chaine du
   catalogue ne porte bitte ET Danke : ma clef est la premiere du genre, d'ou
   le detail sur la provenance de chaque moitie.

**UN FAIT MESURE APRES COUP, QUI SERT A QUI POSERA LES QUINZE DE L02.** Les
quatre clefs de sigle vivent **deja** dans `src/i18n.auto.js` a 5/5 (tete
`0b584f34e`), et elles ne s'accordent pas entre elles :

| clef | fr, dans le fichier genere |
| --- | --- |
| `LN fehlt` | « JP manquant » — sigle **invente** |
| `LN vorhanden` | « JP présent » — sigle **invente** |
| `LN-Quote` | « Taux de JP » — sigle **invente** |
| `LN abgelehnt` | « **LN** refusé » — sigle **allemand garde** |

**La quatrieme applique deja la regle que L09 a tranchee**, et elle est dans le
meme fichier que les trois qui l'enfreignent. Donc la tranchee « `LN` reste »
n'a pas a etre introduite : **elle a deja un precedent interne**, et `LN
abgelehnt` n'aura rien a changer lors de la pose. C'est aussi la mesure qui dit
que l'intrus est bien `JP`/`DW` et non mon `(LN)` : trois clefs inventent, une
garde, zero entree explicite n'existe pour `JP` ou `DW` comme sigles.

**DEUX RESERVES QUI APPARTIENNENT A L09**, et qui ne retardent rien : la
question du sigle ci-dessus, et le tutoiement de `LN fehlt` si la maison veut un
jour unifier le registre des cloches. Aucune des deux n'a ete aggravee
aujourd'hui.

**DENOUEMENT (16.10, avant le train 1) — LE SIGLE EST TRANCHE : `LN` RESTE.**
L09 n'a pas attendu le train 2, et n'a pas tranche par preference : par lecture
du dictionnaire. J'ai verifie la mesure, et c'est la verification qui compte
ici, parce que **la facon evidente de la lire est fausse**. `ttFor(l,"LN")` rend
`"LN"` dans les cinq langues — mais `ttFor(l,"JP")` rend `"JP"` et
`ttFor(l,"DW")` rend `"DW"`, dans les cinq langues aussi : c'est le **repli
d'identite**, une clef inconnue se rend elle-meme. Qui lirait la preuve par
`ttFor` seul « confirmerait » du meme coup DW et JP, qui n'existent nulle part.
En cherchant l'entree EXPLICITE (`hasOwnProperty` sur `i18n.auto.js`, occurrence
dans `i18n.js`) :

```
LN  5/5 · RE 5/5 · ANR 5/5     sigle allemand ecrit a la main comme sa propre traduction
KW  5/5                        localise : Sem. / Week / Hafta / Tydz. / Săpt.
JP  0/5 · DW 0/5 · PoW 0/5     AUCUNE entree, nulle part
```

La regle est donc **posee dans le fichier**, pas deduite : un sigle de TYPE DE
DOCUMENT reste, une abreviation de CALENDRIER prend sa forme locale. `(LN)` est
confirme pour une raison inscrite. **Et ca renverse la couture du point 1** :
l'intrus n'est pas mon `(LN)`, c'est **`Brak DW`** — le seul endroit de tout le
dictionnaire ou ce document porte un sigle localise, vivant dans une seule
chaine, la composite de `"LN fehlt"`. Je n'y touche pas et je ne le reclame pas :
`src/modules/ln/**` est le perimetre de L09, et ce serait un changement de
chaine EXISTANTE vue par un ouvrier, pas une pose de dette. S'il aligne un jour
`"LN fehlt"` sur sa propre regle, ma glose devient redondante plutot que
contradictoire.

**LE BLOC EST POSE.** Train 1, tete `bb0d0ef3e` : les **dix cases sont
identiques a ce bloc**, verifiees une a une contre la tete fondue. Les deux
cloches de `hooks.js` parlent desormais polonais de bout en bout — titre ET
corps. Au meme endroit, les trois clefs R20 du §5.1 sont a 5/5, et le banc
`agenten-axe-r18-a8` que mon retrait de temoin laissait a 52/55 sur ma branche
seule est **vert sur la tete fondue** : 28 fichiers, 218 mesures, zero rouge,
sans que personne ait touche a quoi que ce soit — exactement ce que le §5.1
annoncait.

### 5.2quater n°437 ET QUATRE VOISINES — CINQ REFUS QUI PARLAIENT COMME DES
SUCCES (route par la coordination, train 1, mon perimetre)

`src/modules/lohn/components/LohnBereich.jsx`. Trouvees par L13 (lecture a la
main) et confirmees par L09 (outil borne) ; **leurs cinq numeros de ligne etaient
ceux d'un blob anterieur au mien** (`74e653e10`, 2362 lignes, contre `a31d3e69a`,
2688 lignes — 326 lignes d'ecart), et la coordination les a re-mesurees sur ma
tete avant de me les donner. J'ai re-mesure a mon tour : les cinq formes et le
blob concordent.

**CE QUE LE DEFAUT EST, mesure avant de corriger et NON repris de l'enonce.** La
porte est `toast(msg, type)` et le type vaut **« ok » par defaut**
(`src/legacy/App.jsx:1209`) : un echec qui omet son type est annonce comme une
reussite. Pour trois des cinq, le succes et l'echec du MEME bouton sont ecrits a
une ligne d'intervalle.

**L'EFFET EST TRIPLE**, et le troisieme je l'avais d'abord nie a tort — voir la
correction nommee juste apres :

| effet | avant (type non nomme → `"ok"` par defaut) | apres (`"err"`) |
| --- | --- | --- |
| duree a l'ecran (`TOAST_MS`) | **2 600 ms** (`ok`) | **9 000 ms** (`err`) |
| couleur de fond (`src/styles.js:173`) | fond neutre `rgba(19,26,38,.92)` | **rouge `C.red` #A2332F** |
| type lisible (`data-typ`, `className`) | `ok` | `err` |

Un export echoue disparaissait donc en 2,6 s **et dans la couleur d'une
confirmation** — les deux a la fois.

**PRECISION DU MECANISME (L01) : un appel sans type n'entre pas « sans type ».**
`toast` est declare `useCallback((msg, type = "ok") => …)` : la valeur par
defaut est posee **des l'entree**, donc la classe est toujours `"toast ok"` et
jamais `"toast undefined"`. **Et `.toast.ok` n'a AUCUNE regle** dans le gabarit
(`grep -c 'toast\.ok' src/styles.js` = 0) : « ok » n'est pas un style, c'est
l'absence de style, d'ou le fond nu de la l.1307 dans la table ci-dessus. Le
refus n'etait donc pas muet sur son type — **il affirmait le type du succes.**

**CORRECTION DE MA PROPRE MESURE, ET C'EST LA PLUS INSTRUCTIVE DE MON LOT.**
J'avais ecrit ici, et porte a la coordination, que **la couleur n'existait pas,
que rien n'etait peint du tout**, sur la foi d'un `grep toast src/index.css
src/App.css` = 0 et d'un `index.html` qui ne lie qu'une feuille de fontes.
**C'etait faux.** La feuille de style de cette maison **n'est pas un `.css`** :
c'est un **gabarit JavaScript**, `src/styles.js`, importe par
`src/legacy/App.jsx:15` (`import { C, css, FONT_STACK } from "../styles.js"`).
Les quatre `.css` du depot (`docs/handbuch/academy.css`, `public/fonts/inter.css`,
`src/App.css`, `src/index.css`) ne touchent pas l'application. La regle est a
`src/styles.js:173` :

```
.toast.warn{background:C.amber}.toast.err{background:C.red}
```

**Trouvee par L13.** Verifiee par moi, et verifiee jusqu'au bout plutot que
jusqu'au premier resultat : `src/styles.js:1307` **redefinit**
`.toast{background:rgba(19,26,38,.92)}` plus loin dans la cascade, ce dont on
pourrait conclure que la l.173 est morte. **Elle ne l'est pas** — `.toast.err`
porte deux classes (specificite 0,2,0), `.toast` seul une (0,1,0), et **la
specificite bat l'ordre**. Le rouge tient. En revanche c'est bien la l.1307 qui
donne le fond du toast SANS type : entre le `.toast{…}` de la l.172 et celui de
la l.1307, a specificite egale, **le dernier gagne** — d'ou
`rgba(19,26,38,.92)` dans la table ci-dessus et non `C.shell` (#0C1826).

**ET L'ENUMERATION COMPLETE, parce que deux `grep` differents ont donne deux
reponses et qu'aucun des deux ne repondait a la question.** Le gabarit porte
**QUATRE** blocs `.toast{` — l.172, l.1307, **l.5505** (dans la requete media
mobile, indentee, donc invisible a un `grep '^\.toast{'`) et l.7276. Mais le
nombre de blocs n'est pas la question : **la question est quelles lignes posent
un fond sur un selecteur de toast**, et la reponse est anchor-independante et
complete :

```
$ grep -n '\.toast' src/styles.js | grep background
  172  .toast{background:${C.shell};…}
  173  .toast.warn{background:${C.amber}}.toast.err{background:${C.red}}
 1307  .toast{background:rgba(19,26,38,.92);…}
```

**TROIS lignes, et pas une de plus.** Les l.5505 (`width`, `text-align`) et
l.7276 (`border-radius`, `box-shadow`) ne posent aucun fond, donc elles ne
changent rien au resultat. **Mais c'est la bonne facon de le savoir** : compter
les blocs depend de l'ancre et de l'indentation, chercher la propriete ne depend
de rien. **Troisieme forme du meme defaut dans la meme heure, sur le meme
sujet** : la premiere fois mon instrument ne pouvait pas trouver la regle
(`--include=*.css`), la deuxieme il repondait a une question plus etroite qu'il
n'y paraissait (`'^\.toast{'` manque la l.5505). **La parade n'est pas un
meilleur motif, c'est de chercher la PROPRIETE qui decide plutot que les
endroits ou elle pourrait etre.**

**LA LECON EST SUR L'INSTRUMENT, et elle est de L13** : « un `grep` vide ne
prouve rien tant qu'on n'a pas montre qu'il aurait trouve quelque chose s'il y
en avait. » Mon `--include=*.css` ne POUVAIT pas trouver la regle, et j'ai lu
son silence comme une absence. C'est la meme faute que celle du matin — `ttFor`
qui rend sa propre clef et ressemble a une confirmation — **dans sa forme la
plus pure : un instrument qui ne pouvait pas repondre oui.** Et c'est ma propre
lecon sur l'ordre des gestes prise par l'autre bout : j'ai cherche a VERIFIER
un enonce qu'on me donnait, au lieu de chercher d'abord **ou vit la chose**.

**Le correctif, lui, ne change pas d'un caractere** : `, "err"` declenche les
trois effets a la fois, et c'est pourquoi la correction du diagnostic
n'entraine aucune reprise du code.

**LE GESTE : un `, "err"` et rien d'autre.** Zero clef neuve, zero dictionnaire,
zero fichier d'un autre lot. L'idiome de la maison etait **deja deux fois dans ce
meme fichier** (l.830 et l.1708). Lignes finales, apres pose :

```
 981   } catch { toast && toast(tt("Export fehlgeschlagen"), "err"); }   (PDF)
1008   } catch { toast && toast(tt("Export fehlgeschlagen"), "err"); }   (Excel)
1727   } catch { toast && toast(tt("Export fehlgeschlagen"), "err"); }   (PDF)
1981   toast && toast(tt("Kondition nicht gespeichert"), "err");         (setKonfig)
2143   toast && toast(String((e && e.message) || e), "err");             (vmaRegelSetzen) = n°437
```

Les numeros n'ont pas bouge : le geste n'ajoute aucune ligne.

**LA l.1981 ETAIT A MOITIE A MON CREDIT ET A MOITIE NON FINIE.** Les deux lots
avaient cite `toast("Konditionen nicht gespeichert — die Regel bleibt, wie sie
war.")` ; chez moi cette phrase ne vit plus que **dans un commentaire** (l.1975),
remplacee au §5.2bis par `tt("Kondition nicht gespeichert")`, clef existante en
cinq langues. **Mais le geste n'avait pas change de type** : le toast restait
neutre. Une correction reussie qui laisse le defaut en place — je ne la compte
pas comme une faute, je la compte comme **non finie**, et elle l'est maintenant.

**LE BANC MESURE LA FORME, PAS LES CINQ LITTERAUX**
(`src/__tests__/bugs947/l12/n437-ein-fehler-spricht-nicht-wie-ein-erfolg.test.js`).
Le banc de la maison qui recense n°437 cherche la chaine
`toast(String(e.message || e));` ; ma ligne ecrivait `String((e && e.message) || e)`
— **l'orthographe defensive du meme geste** — et passait. Formule de L13 : « un
banc qui interdit un litteral laisse passer l'orthographe la plus prudente du
meme defaut ; celui qui ecrit vite se fait prendre, celui qui ecrit
soigneusement passe — l'inverse de ce qu'un banc doit faire. » Mon banc lit donc
**l'arbre de syntaxe** (`@babel/parser`, greffon jsx) : **tout `toast(...)` qui
vit dans un `catch` doit porter son type**, quelle que soit la facon de
l'ecrire, **et ce type doit etre un de ceux que `TOAST_MS` connait** — un mot
invente retomberait sur la duree `ok` et rendrait la correction muette. Une
clause ① verifie en plus que le banc n'a pas perdu son objet (au moins cinq
toasts de catch trouves), pour qu'un compte tombe a zero ne se lise jamais comme
une reparation.

**ROUGE SUR LE CODE DE L'AVANT**, avec les cinq lignes nommees : `981, 1008,
1727, 1981, 2143`. Vert apres. Lint 0 sur les quatre dossiers.

**ET LA MAISON AVAIT DEJA ECRIT CETTE DOCTRINE — je ne l'ai trouvee qu'APRES
avoir argumente, et c'est l'ordre inverse du bon.**
`src/modules/unterkunft/__tests__/agenten-konf2-S98-die-warnung-erreicht-den-mann-der-drueckt.test.js`,
clause ⑤ « LE ROUGE repariert[1]+[2] : **un avertissement vit plus longtemps
qu'un succes** » :

```js
expect(ok,   "le succes garde ses 2,6 s — il ne demande rien a personne").toBe(2600);
expect(warn, "cinq nuits de conflit ne se lisent pas en 2,6 s").toBeGreaterThan(ok * 2);
expect(err,  "un refus se lit ET se note").toBeGreaterThanOrEqual(warn);
expect(APP,  "le minuteur lit la table, il ne code plus 2600 en dur")
  .toContain("TOAST_MS[type]||TOAST_MS.ok");
```

**Un banc nomme de la maison mesure les trois durees et dit que la duree n'est
plus la meme pour tous.** La maison avait donc deja decide que **c'est la duree
qui porte le message**, et non une couleur qui n'existe pas. Mon argument n'est
pas seulement plus solide que celui de l'enonce : **c'est celui que la maison a
ecrit**, et aucune des trois sessions de la chaine (moi comprise) ne l'avait
cherche. **La lecon est sur l'ordre des gestes, pas sur le resultat : la regle
avait un temoin nomme, et il suffisait de le chercher avant d'argumenter.**

### 5.3 Une moitie de S164-7

`src/lib/lohn.js:544` — `if(!r.aktiv||!(+r.proz))continue;`. La seconde moitie
de la correction proposee par l'audit (« treat '' as the default in the payroll
calculation ») vit la, dans le **lot L03**. Aujourd'hui `""` et `0` s'y
comportent a l'identique : la regle est sautee, donc 0 EUR de Zuschlag. Ma
moitie est posee : le magasin cesse d'enregistrer une decision que l'homme n'a
pas prise, et le zero silencieux porte desormais un jeton ambre a l'ecran.
**Decision a prendre par L03 ou la coordination** : un `proz` vide doit-il
valoir le STANDARD de la regle (ce que fait deja `setNachweisSatz` pour NZ/SZ/FZ,
« leeres Feld = Standard der Regel ») ou rester 0 EUR ? Les deux lectures sont
defendables ; je n'ai pas tranche a la place du metier, et surtout pas dans un
fichier qui n'est pas le mien.

### 5.3bis Le libelle d'action `urlaub_nicht_angerechnet` — UN FICHIER HORS DE
MES TROIS DOSSIERS, TOUCHE SUR ROUTAGE EXPLICITE DE LA COORDINATION

`src/modules/verlauf/aktionen.js`, une entree ajoutee a `AKTION_LABEL` :

```js
urlaub_nicht_angerechnet: "Abwesenheit nicht auf den Urlaubsanspruch angerechnet",
```

**Pourquoi j'y ai touche, alors que mon perimetre est strict.** Le banc
`src/modules/verlauf/__tests__/k1676-aktionen-sprechen-sechs-sprachen.test.js`
tient une loi de la maison : un code d'action emis par le depot DOIT porter son
libelle, sinon l'ecran Verlauf le montre nu. Ma correction du defaut 9 emet un
code neuf, donc le banc tombait a la fusion. Trois faits ont decide :

1. La coordination me l'a **route explicitement**, en nommant le banc et le
   fichier. La regle du perimetre prevoit precisement ce chemin : « note-le
   dans le rapport et la coordination le route ».
2. `src/modules/verlauf/**` n'est **dans le perimetre d'AUCUN des seize lots**
   (verifie sur les seize lignes « Perimetre de fichiers »). L04 tient
   `src/lib/verlauf.js`, pas `src/modules/verlauf/`. Aucune collision n'est
   donc possible — c'est la raison d'etre de la regle, et elle ne s'applique
   pas ici.
3. L'alternative restait dans mon perimetre mais mentait : aucun libelle
   existant ne dit « cette absence n'a pas touche le solde ». `urlaub_verbucht`
   (« Urlaub verbucht ») dirait l'INVERSE de ce qui est arrive au solde —
   exactement l'ecart entre le journal et le magasin que S092-4 vient de
   corriger. Une dette inutile se refuse ; un journal qui mente, non.

C'est la seule ligne hors de mes trois dossiers dans toute cette branche.
Les cinq traductions du libelle sont au §5.2bis.

### 5.4 Le vrai remede du banc golden `e2b-octets`

`src/modules/lohn/__tests__/e2b-welt.js` construit son monde avec
`new Date(2026, 8, 30)` — par champs de calendrier LOCAUX, donc en heritant le
fuseau du lanceur. C'est la cause de fond du rouge decrit au §4 : la reference
`e2b-octets-hier.json` / `.roh.json` a ete capturee a Berlin, au commit
`43fe18af`, et tout lanceur dans un autre fuseau produit d'autres octets pour
les huit marqueurs de jour de la sortie `detail`.

Le remede propre est de rendre ce monde independant du fuseau. Mais il **change
les octets**, donc il demande une reference regardee a neuf — et la reference
est une piece de campagne prise a un commit nomme. **La reecrire est une
decision de la coordination, pas d'un correcteur** : je ne l'ai pas touchee. Ma
regle de comparaison nommee rend le banc vert et honnete dans les cinq fuseaux
essayes, sans qu'un seul octet de paie cesse d'etre compare.

### 5.5 L'autre moitie du defaut 9 de L16

`src/legacy/App.jsx:13389` et `:13138` — lot **L01**. Voir §7.

---

## 6. Les trois pieges de la coordination, verifies chez moi

**Piege 1 — une facade qui perd un argument.** Verifie sur mes deux ajouts.
`urlaubVerbuchen` prend un OBJET : il n'y a aucun argument positionnel a laisser
tomber, la facade fait `async urlaubVerbuchen(args) { return kv.urlaubVerbuchen(args); }`
(`verwaltung/repository.js:3445`), et aucun hook n'enveloppe cette porte. Mon
autre ajout EST positionnel, et c'est exactement le piege :
`bueroRepository.pruefen(id, akteur, rolle = null, schreibRechte = null)`
(S161-8). `seriellesRepository` reexpedie par `(...a)` + `apply`
(`lib/storage.js:1566-1569`), `pruefen` n'est pas dans `nurLesen`, et son unique
appelant (`BueroTab.jsx:665`) nomme bien les quatre. Rien ne tombe.

**Piege 2 — une garde qui ne peut jamais jouer.** Chacune de mes gardes de mois
cloture est prouvee par un banc qui la fait LEVER pour de vrai, rouge sur la
base et vert apres : S204-5, S204-1 (ancien ET nouveau mois), S204-6, S204-8,
S205-4, et S092-1 sur `checkinKorrigieren`. Aucune n'est un test de valeur
impossible.

**Piege 3 — un nom neuf qui existe deja ailleurs.** Recherche faite sur tout le
depot pour mes huit exports neufs. **UNE COLLISION TROUVEE ET REPAREE** :
j'avais ecrit un second `URLAUB_ARTEN` dans `verwaltung/logic.js` alors que
`modules/antraege/logic.js:235` le porte deja, avec le meme contenu. Deux listes
pour une seule question se separent au premier ajout — une nature d'absence
ajoutee au formulaire sans l'etre ici, et `istUrlaubAnrechenbar` la declarerait
« inconnue donc anrechenbar » : la Fortbildung recommencerait a manger des
conges payes, ce que le defaut 9 vient precisement de fermer. La liste est
desormais REPRISE (`export { URLAUB_ARTEN } from "../antraege/logic.js"`), pas
recopiee ; le precedent de la direction de l'import est dans ce fichier meme
(`einTagEineKategorie`, venu de `../lohn/nachweis.js`) et `antraege/logic.js` ne
lit rien de la Verwaltung — aucun cycle.
`zahl` (VerwaltungBereich.jsx) a quatre homonymes exportes dans des modules sans
rapport (`fahrgemeinschaft`, `dokumentation`, `lib/assistent/zahlen.js`) : les
imports ESM sont par chemin, il n'y a pas d'ombrage possible, et les quatre
precedents montrent que la maison le tolere pour un nom local et descriptif.
Signale sans renommer.
Verifie aussi, puisque la coordination le demandait : `antraege/repository.js`
importe bien le `schichtLage` ASYNCHRONE de `src/data/schichtTor.js`, il est
`await`-e (l.1470) et son resultat lu par `lage.gefunden` / `lage.findetStatt`.
Usage correct, pas de promesse comparee a une valeur.

---

## 7. Pour L01 — la signature du parametre `art` de `urlaubVerbuchen`

```js
// src/modules/verwaltung/repository.js:2105
async urlaubVerbuchen({ maId, antragId, von, bis, akteur, art = null })
```

L01 ajoute **un seul champ** a son appel de `src/legacy/App.jsx:13138` :

```js
verwaltungRepository.urlaubVerbuchen({ maId: m.id, antragId: a.id,
  von: a.von, bis: a.bis, akteur: ..., art: a.art || null })
```

**L01 n'a rien a decider.** La regle est a la porte, dans
`istUrlaubAnrechenbar(art)` (`verwaltung/logic.js`), et elle est
VOLONTAIREMENT conservatrice :

- art **vide ou non nomme** → anrechenbar, comme aujourd'hui. Des dizaines d'appelants ne la nomment pas encore : il n'existe aucune fenetre ou les conges cesseraient de se decompter.
- art **connue et non payee** → jamais anrechenbar : `unbezahlt frei`, `unbezahlt`, `unbezahlter urlaub`, `fortbildung`, `weiterbildung`, `schulung`, `sonstiges`, `sonstige` (comparaison `clean` + minuscules).
- art **inconnue** → anrechenbar. On ne cesse pas de decompter sur un mot qu'on ne lit pas : un solde trop HAUT laisserait partir des jours qui ne sont pas dus.

`URLAUB_ARTEN` nomme les quatre libelles du formulaire a UN seul endroit —
`modules/antraege/logic.js:235`, repris par `verwaltung/logic.js` (voir §6).

**Ce que la porte rend** quand ce n'est pas anrechenbar :
`{ tage: 0, konto, nichtAngerechnet: true, art }`. Elle ECRIT quand meme
`gebuchteAntraege[antragId]` avec `tage: 0`, `tageListe: []`,
`nichtAngerechnet: true`, et trace `urlaub_nicht_angerechnet`. L'idempotence
tient donc (rejouer le meme `antragId` ne recompte rien), le storno retrouve son
entree, et `tageListe` reste VIDE pour qu'un vrai Urlaub sur les memes jours
puisse encore les compter. L'ecran de L01 peut lire `r.nichtAngerechnet` pour
dire « 0 Urlaubstag abgezogen — Fortbildung » au lieu du toast
« 🏖 x Urlaubstag(e) ».

**Methode sur les bancs de L16** : les bancs de `src/__tests__/bugs947/l16/`
passent PARCE QUE le defaut est la. Quand L01 pose sa moitie, le banc concerne
devient rouge — c'est la preuve, pas une regression : il est a retourner ou a
retirer en meme temps que la correction. Mon propre banc
(`src/__tests__/bugs947/l12/L16-9-urlaubVerbuchen-art.test.js`, 14 mesures)
mesure la moitie de la porte, dans les deux sens.

---

## 8. Ce que je n'ai pas pu faire

**Repondre a la coordination.** `SendMessage` depuis cette session cloud echoue
avec « auth: this cloud session cannot message other sessions yet — its
credential is accepted for its own work but not for delivering to another
session ». La signature du parametre `art` a ete demandee quatre fois et n'a pas
pu etre transmise par message : elle est au §7 de ce rapport, et dans ma reponse
finale a l'utilisateur. Tout ce qui est a router est au §5.

**Verifier le cout en production de S203-1/S203-2.** Aucun chemin d'interface ne
fait entrer aujourd'hui une graphie allemande dans `zahl` : la part de l'audit
qui annonce « 1000x too small in production » reste au conditionnel. Le defaut
est reel et corrige dans les deux sens.

**Rendre `e2b-welt.js` independant du fuseau.** Le vrai remede du banc golden
touche sa reference, qui est une piece de campagne. Voir §5.4.

**Prouver la course de R1-21 sur MEM.** Le magasin de test est synchrone ; la
perte d'ecriture concurrente n'y est pas reproductible. Le banc est structurel
et le dit.

---

## 9. Reponses aux questions de la coordination (16.10.2026)

### 9.1 Le bloc `monat` de `verwaltungRepository.urlaubStornieren`

Phrase relue A SA LIGNE DE SOURCE, pas de memoire. Le monde du Drehbuch
cloture novembre le 03.12 ; l'entree deja decomptee de M15 est
`{"von":"2026-11-30","bis":"2026-11-30","tage":1}`
(`SCHNAPPSCHUSS-BANC-2026-12-31.json`), donc en NOVEMBRE. L'essai se joue le
04.12 : la garde lit `eintrag.von`, trouve « 2026-11 » clos, et refuse.

`von` et `bis` sont des dates NUES (« AAAA-MM-JJ ») : `monatsWache` les lit
telles quelles, sans conversion de fuseau (c'est la branche non-`T` de S205-4).
L'essai est donc deterministe sous n'importe quel `TZ`. Ici `von === bis`, donc
un seul appel tire ; un conge a cheval sur deux mois serait juge sur SES DEUX
BORNES (c'est la correction B que ce lot a posee, `repository.js:2662-2664`).

<<<BUGS947-MONAT-L12-DEBUT>>>
{ "verwaltungRepository.urlaubStornieren": { "monat": { "eingabe": { "maId": "m15", "antragId": "vt2609-urlaub-m15-2026-11-30", "akteur": "Bettina Rau", "rolle": "gf", "grund": "LAUF 4, essai : storno tente apres la cloture de novembre" }, "motif": "Monat {monat} ist abgeschlossen — erst den Monat wieder öffnen", "quelle": "src/modules/verwaltung/repository.js:311" } } }
<<<BUGS947-MONAT-L12-FIN>>>

**Precision sur `quelle`.** Le refus est PRODUIT a `repository.js:311`, dans
`monatsWache`, le verrou « une seule fois ecrit » que tout ce fichier partage.
L'APPEL propre a cette porte est a `repository.js:2662` (et `:2664` pour la
seconde borne). Si le banc ⑦ veut la ligne qui porte le `throw`, c'est 311 ; si
elle veut la ligne qui arme la garde dans la porte mesuree, c'est 2662. J'ai
mis 311 parce que c'est la ligne qui porte le texte du motif, ce que le banc
lit. **Les deux numeros se perimeront** : les citer par leur texte est plus
sur — `throw new Error(\`Monat ${monat} ist abgeschlossen` pour la premiere,
`await monatsWache(stornoVon);` pour la seconde.

### 9.2 Ou vit le motif de `antraege/repository.js:519`, et le recalage de TOUTES les citations

**Le motif n'a pas change d'un caractere ; il a change de ligne.**

| | |
|---|---|
| Texte exact | `throw new Error("Eine Ablehnung braucht einen Grund — bitte die Notiz ausfüllen");` |
| Fichier | `src/modules/antraege/repository.js` |
| Ligne sur la base | 519 |
| Ligne sur ma branche | **536** |
| Porte englobante | `antragBearbeiten` |
| Unicite | **le texte est UNIQUE dans le fichier** |

Il tombe donc dans les **1146 recalables par leur texte**, pas dans les 367
ambigus.

**Qui cite cette ligne** : `scripts/v10/lauf4/kontrollen.mjs:1698`, fiche
`sonstigeAntraegeRepository.antragBearbeiten`, deux fois — dans
`ohne["MISSING REASON"].quelle` et dans le texte de `zweifel`. Fichier tenu a
la main, hors de tout perimetre : **ce n'est pas a moi.** Les artefacts
derives qui le citent aussi (`drehbuch/2026-11-26.kontrolle.json`,
`RAPPORTS/K4.md`) se regenerent.

**ET J'AI FAIT LE TRAVAIL POUR TOUTES LES AUTRES**, puisque la question valait
pour chaque citation que mon lot a perimee. Methode : prendre le texte de la
ligne citee sur la base **avec son indentation**, le chercher dans mon fichier,
et quand il apparait plusieurs fois, departager par la **porte englobante**.

| Fichier cite dans `kontrollen.mjs` | Citations | Texte+indentation unique | + porte englobante | Irrecuperable |
|---|---|---|---|---|
| `antraege/repository.js` | 56 | 51 | 5 | **0** |
| `verwaltung/repository.js` | 164 | 123 | 35 | **6** |
| **total** | **220** | **174** | **40** | **6** |

**214 des 220 se recalent par programme** — 97 %. Deux remarques pour la
fenetre, qui a mesure 367 ambigus de son cote :

1. **L'indentation est un discriminant GRATUIT, et `trim()` le jette.** Mon
   premier passage trimait : il laissait 7 ambigus en `verwaltung`. En gardant
   l'indentation, il n'en reste 6, et un cas s'est resolu seul — deux `await
   spure({ aktion: "urlaub_storniert"` existent dans `urlaubStornieren`
   (branche orpheline a 8 espaces, chemin ordinaire a 4). **Les deux etaient
   deja sur la base** : cette ambiguite est dans la SOURCE, pas dans mon lot.
2. **L'OUTIL EST GENERIQUE ET SE REJOUE** :
   `scratchpad/recalage.mjs` de cette session prend une ref de base et
   N'IMPORTE QUELS fichiers, et rend la table des recalages plus la liste de
   ce qui doit etre repointe a la main :
   `node recalage.mjs origin/bugs947/base <fichier> [<fichier>...]`.
   Il ne lit que `kontrollen.mjs` comme citeur — le pointer sur
   `register-spalten.mjs` est une ligne a changer. **Les seize lots peuvent le
   passer sur leurs propres fichiers** : c'est la reponse que je peux donner
   aux 1842 citations sans toucher a un fichier qui n'est pas le mien.
3. **Les 6 qui resistent citent une ligne SANS CONTENU** : `//`, `},`, `*`,
   `return neu;`, un trait de separation, `}`. Aucun algorithme ne les
   recalera, parce que la citation ne designait deja rien de stable. **Celles-la
   doivent etre repointees a la main sur ce qu'elles VOULAIENT dire** — et
   c'est la vraie lecon : ce n'est pas le recalage qui echoue, c'est la
   citation qui etait vide des le depart.

### 9.3 L'oubli d'etat « par symetrie » (lecon de L02) — REJOUE, pas repondu de memoire

**Balayage.** Quatre lignes ajoutees par mon lot remettent un etat a zero, hors
bancs (`setX(null)`, `setX({})`, `.current = null`) :

| Ligne ajoutee | Forme |
|---|---|
| `antraege/components/MaSonstigeAntraege.jsx:347` | `finally { setAntwortet(null); }` |
| `verwaltung/components/VerwaltungBereich.jsx:1131` | `formSetzen = (f) => { dokRufRef.current = null; setForm(f); }` |
| `verwaltung/components/VerwaltungBereich.jsx:1518` | `formSetzen = (f) => { schulRufRef.current = null; setForm(f); }` |
| `verwaltung/components/VerwaltungBereich.jsx:1569` | meme remise a zero, en ligne, sur « ＋ Schulung » |

**Verdict : AUCUN n'est de la forme de L02**, et je le dis par la FORME, comme
L15, pas par le compte.

- **`setAntwortet(null)`** est apparie a MON PROPRE `setAntwortet(a.id)` dans la
  meme fonction (l.340 pose, l.347 rend). `antwortet` n'a **aucun autre
  ecrivain** dans le fichier (relu : l.312 declaration, 317 et 339 lectures de
  garde, 422/424 lectures d'affichage). Personne d'autre n'y ecrit, donc rien
  ne peut etre detruit. C'est exactement le cas que L15 dit innocent.
- **Les trois `formSetzen`** ne sont **copies d'aucun voisin** : le motif
  n'existait pas, je l'ai NOMME pour le creer. Et surtout l'oubli n'est pas
  pose « la ou la porte venait d'ecrire » : la clef n'est ecrite que par
  `dokRuf()`/`schulRuf()` **a l'interieur de** `speichernDok`/`speichernSchul`,
  et `formSetzen` n'est jamais sur ce chemin. Son absence ETAIT le defaut
  (S201-6 : un document neuf avale en silence par une clef d'idempotence
  survivante).

**LE REJEU, ET IL A TROUVE UN TROU DANS MA MESURE.** La garantie a deux
moities, et je n'avais mesure qu'une :

- ① la clef **meurt** avec le formulaire — mesuree par `S201-6.test.js` ②.
- ② la clef **survit a la frappe** — **n'etait mesuree par personne.** Or c'est
  l'exact miroir du defaut : si un jour quelqu'un fait passer les `onChange`
  par `formSetzen` **« par symetrie »** avec les ouvertures (precisement le
  geste que L02 nomme), alors un envoi REFUSE, suivi d'une correction de champ
  et d'un second clic, partirait avec une clef NEUVE — la garde d'idempotence
  ne reconnaitrait plus rien et **POSERAIT UNE SECONDE PIECE**.

Relu a la main : les quatre appels de `formSetzen` (l.1306, 1320, 1350, 1375)
sont tous des ouvertures, annulations ou bascules de formulaire ; **tous les
champs** (l.1327, 1332, 1334, 1340 pour Dokument ; 1589-1632 pour Schulung)
ecrivent par `setForm` NU et ne touchent pas la clef. Le rejeu apres refus est
donc intact.

**Et j'ai pose la clause qui manquait** (`S201-6.test.js` ③) : aucun `onChange`
du fichier ne passe par `formSetzen`, et les champs gardes sont cites par leur
TEXTE. **Verifiee en la cassant** : un `onChange` branche sur `formSetzen` la
fait rougir, puis le fichier a ete rendu intact. La lecon de L02 n'a pas
trouve de defaut chez moi — elle a trouve une MESURE MANQUANTE, ce qui est le
meilleur rendement qu'une question puisse avoir.

### 9.4 Identifiant a umlaut ou accent (question de L08) — ZERO, mesure a l'AST

Pas au grep : un balayage textuel confond la prose francaise des commentaires
et les regex des bancs avec des identifiants (mon premier passage a rendu 59
faux positifs, tous des mots de commentaire). Mesure donc par un VRAI
analyseur, `@babel/parser` avec le greffon `jsx`, en visitant chaque noeud
`Identifier` et `JSXIdentifier` des 56 fichiers `.js`/`.jsx` que ma branche
touche :

| | |
|---|---|
| Fichiers analyses | 56 |
| Identifiants visites | **59 198** |
| Portant un caractere non-ASCII | **0** |

Le `pruefen` de `lohn/buero.js` auquel S161-8 ajoute deux parametres s'ecrit
bien en ASCII, comme toutes ses voisines.

### 9.5 Les trois autres points

**Les trois erreurs de lint routees par L11 : DEJA CLOSES.** Mesure, les deux
fichiers nommes dans `ROUTAGE-DEPUIS-L11.md` :

| | base (`c3462c6ea`) | ma branche |
|---|---|---|
| `verwaltung/components/VerwaltungBereich.jsx` + `lohn/__tests__/n-buero-papierkorb-…` | **3 erreurs** (`react-hooks/purity` ×2 sur `Math.random`/`Date.now` l.1037, `no-unused-vars` `sd`) | **0** |

Le compte de L11 est juste au defaut pres, et sa conclusion aussi : ces trois
erreurs sont des **rouges de base**, pas des degats de lot. Elles figurent
depuis le debut dans ma ligne « rouges de base dans mon perimetre » (§1).

**Le defaut mal route par L14 : RECU, CORRIGE, MESURE.** L14 n'a rendu qu'UN
defaut a L12 — `JOSAN-V2-L15`,
`lohn/components/LohnabzuegeTab.jsx` l.390, `euro(teil ?? a.betrag)` qui
affichait le total de l'avance au lieu du montant retenu. Il est corrige au
commit `414613cc1` (le toast lit le retour de la porte, `abzugBetrag`) et porte
son banc, `src/__tests__/bugs947/l12/JOSAN-V2-L15.test.js`. **Rien de L14 ne
s'est perdu chez moi.**

**La rectification de L05 sur `agenten-szenario-s19` est notee** et concorde
avec ce que ce lot a mesure.
