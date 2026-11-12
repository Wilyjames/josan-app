# Constat : `chatRepository.dispoSenden` (Lohn, fil d'Abteilung) n'est pas un BEFUND — lecture épinglée à `12d8748e4`

M7, 13.10.2026. Réponse à la lecture demandée par Adjointe 2 sur le candidat
« BEFUND de première classe » : geste `2026-12-16|lohn|chat-antwort|M01#woche3`,
preuve `docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-BANC-2026-12-16.jsonl:39`, motif
`keinRecht` là où l'oracle attend « ok ». Nommé par K3 sans être déclaré
BEFUND (`K3-859-FAIL.md` §4 ter, ligne 251) : « une lecture, elle est
courte, et elle n'est pas dans mon lot. »

## La règle écrite, et elle tient — déjà prouvée à l'étage de la logique pure

`src/modules/chat/repository.js:784-792` (ordre de le propriétaire, 12.09.2026) :
un profil Lohn sans droit sur le plan doit pouvoir répondre à un homme sur
SA situation — « le lien direct avec les hommes tranche », pas la matrice.
L'implémentation : `darfAbteilungChat(drole, abteilungId)`
(`src/modules/chat/logic.js:595-597`) teste `chatAbteilungenFuer(drole).
some(a => a.id === abteilungId)` ; pour `drole="lohn"`,
`CHAT_ABTEILUNGEN` porte `{id:"lohn", rollen:["lohn"]}`
(`logic.js:545`) → `darfAbteilungChat("lohn","lohn")` rend `true`. **Déjà
prouvé en test** : `src/modules/chat/__tests__/
n440-der-mitarbeiter-schreibt-der-abteilung.test.js:54-65`.

## La porte elle-même, vérifiée par exécution (pas seulement la logique qu'elle appelle)

Aucun test existant n'appelait `dispoSenden` de bout en bout sur un fil
d'Abteilung Lohn (vérifié par balayage de `src/modules/chat/__tests__/` et
de `src/lib/demo/`) — seules les briques pures (`darfAbteilungChat`,
`abteilungKonvId`, `istAbteilungFaden`) l'étaient séparément. Vérification
ad hoc par exécution (non conservée, non committée — une lecture confirmée,
pas un banc) : `chatRepository.dispoSenden(abteilungKonvId("lohn","Jonas
Weber"), { text: "Ja, verrechnet." }, { drole: "lohn" })` rend un résultat
différent de `{ verboten: "keinRecht" }`. **La porte est saine.**

## La cause réelle, et elle est mesurée dans la preuve elle-même

La preuve du geste porte `"aufruf":{"modus":"objet","objekt":null,
"nachlauf":null}`. Lu dans `scripts/v10/lauf4/banc/aufrufer.mjs`,
`argumenteBauen` (ligne 1296) : sans entrée dédiée dans la table `AUFRUFER`
pour une porte, il tente `argumenteNachSignatur` (ligne 514), qui échoue
dès que `parameterNamen` (ligne 402) rencontre un paramètre qui n'est pas
un nom simple. `dispoSenden(konvId, msg, { drole, schreibRechte, nurLesen,
empfaenger } = {})` a un TROISIÈME paramètre déstructuré — `parameterNamen`
rend `null` pour toute la signature (ligne 426-427), et `argumenteBauen`
retombe sur son DERNIER repli : un seul argument, l'objet fusionné
(`modus:"objet"`, ligne 1320). Résultat sur `dispoSenden` : `konvId` devient
l'objet entier (jamais une chaîne — ni `istFaktFaden` ni `istAbteilungFaden`
ne peuvent la reconnaître), et `drole` reste `undefined` (le destructuring
retombe sur son défaut `{}`, faute d'un troisième argument). La porte tombe
alors sur son dernier verrou, celui de la matrice du plan
(`darfDispoChatSchreiben(undefined, …)`), et refuse — pour une raison qui
n'a RIEN à voir avec le Lohn ni avec l'Abteilung.

**Ce mécanisme est documenté comme une limite CONNUE, pas un oubli** :
le commentaire de `aufrufer.mjs:360-388` décrit exactement ce cas (« la
règle ne s'applique que si TOUS les paramètres sont nommables… sinon le
joueur garde le passage par objet, qui vaut pour le reste »). Vérifié par
exécution que c'est bien ce dernier repli qui reproduit le symptôme :
appeler la même porte, sur le même fil Abteilung Lohn, avec UN SEUL objet
fusionné (`{ konvId, text, faden }`, sans position ni `drole` séparés)
rend `{ verboten: "keinRecht" }` — identique au symptôme mesuré.

## Verdict : ni l'un ni l'autre des deux cas qu'Adjointe 2 proposait — un troisième, même famille que `pruefer.mjs`

Pas « le fil n'en est pas un » (le geste décrit bien un fil d'Abteilung
Lohnbuchhaltung, et c'est le bon) ; pas non plus « l'app contredit sa
règle » (elle ne la contredit pas, la porte et sa logique sont saines aux
deux étages mesurés). La cause est dans l'ADAPTATEUR GÉNÉRIQUE du banc
(`scripts/v10/lauf4/banc/aufrufer.mjs`, lot K2) : `dispoSenden` n'a pas
d'entrée dédiée dans `AUFRUFER`, alors que sa sœur `chatRepository.senden`
en a une (`aufrufer.mjs:817-827`) qui construit `konvId` depuis le contexte.
**Même famille que la séquence d'horloge de `pruefer.mjs`** (constat de
cette nuit, `CONSTAT-FAUX-VERT-MOIS-CLOS-HORLOGE.md`) : le testeur ne pose
pas la bonne question à la porte, pas la porte qui répond mal.

Ce n'est pas mon lot de corriger `aufrufer.mjs`. Correction proposée pour
qui porte ce lot : une entrée `AUFRUFER["chatRepository.dispoSenden"]` qui
résout `eingabe.faden` vers `abteilungKonvId`/`direktKonvId` selon sa forme
et passe `drole` depuis `ctx.akteur.drole`, sur le modèle de l'entrée déjà
écrite pour `senden`.

Aucune entrée BEFUND klasse A : ce n'est pas un défaut d'application.
