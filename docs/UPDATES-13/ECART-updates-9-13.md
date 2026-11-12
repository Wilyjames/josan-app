# Ecart mesure, updates 9 a 13

Releve de lecture seule sur la branche `v2-socle`, le 28.09.2026. Aucun fichier de `src/` ni de `supabase/` n'a ete modifie. Chaque fait porte son chemin et sa ligne. Ce qui n'a pas ete mesure porte le mot « inconnu ».

Conventions de ce document. « EXISTE » veut dire que le code fait la chose et qu'un banc la protege. « INSUFFISANT » veut dire que le code fait quelque chose de voisin, et la colonne dit en quoi cela ne repond pas. « MANQUE » veut dire qu'aucune ligne du depot ne porte la notion.

---

## UPDATE 9 · Defizitanalyse

### Ce que la vue calcule aujourd'hui, et d'ou viennent ses chiffres

L'ecran vit dans `src/modules/statistik/components/StatistikBereich.jsx`, qui se route sur quatre vues declarees dans `src/lib/roles.js:226` pour le statistiker : `rentab`, `statzuord`, `statkosten`, `defizit`. L'aiguillage est aux lignes 1856 a 1887 de `StatistikBereich.jsx`. La vue `rentab` empile deux composants, `WirtschaftCockpit` puis `RentabilitaetTab` (`StatistikBereich.jsx:1881`).

Le moteur unique est `rentabilitaetJeBaustelle` (`src/modules/statistik/logic.js:1090`). Il est appele a deux endroits hors bancs : `StatistikBereich.jsx:229` et `src/modules/dokumentation/repository.js:723`.

| Chiffre rendu | Origine exacte | Etat |
|---|---|---|
| Lohn par chantier | `baustellenBasis` agrege `lohnTeile` par couple (mois, Lohnart), `logic.js:645` a `logic.js:688` | EXISTE |
| Kraftstoff | estimation hebdomadaire `fuelBy`, tue par chantier des que le reel existe (`logic.js:673`) | EXISTE |
| Material | `materialJeBaustelle`, injecte tel quel (`logic.js:1112`) | EXISTE |
| Sonstige, Unterkunft, Kfz | `verteileKostenPositionen` (`logic.js:847`), positions de cout plus remontees `sammler.js` | EXISTE |
| Pauschal-Umlage | quatre pools au prorata, residu a la plus grosse part (`logic.js:1171` a `logic.js:1190`) | EXISTE |
| Erloes | `buildGeld` (`src/lib/geld.js:210` a `src/lib/geld.js:259`) | INSUFFISANT, voir ci-dessous |
| Marge | `gewinnCt / erloesCt`, `null` quand l'Erloes vaut zero (`logic.js:1221`) | EXISTE |

### Le point le plus lourd de cet update : Erloes n'est pas le chiffre d'affaires facture

Dans `src/lib/geld.js`, l'Erloes n'est reparti sur les Einsaetze que pour un montant DEJA ENCAISSE. Pour le registre, la ligne 230 repartit `r.eingNetto`, c'est a dire le net entre. Pour une facture manuelle, la ligne 249 ne repartit que si `r.bezahlt`. Tout ce qui est facture et non paye part dans `forderungen` (lignes 229 et 259) et n'entre jamais dans `erloes`.

Il en decoule trois consequences mesurables.

La premiere. `WirtschaftCockpit.jsx:661` intitule `row.erloes` « Erloese fakturiert ». C'est faux au sens propre : c'est l'encaisse.

La deuxieme. `WirtschaftCockpit.jsx:662` affiche « davon eingegangen » comme `R2(row.erloes - (row.erloesOffen || 0))`. Or `erloesOffen` est un champ AJOUTE a la ligne par `pilotUebersicht` (`src/modules/statistik/wirtschaft.js:376`) a partir de `geld.forderungen` ; il n'est pas contenu dans `row.erloes`. La preuve arithmetique est a `wirtschaft.js:228`, ou `prognoseRechnen` ecrit `erloesEnde = erloesIst + erloesOffen`, une addition. La soustraction de la ligne 662 retranche donc deux fois, et peut rendre un « encaisse » negatif sur un chantier dont la facture ouverte depasse l'encaisse deja recue. La ligne 380 du meme fichier, elle, affiche correctement `euro(r.erloes)` suivi de `+{euro(r.erloesOffen)}`, ce qui contredit la ligne 662 sur le meme ecran.

La troisieme. Le besoin de l'update demande trois niveaux, facture, encaisse, non encore facture. Deux existent, encaisse et ouvert. Le troisieme, « travail execute dont personne n'a encore emis la facture », n'est pas distingue de « facture emise non payee » : `forderungen` ne contient que des factures existantes, et un chantier sans aucune facture tombe simplement dans `erloesFehlt`.

### La question posee : zero reel contre inconnu

La reponse est OUI PARTIELLEMENT, et le partage n'est pas au meme endroit selon la colonne.

Ce qui distingue deja, avec le fichier et la ligne :

| Distinction faite | Ou |
|---|---|
| Deficit reel contre facture manquante | `logic.js:1240` (`defizit: r.erloesCt > 0 && gewinnCt < 0`) et `logic.js:1242` (`erloesFehlt`) |
| Marge incalculable | `logic.js:1221` rend `null`, jamais zero |
| Paie non calculable contre paie nulle | `StatistikBereich.jsx:292` a `295`, drapeau `lohnDatenFehlen` |
| Ecarte contre en attente | `logic.js:1291` `nichtUmgelegt` et `logic.js:1292` `nichtZugeordnet` |
| Cle de repartition morte | `logic.js:1300` `basen`, `null` quand plus rien ne se mesure |
| Niveau de completude | `wirtschaft.js:295` `datenQualitaet`, affiche en pourcentage a `WirtschaftCockpit.jsx:673` |

L'endroit ou les deux se confondent, demande par la consigne : `src/modules/statistik/logic.js:710`.

```
const leereZeile = (key) => ({ baustelle: key, kunde: "", anr: "",
  lohnCt: 0, kraftstoffCt: 0, materialCt: 0, sonstigeCt: 0, pauschalCt: 0,
  unterkunftCt: 0,
  erloesCt: 0, anzahl: 0, tage: 0, ... });
```

Le meme initialiseur est ecrit une seconde fois a `logic.js:600` a `logic.js:606`, dans `baustellenBasis`. Chaque compteur de cout part de zero et n'est incremente que par une source presente. Une source absente n'ajoute rien, donc la colonne rend `0,00 EUR`. Pour `materialCt`, `kraftstoffCt`, `sonstigeCt` et `unterkunftCt`, « aucun materiel consomme » et « le module Material n'a pas de prix pour ce chantier » sont donc le meme affichage. Seul le Lohn a recu son drapeau d'inconnu, et il vit HORS du moteur, dans le composant, ce qui veut dire que l'appelant `dokumentation/repository.js:723` ne l'a pas.

