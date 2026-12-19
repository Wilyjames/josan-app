# `perf:mz_schnell_1218` — « Mein digitaler Zwilling » s'ouvre plus vite (VITESSE 4, V2-MZ)

Ordre du Chef (19.12.2026) : « écrans du jumeau ultra rapides au démarrage ». Clé client `read_from["perf:mz_schnell_1218"]`.
Seul « an » allume ; carte absente, illisible ou toute autre valeur = AUS : le code d'hier, octet pour octet.
Lue par `src/modules/tagesbericht/mzGeteilt1218.js` (`mzSchnellAn`).

**Empfehlung: an** — rien n'est écrit, envoyé ni affecté ; mêmes lectures, mêmes droits, même écran.

**Profil** : jedes Profil mit „Mein digitaler Zwilling“ (Büro). **Lohn/Projekte : manuell, auf Wunsch des Chefs** — la paie n'est pas lue.

## Le défaut (mesuré)
À l'ouverture de « Mein digitaler Zwilling », la même lecture serveur `tagesbericht_mein_zwilling_lesen` partait 2 à 3 fois
au même moment : l'écran (`tagesbericht/components/MeinZwilling.jsx`, épinglé), le bloc V2 (`v2/ansicht/mz/host.jsx`) et,
Planspiel allumé, la ville (`planspiel1215/host/quellen.js`) — tous par `tagesberichtRepository.meinZwillingLesen()`.

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| chaque demande = un appel serveur | un appel EN VOL est partagé : ceux qui arrivent pendant qu'il court reçoivent sa réponse, chacun sa copie |

Rien n'est gardé après la réponse (« Erneut prüfen » relit le serveur) ; jamais d'une personne à l'autre (la personne
connectée fait partie de la clé) ; une erreur est partagée puis oubliée.

Allumer : `read_from["perf:mz_schnell_1218"] = "an"`. **Rückweg** : la remettre à « aus » (ou l'ôter).

## Partie BUILD : `geteilt-mz` (interrupteur de build `VITE_PERF_MZ_SCHNELL_1218`)
Mesuré (banc VITESSE `scripts/vitesse-1218/messen.mjs`, Fast 3G, CPU ×4, chefin) : ouvert pendant le démarrage, l'écran
n'apparaissait qu'à la fin du morceau `geteilt-spaet` (≈ 911 Ko gz, +26 s) : le morceau `tagesbericht` l'importait
statiquement pour ~22 de ses modules partagés (tagesbericht/hooks.js, conceptReste/EinZustand.jsx, q2/useSchlange.js,
planspiel1215/host/PlanspielTor.jsx…). Les réseaux de MZ, eux, ne coûtent qu'≈ 1,3 s.

| AUS (défaut : variable absente ou ≠ « an ») | AN (`VITE_PERF_MZ_SCHNELL_1218=an` au build) |
|---|---|
| le découpage d'hier — dist identique octet pour octet (vérifié) | ce que la Hülle statique de `tagesbericht/index.js` partage va dans `geteilt-mz` (fermé, hors du boot) : MZ ne tire plus `geteilt-spaet` |

Même code, mêmes modules, même ordre d'évaluation : seul le rangement des fichiers change (un fichier de plus sous assets/,
borne MAX_ASSETS 400). Allumer : ajouter `"VITE_PERF_MZ_SCHNELL_1218": "an"` à `build-schalter.json`. **Rückweg** : ôter la ligne et rebâtir.
Banc : `src/__tests__/vitesse4-mz/geteilt-mz-1219.test.js` (AUS : liste de groupes d'hier ; AN : geteilt-mz entre geteilt-ma et geteilt-spaet ; le plan).

## Banc
`src/modules/tagesbericht/__tests__/mz-schnell-1218.test.js` (AUS : 3 appels ; AN : 1 ; copies ; rien gardé ; changement de compte ; erreur).
Mesure AVANT/APRÈS : `docs/plan-1217/MESURE-VITESSE4.md`, section MZ.
