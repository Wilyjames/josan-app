# KONZEPT Le Datencenter, source unique des documents et des preuves

Version 3 du 30.09.2026, clause 267, adaptée à l'application. Proposition d'architecture et de produit : ce qui est décrit comme cible reste à construire, et ce document ne construit rien.

La version 1 (f73c8d80) posait l'inversion de propriété. La version 2, réécriture non commitée du même soir, conservée à l'identique en 5847c049, l'a portée au niveau des preuves, des exigences et des décisions. Cette version 3 répond à deux ordres de le propriétaire du 30.09.2026 au soir : « adapte et optimise le concept », puis « le concept doit etre verbessern et adapter par rapport a l app ». Elle garde les principes de la version 2 et les ancre dans le code lu à la tête 22f33dbd : chaque manque nommé a son fichier, chaque remède part d'une pièce qui existe déjà dans l'app, et l'ordre de construction suit les échéances réelles de la maison.

## 0 Le Wortlaut qui fait foi

Wortlaut 267 (30.09.2026, vers 20h05), mot pour mot : « optimise egalement le datacenter de l app .. qui est la source de tout les document de tout les abteilung..chaque autre abteilung n ont plus a faire des copie particulier mais pointe juste leur zeiger dans le document sur le datencenter ....le data center doit etre mieux programmer , mieux optimiser , moderniser , tres tres intelligent ».

Les clauses du 24.07.2026 sur le Datencenter restent en vigueur ; le concept les tient toutes (traçabilité au §15).

| Clause | Wortlaut, mot pour mot |
| --- | --- |
| (15) | « il doit avoir un Datencenter ou tout les document sont retrouvable et classer automatiquement par cathegorie. on peut nous meme modifier le sortierung de ces documents » |
| (20) | « le datencenter devrait etre dynamiqu et synchrone avec toute l application..,, » |
| (21) | « pour remplir le baustelle box on doitpouvoir tout importer du datencenter par exemple » |
| (22) | « les documents doivent pouvoir etre visionable , supprimable , modifiable sans que ca ne change les donnes de l application » |

Deux clauses voisines fixent les raccords. La 266 demande que le Leistungsnachweis-Postfach soit lié au Baustellen-Postfach de sorte que, « si le zuordnung  est fait ds l un des 2 module..le sortierung se fait automatiquement dans lautre ». La 268 donne la règle qui vaut ici comme partout : l'app propose et prévient, l'humain décide, rien n'est inventé.

## 1 En bref

Aujourd'hui le Datencenter ne possède aucun document. Il relit quinze magasins de domaine, chacun avec sa façon de nommer le fichier, la date et le rattachement, et il en tire une liste. Il ne tient que ses préférences, sa couche d'affichage (nom, catégorie, corbeille) et le statut de traitement. Ce choix est honnête, rien ne peut diverger de la source ; mais il laisse trois défauts que la clause 267 vise exactement. Les Abteilungen recopient des fiches pour rattacher une pièce. Le rattachement suit la position d'un Kasten dans la semaine. Personne ne peut dire qui se sert d'une pièce, ni ce qu'elle prouve.

La cible inverse la propriété. Le Datencenter tient un registre : le document, ses versions, ses fichiers et les Zeiger que les Abteilungen posent dessus. Chaque Abteilung garde son objet métier et, quand sa logique en a besoin, l'identifiant du document ; tout le reste se lit par un seul lecteur. Cinq changements portent la valeur.

1. **Un papier, une fiche, des Zeiger.** Rattacher un LN à quatre Kästen pose quatre Zeiger sur un document au lieu d'écrire quatre fiches LN (C1).
2. **Une identité qui ne glisse pas.** Les Zeiger visent la Schicht (`sid`), l'AKTE, la personne, le véhicule, le logement ; la clé `semaine|Kasten` ne sert plus qu'à retrouver (C5).
3. **Un lecteur, un contrat.** `dokumentLeser` remplace les quinze lectures. Le Datencenter, le Baustellen-Postfach, le Leistungsnachweis-Postfach (266), le LN digital (263), la Personalakte et l'AKTE lisent le même contrat (§6).
4. **Une couverture calculée.** `vollstaendigkeit` devient le moteur qui dit, pour un objet et une période, quelle exigence est couverte, par quelle version et pourquoi ; le radar « nicht planbar », la file de décision et le Morgen-Digest lisent ce même résultat (§8).
5. **Une mémoire des preuves.** Les versions figées, les décisions et « ce qui était connu à tel moment » se relisent ; le Nachweis-Paket (R16 du [concept DB](KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md)) en sort d'un geste (§11).

L'ordre de construction est choisi pour l'app telle qu'elle est. Le lecteur commun vient d'abord, posé sur les sources actuelles (K0) : le Postfach de l'agent L3 et la première forme du Nachweis-Paket, attendue en phase G avant le 13.10, n'attendent donc pas la migration. Le registre vient ensuite, domaine par domaine, derrière ce même lecteur ; aucun écran ne change de place pendant la bascule.

## 2 Ce que l'app fait aujourd'hui

Lecture du code à la tête 22f33dbd, sans mesure de performance nouvelle. Sources principales : `src/modules/datencenter/{logic,repository,hooks}.js`, `src/modules/dateien/{qualitaet,repository}.js`, `src/lib/dokument/{objekt,ablage}.js`, `src/lib/files.js`, `src/lib/schichtId.js`, `src/data/backendFlag.js`.

### 2.1 Le catalogue et le routage