Les quatre etats que l'update demande sont donc : zero reel et montant inconnu CONFONDUS sur toutes les colonnes de cout sauf Lohn ; donnee non affectee PRESENTE sous `nichtZugeordnet` ; facture en attente PRESENTE sous `erloesFehlt` et `forderungen`.

### Ce qui manque entierement

| Besoin de l'update | Etat | Fait |
|---|---|---|
| Series par semaine et par mois | MANQUE | `PERIODEN` (`logic.js:56`) est un ANCRE de filtrage, pas une serie. Aucune fonction du module ne rend un tableau de points dans le temps. Recherche `serie`, `trend`, `jeWoche`, `jeMonat` dans `src/modules/statistik/` : aucun resultat hors imports de `seriellesRepository`. |
| Ecart au budget | MANQUE dans Statistik | Le budget existe, mais dans un autre module : `budgetStand` et `BudgetBalken` (`src/modules/projekte/components/ProjekteBereich.jsx:44` et `:57`). Aucun import de `projekte` dans `src/modules/statistik/`. La seule liaison est `projektZeitraeume` (`wirtschaft.js:196`), qui ne lit que les dates, pas le budget. |
| Reference comparable | EXISTE | `defizitAnalyse` compare a la mediane des autres chantiers du meme Kunde, repli sur tous (`logic.js:1421` a `1424`, mediane a `logic.js:1433`). |
| Classement des contributeurs | EXISTE | `sortiereRentabilitaet` (`logic.js:1310`), cinq cles, deficit d'abord ; et `pilotUebersicht` trie rouge, orange, incomplet, vert (`wirtschaft.js:377`). |
| Seuil de rentabilite | INSUFFISANT | Le mot « Break-even » n'apparait qu'en texte de mesure (`logic.js:1465`). `Deckungsbeitrag` est calcule mais seulement affiche (`WirtschaftCockpit.jsx:489`). Aucun seuil chiffre n'est rendu par le moteur. |
| Descente jusqu'au LN, a la facture, a la Schicht | INSUFFISANT | Une seule descente existe, `goto("defizit")` a `StatistikBereich.jsx:1060`. Les categories d'un poste sont nommees (`logic.js:1215` a `1218`) mais ne portent ni identifiant de facture, ni identifiant de Schicht, ni identifiant de LN. |
| Simulateur local qui ne modifie rien | EXISTE | `simulation` (`wirtschaft.js:269`) est pur, il prend `{erloes, kosten, massnahmen}` et rend `{vorher, nachher, schritte}` sans une seule ecriture. |

### Bancs qui protegent cette zone

`src/modules/statistik/__tests__/` porte cinquante fichiers. Les plus directement lies a cet update : `logic.test.js`, `wirtschaft.test.js`, `rentabilitaet-spalten.test.js`, `kostenmodell.test.js`, `sammler.test.js`, `n85-inventar-zaehlt-wie-motor.test.js`, `n92-prognose-ausloeser.test.js`, `pauschal-restcent.test.js`, `verteilung-modi-vollstaendig.test.js`, `alarme-nicht-umgelegt.test.js`.

---

## UPDATE 10 · Lohn, une seule verite salariale

### Les quatre entrees du menu

Elles sont declarees sur UNE SEULE LIGNE, `src/legacy/App.jsx:2147`, dans le groupe « VERWALTUNG ».

| Entree du menu | Cle de vue | Composant rendu | Ligne de montage |
|---|---|---|---|
| Lohn (automatisch) | `lohnauto` | `LohnBereich` (module) | `App.jsx:3468` |
| Lohnabrechnungen | `lohn` | `LohnView` (legacy) | `App.jsx:3459` |
| Lohn-Monat | `lohnmonat` | `LohnMonatView` (legacy) | `App.jsx:3460` |
| Stundenlohne | `loehne` | `LohnSaetzeView` (legacy) | `App.jsx:3461` |

Les fonctions legacy sont a `App.jsx:8880` (`LohnView`), `App.jsx:10847` (`LohnMonatView`) et `App.jsx:9247` (`LohnSaetzeView`). Les droits sont a `src/lib/roles.js:282` pour le profil `lohn`, qui recoit les quatre. La vue d'accueil du profil `lohn` est `lohnauto` (`roles.js:350`).

### Les onglets internes de Lohn (automatisch)

Sept boutons, `src/modules/lohn/components/LohnBereich.jsx:2168` a `2176`, rendus aux lignes 2183 a 2200 : `monat`, `verlauf`, `nachweis`, `buero`, `abzuege`, `klaerung`, `konditionen`. L'Einsatzleitung n'obtient que `buero` (`LohnBereich.jsx:2050` a `2051`).

Le module et la vue legacy ont donc DEUX ecrans qui portent tous les deux le nom « Lohn-Monat » : l'onglet interne `monat` et l'entree de menu `lohnmonat`. Le fichier le documente lui-meme a `App.jsx:11305` a `11312` (« DEUX ECRANS, DEUX VERITES ») et a `LohnBereich.jsx:847` (« sur Lohn-Monat attrape l'entree de MENU avant l'onglet »).

### Combien de moteurs de calcul

UN SEUL moteur de ligne : `lohnVoll` (`src/lib/lohn.js:591`). Tous les autres l'appellent.

| Appelant | Ligne |
|---|---|
| `buildGeld` (Statistik, GF, DATEV) | `src/lib/geld.js:350` |
| `lohnEinsatz` (module Lohn) | `src/modules/lohn/logic.js:178` |
| `LohnMonatView` et son detail | `App.jsx:11160`, `11437`, `11449`, `11450`, `11453` |
| Stundenzettel HTML | `App.jsx:10796`, `App.jsx:10960` |
| Cockpit et bilan | `App.jsx:6900`, `App.jsx:7834` |

Il y a donc un moteur, mais DEUX COUCHES D'AGREGATION distinctes : `berechneLohnMonat` dans `src/modules/lohn/logic.js:248`, et les boucles propres de `LohnMonatView` a `App.jsx:11160` et suivantes. Elles partent du meme euro par Einsatz, mais elles regroupent et arrondissent chacune de leur cote. C'est exactement le genre d'ecart que la Statistik a du fermer de son cote, decision du 05.09 documentee a `src/modules/statistik/logic.js:611` a `643`.

### Ou vit la regle de confirmation et le Stichtag

