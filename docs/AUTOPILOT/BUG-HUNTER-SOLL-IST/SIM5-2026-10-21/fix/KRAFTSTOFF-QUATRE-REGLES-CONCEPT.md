# Les quatre règles Kraftstoff — concept, écrit AVANT de coder

**Ligne :** O6, branche `sim5/korrektur-o6`. **Ordre :** le propriétaire, 22.10 à 23 h 45
(trois règles) et 23 h 50 (la quatrième).

Les quatre disent **« à prouver à l'écran d'abord par le train Kraftstoff »**.
Cette preuve m'est interdite (aucun navigateur, aucun compte staging). J'ai donc
mesuré **par lecture du code**, et je le dis comme tel. Ce concept nomme ce que
j'ai mesuré, ce que je propose, et **où s'arrête ma main**.

---

## Règle 4 d'abord : LE CRITÈRE DU DOPPELBELEG

> « l application doit avoir un systeme pour reconnaitre les doppelbeleg.. si un
> tankbeleg est doppel ca doit signaler »

C'est le point que l'ordre demande de trancher **au concept, avant de coder**.
Le critère ne peut pas être inventé : il doit sortir de ce qu'un Beleg **porte
réellement**. Mesuré.

### Ce qu'un Beleg porte (`repository.js:700-753`)

`id`, `transaktionId`, `belegBetrag`, `betragGesendet`, `createdAt`, `status`,
`tankstelle`, `kmStand`, `baustellen[]`, `trajektReal`, `dateien[]`, et
`ocrTickets[]`.

### Ce qu'un ticket OCR porte (`logic.js · ocrFelderAusText`)

```
{ betrag, betraege[], datum, station, kraftstoff, menge,
  ticketNr, fahrzeug, waehrung, unsicher[] }
```

**`unsicher[]` est la pièce décisive.** C'est la liste des champs que l'OCR n'a
**pas** pu lire. Elle existe déjà, elle est honnête, et elle commande le critère :

> **Deux inconnues ne font pas une identité.**

Un critère qui comparerait `ticketNr === ticketNr` sans vérifier qu'ils sont
**lus** déclarerait doublons tous les Belege dont le numéro est illisible —
c'est-à-dire exactement la famille des clauses qui passent à vide, que j'ai déjà
payée trois fois dans cette campagne. Chaque champ comparé doit être **absent de
`unsicher`** des deux côtés.

### Le critère, en trois rangs

| Rang | Condition (tous les champs LUS des deux côtés) | Verdict |
|---|---|---|
| **① identité du document** | un fichier commun entre les `dateien[]` | **doublon certain** |
| **② identité du ticket** | même `ticketNr` **et** même `station` | **doublon certain** |
| **③ identité de l'achat** | même `datum` **et** même `station` **et** même `betrag` **et** même `menge` | **doublon certain** |
| **④ ressemblance** | même `maId` **et** même `datum` **et** même `betrag` (sans `menge` ni `ticketNr` lus) | **à vérifier** — signalé, jamais certain |

**Pourquoi `menge` au rang ③ et pas seulement le montant.** le propriétaire propose
« même Mitarbeiter + même véhicule + même date + même montant ». Deux pleins le
même jour au même montant **arrivent** (un aller, un retour, deux véhicules).
Mais deux pleins du même montant **et des mêmes litres** à la **même station**
le **même jour**, c'est le même ticket : le prix au litre ferait diverger l'un
des deux sinon. Le montant seul est le rang ④ — il **avertit**, il ne conclut
pas. C'est la différence entre « ça doit signaler » et « ça doit refuser », et
le propriétaire dit **signaler**.

**Le `fahrzeug` n'entre dans aucun rang de certitude.** L'OCR le lit sur le
ticket (`KENNZEICHEN_RE`), mais une plaque lue sur un justificatif de carte
carburant n'est pas celle du véhicule conduit, et elle est souvent absente.
Elle enrichit le **texte** du signal, elle ne fonde pas le verdict.

### Ce que le signal fait, et ne fait pas

