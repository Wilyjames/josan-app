# zwilling:leitstand_premium_1213

**Clé** : `read_from["zwilling:leitstand_premium_1213"] = "an"` (AUS par défaut). Z1 (13.12.2026) — le Leitstand en
ULTRA PREMIUM avec le kit commun Zp de D1 (même langage visuel que le Regler premium et HF4). Clé **client** seulement
(aucune migration, aucune porte serveur) : fiche seule.

**Dépend de** : `zwilling:leitstand_voll_1213` (sans lui, le Leitstand reste éteint, clé premium ou non).
Se combine avec `zwilling:q6_konzept_1213` (l'âge des exceptions est déjà dans la vue premium).

**AN** : même lecture, mêmes calculs, mêmes ports que la vue d'hier (`ketteVoll`, `sollJeGliederVoll`, `ausnahmen`,
`zustandKacheln`, `profilSollAusGesamt` ; `sollSetzen`, `autonomieMelden`) — seule la mise en forme change :
- héros : le maillon qui perd le plus d'heures, la part qui atteint le bout de la chaîne, la fraîcheur, le Zeitraum en puces ;
- 4 tuiles (Lücke, Engpass, Bedingungen, Ausnahmen) ;
- la chaîne en flux (pertes entre maillons, Soll marqué sur chaque barre, maillon ouvert : pertes par projet/profil/cause et gestes Soll) ;
- les exceptions par heures, la première action en avant, l'âge du plus ancien cas ;
- poids des profils et conditions (ZpStatus).
Écran de bureau 2560×1080 et 1920×1080 : trois colonnes, l'essentiel sous 1080 px ; 1440 : deux colonnes ; 390 : une colonne.
Clair et sombre. Fichiers : `src/modules/zwillingRegler/leitstandPremium/` (`schalter.js`, `modell.js`,
`LeitstandPremium.jsx`, `stil.js`) ; une ligne dans `leitstand/Leitstand.jsx` (+ l'import en bas).

**AUS** (absente, « aus », mal écrite) : le Leitstand d'hier, au caractère près.

**Banc** : `src/modules/zwillingRegler/__tests__/leitstand-premium-1213.test.jsx`.
Scène : `leitstand/__tests__/browser/leitstand.html?s=leitstand&premium=1` (`&glied=5` : maillon ouvert).
Captures avant/après : `docs/z1-rapports/captures-leitstand-premium-1213/`.

**Retour** : retirer la clé de `read_from`. Rien côté serveur.
