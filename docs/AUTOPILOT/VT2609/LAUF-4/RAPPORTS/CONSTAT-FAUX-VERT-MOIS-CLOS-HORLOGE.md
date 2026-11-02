# Constat : les deux « survivants » de K3 (§4) sont innocents — l'horloge du banc ne revient pas avant l'appel de la porte

M7, 13.10.2026. Réponse à la question posée en §4 de
`docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/K3-859-FAIL.md` (branche
`lauf4-k3-orakel`, têtes `981c50234`/`d543c5783`, confirmée stable à la tête
du socle par `3c479f6d9`), relayée par Adjointe 2 : « un banc témoin sur ces
deux portes, qui joue le geste dans le mois clos et dans le mois ouvert et
relève les deux fois l'écriture, plus la réponse du lecteur de verrou. »

K3 nommait deux hypothèses sans trancher : (A) le `catch { return; }`
délibéré de `monatsWache` (fuhrpark/repository.js:147) avale une erreur du
lecteur de verrou ; (B) le lecteur répond que le mois n'est pas clos. Elle
concluait : « Ce n'est pas mon lot : je nomme, je ne corrige pas. »

## Le banc témoin, et ce qu'il tranche par l'exécution

`src/modules/fuhrpark/__tests__/n-faux-vert-mois-clos-horloge-non-restauree.test.js`
(7 essais, tous verts). Pour chacune des deux portes (`fuhrparkRepository.
panneMelden`, `bueroRepository.konditionSetzen`) : ① mois ouvert → écrit
(témoin que la porte écrit bien par ailleurs) ; ② mois clos, horloge DU
GESTE restaurée avant l'appel → refuse avec le motif exact (« 2026-12 ist
geschlossen ») et rien n'est écrit ; ③ LA MÊME clôture, horloge non
restaurée (séquence exacte du banc) → écrit à tort, reproduisant le défaut
de K3 geste pour geste ; ④ (panneMelden) le lecteur de verrou lui-même,
interrogé aux deux horloges, répond `false` pour 2027-01 et `true` pour
2026-12 — il ne ment jamais.

**Ni (A) ni (B) : une troisième cause, plus précise que les deux.** Le
lecteur de verrou ne lève pas d'erreur (A est écartée : aucun `catch` n'est
sollicité, l'essai ④ le prouve en l'interrogeant directement) et il ne
« répond que le mois n'est pas clos » par défaut ou par bug (B, telle que
nommée, suggérait un défaut du lecteur) — **il répond honnêtement à la
question qu'on lui pose, mais ce n'est pas la bonne question au moment où
elle est posée.**

## Le mécanisme, lu dans `scripts/v10/lauf4/banc/pruefer.mjs` (lot K2)

Le gestionnaire `CLOSED MONTH` (lignes ~310-334) : pour clore un mois sans
heurter le garde-fou « on ne clôt pas un mois en cours », l'horloge avance
d'abord à `folgeMonat3(monat)` (le 3 du mois SUIVANT, défini ligne 241) ;
**le mois cible est clos à cette horloge-là** ; puis la porte sous essai
est appelée (`const h = await rufen(k.tor, k.akteur, k.built);`, ligne 329)
— **et l'horloge n'est restaurée au temps réel du geste qu'APRÈS cet appel**
(`vi.setSystemTime(new Date(k.geste.uhr));`, ligne 332).

`panneMelden` lit `heuteIso()` (l'horloge courante, repository.js:1276)
pour savoir quel mois protéger ; `konditionSetzen`, sans mois nommé, lit
`laufenderMonat()` (buero.js:143) — la MÊME horloge ambiante. Au moment de
l'appel, l'horloge vaut donc le mois SUIVANT celui qui vient d'être fermé,
un mois qui, lui, n'a jamais été clos : le lecteur de verrou répond
honnêtement « non, CE mois-ci (le suivant) n'est pas fermé », et la porte
laisse passer l'écriture — sur un geste dont l'horodatage affiché (`k.geste.
uhr`, 2026-12-03) appartient pourtant bien au mois clos.

## Les deux portes sont innocentes ; portée du défaut au-delà des deux

Aucune des deux ne lit mal son verrou : l'essai ② le prouve, à l'horloge du
geste restaurée, chacune refuse avec le motif attendu par l'oracle, mot pour
mot. **Toute porte CLOSED MONTH qui lit la date ambiante (`new Date()`/
`heuteIso()`) plutôt qu'un champ de date explicite fourni par le geste subit
la même séquence** — les deux survivants de K3 ne sont vraisemblablement
pas les deux seules portes de cette forme dans le registre ; ce n'est
qu'une conjecture, non vérifiée ici (vérifier demanderait de balayer
`gate-sweep.json` pour toute porte CLOSED MONTH dont le code ne reçoit
aucun champ de date dans `k.built`, hors du périmètre confié).

## Ce n'est pas mon lot non plus : `pruefer.mjs` appartient à K2

Je nomme, je ne corrige pas — même posture que K3. `pruefer.mjs` est
l'outil du banc (lot K2, dernier geste `28647e3ec`), pas un module applicatif
de mon périmètre ; le toucher a un rayon qui dépasse les deux cas mesurés
ici (tout autre essai CLOSED MONTH du registre rejoue la même séquence). La
correction proposée, à décider par qui porte ce lot : restaurer l'horloge
(ligne 332) AVANT l'appel de la porte (ligne 329), pas après — l'essai
`④` de mon banc témoin montre que le lecteur de verrou juge juste dès que
la bonne question lui est posée.

## Conséquence pour le registre des 859

Les deux lignes ne sont pas un défaut d'application à corriger dans
`fuhrpark`/`lohn` : elles sont un faux rouge du banc (l'écriture mesurée est
réelle, mais provoquée par une question posée au mauvais moment, pas par une
porte sans garde). Aucune entrée `klasse A` n'est ajoutée à `BEFUNDE.jsonl`
pour ces deux cas : il n'y a rien à corriger côté application, et le
consigner comme défaut applicatif biaiserait le compte.