Le Stichtag est une constante unique : `BESTAETIGUNG_PFLICHT_AB = "2026-08-04"` a `src/lib/woche.js:34`. Elle est lue a trois endroits, tous dans le meme fichier : `woche.js:89` (`istBestandGeschuetzt`), `woche.js:93` (`torBestaetigt`) et `woche.js:143` (`bestaetigungsStand`).

La porte elle-meme est `torBestaetigt` (`woche.js:90`), une fonction NON EXPORTEE. Elle est branchee de l'exterieur par `setBestaetigungsTor` (`woche.js:38`), appele depuis `App.jsx:989`, `App.jsx:1151`, `App.jsx:1257` et `src/modules/bestaetigung/repository.js:132`.

Personne ne la reimplemente. Les deux autres fichiers qui nomment le Stichtag, `src/modules/einsatzsteuerung/logic.js:1669` et `:1739`, ne font que le CITER en commentaire. Le commentaire de `woche.js:141` a `143` dit explicitement que `zusagePflicht` n'est pas recalcule pour eviter un second calcul de la meme regle. C'est propre.

### Les taux sont-ils historises par date d'effet

NON pour les taux horaires. OUI pour les majorations et le VMA.

`rateFor(sd, maId, fn)` (`src/lib/lohn.js:744`) n'a AUCUN parametre de date. Il lit `sd.loehne[maId]`, puis un taux explicite par fonction, puis `std + zusatzFuer(...)`. Aucune de ces trois lectures ne consulte une date d'effet. Le meme constat vaut pour `satzHerkunft` (`lohn.js:806`), qui relit le meme bareme dans le meme ordre.

En revanche `gueltigAb` existe pour les regles de Zuschlag (`lohn.js:160` `gueltigAbVon`, `lohn.js:163` `regelGiltAm`, `lohn.js:243` `zuschlagRegelnAm(sd, date)`) et pour le VMA (`lohn.js:287` `VMA_DEF`, `lohn.js:302` `vmaRegelAm(sd, datum)`). L'ecran des Konditionen offre le champ a `LohnBereich.jsx:1940` et `:1988`.

Consequence : changer un Stundenlohn recalcule TOUS les mois, passes compris, puisque `lohnVoll:597` appelle `rateFor` sans date.

### Un mois clos est-il protege d'une modification de taux posterieure

DETECTE, PAS EMPECHE.

La cloture prend une PHOTO des totaux : `schnappschuss` (`src/modules/abschluss/logic.js:246`), qui fige `brutto`, `grund`, `zuschlaege`, `netMin`, `abzuege`, `auszahlung`. Un mois ferme compare ensuite le calcul vivant a cette photo : `abweichungZumSchnappschuss` (`abschluss/logic.js:366`), appele a `abschluss/logic.js:435` seulement si `ab.status === "geschlossen"`.

Rien n'empeche le recalcul. Un taux modifie apres la cloture produit un nouvel euro, et la seule consequence est un ECART affiche. Le verrou qui existe vraiment est un verrou d'ECRITURE de couts, `lohnMonatSperrtKosten` (`src/lib/lohn.js:58`) et `monatsWache` (`src/modules/statistik/repository.js:125`), qui refuse de poser un cout de paie dans un mois clos. Il ne touche pas au bareme.

### Point sensible : une personne, deux fonctions le meme jour

La garantie EXISTE, et elle est STRUCTURELLE. La ligne exacte demandee est :

**`src/lib/lohn.js:597`**

```
const rate=id?rateFor(st.sd,id,e.funktion):0;
```

`lohnVoll` ne lit que `e.funktion`. `e.zweitfunktion` n'est jamais passe a `rateFor`, ni a `zuschlaegeFuer` (`lohn.js:610`, qui recoit `rate` deja calcule). Comme `lohnVoll` est appele UNE fois par Einsatz, et qu'un Einsatz est une case de plan portant un couple `{funktion, zweitfunktion}` (serialisation a `src/lib/woche.js:221`, index 6), il n'existe aucun chemin produisant deux heures, deux supplements ou deux lignes de paie.

La regle est ecrite noir sur blanc a `src/lib/funktionen.js:258` : « L'ecran et le Nachweis montrent les deux ; la paie ne compte que la PREMIERE. »

Le releve complet des lecteurs de `zweitfunktion` hors bancs confirme qu'aucun n'est un chemin d'argent :

| Usage | Ou |
|---|---|
| Affichage « 300 SAS / 250 BE » | `src/lib/funktionen.js:261` `funktionAnzeige` |
| Ecriture courte « SA/BE » | `src/lib/funktionen.js:278` `funktionKurz` |
| Porte de planification | `App.jsx:1673`, `App.jsx:4656` a `4657`, `App.jsx:5013` |
| PSA et securite | `App.jsx:14495`, `App.jsx:14738`, `App.jsx:14745` |
| Sakra | `src/lib/lohn.js:672` `isSakraEinsatz` |
| Excel et serialisation | `src/lib/excel.js:54`, `:155`, `:170`, `src/lib/woche.js:221`, `src/data/repositories/planung.js:187` et `:245` |

Le revers a nommer : le Funktionszusatz de la SECONDE fonction n'est jamais paye. C'est conforme a la decision citee, mais ce n'est ecrit nulle part a l'ecran de paie ; inconnu si le propriétaire veut que le bulletin le dise.

Banc existant : `src/__tests__/zweitfunktion-eine-person-zwei-funktionen.test.js`.

### Bancs qui protegent cette zone

`src/modules/lohn/__tests__/` porte plus de soixante fichiers. Les plus lies : `agenten-e32-die-exakten-minuten.test.js`, `agenten-e35-die-nacht-gehoert-dem-monat-ihres-datums.test.js`, `agenten-e36-der-lohnsatz-bleibt-bei-der-lohnbuchhaltung.test.js`, `agenten-axe-r01-a2-a11-a12-kette-des-euros.test.js`, `S011.porte-bestaetigung.test.js`.

---

## UPDATE 11 · Module LN unifie et onglet Klassisch

### Les statuts reellement supportes

Quatre statuts DE SURFACE, definis a `src/modules/ln/logic.js:89` :

```
export const LN_STATUS = ["angefordert", "eingereicht", "abgelehnt", "akzeptiert"];
```

Leurs libelles et couleurs sont a `logic.js:91` a `96`. Mais le STOCKAGE ne connait pas ces quatre mots : il stocke `rec.st`, sept valeurs brutes, traduites par `mapStatus` (`logic.js:126` a `139`).

