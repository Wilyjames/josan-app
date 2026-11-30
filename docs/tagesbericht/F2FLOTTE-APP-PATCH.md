# F2 « Flotte dans le plan » (vague 3, 30.11.2026) — le Befund du Wochenplan reçoit l'ancienne fiche du permis et la flotte (un remplacement dans chacune des lignes 7746 et 7754)

**Constat (ETAT-CIRCUITS §5.8, vérifié sur train53).** `einsatzsteuerung/logic.js#befund` lit `k.fuehrerscheine`
pour l'avertissement « Fahrer mit abgelaufenem Führerschein » (`planung:fahrer_fuehrerschein_warnung_1130`, AN en
prod), mais `planungsKontext` ne fournissait jamais ce champ, et l'appel du plan (`PlanEdit`, `planKontext`) ne le
passait pas : un permis expiré connu seulement de l'ancienne fiche Fuhrpark (`state:fuhrpark.fuehrerscheine`)
n'avertissait pas. C36 : le Befund ne connaissait pas non plus la flotte, donc le véhicule du Fahrer au TÜV échu
ne pouvait pas se dire (`planung:fahrzeug_tuev_warnung_1130`, AUS).

**Le geste.** `PlanEdit` tient déjà le Fuhrpark (`const fpk=useFuhrpark();`, l. 7240, même composant). La ligne
7746 passe `fpk.fuehrerscheine`, `fpk.fahrzeuge` et `fpk.zuordnungen` à `planungsKontext` ; la ligne 7754 les
ajoute aux dépendances du `useMemo` (le contexte se refait quand la flotte change). Rien d'autre : ni import, ni
porte d'envoi, ni Plansperre. Interrupteurs AUS → aucun mot de plus dans le Befund.

**UN remplacement dans CHACUNE des deux lignes, aucune insertion.** L'extrait « avant » est choisi pour ne plus figurer dans la ligne d'après (sinon `extraitBloecke` lirait la ligne posée comme non posée). Aucune autre couche ne touche ces lignes :
l'« avant » est la ligne de la base d'hier. Le fichier garde ses 22520 lignes. `enteteModell.js`,
`AuthGate.jsx` : rien.

## Ligne 7746

Le contexte du plan reçoit l'ancienne fiche du permis et la flotte.

Avant (extrait, mot pour mot) :

```js
antraege,schulungen
```

Après :

```js
antraege,fuehrerscheine:fpk.fuehrerscheine,fahrzeuge:fpk.fahrzeuge,fahrzeugZuordnungen:fpk.zuordnungen,schulungen
```

## Ligne 7754

Les dépendances du `useMemo` de `planKontext`.

Avant (extrait, mot pour mot) :

```js
vw.dokumentTypen,vw.maFunktionen
```

Après :

```js
vw.dokumentTypen,fpk.fuehrerscheine,fpk.fahrzeuge,fpk.zuordnungen,vw.maFunktionen
```

Bancs : `src/__tests__/audit-l6/v3-f2-plan-flotte.test.js` (le contexte, les deux avertissements, la parité avec
`fuhrpark/planBedarf.js`, les deux lignes d'App.jsx exécutées) ; `src/__tests__/lot-c-app-1111/f10d-schublade-unterkunft.test.js`
(le bloc `planKontext` exécuté reçoit `fpk`).
