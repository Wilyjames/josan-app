# `perf:smart_ruhe_lesen_1119` — au repos, le compte SMART se lit au lieu de se réécrire

* **Clé CLIENT**, lue par `schalterAn()` dans `src/modules/smart/auftragRepository.js` (`kontoSpeicher`, option `ruheLesen`).
* **AUS par défaut** (absente, autre valeur, carte illisible) = le comportement d'aujourd'hui : chaque passage de
  `laden()` (espacé de 60 s par onglet ouvert) réécrit les deux listes du compte SMART, même inchangées.
* Lot 5 de lenteur-1118 (M3.lent, 18.11.2026, CONFORME CTRL 0epc). Livré sans clé ; mis derrière cette clé au
  hotfix hf-lenteur-2-7 (19.11.2026), comme l'exige la règle « un comportement neuf passe par un interrupteur ».

## Allumée ("an")
Si rien n'a changé sur l'appareil depuis le dernier passage (la liste locale est celle alignée au passage précédent),
le compte est LU (`smart_konto_lesen`) au lieu d'être RÉÉCRIT. Le `stand` du compte ne monte plus pour rien.

## Ce qui ne change pas
* une saisie sur l'appareil part au compte tout de suite (écriture) ;
* un changement fait sur un autre appareil arrive au rechargement suivant, par la lecture ;
* le premier passage et les reprises après conflit lisent toujours le compte ;
* le changement de compte remet tout à zéro.

## Retour en arrière
Retirer la valeur : la carte se relit toutes les 5 minutes, sans redéploiement.

## Banc
`src/__tests__/lenteur-1118/smart-konto-liest-statt-schreibt.test.js` : ⓪ AUS = réécriture comme avant, ⓪b carte
illisible = AUS, ⓪c nom de la clé, ①–③ sous AN (repos lu, saisie écrite, autre appareil lu).

## Allumage
R9 staging 390/1280 (écran SMART) + vitesse AN/AUS, une minute pleine, carte attendue CMP IDENTIQUE.
