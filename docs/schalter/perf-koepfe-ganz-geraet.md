# `perf:koepfe_ganz_geraet` — la liste entière des documents gardée sur l'appareil sert au démarrage

* **Clé CLIENT**, lue par `perfSchalterAn()` dans `src/lib/dokument/kopfStand.js`. Fiche seule (comme les autres clés `perf:`).
* **AUS par défaut** = le comportement d'aujourd'hui : chaque démarrage à froid rappelle la porte des têtes.
* Lot lenteur-1118 (M3.lent, 18.11.2026). Sous clé à la demande de M3 : c'est un sujet de droits.

## Ce qui se passait
Quand le serveur répond la liste entière sans zug (`ganz = true, zug = null`, le cas de la prod), rien n'était gardé :
chaque démarrage retéléchargeait la liste (2,2 Mo en prod, mesure M6).

## Allumée ("an")
Au démarrage, l'app lit la tête de la ligne `state:dokumente` (version + heure, quelques octets). Même version ET même
heure que la copie de l'appareil → la copie sert, la porte n'est pas appelée. Sinon la porte, comme avant.

## Droits
* La tête est un `select` sur `app_state` sous la policy `app_state_lesen` (= `app_state_lesbar`), la MÊME règle que la porte
  (`dokumente_kopf_liste`, migration 20261103171000). La porte ne filtre pas la liste par personne.
* Droit de lecture retiré → la tête ne se lit plus → la copie n'est pas servie (banc ⑤).
* La copie est par compte (banc ⑥), vidée à la sortie et au changement de compte (`kopfBasisVergessen`, AuthGate ; banc ⑦),
  et ne sert plus après trois jours (banc ⑧).
* NON prouvé sur une vraie base : le lien « droit retiré → tête illisible » est lu dans les migrations, le banc simule la tête.
  À vérifier par R9 au staging avant d'allumer.

## Éteinte
La copie est encore écrite sur l'appareil (même nature que la base déjà gardée par `kopfBasisGeraet`), mais jamais lue.

## Retour en arrière
Retirer la valeur : la carte se relit toutes les 5 minutes, sans redéploiement.

## Banc
`src/__tests__/lenteur-1118/koepfe-ganz-geraet.test.js` (11 cas).

## Correction hf-lenteur-2-7 (19.11.2026, remarque CTRL 0epc / M3 xzqt)
Clé AUS : `kopfStand.js` n'ecrit PLUS la copie entière des têtes sur l'appareil (les deux appels `kopfGanzMerken`, chemin delta sans zug et porte EXT-17, passent par `ganzGeraetAn()`). AUS = exactement la prod d'avant le lot 6 : ni lecture ni écriture de la copie. Bancs ⑫ et ⑬.
