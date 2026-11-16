# FUHRPARK COMPLET (dans la limite de mon compte) — RENDU · S4 RE-MESURE 24.10

> **⚠ Repartage reçu après le premier rendu (d2, 17h51 UTC) : mon compte n'est
> plus que `p-rolle-fuhrpark`.** `p-rolle-material` est repris par une
> nouvelle ligne **S4B**, qui porte désormais le chapitre 14, ses DEP et ses
> oracles de stock à partir de maintenant. Le relevé Material ci-dessous (3
> oracles, X04 Material, clause 555, DEP-material) a été mesuré et poussé
> AVANT ce message : il reste valable comme état constaté au 24.10
> ~17h41-17h47 UTC et peut servir de point de départ à S4B, qui est libre de
> le rejouer. Mon compte `p-rolle-material` a été correctement fermé
> (`fermerCompte`, aucun contexte resté ouvert) avant la réception de l'ordre.
>
> **18h00 UTC — précision de d2 : fuhrpark (chapitre 11) reste À MESURER EN
> ENTIER.** Complété ci-dessous : S052-S057 (véhicule/permis, affectation
> dans le temps, remise/restitution, Postfach/ADAC/TÜV, panne, assurance et
> coûts), en plus des DEP-fuhrpark et X04/X17/X19 déjà rendus.

**Tête** : branche `sim5-remesure-s4`, base `origin/sim5/kampagne` (8f96401ec,
23.10). Mesuré le 24.10.2026 ~17h41-17h55 UTC (19h41-19h55 Berlin), staging en
ligne, build servi **`index-Cj1OXjO1.js`**, comptes `p-rolle-fuhrpark` et
`p-rolle-material` seuls. Aucun objet de jeu semé par cette passe (déjà semé
par les lignes précédentes). Une seule écriture volontaire : le test X04
(refusée, rien n'a persisté).

Chiffre nu des bancs (pas de banc vitest pour cette ligne — mesure d'écran
seule) : **0 correctif**, cette ligne mesure, ne corrige rien.

Relevé détaillé et sanitisé : `IST-24-10.json` (même dossier). Captures :
`evidence/REMESURE-24-10-S4/` (aucune capture ne montre une personne hors des
cinq salariés du jeu ; les écrans qui exposaient la fiche réelle du staging
partagé — Führerschein-Datenbank, Fahrten je Fahrzeug, Übergabe-Protokolle
détaillées, Fahrzeugliste pleine — n'ont été ni poussés en JSON brut, ni en
capture : seuls les faits concernant Alice/Benoit/Cem/Daria Muster et Elena
Beispiel sont extraits ci-dessous).

## ÉCARTS

| id | quoi | soll | ist | preuve |
|---|---|---|---|---|
| ABW-FUHRPARK-03 (reconfirmé) | DEP-fuhrpark-M01 : Alice Muster a signé une Übernahme de SIM5-VA (×2, 21.10.26, 100 km, « Schäden/Strafen übernommen ») | Fahrzeugliste doit montrer SIM5-VA assigné à Alice Muster | Fahrzeugliste affiche **« niemand zugeordnet »** pour SIM5-VA, le 24.10, après les correctifs posés | `IST-24-10.json#dep_fuhrpark[0]`, `evidence/REMESURE-24-10-S4/datencenter-depuis-fuhrpark.png` (Übernahme · SIM5-VA · 100 km · Alice Muster · 21.10.26, ×2) |

Un seul écart confirmé et chiffre à chiffre dans mon périmètre ce jour — il
**n'est pas nouveau** (nommé par S1-ma/coordination le 22.10), mais il
**persiste** après les correctifs de cette semaine : à corriger (train
Fuhrpark/App.jsx ou src/modules/fuhrpark, selon où l'assignation réelle se
perd entre l'Übernahme et l'affichage « zugeordnet »).

## Chapitre 11 (S052-S057) — statut par étape, compte `p-rolle-fuhrpark`

| étape | quoi (contrat) | constat du 24.10 | statut |
|---|---|---|---|
| S052 | Fiche véhicule (catégorie/places/dispo/dates), permis lié au bon conducteur, alertes lues avant affectation, paramètres Verbrauch relus | Fahrzeugliste (12 véhicules) : chaque fiche porte statut VERFÜGBAR, TÜV, l/100km, conducteur « seit <date> » ; `EINSTELLUNGEN — VERBRAUCH (AUTO & BUS)` en tête d'écran : Auto 8 l/100km, Bus 12 l/100km ; Führerschein-Datenbank lie bien permis↔conducteur (FS-SIM5-M0x) ; TÜV-Ampel (légende rouge/orange/vert) présente, aucune alerte active sur les 3 véhicules SIM5 (TÜV 2026/2027) | PASS |
| S053 (×5 M0x) | Bonne personne liée au véhicule sur la bonne période | Auto↔Mitarbeiter (Führerschein-Datenbank) : M01/M03/M05 ont un permis saisi, M02/M04 non ; aucune colonne « AUTO » n'affiche de véhicule pour aucun des 5 (voir observation secondaire, incohérence avec Fahrzeugliste) | voir DEP-fuhrpark ci-dessus (ÉCART M01, BLANC M02-M04, PASS M05) |
| S054 (×5 M0x) | Remise/restitution signée, papier distinct, restitution après mission consignée | Datencenter → Übergabe-Protokolle : SIM5-VA 2 Übernahme (Alice, 21.10.26), SIM5-VC 1 Übernahme (Elena, 21.10.26), SIM5-VB 0 Übernahme (1 seul document photo, pas de protocole). Aucune restitution (Rückgabe) après mission trouvée pour aucun des 3 véhicules SIM5 | PARTIEL — M01/M05 : protocole signé existe (remise) mais pas de restitution ; M02-M04 : BLANC (rien tenté) |
| S055 | Fahrzeugpostfach range par véhicule/catégorie, ADAC conserve protection/dates, échéances retrouvées | Fahrzeugpostfach (12) : les 3 véhicules SIM5 y ont leur propre section ; ADAC-ÜBERSICHT (4/12) : `ADAC-SIM5-VA/VB/VC · BIS 2027-10-31` pour les 3 ; TÜV & Wartung : les 3 montrent TÜV + statut `✓ IN ORDNUNG` | PASS (existence et dates confirmées ; contenu détaillé du Postfach par pièce non audité ligne à ligne) |
| S056 (×5 M0x) | Une panne de B (M03/M04) est déclarée, estimée, suivie | **Ereignisse (13 au total) : AUCUNE n'est liée à SIM5-VA/VB/VC** (filtre « SIM5 » sur les lignes de l'écran : 0 résultat) | **BLANC-S4-CH11-01** — voir BLANCS |
| S057 | Assurance garde sa période, dépense garde catégorie/date/montant, une seule source par facture, trajets connus restitués, Verwaltung consulte avec ses droits | Versicherung (3) : les 3 véhicules SIM5 ont une police active `VERS-SIM5-VA/VB/VC`, 01.11.26→31.10.27, montants distincts (120€/180€/120€) ; Kfz-Kosten : déjà testé (X04 PASS, une ligne SIM5-VA à 55€ existe, catégorie/date/montant conservés) ; Fahrten je Fahrzeug : aucun trajet pour les 3 véhicules SIM5 (cohérent avec « kaum genutzt (0%) » vu sur Fahrzeugliste, rien à restituer) | PASS pour les volets fuhrpark ; P05 (Verwaltung) hors de mon compte — BLANC |

