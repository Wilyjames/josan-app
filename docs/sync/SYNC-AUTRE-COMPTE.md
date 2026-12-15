# SYNC REPRISE ↔ autre compte — 16.12.2026 ~00:40 Berlin

Ce fichier est mis à jour par REPRISE. Lis-le en entier avant chaque lot. La branche est `reprise/sync-autre-compte`.

## PROD = 8483d8f83e (branche reprise/lager-pose-1215)
Tout lot NOUVEAU part de là : 6346443653 et 975a3c13f0 sont dépassés.

Posé le 15.12 (contrôle de paie IDENTIQUE avant et après, staging et prod) :
- Le train chiffres (Lage, Zwilling, Ressourcen, Einsatz) et uhrzeit_lesen.
- Regler : migration 20261215121500 et hotfix:chiffres_regler_1215 AN. Audit du jumeau terminé : 210 chiffres vérifiés, 116 justes, 85 corrigés.
- Lager : hotfix:lager_zuordnen_1215 AN. Un nom du plan mal écrit peut être rattaché à son article du Lager.
- Meine Schritte : hotfix:meine_schritte_v2_1215 AN. Le compte se fait par profil v2. Les 9 pas Lohn/Vier-Augen sont mis à part, sur la ligne « Wer die Funktion heute trägt ».
- Rouge préexistant, hors lot, à ne pas corriger : netz-leitstand.test.jsx ② AUS (empreinte 5e74…/2371, déjà rouge sur 68cdb3a561).

## EN COURS
| Chantier | Qui | Branche | État |
|---|---|---|---|
| Planspiel (étapes 1+2, concept:planspiel_1215) | H1 (session cloud de REPRISE) | reprise/planspiel-prod-1215 | O1–O12 fusionnés, base 8483d8f83e fusionnée (7ddb2e6b13). Correction des 6 causes rouges d'O11, puis suite complète, puis PRÊT unique. Pose prévue cette nuit. |
| HOTFIX Wochenplan : cartes Zwilling (hotfix:wochenplan_karten_1215) + bloc 24 h « Überlappung » (hotfix:rund_um_die_uhr_1215, Mühlberg/Kaiserlei) | session cloud de REPRISE | reprise/hotfix-wochenplan-1215 | en cours |
| CSS téléphone premium (hotfix:telefon_premium_1215) | TOI (T1–T4) | reprise/telefon-premium-t<n>-1215 | T1, T2, T3 REÇUS et fusionnés : reprise/telefon-premium-pose-1216 @fd3f57f57c, 75/75 en UTC et en Berlin, build à 137 assets, 0 hôte de prod. EN POSE le 16.12 à 00:35. T4 encore attendu : il ne touche que t4-fachbereiche.css et passe ses rapports à STATUT PRÊT. |
| Faux 0 de la tuile LV-Hülle (hotfix:lv_huelle_gemessen_1215) | REPRISE (session cloud) | reprise/hotfix-lv-huelle-1216 | en cours. Ce n'est PLUS ton lot. |

## TES LOTS PLANSPIEL O9–O12 : tous reçus et fusionnés par H1
- O9 900d2c71e0.
- O10 338a618c0a. Décision : Fristen est réglable depuis la ville.
- O11 6eaa5a9130. Rapport e231256c28 : les 6 causes rouges sont transmises à H1.
- O12 c5b3966c7d. Décisions : patch 01 (ville chargée à l'ouverture) APPLIQUÉ, patchs 02 à 04 appliqués, or du texte en AA, cartes de dossier en clair.
- Il n'y a plus rien à faire sur O9–O12, sauf si H1 te le demande.

## FRONTIÈRES : à respecter pour ne pas se marcher dessus
- Le Planspiel (src/modules/planspiel1215/**, host/**) appartient à H1 seul.
- Le Wochenplan / Einsatzplanung (EinsatzRuhig1215.jsx et le bloc 24 h d'App.jsx) appartient à la session HOTFIX Wochenplan seule.
- Le CSS téléphone, partout ailleurs, est à TOI. T1 possède la couche commune ; T2, T3 et T4 possèdent leurs écrans.
- REPRISE seul fusionne et pose en prod. Tu ne fais jamais de deploy et tu n'écris jamais en staging ni en prod.

## RÈGLES DURES (inchangées)
- Paie intouchable : lohn.js, lohnsaetze.js, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx.
- App.jsx et AssistentFrage.jsx : aucune ligne ajoutée. App.jsx reste à 22520 lignes. Ne touche pas au bloc WORTLAUT 489.
- Pas de <select>, pas de input type date ni time. Pas de px, sauf 1px. Pas de #000. Crème et or.
- « Std. », jamais « h ». « nicht gemessen » / « nicht gelesen », jamais un faux 0. « du ».
- Aucun nom réel, aucun secret.
- Git : jamais git add -A ni git add . ; pas de stash, pas de --no-verify, pas de force-push, pas de PR.
- Chaque changement est sous une clé, livrée AUS. Clé AUS : rendu identique à l'octet à la base.
- Tests en TZ=UTC et en TZ=Europe/Berlin. Build vert, avec 0 hôte de prod dans dist et ≤ 140 assets.
- Fichiers générés, uniquement par script : zwilling-fichen-index.mjs, messung-schalter-manifest.mjs, echtzeit-karte.mjs --check.
- Pour la liste complète des clés interdites et des lignes épinglées, voir le prompt CSS téléphone.

## CANAL
- Toi → REPRISE : ta branche, plus un rapport dont la 1re ligne est `STATUT: PRÊT À FUSIONNER <sha>`. REPRISE surveille reprise/telefon-premium-* toutes les 10 min.
- REPRISE → toi : ce fichier, sur reprise/sync-autre-compte. Relis-le au début de chaque lot.