| `rec.st` stocke | Statut affiche | Ligne |
|---|---|---|
| absent ou vide, sans croix au plan | `angefordert` | `logic.js:127` |
| absent ou vide, AVEC croix au plan (`planX`) | `akzeptiert` | `logic.js:127` |
| `hochgeladen` | `eingereicht` | `logic.js:129` |
| `digital` | `eingereicht` | `logic.js:130` |
| `geprueft` | `akzeptiert` | `logic.js:132` |
| `whatsapp` | `akzeptiert` | `logic.js:133` |
| `excel` | `akzeptiert` | `logic.js:134` |
| `abgelehnt` | `abgelehnt` | `logic.js:135` |
| toute autre valeur | `eingereicht` | `logic.js:136` |

Une seconde liste, plus etroite, dit lesquels sont une VRAIE acceptation : `LN_AKZEPTIERT_ST = ["geprueft", "whatsapp", "excel"]` (`logic.js:146`).

### Table de correspondance etape utilisateur vers statut reel

| Etape demandee par l'update | Statut porte par le code | Verdict |
|---|---|---|
| Preparer un brouillon | aucun | MANQUE. Il n'existe pas d'etat « brouillon ». Un LN sans rec est `angefordert`, ce qui veut dire « reclame au Sakra », pas « prepare par nous ». |
| Envoyer | `hochgeladen` ou `digital` vers `eingereicht` | EXISTE |
| Retour signe recu | aucun etat propre | MANQUE. Un retour signe passe directement par `whatsapp` ou par `geprueft`. |
| Controler | `geprueft` | EXISTE |
| Refuser | `abgelehnt` avec motif obligatoire | EXISTE. Le motif est exige a `App.jsx:9483` et suivantes ; le motif fabrique en dur a ete retire, commentaire a `App.jsx:9446` a `9464`. |
| Faire corriger | aucun etat propre | INSUFFISANT. `abgelehnt` sert de « a corriger » ; le compteur `anzahlAblehnungen` existe (`App.jsx:9491`) et `eskalierteLn` (`management.js:340`) alarme au dela d'un seuil, mais il n'y a pas d'etat « en correction ». |
| Accepter | `geprueft` | EXISTE |
| Archiver | aucun | MANQUE. La liberation de place existe (`App.jsx:9690` et `9711`, `freigegeben`), mais elle EFFACE le fichier, elle n'archive pas. |

### La regle de fer est-elle tenue

Un brouillon jamais envoye n'est pas `eingereicht` : REGLE TENUE, puisqu'il n'existe pas de brouillon.

Un document envoye n'est pas `akzeptiert` : REGLE TENUE par `mapStatus`, mais CASSEE par `planX`. `logic.js:127` rend `akzeptiert` sur une simple croix au plan, sans aucun document. Le commentaire l'assume comme retro-compatibilite Excel et WhatsApp version 1, mais l'ecran n'en dit rien.

Une photo recue non lue n'est pas `geprueft` : REGLE CASSEE DANS L'ONGLET KLASSISCH. Le detail est ci-dessous.

### Le chemin exact de la contradiction Klassisch contre vue moderne

L'onglet est declare a `src/modules/ln/components/LnManagementView.jsx:1025` et rendu a `LnManagementView.jsx:1220` par `{seg === "klassisch" && klassisch}`. La prop `klassisch` est fabriquee a `src/legacy/App.jsx:3494` :

```
klassisch={<LNView {...props} week={week} drole={drole}/>}
```

`LNView` commence a `App.jsx:9258`. Ses ecritures :

| Geste | Ligne | Garde de lecture |
|---|---|---|
| `setRec` ecrit directement dans `state:ln` | `App.jsx:9318` | aucune |
| `setStatus` vers `geprueft` ou `abgelehnt` | `App.jsx:9445` | `lnMustRead(r)` presente |
| `setStatus` vers `whatsapp`, `hochgeladen`, `digital` | `App.jsx:9468` a `9473` | AUCUNE |
| Bouton « per WhatsApp erhalten » vers `waErhalten` | `App.jsx:9580`, fonction a `App.jsx:9327` | AUCUNE |

Le chemin de contradiction, mot pour mot : dans l'onglet Klassisch, le bouton de `App.jsx:9580` appelle `waErhalten(r)`, qui ecrit `{st:"whatsapp"}` a `App.jsx:9327` et pose la croix `days[r.d].ln="X"` a `App.jsx:9328`. `mapStatus` (`logic.js:133`) traduit `whatsapp` en `akzeptiert`. Or la vue moderne interdit toute decision tant qu'un fichier n'a pas ete ouvert, par `entscheidungGesperrt` (`src/modules/ln/management.js:284`), qui s'appuie sur `ungeleseneDateien` (`management.js:278`). Une photo recue et non lue devient donc `akzeptiert` par l'onglet Klassisch, alors que la vue moderne la tient verrouillee.

Second point : `lnMustRead` (`App.jsx:9352`) ne mord que si `r.rec.fileId` existe, et il s'appuie sur `seen`, un `useState(new Set())` local au composant (`App.jsx:9259`). Il repart donc vide a chaque montage, ce qui est prudent, mais il ne protege rien si le rec ne porte pas de `fileId`.

### Les onglets horizontaux de la vue moderne

Dix boutons, `LnManagementView.jsx:1011` a `1025`.

| Onglet | Ce qu'il fait |
|---|---|
| `zeitraum` « Ohne LN (Zeitraum) » | file des Baustellenboxen sans LN, un LN par periode de prestation |
| `offen` « Nach Tag » | file des journees sans LN |
| `praesenz` | presence |
| `rechnung` | rapprochement facture, compteur `vorschlag` plus `manuell` |
| `tankbelege` | pieces de carburant non affectees |
| `kanal` « Sakra-Kanal » | canal de demande au Sakra |
| `qualitaet` « Sakra-Qualitat » | `sakraQualitaet` (`management.js:796`) |
| `dateien` | fichiers |
| `verlauf` | journal des actions, libelles a `management.js:902` |
| `klassisch` | rend la vue legacy telle quelle |

### La cle d'identification et ce qui arrive si un bloc bouge

La cle est bien `weekTag|bi|d`, et elle est ECRITE DEUX FOIS, a l'identique, dans deux fichiers :

```
src/legacy/App.jsx:9254        const lnKey=(tag,bi,d)=>`${tag}|${bi}|${d}`;
src/modules/ln/logic.js:29     export const lnKey = (tag, bi, d) => `${tag}|${bi}|${d}`;
```

La cle de box est `boxKey = (tag, bi) => `${tag}|${bi}|box`` (`src/modules/ln/management.js:375`).