## BLANCS

| id | quoi | cause | ferme quand |
|---|---|---|---|
| BLANC-S4-REMESURE-01 | 3 oracles MATERIAL-STOCK (ISSUED=3, PARTIAL=5, RETURNED=10, pièces) | MAT-DUR-01 est un objet unique et partagé, ré-exercé par plusieurs lignes sur plusieurs jours (21-23.10) ; l'IST du 24.10 (Gesamt=10, Draußen=10, Verfügbar=0, NACHBESTELLEN) ne correspond à AUCUN des 3 checkpoints SOLL. Conservation globale respectée (10=10+0+0), donc pas un défaut de conservation — une dérive de méthode de mesure, **pas imputable aux correctifs Weg-Toleranz/Kraftstoff** (aucun des deux ne touche ce chemin de code) | une ligne rejoue la séquence complète sur un article neuf et isolé |
| BLANC-S4-REMESURE-02 | X04 Material (mois 2026-09 fermé) | aucune action du domaine Material n'est gardée par `monatsWache` (grep confirmé : absent de `material/logic.js` et du chemin Material de `verwaltung/repository.js`) — rien à tester à l'écran dans mon périmètre | à vérifier par la ligne qui tranche les règles de mois/argent : voulu, ou manque réel |
| BLANC-S4-REMESURE-03 | X17 export réel | aucune commande d'export identifiée, exhaustif (texte+titre+aria-label+data-anker) sur 7 écrans / 300+ commandes inventoriées sous mes 2 comptes, build `index-Cj1OXjO1.js` | une ligne identifie l'écran d'export réel (si un existe) ou le classe non-implémentation |
| BLANC-S4-REMESURE-04 | X19 origine économique | hors de mes 2 comptes : l'acteur du contrat est Verwaltung (compte S1) | S1 le relit à l'écran sur son compte |
| BLANC-S4-REMESURE-05 | DEP-fuhrpark-M02 (Benoit) | permis non saisi (FÜHRERSCHEIN FEHLT), aucune Übernahme tentée en son nom sur SIM5-VA — état attendu, pas un écart | une Übernahme est tentée à son nom |
| BLANC-S4-REMESURE-06 | DEP-fuhrpark-M03/M04 (Cem, Daria) | SIM5-VB « niemand zugeordnet » MAIS **aucune Übernahme n'a jamais été tentée** pour VB (Datencenter : un seul document photo, pas de protocole) — contrairement à M01, ce n'est pas un écart, c'est le prérequis qui manque | une Übernahme VB est tentée (puis re-contrôler, risque ABW-FUHRPARK-03 identique) |
| BLANC-S4-REMESURE-07 | DEP-material (5 contrôles) | pas de ventilation par Mitarbeiter sur l'écran Bestand & Radar (totaux agrégés seulement) ; onglets Verlauf/QR-Verfolgung/Lage & Analyse non résolus (ancres `data-anker` non identifiées ce jour) | ancre réelle trouvée, relevé refait |
| BLANC-S4-CH11-01 | S056 (panne de B, M03/M04) | la décision de coordination du 22.10 (CONSIGNES-SIM5.md §0bis point 5) dit « S056 pour M05 se joue sur SIM5-VC » — mais l'écran Ereignisse (13 événements au total, filtre exhaustif) n'en montre AUCUN lié à SIM5-VA/VB/VC. Soit la panne n'a jamais été posée sur CE staging, soit elle a été retirée, soit elle vit sur un autre monde/build que celui que je lis (`index-Cj1OXjO1.js`) | une ligne confirme si la panne existe ailleurs (autre build/worktree) ou la pose réellement sur SIM5-VC |
| BLANC-S4-CH11-02 | S054 (restitution après mission, les 5 M0x) ; S057.P05 (Verwaltung consulte) | aucune Rückgabe (restitution) n'est encore enregistrée pour SIM5-VA/VB/VC (seules des Übernahme — remises — existent) ; la consultation côté Verwaltung est hors de mon compte | une mission se termine et la restitution est jouée ; S1-bureau relit côté Verwaltung |

