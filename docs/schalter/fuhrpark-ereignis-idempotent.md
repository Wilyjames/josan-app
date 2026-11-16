# `fuhrpark:ereignis_idempotent` — un double envoi n'est pas deux TÜV

**Lot** T44 · 42 FZ-05 · branche `m3/t44-42-fz05-1116` · base `8b2c35a640`
**État livré** ÉTEINT (clé absente = AUS = aucun champ posé, rien ne change)

## Ce qui est mesuré

`src/modules/fuhrpark/tuevNeu.js:44` appelle
`fp.ereignisSpeichern({ fahrzeugId, typ, datum, beschreibung })` — **sans
clef d'idempotence**.

La porte du dépôt sait pourtant déjà se garder
(`src/modules/fuhrpark/repository.js:689-692`, D-IDEM, 14.10.2026 : « une
clef déjà vue rend l'écriture déjà faite, sans erreur rendue à l'appelant et
sans second effet »). Mais elle ne s'arme **que si l'émetteur frappe la
clef** : `const clientRequestId = !ereignis.id ? (clean(ereignis.clientRequestId) || null) : null;`
— sans clef, `gleicherRuf` est faux et l'écriture passe.

Les deux autres émetteurs du module la frappent
(`FuhrparkBereich.jsx:1692` et `:2092`, `clientRequestId: ruf()`). La boîte
TÜV, non. Deux envois du même geste — double clic, renvoi après un réseau
lent — posent **deux** événements « TÜV » au verlauf du véhicule.

## Ce que fait la clé

| | l'envoi |
|---|---|
| **AUS** (absente, autre valeur, carte illisible) | aucune clef frappée, le champ n'est **même pas posé** sur l'objet envoyé. Le dépôt voit exactement ce qu'il voit aujourd'hui. |
| **AN** | l'envoi porte `clientRequestId: "tuev:<véhicule>:<nouvelle échéance>:<jour>"`. Deux fois le même TÜV le même jour = **un** événement ; le second appel rend la même chose, sans erreur. |

## Pourquoi une clef DÉRIVÉE, et non tirée au sort

L'idiome de la maison (`rufSchluessel()` + un `useRef` gardé jusqu'au succès)
suppose que l'émetteur garde un état entre deux envois. Ici il n'en garde
aucun : `tuevNeuEintragen` est appelé depuis une promesse rejouée à chaque
confirmation de la boîte de lecture (`FuhrparkBereich.jsx:1557`), sans ref,
et la fiche du lot ne touche que `tuevNeu.js`. Une clef au hasard donnerait
deux clefs pour deux envois — donc ne dédoublonnerait rien.

La clef est donc dérivée du geste : véhicule, nouvelle échéance, jour. Deux
gestes réellement différents (une autre date, ou le lendemain) gardent deux
clefs et restent deux événements — le banc le mesure (cas ③). Ce que cette
clef confond, ce sont deux envois **identiques du même jour**, qui sont bien
le même geste.

## Où

- **neuf** `src/modules/fuhrpark/ereignisIdempotentSchalter.js` — ne lit ni
  n'écrit aucun magasin ; rend une chaîne ou `null`.
  `tuevRufSchluessel(fahrzeugId, bis, tag)`, `tuevRufFeld(…)` (`{}` sous AUS),
  `ereignisIdempotentAn()`, `ereignisIdempotentSetzen()` (banc seulement).
- `src/modules/fuhrpark/tuevNeu.js` — l'import, et `...tuevRufFeld(…)` étalé
  dans l'envoi existant. Aucune borne de banc déplacée, aucune autre ligne.

## Le banc

`src/__tests__/t44-fz05/fz05-tuev-neu-idempotent.test.js`, 5 cas, par le
**vrai dépôt** (backend kv sur MEM, le chemin de la recette) : c'est la porte
du dépôt qui dédoublonne, la prouver sans elle ne prouverait rien.

**Rouge d'abord, pour la bonne raison** : sur la base `8b2c35a640` avec le
**seul** module d'interrupteur greffé, le cas ② tombe —
`expected [ … ] to have a length of 1 but got 2`. Vert sur la branche : 5/5.

① AUS : deux envois, deux événements — le défaut d'aujourd'hui, mesuré.
② AN : deux envois, un événement ; le TÜV est bien posé au véhicule.
③ AN : un autre TÜV reste un autre événement.
④ la clef elle-même : null sous AUS, stable sous AN, null si une pièce manque.
⑤ carte absente : AUS, `clientRequestId` nul sur l'événement écrit.

## Ce qui n'est PAS fait

Les autres émetteurs sans clef du module (s'il en reste) ne sont pas touchés :
ce lot ne porte que la boîte TÜV. La clef du dépôt n'est pas changée d'une
ligne — elle marchait déjà.
