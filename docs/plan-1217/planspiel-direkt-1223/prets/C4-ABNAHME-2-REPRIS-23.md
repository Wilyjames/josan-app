# Les 23 lots REPRIS : où ils sont, leur clé (C4-ABNAHME-2, 24.12.2026)

**Comparé** : production = `a969fa5e268` ; tête A = `c4/h98-konto-1223` @ `7b6a26c8463` ; tête B = `c4/next-tout-1223` @ `b09e61e9e98`. Le commit repris est cherché dans l'histoire de chaque tête, et ses lignes dans les fichiers pour les reprises. Clés : `registre/stand-prod.json`, carte de 00:24. Lu dans le code, pas rejoué à l'écran.

**15 en production, 1 dans la tête A, 7 dans la tête B.** Trois restes à ne pas perdre, plus bas.

| Lot | Où | Clé |
|---|---|---|
| fix/k3-waechter-server | tête A (0aff3544c7a), **pas dans la tête B** | `unterkunft:nachfassen_nach_recht_1223` éteinte ; K7 la retient : elle cache un bouton à qui ne peut que lire |
| fix/luecken-fehlertexte-k1b | tête B (b1ba6a71cc6) | aucune |
| c4/app-a3-nichtgelesen-1223 | tête B (5fc134cab03) | aucune |
| m4/t42-p106-1114 | tête B (06e9005fc01, b1ba6a71cc6) | aucune |
| c4/css-tout-1223 | tête B (f8cf8cd816a) | aucune |
| c4/rouges-6-1223 | production (91cbd656cd9) | aucune, seulement des bancs ; sa réunion f3f90c02066 est dans la tête B |
| c4/zwilling-lohn-1223 | production (c3d631d02dd) ; **trois commits dans aucune tête** | `zwilling:lohn_kette_1223` éteinte, prévue avec la tête d'après 7b6a26c8463 |
| c4/h98-lohn-entscheidungen-1223 | production (09717c595e8) | `zwilling:nach_planspiel_1223` allumée |
| c4/h98-ma-lohn-1223 | production (314be967fb3) | `zwilling:nach_planspiel_1223` allumée |
| sim5/korrektur-kosten | production (les bancs du lot y sont) | aucune |
| m2/verw-c-konflikt-1112 | production | `material.fiche_fassung` allumée |
| c4/app-a1-baustelle-1223 | production (6341421f3a8) | `baustelle:karte_1223` éteinte, prévue |
| c4/personalkosten-summe-1223 | tête B (9d4df2c27ad) | `planspiel:personalkosten_summe_1223` éteinte, attend le oui du Chef ; migration 20261223540100 pas posée |
| c4/qm-ville-1223 | production (8e1bf3df697, 7b7faf2dd87), plus récent dans la tête B | aucune |
| a/l-audit-mix-1111 | production (d6423d9b4f4) | aucune |
| c4/s2-uebernehmen-1223 | tête B (c95657a5c03) | aucune à lui |
| c4/h98-mein-platz-1223 | production (ae474baad02) | aucune à lui |
| c4/h97-direkt-1223 | tête B, forme plus récente (raum « Ausgesetzt ») | `zwilling:aussetzen_1222` éteinte ; K7 la retient : le nombre « deux erreurs » n'est pas du Chef |
| feat/qcm-g1 | production (aa82f5fc6df) | `koordination:befund_wiederkehr` allumée ; `koordination:wiederkehr_melden_1223` éteinte, attend le Chef : elle fait naître des Aufgaben |
| fix/luecken-aufgaben | production (aa82f5fc6df) | `projekte:nachtrag_spur_1223` éteinte, prévue |
| fix/cockpit-k23-kachel-luecke | production (aa82f5fc6df) | `projekte:plan_ab_morgen_1223` éteinte, prévue |
| c4/srv2-leitwerk-1223 | production (fichiers) ; **migrations 20261223636000 et 638000 pas posées** | aucune ; attend le mot de SRV2 |
| fix/luecken-statistik | production (f7750e6c5cd) | `statistik.lohn_unbekannt_export` allumée |

## Trois restes
1. **`c4/zwilling-lohn-1223`** : e6d4a2240c1, 0a816b36016 et 1059837b492 ne sont dans aucune tête, et leurs lignes non plus. Il les faut avant d'allumer `zwilling:lohn_kette_1223`.
2. **`fix/k3-waechter-server`** : seulement dans la tête A. La tête B doit réunir la tête A, sinon il disparaît. 40 commits de A ne sont pas dans B.
3. **Migrations 20261223636000 et 20261223638000** : dans le code, pas dans la base.

# `ma:profil_ohne_akte_1223` : BON, mais elle n'aide pas à la connexion

Tête A @ `7b6a26c8463`, app montée, compte et mot de passe inventés, réponses du serveur de connexion inventées.

**Elle est déjà allumée en production** (COORD2 l'a écrit pour 20:40, et la carte de 00:24 le montre). J'avais lu une carte plus ancienne, H96 : mon erreur.

- **Quand la page s'ouvre** : la fiche disparaît pendant que l'app est ouverte. Clé éteinte : « Profil nicht gefunden. ». Clé allumée : la phrase et le mot de passe.
- **Mot de passe** à 360, 390 et 1440 px : 9 caractères et deux mots différents sont refusés sans appel ; ancien mot de passe et serveur en panne sont dits en allemand, la saisie reste ; un double clic ne fait qu'un appel ; après le succès, « Passwort geändert » et champs vides. Rien ne déborde, boutons de 44 px ou plus.
- **Ce qu'elle ne couvre pas** : un compte sans fiche dès la connexion ne voit jamais cette page. Il lit « Kein Mitarbeiter-Datensatz », sans mot de passe à changer (`App.jsx:3129`). C'était déjà ainsi avant.
- **Non fait** : mode sombre (le réglage du banc n'a pas changé l'app), vrai serveur de connexion.