Il **avertit et marque** — badge, motif, et il **nomme l'autre Beleg par son
instant** : « Doppel : même Beleg que celui du 04.11, 62,40 € » (le libellé de
l'ordre). Il **ne supprime rien**, **ne bloque pas** la saisie, et un faux
doublon se garde **avec son motif**. Un vrai doublon se retire par un geste
explicite. C'est la famille de la règle 15 de la maison : *alerte, jamais
blocage* — et la leçon S98 : **une alerte que l'auteur du geste ne voit pas
n'est pas une alerte**, donc le conflit remonte **avec** le Beleg, comme
`bettKonflikte` remonte avec le séjour.

### Un garde existe déjà, et il ne couvre pas ce cas

`belegEinreichen` refuse un second Beleg sur la **même transaction**
(« Tankbeleg bereits eingereicht »). Le Doppelbeleg de le propriétaire est donc l'autre
cas : **le même justificatif déposé sous DEUX transactions différentes.** Le
garde actuel ne le voit pas, et ne pouvait pas le voir.

---

## Règle 1 — ZWEITBELEG : tous les Belege restent visibles

> « quand on met un deuxieme tankbeleg tout les tank doivent etre bien visible »

**Mesuré :** `belegEinreichen` écrit
`belege: [...S.belege.filter((b) => b.transaktionId !== transaktionId), beleg]`
— il **remplace** le Beleg de *cette* transaction, ce qui est juste (un Beleg par
transaction). Rien dans le magasin ne masque ni n'agrège.

**Donc la règle porte sur les ÉCRANS qui les résument**, pas sur le magasin : « et
dans tout écran qui les résume ». C'est une mesure d'écran que je ne peux pas
faire, et une correction d'écran qui n'est pas ma main. **Ma part :** vérifier par
banc qu'aucune fonction de résumé du module ne perd un Beleg, et nommer l'écart
si elle en perd. `ABW-KRAFTSTOFF-ZWEITBELEG-01` reste au train Kraftstoff.

---

## Règle 2 — FREIGABE : le montant et l'état ne divergent jamais

> « si on actualise la somme freigegeben ca doit egalemnt se freigeben
> automatiquement »

**Mesuré, et le défaut est réel.** Deux gestes existent :
- `annehmen({ anfrageId, betragFreigegeben, … })` — accepte **et** pose le montant ;
- `freigabeKorrigieren({ anfrageId, betragNeu, grund, … })` — corrige le montant,
  **mais exige `a.status === "angenommen"`** : *« Nur eine angenommene Anfrage
  wird korrigiert »* (`repository.js:1605`).

Actualiser le montant d'une demande **pas encore acceptée** est donc **refusé**.
L'ordre de le propriétaire dit l'inverse : le montant posé **vaut** Freigabe, dans le même
geste, sans seconde validation.

**Ma proposition :** un seul geste côté logique. Poser un montant freigegeben sur
une demande ouverte **l'accepte** ; sur une demande déjà acceptée, c'est la
correction actuelle (motif obligatoire, qui reste). Montant et état sortent du
**même** appel, donc ils ne peuvent pas diverger.

**Deux réserves que je ne franchis pas seul.** (a) Ce geste touche de l'argent :
`aufrechnung`, `auszahlungNeu`, et le Tankgeld de la clause 269 — l'ordre dit
lui-même « si l'actualisation du montant touche la paie, le train Lohn relit
après ». (b) La correction exige un **motif** ; une acceptation n'en exige pas.
Fondre les deux ne doit pas faire disparaître le motif de la correction. Je
construirai donc le geste de façon que **le motif reste obligatoire dès qu'un
montant déjà freigegeben change**, et ne soit pas réclamé pour une première
Freigabe.

---

## Règle 3 — TREFFPUNKT : proposé, jamais imposé

> « dans le anfrage de carburant ca doit donner la possibilite d ubernehmen le
> treffpunkt quand il s agit d un chantier » — « ca doit proposer le treffpunkt
> qui est lier au chantier »

**Mesuré :** le mot « Treffpunkt » est **absent du module kraftstoff**. Il existe
ailleurs : la bibliothèque `src/lib/treffpunkt.js` (`treffpunktTeile`,
`treffpunktRoute`, `treffpunktLinkLabel`), le champ `tp` d'une cellule de plan
(`aenderungUebertragen.js:66`, `dispoImport.js:147`), et l'écran du plan
(`App.jsx:376`). La maison connaît le Treffpunkt ; **la Tankanfrage ne le connaît
pas.** C'est un lien à faire, pas une donnée à créer.

**Le piège, que la maison nomme elle-même.** `App.jsx:373` : *« le Treffpunkt est
un champ libre — parfois une adresse, parfois… »* et `dispoImport.js` compte
**199** cellules du genre `« Treffpunkt: 07:00 »`. **Un Treffpunkt n'est pas
toujours une adresse.** Le proposer tel quel comme adresse remplirait une
Tankanfrage avec une heure.

**Ma proposition :** une lecture **conservatrice**, en logique pure. Elle rend
l'adresse **seulement** quand le `tp` en porte une (et `treffpunktTeile` sépare
déjà le lien du texte) ; elle rend `null` pour une heure nue, un nom de personne
seul, ou un texte qu'elle ne sait pas qualifier. **`null` veut dire « rien à
proposer », et l'écran n'affiche alors aucun bouton** — plutôt qu'un bouton qui
collerait « 07:00 » dans une adresse. Et jamais d'imposition : la reprise est un
geste, le champ reste modifiable, comme l'ordre l'exige.

