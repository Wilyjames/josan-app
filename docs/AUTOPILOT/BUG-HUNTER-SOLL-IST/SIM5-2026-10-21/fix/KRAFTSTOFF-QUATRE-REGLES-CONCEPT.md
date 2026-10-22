# Les quatre règles Kraftstoff — concept, écrit AVANT de coder

**Ligne :** O6, branche `sim5/korrektur-o6`. **Ordre :** Wilfrid, 22.10 à 23 h 45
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

**Pourquoi `menge` au rang ③ et pas seulement le montant.** Wilfrid propose
« même Mitarbeiter + même véhicule + même date + même montant ». Deux pleins le
même jour au même montant **arrivent** (un aller, un retour, deux véhicules).
Mais deux pleins du même montant **et des mêmes litres** à la **même station**
le **même jour**, c'est le même ticket : le prix au litre ferait diverger l'un
des deux sinon. Le montant seul est le rang ④ — il **avertit**, il ne conclut
pas. C'est la différence entre « ça doit signaler » et « ça doit refuser », et
Wilfrid dit **signaler**.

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
(« Tankbeleg bereits eingereicht »). Le Doppelbeleg de Wilfrid est donc l'autre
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
L'ordre de Wilfrid dit l'inverse : le montant posé **vaut** Freigabe, dans le même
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
