# Porte visuelle — `ln:versand_text_1204` (14) et `ln:versand_spur_1204` (15) — M40-P8, 06.12 ~01:40 (Berlin)

Demande de M3 (00:33Z). Tête : `p8/c-sur-train27-1205` @**c760c9b893**.

## Conditions
- **Écrans concernés** : un seul, l'onglet « Verlauf » de `LnVersandSchirm`.
  - Grep : les deux clés ne sont lues que par `lnVersandText.js`, et `versandSpur` n'est rendu que dans `LnVersandSchirm.jsx`, l. 334 et 358.
  - Les fiches (`docs/schalter/ln-versand-text-1204.md`, `ln-versand-spur-1204.md`) ne nomment pas d'autre écran.
- **Monde** : harnais du circuit Offenbach (`src/__tests__/offenbach-circuit-1204/*-welt.mjs`).
  - PGlite avec toutes les migrations, double PostgREST.
  - Réseau bloqué hors 127.0.0.1 : 0 requête sortante relevée.
  - Clés : celles du harnais (`SCHLUESSEL_PROD` : ln:projekt_buero_1203, ln:mail_ms_1203, ln:struktur_1203, …), plus les deux clés testées.
  - Compte : Leitung (`chefin`) du monde de démo.
- **Données de démo uniquement** :
  - projet du banc « BS TEST Frankfurt-Probe » ;
  - adresses `example.com` (RFC 2606) ;
  - 3 envois inventés : un « Termin » envoyé avec un Message-ID court, un « Erneut » envoyé avec un Message-ID **long sans espace** (pour tester la coupure), un « Manuell » en erreur `graph_403` sans Message-ID.
  - Aucun nom réel, aucune donnée de prod.
- **Build (D70)** : les 4 `VITE_SUPABASE_*` sont factices (`bauen()` du harnais) ; 140 assets ; grep des 4 valeurs réelles dans dist/ : 0, 0, 0, 0.
- **États** :
  - AUS : les deux clés absentes de `read_from` ;
  - AN : les deux clés à « an ».
- **Prise de vue** : Chromium, 390×844 et 1280×900, deviceScaleFactor 2, thème clair puis sombre (`data-theme=dark` et `prefers-color-scheme: dark`).
- **Script** : `c-versand-captures.mjs`, joint ici, lancé depuis la racine du dépôt (TZ=Europe/Berlin).

## Fichiers (16 captures)
`c-versand-{aus,an}-{390,1280}-{hell,dunkel}-karte.png` : la carte LN-Versand entière (capture d'élément).
`c-versand-{aus,an}-{390,1280}-{hell,dunkel}-ecran.png` : la fenêtre telle qu'on la voit, onglets en haut.
`releve.json` : le relevé détaillé par capture.

## Relevé par capture
| capture | pageerrors | erreurs console | débordement page | débordement interne | champ texte | lignes « von … » | lignes Verlauf |
|---|---|---|---|---|---|---|---|
| aus-390-hell | 0 | 0 | 0 | 0 | absent | 0 | 3 |
| aus-390-dunkel | 0 | 0 | 0 | 0 | absent | 0 | 3 |
| aus-1280-hell | 0 | 0 | 0 | 0 | absent | 0 | 3 |
| aus-1280-dunkel | 0 | 0 | 0 | 0 | absent | 0 | 3 |
| an-390-hell | 0 | 0 | 0 | 0 | présent | 3 | 3 |
| an-390-dunkel | 0 | 0 | 0 | 0 | présent | 3 | 3 |
| an-1280-hell | 0 | 0 | 0 | 0 | présent | 3 | 3 |
| an-1280-dunkel | 0 | 0 | 0 | 0 | présent | 3 | 3 |

« Débordement page » : `scrollWidth − clientWidth` du document. « Débordement interne » : élément de la carte dont le contenu dépasse sans défilement prévu.

## Ce que j'ai vu, capture par capture (à juger par M3)
- **AN, champ « Text für diesen Versand (leer = Standardnachricht) »** : libellé au-dessus, comme les autres champs ; zone de 4 lignes.
  - En 1280, la largeur est limitée (≈ 3/4 de la carte).
  - En 390, la zone prend toute la largeur et le libellé passe sur 2 lignes.
- **AN, ligne « von <adresse> · Message-ID <…> »** : petite, en couleur atténuée, sous la ligne de chaque envoi.
  - L'envoi en erreur ne montre que « von … », sans Message-ID, comme la fiche le prévoit.
  - Le Message-ID long se coupe proprement, en 1280 comme en 390, sans débordement.
  - En sombre, il reste lisible.
- **AUS** : ni champ ni ligne de trace. L'onglet Verlauf est celui d'hier (les bancs md5 `ln-versand-*-1204-aus` le garantissent déjà).
- **Rien qui dépende des deux clés, mais visible sur les captures** :
  1. En 390, la barre d'onglets défile : « Absender » et « Empfänger » sont hors champ à gauche (`button.pa2-reit` à −74 et 33 px), en AUS comme en AN. C'est une barre défilante, pas un débordement de page (0).
  2. Sur les captures **d'élément** (`-karte`), les éléments fixes de l'app restent dans l'image : barre du bas en 390 (« Projekte & Nachträge / Datencenter / Mehr »), bulle « J » et pastille « STAGING TEST » en 1280. Ils recouvrent une partie de la carte. C'est un artefact de la capture d'élément : sur les captures `-ecran`, ils sont à leur place. La pastille STAGING ne vient que du monde de banc.
  3. En 390, la pastille rouge « Fehler graph_403 » passe sous le texte de la ligne, alors que « versendet » reste à droite. C'est pareil en AUS : ce n'est pas lié aux deux clés.

## Clés à allumer après la pose
`ln:versand_text_1204` puis `ln:versand_spur_1204`, après relecture de ces captures par M3 et son GO. Je n'allume rien.
