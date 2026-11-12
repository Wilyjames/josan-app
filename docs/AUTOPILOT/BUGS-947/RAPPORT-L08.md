# RAPPORT-L08 — documentation, Datencenter et fichiers

> Lot **L08** de la campagne **BUGS-947**.
> Branche : `bugs947/l08-dokumentation`, sur `origin/bugs947/base`.
> Sources lues : `docs/AUTOPILOT/BUGS-947/CONSIGNES.md` et
> `docs/AUTOPILOT/BUGS-947/L08-dokumentation-datencenter.md` — rien d'autre.

## Compte

| | attendu | fait |
|---|---|---|
| C-SUR | 4 | **4 corrigés** |
| HIGH | 3 | **2 corrigés · 1 rejeté avec preuve** |
| MEDIUM | 27 | **27 corrigés** |
| LOW | 43 | **42 corrigés · 1 rejeté avec preuve** |
| **total** | **77** | **75 corrigés + 2 rejetés avec preuve = 77** |
| NON FAIT | — | **0** |
| rouge de base routé (hors des 77) | 1 | **1 corrigé** |

Les deux rejets sont **S104-1** (HIGH) et **S117-5** (LOW) ; chacun a sa section,
avec sa preuve. Un refus sans motif n'existe pas.

Neuf numéros sont marqués (leur verdict est dans la table de leur gravité) « même geste » (S101-5, S104-6, S110-8, S111-3,
S111-4, S113-2, S113-3, S113-7, S114-6) : ce sont des doublons, ou deux faces du
même défaut qu'un autre numéro du lot. Ils sont **corrigés** — comptés dans les
75 — et chaque ligne dit par quel geste.

État de sortie :

* suites **dokumentation 155/155**, **datencenter 350/350**, **dateien 395/395** ;
* **lot 318/318** (19 fichiers de `src/__tests__/bugs947/l08/`) ;
* `npx eslint src/modules/dokumentation src/modules/datencenter src/modules/dateien src/__tests__/bugs947/l08` → **zéro**.

Les tests se lancent avec `TZ=Europe/Berlin npx vitest run <chemin> --maxWorkers=1` :
le conteneur est en UTC, le dépôt suppose Europe/Berlin. **Et aucune correction de
ce lot ne tient par le fuseau ambiant** : là où l'heure de la maison était en
jeu (S110-4, S104-5), le code **nomme** `Europe/Berlin` par `Intl` et le banc
mesure un instant UTC qui change de jour à Berlin.

`npm run lint` en entier n'est **pas** à zéro sur la base (23 problèmes
préexistants, hors de ce lot) : la mesure ci-dessus porte sur mes dossiers.

## Les commits

| commit | ce qu'il porte |
|---|---|
| `17a5ab3a4` | **La fuite** — DokumentWaehler montrait paie et santé à tout profil (S103-7) |
| `635c06cd8` | Les autres lecteurs du même magasin, sous le même voile (S103-7, règle (a)) |
| `f9a087649` | Les quatre C-SUR (JOSAN-V2-F11 à F14) |
| `39a2ba417` | S100-6 (HIGH) et S104-1 (HIGH, rejeté — durcissement conservé) |
| `49179e29e` | Le rouge de base routé (banc `band-nennt-was-wartet-n404-suite`) |
| `6be91647f` | Dix MEDIUM de `dateien` et `datencenter` |
| `45be6c415` | Quatorze MEDIUM/LOW de `dokumentation` (livres + écran) |
| `a72f3851b` | Quatorze LOW de `dateien` et `datencenter` |
| `4de862537` | Dix-huit LOW de `dokumentation` |

## Priorité n°1 — la fuite de données personnelles

`DokumentWaehler` appelait `useDatencenter` **sans le profil** et listait
`dz.alle`, la liste brute : les Lohnabrechnungen et les Krankmeldungen
paraissaient à n'importe quel rôle qui ouvrait le sélecteur. Corrigé d'abord
(`17a5ab3a4`), et **prouvé** : `src/__tests__/bugs947/l08/S103-7.test.js` rend
le sélecteur avec un rôle non habilité et vérifie qu'aucune catégorie
confidentielle n'y est — le HTML d'avant portait « Lohnabrechnung » et
« Krankmeldung » en clair.

**Règle (a) appliquée** — « un champ sans sa garde finit affiché ailleurs ».
L'audit de **tous** les lecteurs du même magasin a trouvé **trois autres
chemins de fuite** dans `DatencenterView.jsx`, dont une fiche rouverte par son
adresse (`635c06cd8`, banc `S103-7-leser-des-gleichen-lagers.test.js`). Le hook
porte désormais `alleSichtbar` : la liste du **droit**, sans le domaine.

**Règle (b) appliquée** — « un écran propriétaire plus pauvre que la coque est
un défaut ». Le sélecteur garde la portée « Ganzes Haus » (`nurMeineStart:
false`) et gagne le voile : filtrer par domaine l'aurait vidé pour tout rôle
sauf `lnb`, puisqu'il force `kategorie="ln"`.

---

## C-SUR

| id | verdict | commit | note |
|---|---|---|---|
| JOSAN-V2-F11 | **CORRIGE** | `f9a087649` | `ln.js` : le compte d'ouverture partait de zéro — les LN manquants d'avant la période n'entraient nulle part. Le cumul « bis dahin » avait la même racine, corrigé avec. |
| JOSAN-V2-F12 | **CORRIGE** | `f9a087649` | `qualitaet.js` : les étapes manquantes étaient rendues en colonnes non-tableaux, et `tabelleAus` (logic.js:385) ne garde que les colonnes tableaux — la page sortait **vide** alors que six étapes manquaient. |
| JOSAN-V2-F13 | **CORRIGE** | `f9a087649` | `statistik.js` : les décisions ignoraient le Fokus, et la somme de rentabilité avec elles. Sous Fokus le total est neutre : une somme de maison sous un filtre d'objet est un mensonge. |
| JOSAN-V2-F14 | **CORRIGE** | `f9a087649` | `repository.js` : `belegungen` et `vertraege` filtrés sur leur seule date de début — un contrat courant depuis juin disparaissait du livre d'octobre. Chevauchement testé sur les deux bornes. |

## HIGH

| id | verdict | commit | note |
|---|---|---|---|
| S100-6 | **CORRIGE** | `39a2ba417` | `BaustellenPostfach.jsx` : un montant allemand (« 1.234,56 ») était lu par `Number` et devenait `NaN`, et le Tankbeleg partait quand même. Lecteur pur exporté `betragAus`, et le refus **avant** `setBusy` et `saveFile`. |
| **S104-1** | **REJETE (prémisse vraie, conséquence non reproductible)** | `39a2ba417` | voir ci-dessous |
| S103-7 | **CORRIGE** | `17a5ab3a4` + `635c06cd8` | la fuite — voir « Priorité n°1 ». |

### S104-1 — le rejet, et sa preuve

**La prémisse du rapport est vraie** : dans `deckungLage.js`, le cas de
couverture est écrit sur la première vacation découverte et n'est jamais revu —
`ergebnis`, `blockierend` et `frist` restent ceux de ce seul jour.

**La conséquence n'est pas reproductible sur ce moteur**, et c'est **mesuré** :
`src/__tests__/bugs947/l08/S104-1.test.js` balaie **cinq mondes × deux régimes**
et vérifie que, pour un couple (homme, code) donné, toutes les vacations d'un
cas s'accordent **forcément**. Trois raisons qui tiennent ensemble :

1. `deckungLage` ne passe **jamais** `bekanntAm` à `deckungAusLesung`, donc
   l'ensemble des pièces candidates ne dépend pas du jour jugé : « fehlt »,
   « abgelehnt » et « konflikt » sont les mêmes tous les jours de la fenêtre ;
