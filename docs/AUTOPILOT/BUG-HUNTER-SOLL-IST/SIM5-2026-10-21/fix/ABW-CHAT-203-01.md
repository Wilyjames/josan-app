# ABW-CHAT-203-01 — le bureau qui répond ne rouvrait pas le fil classé

**Clause.** Wortlaut n°203, troisième partie : « L'ARCHIVAGE. Une conversation
ancienne s'archive et se retrouve ; elle se rouvre d'elle-même quand
**quelqu'un** y réécrit. » Le mot ne distingue pas les deux bouts, et l'ordre
du même jour les met expressément sur le même pied (« et vice versa »).

**Module / ligne.** `chat` (ligne O7, inactive ; correction prise par le lot C
au titre du §9, sur mot de la coordination).

## Ce qui était

Deux chemins d'envoi, une seule règle.

- Le salarié qui réécrivait rouvrait le fil : `senden` lisait le magasin et
  appelait `reaktivieren`.
- Le bureau qui répondait passait par la branche `istAbteilungFaden` de
  `dispoSenden`, qui appelle `fassadeSenden` directement et **ne rouvrait
  rien**.

Et la garde « archivé = lecture seule » ne rattrapait pas l'écart pour ce type
de fil : `fassadeSenden` juge sur `konvArchiviert(konvId)`, dont son propre
commentaire dit qu'il « ne rend `true` que sur un id à semaine datable ». Un
fil d'Abteilung est `a_<abteilung>_<slug(nom)>` : pas de semaine, donc jamais
`true`. **Le seul garde-fou restant était l'écran** (`DispoChatFaeden.jsx`,
`const darf = darfSchreibenHier && !nurLesen && !faden.archiviert`).

C'est mot pour mot le cas que le propriétaire a déjà tranché, et que la façade cite
au-dessus d'elle-même : « Q30 (“La lecture seule … n'existe qu'à l'écran”,
02.09.2026) — le propriétaire a tranché : **bug franc** ». La garde avait été descendue
dans `fassadeSenden` pour tenir « pour tout appelant (autre écran, rejeu, vue
empruntée qui oublie `nurLesen`) ». Pour les fils d'Abteilung, elle n'y tenait
pas.

**Le dommage**, et c'est celui que le commentaire de `senden` nomme lui-même :
la réponse tombe dans une conversation que le Posteingang du bureau ne montre
plus (il filtre sur `archiviert`), alors que la cloche, elle, est partie.

## Le rouge d'abord

`src/modules/chat/__tests__/n440-der-mitarbeiter-schreibt-der-abteilung.test.js`,
section ④ (celle qui gardait déjà l'archive) : « il rouvre AUSSI quand le
bureau y réécrit — la clause dit “quelqu'un” ». Le bureau archive, répond par
`dispoSenden`, et le fil doit être revenu dans sa boîte.

Mesuré avant toute correction : `expected false, received true` — l'envoi
réussissait (`verboten` faux) et le fil restait classé. Le défaut est reproduit.

## La correction, à la cause

Premier essai, écarté par la mesure : j'avais sorti le bloc de `senden` dans
une fonction de module `abteilungWiederOeffnen`. Le banc du Gate Sweep est
devenu rouge — sept contrôles de `chatRepository.senden` passaient
`gruen → ohne`, motif « **Nur Lesen: dieses Tor schreibt nichts in den
Speicher** ». L'instrument résout `_chatRepositoryRoh.<méthode>` et non ma
fonction de module : en déplaçant le bloc, j'avais retiré la seule écriture
qu'il savait voir dans cette porte. Je n'ai pas touché à l'instrument.

La mesure a donné la bonne forme : **`reaktivieren` porte déjà le « seulement
si archivé »** — `if (!store || !store.archiviertAm) return { schon: true }`,
sans rien écrire sur un fil ouvert. Mon aide dupliquait donc la condition.

Donc : l'aide est retirée, et **les deux bouts appellent la même fonction**,
celle qui porte la règle :

```js
try {
  await _chatRepositoryRoh.reaktivieren(konvId, { akteur: …, automatisch: true });
} catch (e) { console.warn("[chat] reaktivieren", e); }
```

dans `senden` (le salarié) et dans la branche `istAbteilungFaden` de
`dispoSenden` (le bureau), **avant la cloche** pour que le fil soit déjà revenu
quand l'avis tombe. Objet BRUT (`_chatRepositoryRoh`) : on ne se remet pas dans
la file d'écritures sérialisées, qui nous attendrait nous-mêmes — l'idiome que
`fassadeSenden` explique déjà. Best-effort comme la cloche : un message écrit
ne se dé-écrit pas parce que la réouverture a échoué.

La règle ne vit qu'à **un** endroit, `reaktivieren`. Aucune copie de condition.

## Ce qui est rejoué

- banc du défaut : **10 passed (10)** ;
- module `chat` entier : **21 fichiers, 258 tests, 0 rouge** ;
- Gate Sweep : **55 passed (55)**, et le compte **s'améliore** —
  673 portes, **4213 vertes contre 4206**, **rot 0**, sans 3190 contre 3197.
  Les sept contrôles rendus à `senden` ne sont pas seuls : `dispoSenden`
  écrit désormais visiblement, donc l'instrument juge ses contrôles au lieu
  de les laisser « ohne ».

`BEFUNDE-M4.jsonl` lu avant toute correction, comme la campagne l'impose :
six constats, aucun sur le chat, donc aucun doublon et aucun fichier du chat
cité par ligne (la règle « REMPLACER, JAMAIS INSÉRER » ne s'appliquait pas ici).