`KATEGORIEN` compte quinze catégories, comptées dans `logic.js` : Leistungsnachweise, Rechnungen, Tankbelege, Kraftstoff-Anfragen, Fahrzeug-Dokumente, Übergabe-Protokolle, Mitarbeiter-Dokumente, Krank- & Urlaubsnachweise, Lohnabrechnungen, Baustellen-Fotos, Schwarzes Brett, Berichte, Ausgangsdokumente, Dokumentationen et Sonstiges. La version 1 en annonçait dix-sept ; le chiffre juste est quinze. La catégorie vient de l'origine, jamais d'une saisie. Master, Chefin et Teamleiter voient tout (`ALLES_ROLLEN`). Chaque autre profil ouvre sur ses propres catégories (« nur meine »), ce qui est un classement et non une barrière ; la santé et la paie (`au`, `ma_dokument`, `lohn`, l'ensemble `VERTRAULICH`) restent fermées au profil sans domaine propre.

### 2.2 Quinze magasins, et cinq façons de nommer un fichier

`sammleDokumente` relit quinze clés et ramène chaque pièce à une forme commune, `dok()` : identifiant, fichier, nom, catégorie, Zuordnung, date, auteur, identité économique (partie, numéro, montant en centimes), date de validité, provenance et statut de départ.

| Magasin | Ce qui entre au centre | Identifiant au centre | Champ du fichier | Validité lue |
| --- | --- | --- | --- | --- |
| `state:ln` | LN papier, par Kasten et par jour | `ln:<wtag>\|<bi>\|<jour>` | `fileId` | aucune |
| `state:fuelreq` (Belege) | Tankbelege, une ligne par fichier | `tb:<id>`, puis `tb:<id>#2` | `dateien[]`, repli `dateiId` | aucune |
| `state:fuelreq` (Anfragen) | pièces jointes des Kraftstoff-Anfragen | `anf:<id>` | `dateiId` ou `datei` | aucune |
| `state:rechnungzuordnung` | Rechnungen, par Kasten | `re:<wtag>\|<bi>` | `dateiId` | aucune |
| `state:fuhrpark` (Dokumente) | Fahrzeugpostfach | `fz:<id>` | `dateiId` | `gueltigBis`, sinon `tuevBis` du véhicule pour une pièce « tuev » |
| `state:fuhrpark` (Protokolle) | Übernahme et Rückgabe | `pr:<id>` | `unterschriftId` | aucune |
| `state:verwaltung` (avec `state:personalakte`, n°403) | Personalakte | `md:<id>` | `dateiId` | `ablaufAm` |
| `state:qualis` | Nachweise et Scheine (ZertPflege, MaProfil) | `quali:<id>` | `fileId` | `ablauf` |
| `state:antraege` | AU et Urlaubsnachweise | `au:<id>` | `fileId` | aucune |
| `state:lohn` | Lohnabrechnungen | `lohn:<id>` | `fileId` | aucune |
| `state:lohnexporte` | fichiers de paie sortis, fiche sans octets | `lohnexport:<id>` | aucun (empreinte) | aucune |
| `state:baustellenfotos` | photos, par Kasten | `foto:<id>` | `fileId` | aucune |
| `state:anschlaege` | pièce jointe d'un Aushang | `anschlag:<id>` | `dateiId` | `gueltigBis` |
| `state:koordination` | pièces jointes des Berichte | `bericht:<id>:<anlage>` | `dateiId` | aucune |
| `state:dokumentationen` | livres de bord archivés | `dokumentation:<id>` | `dateiId` | aucune |
| `state:dokumente` | Ausgangsdokumente : PDF tiré et retour signé | `ausgangsdokument:<id>` et `ausgangsdokument-rueckgabe:<id>` | `ausgabe.dateiId`, `rueckgabe.dateiId` | aucune |
| `state:dateien_archiv` | pièces d'un chantier supprimé | l'identifiant d'origine | `dateiId` | aucune |

`app:stammdaten` est lu en plus, seulement pour rendre lisible le nom d'une personne.

### 2.3 Ce que le Datencenter possède déjà

Trois choses, et seulement celles-ci. `state:datencenter` porte le tri choisi, l'ordre des catégories et la couche d'affichage (nom, catégorie et corbeille d'une pièce), qui ne touche jamais au métier et se trace au Verlauf sous les codes `dokument_*`. `state:dateien_status` porte le statut de traitement (neu, in_bearbeitung, bearbeitet, archiviert) et sa note, avec un seul écrivain depuis le n°250, partagé avec le Baustellen-Postfach. `unterlageAnfordern` réclame une pièce à son porteur par une cloche `wichtig` à identifiant déterministe. Toutes les portes passent par `seriellesRepository` et `torWache("dateien")`.

### 2.4 Les octets

Un binaire vit une fois sous `file:<id>`, en data URL dans le magasin KV. `prepFile` refuse au delà d'environ 2,5 Mo et réduit les images à 1 600 px. `saveFile` relit le binaire avant d'annoncer une réussite, puis l'inscrit dans `state:fileindex` par une file sérielle : cet index est la seule porte des binaires vers la sauvegarde. La seule suppression physique est `dateiEntfernen`, appelée par l'effacement au titre de l'Art. 17 DSGVO (`dokumentEndgueltigLoeschen`). Aucune empreinte n'est calculée sur les octets d'un `file:<id>`.

### 2.5 La synchronisation

La clause (20) est tenue par deux canaux : les écritures de ce navigateur (`aufSchreiben`) et le temps réel des autres (`storage.subscribe`), sur la liste `QUELL_KEYS`. Toute écriture sur l'une de ces clés relance la lecture de tous les magasins et la réagrégation complète.

### 2.6 Le modèle le plus abouti : `lib/dokument`

Les documents qui sortent de la maison (Checkliste, Kontrolle, LNW) ont un objet complet dans `objekt.js` : identité racine `wurzel`, `version` et `vorgaenger`, sept états aux transitions nommées, gel après signature ou archivage (`istEingefroren`), champs avec leur couche de vérité (plan, befund, beleg), liste `zuErgaenzen` pour ce que la maison ne sait pas, signatures par zone, `ausgabe` et `rueckgabe`. Il porte trois amarres, dont deux durables : `akte` (`AKTE-<année>-<nnnn>`), `sids` (les Schichten, par `lib/schichtId.js`) et `baustelle` (la clé `<wtag>|<bi>`, pour retrouver et non pour identifier). Son magasin `state:dokumente` est déclaré à la sauvegarde, à la sortie d'usine (classe `betrieb`) et par la migration `20260929010000_ausgangsdokumente_tabelle_und_klasse.sql`, qui crée une table additive `ausgangsdokumente` sans changer la lecture.

### 2.7 La qualité et la complétude

`dateien/qualitaet.js` rapproche les doublons à quatre niveaux (① le même octet, ② même partie et même numéro, ③ même partie, même montant et même jour, ④ même nom, même dossier et même jour), nomme les défauts de qualité (illisible, page manquante, signature absente) et juge la complétude d'une Baustelle en cinq états : vorhanden, fehlt, abgelaufen, abgelehnt, pruefung. Les exigences d'aujourd'hui sont éparses : les types `pflicht` de la Verwaltung (`dokumentTypen`), le régime `dokumentRegel` (« auch_fehlend », « nur_vorhandene ») que seuls les `DOKUMENTREGEL_ROLLEN` changent, le blocage à J-30 et J-7 dans `dokumentSpeichern`, et le blocage TÜV de `fahrzeugNutzungssperre`.

### 2.8 La bascule vers les tables

La maison sait déjà basculer un domaine du magasin KV vers ses tables : `app_config.read_from` désigne par domaine la source lue (`kv` ou `tables`, `backendFlag.js`), et certains domaines écrivent pendant la transition dans les deux (`dualSchreiben`, `tUpsert`). Le registre suivra ce chemin plutôt qu'un chemin neuf.

## 3 Ce que la clause 267 corrige, constat par constat

| N° | Constat mesuré dans le code | Où | Ce que cela coûte | Remède |
| --- | --- | --- | --- | --- |
| C1 | Importer depuis le Datencenter recopie la fiche. `lnAusDatencenter` et l'import du Baustellen-Postfach appellent `lnHochladen`, qui écrit une fiche LN neuve dans `state:ln` avec le même `fileId`. L'upload groupé de la clause (19) (même nom et même A-Nummer sur l'Einsatzzeitraum) garde un seul binaire mais écrit une fiche par Kasten. | `ln/hooks.js`, `BaustellenPostfach.jsx` (`addLn`) | Un papier devient N lignes au centre. La Prüfung, qui compare `dateiId`, les annonce « identisch » : la maison signale un doublon qu'elle a fabriqué. Corriger une fiche ne corrige pas les autres. | Un document, N Zeiger (§5, §7). |
| C2 | Cinq noms pour le fichier : `fileId`, `dateiId`, `dateien[]`, `datei`, `unterschriftId`, et quatre pour son nom : `fname`, `name`, `dateiName`, `titel`. | §2.2 | Chaque lecteur recode chaque forme ; une source ajoutée demande un paragraphe de plus à `sammleDokumente`. | `dateien[]` avec leur rôle, dans la fiche du registre (§5). |
| C3 | Quatre noms pour « valable jusqu'au » : `ablaufAm`, `ablauf`, `gueltigBis`, et `tuevBis` repris du véhicule. | §2.2 | La décision Q28 transporte la date sans l'unifier ; chaque règle d'échéance relit sa forme. | `gueltigVon` et `gueltigBis` sur la version, le champ d'origine gardé en provenance (§5). |
| C4 | Deux magasins pour une même famille. Les pièces du personnel vivent dans la Personalakte (`state:verwaltung`, `state:personalakte`) et dans `state:qualis` (ZertPflege et MaProfil). Les LN vivent dans `state:ln` (papier) et dans `state:dokumente` (LNW digital, clause 263). | `verwaltung/repository.js`, `logic.js` §6 et §8 | Deux cycles de vie, deux cascades de retrait (`nachweiseArchivieren` écrit dans une clé qui n'appartient pas à son module), deux Postfächer à réconcilier pour la clause 266. | Un registre ; la Personalakte, ZertPflege et les Postfächer deviennent des vues (§6). |
| C5 | L'identité suit la position. `state:ln`, `state:rechnungzuordnung` et `state:baustellenfotos` sont indexés par `<wtag>\|<bi>`, les cibles d'un Tankbeleg par `baustelleKey`. `schichtId.js` le mesure : une duplication de Kasten ne réindexe rien, et les LN, photos et factures des Kästen suivants glissent d'un cran. Le centre relit la Zuordnung affichée par cette même position. | `logic.js` (`wochenTitel`), `schichtId.js` | Une pièce s'affiche sous le chantier voisin, sans que rien n'ait été écrit. | Zeiger sur `sid`, AKTE, personne, véhicule, logement ; `<wtag>\|<bi>` reste une clé de recherche (§5). |
| C6 | Aucune empreinte de contenu. La Prüfung (`DokumentPruefung.jsx`) passe `hash: dateiId` au rapprochement ①. | `qualitaet.js`, `DokumentPruefung.jsx` | Le niveau « identisch » dit « même identifiant », pas « même octet ». Le Nachweis-Paket ne peut pas prouver l'intégrité d'une pièce. | SHA-256 des octets au dépôt, reprise des anciens fichiers en arrière-plan (§7, §12). |
| C7 | Personne ne sait qui pointe sur une pièce. Hors de `vollstaendigkeit` par Baustelle, le centre ne répond ni « qui s'en sert », ni « ce qu'elle prouve », ni « où elle manque ». | `logic.js`, `qualitaet.js` | Une pièce échue ne dit pas quelles Schichten elle touche ; un retrait de pièce ne dit pas quelle décision perd son appui. | Zeiger, couverture et mémoire des décisions (§8, §9). |
| C8 | Deux sources ne sont pas écoutées. `state:dokumente` (29.09) et `state:dokumentationen` (12.09) sont lues par `quellen()` mais absentes de `QUELL_KEYS`. | `datencenter/hooks.js` | Un PDF tiré, un retour signé ou un livre de bord archivé n'apparaît au centre qu'à la prochaine relecture déclenchée par autre chose : la clause (20) n'est pas tenue pour eux. | Correctif immédiat, hors concept : ajouter les deux clés, et vérifier `state:personalakte`. |
| C9 | Tout se relit à chaque écriture. Une écriture sur l'une des clés écoutées relance la lecture de tous les magasins. | `datencenter/hooks.js`, `repository.js` (`quellen`) | Correct pour la clause (20), mais le coût croît avec chaque pièce de chaque domaine. | Projection incrémentale par source, puis lecture indexée (§12). |
| C10 | Les logements n'ont aucun chemin de document : `unterkunft/repository.js` ne cite aucun fichier à la tête 22f33dbd, alors que la clause 267 nomme les logements et que la clause 269 compare le Tank et l'Unterkunft sur des montants qui auront leurs pièces. | `unterkunft/repository.js` | Le contrat, la facture d'hébergement ou la confirmation de réservation n'ont pas de place. | L'Unterkunft naît directement dans le registre, sans forme ancienne à migrer (§13). |

Le constat C8 est un défaut à corriger tout de suite ; il ne dépend pas du reste du concept.

## 4 Le rôle du Datencenter dans toute la maison

Le Datencenter possède l'identité des documents, leurs versions, leurs fichiers, leurs Zeiger, leur provenance et l'historique de leur usage comme preuves. Chaque Abteilung garde ses objets métier et, lorsque sa logique en a besoin, l'identifiant du document (la Personalakte garde celui d'un certificat, le Kasten celui de son LN). Le nom, le fichier, les dates et les versions se lisent par le contrat commun ; aucun domaine ne maintient plus sa propre fiche documentaire.

Les autorités métier restent nommées. Le LN-Management accepte un LN ; la Verwaltung vérifie un Nachweis ; le Fuhrpark traite une pièce de véhicule ; la paie reste derrière sa serrure. Le Datencenter conserve leur décision et calcule la couverture selon les règles versionnées applicables. Déposer un fichier, confirmer un rattachement et accepter une pièce comme preuve sont trois gestes distincts, avec trois auteurs possibles.

La chaîne de raisonnement est explicite : **exigence applicable → preuve requise → document et version → objet et période couverts → décision possible**. Les trois couches de `objekt.js` s'y retrouvent : le plan fournit un besoin futur, un Befund un constat, une pièce un justificatif ; elles gardent leur provenance et ne deviennent pas interchangeables.

## 5 Le modèle documentaire

Le modèle généralise celui de `lib/dokument` au lieu d'en créer un second. Ce qui existe déjà est repris tel quel ; ce qui manque est ajouté.

| Élément | Ce qu'il conserve | Déjà dans l'app | À ajouter |
| --- | --- | --- | --- |
| Dokument | Identité stable, type, catégorie d'origine, direction (sortant ou entrant), responsable | `wurzel`, `vorlage`, catégorie par origine | les pièces entrantes, le type du registre de la Verwaltung |
| Version | Identifiant propre, prédécesseur, contenu, période couverte, auteur, dates, état | `id`, `version`, `vorgaenger`, sept états, gel | la période couverte des pièces entrantes, `gueltigVon` et `gueltigBis` (C3) |
| Fichier | Binaire, rôle, format, taille, empreinte des octets | `file:<id>`, `ausgabe`, `rueckgabe` | `dateien[]` avec rôle (original, ausgabe, rueckgabe, vorschau) et SHA-256 (C2, C6) |
| Zeiger | Document, objet visé, sens du lien, période ou Schichten, version visée, auteur, confirmation | `akte`, `sids`, `baustelle` pour les seuls sortants | le Zeiger comme objet à part entière (§5.1) |
| Information extraite | Champ, valeur, page ou zone, méthode, confiance, validation | `felder` avec couche et provenance, `zuErgaenzen` | l'extraction des pièces entrantes (texte, OCR) |
| Exigence | Source, version de règle, périmètre, dates d'effet, conditions, autorité | `dokumentTypen` `pflicht`, `dokumentRegel`, J-30 et J-7, TÜV | un catalogue versionné commun (§8) |
| Couverture | Exigence, objet, période, versions justificatives, résultat, explication | `vollstaendigkeit` et ses cinq états | les états partiel, en conflit et non évalué (§8) |
| Décision | Acteur, geste, motif, règles et versions consultées, horodatage | `logEreignis`, refus à motif | les versions consultées au moment du geste (§9) |

### 5.1 Le Zeiger

Un Zeiger dit qu'un document concerne un objet, et dans quel sens. Il vit dans le Datencenter, pas dans le domaine ; c'est le Datencenter qui répond « quels documents pour cette personne, ce Kasten, cette semaine » comme « qui pointe sur ce document ».

| Champ | Valeurs |
| --- | --- |
| `ziel.art` | `person`, `fahrzeug`, `unterkunft`, `akte`, `schicht`, `rechnung`, `beleg`, `antrag`, `dokument` ; `kasten` seulement comme repère de compatibilité, résolu vers ses `sids` |
| `ziel.id` | l'identifiant persistant de l'objet : l'id des Stammdaten, du véhicule, du logement, `AKTE-<année>-<nnnn>`, le `sid` |
| `rolle` | `betrifft` (concerne), `weistNach` (justifie une qualification), `decktSchichten` (couvre ces Schichten), `rueckgabeVon` (retour signé de cette version), `anlageZu` (annexe de), `ersetzt` (remplace) |
| `version` | `aktuell` pour l'usage courant, ou l'identifiant exact d'une version pour une signature, une acceptation, une décision ou un paquet d'audit |
| `zeitraum`, `sids` | la période et les Schichten couvertes, jamais déduites du jour de dépôt |
| `gesetztVon`, `gesetztAm`, `bestaetigt` | qui a posé le lien et s'il est confirmé ; une proposition non confirmée ne compte jamais dans la couverture |
| `geschlossenAm`, `geschlossenVon`, `grund` | le retrait d'un lien le clôt, il ne l'efface pas |

Un lien générique ne suffit pas à établir une preuve : c'est la `rolle` qui dit ce que le lien affirme. Une nouvelle version ne remplace jamais en silence la preuve d'une décision passée ; les signatures restent attachées à la version signée.

Les états restent séparés : le traitement de la pièce (`state:dateien_status`, repris tel quel), l'état d'un document sortant (les sept états), la validité temporelle, et l'acceptation pour un usage donné. Un LN peut être reçu et signé tout en restant refusé par le manager, ou accepté pour trois journées sans couvrir une quatrième.

## 6 Le lecteur commun `dokumentLeser` et son contrat

Les trois concepts du soir se rejoignent ici. Le [LN digital](KONZEPT-LN-DIGITAL-SIGNATUR-2026-09-30.md) (263) écrit ses documents par `dokumentAblage` ; le [Leistungsnachweis-Postfach](KONZEPT-LEISTUNGSNACHWEIS-POSTFACH-2026-09-30.md) (266) les range par jour, semaine, mois ou année avec les LN papier ; le Datencenter (267) les montre avec toutes les autres pièces. Tous lisent par un seul lecteur, `dokumentLeser` (`src/lib/dokument/leser.js`, pur, sans écriture), et aucun ne tient de copie.

```
dokumentLeser.liste({ kategorie, zeitraum, drole })            // l'écran du Datencenter
dokumentLeser.fuerObjekt(ziel, { zeitraum, stichtag, drole })  // Postfächer, Personalakte, AKTE, Fahrzeug
dokumentLeser.fuerDokument(wurzel, { drole })                  // la fiche : versions, Zeiger, usages
dokumentLeser.gruppieren(eintraege, { nach, achse })           // tag | woche | monat | jahr
dokumentLeser.stand()                                          // source lue, fraîcheur, sources manquantes
```

Chaque entrée rendue suit le même contrat.

| Champ | Contenu |
| --- | --- |
| `wurzel`, `wurzelArt` | l'identité racine ; `persistent` quand la pièce est inscrite au registre, `abgeleitet` tant qu'elle est lue chez sa source (même logique que les `sid` `s1-` et `s0-`) |
| `versionId`, `version`, `aktuelleVersionId` | la version rendue et celle qui fait foi aujourd'hui |
| `kategorie`, `typ`, `richtung`, `name` | la catégorie d'origine, le type du registre, sortant ou entrant, le nom affiché (couche d'affichage appliquée) |
| `dateien[]` | `{ dateiId, rolle, format, groesse, hash }`, `hash` à `null` tant qu'il n'est pas calculé |
| `zeiger[]` | les Zeiger du §5.1, filtrés par les droits du lecteur |
| `leistung` | `{ von, bis, sids, tage }` : ce que la pièce couvre |
| `eingangAm`, `gueltig` | la réception par Josan ; `{ von, bis, quelleFeld }` |
| `zustand` | le traitement (`neu` à `archiviert`, avec sa note) et, pour un sortant, l'état de l'objet |
| `herkunft` | `{ modul, quelleId, view }` ; `quelleId` garde l'identifiant historique (`ln:<clé>`, `tb:<id>#2`) pour que les liens, la couche d'affichage et les statuts déjà saisis restent résolus |
| `deckung` | le résumé de couverture du §8, ou `null` si rien n'a été évalué |

Deux règles tiennent le contrat. `null` veut dire inconnu, `[]` veut dire connu et vide : une source illisible ne rend jamais une liste vide en silence, elle se nomme dans `stand().fehlendeQuellen`. Et les dimensions de la clause 266 se calculent sur l'axe `leistung` par défaut (les jours des Schichten couvertes), l'axe `eingang` restant disponible : un LN qui traverse deux KW ou deux mois apparaît dans chaque groupe concerné, et ne compte qu'une fois dans les totaux parce qu'il n'a qu'une `wurzel`.

Une Zuordnung faite dans l'un des deux Postfächer est un Zeiger ; l'autre Postfach le lit au même endroit, et le rangement s'y fait donc sans synchronisation de copies, comme la clause 266 le demande.

**En K0, le lecteur est posé sur les sources actuelles.** Sa première implémentation enveloppe `sammleDokumente` et ajoute ce qui se calcule déjà : les amarres des Ausgangsdokumente, la résolution de `<wtag>|<bi>` vers les `sids`, les dimensions. Les écrans passent au lecteur sans qu'une seule donnée change ; le registre vient ensuite se glisser derrière lui, domaine par domaine. C'est ce découplage qui permet à l'agent L3 et au Nachweis-Paket de la phase G d'avancer avant la migration.

## 7 Les portes d'écriture

Les portes reprennent la discipline de la maison : `seriellesRepository` sur la clé, `torWache` selon la matrice, trace `logEreignis` après l'écriture et jamais avant, codes d'action dans `AKTION_LABEL` avec leurs cinq traductions (banc k1676), refus à motif au modèle de `DOKUMENT_REFUS`, identifiant d'opération pour qu'un geste rejoué ne produise ni doublon ni seconde trace.

| Porte | Geste | Règle |
| --- | --- | --- |
| `ablegen` | déposer un fichier et créer ou compléter la fiche | le binaire d'abord (relu par `saveFile`), la fiche ensuite ; empreinte calculée au dépôt ; Zeiger initial quand le dossier choisi le fournit |
| `zeigerSetzen` | rattacher | nomme l'objet, la `rolle`, la période, l'auteur ; c'est aussi l'import depuis le Datencenter de la clause (21) |
| `zeigerSchliessen` | retirer un rattachement | clôt le lien avec son motif ; la couverture est recalculée |
| `vorschlagBestaetigen`, `vorschlagVerwerfen` | confirmer ou écarter une proposition | écarter demande un motif, comme la libération d'un Tankbeleg proposé (Wortlaut 25.07, §34) |
| `feldBestaetigen` | valider une information extraite | une date lue n'ouvre ni droit ni couverture avant validation |
| `pruefen` | accepter ou refuser comme preuve | réservée à l'autorité métier de l'exigence |
| `versionAnlegen`, `zustand` | nouvelle version, changement d'état | celles de `dokumentAblage`, étendues aux pièces entrantes |
| `archivieren` | archiver | la pièce et ses usages restent des preuves |
| `endgueltigLoeschen` | effacer au titre de l'Art. 17 | seul effacement physique ; voir ci-dessous |

Les droits restent ceux de la matrice : `dateien` pour ranger, `dokument-senden` pour l'envoi, la zone pour la signature, `VERTRAULICH` et la Personalakte pour la santé et la paie. Un Zeiger n'élargit aucun droit : voir un Kasten ne donne pas accès à l'arrêt maladie qui y serait lié. Les contrôles s'appliquent côté serveur aux fichiers, fiches, extraits, propositions et exports, pas seulement à l'écran (n°403 : la porte écran n'est pas la porte réseau).

**L'effacement quand un binaire est partagé.** Aujourd'hui une pièce effacée au titre de l'Art. 17 n'a qu'un pointeur. Demain plusieurs Zeiger peuvent viser le même document. `endgueltigLoeschen` agit donc sur le document : les octets et leur ligne d'index partent comme dans `dateiEntfernen`, tous les Zeiger se ferment avec le motif « Art. 17 », et la fiche garde un squelette sans contenu ni nom. Une décision qui s'appuyait sur la pièce garde sa trace et montre la pièce comme effacée. Ce que le squelette peut encore dire (type, période) se décide avec le DSB.

**La corbeille reste un état.** La clause (22) « supprimable » est tenue par la corbeille de la couche d'affichage, comme aujourd'hui : elle retire la pièce des vues sans toucher aux données de l'app. Une pièce à la corbeille qui a servi de preuve reste lisible dans l'historique de cette preuve.

## 8 Le moteur de couverture

La question centrale devient : **pour cet objet, cette activité et cette période, quelle exigence est satisfaite, par quelle preuve, et pourquoi ?** Le moteur part de `vollstaendigkeit`, qui juge déjà une Baustelle, et de ses cinq états ; il en ajoute trois, parce qu'un manque doit se distinguer d'un inconnu.

| Résultat | État d'aujourd'hui | Ce que le Datencenter explique |
| --- | --- | --- |
| Couvert | `vorhanden` | la règle applicable et les versions acceptées couvrent tout le besoin |
| Partiellement couvert | nouveau | les jours, personnes, signatures ou éléments encore manquants sont nommés |
| Manquant | `fehlt` | l'exigence est connue et aucune preuve admissible n'a été trouvée dans les sources lues |
| Échu ou pas encore valable | `abgelaufen` | la période de validité ne couvre pas le besoin demandé |
| À vérifier | `pruefung` | une pièce ou un champ existe, sa validation manque |
| Refusé | `abgelehnt` | le responsable a refusé cette pièce pour cet usage, avec son motif |
| En conflit | nouveau | des sources ou versions incompatibles empêchent une conclusion |
| Non évalué | nouveau | une source, une règle ou une donnée nécessaire est indisponible |

L'inconnu ne devient ni « couvert » ni « manquant », et une absence d'accès ne prouve pas une absence de pièce. Un pourcentage de complétude dit son périmètre et ne cache jamais une exigence bloquante derrière des éléments secondaires satisfaits.

Le catalogue des exigences part de ce que la maison a déjà : les types `pflicht` de `dokumentTypen`, le régime `dokumentRegel`, les seuils J-30 et J-7, le blocage TÜV, l'obligation de LN par Schicht du LN-Management, et les exigences du concept DB (R1 à R17) quand le propriétaire les aura arrêtées. Il devient versionné, avec sa source, son autorité et ses dates d'effet ; les domaines cessent de réimplémenter chacun leur contrôle documentaire, et aucune obligation n'est inventée par un modèle.

Le radar « nicht planbar », la file de décision (`lib/entscheidungen.js`), le Planungsassistent, les Postfächer et le Morgen-Digest lisent ce même résultat. Le Datencenter apporte le résultat documentaire ; les autres causes de non-planifiabilité restent chez leurs autorités. Toute exception permise par une règle garde son autorité, son motif et sa portée, et ne transforme pas une pièce manquante en pièce reçue.

## 9 Le temps et la mémoire des décisions

Le Datencenter distingue la période que la pièce couvre de la date à laquelle Josan l'a reçue, vérifiée et utilisée. Une pièce reçue tard peut justifier une période passée ; elle ne permet pas d'affirmer que la maison la possédait au moment d'une planification. Une correction conserve la valeur précédente, son auteur et sa date. Les jours métier suivent le calendrier local de la maison (`isoDay`, règle n°252) ; les instants de réception et de signature restent horodatés.

Deux lectures deviennent possibles : « quelles preuves couvrent aujourd'hui cette période ? » et « quelles preuves étaient connues et validées au moment de cette décision ? ». La seconde conserve aussi les versions des exigences et les Zeiger alors connus (le `stichtag` du lecteur). Une modification du catalogue ne réécrit aucune décision passée. Une date de dépôt, un nom de fichier et une date de prestation restent trois informations distinctes.

## 10 L'intelligence qui anticipe et propose

**Retrouver.** La recherche d'aujourd'hui (`filtereDokumente`) lit le nom, la Zuordnung, l'auteur et le libellé. Elle apprend les mots de la maison : A-Nummer, AKTE, KW, fonction, personne, immatriculation, fournisseur, numéro de pièce, montant ; puis le texte des pièces. Le texte d'un PDF s'extrait une fois par fichier et par version d'extracteur avec pdf.js, déjà chargé par `lib/pdfjsLaden.js` ; un scan sans couche texte passe par la reconnaissance de caractères, que la maison emploie déjà pour les Tankbelege. Une réponse à « quels LN manquent pour ce chantier ? » cite les exigences, les périodes et les documents examinés, et distingue les sources lues de celles qu'elle n'a pas pu lire.

**Proposer un rattachement sans l'inventer.** Un dépôt depuis un dossier choisi porte son Zeiger. Pour une pièce sans contexte certain, le Datencenter propose et montre ses indices : la règle de la clause (19) (même nom et même A-Nummer sur l'Einsatzzeitraum), la Schicht du jour, la personne lue sur la pièce, une pièce existante qui lui ressemble. L'humain accepte, corrige ou écarte avec motif. Les corrections enrichissent les propositions suivantes ; elles ne créent ni obligation ni droit.

