# VITESSE 4 — les écrans du jumeau : mesure et coûts

Fenêtre V2-SELBST, 19.12.2026, branche `reprise/vitesse4-1218` (sur `reprise/vitesse3-1218` 967427600f).
Ordre : « les écrans du jumeau ultra rapides, surtout au démarrage ».

**Bilan en une ligne** : aucune ligne de l'app n'est changée par cette branche.
- Le plus gros coût, Mein Zwilling et le Regler à froid, est corrigé par `geteilt-mz` de V2-MZ (`reprise/mz-schnell-n-1219` @1629017257). L'arbitrage COORD m'a fait retirer mon doublon. Mesure de confirmation ci-dessous.
- Le préchargement du Planspiel (`perf:planspiel_vorladen_1218`) est **abandonné** : son seul hôte, `PlanspielTor.jsx`, est épinglé. La mesure est gardée.
- La branche livre le banc de mesure corrigé : sans lui, les chiffres du jumeau étaient faux d'un facteur 1,5 à 7.

## 1. Le banc (`scripts/vitesse-1218/messen.mjs`) — ce qui faussait les mesures

| option | pourquoi |
|---|---|
| `--supa-gzip` | Le double servait le JSON de l'API **non compressé** ; la prod le compresse. Sans l'option : `zwilling_katalog_lesen` 667 Ko au lieu de 130 Ko ; Mein Zwilling à froid 12,6 s au lieu de 8,3 s ; Planspiel « 60 s ». |
| `--dok-koepfe` | Le double n'avait pas les têtes de `state:dokumente` : `dokumente_koepfe_stand_seit` tombait sur le repli « ganz » (7,99 Mo), qui saturait Fast 3G 62 s (constat de COORD en prod : 0,86 Mo bruts). Avec l'option : 47 Ko gz, chemin normal (`dokumente_kopf_stand_setzen`, comme le rattrapage de 20261030240100). |
| `--prod-cache` | `Cache-Control: immutable` sur `/assets/`, comme `public/_headers`. |
| `--frueh` | Les écrans s'ouvrent dès le menu, c'est-à-dire à froid, pendant la vague du démarrage. |
| `--detail` | Chaque morceau JS et chaque requête, début → fin, taille, relatifs au clic. |
| `--beobachte <css>` | Sonde de la page toutes les 250 ms (présence, taille, enfants, texte). |
| `pause:<ms>` | Étape « la personne lit l'écran », avant le clic suivant. |
| `--warte-max <ms>` | Durée maximale d'attente d'une étape. |

**Conditions communes** :
- build réel, rôle Chefin ;
- clés de prod (PROD-STAND), plus les clés AN de ce soir, plus `perf:start_schlank_1218`, `tagesbericht:modul` et les écrans V2 Lage/Dossier/Krise (état cible confirmé par COORD) ;
- Fast 3G (562,5 ms, 180 Ko/s), CPU ×4, `--prod-cache --supa-gzip`, plus `--dok-koepfe` pour les §3–4 ;
- « froid » = `--frueh` ; « calme » = après le calme du démarrage.

Les JSON sont dans `vitesse4/`.

## 2. Mein Zwilling et Regler à froid — coût n° 1 (corrigé par geteilt-mz, V2-MZ)

**Cause** : le morceau `tagesbericht` importait statiquement `geteilt-spaet` (4,35 Mo bruts, 913 Ko gz), à télécharger et exécuter avant le montage. Le Regler, importé par Mein Zwilling, suit le même chemin.

**Variante identique mesurée ici** : une racine `tagesbericht/index.js`, un morceau fermé de priorité 11. AUS donne un dist identique (`diff -r`).

| 1280, froid | avant | découpage AN |
|---|---|---|
| Mein Zwilling (`mein-zwilling.schritte-v2`) | 8 280 ms | **4 723 ms** |
| Regler (`zwilling.regler`) | 8 824 ms | **5 194 ms** |
| menu (démarrage) | 4 942 / 4 869 ms | 4 836 / 4 902 ms (inchangé) |
| morceau tiré | `geteilt-spaet` 913 Ko gz | morceau du jumeau 281 Ko gz (1,0 Mo brut) |

Une seule paire alternée (`kv-*` / `kn-*`). La série complète à 5 passes, en 390 et 1280, est celle de V2-MZ.

