# concept:v2_kataloge_vergleich_1220 — V2 · Selbstständigkeit : Katalog und Autonomie-Einstellungen, erst die Kennungen vergleichen (compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_kataloge_vergleich_1220"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/selbst/katalogVergleichSchalter.js` (`katalogeVergleichAn`) ; montée par `vergleichDazu` dans
`src/modules/v2/ansicht/V2Selbst.jsx` (une ligne : `ueberwachungDazu(vergleichDazu(V2SelbstKern(p), p))` + un import en bas).
Elle n'agit que si `concept:v2_ecran_selbst_1217` est AUSSI « an » (sinon V2Selbst rend null, et `vergleichDazu` rend ce null).

**Profil** : Geschäftsführung (wie die Hostansicht V2Selbst). Disposition und andere Profile: nichts. Mitarbeiter: nichts. Kein Planspiel.
Les deux lectures sont celles que le serveur refuse déjà aux profils sans droit : refus → « nicht gelesen ».

**Retour (Rückweg)** : clé absente ou ≠ "an" → `vergleichDazu` rend son premier argument, le MÊME objet : l'écran de V2 est identique à
l'octet, aucune lecture n'est lancée (banc `src/modules/v2/ansicht/selbst/__tests__/kataloge-vergleich-1220.test.jsx`).
Aucune migration, aucune écriture, aucun stockage.

**Pourquoi** — concept 2.5, l.175 : « 1 535 / 3 116 / 765 » : trois nombres d'inventaires différents ne se comparent pas en taux
de couverture avant d'avoir comparé les IDENTIFIANTS. Le moteur `src/modules/v2/bildschirme/bildschirme.js` `katalogeVergleichen`
(clé `concept:v2_bildschirme_1219`) existait sans écran (0 importeur) ; cette clé lui donne son écran.

## Ce que fait la clé
- Sous la Selbstständigkeit, une carte « Katalog und Autonomie-Einstellungen im Vergleich » : combien de lignes dans chaque source,
  combien **dans les deux**, combien **seulement dans l'une** ; puis la quote seulement si unité et filtre sont les mêmes
  (« keine Abdeckungsquote » sinon, jamais un pourcentage entre inventaires de nature différente).
- Sources, deux RPC de lecture EXISTANTES, lecture seule : le catalogue (`zwilling_katalog_lesen`) et les réglages d'autonomie
  (`zwilling_autonomie_lesen`), appelées par le client serveur chargé à l'appel (import dynamique, comme `SelbstFaelle.jsx` : aucune
  chaîne d'import de V2 n'atteint la page de réglage). Comparaison par identifiants (jamais affichés : seulement des nombres et des phrases).
- Une lecture absente ou en échec → « Katalog / Autonomie-Einstellungen: nicht gelesen », aucune quote, jamais 0.
- Les lignes de paie sont exclues des DEUX listes avant tout calcul (même prédicat que `planspiel1215/gesten/autonomie.js`) et ne sont
  pas affichées ; la carte le dit en une phrase.
- Aucune classe CSS nouvelle (V2Stil existant) ; styles.js inchangé.

## Empfehlung
**an** (après relecture), avec `concept:v2_ecran_selbst_1217` (AN en prod). N'allume rien d'autre ; Pilot reste AUS.
Lohn/Projekte : manuell, auf Wunsch des Chefs — lecture seule ; aucun montant, aucun nom, aucun motif d'absence.

## À allumer avec
`concept:v2_ecran_selbst_1217` (déjà AN) et `concept:v2_echte_daten_1217` (règle : aucun écran concept:v2_* AN sans elle).

## Fichiers
`src/modules/v2/ansicht/selbst/katalogVergleich.js` (pur), `katalogVergleichSchalter.js`, `KatalogVergleich.jsx` ;
`src/modules/v2/ansicht/V2Selbst.jsx` (relais) ; `src/modules/v2/pilot/plan.js` (1 ligne) ; cette fiche ; le banc.
fichenIndex et schalterManifest : à régénérer au train (scripts de C), non régénérés ici.

## Bancs
`src/modules/v2/ansicht/selbst/__tests__/kataloge-vergleich-1220.test.jsx` — AUS = octet (référence calculée à l'exécution : le
même objet, et le rendu de l'écran composé sans le relais), AN = chiffres lus par identifiants, « nicht gelesen », aucun id à l'écran,
aucune écriture appelée.

## Standardwerte
| Valeur | Défaut | Source |
|---|---|---|
| Unité des deux inventaires | « Katalogzeilen » | les deux sont des lignes du catalogue par id |
| Quote | seulement si même unité et même filtre | concept 2.5 ; `katalogeVergleichen` |
| Lecture absente | « nicht gelesen » | règle « rien d'inventé » |
| Prix | sans objet (aucun prix) | — |