**Montrer l'impact avant l'échéance.** La veille à J-30 et J-7 existe ; elle gagne un horizon à 30, 60 et 90 jours et une lecture du plan : quelles Schichten déjà prévues seront touchées, à quelle date la première conséquence apparaît, qui peut la résoudre. Une pièce qui conditionne plusieurs affectations proches devient une priorité expliquée ; une pièce sans usage prévu reste un renouvellement à préparer.

**Détecter les conflits.** Les doublons exacts se rapprochent par l'empreinte des octets, les probables par les niveaux ② à ④ ; le doublon fabriqué de C1 disparaît par construction. La veille détecte aussi les pièces sans Zeiger, les Zeiger vers un objet introuvable, les versions remplacées encore utilisées, les retours signés rattachés à une mauvaise version et les Rückgaben en attente. Une anomalie suit un parcours (constat, responsable, résolution proposée, décision, contrôle), et une tâche acceptée ne vaut pas résolution tant que la couverture recalculée ne le dit pas.

**Agir sur accord humain.** Une proposition peut regrouper plusieurs gestes : rattacher, faire vérifier, recalculer, clore l'anomalie. Chaque étape passe par sa porte et relit ses préconditions avant d'agir ; seules les étapes réversibles proposent une annulation. Aucun envoi externe et aucune signature ne découlent d'un dépôt. Les propositions entrent dans la file de décision et le Morgen-Digest existants ; un refus ou un report ne revient qu'à la date convenue ou sur un fait nouveau. La réclamation au porteur (`unterlageAnfordern`) devient l'une des résolutions proposées pour une couverture manquante.