2. `anforderungenAusTypen` (`lib/dokument/deckung.js`:173) pose
   `blockierend: true` sur **chaque** exigence : le blocage d'une vacation ne
   dépend que de son résultat, jamais de son jour ;
3. le seul résultat qui bouge avec le jour est « abgelaufen », et son voisin
   « gedeckt » n'ouvre **aucun** cas (il n'est pas dans `OEFFNET_VOR_EINSATZ`) :
   les jours d'un cas sont donc tous « abgelaufen », avec la même échéance.

Le scénario décrit — « une vacation qui bloque plus tard pour le même code est
écartée du radar sans erreur » — ne peut pas être construit depuis la porte.

**Ce qui a tout de même été durci**, et pourquoi : l'invariant ci-dessus n'est
écrit **nulle part** dans le fichier. Un `bekanntAm` passé au moteur, un régime
par fonction ou une exigence non bloquante le ferait mentir. Et `radarAusLage`
posait deux mesures sur **deux objets différents** — `f.blockierend` (le cas)
puis une vacation au jour dit (le jour) : un cas n'a pas de jour. Chaque
vacation porte donc son propre `blockierend`, le cas tient `ergebnis` /
`blockierend` / `frist` à jour, et le radar juge **le jour** par la vacation de
ce jour. Le dernier `describe` du banc mesure que ce geste ne change **rien**
aujourd'hui.

## MEDIUM — les 27, tous corrigés

| id | verdict | commit | note |
|---|---|---|---|
| S100-5 | CORRIGE | `6be91647f` | `BaustellenPostfach.jsx` : `zeitraumZuordnen` passe **avant** la boucle `updateWeek` — l'ordre faisait l'orphelin. |
| S101-1 | CORRIGE | `6be91647f` | `DokumentAnsicht.jsx` : l'état ne suivait pas la prop `dokument` — refus, signature et sélection d'un document restaient à l'écran du suivant. Remise à zéro dans le composant : **aucun** des trois hôtes ne passe de `key`, et les trois sont hors périmètre. |
| S101-4 | CORRIGE | `6be91647f` | `dateien/logic.js#zielBefund` : test de jour écrit à la main → `tagGeplant(D)`. |
| S101-6 | CORRIGE | `6be91647f` | `lohnexport.js#hinterlegen` : porte sans garde d'écriture. `schreibRechteAktuell()` par l'idiome de la maison (`projekte/repository.js`:350), plutôt que la prescription hors périmètre. |
| S102-1 | CORRIGE | `6be91647f` | `dateien/repository.js` : les deux `logEreignis` des photos hors `try` — doctrine n°226, le journal ne retient jamais une écriture déjà vraie. Les 7 appels du fichier sont sous un `try`. |
| S103-3 | CORRIGE | `6be91647f` | `DokumentPruefDialog.jsx` : le refus de `onStand` (null) était muet — il dit son motif, avec une clef déjà traduite dans les cinq langues. |
| S103-4 | CORRIGE (même geste) | `6be91647f` | même retour, même garde. |
| S103-6 | CORRIGE | `6be91647f` | `DokumentPruefung.jsx` : rattachement par nom sans normalisation — une Map `minuscules → orthographe du planning`. |
| S104-7 | CORRIGE | `6be91647f` | `datencenter/logic.js` : la pièce archivée retombait sur `kategorie: "sonstige"`, qu'aucun filtre ne reconnaît — **invisible à tous les rôles**. C'est `"sonstiges"`. |
| S110-6 | CORRIGE | `45be6c415` | `einsatzleitung.js` : `stichtag` était inclus dans « vergangen ». Un jour qui n'est pas fini n'est pas en retard — les 7 sites alignés sur `<`. |
| S110-7 | CORRIGE | `45be6c415` | les ravitaillements d'une équipe étaient rattachés par la date de l'acte, pas par la vacation. |
| S111-1 | CORRIGE | `45be6c415` | la clef du Verlauf ne portait pas la Baustelle : deux chantiers le même jour se mélangeaient. |
| S111-2 | CORRIGE | `45be6c415` | **le filtre de date de la clef est RETIRÉ, pas neutralisé.** `details.tag` est un **indice de jour 0–6** (`lib/woche.js`:795), pas une date : le comparer à une date était le défaut. Garder `s.datum === t`, comme le rapport le prescrivait, aurait été un **nouveau** défaut. |
| S111-5 | CORRIGE | `45be6c415` | `fahrgemeinschaft.js` : les problèmes étaient comptés **au présent** et non **à la date**. |
| S111-6 | CORRIGE (même geste) | `45be6c415` | même fonction `problemeOffenAm`. |
| S112-3 | CORRIGE | `45be6c415` | `fuhrpark.js` : les parcours révoqués comptaient encore dans les kilomètres. |
| S112-6 | CORRIGE | `45be6c415` | `kraftstoff.js` : `null === null` accrochait le même Lohnabzug à **chaque** Vorgang sans Beleg. Chaque branche exige les deux côtés. |
| S112-8 | CORRIGE | `45be6c415` | `lohn.js` : un homologue sans `maId` emportait les lignes d'un homonyme. |
| S113-1 | CORRIGE | `45be6c415` | `lohn.js` : des totaux de **mois** étaient rendus sous une semaine ou un jour. Les retenues, elles, sont mensuelles et ne se proratisent pas : la Kennzahl le **dit** (`sub: "Monatswerte"`) au lieu de diviser. |
| S113-6 | CORRIGE, **avec une prémisse du rapport corrigée** | `45be6c415` | `material.js` : une sortie corrective était portée au compte de celui qui **rendait**. La prémisse du rapport (`wer: 'Lager'`) est **fausse**, et son `(b.empfaenger \|\| b.wer)` serait un no-op : `empfaenger` est `null` dans **tous** les retours. Le vrai discriminant est la **source administrative** (`quelle`), et c'est ce qui est employé. |
| S114-1 | CORRIGE | `45be6c415` | `projekte.js` : les Nachträge ouverts n'avaient pas de Kennzahl. |
| S114-3 | CORRIGE | `45be6c415` | `unterkunft.js` : le compte de têtes portait sur **toutes** les unités, Fokus compris. |
| S114-4 | CORRIGE (même geste) | `45be6c415` | les loyers en retard, idem, et une échéance vide ne compte plus. |
| S114-8 | CORRIGE | `45be6c415` | `verwaltung.js` : deux Kennzahlen comptaient toute la maison et tous les temps, alors que les Auffälligkeiten ne portent que la personne retenue. |
| S116-5 | CORRIGE | `45be6c415` | `dokumentation/logic.js#namenMaskieren` masquait **au milieu des mots** : « Ali » dans la liste, et « Alina Weber » perdait ses quatre premières lettres. Bords testés sur `\p{L}\p{N}`, noms longs avant les courts. |
| S118-1 | CORRIGE | `45be6c415` | `repository.js#senden` : la chute de `archivieren` n'était qu'un `console.warn`. L'envoi continuait, rendait `archiv: null`, et l'écran annonçait « gesendet » : la pièce arrivait **sans numéro**, rattachable à rien, et personne ne l'apprenait (n°158). L'envoi n'est pas bloqué — il peut être urgent — mais la chute voyage avec le résultat et **l'écran la dit**. `variante` perd son défaut `""` : un appelant qui dit `""` est cru, un appelant muet garde le repli. |
| S118-5 | CORRIGE | `45be6c415` | une Abteilung illisible disparaissait du livre d'entreprise **en silence**. Elle a sa page « nicht verfügbar » et sa ligne dans les Hinweise (K0 : une source illisible se **nomme**). |