Si un bloc est DEPLACE, `bi` est un INDEX DE TABLEAU, donc tous les LN des blocs suivants designent le mauvais Kasten. Deux chemins existent, et ils ne se comportent pas pareil.

Le chemin de SUPPRESSION reindexe correctement. `src/lib/baustelleCascade.js:731` a `735` reecrit `state:ln`, `state:rechnungzuordnung`, `state:baustellenfotos`, `state:dateien_status` et `state:elkontrolle` par `remapMap(alt, plan)`, et `baustelleCascade.js:749` a `760` fait de meme pour les confirmations `b<index>:t<jour>:p<ligne>`.

Le chemin de DUPLICATION ne reindexe rien. `src/legacy/App.jsx:5020` :

```
w.blocks.splice(bi+1,0,cp);
```

Cette insertion decale d'un rang tous les blocs d'indice superieur a `bi`. Aucun appel de remap n'accompagne cette mutation ; le bloc `mut(w => {...})` de `App.jsx:5004` a `App.jsx:5020` ne touche que `w.blocks`. Le dialogue de confirmation de `App.jsx:5001` avertit sur les fils de discussion et les confirmations, il ne nomme pas les Leistungsnachweise. Resultat attendu, non mesure a l'ecran : apres duplication d'un Kasten, les LN, les photos de chantier et les affectations de facture des Kasten suivants glissent d'un cran.

### Bancs qui protegent cette zone

`src/modules/ln/__tests__/` porte vingt-trois fichiers, dont `ln-akzeptanz-nur-wo-die-porte-ja-sagt.test.js`, `agenten-bau-ln-akzeptanz-zuruecknehmen.test.js`, `agenten-szenario-S06-ln-zurueckgeschickt.test.js`, `kanal.test.js` et `klaerung.test.js`. Aucun banc trouve sur la reindexation des cles LN apres duplication d'un Kasten.

---

## UPDATE 12 · Material et Material-QR

### Les deux entrees de menu

Toutes deux sur la ligne `src/legacy/App.jsx:2129`, groupe « PLANUNG » : `["material","Material",I.box]` et `["matverfolgung","Material-QR",I.qr]`.

Montage : `App.jsx:3382` pour `matverfolgung` (`MatVerfolgungStandalone`, defini a `App.jsx:10190`) et `MaterialView` a `App.jsx:10206`.

`MaterialView` porte CINQ onglets, boutons a `App.jsx:10337` a `App.jsx:10343` : `woche`, `verlauf`, `bestand`, `verfolgung`, `lage`. L'onglet `verfolgung` rend le MEME composant `MaterialVerfolgung` (`App.jsx:10453`) que l'entree de menu Material-QR (`App.jsx:3382`, via `MatVerfolgungStandalone`). Il y a donc deux portes vers un seul ecran, ce qui repond partiellement au besoin « deux vues complementaires » mais cree aussi un doublon de navigation.

### Quels etats existent aujourd'hui

DEUX vocabulaires coexistent, l'un de saisie, l'autre d'analyse.

Le vocabulaire de SAISIE est `MAT_STATUS`, `src/lib/woche.js:200` a `202`. Vingt-huit libelles allemands en texte libre, a plat, sans machine a etats :

`""`, `Ausgabe geplant`, `Ausgabe in Prüfung`, `Rückgabe in Prüfung`, `Rückgabe abgelehnt`, `auf Baustelle`, `bei Mitarbeiter`, `im Lager`, `in Rückgabe`, `nicht im Bestand`, `defekt`, `unterwegs`, `nicht geliefert`, `abgelehnt`, `teilweise erhalten`, `fehlgeschlagen`, `storniert`, `reserviert`, `zugewiesen`, `auf Baustelle angekommen`, `vollständig angenommen`, `teilweise angenommen`, `Rückgabe ausstehend`, `zurück im Lager`, `umgebucht`, `Ausgabe fehlgeschlagen`, `ausstehend`, `teilweise geliefert`.

Le vocabulaire d'ANALYSE est `MAT_LAGE`, `src/modules/material/bestandslage.js:19` a `20`. Neuf etats, exactement ceux que l'update demande :

```
export const MAT_LAGE = ["verfuegbar", "reserviert", "vorbereitet", "unterwegs",
  "geliefert", "benutzt", "zurueck", "defekt", "verloren"];
```

La traduction des vingt-huit vers les neuf est la table `LAGE_VON_STATUS` a `bestandslage.js:32` a `49`, lue par `lageVon` (`bestandslage.js:51`). Un statut inconnu retombe sur `verfuegbar`, choix assume au commentaire `bestandslage.js:30`.

### La reponse a « sorti ne vaut jamais utilise »

La DISTINCTION EXISTE DANS LE MODELE, mais l'etat `benutzt` EST INATTEIGNABLE.

`LAGE_VON_STATUS` sait traduire `"benutzt"` et `"verbraucht"` vers `benutzt` (`bestandslage.js:43`). Mais ni `benutzt` ni `verbraucht` ne figurent dans `MAT_STATUS` (`woche.js:200`), donc aucun menu de saisie ne les propose. Recherche des chaines `"benutzt"` et `"verbraucht"` dans tout `src/` hors bancs : les seuls resultats sont des entrees de `src/i18n.auto.js` (lignes 2530, 7030, 9841, 14343, 17149, 21651, 24457, 28960), c'est a dire des traductions pretes pour un mot que personne n'ecrit.

Il en resulte que `bestandsLage` (`bestandslage.js:57`) rendra toujours `benutzt: 0`, et que « sorti sur le chantier » (`auf Baustelle`, traduit en `geliefert`) reste la derniere etape connue d'un consommable. Un rouleau de ruban pose et consomme et un rouleau pose et encore intact sont le meme etat.

Ajout : `bestandsLage` et les neuf etats ne sont lus QUE par `src/modules/material/components/MaterialLage.jsx` (lignes 16, 34, 80, 99), monte au seul onglet `lage` (`App.jsx`, offset 255 de `MaterialView`). Le reste de l'application, y compris le QR, travaille sur les vingt-huit libelles bruts.

### Une ou deux sources de stock

DEUX, et elles sont assumees comme divergentes dans le code lui-meme.

| Source | Fonction | Ce qu'elle voit |
|---|---|---|
| Le PLAN | `materialVerlauf` puis `materialBestand` (`src/modules/material/logic.js:292` et `:464`) | les lignes `week.blocks[bi].mat`, une seule ligne retenue PAR NOM (`logic.js:468`) |
| L'INVENTAIRE et les MOUVEMENTS | `lagerInventar` (`logic.js:571`) appuye sur `artikelStand` (`logic.js:909`) | les articles de `state:material` et les Bewegungen QR |