## Observation secondaire, non tranchée

DEP-fuhrpark-M05 (Elena Beispiel) : Fahrzeugliste montre bien SIM5-VC assigné
(cohérent avec son Übernahme signée) — **PASS**. Mais la colonne « AUTO » de
la Führerschein-Datenbank (Auto↔Mitarbeiter) affiche « — » pour elle aussi,
alors que son cas est pourtant correct côté Fahrzeugliste : deux écrans du
même module ne disent pas la même chose. Pas confondu avec ABW-FUHRPARK-03
(qui porte sur l'assignation elle-même, pas sur cette colonne) — nommé pour
qu'une ligne de correction le reprenne si elle juge que ça compte.

## Pas un écart (correctif vérifié tenir)

Clause 555 « Lager et unités », 7ᵉ onglet « ⚖️ Lager-Abgleich » :
opérationnel à l'écran sous `p-rolle-material`. Règle Vorhaltung (le plus
gros jour, pas la somme) vérifiée sur FA Normal (planifié 4+6 sur A, agrège
correctement 8 avec B plutôt que 10+2) ; rattachement à sens unique confirmé
(« ATWS Zollner Tandem » reste séparé de « ATWS Zollner ») ; règle « un seul
article ou rien » confirmée (« FA » ambigu reste seul, non rattaché).

X04 Fuhrpark : **PASS**. Écran `/fzkosten`, tentative d'écriture datée
15.09.2026 (mois fixture fermé) refusée avec le motif exact « Monat 2026-09
ist geschlossen — Kfz-Kosten erfassen nicht mehr moeglich. Erst den
Monatsabschluss oeffnen. », formulaire resté ouvert, rien écrit (25 lignes
avant et après).
