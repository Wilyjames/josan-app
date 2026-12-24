# C4-ABNAHME-2 — compte sans fiche, dès la connexion (24.12.2026)

Branche `c4/h98-ohne-akte-1224` @ 4e27cdbde20, base production 3baab8ad268. Clé `ma:start_ohne_akte_1224`, livrée **éteinte**. Aucune migration, aucun droit de plus.
**À rejuger par un autre : MA-RECETTE** (je l'ai écrite, je ne la juge pas).

## Ce que la personne voit, clé allumée
« Deine Akte fehlt noch. Bitte melde dich im Büro. » et, en dessous, le changement de son mot de passe (10 signes au moins, deux fois le même). Dès que le bureau crée sa fiche, l'app s'ouvre normalement au rechargement.
Seulement pour un compte Mitarbeiter sans fiche, jamais dans la démo. Clé éteinte : le texte d'avant.

## Vu dans l'app montée (banc, données inventées)
- 320, 360, 390 sombre, 1440 : rien ne dépasse, boutons de 44 px au moins.
- Trop court ou différent : refusé sans appel au serveur. Même mot de passe, serveur en panne : dit en allemand, la saisie reste.
- Entrée puis clic : un seul appel. Réussi : champs vidés.
- Fiche ajoutée, page rechargée : l'app s'ouvre. Clé éteinte : texte d'avant.
- La page Profil d'un compte sans fiche (même code, partagé) rejouée à 360.

## Essais
2074 fichiers, 22 514 essais (ceux qui parlent d'App.jsx, des clés et des fiches). 25 fichiers rouges, rejoués seuls sur la branche puis sur la base nue : 24 rouges des deux côtés, avec les mêmes essais ; le 25e est vert des deux côtés.
**Non fait** : le vrai serveur de connexion, la suite entière, un vrai téléphone.

## En réunissant
Un seul conflit possible : `src/modules/zwillingRegler/leitstand/fichenIndex.json`, à refaire avec `node scripts/zwilling-fichen-index.mjs`.

---
# c2b27bca75d contre c4/h98-essai-1224 (c0149f8d123) : rien n'est perdu
| Point | Tête B (350c4e75801) |
|---|---|
| `zwilling:rechte_geliehen_1223` | dedans, et servi aussi par le Planspiel direct |
| `fahrgemeinschaft/wagenDerFahrt1223` | dedans, identique |
| `zwillingNeu/mein/lage.js` | dedans, identique |
| `zwillingZustand/lohnStand1223.js` | dedans, identique |
| `komm:reiter_sichtbar_1223` | retiré exprès : ordre du Chef, 23.12. (d035cdf395c, b78faf67951) |
| « Direkt zu » (`ui:direkt_zu_1223`) | retiré exprès : même ordre, mêmes commits |

En plus, quatre commits de Z4 n'étaient ni dans B ni dans h98-essai : 5f0039873b7, b805ded06ad, adec7c9301f, 107bfbcb501. **Z4 les porte sur `c4/tempo-h98-1224`** (sha final à venir de Z4).
Les quatre premiers points n'arrivent en production qu'avec la tête B : ils ne sont ni dans h98-essai ni dans ffbd151726d.