## 11 Les dossiers vivants, les écrans et le Nachweis-Paket

Chaque personne, véhicule, chantier, AKTE, période ou logement dispose d'une vue documentaire composée par `dokumentLeser.fuerObjekt` : les preuves applicables, les manques, les conséquences à venir et les décisions passées. Le Baustellen-Postfach, le Leistungsnachweis-Postfach, la Personalakte, le Fahrzeugpostfach, la Sakra-Mappe et l'AKTE (`AkteAnsicht`) lisent les mêmes Zeiger.

L'écran du Datencenter (`DatencenterView`) garde sa place et son entrée de menu ; les menus existants ne bougent pas. Il gagne trois regards : les documents, les dossiers par objet et période, et les situations à résoudre. La fiche d'une pièce rassemble aperçu, origine, versions, validités, Zeiger (« qui s'en sert »), exigences couvertes, impacts et Verlauf. `DokumentWaehler` reste la fenêtre d'import des Postfächer, mais son « Übernehmen » pose un Zeiger au lieu de recopier une fiche.

Le Nachweis-Paket est une photographie figée d'un chantier et d'une période : versions exactes, empreintes, Zeiger, décisions d'acceptation, versions des exigences, signatures et lacunes déclarées. Un paquet incomplet se prépare mais se présente comme incomplet ; une correction produit un nouveau paquet relié au précédent. Les empreintes vérifient l'intégrité par rapport au manifeste ; elles ne prouvent ni la véracité du contenu ni l'identité d'un signataire, et le paquet dit ce qu'il démontre et ce qu'il ne permet pas de conclure. L'export applique les droits du demandeur à chaque pièce.

La première forme du paquet, attendue en phase G du concept DB avant le 13.10, se construit sur le lecteur K0. Tant que les empreintes des anciens fichiers ne sont pas calculées, son manifeste le déclare pièce par pièce au lieu de le taire.

## 12 La fiabilité, les droits et l'exploitation

**Les écritures.** Une file par clé pour tous ses écrivains (`sSeriell`), jamais deux portes qui écrivent la même clé par deux files. Les versions attendues et les transactions côté serveur protègent les écritures entre navigateurs ; une file locale seule ne suffit pas. L'écriture métier et sa trace sont enregistrées ensemble ; l'indexation et les notifications se reprennent ensuite sans perdre la trace. Un dépôt n'annonce sa réussite qu'après avoir relu le binaire et la fiche.

**Les projections.** Recherche, miniatures et couverture sont des projections reconstruisibles, avec leur version et leur fraîcheur (`stand()`). Un index en retard n'autorise jamais un geste qui exige une preuve à jour : la porte relit la source qui fait autorité.

**Les obligations de toute clé neuve.** Chaque magasin ou table du registre est déclaré dans `lib/backup.js`, dans la sortie d'usine de `modules/demo/global.js` avec sa classe (le registre est de la saisie, classe `betrieb`) et par une migration `tabellen_klassen`, comme `state:dokumente` le 29.09. Le nom `dokumente` est déjà pris par les droits `dokumente.select` et `dokumente.write` de la Personalakte : le registre porte donc un nom à lui, par exemple `dokumentregister` et `dokumentregister_zeiger`.

**Les deux mondes.** Toute migration passe d'abord par le staging ; les migrations de production sont exécutées par le propriétaire ; staging et production restent alignés (banc n°459). La sauvegarde complète des deux mondes est en pause depuis la clause 261 : une sauvegarde fraîche de la production est une condition avant le semis de production.

**Le semis.** Il se lance d'abord à blanc (`--dry`), écrit en ajout pur, n'écrit jamais un blob entier par dessus l'ancien (leçon de l'import Excel du 16.09), et tient une correspondance durable entre l'identifiant historique (`quelleId`) et la `wurzel`. Le rejouer ne crée ni document ni version ; il compte, source par source, les pièces lues, inscrites et laissées à vérifier. Un échec partiel ne s'annonce pas comme une production intacte : on compte ce qui a été écrit.

