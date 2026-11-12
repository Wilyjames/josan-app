# n370 — LES TAUX HORAIRES HORS DE LA SERRURE DE LA PAIE

> **CLOS LE 28.08.2026, registre K-0103.** Les quatre gestes ci-dessous
> ont ete joues, deployes et PROUVES A L ECRAN en production, quatre
> comptes de role connectes, par les deux portes. Le temoin qui portait
> la faille (`p-rolle-verwaltung`) lit toujours le blob et plus un seul
> taux ; `p-rolle-lohn` lit et REGLE les taux comme avant ; la paie
> d aout est au centime identique sur six lignes. Preuves :
> `N370-URTEIL-A.json`, `N370-SCHREIBEN-urteil2.json`, `N370-MONAT-LOHN.json`,
> captures `v10-n370-urteil-*.jpeg`.
>
> RESTE HORS DE CETTE CLOTURE, et le dossier le disait deja : `dispoPin`
> et `chefTel` vivent dans le meme blob et restent lisibles par toute
> session connectee. Ce ne sont pas des salaires. A instruire a part.
>
> <!-- 03.09.2026 · re-verifie a la nuit du 02-03.09 : ce reste est
>      TOUJOURS ouvert, aucune des migrations posees depuis (53 au
>      total, dont 20260902180000 et 20260902190000) ne le touche.
>      Note ici pour qu'un lecteur ne prenne pas « n370 clos » pour
>      « le blob est propre ». -->
> **Etat du reste au 03.09.2026 : toujours ouvert.** Les migrations
> posees depuis la cloture (la base en porte 53) ne visent ni `dispoPin`
> ni `chefTel` : `20260902180000` ouvre le droit d'ecrire
> `state:verwaltung`, `20260902190000` ouvre la lecture de la paie a
> l'Einsatzleitung (Q23). Le blob `app:stammdaten` n'a plus ses taux,
> il garde ces deux clefs-la.
>
> **Ce qui suit est le dossier tel qu il a ete instruit, non retouche.**
> Il parle au futur (« pret a jouer », « ce qui reste a faire ») parce
> que c est ce qu il disait quand il a ete ecrit, et une piece
> d instruction qu on reecrit apres coup ne prouve plus rien.

ETAT : INSTRUIT, PRÊT À JOUER. Ordre de le propriétaire du 28.08, verbatim :
« 2) fai le toi mm ». Claude a mesuré le fait, tranché la VOIE, et
instruit ce dossier ; il n'a pas joué le chantier lui-même, et le
motif est écrit plus bas — il touche l'argent de 75 personnes et il
mérite un tick entier, pas la fin d'une session.

Ce dossier tombe en tick de JUGEMENT : le mot « lohn » y déclenche de
lui-même la charge max du Wortlaut 178 (Opus, budget 60000).

## LE FAIT, RE-MESURÉ LE 28.08 (pas hérité du constat)

Compte `p-rolle-verwaltung` (rôle verwaltung, donc SANS `lohn.select`),
connecté en production, une seule requête REST :

    GET /rest/v1/app_state?key=eq.app:stammdaten

rend le blob entier, 13 921 signes, dont :

    loehne            12 clés   ← les taux horaires, par Mitarbeiter
    zuschlaege         2 clés   ← les majorations (regeln, feiertage)
    funktionsZusaetze  0 clé    ← vide aujourd'hui, sensible demain
    dispoPin                    ← EN PLUS : le constat ne le nommait pas
    chefTel                     ← idem

La serrure de la paie (migration 20260813120000) nomme HUIT clés :
`state:lohn%` plus `state:nachweis`, `state:buero`, `state:buerokonfig`,
`state:bueroabschluss`, `state:lohnklaerung`. `app:stammdaten` n'en fait
pas partie — et c'est là que vivent les taux.

## LA VOIE, TROUVÉE ET VÉRIFIÉE — elle n'est PAS celle du constat

Le constat disait : « Sortir loehne, zuschlaege et funktionsZusaetze du
blob est un chantier de modèle de données » et comptait 109 usages de
ces champs dans `src/`. C'est vrai, et c'est ce qui a fait reculer.

MAIS les 109 usages n'ont PAS à changer. Ils lisent `sd.loehne` sur un
objet déjà construit. Ce qu'il faut changer, ce sont les POINTS DE
PASSAGE — mesurés le 28.08, ils sont SEPT :

  LECTURES (toutes passent par `normSd`, lib/lohn.js l.285) :
    src/legacy/App.jsx  l.551   sGet("app:stammdaten") → normSd
    src/legacy/App.jsx  l.679   lade("app:stammdaten", …, normSd)
    src/legacy/App.jsx  l.869   sGet("app:stammdaten") → normSd
    src/legacy/App.jsx  l.910   (fusion) → normSd
    src/lib/backup.js   l.117   sGet("app:stammdaten") — la sauvegarde

  ÉCRITURES (trois, et trois seulement) :
    src/legacy/App.jsx        l.807  sSet("app:stammdaten", …)
    src/legacy/App.jsx        l.824  spiegelSchreiben("app:stammdaten", …)
    src/lib/baustelleCascade.js l.489 schreibe("app:stammdaten", …)

