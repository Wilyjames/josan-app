# fix:v2_zyklus_traeger_1219 — V2 · Signal-Zyklus : abgeleitete Marke beim Träger des Signals, Projekte ohne Marke (compte 2, lot I99 AUDIT-FINAL-RESTE)

**Profil** : kein eigener Bildschirm — die Marke „ausgeführt“ / „Ergebnis geprüft“ aus der Ausführungsspur landet bei dem Profil, das laut Signal handeln muss („handelt: du“), nicht mehr bei der Geschäftsführung, nur weil sie im Dossier zuerst steht. Dossiers zu Projekten bekommen keine abgeleitete Marke.

**Clé** : `read_from["fix:v2_zyklus_traeger_1219"] = "an"` — livrée **AUS** (absente). Lue par `zyklusTraegerAn(karte)` dans
`src/modules/v2/propagation/zyklus.js` (`markenAusSpuren(marken, dossiers, spuren, { karte, signale })`). Côté client seulement,
aucune migration, aucune écriture.

**Pourquoi** (AUDIT-FINAL-V2-12-20 ligne 12-31 ; AUDIT-12 § 4 n° 4) : `zyklus.js` déduisait la marque pour `reagieren[0]`, qui vaut
`chefin` pour « Schicht ohne Besetzung » alors que le porteur est la Einsatzleitung ; et il n'excluait que `geld`, pas les dossiers
Projekte (`anfrage`, `auftrag_geaendert`, `lv_knapp`, `baustellenende`).

**Ce que fait la clé (AN)** :
- porteur = le profil dont le signal (`signaleBilden`, passé en `signale`) dit `handeln: "du"` pour ce dossier — la même règle que la
  ligne « Meine Signale » (A13 compris) ; sans signal fourni : `reagieren[0]` comme hier ;
- un dossier dont une cause est dans `ZYKLUS_MANUELL` (= `propagation/voreinstellung.js` `MANUELL` = `audit12.js` `MANUELL`, banc de
  concordance) ne reçoit aucune marque déduite.

**Empfehlung: an** (avec `concept:v2_signal_zyklus_1219`, après `fix:v2_eskalation_katalog_1219`). Aucune valeur à régler.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Projekte : aucune marque déduite sous AN ; Geld : déjà exclu hier. Aucune paie lue.
Rien n'est automatisé : `zyklus.js` ne décide rien et n'écrit rien (pur, `zyklus.js:14`) ; il calcule seulement à quel profil revient
une marque d'**affichage** (« ausgeführt » / « Ergebnis geprüft »). Pour Projekte, la clé AN **retire** même cette marque déduite
(`zyklus.js:41-42` `ZYKLUS_MANUELL`, `:76` `traegerAn && istManuell(d)` → `continue`) : le geste reste manuel.

**BESOIN COMPTE 1** (zone `v2/anschluss/**`, déjà demandé par la fiche `concept-v2-signal-zyklus-1219.md`) : l'appelant passe
`{ karte, signale: signaleBilden(dossiers, …) }` en quatrième argument de `markenAusSpuren`.

**Rückweg** : remettre la clé à « aus » (ou la retirer) : `markenAusSpuren` rend la sortie d'hier, app identique à l'octet (banc ①). Rien n'est écrit
en base par ce fichier ; retrait complet : retirer `opts` et les trois constantes de `zyklus.js`.

**Banc** : `src/modules/v2/propagation/__tests__/zyklus-traeger-1219.test.js` (UTC + Europe/Berlin ; rouge 4/6 sur la tête
`f07082ce10`, vert 6/6 avec le correctif).

## Valeurs par défaut
Aucune valeur à régler (voir « Empfehlung » ci-dessus).
