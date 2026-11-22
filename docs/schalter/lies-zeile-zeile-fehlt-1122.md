# Interrupteur `read_from["lies_zeile:zeile_fehlt_1122"]` — n°682 / n°681, ZEILE-C/D moitié client (22.11.2026, M3.smart)

Code : `src/lib/liesZeileBlobAus.js` (`zeileFehltAn`, `blobAus`, `blobAusFuer`, `zeileFehlt`), appelé par `zeilenLesenUmhuellen` (`src/lib/liesZeile.js`, 4 lignes remplacées, 133 lignes inchangé).
Banc : `src/lib/__tests__/n682-zeile-fehlt-1122.test.js`.
Source : `feat/r3638-zeile-c` @e66c82e88d et `feat/r3638-zeile-d` @ae0d95d5e5 (la moitié serveur est déjà posée : migration 20261115100400).
Clé lue par le client seul ; aucune migration ; pas d'entrée dans ETAT-CIBLE.json.

## Ce que c'est
Quand la marque « Blob aus » d'un domaine existe (table `kv_blob_aus`, posée seulement par `kv_blob_aus_setzen`) et qu'une ligne manque, la porte `kv_zeilen_lesen` répond `quelle = 'fehler'` : jamais le blob gelé. Le client rangeait cette réponse avec les réponses « blob » et repartait lire le blob : la valeur gelée s'affichait comme fraîche. Défaut LATENT : aucune marque « Blob aus » n'est posée aujourd'hui.

## AUS (défaut : absente, "", "aus", toute autre valeur, carte illisible)
Comme aujourd'hui : une réponse « fehler » et une porte muette repartent au blob.

## AN (la seule valeur "an")
- Une réponse `quelle = 'fehler'` lève `ZEILE_FEHLT` (`code`, `grund`) : le blob n'est pas lu. `get` et `getViele` (une seule clé « fehler » fait tomber le lot).
- Pour un domaine dont `read_from["<d>:blob"] === "aus"`, une porte qui ne répond pas (réseau, erreur) lève `ZEILE_FEHLT` (`grund: "tuer"`) au lieu de lire le blob.
- Sans « Blob aus » : rien ne change (lignes servies, « fehlt », « verweigert », « form », « abweichung », domaine au repos).
- L'erreur passe par `sGet` comme toute lecture tombée : le Lesefehler se dit, et l'écran garde son dernier état connu (le miroir du poste). Elle ne remplace pas la valeur par du vide.

## Ordre d'allumage
Allumer cette clé AVANT de poser la première marque « Blob aus » (`kv_blob_aus_setzen`). Tant qu'aucune marque n'existe et qu'aucun `<d>:blob = "aus"` n'est écrit, la clé allumée ne change rien de visible.

## Limite connue
Hors ligne, un domaine « Blob aus » lit le miroir du poste comme aujourd'hui (la porte n'est pas appelée sans réseau par `sGet`).
