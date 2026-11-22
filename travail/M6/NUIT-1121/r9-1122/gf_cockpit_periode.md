# R9 · gf:cockpit_periode — « Monat / Quartal / Jahr au Zahlen-Cockpit » — staging seul, 22.11.2026

**Verdict : OUI avec réserve.** Tout marche et les montants sont identiques à ceux de la Statistik. Réserve : les boutons ‹ › sont trop étroits, et le titre de la période passe sur deux lignes à 390.

- Valeur avant : absente (AUS). Après : `"an"`, relue en base (17:57Z). **Laissée « an »** (verdict OUI avec réserve).
- Paquet servi au staging : index-CAgI4k_b.js (build annoncé fd93c08627). Compte : r9-m6-1117, profil **Geschäftsführung** (chefin) choisi à l'écran « Profil wählen » ; aussi le profil Einsatzleitung pour le cas « sans rentab ».
- Essais : AUS 17:21–17:23Z, AN 17:24–17:26Z, comparaison refaite avec gf:kachel_nicht_gemessen aussi allumée à 17:45Z.
- Garde réseau : l'hôte de la production est bloqué (0 requête partie vers la prod). Toute écriture (PATCH/POST/DELETE vers la base, RPC qui écrit, cloches) est **coupée** avant le serveur et notée. Rien n'a été écrit en base pendant l'essai.

## AUS vs AN (390 et 1280)
| | AUS | AN |
|---|---|---|
| Zahlen-Cockpit, Gesamtlage | pas de sélecteur ; indication « Geld: laufendes Jahr … (Jahr) » | sélecteur **Monat / Quartal / Jahr + ‹ ›** ; titre « 2026 », « 4. Quartal 2026 », « November 2026 » |
| Quartal puis ‹ puis › | — | 4. Quartal 2026 → 3. Quartal 2026 → 4. Quartal 2026 ; l'indication suit : « Geld: 3. Quartal 2026 — dieselbe Rechnung wie die Statistik (Quartal) » |
| Monat / Jahr | — | « Geld: November 2026 … (Monat) » ; Jahr revient au texte d'aujourd'hui |
| Défilement en travers | non | non (390 et 1280, aussi en Quartal) |
| Wochen-Übersicht, chefin (a `rentab`) | pas de bouton | bouton **« 📊 Quartalsbilanz »** ; il ouvre la Statistik sur **Quartal** |
| Wochen-Übersicht, Einsatzleitung (sans `rentab`) | pas de bouton | **pas de bouton** (correct) |
| Monat & Statistik, « Gesamt — alle geladenen Wochen » | pas de période | la période chargée est dite (« Aug 2026–Sep 2027 ») |

## Comparaison Cockpit / Statistik (condition de M3)
Même période des deux côtés, à 1280, Erlöse, Kosten gesamt et Gewinn :
| Période | Clé seule (AN) | Avec gf:kachel_nicht_gemessen aussi AN |
|---|---|---|
| Monat (November 2026) | identique | identique |
| Quartal (4. Quartal 2026) | identique | identique |
| Jahr (2026) | identique (et identique en AUS) | identique |

## Cibles (fiche : 44 px)
- Hauteur : 44 px pour tous les boutons, à 390 et à 1280.
- **Largeur de ‹ et › : 8 px à 390, 25 px à 1280** (la Statistik met 44 px de large à ses boutons). Difficile à toucher au téléphone.
- À 390, le titre « 2026 » passe sur deux lignes (« 20 / 26 ») ; « 4. Quartal 2026 » sur deux lignes aussi. C'est lisible, mais pas propre.

## Écritures, erreurs
- Cockpit et changements de période : **0 écriture**, 0 requête vers la prod.
- Écritures coupées vues pendant l'essai, aucune ne vient de la clé :
  - `PATCH app_state` : l'écran Statistik lui-même, une fois par visite. Même chose en AUS. Je l'ai ouvert plus souvent en AN pour la comparaison, et aussi par le bouton Quartalsbilanz.
  - `smart_konto_schreiben` (2×) : la synchro du livre d'ordres SMART, qui part toute seule après 60 s sur n'importe quel écran (reproduite sur « Berichte » sans toucher au Cockpit).
- Erreurs de page : 0. HTTP ≥ 400 : 0. Console : 0.

## Limites
- Aucun bouton qui décide ou écrit n'a été pressé. Seuls les sélecteurs, ‹ ›, les menus et le bouton Quartalsbilanz (navigation) ont été touchés.
- Pas recopié : les montants. Captures dans `scratchpad/r9-1122/gf3/shots/k1-*`, `k1seul/`, `k1k2/`, `sel-390.png`, `sel-1280.png` ; script `gf3/lauf.cjs`, sorties `gf3/out-k1-*.json`.