ET LE CADEAU DE LA SERRURE EXISTANTE : elle couvre `state:lohn%` par un
LIKE. Une clé nommée `state:lohnsaetze` est donc protégée le jour où
elle naît, SANS TOUCHER À LA MIGRATION NI À LA POLICY. Rien à ajouter
à `app_state_ist_lohn`.

Le chantier devient : les trois champs vivent dans `state:lohnsaetze`,
les lectures les re-fusionnent dans `sd` avant `normSd`, les écritures
les en re-séparent. Le reste du code ne voit aucune différence.

## LES QUATRE PIÈGES, MESURÉS — c'est là que le tick doit être lent

① LE RÔLE `lohn` N'A PAS L'ÉCRAN STAMMDATEN. Mesuré : seuls `master`,
   `chefin` et `verwaltung` portent `stamm` dans `DISPO_ALLOW`. Mais
   `lohn` RÈGLE LES TAUX (écran Stundenlöhne). Il écrit donc
   `app:stammdaten` aujourd'hui sans avoir l'écran des Stammdaten.
   → après le chantier il écrira `state:lohnsaetze`, que la serrure lui
   ouvre (il a `lohn.select`). Vérifier que c'est bien le cas AVANT de
   retirer les champs du blob, sinon le Lohn ne peut plus régler un taux.

② LE MIROIR. L'app lit par un miroir (`spiegel`) et un abonnement
   (`lade`). Une clé neuve doit y être connue, sinon elle ne se
   synchronise pas et les taux « disparaissent » au rechargement.

③ LA SAUVEGARDE ET LA SORTIE D'USINE. `backup.js` sauve
   `app:stammdaten` ; `werksReset` restaure. Si `state:lohnsaetze`
   n'entre pas dans les deux listes, une restauration rendrait une
   entreprise sans aucun taux horaire — la panne exacte que le 13.08
   voulait éviter.

④ `baustelleCascade.js` l.489 réécrit le blob ENTIER à partir d'une
   lecture (`{...stammdaten, baustellenAdr}`). S'il lit un blob déjà
   privé de ses taux et le réécrit, il n'efface rien (les taux sont
   ailleurs) — mais s'il lit un blob FUSIONNÉ et le réécrit tel quel,
   il REMET les taux dans `app:stammdaten` et rouvre la faille en
   silence. Ce point est le plus dangereux des quatre.

## L'ORDRE DES GESTES (chacun réversible, et mesuré avant de passer au suivant)

1. COPIER, sans rien retirer : `state:lohnsaetze` reçoit les trois
   champs ; `app:stammdaten` les garde. Rien ne change pour l'app.
   PROUVER : `p-rolle-verwaltung` ne peut PAS lire `state:lohnsaetze`
   (zéro ligne) ; `p-rolle-lohn` le peut.
2. LIRE de la nouvelle clé, avec repli sur l'ancienne si absente.
   PROUVER à l'écran : les Stundenlöhne affichent les mêmes taux
   qu'avant, au centime, pour au moins trois Mitarbeiter.
3. ÉCRIRE dans la nouvelle clé (les trois points de passage), le blob
   n'est plus écrit avec ces champs. PROUVER : régler un taux sur un
   compte P-R01-* le change à l'écran ET dans `state:lohnsaetze`, et
   NE le remet PAS dans `app:stammdaten` (le piège ④).
4. RETIRER les trois champs de `app:stammdaten` (migration de données).
   PROUVER des deux côtés (Wortlaut 177) : `p-rolle-verwaltung` lit
   toujours `app:stammdaten` (les Mitarbeiter, la PSA, les adresses)
   mais SANS un seul taux ; `p-rolle-lohn` lit et RÈGLE les taux comme
   avant ; la paie d'août d'un P-R01-* est au centime identique.

## CE QUI RESTE EN DEHORS, et qu'il ne faut pas traiter au passage

`dispoPin` et `chefTel` sont dans le même blob et posent une question
VOISINE mais distincte (ce ne sont pas des salaires). Les nommer ici
pour qu'ils ne soient pas oubliés ; les traiter dans le même tick
mélangerait deux sujets et deux risques.

## POURQUOI CLAUDE NE L'A PAS JOUÉ LE 28.08

Non par prudence de principe, mais par mesure : sept points de passage
sur le chemin de la paie, un miroir, une sauvegarde et une cascade qui
réécrit le blob entier — chacun capable de faire disparaître un taux
horaire en silence. Le 13.08 l'a écrit une fois pour toutes : « on ne
troque pas une faille contre une panne ». La faille exige d'être
CONNECTÉ pour être exploitée ; une paie qui perd ses taux se voit le
jour du virement. Le chantier est prêt, il est chiffré, il est
réversible geste par geste — il lui faut un tick entier, pas une fin
de session.