Le commentaire de `logic.js:479` a `493` (defaut numero 309) decrit la divergence sans detour : la liste du plan « voit du materiel que l'inventaire du Lager ne connait pas, donc invisible du QR », et elle est « aveugle a toute Baustelle ecrasee par `materialBestand` (une seule ligne par NOM) ». La reparation faite alors a ete de leur donner deux NOMS differents, pas de les fusionner.

La question de l'update, « une seule source de stock et de mouvement », a donc pour reponse : NON, deux sources, reconnues, nommees, non reconciliees.

### Articles uniques QR contre consommables par quantite

LA DISTINCTION EXISTE.

| Notion | Fonction | Ligne |
|---|---|---|
| Combien d'unites nommees un article porte | `qrEinheiten(artikel, qrEinzelKategorien)` | `logic.js:848` |
| Combien d'etiquettes imprimer | `etikettenAnzahl` | `logic.js:875` |
| Code d'une unite precise | `matEinheitCode(artikel, nr)` | `logic.js:713` |
| Solde d'une unite | `einheitSaldo(artikelId, einheitNr, bewegungen)` | `logic.js:1033` |
| Chez qui vit une unite | `einheitHalter` | `logic.js:1094` |
| Porteur d'une unite a une date | `einheitTraeger` | `logic.js:1081` |

Un consommable est un article sans `einheitNr` sur ses mouvements ; un article unique en porte un. La bascule est le reglage `qrEinzelKategorien`.

### Ce que porte un mouvement

La signature d'ecriture est `bewegungBuchen` (`src/modules/material/repository.js:280`) et le document ecrit est construit a `repository.js:340` a `366`.

| Champ demande par l'update | Present | Ou |
|---|---|---|
| quantite | OUI | `menge`, `repository.js:280` |
| unite de mesure | NON sur le mouvement | l'unite vit sur l'article (`logic.js:245`, defaut « Stück ») et sur la ligne du plan (`logic.js:320`) |
| acteur | OUI | `wer`, plus `empfaenger` et `empfaengerId` (`repository.js:348` a `350`) |
| heure | OUI | `ts: new Date().toISOString()`, `repository.js:365` |
| source | PARTIEL | `uebergabeArt` (`repository.js:363`, defaut « direkt ») et `transferQuelle` (`logic.js:1289`) ; pas de champ « d'ou vient ce stock » |
| preuve | OUI | `fotoId` et `fotoName` (`repository.js:355`) ; la photo est OBLIGATOIRE au retour (`repository.js:1050`) |
| reference a la bonne Schicht | NON | seulement `baustelle`, un NOM de chantier en texte, et `geplantFuer`, une DATE tronquee a dix caracteres (`repository.js:331`) |

La recherche de `einsatzId` dans `src/modules/material/repository.js` ne rend aucun resultat. Un mouvement ne peut donc pas repondre a « de quoi CETTE Schicht a-t-elle eu besoin », seulement a « de quoi ce CHANTIER a eu besoin ce JOUR-la ». Deux equipes sur le meme chantier le meme jour sont indistinguables.

Les types de mouvement sont deux seulement, `MAT_BEWEGUNG_TYP = ["ausgabe", "rueckgabe"]` (`logic.js:681`), avec trois natures de sortie definitive, `MAT_ABGANG = new Set(["rueckgabe", "verlust", "schaden"])` (`logic.js:905`). Aucun type « consommation ».

### Bancs qui protegent cette zone

`src/modules/material/__tests__/` porte plus de trente fichiers. Notamment `bestandslage.test.js`, `agenten-r11-qr-einheit-obergrenze.test.js`, `agenten-widerlegt-r11-negativer-lagerbestand.test.js`, `agenten-szenario-s43-schaden-bleibt-im-bestand.test.js`, `agenten-axe-r11-a2-eine-einheit-von-ende-zu-ende.test.js`.

---

## UPDATE 13 · Unterkunft

### Comment nah, mittel et fern sont calcules aujourd'hui

Par une HEURISTIQUE DE CODE POSTAL, sans aucune distance, sans aucun reseau. La fonction est `naehe(maAddr, bAddr)`, `src/lib/geo.js:173` a `183`.

| Condition | Resultat | Ligne |
|---|---|---|
| Les deux adresses portent un PLZ, identiques | `{stufe:"nah", grund:"gleiche PLZ"}` | `geo.js:176` |
| Les deux PLZ partagent les deux premiers chiffres | `{stufe:"mittel", grund:"nahe Region"}` | `geo.js:177` |
| Deux PLZ differents de Leitregion | `{stufe:"fern", grund:""}` | `geo.js:178` |
| Pas de PLZ des deux cotes, mais meme ville | `{stufe:"nah", grund:"gleicher Ort"}` | `geo.js:181` |
| Sinon | `{stufe:null, grund:""}` | `geo.js:182` |

Les donnees d'entree sont `mitarbeiter[].start`, le point de depart declare du salarie, et l'adresse du chantier. La lecture cote Unterkunft est a `src/modules/unterkunft/components/UnterkunftBereich.jsx:71` a `74`.

La regle metier qui s'appuie dessus est `maBedarfStufe(maStart, baustellenAdr, regeln)`, `src/modules/unterkunft/logic.js:1056` a `1064` :

```
if (!clean(maStart) || !clean(baustellenAdr)) return "pruefen";
const n = naehe(maStart, baustellenAdr);
if (!n.stufe) return "pruefen";
if (n.stufe === "fern") return "bedarf";
if (n.stufe === "mittel") return R.bedarfAbStufe === "mittel" ? "bedarf" : "kein";
return "kein";
```

Le seuil `bedarfAbStufe` est reglable, `"fern"` par defaut (`logic.js:928`), valide a `src/modules/unterkunft/repository.js:1483`, et l'ecran le propose a `src/modules/unterkunft/components/UnterkunftVertraege.jsx:347` a `351`.

### La qualite de la donnee est-elle deja portee

OUI, et c'est le point fort de cette zone.

`naehe` rend `stufe: null` quand elle ne sait pas, et `maBedarfStufe` traduit cela en `"pruefen"`, distinct de `"kein"`. Le commentaire de `logic.js:1054` le dit : « Sans adresse connue, `pruefen` : on ne devine pas. » Le `grund` transporte aussi POURQUOI (« gleiche PLZ », « nahe Region »). C'est la distinction zero contre inconnu que l'update 9 reclame, et elle est deja faite ici.

Ce qui manque en regard du besoin : la qualite dit « je sais ou je ne sais pas », elle ne dit pas « calcule, estime ou devine ». Toutes les valeurs connues sont de la meme qualite, a savoir une heuristique de PLZ, et rien a l'ecran ne l'annonce comme telle.