**Les octets.** Le data URL dans le magasin KV et la limite d'environ 2,5 Mo tiennent pour le volume d'aujourd'hui (la plus grosse table de production faisait 1 Mo le 17.09). Un magasin d'objets (R2 chez Cloudflare, ou le stockage de Supabase) devient utile avec les scans de plusieurs pages et la croissance ; c'est une décision de K3, prise sur mesure.

**La mesure.** Les performances se mesurent avant et après sur un corpus nommé : première page, recherche exacte et textuelle, ouverture d'un dossier, aperçu, mémoire, volume réseau, délai d'indexation, temps de recalcul, en cache froid et chaud, sur téléphone et sur ordinateur. Les budgets de la maison s'appliquent (morceaux au démarrage, `modulepreload`) ; ce concept n'annonce aucun gain chiffré sans mesure. L'utilité se mesure aussi : pièces sans Zeiger, délai jusqu'à vérification, propositions corrigées, manques résolus avant la première Schicht touchée, temps de préparation d'un Nachweis-Paket. Une alerte ou un clic accepté ne compte pas comme une résolution.

**L'assistant.** Il formule à partir de faits autorisés et de leurs sources ; le contenu d'une pièce reste une donnée à analyser, jamais une instruction. Le recours éventuel à un modèle externe suit la décision prévue au [concept smart](KONZEPT-SMART-MITDENKEN-2026-09-30.md) (268), sans devenir une dépendance du socle documentaire.

