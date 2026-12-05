# Lot ADMIN — l'Admin a un accès complet au module (M40-NZ)
Branche `m10/zwilling-admin-voll-1205` **@9544f12474**, partie de la prod du journal **2a6dfe85c4** (train21 ; contient train20 c64e02ad4e, train19, lots 29, 29-bis et 32). Auteur M40-NZ. Rien n'est posé.
Source : DEMANDE-TRAVAIL-M10.md, 05.12 09:36Z, point 2 (propriétaire, QCM : « GF + Admin complet ») ; M3 11:00Z (base, clé AUS serveur + client, banc AUS/AN, inverse, minutes, R17 + revue renforcée M3).

## Constat (carte du module, serveur et client)
- **Netz / Zwilling** (Steuerung, moteur, Leitung-Entscheid, Reglage, Schwellen, Eskalation, Leitstand, Cockpit, Messung, Vorschläge, Abläufe) : l'Admin écrit **déjà** comme la GF. Toutes les portes testent `tagesbericht_konto()` / `tagesbericht_ablauf_konto() = 'leitung'`, c'est-à-dire `sonder.vollzugriff`, donné à administrator ET geschaeftsfuehrung (20261028030000:387-388). Aucune fonction netz_* ne compare à administrator / geschaeftsfuehrung. Côté client, `istAdmin` (src/lib/roles.js:832) couvre master et chefin.
- **La seule différence serveur** : `public.tagesbericht_dialog_gf(uuid)` (20261125220000:220-231, jamais redéfinie) — « sonder.vollzugriff ET PAS administrator ». Elle décide :
  - `tagesbericht_dialog_lesen` : rolle « admin » / darf_schreiben faux pour l'Admin ;
  - `tagesbericht_rueckmeldung_schreiben` : 42501 « die Administration liest Rückmeldungen nur » ;
  - `tagesbericht_faden_gelesen` (rien écrit pour l'Admin), `tagesbericht_gf_punkt_erledigen` (42501), `tagesbericht_gf_punkte_offen` (darf_schliessen) ;
  - les cloches « Braucht GF » (dialog_gf_nachfuehren) et « Dringend » (gf_punkt_setzen), la cloche de réponse ;
  - Zielgespräche : darf_planen (lesen, uebersicht), planen / verschieben / absagen / protokoll / abschliessen.

## Le lot — 20261205102200 (minute 22, %15 = 7), clé `zwilling:admin_voll_1205` (AUS)
- `zwilling_admin_voll_an()` neuve (service_role, comme les autres clés).
- `tagesbericht_dialog_gf` redéfinie : le corps de 20261125220000 **à l'octet** (sans son « ; » final) + **un seul bloc** :
  `or (zwilling_admin_voll_an() and <profil actif> and sonder.vollzugriff)`. Clé AUS : le bloc ne joue pas → la fonction d'hier.
- Sous AN, l'Admin : écrit les Rückmeldungen, marque un fil lu, clôt les GF-Punkte, planifie / protocole les Zielgespräche, **et reçoit les cloches de la GF** (« Braucht GF », « Dringend ») — **ACCEPTÉ par M3 (13:04Z, « GF + Admin complet »)** ; banc : sous AN la GF et l'Admin les reçoivent, aucun autre rôle ni compte inactif ; sous AUS la GF seule.
- Les autres rôles : inchangés (Teamleiter, Mitarbeiter, comptes inactifs : refusés comme hier ; la GF : identique).
- **Client : aucun changement.** Les écrans suivent les champs du serveur (rolle, darf_schreiben, darf_schliessen, darf_planen ; AdminLeseQuelle lit darf_schliessen === false). Sous AN, « Nur lesen » disparaît de lui-même pour l'Admin. Une clé client séparée n'ajouterait rien, et pourrait seulement contredire le serveur (écran ouvert, serveur qui refuse) : pas de seconde clé — **ACCEPTÉ par M3 (13:04Z)** à la condition, prouvée au banc, que sous AUS la réponse du serveur à l'Admin, donc son écran, soit celle d'hier (darf_schliessen faux → « Nur lesen », rolle « admin », 42501 à l'écriture, darf_planen faux).
- **roles.js : inchangé** (aucune ligne à arbitrer). `tagesbericht_schreibt` (qui doit écrire un Tagesbericht) : inchangé.
- **Paie** : aucune table de paie, aucune donnée de paie lue ; la classe « paie » et ses plafonds (niveau 1, décision humaine) ne passent pas par cette fonction. Aucun DELETE, aucune écriture de données.
- Inverse `supabase/rollback/20261205102200_zwilling_admin_voll_inverse.sql` (forme D43) : 55000 sous la clé ; sinon le corps de 20261125220000 à l'octet, `zwilling_admin_voll_an` retirée ; rejouable.

## Banc neuf `src/modules/tagesbericht/__tests__/zwilling-admin-voll-1205-pglite.test.js` (15 tests)
Monde de la prod SANS 20261205102200, droits de production, comptes master (Admin), chefin (GF), teamleiter, chefin inactif, Mitarbeiter ; écritures en transactions annulées ; fil d'un compte bureau tiers (einsatzleiter).
- décor : master porte administrator, les deux ont sonder.vollzugriff ;
- **ROUGE d'avant** : sans la migration, la clé « an » ne change rien (l'Admin lit seulement, 42501 à l'écriture) ;
- ① dialog_gf AN : Admin vrai ; GF vrai ; Teamleiter / inactif / Mitarbeiter faux (comme AUS) ;
- ② lire : Admin « leitung », darf_schreiben vrai ; ③ écrire : Admin écrit une Rückmeldung, Teamleiter 42501 ;
- ④ darf_schliessen et ⑤ darf_planen vrais pour l'Admin ; GF et Teamleiter identiques AN / AUS ;
- ⓐ AUS (absente, « aus », « AN », « true ») = avant la migration, à l'identique ; l'écran de l'Admin sous AUS reste « Nur lesen » (champs lus par AdminLeseQuelle / DialogTagRahmen) ;
- cloches : AN → « Braucht GF » et « Dringend » à chefin + master seulement ; AUS → chefin seule ;
- ⓑ corps à l'octet + le seul bloc ; seules dialog_gf et zwilling_admin_voll_an changent, droits réémis ; ni DELETE ni paie ;
- ⓒ inverse : 55000 sous la clé, puis la fonction d'hier à l'octet, rejouable, et les mesures d'avant.

## Listes voisines (ajouts, aucune assertion touchée)
- `vertretung-pglite` NACH : + 20261205102200.
- `dialog-pglite` et `tagesbericht-basis-pglite` : leurs mondes « sans 20261125220000 » excluent aussi 20261205102200 (elle redéfinit tagesbericht_dialog_gf) — sans cela, 34 + 1 rouges en cascade (constatés, puis corrigés).
- ETAT-CIBLE.json / .md, fiche `docs/schalter/zwilling-admin-voll-1205.md`, manifest-abweichungen `ausstehend["20261205102200"]`.

## Preuve (décision 137)
- (A) la tête contient la prod du journal **2a6dfe85c4** (train21 ; fusions c64e02ad4e puis 2a6dfe85c4, sans rebase) ; bancs refaits après.
- (B) recouvrement avec le delta de prod : train20 → ETAT-CIBLE.md/.json et vertretung NACH (unions D59) ; train21 (M13 train 1, M14, inventaire des rôles) → vertretung NACH seule (union), aucune migration neuve. Aucune fonction SQL, table ni clé commune. Le lot ne touche ni tagesbericht_dialog* côté client ni les fichiers du hotfix Zwilling.
- (C) md5 du prosrc de base de `tagesbericht_dialog_gf(uuid)` (20261125220000, jamais redéfinie) : **d937232558aa77ca4802af5680525bc3** ; après 102200 : acdfcf8dee45e2d98980e8daf1ed1a3e.

## Bancs (`--maxWorkers=1`, flock), UTC ET Berlin
| banc | UTC | Berlin |
|---|---|---|
| zwilling-admin-voll-1205 (neuf, 15 tests) | 15/15 | 15/15 |
| tout src/modules/tagesbericht + droits (rechte/) + t12 + manifeste w2 + scanners de migrations + lauf4 + audit* + design* — 917 fichiers (tête 936a01f5b8 ; 9544f12474 n'ajoute que 3 tests au banc neuf) | 913/917 (4 bancs lauf4 réservés à Berlin) | **917/917 · 9 133 verts** |
| dialog-pglite, tagesbericht-basis-pglite, zielgespraech-pglite (+ 2 Chromium rejoués seuls) | 107/107 | 107/107 |
| rollen-inventar-wache, liens ⑦ | vert | vert |
| db-manifest vergleich | 0 écart | 0 écart |
| build factice (D70) | 140 assets, aucune valeur réelle | — |

Passes perdues (dit franchement) : la 1re a montré dialog-pglite et basis rouges (corrigés par ajout de liste) et deux bancs Chromium tombés par manque de mémoire de la machine (rejoués seuls : verts) ; la 2e a été arrêtée par la fusion de train21.

## Clés à allumer après la pose
`zwilling:admin_voll_1205` = an — après le GO de M3 (revue renforcée des droits) et la relecture de M13.