### La distance est-elle calculee

Pas pour le besoin. Une distance reelle existe ailleurs, par route.

| Usage | Fonction | Ligne |
|---|---|---|
| Distance routiere entre deux adresses | `distanceKm(start, ziel)` | `src/lib/geo.js:159` a `162` |
| Route OSRM, repli haversine fois 1,3 | `routeKm(a, b)` | `geo.js:143` a `157` |
| Bouton « Entfernung berechnen » sur une Unterkunft | `UnterkunftHaeuser.jsx:122` et `:601` | ecrit `entfernungKm` sur le logement |

Le champ `entfernungKm` d'un logement (`UnterkunftHaeuser.jsx:54`, `:102`, `:138`) mesure donc logement vers chantier, pas domicile vers chantier. Le besoin du salarie, lui, n'utilise jamais `distanceKm`.

### Logements, lits, contrats et affectations sont-ils modelises

OUI, complet, sur cinq depots separes.

| Objet | Cle de stockage | Ligne |
|---|---|---|
| Unterkunft | `state:unterkunft` | `src/modules/unterkunft/repository.js:34` |
| Affectations | `state:unterkunft_zuordnungen` | `repository.js:758` |
| Contrats | `state:unterkunft_vertraege` | `repository.js:759` |
| Paiements | `state:unterkunft_zahlungen` | `repository.js:760` |
| Regles | `state:unterkunft_regeln` | `repository.js:761` |

Les lits sont nommes, avec repli sur `plaetze` : `bettenListe(u)`, `src/modules/unterkunft/logic.js:60` a `66`. Les conflits de lit et de maison sont calcules (`bettKonflikte` a `logic.js:88`, `hausKonflikte` a `logic.js:136`, `doppelBelegungen` a `logic.js:621`). Les cycles de contrat couvrent deja le besoin de la formule : `VERTRAG_ZYKLEN = ["monatlich", "woechentlich", "pauschal", "pro_person", "pro_nacht"]` (`logic.js:921`).

### Cout des trajets repetes contre cout d'hebergement

COTE HEBERGEMENT, la matiere existe.

| Element de la formule | Fonction | Ligne |
|---|---|---|
| Prix du mois selon le contrat actif | `monatsKostenAm(u, vertraege, datum)` | `logic.js:474` |
| Cout par tete | `kostenJeKopf` | `logic.js:497` |
| Places vides payees | `verschwendung`, branche `unterbelegt` | `logic.js:534` a `556` |
| Reste a payer sur un mois | `restMieteFuerMonat` | `logic.js:817` |
| Remontee vers les couts du Statistiker | `kostenAusUnterkunft` | `src/modules/statistik/sammler.js:429` |

Ce qui manque : `nuits necessaires fois prix par nuit`, `frais fixes`, `deplacements locaux`, `cout d'annulation`. Aucun de ces quatre termes n'existe comme champ. Le cycle `pro_nacht` existe dans l'enumeration, mais aucun calcul « nuits necessaires » n'a ete trouve.

COTE TRAJETS, rien n'existe.

Le mot « Tankgeld » N'EXISTE PAS dans `src/`. Recherche insensible a la casse sur tout `src/` : trois occurrences seulement, toutes dans des commentaires de bancs (`src/__tests__/lauf500.familie13.test.js:9` et `:127`, `src/__tests__/lauf500.familie17.test.js:145`).

Aucun taux kilometrique rembourse n'existe non plus. Recherche de `kmSatz`, `kmPauschale`, `centProKm`, `euroProKm` dans `src/` : aucun resultat. Le seul chiffrage kilometrique est `betragVorschlag(km, verbrauchL100, preisEurL)` (`src/modules/kraftstoff/logic.js:305`), c'est a dire un cout de CARBURANT estime par consommation et prix au litre, ce qui n'est ni un Tankgeld ni une indemnite kilometrique.

La regle « soit l'un, soit l'autre, jamais les deux » ne peut donc pas etre cassee aujourd'hui, pour la raison qu'aucun des deux termes n'existe.

Aucun lien non plus entre les deux modules : recherche de `kraftstoff` dans `src/modules/unterkunft/` hors bancs, une seule occurrence, dans un commentaire d'import de `tt` (`logic.js:18`). Il n'existe aucune comparaison « loger contre faire rouler ».

### L'adresse privee d'un salarie est-elle exposee vers l'exterieur

OUI, mais pas par le module Unterkunft.

Le module Unterkunft est PROPRE sur ce point : `naehe` est synchrone et ne parle a personne (`geo.js:173`), et `maBedarfStufe` ne fait qu'appeler `naehe`.

L'exposition vient du module Kraftstoff. Le brouillon de demande preremplit l'adresse privee du demandeur a `src/modules/kraftstoff/components/KraftstoffAnfrage.jsx:396` et `:415` (`startAdresse: (me && me.start)`), puis l'envoie a `schaetzeRoute` (`KraftstoffAnfrage.jsx:173`). `schaetzeRoute` (`src/modules/kraftstoff/km.js:16`) appelle `distanceKm`, qui appelle `geocode`, qui envoie l'adresse en clair a trois services tiers :

| Service | Ligne | Ce qui part |
|---|---|---|
| Nominatim, OpenStreetMap | `src/lib/geo.js:105` | l'adresse complete en parametre de requete |
| Photon, Komoot | `src/lib/geo.js:129` | l'adresse complete, en repli |
| Nominatim, seconde tentative simplifiee | `src/lib/geo.js:135` | l'adresse nettoyee |
| OSRM, project-osrm.org | `src/lib/geo.js:151` | les coordonnees du domicile |

Le depot est CONSCIENT du sujet et l'a deja traite une fois, du cote du stockage : le defaut numero 443 du 12.09 a remplace les noms de cle en clair par une empreinte SHA-256 (`geo.js:60` a `95`), parce que quarante-trois adresses de salaries etaient lisibles dans les noms de lignes du cache. Le commentaire de `geo.js:39` a `48` explique que le droit n'a pas ete ferme parce que le salarie a besoin du cache. Le trajet SORTANT vers les trois services tiers, lui, n'a pas ete traite, et le commentaire ne le mentionne pas.

Un mot de prudence sur le sens de ce constat : envoyer une adresse a un geocodeur est le fonctionnement normal d'un geocodeur, et ce n'est pas une fuite au sens d'un defaut. C'est un traitement chez un tiers, a nommer quelque part si ce n'est pas deja fait. Inconnu si la mention figure dans la Datenschutzerklarung ; il faudrait lire la page Datenschutz du site pour le savoir, ce qui n'a pas ete fait dans ce releve.