## 13 La migration et la livraison

Une seule autorité d'écriture par domaine à chaque étape. La double écriture de transition existe déjà dans la maison (`dualSchreiben`) ; elle reste bornée dans le temps, et la source lue est toujours désignée par `app_config.read_from`. Les identités des Ausgangsdokumente, leurs versions, leurs signatures et leurs Rückgaben sont reprises sans réémission ; les anciens liens restent résolus par `quelleId` ; une cible archivée garde ses documents, une cible introuvable devient une anomalie distincte ; le semis ne supprime aucun original.

**Où ranger le registre.** Il suit le chemin ouvert pour les Ausgangsdokumente : un magasin, sa classe, sa sauvegarde, une table additive, puis la bascule de lecture. Deux mesures précèdent K1. La première est la taille d'une valeur KV qui porterait toutes les pièces entrantes : chaque écriture la réécrit entière et passe par une seule file, de sorte qu'un dépôt de photo attendrait derrière une signature de LN. La seconde est le coût d'un découpage (fiches, Zeiger, par domaine). La recommandation est un registre découpé dont la table devient la lecture dès que les deux mondes sont alignés ; les Ausgangsdokumente gardent `state:dokumente` et `ausgangsdokumente` tant que `dokumentAblage` y écrit, et entrent au registre par leur `wurzel`.