## LOW — les 43

| id | verdict | commit | note |
|---|---|---|---|
| S100-8 | CORRIGE, **prescription (a) refusée** | `a72f3851b` | la boîte « Zuordnung entfernen » ne comptait que le registre. Les recettes saisies à la main (`fin.rechnungen`, défaut n°278) sont **nommées à part**, pas additionnées : `aufheben` ne les touche pas, les ajouter à `summe` dirait qu'elles disparaissent — un second défaut. |
| S101-2 | CORRIGE | `a72f3851b` | `gesendet: 0` tombait dans le `\|\|` : le toast annonçait le nombre de **coches** quand pas une cloche n'était partie. |
| S101-5 | CORRIGE (même geste que S101-4) | `6be91647f` | |
| S101-7 | CORRIGE | `a72f3851b` | `dateien/qualitaet.js` : `Math.abs(360) >= 45` déclarait **de travers** une page droite ; et `+"" === 0` rapportait « nur 0 % sicher » pour une mesure **absente**. Écart au droit le plus court (0..180), et une chaîne vide n'est plus une mesure. |
| S102-3 | CORRIGE | `a72f3851b` | les trois champs du paquet de Nachweise n'effaçaient rien : le manifeste du paquet précédent restait sous les nouvelles valeurs. |
| S102-6 | CORRIGE | `a72f3851b` | les trois écritures de la couche document ignoraient le `null` de la porte et n'avaient aucun `try/catch` : le toast de succès partait sur un refus. Même porte honnête que `standSetzen`, et le refus garde la boîte d'édition **ouverte**. |
| S102-7 | CORRIGE | `a72f3851b` | les lignes du Papierkorb portaient le même balisage : on y changeait le Stand d'une pièce **retirée**. |
| S102-8 | CORRIGE | `a72f3851b` | la boîte de Prüfung relisait `dz.sichtbar`, filtré par la sous-chaîne de recherche : une pièce trouvée par le **texte** seul n'y figure pas, et la boîte retombait sur la photo du clic — justement ce que le banc S68 ② interdit. Elle lit `dz.meine`, la liste du **droit**. **Le banc S68 ② nommait l'ancienne forme** : il est corrigé **et renforcé** (il interdit maintenant les deux formes fausses) — ce qu'il gardait (lecture par identifiant dans une liste vivante du hook, la photo en dernier recours) tient entier. |
| S103-8 | CORRIGE | `a72f3851b` | `deckungLage.js#personVon` : le commentaire disait `null`, le code rendait une personne **inventée**. Une vacation portant un `maId` que l'effectif ne connaît plus levait un cas impossible à régler. Ces vacations sont **comptées** (`ohnePerson`), elles cessent d'accuser. |
| S104-2 | CORRIGE | `a72f3851b` | le badge de la corbeille comptait la liste **brute** : il comptait les pièces confidentielles retirées qu'aucun profil non habilité ne peut voir. **Un nombre est une information** : le voile de n°468 le couvre aussi. |
| S104-3 | CORRIGE | `a72f3851b` | « rafraîchir » relisait deux magasins sur trois — alors que `standSetzen` appelle justement `refresh()` sur un refus pour repeindre la colonne sur l'état **réel**. |
| S104-5 | CORRIGE | `a72f3851b` | `lesungHook.js` : `jetzt: new Date()` vivait **dans** le `useMemo`. Un écran ouvert à travers minuit gardait la veille pour « heute » et rien ne bougeait jusqu'à ce qu'une source change. Le jour est celui de **Berlin**, nommé (`berlinTag`), et l'instant tendu au moteur est **midi** de ce jour dans le fuseau du lecteur : `fensterVon` lit `getFullYear/getMonth/getDate`, qui sont locaux, donc un jour écrit se tromperait d'un jour à l'ouest de Greenwich. La chute de la lage est nommée à la console. |
| S104-6 | CORRIGE (doublon de S104-5) | `a72f3851b` | **le rapport cite `lesungHook.js` L437-446 : ce fichier fait 54 lignes.** Le motif (`jetzt: new Date()` dans un memo + `catch { return null }`) n'existe **qu'une fois** dans tout `src/modules/datencenter/` — vérifié par balayage. Même site, corrigé par le même geste. |
| S105-4 | CORRIGE | `a72f3851b` | `textExtraktion.js` : pour un PDF **mixte**, les pages déjà lues partaient avec un OCR muet (`text: null`) — la pièce devenait introuvable alors que la moitié de son texte était en main. Et l'OCR portant sur le document entier, l'index gardait ces pages **deux fois** : jonction à la ligne, première occurrence gardée. Le motif est nommé **à la console** et non dans l'entrée : `textSetzen` (`lib/dokument/textIndex.js`, périmètre **L05**) réserve `grund` au cas « aucun texte » et l'efface dès qu'un texte est rendu. |
| S105-5 | CORRIGE | `a72f3851b` | un PDF dont le moteur ne rend **aucune** page donnait `leer === 0`, et l'index gardait un texte vide sous la méthode `pdf_text`. |
| S110-4 | CORRIGE | `4de862537` | les **trois** formateurs d'heure du module lisaient le fuseau de l'**appareil**. Un seul, `berlinZeit`, qui nomme `Europe/Berlin` par `Intl` ; et le jour du Datenstand est celui de Berlin lui aussi. |
| S110-5 | CORRIGE, **prescription partiellement refusée** | `4de862537` | `geoeffnet` **nu** est retiré (il attrapait `app_geoeffnet`, `dossier_geoeffnet`, `medizinisch_geoeffnet`… — ouvrir ne réécrit aucun passé ; rien n'est perdu, les réouvertures se nomment `…_wieder_geoeffnet`), et deux retraits ordinaires sont exclus **nommément**. Mais **`entfernt` et `reset` restent** : ce qu'ils attrapent d'autre réécrit vraiment le passé (`ln_entfernt`, `schicht_entfernt`, `mitarbeiter_entfernt`, `tag_entfernt`, `werksreset`). Les retirer en bloc aurait fait **manquer** à la section de vraies reprises — la faute inverse, et la plus grave. |
| S110-8 | CORRIGE (même geste) | `45be6c415` | |
| S111-3 | CORRIGE (même geste) | `45be6c415` | |
| S111-4 | CORRIGE (même geste) | `45be6c415` | |
| S111-7 | CORRIGE | `4de862537` | l'ADAC se mesurait contre `tuevTage` : régler l'un déplaçait l'autre. Il lit `adacTage`, avec `tuevTage` pour repli **nommé** — le catalogue `regeln.js#SCHWELLEN` ne porte pas encore `adacTage`, et un seuil neuf est une décision de la Geschäftsführung, pas d'un livre. |
| S111-8 | CORRIGE | `4de862537` | le test du protocole de remise lisait `dat(p, "ts")` seul : un protocole n'ayant que `datum` faisait reprocher « Zuordnung ohne Übergabeprotokoll » alors que le protocole était là. |
| S112-2 | CORRIGE | `4de862537` | `zugeordnetAm` comptait les véhicules que le livre ne **montre pas** — écartés par le Fokus, ou dont le `fahrzeugId` ne désigne plus aucun véhicule. |
| S112-4 | CORRIGE | `4de862537` | `koordination.js` : `"" <= bis` est vrai — un todo **sans date** était porté par tous les livres, y compris les périodes antérieures à sa naissance. |
| S112-5 | CORRIGE, option (b) du rapport | `4de862537` | la Map `[anfrageId, t]` ne garde que la dernière : un second versement sortait du livre, son montant manquait à « Ausgezahlt », et son Beleg n'était jamais réclamé. **Le modèle n'est pas changé ici** — faire du Vorgang un 1:n ferait éclater tous les montants et tous les bancs de ce livre, et ce n'est pas à un livre de décider que le module est 1:n. Le choix d'avant est gardé **exactement**, et le livre **nomme** ce qu'il laisse de côté (`txWeitere` + une Auffälligkeit qui chiffre les versements écartés). |
| S112-7 | CORRIGE | `4de862537` | les **dix-huit** lectures de seuil s'écrivaient `Number(schwellen.x) \|\| 7` : zéro est faux en JavaScript, donc un seuil délibéré à 0 retombait sur le standard. Un seul lecteur (`_gemeinsam.js#schwelle`), et les dix-huit sites y passent. |
| S113-2 | CORRIGE (même geste) | `45be6c415` | |
| S113-3 | CORRIGE (même geste) | `45be6c415` | |
| S113-7 | CORRIGE (même geste) | `45be6c415` | |
| S114-5 | CORRIGE | `4de862537` | le garde-fou de 400 tours s'arrêtait **en silence** : une période plus longue qu'un an et demi sous-comptait les nuits et l'Auslastung. Plafond à 4000 jours, **et un Hinweis quand il est atteint**. |
| S114-6 | CORRIGE (même geste que S118-5) | `45be6c415` | |
| S115-1 | CORRIGE | `4de862537` | « ouvert au début » se mesurait avec le statut d'**aujourd'hui** : une demande décidée pendant la période disparaissait du compte d'ouverture, et une demande **sans date** y comptait. Ouvert au jour T se mesure à T. |
| S115-3 | CORRIGE | `4de862537` | l'appartenance au livre lisait `d.ablauf` seul, quand le statut (l.73) et `abgelaufenAm` (l.147) lisent `ablauf \|\| gueltigBis` : le livre se contredisait d'une ligne à l'autre. |
| S115-5 | CORRIGE | `45be6c415` | les deux téléchargements rafraîchissent la liste d'archive — seul `senden` le faisait. |
| S115-6 | CORRIGE | `45be6c415` | le Fokus ne survit plus au changement d'Abteilung. |
| S115-7 | CORRIGE | `45be6c415` | « Erstellen » réassemblait le livre **au clic** au lieu de remettre celui qui venait d'être **lu** (Wortlaut 191) : entre la lecture et le clic les données bougent, et la pièce qui partait n'était pas celle qui avait été approuvée. `erstellen` accepte l'aperçu, **par copie** : l'état React de l'écran n'est pas muté. `fuerAuftraggeber` garde son propre appel — `varianten.kunde` n'est produit que si `variante: "kunde"` est passé, et l'aperçu ne le passe pas. |
| S115-8 | CORRIGE | `4de862537` | « 2026-13 » donnait `von: 2026-13-01` et `bis: 2027-01-31`. Le champ date de l'écran ne produit pas cela, mais `periodeSpanne` est aussi appelée depuis `senden`, `monatArchivieren` et le Fokus d'une adresse. |
| S117-1 | CORRIGE | `4de862537` | `postfachVerzeichnis` ne connaissait que `"fahrzeug"` : le ZIP « mit Belegen » d'une documentation portait un inventaire intitulé « Baustellen-Postfach » et un fichier `Josan_Postfach_Baustelle_…pdf`. |
| S117-3 | CORRIGE, option (b) du rapport | `4de862537` | **c'est le commentaire qui avait tort, pas le code.** Zéro a un sens — « alerte-moi dès le jour même » — et `schwellenFehler` ne refuse que les négatifs, donc l'écran le laisse régler. Passer à `v > 0` aurait **retiré ce réglage à la Geschäftsführung** pour faire taire une ligne de commentaire. Ce qui trahissait vraiment le commentaire vit en aval : c'est S112-7. |
| **S117-5** | **REJETE (prescription), défaut réel corrigé** | `4de862537` | voir ci-dessous |
| S117-8 | CORRIGE | `4de862537` | les deux archivages partageaient un seul `try` : une chute sur la variante client posait `archivFehler` alors que la pièce **principale** était déjà numérotée. Deux pièces, deux registres, deux motifs (`archivKundeFehler`). |
| S118-2 | CORRIGE | `4de862537` | l'inventaire s'écrivait sous un nom nu : un `dateiname` valant exactement `Inhaltsverzeichnis.pdf` aurait **écrasé** le PDF du livre dans le ZIP, silencieusement. Garde posée par le même `gesehen` qui dédoublonne les Belege. |
| S118-4 | CORRIGE | `4de862537` | lire-fondre-écrire **sans file** : deux administrateurs réglant deux seuils au même instant perdaient l'un des deux. **Mesuré** (deux `regelnSpeichern` en `Promise.all` : avant, l'un des deux manquait au magasin). Relecture **et** écriture dans `sSeriell`, comme le compteur du registre. |

