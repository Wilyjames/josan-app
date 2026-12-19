# fuhrpark:bedarf_glocke_nur_voll

- **Clé** : `fuhrpark:bedarf_glocke_nur_voll` (carte `app_config.read_from`) — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : éteinte.
- **Lecteur** : `src/modules/fuhrpark/planBedarf.js` (`bedarfGlockeSender`), appelé par `src/modules/fuhrpark/bedarfGlocke.js`.
- **État à la livraison** : AUS (clé neuve, 17.11.2026, M6.DIAG). Ne sert que si `fuhrpark:bedarf_glocke` est allumée.

## Constat
`fuhrpark:bedarf_glocke` allumée en prod le 17.11 à 16:09Z : une salve de 99 cloches `fz_bedarf`. Les ids sont
stables et le serveur ne réécrit pas une cloche identique : pas de 2e salve par redémarrage, appareil ou jour.
MAIS la sentinelle tourne chez tout compte Dispo. Les `fahrzeug_zuordnungen` ne se lisent qu'avec `fuhrpark.select`
et les `fuehrerscheine` qu'avec la vue pleine (`fuhrpark_fs_voll`). Un compte qui voit moins calcule un autre texte
(motif « Führerschein », priorité) ou un autre `soll` : la cloche repart NON LUE, ou est retirée puis ravivée, à
chaque ouverture de l'un puis de l'autre — ping-pong.

## Ce qu'elle change
- **Éteinte** : tout compte envoie et retire, comme avant.
- **Allumée** : seul un compte avec `fuhrpark.select` ET l'un de `fuhrpark.voll_lesen`, `fuhrpark.write`,
  `sonder.fuehrerschein_pflegen` calcule, envoie et retire. Les autres ne touchent plus aux cloches `fz-bedarf:`.
  Les cloches déjà posées restent ; aucun droit ne change.

## Preuve
`src/__tests__/fz-bedarf-sender-1117/fz-bedarf-sender.test.js`.

## Retour arrière
Retirer la clé de `read_from` : effet à la relecture de la carte (5 minutes).

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5557` (`FuhrparkWaechter`).