**Où s'arrête ma main :** le bouton « Treffpunkt übernehmen » est un écran. Ma
part est la fonction qui répond « voici l'adresse du Treffpunkt de ce chantier,
ou rien ».

---

## Ce que je livrerai, et dans quel ordre

1. **Règle 4 (Doppelbeleg)** — le critère ci-dessus, en logique pure, rouge
   d'abord, avec les clauses qui tiennent `unsicher` : *deux inconnues ne font
   pas une identité.* C'est la règle la plus autonome et la seule qui ne dépende
   d'aucun écran.
2. **Règle 3 (Treffpunkt)** — la lecture conservatrice, rouge d'abord.
3. **Règle 2 (Freigabe)** — le geste unique, **après** avoir écrit ici ce qu'il
   fait à l'argent, parce qu'il y touche.
4. **Règle 1 (Zweitbeleg)** — les clauses de non-perte sur les résumés du module ;
   l'écran revient au train Kraftstoff et à O1.

Cinq langues pour chaque libellé neuf. Gate Sweep à 0 rot. Et aucune suite large
sans la serrure, qui est désormais sur cette branche.

---

## Addendum — règle 4 LIVRÉE, et une correction à ce concept

**Une correction d'abord, à ce que j'ai écrit plus haut.** Le rang ④ dit
« même `maId` ». **`maId` n'est pas écrit sur un Beleg** : mesuré,
`repository.js:713-755` ne l'écrit pas — il ne sert qu'à la ligne de
`bewegungen`. Le rang ④ ne s'évalue donc **que si l'appelant fournit le
salarié**, sinon il **ne s'évalue pas** — au lieu de s'apparier sur
`undefined === undefined`, ce qui déclarerait doublons tous les Belege du même
jour au même montant. C'est la même règle que `unsicher`, appliquée à un champ
absent du magasin. Une clause le tient (⑩).

**Livré :** `src/modules/kraftstoff/doppelbeleg.js` (195 l., neuf — le module
`repository.js` porte **1831 citations LAUF-4 par ligne**, je ne l'ai pas
ouvert), banc `sim5-doppelbeleg-zwei-unbekannte-sind-keine-identitaet.test.js`
**18/18**.

**Comparaison ticket par ticket**, et non champ par champ à travers le Beleg :
« une page = un ticket potentiel » (`ocr.js:86`), un Beleg Multitank en porte
plusieurs, et une salade de champs pris sur des tickets différents ne décrit
aucun achat réel.

### Le rouge, et sur le bon motif

J'ai posé **exprès** une première version naïve — celle qui compare
`ticketNr === ticketNr` sans consulter `unsicher` — pour mesurer que le piège
est réel et non imaginé. **La clause ⑥ est tombée**, celle qui dit qu'une valeur
peut être là et l'OCR n'en pas répondre. C'est le cœur du critère, et il a été
rouge avant d'être vert. Les autres clauses mesurent du code neuf ; seules ⑥ et
⑱ (les cinq langues) ont été rouges.

