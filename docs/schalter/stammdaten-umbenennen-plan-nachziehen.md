# stammdaten:umbenennen_plan_nachziehen

- **Clé** : `stammdaten:umbenennen_plan_nachziehen` (carte `app_config.read_from`) — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : éteinte.
- **Lecteurs** : `src/lib/bugs947/umbenennenPlanNachziehen.js` (`planNachServer`), appelé par `src/legacy/App.jsx:3050` (`mitarbeiterUmbenennen`).
- **État à la livraison** : AUS (clé neuve, 18.11.2026, M6.DIAG, après la R9 P90 au staging).

## Constat (R9 staging aca7, 18.11)
« R9 Testperson » est placée en KW48, le plan lui est envoyé, puis on la renomme en Verwaltung. Après rechargement,
`plan:week:23.11-29.11.26` porte l'ancien nom 2 fois et le nouveau 0 fois. Aucun toast.
La fonction a le même md5 au staging et en prod : le défaut est déjà en prod.

## Cause
- La RPC `mitarbeiter_umbenennen` (r33, `20261029110100`, l.40) le dit : « le plan (plan:*) reste au client ».
- Depuis P019-F1b (lot C, 11.11), quand le serveur répond, la cascade du client (`imClient`, qui seule renomme le plan)
  ne part plus. C'était pour éviter les 25 refus « Einsatztabelle » d'un profil Verwaltung sans droit sur le plan.

## Ce qu'elle change
- **Éteinte** : comme avant (rien après la réponse du serveur).
- **Allumée**, APRÈS la réponse du serveur (jamais avant) :
  - La session a le droit d'écrire le plan : les semaines chargées que désigne `umbenennenPlan` sont renommées par la
    porte ordinaire (`updateWeek` + `wocheUmbenennen`, comme le repli `imClient`).
  - La session n'a pas ce droit (Verwaltung) : rien n'est écrit (pas de refus en série), et un toast le dit :
    « Der Wochenplan trägt noch den alten Namen. Bitte von der Disposition (Recht auf den Plan) nachziehen lassen. »
- Limite (la même qu'`imClient`) : seules les semaines chargées dans l'onglet sont renommées.

## Les deux autres faits de la R9 : VOULUS, figés par un banc (pas de limite cachée)
Mesurés sur la RPC réelle, toutes les migrations, avec `mae:client` = « an » comme au staging et en prod :
`src/__tests__/umbenennen-plan-1118/umbenennen-rpc-wa-wa-ohne-pglite.test.js`.
- **(b) `state:wa` porte l'ancienne ET la nouvelle clé** : la RPC COPIE, elle ne déplace pas. C'est voulu
  (r33 `20261029110100` : « les cartes à clef de nom sont RECOPIÉES sous la clef neuve ; l'ancienne reste »).
  Même heure sous les deux noms. Le lecteur cherche par le nom courant : sous le nom neuf, l'envoi se lit.
- **(c) `state:wa_ohne` garde l'ancienne clé seule** : c'est voulu (`20261113432951`, « rien à emporter = rien à écrire »).
  La valeur `""` (celle du staging) veut dire « aucune cellule orpheline », donc il n'y a rien à déplacer.
  Le lecteur (`planSenden.js` `waZelleGesendet`) prend une clé absente comme `""` : la cellule se lit « envoyée ».
  Avec une VRAIE orpheline, la RPC la déplace sous le nom neuf (banc, cas c').
- Cette clé ne touche ni (b) ni (c) : aucune migration n'est nécessaire.

## Preuve
`src/__tests__/umbenennen-plan-1118/umbenennen-plan-nachziehen.test.js` (le plan, la clé) ;
`src/__tests__/umbenennen-plan-1118/umbenennen-rpc-wa-wa-ohne-pglite.test.js` ((b) et (c), la RPC).

## Allumage
AUS à la livraison. Elle ne s'allume qu'après un R9 au staging avec la personne de test (« R9 Testperson »), avec un
compte qui a le droit sur le plan PUIS avec un compte Verwaltung.

## Retour arrière
Retirer la clé de `read_from` : effet à la relecture de la carte (5 minutes).
