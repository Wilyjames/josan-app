# planung:kasten_fluss_1121

- **Clé** : `app_config.read_from["planung:kasten_fluss_1121"]` — allumée : `"an"` (`schalterAn(K) === true`, dans un try). Absente ou toute autre valeur : AUS.
- **Lecteur** : `src/modules/einsatzsteuerung/kastenFluss1121.js` (`kastenFlussAn`, `kastenFlussStattSprung`), appelé par `src/legacy/App.jsx` (`scrollDetail`) ; à l'ouverture, `<html data-kasten-fluss>` ; règles `src/styles.js` (`[data-kasten-fluss] .k2-detail`). Le `div.k2-detail` d'App.jsx n'est pas touché.
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-r70-kasten-fluss-1121`, n°70 RÉÉCRIRE réduit, DECISION-E2-a). Aucune migration, aucune écriture.

## AUS (défaut)
Aujourd'hui, octet pour octet : à l'ouverture d'un Kasten du Wochenplan, la page saute dessus (scrollIntoView) ; aucun attribut posé (un attribut resté d'une session AN est retiré à la prochaine ouverture).

## AN
- Fenêtre ≥ 621 px de large et ≥ 600 px de haut : le Kasten ouvert reste **collé en bas** de la fenêtre (sticky), défile dedans, hauteur `--wm-kasten-hoch` (48vh), coin du J libre (`--wm-j-raum`).
- Fenêtre ≥ 621 px de large et < 600 px de haut : le Kasten est une **feuille fixe** en bas (`--wm-kasten-niedrig`, 40vh).
- La page **ne saute plus** au Kasten ; si le Kasten collé couvre la carte tapée, la page monte juste ce qu'il faut.
- Téléphone (≤ 620 px) : rien ne change (la feuille fixe de la prod).

## Ce qui ne change pas
La poignée de la mosaïque (mosaicH ; masquée en prod par `plan:wochenplan_ohne_griff`), le contenu du Kasten, les gestes, les écritures.

## Preuve
`src/__tests__/m8-nuit-1121/r70-kasten-fluss.test.js` (navigateur ; AN 1440×900, 1024×768, 1024×560 : la carte tapée entière à l'écran, non couverte, le haut du Kasten à l'écran ; téléphone inchangé ; 6 témoins AUS ; la poignée ; morsure `BANC_MORSURE=1`).

## Retour arrière
Retirer la valeur.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „plan“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5724` (`view==="plan"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