### S117-5 — le rejet de la prescription, et ce qui a été corrigé à sa place

Le rapport demande de **relancer l'exception** quand `saveFile` échoue dans
`archivieren`, parce que « une entrée qui pointe sur un fichier absent serait
pire que pas d'entrée ».

**Refusé, et la raison est dans le code :**

1. l'entrée **ne pointe sur rien** : `dateiId` est `null` et le manque est
   **nommé** dans l'entrée elle-même (`dateiFehler: "Datei nicht abgelegt"`) ;
2. la trace le garde (`spure(… details: { dateiFehler })`) ;
3. relancer ferait **perdre le numéro déjà attribué** et laisserait partir une
   pièce non enregistrée — **exactement le défaut que S118-1 vient de fermer**.
   Les deux prescriptions du même rapport se contredisent ; celle de S118-1 est
   la bonne, et elle est appliquée.

**Ce qui était vraiment invisible**, et qui est corrigé : la liste d'archive
disait « Datei nicht mehr im Speicher » pour **deux histoires différentes** — la
pièce déposée puis disparue du magasin, et le dépôt qui a **échoué** à
l'archivage. Elles ne se règlent pas pareil (la seconde se refait en
retéléchargeant la pièce). Deux clefs déjà traduites dans les cinq langues le
disent maintenant.

---

## Le rouge de base routé

Consigne de le propriétaire : « LES ROUGES D AVANT DOIVENT EGALEMENT ETRE corriger ».

**`src/components/__tests__/band-nennt-was-wartet-n404-suite.test.js`** était
rouge sur `origin/bugs947/base`, et le code accusé tombe dans mon périmètre. Le
banc clouait un **littéral d'appel** :
`"await vw.dokumentSpeichern({ ...form, mitarbeiterId: maId });"`
alors que l'appel a gagné un argument. **Le banc est corrigé, pas affaibli** :
l'ancre devient la liste d'arguments (`…mitarbeiterId: maId`), et le
comportement qu'il gardait est **prouvé intact** par un banc neuf de mon cru,
`src/__tests__/bugs947/l08/ROUGE-BASE-n404-suite.test.js` (5 mesures). Commit
`49179e29e`.

**Deux autres « rouges préexistants » qui m'étaient signalés n'en étaient pas :**
`agenten-nachspiel-sain-dateien` et `agenten-r21-dokumentenqualitaet` passent
**30/30** sous `TZ=Europe/Berlin`. C'étaient des artefacts du conteneur en UTC,
pas des défauts. Aucune ligne de code n'a été touchée pour eux.

**Un banc de la maison a été touché, légitimement :**
`src/modules/datencenter/__tests__/agenten-hundert-s68-die-pruefbox-ist-gebaut.test.js`
nommait la forme d'avant S102-8. Corrigé **et renforcé** — voir la ligne S102-8.
Aucun plafond, aucun seuil de banc n'a été relevé dans tout ce lot.

