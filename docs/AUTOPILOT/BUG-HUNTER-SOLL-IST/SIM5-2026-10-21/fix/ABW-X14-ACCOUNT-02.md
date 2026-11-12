# ABW-X14-ACCOUNT-02 — SOLL_TO_DECIDE

**Ligne** : O1 la coque · **Verdict** : SOLL_TO_DECIDE (le propriétaire) · **Reproduit** : oui.

S5 l'a dit elle-même, et elle a raison : « C'est le même fait que
ABW-X12-PERSIST-01 vu de l'autre côté ». **Une seule décision ferme les deux**,
et elle est posée dans `fix/ABW-X12-PERSIST-01.md` §5 — les trois réponses
possibles y sont écrites, avec ce que chacune coûte.

## 1. Pas périmé par la bascule 555

`git diff ac3d9d4ba HEAD` sur `src/AuthGate.jsx`, `src/lib/ui-schrift.js`,
`src/lib/geraete-schluessel.js`, `src/legacy/App.jsx` : **vide**. Mesuré sur le
lot 554, le fait tient sur le lot 555 (`f7c4044bd`).

## 2. Reproduit

Deux bancs, chacun sur une moitié du fait :

- la clef **survit au départ** : clause ④ du banc
  `evidence/ABW-X14-ACCOUNT-01/fix/sim5-x14-der-spiegel-wechselt-nicht-den-besitzer.test.js.txt`,
  montée sur le vrai `AuthGate` — `josan:anzeige` est encore là après
  `App.onSignOut()`, et c'est **voulu** aujourd'hui ;
- la clef **commande la langue de l'écran** : banc
  `src/__tests__/sim5-x12-die-sprache-eines-bueroprofils-wohnt-am-geraet.test.js`
  (6 clauses, vert), sortie `evidence/ABW-X14-ACCOUNT-02/fix/reproduction.txt`.

Les deux ensemble donnent exactement ce que S5 a vu à l'écran : le premier
compte choisit `ro`, le second arrive en `ro`.

## 3. La cause, et pourquoi elle n'est pas un oubli

`src/AuthGate.jsx:857-961`, `signOut`, n'efface pas `josan:anzeige` —
délibérément. `src/lib/geraete-schluessel.js:8-13` :

> « `josan:anzeige` et `josan_login_lang` sont des **DÉCISIONS**. Personne
> d'autre ne les garde : le serveur ne sait rien du thème, de la taille, de la
> police ni de la langue choisis sur ce poste depuis le 12.09 (Wortlaut 207 et
> 208). Les effacer, ce n'est pas vider un cache, c'est **perdre le choix de
> quelqu'un** — et pour la langue, c'est le lui reprendre sans le lui dire. »

Effacer la clef à la déconnexion fermerait l'écart de S5 et en ouvrirait un
autre, symétrique et plus large : la personne qui se reconnecte **sur son
propre poste** perdrait son thème, sa taille, sa police et sa langue à chaque
départ. Ce n'est pas le plus petit changement cohérent, c'est un échange de
défaut.

## 4. La même clef porte une seconde chose, que S5 n'a pas eu à nommer

`josan:navigation` (`src/lib/navigation/merkliste.js:20`) survit elle aussi :
les **récents et les favoris** du premier compte sont dans le menu du second.
Même nature, même question, même décision — je la verse ici pour que le propriétaire
tranche **une fois** et non deux. Elle ne porte aucun droit (une adresse n'en
est pas un : `merkliste.js:16-17`, l'ouverture repasse par `go`), mais elle
porte le **titre** des écrans que la personne d'avant a regardés.

C'est la réponse **(c)** de `fix/ABW-X12-PERSIST-01.md` §5 — cloisonner par
compte, sur l'appareil — qui fermerait les deux d'un seul geste, sans reprendre
son choix à personne et sans une ligne sur le serveur.

## 5. Ce qui reste vrai, et qui est bon

Trois PASS de S5 tiennent, et ils disent que le changement de compte n'est pas
cassé là où ça compterait vraiment :

- le jeton `sb-<ref>-auth-token` **est** effacé : pas de vol de session ;
- `josan:anmelde-welt` **est** effacée : le monde de la porte ne reste pas
  derrière ;
- les droits sont bien ceux du second compte.

L'écart porte sur un **réglage d'affichage**, pas sur un droit ni sur de
l'argent. Il n'est pas bloquant, et S5 l'a classé ainsi.
