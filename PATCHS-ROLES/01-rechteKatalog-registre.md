# PATCH 01 — `src/lib/rechteKatalog.js` : les deux droits au registre (2 remplacements)

Préparé par A.q-dette (branche `a/q-dette-1111`), base : candidate du train 30 @2a8b95bc09 — les lignes AVANT sont identiques, octet pour octet, sur la tête du lot J @7dec30073c.

**Porteur** : fenêtre A qui tient `src/lib/rechteKatalog.js` (A.u-roles proposé ; sinon A.l-revue-*). M1 n'écrit pas dans `src/lib`.

**NE PAS FONDRE AVANT LE LOT J.** Ce patch va dans le MÊME train que `a/lot-j-geld-sicht-1111` (train 32) et s'applique sur un arbre qui contient ses migrations 20261111109000 (avec la ligne `rechte_katalog` du PATCH 03) et 20261111109100. Appliqué seul sur la candidate, il rougit trois bancs (mesuré) : `w4-rechte-einheit-pglite` (« jedes Recht des Codes hat eine Katalogzeile in irgendeiner Migration »), `rechte/c15/c15-e21-kennzeichnung-ohne-serverpruefung-pglite` (SERVER_GEPRUEFT ≠ mesuré) et la partie D de mon banc.

## 01a — les deux lignes de registre (clé, groupe, libellé, phrase, rôles par défaut)

**Fichier** : `src/lib/rechteKatalog.js` — **ligne 160** (le fichier garde 263 lignes : on remplace, on n'insère pas)

AVANT (ligne 160, entière) :

~~~text
    ["lohn.saetze_pflegen", "Lohn", "Stundensätze pflegen", "Ändert Stundenlöhne, Zuschläge, Funktionszuschläge, VMA und Konditionen mit „gültig ab“. Braucht zusätzlich das Leserecht der Stundensätze (lohn.saetze_lesen).", ["master", "chefin", "lohn"]],
~~~

APRÈS (ligne 160, entière) :

~~~text
    ["lohn.saetze_pflegen", "Lohn", "Stundensätze pflegen", "Ändert Stundenlöhne, Zuschläge, Funktionszuschläge, VMA und Konditionen mit „gültig ab“. Braucht zusätzlich das Leserecht der Stundensätze (lohn.saetze_lesen).", ["master", "chefin", "lohn"]], ["material.miete_geld", "Material", "Mietmaterial: Beträge sehen", "Sieht beim Mietmaterial die Beträge: Mietpreis, Nebenkosten, Kaution, Endkosten und den Mietschein. Ohne dieses Recht stehen die Mietvorgänge da, die Beträge zeigen „—“.", ["master", "chefin", "lohn", "material", "einsatzleiter"]], ["antraege.vorschuss_betrag_sehen", "Kommunikation", "Vorschuss: Betrag fremder Anträge sehen", "Sieht den Betrag eines Vorschusses, den ein anderer Mitarbeiter beantragt hat. Den eigenen Betrag sieht jeder immer; die Einsatzleitung sieht fremde Beträge nie. Wirkt erst, wenn der Schalter geld_sicht.vorschuss eingeschaltet ist.", ["master", "chefin", "lohn"]],   // 11.11.2026 · A.q-dette (dette du lot J, Geld-Sicht) : semés par 20261111109000 ; Standard = qui voit le montant AUJOURD'HUI (MIETE_GELD_ROLLEN ; porteurs de lohn.betraege_lesen), aucun droit retiré
~~~

| clé | groupe | libellé | rôles par défaut | pourquoi ces rôles |
|---|---|---|---|---|
| `material.miete_geld` | Material | Mietmaterial: Beträge sehen | master, chefin, lohn, material, einsatzleiter | exactement `MIETE_GELD_ROLLEN` : les cinq profils à qui l'écran montre AUJOURD'HUI les montants du Mietmaterial. Aucune perte, rien de donné en plus. |
| `antraege.vorschuss_betrag_sehen` | Kommunikation | Vorschuss: Betrag fremder Anträge sehen | master, chefin, lohn | les trois profils qui reçoivent AUJOURD'HUI le montant d'un Vorschuss d'un autre : le serveur ne le livre qu'aux porteurs de `lohn.betraege_lesen` (20261027040770). L'Einsatzleitung jamais (G40, Wilfrid 09.11). |

Sorte : `sonder` (toute ligne de `SONDERRECHTE`) ; `unentziehbar` : `["master"]` (posé par `rechteKatalog()`).

## 01b — SERVER_GEPRUEFT : le serveur nomme les deux droits

**Fichier** : `src/lib/rechteKatalog.js` — **ligne 176** (le fichier garde 263 lignes : on remplace, on n'insère pas)

AVANT (ligne 176, entière) :

~~~text
  "sonder.betriebsregeln",   // 09.11.2026 (KOMM-12, 20261109100000) : dispo_gruppe_profil_setzen refuse sans le droit (nom/photo du groupe Dispo)
~~~

APRÈS (ligne 176, entière) :

~~~text
  "sonder.betriebsregeln", "material.miete_geld", "antraege.vorschuss_betrag_sehen",   // 09.11.2026 (KOMM-12, 20261109100000) : dispo_gruppe_profil_setzen refuse sans le droit (nom/photo du groupe Dispo) · 11.11.2026 lot J : la matrice de lecture et geld_sicht_abgleichen les nomment (20261111109100)
~~~

Raison : le banc c15-e21 MESURE dans PGlite les droits `sonder` que le serveur nomme (fonction, policy, matrices) ; avec les migrations du lot J il en trouve 18, la liste doit les porter. Limite connue, dite dans la phrase du droit : tant que `geld_sicht.vorschuss` / `geld_sicht.material` sont AUS, le serveur ne JUGE pas encore par ces droits.

## Banc

`src/__tests__/rechte/dette-lot-j-geldsicht-registre.test.js` : parties A et B rouges avant, vertes après ; partie D verte quand 01 + 02 + 03 sont là ensemble.
Mesuré (essai à blanc, tête du lot J + 01 + 02 + 03) : voir RAPPORT-a-q-dette-1111.md, « Bancs ».

## Appliquer sans faute de frappe

Les deux lignes font 1118 et 301 caractères : copier APRÈS tel quel, ou
`git show origin/a/q-dette-1111:PATCHS-ROLES/patchs.json` (mêmes textes, clés `01a`, `01b`, `02` : `f`, `n`, `avant`, `apres`).