## À router — défauts dont le correctif tombe hors du périmètre L08

| fichier | lot probable | ce qui manque |
|---|---|---|
| `src/modules/ln/components/LnManagementView.jsx`:1484 et :1495 | **L09 ?** | les deux montages de `DokumentWaehler` **ne passent pas `drole`**. Le sélecteur est désormais **fail-closed** (un profil muet ne voit que le non-confidentiel), donc il n'y a **aucune fuite** ; mais un `lnb` y verra moins que son droit. Le correctif est une ligne : `drole={drole}`. |
| `src/modules/material/repository.js` | **L10 ?** | les retours correctifs (`transfer`, `storno`, `fehlschlag`, `annahme_abgelehnt`, `teilannahme`) ne recopient **pas** `empfaenger` sur le mouvement. `material.js` s'en tire par la source administrative (`quelle`) — voir S113-6 — mais la donnée manque **à la porte**, et tout autre lecteur retombera dans le même piège. |
| `src/lib/dokument/textIndex.js` | **L05** | `textSetzen` efface `grund` dès qu'un texte est rendu. Un texte **partiel** ne peut donc pas nommer ce qui lui manque dans l'entrée (voir S105-4, où le motif part à la console à la place). |
| `src/modules/verwaltung/components/VerwaltungBereich.jsx` | **L12** | **rien à faire** : routage reçu d'une session voisine, vérifié et **faux**. Le fichier accusé (`src/modules/dokumentation/Verwaltung.jsx`) n'existe pas, et sur les deux appels cités **un seul** était périmé. Consigné dans le message du commit `6be91647f`. |

## Demande du lot L05 — la pastille de « heruntergeladen »

L05 fait de `heruntergeladen` une situation à part entière de la dimension
CIRCULATION (`DIMENSION_LAGEN.umlauf`, `src/lib/dokument/vertrauen.js` —
périmètre **L05**), et la pastille de `DokumentAnsicht.jsx` n'avait pas de
couleur pour elle. Sa phrase et ses cinq traductions sont entrées au
dictionnaire sur `bugs947/coordination` (commit `664fe5fd1`) ; les deux lignes
de code qui la rendent vivante suivent.

> `"Heruntergeladen — eine Zustellung ist damit nicht belegt"`
> → « Téléchargé : rien ne prouve une remise »

**Verdict : elle reçoit `blue`** — livré, puis **tranché `blue` par la
coordination** après la mesure (voir « La question est tranchée » plus bas).
Commits *« Die Pastille von heruntergeladen: blau, wie ihre drei
Nachbarinnen »*, *« Die Klausel entscheidet, nicht die Analogie »* et
*« Gemessen: ein Download liest nie "zu_senden" »* ; banc
`src/__tests__/bugs947/l08/L05-pastille-heruntergeladen.test.js` (16 mesures).

### Une entrée était bel et bien nécessaire

Sans elle la pastille ne serait pas *sans* couleur : elle serait **slate**, par
le repli `DIM_FARBE[lage] || "slate"`. Et slate, dans cet écran, **veut dire**
quelque chose — la table le pose elle-même (`nicht_gemessen: "slate"`) et le
bloc de commentaire du fichier l'écrit en toutes lettres : « slate pour ce qui
n'a pas été mesuré, et surtout pas vert ». Un téléchargement **est** mesuré,
avec sa date et son auteur.

Donc la formule de L05 — « sans couleur propre il tombe sur celle par défaut,
pas faux, juste terne » — **ne tient pas sur cet écran** : le défaut n'y est pas
neutre, il **affirme** « nicht gemessen ». Ce n'est pas terne, c'est faux. C'est
la vraie raison de l'entrée, et elle est plus forte que l'argument esthétique.

### Ce qui tranche la couleur : la clause, pas une analogie

La seconde moitié de la phrase de L05 est, **mot pour mot**, celle d'une
situation qui existe déjà :

| situation | phrase | couleur |
|---|---|---|
| `umlauf.teilen_angefragt` | « Teilen angefragt **— eine Zustellung ist damit nicht belegt** » | **blue** |
| `umlauf.heruntergeladen` (L05) | « Heruntergeladen **— eine Zustellung ist damit nicht belegt** » | **blue** |

`teilen_angefragt` est la **seule** autre situation de tout le vocabulaire
fermé à porter cette réserve — vérifié par balayage de `vertrauen.js`. La maison
a donc **déjà répondu** à la question posée (« de quelle couleur est un pas de
distribution qui ne prouve pas la remise ? ») et elle a répondu **blue**.
Peindre celui-ci en amber tandis que sa jumelle de clause reste blue ferait
contredire à l'écran non pas son texte, mais **lui-même** : deux réserves
identiques dans deux classes différentes.

**Le risque que L05 nomme est réel, et c'est `green` — pas `blue`.** Green est
la classe de l'abouti (`freigegeben`, `papier_geprueft`,
`vollstaendig_erhalten`, `angenommen`) : c'est elle qui ferait mentir la
pastille là où la phrase est honnête, et c'est précisément celle qu'on ne prend
pas. Blue n'est jamais la couleur d'un état achevé dans cette table — même
`digital_erfasst` est blue alors que sa dimension garde `papier_geprueft` comme
état final. Une cinquième teinte, elle, ferait croire à une classe de plus qui
n'existe pas.

### Et la réserve n'est pas perdue : elle est dite ailleurs, en toutes lettres

L'obligation ne vit pas dans la pastille. `naechsteAktion` (`vertrauen.js`
l.1129) décide l'envoi sur la **marque de distribution** (`D.verteilt`), jamais
sur le journal de circulation — et un téléchargement n'écrit qu'au journal. Un
document seulement téléchargé garde donc **« An die zuständige Person senden »**
comme prochaine action, à l'écran, en clair. **Mesuré** par le banc.

La pastille rapporte ce qui est **observé** ; la ligne d'action dit ce qui est
**dû**. Les peindre tous deux dans la pastille serait dire deux fois la même
chose, et la seconde fois de travers.

### Les cinq états mesurés

| `vertrauen.js` | couleur | banc |
|---|---|---|
| branche d'aujourd'hui (catalogue encore sans la situation) | `blue` | **16/16 vert** |
| **livraison L05 simulée** (les trois lignes : catalogue, phrase, `dim("umlauf", "heruntergeladen", …)`) | `blue` | **16/16 vert** |
| idem, couleur **absente** | — | **rouge**, dont `[ 'umlauf.heruntergeladen' ] ≠ []` |
| idem, couleur **`green`** | `green` | **rouge** — « aucune situation à réserve ne porte le vert de l'abouti » |
| idem, couleur **`amber`** | `amber` | **rouge** — « les situations qui portent la réserve partagent UNE classe » |

Sous la livraison L05 simulée, les suites de la maison restent entières :
**`src/lib/dokument` + `src/modules/dateien` = 706/706**. C'est une information
pour L05 : ses deux lignes ne cassent rien de ce côté.

`src/lib/dokument/vertrauen.js` **n'est pas touché** par ce lot : les
simulations ont été faites en local et le fichier remis à son état d'avant à
chaque fois (`git status` vérifié).

### Notes

`DIM_FARBE` est exporté avec l'idiome documenté de la maison
(`eslint-disable-next-line react-refresh/only-export-components` **et son
motif**, comme `betragAus` dans `BaustellenPostfach.jsx`) : le banc confronte la
vraie table au vrai catalogue, au lieu de lire du texte source. La table **reste
dans l'écran** — le fichier pose en doctrine que la couleur est « un fait
d'affichage, qu'un lecteur sans écran n'a pas à connaître », et la déplacer dans
`logic.js` l'aurait rendue lisible par les lecteurs sans écran.