| Phase | Contenu | Condition de sortie |
| --- | --- | --- |
| K0 Le contrat | `dokumentLeser` posé sur `sammleDokumente` ; écrans du Datencenter, des Postfächer, de la Personalakte et de l'AKTE passés au lecteur ; empreinte SHA-256 calculée pour tout nouveau dépôt ; correctif C8 ; Nachweis-Paket première forme | Les listes sont identiques avant et après, source par source, à la pièce près ; `stand()` nomme toute source illisible ; aucun écran ni menu n'a bougé. |
| K1 Le registre et les LN | Modèle étendu, Zeiger, portes, semis à blanc puis réel, comparaison des lectures ; premiers domaines : LN papier et Rechnungen (C1, C5), parce que les clauses 263 et 266 en dépendent | Aucun original perdu, semis rejouable sans doublon, anciens liens résolus, accès vérifiés par profil, une autorité par écriture, import du Datencenter qui pose un Zeiger. |
| K2 Les domaines et la couverture | Tankbelege et Anfragen, Personalakte et `state:qualis` réunis (C4), Fuhrpark, Anträge, Lohn, Aushang, Berichte ; Unterkunft né au registre (C10) ; catalogue versionné, couverture commune, impacts dans le plan et les Postfächer | Les domaines lisent le même résultat et n'entretiennent plus de fiche documentaire concurrente ; le radar et la file de décision lisent la couverture. |
| K3 La compréhension | Texte et OCR, recherche métier, propositions expliquées, délais estimés, veille, Nachweis-Paket complet, décision sur le magasin d'objets | Sources consultables, incertitudes visibles, propositions confirmées par un humain, résultats suivis et mesurés. |

