# Les avis sans destinataire · ce qu'un adaptateur ferme, et ce qu'il ne fermera pas

> Socle `12d5b06e7`, tête `42f13173f`. Monde : `SCHNAPPSCHUSS-BANC-2026-11-30.json`,
> remis avant chaque geste. Réponse à D1 (`l4c-d1`, `2965e9032`), lu avant d'agir
> comme la coordination le demandait.

D1 a tracé l'origine des cris et sa mesure tient : **zéro cri ne vient du code de
l'app**, les sites sont `banc/sandkasten.mjs:78` et `banc/tore.mjs:209`, donc
chez moi. Sa conclusion, en revanche, ne tient plus sur cette tête, **dans ses
deux moitiés**.

## ① La moitié bien formée est DÉJÀ fermée — par le correctif ⑥, pas par un adaptateur

D1 écrit : « `aufrufer.mjs` n'a AUCUN adaptateur pour `notificationsRepository`,
donc `argumenteBauen` passe l'enveloppe fusionnée comme PREMIER argument ». Le
grep est juste ; **la conséquence ne l'est plus**. Le correctif ⑥
(`einzelArgument`) fait exactement le travail d'un adaptateur quand la porte
déclare UN paramètre et que le geste le nomme — et `sende(n)`, `sendeAlle(liste)`,
`zurueckziehen(id)`, `markAlleGelesen(who)` sont toutes de cette forme.

Rejoué par le constructeur, geste par geste :

```
sende            {n} · {n,basis} · {n,_zweitesOnglet}   → modus=einzig   arg[0] = l'avis, avec son « an »
sendeAlle        {liste} · {liste,basis}                → modus=einzig   arg[0] = le tableau d'avis
zurueckziehen    {id}                                   → modus=einzig
zurueckziehenAlle{ids}                                  → modus=einzig
markAlleGelesen  {who}                                  → modus=einzig
```

Sur les 21 gestes de `sende`/`sendeAlle` : **10 déposent des avis TOUS adressés**,
1 est un sondage muet (il ne porte que la clef de mesure `basis`).

**Un adaptateur n'y ajouterait rien.** Il est déjà là, sous un autre nom.

## ② La moitié qui reste ne se ferme par AUCUN adaptateur — et elle vaut 5, pas 3

Cinq gestes déposent **cinq** objets sans `an`. Les voici, tous les cinq, avec
leur eingabe :

```
2026-11-26|verwaltung|ohne-s3|verwaltungRepository.dokumentAblaufMelden#kontrolle
    {mitarbeiter, now}
2026-11-27|master|funktion|master-backup-herunterladen#v3
    {datum, mitarbeiter, baustelle, anr, schicht, text}
2026-11-29|verwaltung|ohne-s3|datencenterRepository.unterlageAnfordern#kontrolle
    {dok, akteur, drole, notiz}
2026-11-30|lohn|ohne-s3|lohnRepository.nachweisErzeugt#kontrolle
    {monat, mitarbeiterId, name, bereich, datei, akteur}
2026-12-03|mitarbeiter|ohne-s3|kraftstoffRepository.tuevAbweisen#kontrolle
    {fahrzeugId, name, betragVorschlag, maId}
```

Lisez les identifiants : **aucun de ces cinq gestes n'est un geste d'avis.**
Chacun nomme `notificationsRepository.sende` dans son champ `tor` tout en portant
l'eingabe d'une **autre porte** — celle de son propre geste. Quatre des cinq sont
des contrôles `ohne-s3` : **ce n'est pas cinq accidents, c'est une règle du
générateur de contrôles**, qui donne à la porte d'avis l'eingabe du geste au lieu
de l'avis que le geste produit.

Un adaptateur devrait **inventer l'avis** : son `id`, son `an`, son `typ`. Rien
dans `{fahrzeugId, name, betragVorschlag, maId}` ne dit à qui la cloche sonne.
C'est la même ligne qu'aux lectures écartées et qu'à l'effectif de
`dokumentAblaufMelden` : **le banc ne décide pas ce que le geste a voulu dire.**

Le correctif appartient au **générateur de contrôles** (l'essai `ohne-s3`), pas à
`aufrufer.mjs`.

## ③ Le piège que la coordination avait nommé, et qui est réel

Elle prévenait : « la troisième entrée fautive n'a même pas de `n`, elle porte la
PROSE *{les quinze Mitarbeiter des Stammdaten, m01 à m15}* — l'adaptateur ne la
réparera pas. » **C'est exact, et il faut voir pourquoi mon adaptateur du jour ne
la touche pas** : je viens d'écrire un adaptateur pour
`verwaltungRepository.dokumentAblaufMelden`, et cette entrée-là vient du contrôle
`ohne-s3` du MÊME geste — mais ce contrôle presse
`notificationsRepository.sende`, **pas** `dokumentAblaufMelden`. Mon adaptateur ne
s'applique donc pas, et le cri reste. Une porte réparée ne répare pas l'essai qui
en presse une autre.

## ④ Le chiffre, et ce qu'il compte

- **5 objets** sans destinataire déposés, par **5 gestes**, sur cette tête.
- Les **3 602** cris de `sandkasten.mjs:78` sont des **LIGNES**, pas des objets :
  la boîte est reposée à chaque geste, et les mêmes objets crient à chaque remise.
  Le chiffre à suivre est **5**, pas 3 602 ; le 3 602 descendra avec lui.
- D1 comptait **3** entrées sans `an` sur 279. J'en mesure **5** sur cette tête,
  et je donne leurs cinq identifiants pour qu'on puisse me contredire geste par
  geste plutôt que total contre total.

## ⑤ Ce que je ne pose pas, parce que c'est une décision

D1 pose la bonne question et ne la tranche pas : `sende` **crie mais n'écarte
pas** — `pruefeEmpfaenger` avertit puis `return`, et un objet qui n'est pas un
avis est **écrit dans la boîte avec un id fabriqué** (`nx-1792053761754-mqzxls`
et ses quatre frères, relevés ci-dessus). La maison a tranché « ne pas DEVINER
l'adresse » ; elle n'a pas tranché « ranger ». Je ne pose rien là non plus : ce
n'est pas mon lot, et c'est une décision, pas un correctif.