## 3. Planspiel (ouverture + premier intérieur) — coûts n° 2 et 3, non corrigés

**Au calme, 1280, clic sur l'onglet « Planspiel » de Mein Zwilling** (`z1v-*`, `pv-*`, avant) :

| étape | ms après le clic |
|---|---|
| `planspiel.gen` (589 Ko gz, 3,2 Mo bruts) | 0,4 → 4,6 s |
| exécution de `planspiel.gen` (tâche longue) | ≈ 3,3 s |
| `spaet` (56 Ko) | 8,0 → 8,6 s |
| **ville dessinée** (`.pl-svg`) | **8 120 / 8 193 / 8 253 / 8 775 ms** |
| lectures : autonomie 55 Ko, katalog 130 Ko | 8,7 → 11,5 s (données dans la ville ≈ 11,5–12,4 s) |

- **Coût n° 2** : le code de la ville est chargé au clic (téléchargement 4,1 s + exécution 3,3 s).
- **Coût n° 3** : les lectures ne partent qu'après le code, en série (≈ 2,8 s).

**Essai abandonné (`perf:planspiel_vorladen_1218`)** : précharger le code et les lectures quand Mein Zwilling est ouvert.
- La Chefin reste 5 s sur MZ, puis clique : ville à 5,0 s au lieu de 8,2 s (`pn-g2`).
- Clic immédiat : rien de gagné ; premier essai à 9,2 s, parce que les lectures partaient deux fois (corrigé avant le retrait).
- Le seul point d'accroche est `PlanspielTor.jsx` (`appDatenLaden`, `PlanspielReiter`), un fichier **épinglé**. L'arbitrage COORD a mis la clé en STOP et elle est retirée. Fichier = base, garde-epingles verte.

**Pistes, sans fichier épinglé, à décider par COORD** :
1. Un interrupteur de BUILD qui sépare `planspiel.gen` en deux, ville et données, chargées en parallèle. Rendu inchangé.
2. Le préchargement du seul **code** de la ville, `import()` du même module, déclenché après la vague (`nachDerWelle`) pour les profils du bureau. Aucune ligne de `PlanspielTor` : le cache des modules suffit. Gain attendu ≈ 7 s sur 8. Il demande un point de montage non épinglé pour lire le profil.

## 3 bis. Planspiel — `perf:planspiel_vorladen_1219` (décision COORD 01:58, branche `reprise/planspiel-vorladen-1219`)

Le **code** de la ville seulement (`planspiel.gen.js`, `spaet.js`) est chargé après le chargement du document, puis 1 s, puis le repos du navigateur.
- Profils du bureau seulement (`BUERO_PROFILE` = `zwilling_buero_profile`).
- Une fois par page, dès que le morceau de Mein Zwilling est chargé.
- Hôte : `tagesbericht/index.js`, une ligne complétée. `PlanspielTor.jsx` n'est pas touché.
- Les lectures de la ville partent déjà en parallèle (`quellenLesen`, `Promise.all`) : rien à changer.

**Mesure** : même build (`f172f69a52` + la clé), clé AUS / AN, 2 tours alternés, au calme, `--supa-gzip --dok-koepfe`. On mesure la ville dessinée (`.pl-svg`), en ms après le clic sur l'onglet. JSON dans `vitesse4-1219/`.

| geste | largeur | AUS | AN | Δ médiane |
|---|---|---|---|---|
| clic immédiat après l'ouverture de MZ | 1280 | 8 763 / 9 162 | 7 665 / 7 581 | **−1,3 s** |
| clic immédiat | 390 | 7 787 / 7 847 | 7 474 / 7 232 | **−0,5 s** |
| 10 s de lecture sur MZ, puis clic | 1280 | 8 923 / 7 648 | 6 540 / 6 449 | **−1,8 s** |
| 10 s de lecture, puis clic | 390 | 8 138 / 7 626 | 6 483 / 6 594 | **−1,3 s** |

**AN** : `planspiel.gen` (589 Ko gz) ne part plus au clic.

**Ce qui reste**, ≈ 6,5 s :
- ≈ 4 s de calcul du démarrage de la ville au clic (CPU ×4) ;
- PUIS les lectures (≈ 2–3 s) ;
- cet ordre (la ville démarre, ensuite `appDatenLaden`) est fixé dans `PlanspielTor.jsx`, épinglé.

