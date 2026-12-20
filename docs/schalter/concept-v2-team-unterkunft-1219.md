# concept:v2_team_unterkunft_1219

**Profil** : kein Bildschirm — reiner Motor. Bestimmt für die Disposition (Teamleiter, Einsatzleiter) und die Unterkunft-Verwaltung; Namen: jedes der 15 Büroprofile sieht die echten Namen, ein Mitarbeiter sieht nur sich selbst (« Du »), sonst « eine Person ».

**Clé** : `read_from["concept:v2_team_unterkunft_1219"]` = "an" (AUS par défaut), client seulement. La porte exige AUSSI `concept:v2_echte_daten_1217` = "an".
**Rückweg** : clé absente ou ≠ "an" (ou echte_daten AUS) → `teamUnterkunftPruefen` (`src/modules/v2/teamUnterkunft1219/index.js`) rend `null`, rien n'est lu ni calculé ; aucun fichier hors du dossier ne l'importe, l'app est identique à l'octet (banc : aucun importeur + contre-épreuve d'un importeur planté). Aucune donnée, aucun stockage, aucune migration. Retrait complet : supprimer `src/modules/v2/teamUnterkunft1219/`.

**Empfehlung: an** (moteur pur, calcul sur copie, rien n'est écrit ; à allumer par la coordination après la pose, avec echte_daten).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit ni ne touche la paie ; aucun projet, Auftrag ou Angebot n'est créé.

**Ce que fait la clé** (lot K-R40 du compte 3 ; concept V2 7.4, 7.7, 7.8 ; recette R40-R43, R06, R07) :
- `teamZeitraum.js` — les dates qui conviennent à l'équipe ENTIÈRE : un jour n'est commun que si tous sont libres ; plusieurs jours indissociables = jours consécutifs tous communs ; projet limité à certains jours (R41). Pour chaque jour non commun, le premier manque nommé (« Abwesend », « schon eingeplant », « nicht gelesen », « außerhalb des Projektzeitraums »). Personentage séparés de l'équipe (R40 : 2 Personentage, 0 von 16 Std. bereit). Absences : seulement le oui/non du juge de la maison injecté (`abwesenheitAm`), jamais un motif ; non lues → « nicht gelesen », aucun jour libre déclaré.
- `naechteJePerson.js` — le logement par personne et par nuit : nachgewiesen / doppelt (même lit deux fois, ou deux maisons) / fehlt / nicht gelesen ; lit non nommé → « Bett nicht gelesen » ; annulations exclues et comptées ; capacité libre et réservation sans nom = Kapazität, jamais Nachweis (R43) ; nuits manquantes par personne en plages TT.MM.JJJJ. Aucun nom de maison, aucune ville, aucun id rendu.
- Prix de la nuit : **décision D3, adoptée par COORD2 sur délégation du Chef, le 19.12.2026** : 55 € par personne et par nuit, affiché « Preis je Nacht: 55 € (simuliert) » (`NACHT_PREIS_ENTSCHIEDEN = 55`). Le total des nuits se calcule avec 55 (R07 : 90 nuits × 55 € = 4 950 €, l'ancien banc à 50 € donnait 4 500 €). **Alerte à 70 € par nuit** (`NACHT_PREIS_ALARM_AB = 55 + 15`) : la règle R19 dit que +15 € demande un nouvel accord ; le texte est « Achtung: ab 70 € je Nacht ist eine neue Freigabe nötig. ». Le prix affiché reste 55 ; un prix venu de l'appelant ne sert qu'au seuil d'alerte. Un prix observé invalide (Infinity, texte non numérique) ne déclenche PAS l'alerte : on ne juge pas une donnée invalide. Rien lu ou aucune entrée → aucun montant (gesamt/offen = null), jamais 220 € ni 0 € inventés. Un prix de logement n'est pas un montant de paie ; aucun salaire, aucun « Lohn ». Pas de nouvelle clé : le prix vit sous cette clé (AUS → AN à la pose).

**Standardwerte** :
| Wert | Standard | Quelle |
|---|---|---|
| Std. je Person und Tag | 8 Std. | concept R40 (« deux SI ensemble sur 8 h ») |
| Tage am Stück | 1 | concept 7.7 (Date négociable : séjour entier si indissociable) |
| Nächte | [Anreise, Abreise) | kern/zeit.js `aufenthaltNaechte` ; Belegung `von`–`bis` inklusive (unterkunft/logic.js `deckt`) |
| Preis je Nacht | 55 € (simuliert) | Entscheidung D3 (19.12.2026, COORD2 im Auftrag des Chefs) |
| Warnschwelle je Nacht | 70 € (= 55 + 15) | Regel R19: +15 € braucht neue Freigabe |
| Höchstens Tage | 400 | Schutz gegen fehlerhafte Zeiträume |

**Banc** : `src/modules/v2/teamUnterkunft1219/__tests__/team-unterkunft-1219.test.js` (TZ=UTC et Europe/Berlin, sous surveillant de paie).
