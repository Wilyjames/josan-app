# Temps ④ — **CORRECTION de mon propre verdict : VERT, pas ROUGE**

> **Ce document corrige `05-TEMPS4-GESTE.md`.** Le ROUGE que j'y ai publié
> était **un artefact de ma mesure**, pas un fait de l'application. Je l'ai
> poussé ; je le corrige ici, avec la preuve.

## 1. Ce qui s'est passé

Le geste S013 **réussit et persiste**. Il met seulement **beaucoup plus
longtemps** que ce que les mesures attendaient :

| Passe | Attente après Speichern | Conclusion tirée |
|---|---|---|
| Relevé du 24.10 | **1,5 s** | « aucun toast, zéro requête » → ÉCART |
| Ma passe ④, premier jet | **4 s**, puis rechargement | **ROUGE** (faux) |
| Sonde du 25.10, échantillonnée à 100 s | toast à **~20 s**, ligne à **~31 s** | le geste **aboutit** |
| Passe ④ refaite, on attend le FAIT | **111 s** | **VERT** |

Mesure finale, `p-rolle-verwaltung`, build `index-BpVJWF4F.js` :

```
docs_avant                      : 1
attente_s                       : 111
toast                           : ✓ Dokument gespeichert
ligne_visible_apres_clic        : true
docs_apres                      : 2
persiste_apres_rechargement     : TRUE
```

Et surtout, le journal réseau **avec la clef** :

```
PATCH /rest/v1/app_state   clef = state:verwaltung    -> 200
```

**L'écriture métier part, et elle réussit.** Les clefs vues pendant le geste
incluent désormais `state:verwaltung` **et** `state:personalakte` — les deux
que `dokumentSpeichern` écrit.

Le `docs_avant: 1` est lui-même une preuve de persistance : c'est le document
créé par la sonde, **dans une session précédente, fermée depuis** — il a
survécu à la fermeture du navigateur et à une reconnexion.

## 2. Mon erreur, nommée

J'ai attendu **4 secondes** après Speichern, puis **rechargé la page** — ce
qui abandonne l'écriture en vol. J'ai ensuite lu « 0 document » et conclu
ROUGE. Deux fautes de méthode, la même au fond : **j'ai mesuré une durée que
j'avais devinée au lieu d'attendre le fait**, sur un geste dont je venais
justement de mesurer qu'il ne dit rien pendant qu'il travaille.

Le signe était pourtant déjà dans ma propre sonde : après le clic, le bouton
Speichern **passait à désactivé** et le formulaire **restait ouvert**. Un
bouton qui se désactive, c'est un geste qui a DÉMARRÉ. Je l'ai noté sans en
tirer la conséquence, et j'ai publié le ROUGE.

## 3. Ce que cela change pour le dossier de l'écart

C'est la partie qui compte, et elle vaut pour tout le banc.

**Le défaut tel qu'il est enregistré — « l'écriture ne part jamais, zéro
requête réseau » — n'est pas reproductible.** Ce qui est réel, c'est une
**latence extrême et très variable** de l'écriture Verwaltung : **~20 s dans
un cas, 111 s dans l'autre**. Toute mesure qui attend 1,5 s ou 4 s lit cette
latence comme un échec silencieux — sans toast (il n'est pas encore venu),
sans ligne (elle n'est pas encore là), sans requête (elle n'est pas encore
partie).

Cela n'efface pas l'écart : **une saisie qui met une à deux minutes à se
tenir, sans rien dire à l'écran pendant ce temps, est un vrai défaut** — pour
la personne devant l'écran, c'est indiscernable d'une perte. Mais ce n'est
**pas** le défaut qui avait été écrit, et la différence commande la suite :
il faut chercher **pourquoi l'écriture est si lente**, pas pourquoi elle ne
part pas.

Piste mesurée, non conclue : pendant le geste, la console crache en rafale
des collisions et des renvois sur `state:eventlog`,
`state:eventlog_archiv_tag_*`, `state:notifv2`
(« Kollision beim Nachsenden — wartet auf Bestaetigung »,
« Keine Spur moeglich — Zusammenfuehrung bleibt in der Warteschlange »).
`sSeriell` sérialise **par clef** et `mitWiederholung` réessaie les
collisions avec attente : un geste qui écrit aussi le Verlauf et les cloches
peut se retrouver derrière cette file. **C'est une piste, pas une cause.**

## 4. Et mon correctif, alors ?

À dire franchement : **je ne peux pas prétendre que mon correctif a débloqué
ceci.** Aucune mesure d'avant n'a jamais attendu assez longtemps pour savoir
si le geste aboutissait déjà sans lui. Le correctif ferme un trou réel et
prouvé au banc (une lecture sans réponse garait la file d'une clef pour
toujours), et il reste bon à ce titre — mais **il ne faut pas le présenter
comme le correctif de cet écart-ci.** Le dossier
`fix/ABW-S013-S017-S019-S020-PERSISTANCE-CORRECTIF.md` est amendé en ce sens.

## 5. Une trace que j'ai laissée, et qu'il faut savoir

Mes passes ont joué le geste **pour de vrai**, plusieurs fois. M01 porte
maintenant **2 documents** « Prüfungsschein 150 SA Sakra » (un de la sonde,
un de la passe finale) là où la source n'en prescrit qu'un. C'est un
**doublon d'exercice créé par ma mesure**, sur staging. Je le signale plutôt
que de le laisser traîner : il se retire par le geste prévu (retrait motivé →
Papierkorb, S022). Je ne l'ai pas retiré de moi-même — c'est une écriture de
plus, et la coordination doit pouvoir décider.

## 6. Preuves

`evidence/temps4-geste-25-10/mesure.json` (passe finale : `attente_s`, le
toast, la PATCH `state:verwaltung` → 200, persistance après rechargement) et
ses captures ; `evidence/temps4-sonde/sonde.json` (la chronique à 2, 5, 10,
20, 31 … 100 s qui montre le toast arriver à ~20 s).
Scripts : `scripts/sim5/kw45-temps4-geste-25-10.mjs`,
`scripts/sim5/_temps4-sonde-ou-meurt-le-geste.mjs`.