Lancer les lectures avant ce calcul, en parallèle, donnerait encore ≈ 2 s, mais demande une ligne de `PlanspielTor` : c'est à la coordination de décider.

## 3 ter. Planspiel — partie 2 : les lectures au premier geste (décision COORD 02:38, `reprise/planspiel-vorladen-2-1219`)

Même clé `perf:planspiel_vorladen_1219`. **`PlanspielTor.jsx` n'est pas touché.** Compléter ses lignes casse la garde `puls-1218` : exactement 2 lignes différentes de 18162ffef6, déjà prises.

- Sous la clé AN, un écouteur (capture, passif) voit le **premier geste** sur l'onglet fermé : survol, appui, focus ou clic. Il lance `quellenVorziehen` (`quellen.js`), une fois par 10 s.
- La première lecture par défaut qui suit (même profil, même jour, moins de 30 s) reprend cette lecture déjà partie : même fonction, mêmes arguments.
- Mesuré : lancées dans le clic seul, les lectures restaient derrière les ≈ 4 s de calcul de la ville, parce que le client Supabase attend sa session. Au survol, le fil principal est encore libre.

**Mesure** : même build (`1a8e72b93c` + partie 2), clé AUS / AN, 2 tours alternés, au calme, `--supa-gzip --dok-koepfe`.
- Geste du banc : `hover:` (la souris passe sur l'onglet), 300 ms, puis clic.
- On mesure la ville dessinée, en ms après le clic. JSON dans `vitesse4-1219-2/`.
- Avec la clé AN, la colonne mesure les deux parties ensemble : le code est préchargé, et les lectures partent au geste.

| geste | largeur | AUS | AN (parties 1 + 2) | Δ médiane |
|---|---|---|---|---|
| ouverture de MZ, survol, clic | 1280 | 7 776 / 8 786 | 6 184 / 3 868 | **−3,3 s** |
| ouverture de MZ, survol, clic | 390 | 8 060 / 7 193 | 5 405 / 3 836 | **−3,0 s** |
| 10 s sur MZ, survol, clic | 1280 | 7 744 / 8 172 | 3 643 / 3 699 | **−4,3 s** |
| 10 s sur MZ, survol, clic | 390 | 7 118 / 6 811 | 3 716 / 4 086 | **−3,1 s** |

Sans survol (clic au clavier ou banc `el.click()`), seule la partie 1 joue (§3 bis).

## 2 bis. Mein Zwilling — la mesure de V2-MZ

Mesure complète de `geteilt-mz` : `docs/plan-1217/vitesse/MESURE-VITESSE4-MZ.md` (`reprise/mz-schnell-n-1219` @37ccd0b036). À froid, écran 9,8 → 6,8 s en 1280 et en 390 ; à chaud, inchangé.

## 4. V2 Lage / Dossier / Krise — pas de coût lourd

| | 1280 froid | 1280 calme | 390 froid | 390 calme |
|---|---|---|---|---|
| Lage (`v2.lage.kopf`) | 306 ms | 22 ms | 200 ms | 33 ms |
| Dossier (`v2.dossier.172`, après Lage) | 248 ms | 231 ms | 239 ms | 553 ms |
| Regler (avant geteilt-mz) | 8 933 ms | 274 ms | 8 718 ms | 296 ms |
| Krise (`Krise A · B · C`, après Regler) | 860 ms | 1 008 ms | 539 ms | 947 ms |

- Le Krise coûte un aller-retour (`zwilling_regler_lesen`, 0,6 s sous Fast 3G) plus le rendu. Il n'y a ni calcul lourd ni JS chargé au clic.
- À froid, le Regler dépend du § 2.

## 5. Têtes de documents au démarrage (demande COORD)

Par le chemin normal (`--dok-koepfe`), `dokumente_koepfe_stand_seit` fait 47 Ko gz dans le double et dure 0,2 → 3,5 s pendant la vague. Ça ne bloque pas le menu (4,8–5,0 s).

En prod (0,86 Mo bruts), on peut attendre ≈ 100–200 Ko gz, soit ≈ 1 à 2 s de bande passante partagée avec la vague. Ce n'est pas un coût bloquant, et aucune clé n'est proposée.
