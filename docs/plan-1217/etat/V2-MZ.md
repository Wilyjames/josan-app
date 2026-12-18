# État V2-MZ (plan 1217) — session_016ocQJbMfBHSM8ds3y5gbYd

## LOT 1 PRÊT — reprise/v2-mz-1218 a875754236 (§10.4 Mein Zwilling bureau, concept:v2_ecran_mz_1217) → pose l
## LOT 2 PRÊT — reprise/v2-mz-1218 238fce2a2c (§10.2 « Wo werde ich gebraucht? », concept:v2_libellen_1218) → pose l

## Lot C (LISTE-RESTE-V2-1218 : Dossier, « Warum? », liens planning ↔ dossier et retour) — branche reprise/v2-mz-c-1218
Base : origin/reprise/pose-1217-k @ d6d256a42d.

### C1 + C2 (codés, série commune en cours)
- src/modules/v2/ansicht/warum/{schalter.js, modell.js, ruecksprung.js, Warum.jsx} ; clé concept:v2_warum_1218 (AUS) ; fiche docs/schalter/concept-v2-warum-1218.md.
- « Warum? » §5.2 : Baustelle · Team ── Schicht ; conditions Besetzung, Abwesenheiten (nur ob), Fahrzeug, Material, Bett : geprüft / offen / unbekannt (source non lue → jamais geprüft), sources, « Davon hängt ab » ; suite Ausführung → LN → Freigabe → Bilanz → Rechnung « nicht gemessen ». Motif privé filtré.
- Lien du cas (10.1) : v2fall:1|id|empreinte|état|sources ouvertes|Baustelle|Schicht ; fallOeffnen → aktuell / veraltet (résumé des changements) / nicht_sichtbar (aucun libellé) / ungueltig.
- Retour : pile merken/zurueckholen/anwenden (position + focus au geste de départ, marqué visiblement).
- Hôte : Teile.jsx VerdiktBlock — import sur la l. 6 et `{children}{warumDazu(v)}` l. 48 (51 lignes, aucune ajoutée) → Lage, Wochenplan, Dossier, MZ.
- Tests : warum-1218 14/14 + Chromium 4/4 (Lage, Dossier ; 390/1280 clair/sombre) UTC et Berlin ; captures docs/v2-1217/warum/captures (8). Build 142, 0 hôte. Commit 8c7f782de0.


- C2 : warum/adresse.js — lien `?v2fall=` (jamais le #, consommé par l'auth) ; Wochenplan copie (V2WochenplanBand l. 12/18), Wochenplan réel (EchtAnsicht l. 13/37), Lage (V2LageKopf l. 16/41/44) : lignes existantes complétées ; cas ouvert + « Warum? » + aktuell/veraltet ; cas invisible : une phrase, aucun libellé ; retour : paramètre retiré (replaceState). warum-c2 9/9 UTC+Berlin ; Chromium 4/4 (scène « link » sur https://josan.test fictive interceptée). Commit b2c5524e49. Build 142, 0 hôte.
- Série commune 300 fichiers (L3 + tous les tests v2 + warum) UTC puis Berlin, en cours ; contrôle « Test Files » ET « Tests ».
- Coordination : V2 n'a rien codé sur reprise/v2-warum-1218 (2b5f2bb689, état seul) ; demandé qu'il s'arrête (même dossier ansicht/warum/).

- REPRISE du Lot C de V2 (ordre coord 18:04 ; reprise/v2-warum-1218 @341f01f673 lu et comparé) : repris sous la SEULE clé concept:v2_warum_1218, une seule fiche, un seul lien (?v2fall=) — warum/dossier.js (chaîne Bedarf → … → Zahlungseingang « noch nicht », conditions + « zur Quelle », « Was hängt davon ab? » par graph.js, Machbarkeitsnachweis, refus de droit « nicht freigegeben ») ; warum/DossierWarum.jsx (section « 6 · Warum? » du Dossier ; retour Dossier → Wochenplan, sélection + focus rendus, via ruecksprung.js). Hôtes V2Dossier.jsx (l. 11/49/94) et V2WochenplanBand.jsx (l. 12/20/52/56) : lignes complétées, 97 et 64 lignes. Non repris : link.js/version172 (doublon de mon lien), clé concept:v2_ecran_warum_1218.
- Bancs : warum-dossier 24/24, warum-dossier-aus 4/4 (à l'octet, fixture V2 relevée sur d6d256a42d), warum 14/14, c2 9/9, Chromium 4/4 (+ scène Wochenplan → Dossier → retour) ; gardes ecrans-172 / ecrans-echt / r34 / terrain verts ; UTC + Berlin. Build 142, 0 hôte. Commit 46892ad945. Série 302 fichiers relancée (r6).

- 19:00 UTC : fiche + ligne « Profil » (6fd3508b20) ; pose k @84201a787f (EN PROD) mergée → b3f5adb9ef (fichenIndex régénéré). Après merge : lot7-fortschritt-chromium 4/4, registre-recette 8/8, chiffres-einsatz 20/20, bancs warum verts, UTC + Berlin. Série r6 : UTC 302 fichiers finie (seuls rouges : ces 3, corrigés depuis par la k) ; Berlin en cours.

- 19:20 UTC : série r6 finie — UTC 302 (rouges lot7-fortschritt, registre-recette, chiffres-einsatz : tous verts après merge k) ; Berlin 302 (code mergé k) : 0 rouge (2 skips individuels hérités, fichiers verts). Build après merge : voir PRÊT. → LOT C PRÊT.

## Rouges hérités connus (pose k)
- COORD (18.12 17:28) : sur pose k @ d6d256a42d garde-lecteurs, pglite tagesbericht (201400) et zeit.test corrigés ; chiffres-einsatz et garde paie hotfix-wochenplan chez B.