### Deux fautes à moi, trouvées en sondant

1. **Ma clause ⑫ ne mesurait rien.** Elle affirme que le signal porte la date
   **du ticket** et non celle du dépôt — mais ma fixture donnait le **même jour**
   aux deux. Corrigée : le dépôt est maintenant au 06.11, l'achat au 04.11, et la
   clause exige « 04.11 » **et refuse « 06.11 »**.
2. **Ma quatrième sonde n'avait pas mordu**, et c'était la sonde : `tagDesTickets`
   a **deux** chemins vers la date du ticket, je n'en avais coupé qu'un. Les deux
   coupés, elle mord — vérifié en imprimant la sortie changée
   (`Doppel: 06.11, 62,40 €` au lieu de `04.11`).

### Verdict

- banc cible **18/18** ; quatre sondes de mutation, chacune avec son assertion
  d'applicabilité, **toutes mordent**
- voisinage **sous serrure** (kraftstoff, lib, unterkunft, audit, antraege,
  abwesenheit) : **492 fichiers, 6723 clauses, 0 rouge**
- Gate Sweep **677 portes, 0 rot** — inchangé : logique pure, aucune porte
- `i18n.js` **3650 lignes inchangé**, ses six citations relues, **0 écart**
- aucun artefact de suite balayé dans ce commit (vérifié) — et c'est cohérent :
  les bancs qui les réécrivent vivent dans `src/__tests__` et `modules/demo`,
  que ce périmètre ne touche pas

Réserve inchangée : je réponds du français et de l'anglais ; le turc, le
polonais et le roumain méritent l'œil de quelqu'un qui les parle.

