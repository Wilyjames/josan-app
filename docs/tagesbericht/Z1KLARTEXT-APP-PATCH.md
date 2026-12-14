# Z1KLARTEXT — App.jsx, 1 ligne (13.12, J2 : l'erreur d'un Antrag se dit en allemand clair)

Fichier sous arbitrage : **changement minimal**, une ligne existante, aucune ligne neuve (App.jsx garde 22520 lignes ;
les numéros des autres couches ne bougent pas). Couche posée **après Z1MACHAT**, sur une ligne qu'aucune autre couche ne
touche. L'extrait « après » ne contient pas l'« avant » (_patchStand.js).

Aucune clé. Le `catch` de `submit` (Urlaub / Krank / Anträge du Mitarbeiter) rendait `err.message` tel quel à la feuille
(`{ ok, fehler }`), qui l'affiche sous le formulaire : un « TypeError: Failed to fetch » ou un code serveur pouvait
apparaître mot pour mot. Le toast, lui, passait déjà par `toastText` (fehlerKlartext). Désormais le texte montré est
`tt(fehlerKlartext(err))` (lib/fehlerKlartext.js, déjà importé ligne 35), pour le toast ET pour la feuille.
Un texte allemand inconnu reste tel quel ; aucune écriture, aucun calcul de paie ne change.

## Ligne 19765

Avant (extrait, mot pour mot) :

```js
}catch(err){toast(err.message,"err");return{ok:geschrieben,fehler:err.message};}};
```

Après :

```js
}catch(err){const fk=tt(fehlerKlartext(err));toast(fk,"err");return{ok:geschrieben,fehler:fk};}};
```

Banc : src/__tests__/q8-ma-app-1213/ma-klartext-catch.test.js ; chaîne : app-kopplung, erfassungs-stand,
tb-ersatz-bericht-tag.
