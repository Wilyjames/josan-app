# netz:lese_reprise_einmal_1123

- **Clé** : `app_config.read_from["netz:lese_reprise_einmal_1123"]` — allumée : `"an"` (`schalterAn(…) === true`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `einmalReprise`, posé autour du `fetch` du client PostgREST dans `src/supabase.js` l.60 — SEUL fichier de src touché (condition M3 qlwc), une ligne remplacée. La clé est lue par `readFromKarteFn` (la carte de `src/data/backendFlag.js`, chargée par supabase.js l.1014, comme `schreib_ohne_lesen` et `ecrire:direkt_part`), à chaque requête rejouable.
- **État à la livraison** : AUS (clé neuve, 23.11.2026, n°202, lot neuf `m8/nuit-lese-reprise-propre-1123` sur T6 bc5ec4aa54 ; ni a2f1d1f1de ni 787766da52 ne sont ancêtres — NON zd6l levé pour ce lot neuf par M3 qlwc). Aucune migration. LOT SEUL. **ALLUMAGE : NON tant que le banc « Lesefehler Lohn » n'est pas vert (M3 qlwc, 9qhd/HN6)** : une reprise au lieu de trois rend plus probable une lecture échouée de state:conf2/ist/anwesen/zeitbefunde, qui doit se voir sur Lohn-Monat et ne jamais passer pour un mois « sans heures ».
- **Défaut mesuré (n°145)** : `@supabase/postgrest-js` rejoue seul tout GET répondu 503 ou 520 : 3 reprises, attentes 1 s · 2 s · 4 s. Pendant ces 7 s l'app
  n'a rien appris. L'écran Personal ouvert à froid restait 8,5 à 13,8 s en squelette avant de se peindre avec « Quelle fehlt ».

## AUS (défaut)
Aujourd'hui, octet pour octet : 4 appels (0 s, +1 s, +3 s, +7 s), l'erreur rendue après 7 s.

## AN
- UNE reprise part au réseau (après 1 s, ou après le `Retry-After` du serveur). Une panne d'une seconde reste absorbée sans rien montrer.
- Si la reprise tombe aussi, l'appelant reçoit tout de suite la MÊME erreur qu'il recevait après 7 s (même statut 503/520, même corps). L'app sert
  alors le dernier état connu et dit « Quelle fehlt », comme aujourd'hui, 6 s plus tôt.
- Un rejet du réseau à la reprise n'est plus rejoué (comme hors ligne, 046-7).

## Limites, dites
- Une panne de PLUS d'une seconde est montrée après ~1 s (bandeau « Quelle fehlt », dernier état connu) au lieu d'être peut-être absorbée par les
  reprises à +3 s et +7 s. Un geste qui exige une lecture sûre (« … konnte nicht sicher gelesen werden — es wurde nichts geändert ») est alors refusé
  après ~1 s au lieu de ~7 s ; rien n'est écrit dans les deux cas.
- Seules les lectures GET sont concernées (ce que la bibliothèque rejoue). Écritures, RPC, 500, 401, 408 : jamais rejoués, ni avant ni après.
- TOUTES les lectures GET de l'app passent par ce client, pas seulement `state:verwaltung` (Lohn compris, en lecture).
- PENDANT une panne qui dure, les relectures de fond de l'app (inchangées) repartent dès que la précédente est tombée, sans attente propre : chacune tombe
  maintenant en ~1 s au lieu de ~7 s. Mesuré au navigateur (Personal, 503 continu) : ≈ 2 requêtes/s sur `state:verwaltung` sous AN, contre ≈ 0,6/s sous AUS.
  À peser avant d'allumer : un serveur qui répond 503 reçoit environ 3,5 fois plus de lectures de chaque appareil ouvert.

## Ce qui ne change pas
Ce qui est lu, ce qui est écrit, les textes d'écran, les droits. `start_wache_netz_tot` et le hors-ligne gardent leur règle.

## Preuve
`src/__tests__/nuit-1123-lese-reprise/lese-reprise-einmal.test.js` (témoin des cartes, AN, non-rejoués) ; mesure de départ :
`src/__tests__/nuit-1121-personal/n145-lesefehler-mesure.test.js` (branche `m8/nuit-personal-lesefehler-mesure-1121`).

## Retour arrière
Retirer la valeur (relue par les appareils sous 5 minutes).