L'ordre des domaines suit la valeur et le risque mesurés : LN et Rechnungen d'abord, parce que la copie de C1 et le glissement de C5 y coûtent le plus et que deux concepts en cours en dépendent ; la paie en dernier parmi les domaines anciens, parce qu'elle est la plus protégée ; l'Unterkunft à part, puisqu'elle n'a rien à migrer. Les premiers calculs déterministes de couverture arrivent en K2 : la valeur du Datencenter ne dépend pas d'un modèle de langage. Des propositions simples de Zeiger fondées sur les métadonnées existantes sont recommandées dès K1, dans une file de confirmation.

La construction vérifie notamment : rejeu et reprise du semis, écritures concurrentes de deux navigateurs, duplication d'un Kasten après inscription au registre, signature d'une version ensuite remplacée, pièce reçue tard, LN traversant deux KW, source indisponible, retrait d'un Zeiger, effacement Art. 17 d'une pièce partagée et recherche sous droits restreints. Chaque phase suit les bancs à deux étages, la chaîne, le Gate Sweep, les recettes sur le staging et les captures de la maison.

## 14 Exemple de parcours

Exemple fictif. Le Sehtest G25 d'un Mitarbeiter expire dans dix jours ; il est planifié sur trois Schichten de la KW suivante, après l'échéance.

Le Datencenter trouve la version, sa validité (`gueltigBis`, reprise de l'`ablauf` d'origine), l'exigence applicable et les trois Schichten touchées par leurs `sid`. Il explique : « ce Nachweis ne couvrira pas ces trois Schichten à partir de cette date ». La Verwaltung voit la tâche de renouvellement dans la file de décision ; l'Einsatzleiter voit l'impact dans le radar « nicht planbar ». Les deux regards portent le même dossier.

Si un Sehtest renouvelé a déjà été reçu, le Datencenter propose de le rattacher et de le faire vérifier. Sinon, il propose la réclamation au porteur (`unterlageAnfordern`) et, si les sources le permettent, une recherche de candidats qualifiés par le Planungsassistent. Les alternatives disent leurs limites ; aucune affectation n'est changée en silence.

Après dépôt et vérification par la Verwaltung, le moteur recalcule la couverture des trois Schichten. Le dossier n'est résolu que si leurs exigences sont effectivement couvertes. L'ancienne version reste dans les preuves historiques, et une consultation ultérieure distingue ce qui était connu avant le renouvellement de ce qui a été reçu ensuite.

## 15 Les décisions de le propriétaire et la traçabilité

Les décisions qui restent à le propriétaire, chacune avec la recommandation de ce concept :

1. **Le registre découpé en table** dès que les deux mondes sont alignés (§13) ; recommandé.
2. **L'ordre des domaines** : LN et Rechnungen, puis le reste, l'Unterkunft à part (§13) ; recommandé.
3. **Les propositions de Zeiger dès K1**, confirmées par un humain et exclues de la couverture tant qu'elles ne le sont pas ; recommandé.
4. **La politique de conservation** par catégorie, en lien avec R10 du concept DB ; aucune durée n'est inventée ici, l'archivage se distingue de la conservation, et aucune purge automatique de preuve n'est introduite.
5. **Les autorités d'acceptation** là où le métier ne les a pas encore définies, et **les exigences bloquantes** avec leurs éventuelles exceptions.
6. **Ce qu'un squelette Art. 17 peut encore dire**, avec le DSB (§7).
7. **Le magasin d'objets pour les octets**, en K3 et sur mesure (§12).
8. **Le recours éventuel à un modèle externe**, selon la décision du concept 268.

Traçabilité du Wortlaut :

| Mot de le propriétaire | Où ce concept le tient |
| --- | --- |
| « la source de tout les document de tout les abteilung » | §4 et §5 : le registre possède chaque document ; §2.2 et §13 : les quinze magasins et l'Unterkunft y entrent |
| « chaque autre abteilung n ont plus a faire des copie particulier » | C1, C2, C4 ; §7 `zeigerSetzen` ; §11 `DokumentWaehler` |
| « mais pointe juste leur zeiger dans le document sur le datencenter » | §5.1 le Zeiger ; §6 le lecteur ; §4 l'identifiant gardé par le domaine |
| « mieux programmer , mieux optimiser , moderniser » | C5, C6, C8, C9 ; §12 ; §13 |
| « tres tres intelligent » | §8 la couverture ; §9 la mémoire ; §10 l'intelligence |
| (15) retrouvables, classés par catégorie, tri modifiable | §2.1 gardé ; §10 la recherche ; la couche d'affichage du §2.3 reste |
| (20) dynamique et synchrone | C8 corrigé en K0 ; C9 et la projection incrémentale ; `stand()` |
| (21) importer depuis le Datencenter | §7 `zeigerSetzen` ; §11 `DokumentWaehler` |
| (22) visionnable, supprimable, modifiable sans changer les données de l'app | §7 la corbeille reste un état ; §2.3 la couche d'affichage reste hors du métier |
| 266 la Zuordnung d'un Postfach se range dans l'autre | §6 : une Zuordnung est un Zeiger, lu au même endroit |
| 268 l'app propose, l'humain décide | §10, §12 |
| « adapte et optimise le concept », « le concept doit etre verbessern et adapter par rapport a l app » | §2 et §3 : le concept part du code mesuré ; §13 : l'ordre suit les échéances réelles |
