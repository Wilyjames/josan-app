# concept:v2_signal_zyklus_1219 — V2 · Signal-Zyklus aus der Ausführungsspur (plan 1217, compte 2, fenêtre C2-SIGNALE-CYCLE, lot F3)

**Profil** : kein eigener Bildschirm — das Profil, das im Dossier handeln muss (erster Profil des Dossiers), sieht in „Meine Signale“ „ausgeführt“ / „Ergebnis geprüft“, sobald die Spur es belegt.

**Clé** : `read_from["concept:v2_signal_zyklus_1219"] = "an"` — AUS par défaut (absente). Lue par `zyklusAn(karte)` (`src/modules/v2/propagation/zyklus.js`).

**Déjà là (non refait)** : R4 de V2-RACCORD (`concept:v2_signal_zustaende_1218`, migration 20261218170000 `v2_signal_marken`) :
quatre marques par dossier et par profil, posées à la main, lien vers le dossier, rattachement V1 par identifiant.

**Ce que fait la clé** (concept 12.3 r. 3, 14.7) : la trace d'exécution du dossier (`ausfuehrung/wirkung.js` `aktionUndErgebnis`)
complète le cycle du signal sans clic :
- module confirmé (attestiert / Antwort) → « ausgeführt » ; résultat relu (ergebnis_geprueft) → « ausgeführt » + « Ergebnis geprüft »
  (le signal se ferme, l'escalade tombe) ;
- demande seulement (angefragt) → rien ; « gelesen » et « übernommen » ne sont jamais déduits (gestes humains) ;
- vers l'avant seulement (même règle que le déclencheur de la table) ; la marque va au profil qui agit, les observateurs gardent la leur.
Aucune migration : la table `v2_signal_marken` existe ; rien n'est écrit par ce fichier.

**Empfehlung: an** (avec `concept:v2_signal_zustaende_1218`). Valeurs posées : seuil « ausgeführt » = niveau `attestiert`
(`ausfuehrung/wirkung.js:15` NIVEAUX), « Ergebnis geprüft » = niveau `ergebnis_geprueft` (relecture métier, 14.7) ; destinataire =
`reagieren[0]` du dossier (`propagation/benachrichtigung.js` `handeln`). Rien à régler par l'utilisateur.

Lohn/Projekte : manuell, auf Wunsch des Chefs — un dossier Geld (Rechnung) ne reçoit aucune marque déduite.

**BESOIN COMPTE 1** (zone `v2/anschluss/**`) : dans le lecteur des marques (`anschluss/marken.js` ou `anschluss/signale.js`), sous cette clé,
passer les marques lues par `markenAusSpuren(marken, dossiers, spuren)` avant `signaleBilden`, et écrire les marques `abgeleitet`
par la porte existante (vers l'avant).

**Rückweg** : clé absente ou ≠ "an" → personne n'importe `zyklus.js` ; « Meine Signale » identique à l'octet.
En base : ce fichier n'écrit rien et n'ajoute aucune migration ; les marques déjà présentes dans `v2_signal_marken` (posées à la main, R4, ou dérivées si le BESOIN COMPTE 1 ci-dessus est posé) restent telles quelles.

**Banc** : `src/modules/v2/propagation/__tests__/zyklus-1219.test.js` (UTC + Europe/Berlin).

## Valeurs par défaut
Valeurs posées (reprises de « Empfehlung » ci-dessus) : seuil « ausgeführt » = niveau `attestiert` (`ausfuehrung/wirkung.js:15` NIVEAUX) ; « Ergebnis geprüft » = niveau `ergebnis_geprueft` (relecture métier, 14.7) ; destinataire = `reagieren[0]` du dossier (`propagation/benachrichtigung.js` `handeln`). Rien à régler par l'utilisateur.
