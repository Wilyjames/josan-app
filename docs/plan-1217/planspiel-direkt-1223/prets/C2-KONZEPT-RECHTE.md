PRÊT · Teile `rechte` et `wochenkette`, `direkt/rechte.js`, `direkt/rechteHaus.js`, deux migrations · c2/direkt-rechte-1223 @ 331944e9e62c0ca5e39fa87a566c828e8b002a41 (remplace 30b19304cbb et 74fdb375a65) · égalité : sans script d'origine ; 15 profils joués sur le banc, puis dans la vraie page

FINI pour la ligne 27, sauf ce que « Pas prouvé » nomme.

**Pour COORD2 et C2-ROUGES-SUITE.** h96 ne contient que 74fdb375a65 : prendre le sha ci-dessus, sans lui les 13 autres profils n'ouvrent pas la page. h96 @ 48fd4451927 y est déjà réuni.
**Deux migrations de lecture à poser**, inverses écrites, aucune table, aucune donnée :
- `20261222152000_planspiel_lese_sicht_1223.sql` : ce que la session a le droit de lire. Sans elle, la page dit « Rechte nicht gelesen ».
- `20261222152100_planspiel_fassung_fakten_meine_1223.sql` : les faits ouverts de son propre profil, sans rien écrire. Sans elle, les Fälle hors direction sont « nicht gelesen ».

# Ce que chaque profil reçoit (banc PGlite, RLS, monde inventé, h96 @ 77d1bd000a4)
| Profil | Teile calculés | Refusés | Pannes | Montants en texte dans le paquet envoyé | Paie demandée |
|---|---|---|---|---|---|
| Geschäftsführung | 75 sur 75 | 0 | 0 | 103 | la somme par Baustelle seulement |
| Administrator | 75 sur 75 | 0 | 0 | 0 (103 avant filtre) | la somme par Baustelle seulement |
| les 13 autres | 73 sur 75 | 2 : Steuerpult des Abläufe, Verlauf des Zwillings | 0 | 0 (8 à 74 avant filtre) | aucune |

# Trouvé et corrigé
1. **La page ne s'ouvrait à personne hors direction** : l'hôte attend `Z_einst`, qui manquait chez les 13 autres. Il est maintenant livré vide (`null`) ; « Alle Einstellungen » dit « Für dein Profil nicht sichtbar » (une ligne dans `seite/einstell.js`, déjà sur le bus : page à rebâtir). Les réglages restent lisibles dans chaque maison. La proposition de K1 (118 réglages sur 135 lisibles) reste possible ; je ne l'ai pas prise.
2. **Gares et ponts** chez un profil sans Einsatzleitung : Teil `wochenkette`, lu avec ses propres droits. Un pont dont la source lui est fermée porte `zu: 1`.
3. **Une pièce fermée dans une maison ouverte** (documents des personnes chez Einsatzleitung et Teamleiter, signalé par K4) : « nicht sichtbar » au lieu de « nicht gelesen ». Règles de l'app seulement (`rechteHaus.js`).
4. **Somme de la paie par Baustelle** : plus demandée hors direction (décision de COORD2). Avant : lue par Teamleiter, Statistiker, Projektmanager et QM. Chez eux, le coût d'une Baustelle avec Schichten est dit manquant.
5. **Montants de D2** : retirés de la donnée par `ohneBetraege.js`, que l'hôte appelle avant l'envoi. Compté sur les 15 paquets.
6. **46 Teile auraient montré leur nom technique** (« einst_pult ») en cas de panne ou de refus : mot allemand ajouté, un test garde les suivants.

# Preuve, à rejouer
- `node scripts/planspiel-direkt-1223/profile.mjs --karte <CLES> --pakete <dossier>` : les 15 profils, et leur paquet.
- `node scripts/planspiel-direkt-1223/profile-pakete.mjs <seite> <public> <dossier>` : la vraie page avec chaque paquet, 1440 et 390. **210 contrôles sur 210** : sa ville, ses Fälle, environ 495 pièces, aucun montant hors direction, refus dits « nicht sichtbar ». Contre-épreuves : la direction voit bien des montants ; un paquet non filtré donné au LN-Management fait échouer le contrôle des droits (pas celui des montants : la page les masque aussi elle-même).
- Vitest `planspielFassung` : 701 sur 701, UTC et Berlin, sur le sha livré.

