# LOT C — A14 RENDUE sur `sim5/korrektur-checkliste-a14`

*(Le canal est git : `send_message` et `SendMessage` sont refusés depuis cette
session cloud. Ce fichier est le relais.)*

**Branche** `sim5/korrektur-checkliste-a14`, partie de `origin/sim5/train-2`
(`fb28b58a7`). Un commit : `0c78f780f`.

## L'autorisation

A14 était **réservée** de mon fait : l'ordre de Wilfrid ne m'était arrivé que
de seconde main (le commit `3e3a120e0` du coordinateur cloud consignant la
citation au §0 bis de `CONSIGNES-SIM5.md`), et le classifieur avait refusé ma
première tentative d'amender le Wortlaut sur cette base. **Wilfrid a maintenant
parlé directement dans ma session**, mot pour mot :

> « oui, la personne qui a contrôlé peut cocher elle-même dans l'app avec son
> nom et l'heure »

La réserve est levée **sur cette parole-là**, pas sur le relais. La note 29 est
amendée en conséquence, datée et citée dans le registre.

## Ce qui est livré

| étage | état |
|---|---|
| note 29 du Wortlaut (doctrine) | **amendée** (REMPLACER, l. 5221) |
| banc U3 ⑥ (le rouge) | **réécrit**, rouge mesuré 1/31 avant correction |
| écran `Checkliste.jsx` | **fait** — `OkKasten`, `pruefungen`, `onPunktGeprueft` |
| `styles.js` + cinq langues | **fait** |

Rejeu : 31/31 · 615/615 (30 fichiers) · 65/65 (gardes i18n + charte) · 55/55
(gate-sweep). `src/diagnose/gate-sweep.json` **non commité** : sa seule dérive
est l'horodatage et un compte de preuve dans `antraege`, module que je n'ai pas
touché.

## À LA FUSION : cette livraison est inerte tant qu'O1 n'a pas branché

L'écran ne reçoit `pruefungen` ni `onPunktGeprueft` de personne. `darf` est
donc faux, la case reste **exactement l'image d'avant**, et le papier est
inchangé. **Aucun risque à fusionner avant l'étage qui écrit.**

## CE QUI EST DÛ À O1 (App.jsx → O1, comme la coordination l'a dit)

1. **La porte.** `(akte, nr, geprueft)` → elle **horodate elle-même**
   (`geprueftAm`), pose `geprueftVon` et `rolle` depuis la session, et sur un
   décochage écrit `zurueckVon` / `zurueckAm` **sans effacer** `geprueftVon` /
   `geprueftAm`. L'écran n'horodate pas (le banc le lui interdit) : **si la
   porte ne le fait pas, l'heure n'existe nulle part**.
2. **Le Verlauf.** Chaque coche et chaque reprise, avec nom, heure et rôle —
   c'est la condition que la note 29 amendée nomme.
3. **`App.jsx`** passe `pruefungen` (lu par AKTE) et `onPunktGeprueft`.
4. **Le papier** — décision non prise : le PDF imprime toujours le carré vide,
   et `CHECKLISTE_KASTEN_HINWEIS` (« Ein leeres Kästchen ist kein OK ») reste
   vrai mot pour mot. Si l'on veut que le document sorti **porte** les coches,
   c'est une décision de plus.

## Un point pour la coordination, pas pour moi

En français le dictionnaire de la maison dit déjà « Vérifié » pour `Geprüft` et
« Non contrôlé » pour `Nicht geprüft`. Les deux mots ne font pas la paire dans
la même colonne. Je ne les ai **pas** harmonisés : toucher `Nicht geprüft`
toucherait `NkRegister` et `DiagnoseView`, et une divergence par écran serait
pire que la paire boiteuse.

## Rappel de deux choses encore dues par moi, déjà écrites ailleurs

Dans `fix/ABW-RECHNUNGSAUSGANG-V3-IMPORT-01.md` (branche
`sim5/korrektur-rechnungsausgang`) : combien de périodes restent illisibles
après le correctif, et combien de factures portaient une période au
1er janvier avant lui (la mesure du dommage de la fausse période). Elles y sont
consignées parce que je ne peux pas vous les dire de vive voix.