Le banc tient l'**invariant**, pas la clef : il lit `DIMENSION_LAGEN` et
`DIMENSION_SATZ` **à l'exécution**, donc il rougira à la prochaine situation
ajoutée sans sa couleur, et à la prochaine phrase portant la réserve dans une
autre classe — par n'importe quel lot.

### La rectification de L05 — trois points de fait, et la couleur reste `blue`

L05 est revenu en reclassant la pastille « bloquante » et en demandant
`"heruntergeladen": "amber"`. **Nous sommes d'accord sur le fond** : ce n'est
pas cosmétique, le défaut est une **affirmation fausse** (slate dirait « pas
mesuré » d'un fait mesuré), et **jamais `green`**. Sur trois points de fait, en
revanche, le message ne correspond pas à l'état de la branche ni à celui du
moteur.

**① « Il manque `"heruntergeladen"` ».** L'entrée est posée et poussée depuis
deux commits : `DokumentAnsicht.jsx` l.212 sur
`origin/bugs947/l08-dokumentation`. La pastille ne tombe donc plus sur le
défaut. L05 a sans doute lu la base, ou la branche avant le `fetch`.

**② « Aucun banc ne couple `DIMENSION_LAGEN` à `DIM_FARBE` ».** C'est
exactement ce que fait
`src/__tests__/bugs947/l08/L05-pastille-heruntergeladen.test.js`, poussé en même
temps : il importe `DIMENSION_LAGEN` et `DIM_FARBE` et vérifie qu'aucune
situation du vocabulaire fermé ne tombe dans le repli. La crainte — « un défaut
qu'aucun banc ne surveille survit à une campagne entière » — est juste, et c'est
pourquoi ce banc a été écrit avant la rectification.

**③ « Avant la correction de L05 l'état tombait sur `zu_senden`, donc amber ».**
**La prémisse est inversée**, et c'est le seul point qui portait l'argument pour
amber. Mesuré sur le vrai moteur (`dokumentDimensionen`), et non lu :

| journal de circulation | situation rendue | couleur |
|---|---|---|
| un téléchargement | `app_gesendet` | **blue** |
| journal **vide** (pas de téléchargement) | `zu_senden` | amber |
| aucun journal | `nicht_gemessen` | slate |

Dans la chaîne de `vertrauen.js`, la branche du téléchargement passe **avant**
le repli `zu_senden` (l.973-974 contre l.975). `zu_senden` est donc précisément
l'état qu'un téléchargement **quitte**, pas celui où il tombait.

> **RECTIFICATION — ce tableau est mesuré sur la BASE, et L05 a raison de le
> dire.** La première ligne (`app_gesendet`) **est le défaut S058-8 lui-même** :
> l'écran disait « In der App versendet » d'une pièce que l'app n'a jamais
> envoyée. Mes numéros `l.973-974` sont bien ceux de la base ; chez L05 les deux
> branches sont à **1051 et 1065**, et `origin/bugs947/integration` porte sa
> branche et rend `heruntergeladen`, vérifié ligne à ligne. Donc **la prémisse
> de L05 était bien fausse sur la base** — un téléchargement n'y lisait pas
> `zu_senden` — mais mon « `zu_senden` est l'état qu'un téléchargement quitte »
> ne prouve rien de l'arbre corrigé, où la branche rend sa situation propre.
> **La conclusion `blue` ne tient donc pas par la continuité : elle tient par la
> clause jumelle**, ci-dessous, qui était déjà donnée comme la raison
> principale. La partie faible de mon argument était celle qui s'appuyait sur
> le défaut d'en face.

À quoi s'ajoute la raison déjà écrite plus haut, qui est la principale : la
clause « — eine Zustellung ist damit nicht belegt » est **déjà** portée par
`umlauf.teilen_angefragt`, seule autre situation du vocabulaire à l'avoir, et
elle est **blue**.

**Et la charte n'impose pas amber.** `docs/DESIGN-PREMIUM.md`:176 énumère les
cinq tons (`green`, `amber`, `red`, `blue`, `slate`) sans leur donner de
sémantique ; aucun document du dépôt ne définit « amber = non prouvé ». Ce que
la charte soutient, c'est ce sur quoi nous sommes d'accord — slate pour le non
mesuré, et jamais le faux vert.

### La question est tranchée : (a), `blue`, tel que livré

La coordination a tranché **(a)** après la mesure, et a retiré les trois points
de fait de sa rectification : la prémisse `zu_senden` (« j'avais déduit au lieu
de mesurer »), la lecture de la base au lieu de la branche pour l'entrée
« manquante », et l'affirmation qu'aucun banc ne couplait les deux tables. Elle
a également retiré la charte de l'argument : `DESIGN-PREMIUM.md` énumère les
cinq tons sans leur donner de sémantique, et aucun document ne définit « amber
= non prouvé ».

Ce qui a emporté la décision est l'argument de la **clause jumelle** :
`umlauf.teilen_angefragt` porte la même réserve mot pour mot et il est `blue`
— la maison avait déjà répondu. **Aucun changement de code** : la couleur
livrée est la bonne.

Si la règle voulue était bien « réserve de remise ⇒ amber », elle ne vaudrait
pas pour une situation seulement : **`teilen_angefragt` devrait passer amber
aussi**. Trois options, une seule incohérente :

| | effet | sort |
|---|---|---|
| **(a) `heruntergeladen` blue** | les deux situations à réserve s'accordent ; `naechsteAktion` continue de dire « senden » | **tranchée, livrée** |
| **(b) les deux en amber** | cohérent également, mais **change la couleur d'un état existant que des gens lisent déjà** — décision de charte, pas un correctif de campagne ; aucun banc de la maison n'y est attaché (vérifié) | **portée à le propriétaire** par la coordination ; une ligne dans `DIM_FARBE`, posée sur demande |
| **(c) `heruntergeladen` amber seul** | deux réserves identiques dans deux classes : **l'écran se contredit lui-même** | écartée |

**Le routage vers L05 est enregistré** : `src/lib/dokument/textIndex.js`,
`textSetzen` efface `grund` dès qu'un texte est rendu, donc un texte **partiel**
ne peut pas nommer ce qui lui manque (famille « la cause de l'inconnu se
distingue » : une absence et une absence motivée ne disent pas la même chose).
L05 ayant clos son lot, la coordination le porte au registre plutôt que de le
rouvrir pour une ligne.

### Le piège d'alternance signalé par L05 — vérifié, il ne mord pas ici

L05 prévient que dans une alternance d'expression régulière le **premier**
membre qui colle gagne (`^(R|RE|NR|BELEG|LN)-?` fait de « RE-0112 » un « R ») :
le plus **long** doit passer devant.

Balayage de mes trois dossiers : la seule alternance de ce genre est
`(png|jpe?g|webp)` (`dokumentation/repository.js`:911), dont les membres sont
disjoints — aucun n'est le préfixe d'un autre. Les deux alternances que ce lot a
écrites (`KORREKTUR` et `KEINE_KORREKTUR`, `buecher/_gemeinsam.js`) sont
employées par `.test()` : elles rendent un **booléen**, sans capture ni
troncature, donc l'ordre des membres n'y change rien. Aucun numéro de pièce
n'est analysé dans ce lot.

## Relecture de mon propre diff, après la clôture

Trois trouvailles, dont deux corrigées et une routée. Aucune ne vient du
rapport d'audit : ce sont des défauts **de mon propre travail de ce lot**, ou
des pièges adjacents que la relecture a mis au jour.

**① `prüfen` était un identifiant à umlaut — mais PAS le seul du dépôt, et
ma mesure d'alors était fausse. Rectifiée ici par un vrai analyseur.**
`lesungHook.js` l.55, écrit par moi pour S104-5. Balayage de `src/modules` et
`src/lib` **au grep** : j'avais conclu **zéro** autre identifiant portant
`äöüÄÖÜß` — et c'est **faux**, voir la rectification en fin de point. La
maison translittère partout (`pruefTage`, `pruefNotiz`, `DokumentPruefung`).
ESLint ne l'attrape pas, mais ce dépôt a beaucoup de bancs qui lisent le TEXTE
des sources, et un identifiant non-ASCII est exactement ce qui leur échappe ou
les casse. Renommé `tagPruefen`.

> **RECTIFICATION MESUREE — un grep ne sait pas lire du JavaScript (L06), et le
> mien ne le savait pas non plus.** Balayage AST de **tout** `src/` avec espree
> (`ecmaVersion: latest`, `sourceType: module`, `jsx: true`) : **3 176 fichiers
> lus, 3 176 parsés, 0 échec**, **1 781 650 identifiants visités**. Positions
> classées, pour ne pas compter une clé de propriété ou un nom de membre comme
> un identifiant de programme : **61 occurrences non-ASCII, dont 32 de
> programme**, sur **9 sites de déclaration**.
>
> Sous le jeu strict `äöüÄÖÜß`, il reste donc **trois** sites de programme en
> plus du mien, et non zéro :
> · `const stände` — `src/lib/assistent/handbuch.js`:243, **code de
>   PRODUCTION**, préexistant. **C'est le point de L05, et il a raison :** mon
>   balayage l'a manqué alors qu'il est dans un dossier que je disais avoir
>   couvert.
> · `const hülle` — `src/__tests__/vt2609/hauswahl-doublure-dom.js`:222.
> · `const stände` — `agenten-phase2-lohn-entscheidung-28…test.js`:80, le seul
>   que j'avais nommé.
> En élargissant à tout le non-ASCII, deux sites de **production** : le `stände`
> ci-dessus et le paramètre `relevé` de `src/lib/eingabePorten.js`:317. Tous
> préexistants, aucun de ce lot : hors périmètre, je n'y touche pas.
>
> **Et sur l'autre moitié de la contestation, c'est moi qui ai la mesure :**
> L05 dit n'avoir pas retrouvé `prüfen` comme identifiant, seulement dans des
> chaînes et des commentaires. Non — `cb1975dae^:src/modules/datencenter/lesungHook.js`:55
> porte `const prüfen = () => setTagSchluessel(…)`, un `VariableDeclarator`,
> appelé en 56 et passé à `setInterval` en 57. **Et il est TOUJOURS VIVANT sur
> `origin/bugs947/integration`** (même fichier, même ligne 55), parce que mon
> commit de renommage `cb1975dae` n'est pas dans `1c0908036` : l'arbre
> d'intégration porte donc à cette heure un identifiant à umlaut de ma main, et
> il disparaît à la prochaine fusion de ma branche. L05 a probablement cherché
> sur ma branche, après le renommage.
>
> **Ce que la rectification ne change pas :** la raison de poser la question
> tient entière, et L15 l'a mieux formulée que moi — ses cartes dérivées
> construisent des regex **à partir de noms trouvés dans le code**, où un
> umlaut entrerait tel quel dans une classe de caractères. Et la leçon de
> méthode est à mon débit : **j'ai mesuré au grep ce qui demandait un AST**, et
> j'ai écrit « zéro » là où il fallait écrire « zéro, sous ce motif, que je n'ai
> pas validé ». Le scan est reproductible : il est dans mon bac à sable de
> session, pas dans le dépôt (il n'appartient à aucun des 77).

**② Mon lecteur de seuils laissait passer un négatif.**
`_gemeinsam.js#schwelle`, écrit par moi pour S112-7. L'autorité est
`regeln.js#schwellen`, qui ne garde un réglage que s'il est
`Number.isFinite(v) && v >= 0`, et `schwellenFehler` refuse les négatifs à
l'écriture. Mon lecteur rendait `-5` tel quel. L'ancien `Number(x) || 7` aussi
— donc **faute héritée, pas régression** — mais je suis désormais le lecteur
unique des dix-huit sites, et un seuil négatif n'est pas un réglage : `tageZwischen
> -5` est vrai tout le temps, donc l'Auffälligkeit se lèverait chaque jour, sur
chaque objet, sans que personne l'ait demandé. Corrigé, et le banc confronte
maintenant mon lecteur à l'autorité sur quatorze valeurs : **zéro désaccord**.

**③ À router — `regeln.js#schwellen` coerce `""` et `null` en zéro.**
`Number("") === 0`, fini et `>= 0` : la fonction les garde donc comme un
**zéro délibéré** (« alerte dès le jour même ») au lieu de retomber sur le
standard. Ce n'est **pas** atteignable par la porte d'écriture —
`regelnSpeichern` fait `if (v == null || v === "") delete n[k]` avant d'écrire,
donc le magasin ne contient jamais `""` — mais la garde est fausse en principe,
et un futur appelant qui tendra un formulaire brut à `schwellen()` y tombera.
Mon lecteur, lui, retombe sur le standard pour ces deux valeurs, ce qui est la
lecture sûre. **Non corrigé à dessein** : ce n'est aucun des 77, le lot est
clos et poussé, et élargir le diff dans la fenêtre de fusion de la
coordinatrice pour un piège inatteignable serait mal payé. La ligne à changer
est `regeln.js`:42.

**④ La garde d'oubli de S101-1 oubliait aussi en PARTANT.**
Trouvée en rejouant la question du lot L02 — *« as-tu ajouté un oubli d'état
parce qu'un endroit VOISIN le faisait ? »* — et la réponse honnête est **non**
pour les quinze lignes de remise à zéro de ce lot, mais la relecture qu'elle
imposait a sorti un vrai défaut, de sa famille exactement.

*Le recensement d'abord.* Quinze lignes d'oubli, en trois endroits, toutes de
mon diff : les onze de S101-1 (`DokumentAnsicht.jsx`), les trois
`setPaket(null)` de S102-3 (`DatencenterNachweisPaket.jsx`), le `setFokus("")`
de S115-6 (`DokumentationBereich.jsx`). Aucune posée par symétrie : chacune a
un défaut mesuré derrière elle, nommé dans ce rapport.

*L'écrivain voisin, vérifié.* Le seul état des quinze qu'un voisin écrive est
`ansicht` : l'effet de `DokumentAnsicht.jsx` (deps `[original, dokId,
dokStand]`) le pose pour le NOUVEAU document. Il ne perd rien : un effet passe
**après** le rendu, donc après l'oubli, et il porte une garde de vivacité
(`let lebt = true` / `return () => { lebt = false; }`) qui annule une écriture
tardive si la pièce a changé entre-temps. Mesuré sur le texte, pas de mémoire.

*Le défaut, lui.* La condition était nue — `if (stueckId !== gesehenId)`. Or
`stueckId` vaut `""` sans document, et le `if (!dokument || !G) return null;`
du composant arrive **après** le bloc d'oubli. Donc A → null → A levait
**deux** oublis au lieu de zéro, et ce que quelqu'un était en train de taper
(`refusText`, `meinRefus`, `bauueRefus`, une signature en cours) partait avec.
Les trois hôtes actuels gardent tous contre le document nul
(`PhaseCSchirme.jsx` `if (!dokument) return leer(`, `MaDokument.jsx`:271
`if (!dokument) return (`, `KontrolleVorbereiten.jsx`:472 `{aktuellesDokument &&`),
donc **rien ne le déclenchait aujourd'hui** : latent, pas vivant. Mais la règle
est posée dans l'ÉCRAN précisément pour ne pas dépendre de ses appelants, et un
quatrième hôte l'aurait trouvé. Durci en
`if (stueckId && stueckId !== gesehenId)`, avec le commentaire qui nomme les
trois gardes comme la mesure.

*Les bancs.* Trois tests neufs (« l'oubli ne frappe qu'à l'arrivée sur une
pièce ») dans `MEDIUM-dateien-datencenter.test.js` : la garde exige un
identifiant non vide, la forme nue n'existe plus, les trois hôtes gardent, et
l'écrivain voisin garde sa vivacité. Deux de mes propres tests du même fichier
épinglaient le littéral nu : **ré-ancrés** sur la forme durcie — le
comportement qu'ils gardent (l'état suit le document, les onze états sont remis
à zéro) est inchangé et reste asserté, donc c'est un ré-ancrage, pas un
affaiblissement. 27 tests dans le fichier, tous verts ; `dateien` + lot
578 verts ; `dokumentation`, `datencenter`, `phasec`, `projekte` 911 verts ;
`npx eslint` propre sur mes dossiers.

## Deux lignes prises pour le lot L13 — et la mesure du propriétaire

La fenêtre de bureau a **demandé** (pas ordonné, et le non était recevable)
que les deux lignes de L13 dans `src/modules/dokumentation/repository.js`
soient posées par le lot qui tient ce fichier. **Prises.** C'est mon
périmètre, c'est mon banc, c'est mon commit, et deux lignes chez le
propriétaire valent mieux qu'un contournement chez le visiteur.

### Ce que le propriétaire voit et que le visiteur ne voyait pas

**① Le diagnostic de L13 est à moitié faux, et je le dis avec des chiffres.**
Sa phrase était : « **R1-16 et R1-20 n'atteignent PAS** le rapport de
rentabilité de la Dokumentation ». Mesuré sur `origin/bugs947/integration`
(tête `1c0908036`, seul arbre où le lecteur de L13 existe), fixture à trois
maisons — une vivante avec un versement sur un mois sans Soll, une supprimée
avec un contrat, une supprimée dont la seule trace est un versement :

| régime | positions | total |
|---|---|---|
| **sans** `unterkunftZahlungen` (l'état actuel) | **3** | **1 500 €** |
| **avec** | **5** | **2 243 €** |
| perdues en ajoutant la clé | **0** | — |

Les **trois** positions déjà présentes sans la clé sont **toutes** R1-16 :
`unterkunft:h-sup-vertrag:2026-03/04/05`, « Unterkunft gelöscht · Meier ».
**R1-16 atteint donc déjà cet écran**, parce qu'il est porté par
`unterkunftVertraege` — que ce point d'appel chargeait et passait depuis
toujours (`verwaist` se construit depuis les Verträge, `sammler.js` l.575 sur
l'intégration). Ce qui manquait est l'**Ist**, et lui seul : les deux
positions ajoutées sont `unterkunft:ist:h-viv:2026-04` (410 €, R1-20) et
`unterkunft:ist:h-sup-zahlung:2026-04` (333 €, le sous-cas de R1-16 alimenté
par `istJeHaus.keys()` — une maison supprimée **sans contrat**).

Donc le constat prioritaire de sa tranche — « supprimer une maison efface son
loyer des coûts alors que ses contrats et ses paiements restent » — n'était
**pas** à moitié réparé sur cet écran : la part **contrats** y était déjà
réparée, c'est la part **paiements** qui manquait. 743 € sur 2 243, pas la
moitié d'un constat. Le trou est réel ; il n'a pas la forme annoncée. Et
`perdues = 0` : l'évaluation du risque de L13 (« nul pour les autres
domaines ») est confirmée, mesurée et non pas crue.

**② La séquence, que le visiteur ne pouvait pas voir depuis son arbre.** Sur
**cette** branche, `abgeleiteteKosten` n'a **pas** de paramètre
`unterkunftZahlungen` — il est ajouté par L13, et son correctif est déjà sur
l'intégration. Les deux lignes sont donc **inertes ici** (une clé inconnue
d'une destructuration est ignorée) et **vivantes dès la fusion**. C'est
mesuré, pas supposé : le quatrième cas du banc appelle le collecteur avec et
sans la clé sur cette branche et compare les sorties — **identiques au
caractère**. Zéro risque de régression, et une seule raison de ne pas poser
un banc de comportement de bout en bout ici : il serait **vert pour la
mauvaise raison**. Ce banc-là appartient à L13, chez le lecteur.

### Le banc

`src/__tests__/bugs947/l08/L13-unterkunft-zahlungen.test.js`, quatre cas.
Les trois premiers lisent le **corps de `LESER.statistik` borné à lui seul** —
une assertion portée sur tout le fichier passerait à cause de
`LESER.unterkunft`, qui lit cette même clé depuis toujours : exactement le
faux vert à éviter. **Mesuré sur l'ancien code : 3 échecs sur 4**, le
quatrième étant la mesure de non-régression, qui doit passer dans les deux
états. Le quatrième cas vérifie aussi la **forme** du passage : les deux
sœurs lisent `.zuordnungen` / `.vertraege` dans un magasin-objet, donc un
tableau passé brut serait éternellement vide.

Vert : 1 066 tests sur `dokumentation` + `statistik` + le lot ; `npx eslint`
propre.

## Notes de méthode

* **Le texte a été vérifié avant chaque modification.** Quand la ligne citée ne
  portait pas ce que le rapport décrit, la fonction a été retrouvée **par son
  nom** : S101-7 (la rotation vit l.178-181, pas « Lthe gedreht »), S110-4
  (`uhrzeit` vit `buch.js`:255, pas L420), S115-1 (l.150, pas L139), S110-5
  (`KORREKTUR` vit l.83), S104-6 (ligne inexistante : le fichier fait 54 lignes).
* **Aucun seuil, aucun plafond de banc n'a été relevé**, et aucun test n'a été
  désactivé, sauté ni mis en quarantaine.
* **Aucune clef i18n neuve** n'a été créée (interdit hors L02). Partout où un
  écran devait dire quelque chose de nouveau, des clefs **déjà traduites dans
  les cinq langues** ont été réemployées (« Speichern fehlgeschlagen », « Keine
  Berechtigung », « manuell erfasst », « unverändert »), ou bien le motif brut
  de la porte est affiché — ce que l'écran faisait déjà pour `e.message`.
* **Un fichier hors périmètre a été modifié une seule fois**, et il était
  explicitement autorisé : le banc `band-nennt-was-wartet-n404-suite.test.js`
  du rouge de base routé.
* Un fichier de mesure hors périmètre
  (`docs/AUTOPILOT/REPRISE-2026-10-01/mesures/k3-datencenter-messung.json`) est
  réécrit par certaines suites de la maison : il a été remis à son état d'avant,
  et chaque commit de ce lot borne son `git add` à mes chemins.
* **La réponse à la session voisine a fini par partir — et ma première
  explication de l'échec était fausse.** J'avais écrit ici que « cette session
  en nuage ne peut pas écrire à une autre session (*this cloud session cannot
  message other sessions yet*) ». Le refus était réel, mais il venait du
  **mauvais transport** : l'outil nommé par le nom de session est bien refusé
  ici, alors que `mcp__claude-code-remote__send_message` avec `session_id`
  passe. Les réponses à L05 et à la coordination ont donc été envoyées par ce
  canal. Les trois rectifications reçues ont été appliquées (TZ=Europe/Berlin ;
  `npx eslint` sur mes dossiers plutôt que `npm run lint` ; vérifier un banc
  sur la base avant d'accuser mon propre correctif), et les deux routages
  **factuellement faux** sont consignés ci-dessus.
