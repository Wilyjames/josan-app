# `fix:autonomie_ohne_deckel_1221` — plus de plafond d'autonomie par geste (Lohn, Lexoffice, Geld, Tausch, Projekte, geste nouveau)

Empfehlung: aus jusqu'à ce que COORD2 ait montré la liste ci-dessous au Chef (effets hors de l'app)

**Profil** : Geschäftsführung (Selbstständigkeit, Zwilling-Autopilot). Rechte unverändert.

* **Clé CLIENT ET SERVEUR.** Serveur : migration du bus docs/plan-1217/compte2/besoins/20261221090000_autonomie_ohne_deckel.sql
  (avec son inverse), posée par COORD2.
* **22.12 (C2-VITESSE P2, ordre COORD2)** : la SQL, posée à la main en prod le 21.12 (clé AN en prod), est remise dans le dépôt :
  `supabase/migrations/20261221950000_autonomie_ohne_deckel_1221.sql`, inverse
  `supabase/rollback/20261221950000_autonomie_ohne_deckel_1221_inverse.sql`. Même corps ; seuls les `alter function … rename`
  sont faits une seule fois (rejouable sans erreur sur la prod où elle est déjà posée). Banc :
  `src/__tests__/c2-vitesse-1221/zwilling-satz-1221-pglite.test.js` ④ (pose ×2, inverse ×2).
* **AUS par défaut** = l'app et le serveur d'hier, à l'identique.
* Ordre du Chef du 21.12 (C2-GARDES-RETRAIT-2, point 8). Modules : v2/autonomie/zulaessigkeit.js, v2/ausfuehrung/tore.js,
  lib/autopilot/autopilot.js, autopilotPlanung/tauschAuto.js, lib/vernetzung/wirkung/projekte.js ;
  22.12 (C2-GARDES-RETRAIT-4) : v2/autonomie/niveau4.js, zwillingRegler/selbst (selbst.js, SelbstWahl.jsx),
  planspiel1215/lesen/pupitre.js et host/pupitre/PultRegler.jsx.

## Ce que la clé AN débloque (liste exacte, à montrer au Chef avant de l'allumer)
| Geste | Avant | Clé AN | Effet hors de l'app |
|---|---|---|---|
| Lohn / paie (catalogue, Selbstständigkeit, V2, autopilote) | toujours niveau 1 | suit le Bereich « lohn », sinon « für alle Bereiche » ; autopilote : clé autopilot:lohn_1214 | ⚠ paie |
| Lexoffice (Tankbelege) | jamais automatique | corps d'avant 20261214160200 : annonce, puis Freigabe automatique (si autopilot:geld_1214 AN) | ⚠ argent vers Lexoffice |
| Geld (V2 tore) | toujours humain | suit autopilot:geld_1214 et le niveau | écritures comptables |
| Tausch inscrit dans le plan | jamais (TAUSCH_AUTO_FREIGEGEBEN=false) | inscrit seul au niveau ≥ 4 (autopilot:plan_1214), avec les garde-fous du bouton | ⚠ écrit dans le vrai plan |
| Projekte (Vernetzung) | plafond 2 (paie : 1) | aucun plafond client ; côté données : poser supabase/rollback/20261218600000_projekte_deckel_inverse.sql | ⚠ documents client |
| Geste V2 nouveau | interdit | « Vorschlag » (évalué un par un) ; zulaessigkeit : suit son Bereich | selon le geste |
| Mein Zwilling › Nutzen, niveau 4 (v2/autonomie/niveau4.js) | Lohn et Projekte « bleiben bei dir » | deux familles de plus (Projekte, Lohn) qui suivent leur Stufe lue ; phrase « Lohn und Projekte folgen der eingestellten Stufe » | affichage seul |
| Selbstständigkeit (zwillingRegler/selbst) | « Lohn: immer Stufe 1 », « Lohn bleibt immer bei dir » | « Lohn: wie überall, oder im eigenen Bereich » ; Bereich « Lohn » proposé si le serveur le rend | ⚠ paie (réglage) |
| Planspiel › Steuerpult (lesen/pupitre.js, PultRegler) | Ablauf de paie « Lohn: manuell », jamais réglé, « Alles auf Maximum (außer Lohn) » | Stufe lue, réglable, monté par « … auf Maximum » (le serveur décide) ; textes sans « außer Lohn » | ⚠ paie (réglage) |

## Pose (COORD2)
1. Poser besoins/20261221090000_autonomie_ohne_deckel.sql (vérifiée sur PGlite avec toutes les migrations : clé AUS → grenze et geld_autopilot_heute identiques ;
   clé AN → grenze de la paie 1 → 4 ; l'inverse rend 1). Inverse : besoins/20261221090000_autonomie_ohne_deckel_inverse.sql.
2. Montrer la liste ci-dessus au Chef, puis allumer la clé (read_from), avec autopilot:lohn_1214 si la paie doit agir seule.
3. Projekte : l'inverse de données 20261218600000 en même temps.
