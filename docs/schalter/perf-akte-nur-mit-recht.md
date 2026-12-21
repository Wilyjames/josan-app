# `perf:akte_nur_mit_recht` — le démarrage du salarié ne demande plus la Personalakte qu'il n'a pas le droit de lire

* **Clé CLIENT.** Fiche seule : pas dans `docs/schalter/ETAT-CIBLE.json`
  (décision M4, 14.11 11:46Z).
* **AUS par défaut** = le comportement d'aujourd'hui, au bit près : on lit toujours.
* Train 42, item H7 (registre : « démarrage MA ne lit plus la Personalakte sans
  droit »), audit K3 04-13.
* Lue par `perfSchalterAn()` (`src/lib/imLeerlauf.js`), dans
  `src/modules/verwaltung/akteNoetig.js`.

## Ce qui se passait
`kv.uebersicht()` (`src/modules/verwaltung/repository.js`, l.531) lit la Personalakte
à chaque passage, en parallèle du reste. Pour un compte `mitarbeiter`, la base ne rend
rien : la politique juge cette lecture par `personal.akte_lesen` / `personal.select`.
C'est une requête perdue à chaque démarrage.

## Qui pousse la porte
L'**acteur de session**, lu par `src/lib/akteurKarte.js` — la même porte que
`src/lib/torwache.js` (l.67), et sans tirer le journal. C'est son `drole` qui est jugé.

Jamais `hatRecht(nom)` tout court : sans profil, `hatRecht` juge `AKTUELL`, que **rien
dans `src/` ne pose** — il serait donc toujours FAUX et fermerait la lecture à tout le
monde. C'est la règle A2-droits-01 (banc
`src/__tests__/m2-a2-droits/a2-droits-01-adresse-ohne-profil.rouge.test.js`), et c'est
elle qui a fait tomber mon premier dessin : il passait par `rechteProfil()`. Corrigé
avant le rendu ; `src/lib/rechte.js` n'est donc PAS touché du tout.

Les **autres rôles du compte** comptent aussi (`droles`) : le serveur juge sur leur
UNION (A03, `src/lib/verlauf.js` l.198). Un compte à deux rôles ne perd pas sa
Personalakte.

## La règle, allumée : ON NE SAUTE QUE QUAND ON SAIT
`akteNoetig()` rend `false` — donc « ne demande pas » — seulement si tout ceci est vrai
en même temps :
1. les droits sont chargés (`rechteGeladen()`) ;
2. il y a un acteur de session, et il porte un `drole` ;
3. ni `personal.akte_lesen` ni `personal.select`, sous AUCUN de ses rôles
   (`hatRecht(nom, drole)`, la table vivante).

Dans tous les autres cas — démarrage, droits pas encore arrivés, hors session (banc,
semis, rejeu serveur), démonstration, exception de la table — on lit **comme hier**.
Hors session la garde SE TAIT, exactement comme `torwache` rend `null` sans `drole`.
Un doute fait lire. Jamais une donnée perdue pour gagner une requête.

`akteNoetig()` n'écrit aucun droit et n'en invente aucun : il interroge `hatRecht`.

## Écran à vérifier
Démarrage d'un compte `mitarbeiter` (`/ma`) : rien ne doit manquer à l'écran.
Puis un compte qui A le droit (Disposition, Lohn) : la Personalakte doit toujours
compléter la vue — documents et accès médicaux inclus.

## Banc
`src/__tests__/perf-h7-1114/h7-boot-ma-sans-personalakte.test.js`

## La ligne à poser dans `repository.js` (déposée au bus, E54)
`src/modules/verwaltung/repository.js` a déjà un écrivain au train 41 (P43, repris par M5).
Je n'y touche donc PAS : la ligne est déposée dans `travail/M4/lignes/T42/H7.txt` et
l'assembleuse l'applique. Remplacement SEUL, aucune insertion. La voici au Wortlaut,
pour les quatre yeux :

ANCIENNE (fonction `kv.uebersicht()`) :

    const [roh, akte] = await Promise.all([sGet(VERWALTUNG_KEY, null), akteLesen()]); return zusammenfuehren(norm(roh), akte);   // R3.4 Lohn-Perf : les deux lectures ensemble

NOUVELLE :

    const [roh, akte] = await Promise.all([sGet(VERWALTUNG_KEY, null), akteNoetig() ? akteLesen() : null]); return zusammenfuehren(norm(roh), akte);   // R3.4 Lohn-Perf : les deux lectures ensemble · H7 04-13 : la Personalakte seulement si on peut la lire

Et, en tête de fichier, sur la ligne d'import existante de `storage.js` (remplacement
de cette ligne, pas une insertion) :

    import { sGet, sSet, DEMO, dualSchreiben, seriellesRepository, sSeriell } from "../../lib/storage.js"; import { akteNoetig } from "./akteNoetig.js";   // H7 · 04-13

`zusammenfuehren(norm(roh), null)` est le cas que le fichier connaît déjà : `akteLesen()`
rend `null` dès que la Personalakte est hors de portée (commentaire F22b, l.489).
