# hotfix:pruefen_statt_verlust_1215 — « zu prüfen », jamais une perte définitive (correction 13, R51)

**Clé** : `read_from["hotfix:pruefen_statt_verlust_1215"]` = "an" ; client seulement
(`src/lib/hotfixPruefenStattVerlust1215.js`, `pruefenAn()`, lue par `schalterAn`). Aucune migration, aucune écriture,
rien dans ETAT-CIBLE.json. **Livrée AUS.** Indépendante des autres clés du 15.12 (peut être allumée seule).
**Rückweg** : clé absente ou ≠ "an" (« aus », « AN », vide, carte illisible) → la Lage d'aujourd'hui, à l'octet
(banc ④ : rendus identiques à la base 2cfbe7e8a3, fermé et maillons ouverts, avec et sans la frise). Rien à rejouer.

## Pourquoi (concept V2 ch. 18, R51 ; REPRISE-COORDINATION-1215 §5 correction 13)

280,5 Std. planifiées, 211,5 Std. confirmées, l'exécution estimée à zéro (historique), deux maillons sans mesure : la
Lage disait « Von 280,5 Std. beauftragt erreichen 280,5 Std. das Ende der Kette nicht », « 0 % bis zum Ende der Kette »,
« − 69 Std. · Engpass », « − 211,5 Std. », « Fehlende Stunden diese Woche 281 », « Verlust je Projekt », « Verloren ».
Une heure pas encore confirmée, ou dont la suite n'est qu'estimée, n'est pas perdue : elle est à vérifier.

## Ce que fait la clé (AN) — les mots seulement

Aucun calcul de la chaîne ne change (`ketteRechnen`, `heldSatz` intouchés ; `leitstandRechnen` identique hors des textes de ses tuiles) ; couleurs et formes non plus.
- Héros du Leitstand : « **69 Std. zu prüfen.** » = Beauftragt − le dernier maillon MESURÉ (ni estimé, ni absent) ;
  la base et la semaine : « 211,5 von 280,5 Std. bestätigt (75,4 %) · KW 51. Danach: „Durchgeführt“ geschätzt;
  „Nachgewiesen“, „Freigegeben“, „Bilanz“ nicht gemessen. Nichts davon gilt als endgültig verloren. » ; le chiffre :
  « 75,4 % bestätigt », pied « 211,5 von 280,5 Std. bestätigt · KW 51 · Stand … ».
- La frise (KetteKopf) et la colonne d'avant : « 69 Std. zu prüfen · Engpass », une suite estimée « ≈ 211,5 Std. zu
  prüfen · geschätzt », « nichts zu prüfen » ; la légende sans Soll : « Engpass: 3. Bestätigt · 69 Std. zu prüfen ».
  La légende avec Soll (« − 69 Std. unter Soll ») reste : c'est un écart à l'objectif, pas une perte.
- Les tuiles, dans le MODÈLE (`leitstandRechnen().kacheln`, que lit le registre Z, Z-MON-04) : « Fehlende Stunden diese
  Woche 281 » devient « Stunden zu prüfen · 69 Stunden · 211,5 von 280,5 Std. bestätigt · KW 51 » ; « 69 Std. unter
  Soll » / « … Std. verloren » sous « Hier hängt es gerade » → « 69 Std. zu prüfen ». La carte « train » du banc
  wartet-auf-korrektur doit porter la clé une fois posée.
- Le détail d'un maillon : « Zu prüfen je Projekt / Profil / Ursache », sans signe « − » ; le drill « Zu prüfen »,
  « Schichten zu prüfen » ; les chantiers de KetteImLeitstand et le poids des profils sans « − » ni « Verlust ».

## Bancs

`src/__tests__/k713-1215/k713-1215.test.jsx` (monde factice fixe `k713.welt.js`, valeurs d'or calculées à la main),
UTC et Europe/Berlin. Rouge sur 2cfbe7e8a3 avec les seuls fichiers neufs, vert après.
Captures : `docs/captures/k713-1215/` (Lage, AUS / AN, 390 / 1440, clair / sombre).

## Fichiers

`src/lib/hotfixPruefenStattVerlust1215.js` (neuf, pur, ne lève jamais) ; lignes existantes complétées, aucune ajoutée :
`leitstandPremium/LeitstandPremium.jsx` (63, 71-73, 113, 129, 134-136, 161, 210, 236 ; 236 lignes),
`leitstandPremium/modell.js` (11, 33),
`leitstandPremium/KetteKopf.jsx` (17, 51, 52, 72), `leitstandPremium/KetteImLeitstand.jsx` (24, 70),
`premium/kachelHf1214.jsx` (26), `conceptReste/PremiumReste.jsx` (12, 158, 186, 187, 193).

## Hors de cette clé (signalé)

- Le drill du maillon ouvert compte aussi aujourd'hui (fenêtre jusqu'au jour courant) : « 138 Std. » contre « 69 Std. »
  du héros (jours clos) — fenêtre de la correction 8 (R52).
- La boucle Q1 (RegelSchleife) écrit « 69 h unter seinem Soll » — correction 10.
