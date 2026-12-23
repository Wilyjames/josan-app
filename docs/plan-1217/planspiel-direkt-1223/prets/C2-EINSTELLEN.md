# C2-EINSTELLEN (compte 2) : paramètres, droits, cloche

Branche `c2/einstellen-1223`, base `reprise/c2-h96h-1223` @ c0a636e28fb. Je n'ai rien posé. Toutes les clés neuves sont livrées éteintes.

| Lot | Sha | Migration (inverse à côté, contrôle en tête) | Clé | Allumer ? |
|---|---|---|---|---|
| K2, le clic d'un message ouvre la bonne chose, sinon l'app dit qui peut | 3179550e26b (A5 lot 3), ec49c2a1503 | 20261223150100 | `glocke:weg_ehrlich_1223` | oui |
| K1, messages de tous les profils du compte, « Profil wechseln » | 0d0736ab147 + c6716e84ff1 | aucune | `glocke:alle_profile_1223` | oui |
| K3, menu du remplaçant, « heute in Vertretung für … » | 7ce792859cb | aucune | `rollen:vertretung_menue_1223` | oui, après C2 (horloge) et W2 ; il faut aussi `fix:vertretung_recht_1217` |
| C7, congé approuvé du bureau vu | 0982077250a | 20261223150000 | `fix:eine_abwesenheit_1217`, déjà allumée | l'effet est immédiat à la pose |
| W10, responsable des LN absent : le LN-Management envoie, l'app le dit | d4b5192abc6 | 20261223150200 | `ln:mail_ersatz_lnb_1223` | oui, après C7 |

## À la fusion
- Liste NACH de `vertretung-pglite` : ajouter 150000, 150100 et 150200. Je ne l'ai pas fait, `c4/tete-gardes-4-1223` change la même ligne.
- **W10 et P4** (`c4/app-ln-auto-1223` @ 7ece663f0a6) : fusion essayée. L'Edge et `kern.js` passent seuls. `LnVersandSchirm.jsx` : garder les deux imports. Puis `prets/C2-EINSTELLEN-w10-sur-p4.diff`, pour que la « Lage » juge comme l'envoi. Résultat sur cette fusion : lnVersand 97 verts, écran 22 contrôles verts.
- Ordre de W10 : migration, Edge `ln-mail`, app, clé. Edge posée avant la migration : elle garde le choix d'hier.
- W10 demande une adresse du LN-Management dans la liste des Absender, avec un Testmail réussi. Sans elle, l'écran le dit et rien ne part.

## Tests
- Bancs des lots verts en UTC et Europe/Berlin. K1 et W10 vus dans un vrai navigateur (1440 et 390, clair et sombre).
- Les 1314 fichiers voisins : sur K2 seul, une moitié en UTC, l'autre à Berlin.
- Rouges déjà là sur la base : nach-vollstaendig, dossier-warum-1219, ma-optionen-1219, ueberwachung-r8, app-kopplung ⑤ (import de plus de 20 s).
- Pas fait : suite entière sur la tête, K3 dans l'app montée, vraie base.

## Suite
W9 (objectifs), W8 (valeurs standard, un seul prix du litre), page « Einstellungen: was fehlt ».
