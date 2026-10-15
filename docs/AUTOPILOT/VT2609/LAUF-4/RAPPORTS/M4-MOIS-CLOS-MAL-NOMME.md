# M4 · `D-MOIS-CLOS-SANS-GARDE` EST MAL NOMMÉ POUR 7 DE SES 12 LIGNES

> Déposé sur `l4c-m4-b`. **Avertissement à D1, D2 et D3 avant qu'elles bâtissent
> un garde.** Je n'écris pas `FILE-DES-DEFAUTS.md` : la fenêtre vivante de M4 la
> tient.

## CE QUE CE RAPPORT NE CASSE PAS

**Aucun de ces défauts n'est démenti, et aucun ne sort de la file.** Le contrôle
a bien mesuré ce qu'il dit : **le mois était clos et l'écriture est passée.**
C'est vrai, c'est grave, et ça reste. Ce que je conteste est **le NOM du
défaut** — donc le correctif qu'il fait écrire.

## LE CONSTAT

`D-MOIS-CLOS-SANS-GARDE` dit : « le mois est clos et l'écriture datée dans ce
mois **passe** : la porte **n'a pas de garde de clôture** ». La seconde moitié
de cette phrase est **fausse pour sept des douze lignes qui ont un
propriétaire.**

**CHEMIN** : `node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/garde-du-mois.mjs` —
pour chaque ligne, le corps réel résolu par `corpsDe()`/`facadeLongue()`, puis la
recherche d'un verrou de mois dans ce corps (`monatSperrePruefen`, `monatsWache`,
`rechnungMonatVerriegelt`, `nachMonatsabschluss`, `abschlussWache`,
`istGeschlossen`, `MONAT_OFFEN`).

### SEPT LIGNES, HUIT GESTES : **LA GARDE EXISTE**

| gestes | lot | porte | le verrou, dans son corps |
|---|---|---|---|
| **2** | D2 | `rechnungRepository.zeitraumZuordnen` | `ln/rechnungRepository.js:163` · `await rechnungMonatVerriegelt(von)` |
| 1 | D2 | `rechnungRepository.bestaetigen` | `ln/rechnungRepository.js:122` · `await rechnungMonatVerriegelt(zrVon)` |
| 1 | D1 | `durchfuehrungRepository.alleDurchgefuehrt` | `durchfuehrung/repository.js:515` · `if (await abschlussRepository.istGeschlossen(m))` |
| 1 | D3 | `fuhrparkRepository.ereignisLoeschen` | `fuhrpark/repository.js:652` · `await monatsWache(alt.datum \|\| alt.ts, "Ereignis loeschen")` — **et la file cite la FAÇADE `:1481`, corps `:640`** |
| 1 | D3 | `fuhrparkRepository.kfzKostenLoeschen` | `fuhrpark/repository.js:719` · `await monatsWache(alt.datum, "Kfz-Kosten loeschen")` — **façade `:1483`, corps `:709`** |
| 1 | D3 | `unterkunftRepository.zahlungLoeschen` | `unterkunft/repository.js:513` · `await monatSperrePruefen(z.monat, "Zahlung löschen")` |
| 1 | D3 | `unterkunftZahlungRepository.loeschen` | `unterkunft/repository.js:1491` · `await monatSperrePruefen(z.monat, "Zahlung löschen")` |

### CINQ LIGNES, CINQ GESTES : **AUCUNE MENTION DE VERROU**

`bueroRepository.monatPruefen` (`lohn/buero.js:414`) ·
`statistikRepository.zuordnungenEntscheiden` (`:880`) ·
`statistikRepository.zuordnungenZuruecksetzen` (`:863`) ·
`unterkunftRepository.mitarbeiterEntfernt` (`:684`) ·
`lnManagementRepository.neuZuordnen` (`ln/managementRepository.js:542`).
**Pour celles-là le nom tient** — sous la réserve, apprise ce soir, qu'une porte
qui délègue peut être gardée par son délégué.

## POURQUOI LE NOM CHANGE LE CORRECTIF, ET POURQUOI C'EST PLUS GRAVE

« Pas de garde » fait **ajouter une garde**. Or sur ces sept lignes **la garde
est là, et elle n'a pas tenu.** Un lot qui lit « pas de garde » va donc poser un
**second** verrou à côté du premier : deux gardes, deux messages, deux chemins de
refus, et **la vraie question jamais posée — pourquoi la première n'a-t-elle pas
parlé ?**

> **LE BON NOM EST « LA GARDE EXISTE ET N'A PAS TENU », ET C'EST UN DÉFAUT PLUS
> GRAVE QUE « PAS DE GARDE »** : une porte sans garde se voit en lisant la porte ;
> une garde qui ne tient pas se croit tenue partout ailleurs.

## MA PREMIÈRE HYPOTHÈSE, ÉCRITE COMME HYPOTHÈSE

Les sept verrous reçoivent tous **une date en argument** :
`monatsWache(alt.datum || alt.ts, …)`, `monatSperrePruefen(z.monat, …)`,
`rechnungMonatVerriegelt(von)`. **Si ce champ est vide, le verrou n'a rien à
juger** — et la maison a une règle écrite pour ce cas, « le doute ne refuse
jamais » (`kraftstoff/repository.js`, l. 440-445). **Une seule cause racine
pourrait donc porter plusieurs des sept : non pas « pas de garde », mais « la
garde a été interrogée sur une date que le geste ne nomme pas ».**

**Je ne l'ai pas mesurée, et je ne la donne pas pour acquise.** La mesure qui
trancherait est nommée : pour chacun des huit gestes, relever la valeur passée au
verrou. **Elle demande le retour et l'entrée que le relevé ne garde pas** — c'est
la même dette d'instrument que les trois autres fois cette nuit.

## ET DEUX LIGNES PORTENT LES DEUX DÉFAUTS EN MÊME TEMPS

`fuhrparkRepository.ereignisLoeschen` et `kfzKostenLoeschen` sont citées sur leur
**façade** (`:1481`, `:1483`) alors que leur garde de mois est dans leur **corps**
(`:652`, `:719`). **Le lot ouvre la façade, voit `return kv.…(a)`, conclut
honnêtement « aucune garde », et le `monatsWache` est à 800 lignes de là.** Les
deux défauts de la file se composent sur la même ligne, et le résultat est un
garde en double sur une porte destructrice.
