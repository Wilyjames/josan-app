# Tagesbericht · M9 herkunft-mehrprofil — le compte passé à « Mein Tagesbericht » (un remplacement dans la ligne 6127)

**Le 403 de `tagesbericht_herkunft_lesen` pour un compte à plusieurs profils.** Le serveur (`tagesbericht_konto`,
migration 20261124210000) juge `sonder.vollzugriff` par `hat_recht_fuer` sur l'UNION de `rollen_von` (`profiles.rolle`
+ `drole` + `droles` ; l'interrupteur `rechte_nur_aktives_profil` est absent) : un compte Büro dont un profil, même
secondaire, est la Leitung reçoit `'leitung'`, puis `42501` de `tagesbericht_vorschlag_konto`. Le front ne jugeait que
le profil ACTIF (`vorschlagFuerProfil`) et montait `HerkunftQuelle` / `useVorschlag` pour rien.
`MeinTagesbericht` reçoit donc le compte et juge par `vorschlagFuerKonto(drole, account)` (schalter.js) : aucun profil
du compte n'est la Leitung. Aucune migration, aucun droit neuf, aucune requête de plus.

Sans la prop (patch non posé, ou bancs) : la porte d'hier (`vorschlagFuerProfil`). Clé `tagesbericht:vorschlag` AUS :
rien ne change, l'éditeur d'hier aux mêmes octets.

**UN remplacement dans UNE ligne (l. 6127), aucune insertion**, posé sur l'« après » de SIGNALE.
`enteteModell.js`, `AuthGate.jsx`, `roles.js`, `styles.js` : rien.

## Ligne 6127

Avant (extrait, mot pour mot) :

```js
planMontag={week&&week.monday?isoDay(revDate(week.monday)):null}/>}
```

Après :

```js
planMontag={week&&week.monday?isoDay(revDate(week.monday)):null} account={props.account}/>}
```

`props.account` est celui que la même ligne passe déjà à `TagesberichtStand` (`konto={props.account}`). Le reste de la
ligne est mot pour mot.
Contrôle : `TZ=Europe/Berlin npx vitest run --maxWorkers=1 src/modules/tagesbericht/__tests__/vorschlag-profil.test.jsx`.
