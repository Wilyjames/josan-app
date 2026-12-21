# datei:groesse_4mb

- **Clé** : `app_config.read_from["datei:groesse_4mb"]` — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : AUS.
- **Lecteur** : `src/lib/files.js` (`dateiDataUrlMax`, `dateiZuGrossText`), appelé par `prepFile` — la porte de tous
  les dépôts de fichiers (LN papier, pièces, Lohnabrechnungen, photos une fois compressées).
- **État à la livraison** : AUS (clé neuve, 17.11.2026, HF20). Aucune migration.
- **Demande** : propriétaire, 17.11 13:16Z — « à l'upload, l'app refuse les LN plus grands que 2,5 Mo ; augmente
  légèrement la taille acceptable ». Décision M6 : ~4 Mo.

## AUS (défaut)
Comme hier : une data-URL de plus de 3 400 000 caractères (~2,5 Mo de fichier) est refusée,
« Datei zu groß (max. ~2,5 MB) ».

## AN
La borne passe à 5 500 000 caractères de data-URL (~4,1 Mo de fichier). Au-delà : « Datei zu groß (max. ~4 MB) ».
Ne changent PAS : les Sprachnachrichten (`dispoteam/audio/vertrag.js`, 2,5 MB) et le dépôt PDF de la Projektierung
(`projektierung/ablage.js`), qui lisent la borne du module feuille `dateiGrenze.js`, inchangée.

## Le chemin, borne par borne (prod en lecture seule, 17.11 13:2xZ)
| Étape | Constat | Tient 4 Mo ? |
|---|---|---|
| `prepFile` (client) | la seule borne de taille côté app | oui, c'est elle qu'on lève |
| File hors ligne (IndexedDB, `dateiWartet`) | aucune borne de taille dans le code | oui |
| `sSet("file:<id>")` → REST `app_state` | écriture d'une ligne, texte JSON | oui (voir délai) |
| Déclencheurs de `app_state` | aucun ne REFUSE par la taille ; `kv_lese_form_trg` saute seulement les grosses valeurs | oui — banc PGlite |
| Délai d'instruction | `authenticated` : 8 s ; insertions `app_state` en prod : moy. 34 à 90 ms, max 854 ms, fichiers de 3 Mo compris | oui, avec marge |
| Bucket `kv-dateien` (copie) | l'objet est le texte JSON de la valeur ; `file_size_limit` = 8 388 608 | oui (≤ ~5,6 Mo) |
| Temps réel | `realtime_kanal_melden` envoie un signal VIDE, jamais la valeur ; `app_state` n'est dans aucune publication | oui |
| Segments (`app_state_datei_segmente_trg`) | ne lit pas la valeur | oui |

## Ce qui n'est PAS prouvé ici, à voir au staging avant d'allumer en prod
- La passerelle HTTP (corps de requête de ~5,6 Mo) : aucun fichier de la prod ne dépasse 2,99 M de caractères
  aujourd'hui (83 fichiers, 58 Mo). Essai : déposer un PDF de 3,9 à 4,0 Mo comme LN papier (bureau et téléphone,
  Wi-Fi puis réseau mobile), le rouvrir, le télécharger ; puis hors ligne → en ligne (la file le rejoue).
- Le temps réel de l'écriture sur la vraie base (PGlite ne le mesure pas).
- Un PDF de 4,2 Mo doit être refusé avec « max. ~4 MB ».

## À savoir
- Le magasin grossit plus vite : chaque fichier de 4 Mo pèse ~5,5 Mo dans `app_state` (58 Mo de fichiers aujourd'hui).
- Le texte d'aide « PDF oder Foto (max. ~2,5 MB) » de l'écran « Lohnabrechnung hochladen » (`src/legacy/App.jsx`
  l.13894, fichier sous jeton) n'est pas changé par ce lot : sous AN il annonce moins que ce que l'app accepte.
- `PREPFILE_GRENZE` (`lib/dokument/messung.js`) est un repère de MESURE (« combien de pièces dépassent 2,5 Mo »),
  pas une porte : inchangé.

## Preuve
`src/__tests__/hf20/datei-groesse-4mb.test.js` (la porte, clé éteinte et allumée) et
`src/__tests__/hf20/datei-groesse-4mb-pglite.test.js` (le serveur, schéma complet, rôle authenticated).

## Retour arrière
Retirer la valeur. Les fichiers déjà déposés restent lisibles.
