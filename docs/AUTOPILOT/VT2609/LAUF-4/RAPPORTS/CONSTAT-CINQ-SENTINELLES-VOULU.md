# Constat : cinq des six sentinelles de la coque (B.1) sont VOULU, pas un oubli

M7, 13.10.2026. Réponse à l'étape « est-ce voulu » demandée sur les six
sentinelles sans garde de droit du relevé `RAPPORTS/P3-ECRITURES-SANS-GESTE.md`
(§B.1) : `MaterialWaechter`, `FuhrparkWaechter`, `KraftstoffWaechter`,
`AbwesenheitWaechter`, `UnterkunftWaechter`, `KoordinationWaechter`.

## Ce qui sépare les cinq de la sixième

`KoordinationWaechter` porte en plus un défaut PROPRE (garde sur `ko.laedt`
au lieu de `ko.gelesen` — effaçait des escalades réelles sur une simple
erreur de lecture), corrigé séparément (commit `66caa31e9`, BEFUNDE ligne 116).
Ce constat ne couvre QUE l'axe « droit » (absence de garde de rôle), commun
aux six.

## Les cinq (et KoordinationWaechter sur ce seul axe) : VOULU, preuve centrale

Les six écrivent **exclusivement** via `notificationsRepository` — aucune
n'écrit sa propre donnée métier (inventaire, parc, Kraftstoff, Abwesenheit,
tâches) ; elles ne créent/retirent que des cloches calculées sur de la
donnée lue. La seule surface d'écriture réelle est donc ce repository, et
il porte un gate unique :

1. **Le gate existe et enveloppe chaque écriture.** `src/lib/torwache.js:62-86`
   (`torWache`) + `:93-118` (`mitWache`). `src/modules/notifications/
   repository.js:1530` : `export const notificationsRepository =
   mitWache(_notificationsRepositoryRoh, torWache("meldungen"), { nurLesen:
   [...] })`. `sendeAlle`/`raeumeAuf` ne sont PAS dans `nurLesen` : chaque
   appel lit l'acteur de session (`verlaufAkteur()`), contrôle
   `darfSchreiben("meldungen", drole, …)` AVANT d'écrire.

2. **La matrice ouvre ce domaine à tous les profils, nommément.**
   `src/lib/roles.js:1742` : `meldungen: { label: "Benachrichtigungen",
   standard: ALLE_PROFILE }`, avec son propre commentaire (l.1741) :
   « la cloche : chaque module en envoie une, donc les quatorze ». Une
   décision de politique écrite, pas une case vide.

3. **Posée par un geste daté et nommé.** Commit `1f0173cbe` (23.09.2026,
   le propriétaire) : « Gate Sweep : les 477 portes du dépôt à zéro rouge, sans
   affaiblir une garde », message citant explicitement ce repository
   (« cloches locales branchées sur notificationsRepository.sende »),
   1339 insertions / 1316 suppressions sur `notifications/repository.js`
   pour poser ce gate.

4. **Auditée verte, avec un test qui mord pour de vrai.** `src/diagnose/
   gate-sweep.json` (généré 2026-10-12T23:44:54Z), entrée
   `notificationsRepository.sendeAlle` : `GOOD ACTOR`/`WRONG ACTOR`/
   `LIVE RIGHT REMOVED` tous verts, le dernier adossé à un banc RÉEL :
   `2026-11-30|einsatzleiter|recht-entzogen|notificationsRepository.
   sendeAlle#kontrolle` — qui prouve « un droit retiré en direct est
   attrapé », pas seulement « un contrôle existe ».

5. **Le périmètre « n'importe quel écran » était faux.** Les six ne montent
   QUE dans `<Dispo>` (`src/legacy/App.jsx`, fonction aux lignes 3947-6187 ;
   montages aux lignes 5518, 5521, 5528, 5532, 5541), rendu seulement quand
   `screen==="dispo" && !viewAsMa` (l.3261). Une session Mitarbeiter rend
   `<MA>` (l.3269), un arbre de composants totalement séparé qui ne monte
   AUCUNE de ces six. La population réelle est donc « toute session Dispo
   qui a le cockpit ouvert », exactement celle que `ALLE_PROFILE` a été
   écrit pour couvrir.

## Conclusion

La décision a été prise **une fois**, au niveau du domaine `meldungen`,
pour toutes les cloches de la maison — pas un oubli répété cinq (ou six)
fois. Aucun correctif à poser sur cet axe pour les six sentinelles.

Investigation déléguée (agent en lecture seule, aucun fichier modifié),
vérifiée par M7 avant ce constat.