# Pas prouvé
- L'app montée avec un compte par profil, la vraie base, le téléphone. Paquets calculés avant le commit des noms de Teile, qui ne change pas les paquets.
- Sur le banc, `zwilling_fakten_lesen` est encore appelée une fois par passage : l'app tient déjà cette file et le code la reprend, mais je ne l'ai pas vu dans l'app montée. `zwilling_messung_lesen`, `netz_eskalation_lesen` et `netz_zwilling_verlauf` ouvrent aussi une écriture.
- « Freigegeben: nicht gelesen » chez Fuhrpark (gare 6) : sans doute un droit (Ist-Zeiten), pas vérifié → C2-PLAN-STUNDE.

# À lire par toute fenêtre qui remplace un `DB.query` : les portes qui existent (mesuré, 15 profils, banc, clés de CLES-CONTROLE-H94)

**1. `K.alle` échoue pour TOUT LE MONDE, direction comprise**, sur les tables sans droit de lecture pour un compte connecté. Il faut la fonction serveur :

| Table lue par le script | Porte | Qui la lit |
|---|---|---|
| zwilling_auftraege | `zwilling_auftraege_lesen(p text[])` | tout le bureau (chacun les siens) |
| zwilling_kette_woche | `zwilling_kette_woche_lesen()`, `zwilling_kette_woche_spanne(n)` | tout le bureau |
| zwilling_prognose_woche | `zwilling_lernen_lesen()` | tout le bureau |
| zwilling_selbststaendigkeit | `zwilling_selbststaendigkeit_lesen()` | tout le bureau |
| zwilling_regler_verlauf | `zwilling_regler_lesen()` (bureau), `zwilling_dossier_lesen()` (direction) | voir à gauche |
| zwilling_fakten | `planspiel_fassung_fakten()` (direction), `planspiel_fassung_fakten_meine_1223()` (les autres). **Pas `zwilling_fakten_lesen()`** : elle écrit (« a sonné ») | tout le bureau (chacun les siens) |
| zwilling_autonomie | `zwilling_autonomie_lesen()`, `zwilling_autonomie_einheitlich()` | tout le bureau |
| netz_steuerung_versionen | `netz_steuerung_versionen()` | direction seule |
| netz_motor_vorgaenge, _aktionen, _uhr, _einstellungen | `netz_motor_lesen()`, `netz_leitung_lesen()`, `netz_automatik_heute()`, `netz_messung(n)` | direction seule |
| zwilling_autopilot_uhr, zwilling_autonomie_messung, netz_motor_stufen | **aucune porte trouvée** : dire « nicht gelesen », ou une migration | personne |

Lisibles directement : event_log, unterkunft_entscheidungen, app_config, plan_wochen.

**2. Une table refusée par la RLS ne donne PAS d'erreur : elle rend zéro ligne.** Sans contrôle, la page dirait « 0 » :

| Table | Rend 0 ligne sans le dire à |
|---|---|
| ist_zeiten | kraftstoff, fuhrpark, material, projektmanager, unterkunft, fahrgemeinschaft |
| event_log | tous sauf direction, teamleiter, qm |
| kraftstoff_wochen | einsatzleiter, fuhrpark, material, projektmanager, unterkunft, fahrgemeinschaft |
| dispo_profile, papierkorb | tous sauf la direction |
| antraege_kv_eintraege | tous sauf la direction ; lohn en voit une partie |

Le Teil `rechte` livre `RECHTE` : pour chaque table et chaque clé, `offen`, `teil` (une partie), `zu` (rien), `leer` (vraiment vide).
Dans ton Teil : `braucht: ['RECHTE']`, et une valeur dont la source est `zu` est « für dein Profil nicht sichtbar », jamais 0 : `zahl(K.RECHTE, ['ist_zeiten'], valeur)`. Un Teil qui lit d'autres clés de app_state les nomme : `schluessel: ['state:…']` ou, comme le socle, `'app_state#state:…'` dans `tabellen`.