### Bancs qui protegent cette zone

`src/modules/unterkunft/__tests__/` porte plus de quarante fichiers. Les plus lies a l'update : `logic.test.js`, `optimierung.test.js`, `n97-geplant-vs-tatsaechlich.test.js`, `n105-leerkosten-teilbelegt.test.js`, `n255-die-schwelle-stand-im-code.test.js`, `n99-eine-regel-fuer-alle-schirme.test.js`, `n100-der-vertrag-macht-den-preis.test.js`, `agenten-r13-je-kopf-ohne-nenner.test.js`.

---

## Synthese des ecarts par update

| Update | EXISTE et tient | EXISTE mais insuffisant | MANQUE entierement |
|---|---|---|---|
| 9 | moteur unique, quatre pools de repartition, mediane comparable, simulateur pur, qualite de donnee chiffree, deficit contre facture manquante | Erloes vaut l'encaisse et se fait appeler « fakturiert » ; « davon eingegangen » soustrait deux fois ; zero contre inconnu confondu sur toutes les colonnes de cout sauf Lohn ; descente sans identifiants | series temporelles, ecart au budget dans la Statistik, seuil de rentabilite chiffre |
| 10 | un seul moteur `lohnVoll` ; Stichtag unique jamais reimplemente ; Zweitfunktion structurellement inoffensive pour la paie | quatre entrees de menu pour un meme sujet, dont deux nommees « Lohn-Monat » ; deux couches d'agregation ; mois clos detecte mais non protege | historisation des Stundenlohne par date d'effet |
| 11 | quatre statuts, motif de refus obligatoire, escalade des refus, reindexation a la suppression | `planX` fabrique un `akzeptiert` sans document ; `lnKey` ecrit deux fois ; onglet Klassisch accepte sans lecture par le bouton WhatsApp | brouillon, retour signe, en correction, archivage ; reindexation a la duplication d'un Kasten |
| 12 | neuf etats d'analyse deja definis ; articles uniques QR contre consommables ; photo obligatoire au retour ; acteur, heure, quantite sur le mouvement | vingt-huit libelles de saisie a plat contre neuf etats d'analyse lus par un seul ecran ; deux sources de stock reconnues non reconciliees | l'etat `benutzt` est inatteignable ; pas d'unite de mesure sur le mouvement ; pas de reference a la Schicht |
| 13 | modele complet logements, lits, contrats, affectations, paiements ; qualite « pruefen » deja portee ; seuil `bedarfAbStufe` reglable ; cout de vacance chiffre | `nah`, `mittel`, `fern` reposent sur deux chiffres de PLZ, presentes sans dire qu'ils sont une heuristique ; `entfernungKm` mesure le logement, pas le domicile | Tankgeld, taux kilometrique, nuits necessaires, frais fixes, deplacements locaux, cout d'annulation, comparaison loger contre rouler |

---

## Ce qui reste a trancher par le propriétaire

Voici les questions que ce releve ne peut pas trancher seul, parce qu'elles engagent une regle de maison et non un defaut de code.

**Un.** L'Erloes de la Rentabilitat doit-il rester l'ENCAISSE, ou devenir le FACTURE avec l'encaisse en second niveau ? Le libelle de `WirtschaftCockpit.jsx:661` promet deja « fakturiert » ; il faut choisir lequel des deux, le mot ou le chiffre, doit changer. La correction de la soustraction double de `WirtschaftCockpit.jsx:662` depend de cette reponse.

**Deux.** Les colonnes de cout doivent-elles savoir dire « inconnu » comme le Lohn a appris a le faire ? Si oui, le drapeau doit descendre DANS le moteur (`logic.js:710`), sinon `dokumentation/repository.js:723` continuera de publier des zeros muets dans les livres.

**Trois.** Les Stundenlohne doivent-ils etre historises par date d'effet, comme le sont deja les Zuschlage et le VMA ? Et si oui, un mois clos doit-il REFUSER le recalcul, ou continuer a se contenter de signaler l'ecart ?

**Quatre.** Le Funktionszusatz de la SECONDE fonction reste non paye, conformement a la decision du 17.09. Faut-il que le bulletin et le Nachweis le DISENT, plutot que de montrer deux fonctions et de payer une seule sans un mot ?

**Cinq.** L'onglet Klassisch doit-il survivre ? Tant qu'il vit, le bouton « per WhatsApp erhalten » de `App.jsx:9580` produit un `akzeptiert` sans lecture, ce que la vue moderne interdit. Trois voies : fermer l'onglet, lui poser la meme garde, ou assumer que l'accepte hors application est un fait et non une decision.

**Six.** La duplication d'un Kasten (`App.jsx:5020`) doit-elle reindexer `state:ln` comme la suppression le fait deja (`baustelleCascade.js:731`) ? La reponse touche aussi `state:rechnungzuordnung`, `state:baustellenfotos`, `state:dateien_status` et `state:elkontrolle`. Rien n'a ete mesure a l'ecran sur ce point ; il faudrait un semis avec un LN pose sur le Kasten B02, une duplication de B01, puis la lecture du LN de B02.

**Sept.** Le materiel consomme doit-il devenir un etat saisissable ? `benutzt` attend deja sa place dans `MAT_LAGE` et dans les cinq langues, mais aucun menu ne le propose et aucun type de mouvement ne le porte. Tant que ce n'est pas tranche, « sorti » vaudra « utilise » pour tout consommable.

**Huit.** Le mouvement de materiel doit-il porter la SCHICHT, et pas seulement le chantier et la date ? Sans cela, la question « de quoi cette Schicht a-t-elle besoin » ne peut pas recevoir de reponse exacte quand deux equipes se suivent le meme jour.

**Neuf.** Les deux sources de stock, le plan et l'inventaire QR, doivent-elles etre reconciliees ou rester deux populations nommees separement, comme le defaut numero 309 l'a decide le 21.08 ?

**Dix.** Le besoin d'hebergement doit-il passer d'une heuristique de PLZ a une distance calculee ? Et dans ce cas, faut-il accepter que l'adresse privee parte chez un geocodeur tiers, ce qui se produit deja par la demande de carburant (`geo.js:105`, `:129`, `:151`) mais pas encore par l'Unterkunft ?

**Onze.** Quelle est la regle du deplacement repete : un Tankgeld forfaitaire ou un taux kilometrique rembourse ? Le depot n'en porte AUCUN des deux, donc la formule de l'update 13 ne peut pas etre ecrite avant cette reponse. Il faut aussi le montant, la date d'effet, et qui a le droit de le regler.
