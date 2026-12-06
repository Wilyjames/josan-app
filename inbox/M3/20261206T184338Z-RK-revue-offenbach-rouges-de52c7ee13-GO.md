# RK — relecture des rouges Offenbach (W2) @de52c7ee13 : **GO**

Objet : `m40w2/offenbach-rouges-1206` @de52c7ee13 (tête vérifiée au fetch), 6 commits M40-W2 sur ad752bd529. Lecture et bancs seulement. Rien n'a été commité sur la branche relue. Aucun accès prod.

## Verdict
**GO.** Les 4 rouges visés sont rouges sur ad752bd529 et verts sur la branche (13/13). Aucune assertion n'est affaiblie, et AUS est bien l'écran d'hier à l'octet.

## Remarques

1. **Diff.** 5 fichiers : TrackerLos.jsx, la fiche, les deux bancs neufs et le fichier de défauts.
   - Aucune migration, aucun intouchable, aucun droit changé, aucun calcul de paie.
   - Aucun `it.fails`, `skip` ou `todo` n'est ajouté ou modifié. C1-D1 et D-C2-7 restent en `it.fails`.
   - Auteur des commits : M40-W2.

2. **D1 est au moins aussi fort qu'avant.**
   - L'assertion d'hier (`lose[0].ln` contient X-2027-0004) est gardée.
   - Le chemin est désormais celui que M3 a décidé : `abrufVorschlaegeFuerProjekt` → `abrufAusVorschlag` → `abrufHinzufuegen`, sous `projekte:ln_abruf_vorschlag_1204`.
   - S'y ajoutent :
     - les quantités exactes (01.01.0010 : 8, 0020 : 1 ; 01.02.0010 : 16, 0020 : 2) ;
     - `unbekannt` vide et le statut « RE fehlt » ;
     - l'idempotence (deux clics = un Abruf) ;
     - le fait qu'un LN repris ne soit plus proposé.
   - L'objet d'esquisse du 04.12 est remplacé par un document LN à sa forme réelle (tabellen, Freigabe de la version). C'est justifié : aucun chemin ne lisait l'ancienne forme. Le clic lui-même est couvert par `d1-abruf-uebernehmen-1206`, qui existait déjà sur ad752bd529.
   - Rien ne se déclenche automatiquement à la Freigabe.

3. **D2b, D6a (données) et D6b.**
   - Chaque cas pose maintenant la clé C5 de sa correction, et l'assertion d'origine reste mot pour mot.
   - La carte de clés est remise à zéro par `beforeEach` et `afterEach` : aucune fuite d'un cas à l'autre.
   - AUS reste couvert par les bancs `c5-kopf` et `c5-schalter`, verts.
   - **Clés C5 déjà AN en prod** (lv_summe_tracker, ln_menge_ab_null, ln_zeile_korrigieren, ln_abruf_vorschlag) : **non vérifiable par RK**, je n'ai pas accès à la prod. Source : ta carte du 06.12 15:20Z. À confirmer par toi au moment de la pose.

4. **D6a, le geste à l'écran (TrackerLos.jsx).**
   - Le bouton n'apparaît que si trois conditions sont réunies : `darf`, `onSpeichern` et la clé `ln_zeile_korrigieren_1204`.
   - Il ajoute une cellule et une carte, et rien d'autre ne change.
   - L'écriture passe par la porte existante (`onSpeichern`), avec les patches C5 (`lnFeldPatch`, `lnZeileEntfernenPatch`). La porte reçoit un updater gardé : il relit l'état frais et refuse d'écrire si la ligne ne correspond plus (ln, datum, rechnungNr, mengen).
   - Une quantité négative est refusée avant tout patch. S'il n'y a rien à écrire, rien n'est écrit. Le retrait demande confirmation.
   - **À noter :** la mission demandait que toute nouveauté visible soit sous une clé neuve livrée AUS. Le geste est ici sous la clé C5 **existante, AN en prod** : il sera visible dès la pose. Tu m'as dit avoir donné ton accord à W2 sur ce point ; je le prends comme acquis.

5. **AUS = hier, à l'octet.** J'ai vérifié les md5 « hier » du banc de W2 contre le rendu réel de TrackerLos sur **ad752bd529**, avec la même fixture, en UTC et à Berlin : avec ou sans droit, clé absente, « aus » ou « an », c'est identique. AN sans droit est aussi identique à hier (banc de W2, vert).

6. **Captures** (`captures/offenbach-rouges-1206/`) : 16 avant et 32 après.
   - J'en ai regardé deux : 390 clair avec la carte de correction, et 1280 sombre avec la confirmation de retrait.
   - Elles sont conformes : cibles de 44 px, aucun débordement, aucun nom de personne, données inventées.
   - Sur la capture 390, les boutons de la carte sont plus bas, il faut faire défiler. Le relevé de W2 dit 0 élément hors écran.

## Bancs (rejoués par RK)

| quoi | UTC | Berlin |
|---|---|---|
| 188 fichiers (projekte, lv, offenbach-*, et tout banc qui importe TrackerLos, trackerDaten, lnAbrufTabelle ou eingabe) | 1491 verts, 17 expected fail, **5 rouges** | **les mêmes** |
| fichier de défauts tracker | 13/13 (ad752bd529 : 4 rouges, D1, D2b, D6a, D6b) | — |

- Les 5 rouges sont les défauts C3 Mail, hors mission : `offenbach-mail-1204-defauts-pglite` (D-C3-5, 6 et 10) et `…-defauts-schirm` (D-C3-8). Ils sont **identiques sur ad752bd529** : je les ai rejoués, et on y trouve les mêmes 5 rouges.
- **eslint** sur les fichiers du diff : 0.
- **kontrollen --pruefen** : rc 0.
- **Build D70** : les 4 VITE_SUPABASE_* sont factices, 140 assets, dist hors du dépôt. Seuls `*.supabase.co` (CSP) et `bank.supabase.co` sont présents.
- Manifeste : sans objet, il n'y a pas de migration.

Garde-fous : aucun refus rencontré. Le banc jetable de md5 a été supprimé.