**Reste de ce lot :** règle 3 (Treffpunkt), règle 2 (Freigabe, qui touche
l'argent), règle 1 (Zweitbeleg, dont l'écran n'est pas ma main).

---

## Addendum 2 — JE ME SUIS TROMPÉ SUR LA RÈGLE 2, et la clause de le propriétaire est posée

### La correction d'abord : il n'y a pas le défaut que j'ai annoncé

J'ai écrit plus haut, et répété deux fois à le propriétaire, que la règle 2 portait un
**défaut réel** : `freigabeKorrigieren` exige `status === "angenommen"`, donc
« actualiser le montant d'une demande pas encore acceptée est refusé, alors que
l'ordre dit que le montant posé vaut Freigabe ».

**C'est techniquement vrai et pratiquement faux.** Mesuré depuis :

- pour une demande `eingereicht`, le geste n'est pas `freigabeKorrigieren`,
  c'est **`annehmen`** — et `annehmen` pose le montant **et** accepte dans le
  même appel (`repository.js:1153`) ;
- l'écran fait déjà exactement cela : `LeitstandAnfragen.jsx:150`,
  `tuAnnehmen` envoie `betragFreigegeben` **et** la notiz en un seul geste ;
- `freigabeKorrigieren` **est** câblé (`hooks.js:208`,
  `LeitstandAnfragen.jsx:723`) et, après correction, la demande **reste**
  `angenommen` : l'état ne diverge pas du montant ;
- `belegPruefen` ne touche **pas** `betragFreigegeben` — il clôt la demande et
  rebooke la différence, donc il n'y a pas là non plus de somme freigegeben
  qu'on « actualiserait » sans Freigabe.

**Et ma seconde réserve était fausse aussi.** J'ai écrit que fondre les deux
gestes risquait de faire disparaître le motif obligatoire. `annehmen` exige
**déjà** une notiz : *« Bearbeitungs-Notiz ist Pflicht (Dokumentation der
Annahme) »*. Les deux gestes en demandent un. Il n'y avait rien à protéger.

**Ce qui reste donc de la règle 2** est une question d'**écran** que je ne peux
pas mesurer (aucun navigateur) : l'écran offre-t-il quelque part **deux** gestes
là où il devrait n'y en avoir qu'un — un champ de montant qu'on peut poser sans
que la Freigabe suive ? Si oui, `ABW-KRAFTSTOFF-FREIGABE-01` est réel et il est
à l'écran. Si non, la règle est **déjà tenue** et le lot se ferme par la preuve
à l'écran, pas par du code. **Routé au train Kraftstoff.**

Je préfère dire cela que livrer une correction à un défaut que je n'ai pas su
montrer. J'avais annoncé un défaut mesuré ; je n'avais mesuré qu'une moitié du
chemin.

### La clause du cas exact de le propriétaire (règle 4)

Le coordinateur a posé une condition juste : mon raffinement — les **litres**
pour la certitude, `unsicher` qui n'identifie jamais — ne doit **jamais** pouvoir
**taire** le cas que le propriétaire a nommé (« même Mitarbeiter + même véhicule + même
date + même montant »). Trois clauses le tiennent maintenant, et la première
version **a rougi** :

- **⑫ bis** avec le salarié : son cas donne « à vérifier ». Déjà vrai.
- **⑫ ter** *sans* le salarié mais avec le **même véhicule** : son cas donne
  encore « à vérifier ». **C'était rouge** — et c'est un vrai trou que la
  condition du coordinateur a exposé : `maId` n'est pas écrit sur un Beleg, donc
  un appelant qui ne le joint pas rendait son cas **muet**. Le véhicule, lui,
  **est** sur le ticket (`KENNZEICHEN_RE`), et le propriétaire le nomme. Il identifie
  donc le plein à défaut du salarié — **sans jamais fonder une certitude** : une
  plaque lue sur un justificatif de carte carburant n'est pas celle du véhicule
  conduit, et cela reste vrai.
- **⑫ quater** le véhicule **seul** ne suffit pas : la date **et** le montant
  restent exigés tous les deux.

Et **ma clause ⑩ a changé d'énoncé sans changer d'intention.** Elle disait
« sans `maId`, le rang ne s'évalue pas » — juste tant que le salarié était le
seul identifiant. Elle dit maintenant : **sans aucun identifiant, ni salarié ni
plaque lue, le rang ne s'évalue pas.** On ne s'apparie jamais sur un inconnu ;
sinon tous les pleins d'une même journée à 60 € seraient doublons entre eux.

**Deux sondes** sur le chemin neuf : couper le véhicule tue le cas de le propriétaire
(1 rouge) ; transformer la ressemblance en certitude allume **six** clauses. La
frontière entre « certain » et « à vérifier » est donc gardée des deux côtés.

---

## Addendum 3 — règle ③ TREFFPUNKT, livrée : proposer, jamais imposer

**Le mot n'était pas dans le module.** Première mesure, et elle commande tout le
reste : `Treffpunkt` est **absent** de `src/modules/kraftstoff/`. Il vit ailleurs,
dans `src/lib/treffpunkt.js` et dans le champ `tp` d'une case de plan
(`woche.js`, `leererTag` → `tp:""`). La règle ③ ne corrigeait donc rien dans le
module : elle y manquait entièrement.

**Et la maison nomme elle-même le piège.** `App.jsx:373` écrit, de sa propre
plume, que « le Treffpunkt est un champ libre — parfois une adresse, parfois… ».
`dispoImport.js` compte **199** cases de la forme `Treffpunkt: 07:00`. C'est-à-dire
que, dans les données réelles, le champ le plus souvent rempli d'un **lieu** de
rendez-vous contient une **heure**. Un lecteur naïf qui prendrait `tp` pour une
adresse enverrait un chauffeur à « 07:00 ».

**Ce qui est construit.** `src/modules/kraftstoff/treffpunkt.js` (117 l., NEUF —
donc aucune citation LAUF-4 à préserver) :

- `treffpunktAdresse(tp)` → `null`, ou `{adresse, url, host, plz, grund}`. Il
  **refuse** et dit pourquoi, en trois motifs nommés (`TREFFPUNKT_GRUND`) :
  `zeit` — « une heure, pas un lieu » ; `ohneStrasse` — « ni code postal ni rue
  avec numéro — on ne devine pas » ; `nurLink` — « un lien de carte, pas un texte
  d'adresse ».
- `treffpunktFuerBaustelle({baustelle, eintraege})` → la proposition d'un
  chantier, **et rien si les entrées se contredisent**.

**Aucune seconde autorité de mot.** Le code postal passe par `plzVon`
(`src/lib/geo.js:261`), les morceaux par `treffpunktTeile`
(`src/lib/treffpunkt.js`), le nom de chantier par `gleicherName`
(`src/lib/format.js`). La maison n'a **pas** de juge d'adresse — je n'en ai pas
écrit un : j'ai écrit un **refus motivé**, ce qui n'est pas la même chose et ne
prétend pas la même compétence.

**Pourquoi ça propose et n'impose pas.** Deux entrées du même chantier peuvent
porter deux adresses. Trancher à la place de l'homme, ce serait inventer un fait
que personne n'a établi ; prendre « la première » serait pire, car l'ordre d'une
liste n'est pas une autorité. Donc : `adresse: null`, les candidates conservées,
et à l'écran « Mehrere Treffpunkte — bitte wählen ». C'est la doctrine n°326 une
fois de plus : **une seule autorité de mot pour un seul fait**, et quand il n'y
en a pas, on le dit.

**Verdict.** Banc `sim5-treffpunkt-propose-jamais-impose.test.js` (146 l.) :
**13/13**. Premier jet **12/13**, le rouge sur ⑬ (les cinq langues) ; trois
libellés ajoutés à `fr/en/tr/pl/ro`, `i18n.js` **3649 → 3649 lignes**, ses
**6 citations LAUF-4 relues, 0 écart** (et je corrige ici une erreur de ma
mémoire : les lignes citées sont 2233, 2461, 2831, 2833, 2863, 2869 — j'en avais
d'abord contrôlé quatre qui ne sont pas citées ; les six vraies sont identiques).

**Quatre sondes, chacune avec son assertion d'applicabilité** (la règle qui m'a
pris trois fois dans ce segment) : l'heure nue passe → ① rouge ; tout texte
devient une adresse → ② rouge ; en cas de désaccord on prend la première →
⑩ rouge ; le nom de chantier comparé à l'identique au lieu de `gleicherName` →
⑫ rouge. Les quatre mordent, et sur la clause attendue.

**Voisinage sous la serrure** : `src/modules/kraftstoff src/lib/__tests__` →
**333 fichiers / 4663 clauses / 0 rouge** (exactement +1 fichier et +13 clauses
sur la règle ④). **Gate Sweep** : **677 portes / 0 rot**, inchangé —
`treffpunkt.js` est de la logique pure et n'ouvre aucune porte. L'artefact que la
suite réécrit (`src/diagnose/gate-sweep.json`) a été **rendu à sa base** avant
l'index.

**Reste des quatre règles.** ① ZWEITBELEG : le magasin ne masque rien (il
remplace par `transaktionId`, et c'est juste) — la règle porte sur les écrans qui
résument, routée au train Kraftstoff. ② FREIGABE : **aucun défaut de code**, je
l'ai corrigé au concept et deux fois à le propriétaire — question d'écran, routée.

---

## Addendum 4 — règle ① ZWEITBELEG : le magasin ne masque rien, le résumé perdait une pièce

Je me reprends sur une phrase que j'ai écrite trois fois. J'avais conclu que la
règle ① ne portait **que** sur les écrans et n'avait rien à faire dans le module.
C'était vrai pour le magasin, et faux pour le résumé. Le relais du coordinateur
insistait ; j'ai remesuré ; il y avait quelque chose.

**Ce qui est juste, et c'est à l'honneur de la maison.** `belegErgaenzen`
(`repository.js:1301`) est la porte du second Tankbeleg, et elle est soigneuse :
elle **somme** les montants, **unit** les fichiers, **concatène** les tickets OCR,
ne porte au compte que le **delta**, et prend un soin explicite à ne pas perdre un
doute (tout le bloc `ocrNichtGelesen` existe parce qu'un garde-fou naïf avait
fait disparaître `P-T55-beleg-C-unleserlich.pdf` d'un avertissement). Côté
affichage, `LeitstandBelege.jsx:135` lit le **pluriel avec repli sur le
singulier** et pose un lien **par** fichier, et `:153` affiche chaque ticket.
Rien à corriger là.

**Ce qui perdait une pièce.** `tankbelegeLeitstand` (`logic.js:1402`) ne rendait
que `dateiId` — le **premier** fichier. L'écran de Zuordnung
(`LeitstandZuordnung.jsx:144`) ne connaît le Beleg que par cette ligne : il
montrait donc **un** justificatif et **un montant qui est la somme des deux**. Le
gestionnaire rattache le plein à un Baustellenkasten sur une photo qui n'en
explique qu'une part. Le chiffre et la pièce ne se répondent plus, et c'est de
l'argent — toujours dans le même sens.

C'est mot pour mot ce que la consigne interdit : « TOUS les Belege restent
visibles dans la liste **et dans tout écran qui les résume** (aucun masque,
remplacé ni agrégé en silence) ».

**Aucune autorité neuve.** La maison a déjà l'idiome exact pour cet objet, chez
le Datencenter (`datencenter/logic.js:331`) : le pluriel, avec repli sur le
singulier. Je l'ai suivi, pas réécrit.

**Deux retouches, strictement neutres en lignes** — `logic.js` porte des
citations LAUF-4 en 1521 et 1538, `LeitstandZuordnung.jsx` en 148 et 157, toutes
**sous** mes points de touche : un seul `+1` les aurait toutes décalées.
`logic.js` 1733 → 1733, `LeitstandZuordnung.jsx` 224 → 224, **27 citations
relues, 0 écart**.

Les deux liens sont **numérotés** quand il y en a plusieurs : deux « Beleg-Foto »
identiques ne se cliquent pas à bon escient, et le gestionnaire ne saurait pas
lequel il a déjà ouvert. Un seul fichier garde son libellé nu — aucune clef i18n
neuve, donc `i18n.js` n'est pas touché pour ce lot.

**Verdict.** Banc `sim5-zweitbeleg-tous-les-pleins-restent-visibles.test.js`
(11 clauses) : rouge d'abord **6/11**, sur ①②③⑤ (la ligne qui perd le pluriel) et
⑥⑨ (l'écran qui n'offre qu'un lien) ; ④⑦⑧⑩⑪ verts d'emblée, c'est-à-dire aucune
régression sur l'existant. Après les deux retouches : **11/11**.

**Cinq sondes**, chacune avec son assertion d'applicabilité : reperdre le pluriel
→ ① ; le pluriel sans repli → ② ; retirer le `filter(Boolean)` → ③ ; l'écran ne
prend que le premier → ⑥ ; les liens perdent leur numéro → ⑨. Les cinq mordent.

**Voisinage élargi sous la serrure** — j'y ai ajouté les deux bancs hors module
qui rendent cette ligne (`ln/agenten-bauD-tore-und-kacheln`,
`__tests__/audit-schirm-rendu`) : **336 fichiers / 4872 clauses**, dont **un seul
rouge**, et il n'est pas de ce lot.

**Ce rouge, et pourquoi je ne l'écris pas moi-même.**
`audit-schirm-rendu.test.js` compte 33 écrans vides au lieu de 32 ; le surnuméraire
est `schale/ZeitumstellungHinweis`, qui rend `null` **par dessein** hors de la
semaine de bascule — son propre en-tête le dit — et qui n'a **jamais** été inscrit
dans l'inventaire `VIDE_PAR_DESSEIN` (`git log -S` sur le banc ne rend aucun
commit). Antériorité **mesurée** : la pièce naît en `d62166362`, ancêtre de
`903776dbc`, la vraie base de ma branche, et l'inventaire ne la connaissait pas à
la base non plus ; le rouge est identique avec et sans mes retouches de ce soir.
`src/modules/schale/` et ce banc d'audit ne sont dans aucun de mes cinq modules,
donc je route — avec le correctif exact, la contrepartie qui la rend non vide, et
la note que les citations du banc (7/232/236/379/411/430) sont toutes au-dessus de
l'inventaire, de sorte qu'une insertion n'en déplace aucune.

---

## Addendum 5 — règle ② FREIGABE : aucun défaut, mais un garde que personne ne gardait

Le coordinateur a relancé cinq fois sur FREIGABE, « rouge d'abord ». Je ne
fabrique pas un rouge sur un défaut qui n'existe pas. Mais j'ai été pris **deux
fois** sur cette règle pour avoir mesuré la moitié d'un chemin — alors j'ai tourné
la dernière pierre, et il y avait quelque chose à faire, qui n'est pas ce qu'on
cherchait.

**L'audit, cette fois complet, sur tout le dépôt.** Les écrivains de
`betragFreigegeben` sur une Tankanfrage sont exactement deux :

- `annehmen` (`repository.js:1209`) écrit l'état **et** le montant dans le même
  objet — il n'y a pas de seconde validation à oublier. Et il **exige** le
  montant (`:1171`).
- `freigabeKorrigieren` (`:1605`) est gardée dur par
  `if (a.status !== "angenommen") throw` : elle ne tourne que sur une demande
  déjà accordée et la laisse `angenommen`. Le montant bouge donc **à l'intérieur**
  de l'état accordé.

Tout le reste est une **lecture** (`!= null ? … :`) — les trois occurrences
d'`App.jsx` comprises — ou une graine de démo. Et le seul autre
`status: "angenommen"` du dépôt (`lib/zwilling/variante.js:123`) parle des
variantes de faisabilité d'un Auftrag, pas d'une Tankanfrage. **Les deux
directions de « montant et état ne divergent jamais » tiennent.**

**Ce qui manquait n'était pas le garde : c'était son gardien.** Le garde de
l'**absence** (`:1171`) existe parce qu'un montant manquant devenait, dit son
propre commentaire, « une Freigabe de 0,00 €, transaction à 0 €, Tankbeleg
*fehlt* et ses Mahnungen 3/7/14 pour un plein jamais payé, et une cloche
*freigegeben: 0,00 €* au Mitarbeiter ». **Aucune clause de comportement ne le
gardait.** Le seul banc qui s'en approche (`agenten-r15-nullfreigabe.test.js:59`)
épingle le **texte source** du fichier : cela tient la ligne, mais ne prouve rien
de ce qui se passe, et une réécriture qui garde la ligne en changeant son effet
passerait. Un garde que personne ne garde se retire en silence.

**Le banc est donc VERT À SA NAISSANCE, et je le dis plutôt que de fabriquer un
rouge.** `sim5-freigabe-montant-et-etat-ne-divergent-jamais.test.js`, 12 clauses,
12/12 d'emblée. La preuve qu'il mord est faite **par sonde**, en retirant les
gardes — c'est la seule forme honnête de « rouge d'abord » devant un code qui n'a
pas le défaut qu'on cherchait.

Les clauses qui valent le plus sont ⑥ et ⑦ : après un refus, **aucune transaction
à 0 €**, **aucun Beleg qui lancera ses Mahnungen**, **aucune cloche** qui annonce
au salarié une somme qui n'existe pas. C'est le dégât exact que le commentaire du
code nomme, et il n'était mesuré nulle part.

**Cinq sondes, chacune avec son assertion d'applicabilité** — et la quatrième a
servi : ma sonde du garde négatif s'est déclarée **INAPPLICABLE** parce que
`if (!(betrag >= 0))` existe **deux fois** (l.1175 dans `annehmen`, l.1583 dans
`freigabeKorrigieren`). Je n'avais donc rien prouvé, et mon banc ne gardait
qu'un des deux exemplaires. J'ai ajouté la clause de la **correction** négative,
puis sondé **par numéro de ligne**. Bilan : garde de l'absence retiré →
①②③⑤⑥⑦ rouges ; l.1175 → ⑩ ; l.1583 → ⑫ ; `annehmen` pose l'état sans le montant
→ ④⑧ ; `freigabeKorrigieren` perd son verrou d'état → ⑪. Les cinq mordent.

Voisinage sous la serrure : **335 fichiers / 4686 clauses / 0 rouge**. Gate Sweep
**677 portes / 0 rot**.

**Les quatre règles sont closes de ma part** : ④ et ③ construites, ① corrigée au
résumé, ② mesurée sans défaut et désormais gardée. La preuve à l'écran que l'ordre
place en premier reste au train Kraftstoff — elle m'est interdite.
