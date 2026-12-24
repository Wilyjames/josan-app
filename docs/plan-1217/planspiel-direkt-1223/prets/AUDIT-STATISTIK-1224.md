# AUDIT STATISTIK · 24.12.2026 (Z2)

## Tableau final pour le Chef (FONCTIONS-1, 24.12. 20:59, version en production : 63003b0f862, train 33) : chaque coût arrive-t-il dans la Statistik ?

**Oui : chaque coût saisi par sa porte arrive, une seule fois.** La clé `statistik:kosten_voll_1224` est allumée en production (lu par COORD à 21:01) : la part de l'employeur compte aussi.

**La preuve.** Un mois inventé (octobre 2026), chaque source posée une fois par sa vraie porte : 2 354,00 € de coûts + 331,65 € de Lohn = **2 685,65 €**. La même somme, au centime, à six endroits : le Ledger de la Statistik, la Rentabilität, Kosten & Erlöse, le GF-Cockpit, Wirtschaft et Wily (Wily compte sans le Lohn et le dit). Le Lohn contient la part de l'employeur (21,15 %, taux légal 2026, sans Umlagen ni Berufsgenossenschaft). Sans la clé `kosten_voll_1224`, le même mois fait 2 627,75 €, partout pareil. Septembre et novembre : aucun de ces coûts n'y passe.
Essais : `src/__tests__/ein-monat-eine-summe-1224/`, 8 cas passés. Le code de ces calculs est dans la version en production.

« Saisi en production » vient de la lecture jouée par COORD à 18:13 (nombres seulement, aucun nom).

| Coût | Il arrive dans la Statistik ? | Saisi en production (18:13) |
|---|---|---|
| Lohn, Zuschläge, Verpflegung payée | **oui** (prouvé : écran = serveur, au centime) | oui |
| Urlaub, Krank, Büro, Mindestlohn | **oui**, « ohne Baustelle » (essai de Z2) | oui |
| Part de l'employeur (Arbeitgeberanteil) | **oui** (clé `kosten_voll_1224` allumée) | se calcule, rien à saisir |
| Kraftstoff (avance, Beleg, remboursement) | **oui** (prouvé) | oui |
| Tankbeleg du Postfach sans Baustelle | **oui** depuis le train 33, « Baustelle fehlt » (Z2) | pas compté par ma lecture |
| Material sorti, perdu, cassé | **oui, si l'article a un prix** (prouvé) | **16 articles sur 16 sans prix : 13 sorties comptent 0 €** |
| Material loué (Miete) | **oui** (prouvé), aussi une location archivée (Z2) | pas compté par ma lecture |
| Unterkunft (loyer, place vide) | **oui** (prouvé) | **rien de saisi** |
| Kaution gardée par le bailleur | **oui** depuis le train 33 (Z2) | pas compté par ma lecture |
| Fahrzeug : Leasing, Steuer, Reparatur | **oui** (prouvé) | **rien de saisi** (0 facture) |
| Fahrzeug : Versicherung | **oui**, une fois (prouvé) | 33 contrats, aucun compté deux fois |
| Fahrzeug : Panne, Unfall, TÜV | **oui** (prouvé) | pas compté par ma lecture |
| Bußgeld | **oui**, sous son nom « Bußgeld » (prouvé) | pas compté par ma lecture |
| Schulung | **oui** (prouvé) | **rien de saisi** |
| PSA, Kleidung | **oui, à la livraison** (prouvé) | **rien de saisi** |
| Verwaltung (Büromiete, etc.) | **oui** (prouvé) | pas de position sans date ; nombre non relevé |
| Coût tapé dans la Statistik | **oui** (prouvé) | **rien de saisi** (0) |
| Anciennes « Ausgaben (real) » de Finanzen | **oui** depuis le train 33 (Z2) | pas compté par ma lecture |

**Ce qui manque encore n'est pas un calcul, ce sont des saisies** : prix des articles, Unterkunft, factures de véhicule, Schulung, PSA. Tant qu'elles manquent, les coûts réels sont plus hauts que ceux affichés, et le bénéfice plus bas. La Statistik le dit en haut : « In diesen Kosten fehlt: … ». Avec le train 34, le bureau les saisit là, dans une liste.

**Ce que cette preuve ne dit pas.** C'est un essai sur des données inventées, pas une lecture des vrais montants de l'entreprise. Une saisie fausse ou jamais faite ne se voit pas dans cet essai.

---

Question du Chef : « As-tu vérifié que tous les coûts réels remontent réellement aux statistiques ? »

**Réponse, premier état : non, pas tous.** Lu dans le code, source par source (base : zug27, 4911f93d9a). Les nombres de production viennent de `AUDIT-STATISTIK-lecture.sql` (lecture seule, sans nom), à jouer par COORD. La preuve au banc et les réparations suivent dans la branche `c4/z2-statistik-audit-1224`.

« Montant à la source / dans Statistik / écart » : remplis après la lecture de production et le banc.

| Nr. | Source | Où c'est saisi | Clé | Arrive dans Statistik ? | Où (fichier) | Réparé |
|---|---|---|---|---|---|---|
| 1 | **Ausgaben (real)**, une fois ou chaque mois | Finanzen (saisie fermée depuis le 27.10., anciennes lignes gardées) | `state:finanzen.ausgaben` | **NON.** L'écran dit « die Statistik rechnet sie mit », c'est faux | `statistik/hooks.js` ne lit pas la clé | en cours |
| 2 | Pauschalen | Finanzen | `state:finanzen.kostenmodell` | non, et c'est juste : une estimation, pas une dépense | | — |
| 3 | Kosten du personnel, Verpflegung, PSA, leasing, Fremdleistung, libre | Personal › Kosten | `state:verwaltung.kostenPositionen` | oui | `hooks.js` `ausVerwaltung` | — |
| 4 | Schulungen | Personal | `state:verwaltung.schulungen` | oui | `sammler.js` `kostenAusSchulungen` | — |
| 5 | PSA commandée | PSA & Kleidung | `psaBestellungen` | oui, à la livraison | `verwaltung/repository.js` `psaBestellungLiefern` | — |
| 6 | Reparatur, Leasing, Steuer, autres | Fuhrpark › Kosten | `state:fuhrpark.kfzKosten` | oui | `hooks.js` `kostenAusFuhrpark` | — |
| 7 | Versicherung | Fuhrpark | `versicherungen` | oui, par mois ; pas deux fois si payée en 6 | `hooks.js` | — |
| 8 | Panne, Unfall, Wartung, TÜV, Bußgeld | Fuhrpark | `ereignisse` | oui ; mais un **Bußgeld** s'appelle « Ereignis » et « Reparatur » | `sammler.js` `kostenAusEreignissen` | en cours |
| 9 | Material sorti et non rendu, cassé, perdu | Material | `state:material.bewegungen`, `rueckgaben` | oui, si l'article a un prix ; **sans prix : 0** (ou Standardwert, si la clé est allumée) | `sammler.js` `kostenAusMaterial` | compté en production d'abord |
| 10 | Material loué | Material › Miete | `state:material.miete` | oui ; mais une location **rangée (archivée)** disparaît des coûts | `sammler.js` `kostenAusMietmaterial` | en cours |
| 11 | Kraftstoff : avance, différence du Beleg, remboursement | Kraftstoff | `state:fuelreq` | oui | `sammler.js` `kostenAusKraftstoff` | — |
| 12 | Tankbeleg du Postfach | Baustellen-Postfach | `state:fuelreq.belege` | seulement avec une Baustelle libérée ; **sans : nulle part, et personne ne le voit** | `sammler.js` `postfachPositionen` | en cours |
| 13 | Miete et Nebenkosten | Unterkunft | `state:unterkunft_vertraege`, `state:unterkunft` | oui, par mois, avec le Leerstand | `sammler.js` `kostenAusUnterkunft` | — |
| 14 | Unterkunft payée sans contrat (Hotel, Pension) | Unterkunft | `state:unterkunft_zahlungen` | oui, pour un mois sans contrat | idem | — |
| 15 | **Kaution gardée par le bailleur** | Unterkunft | `kautionBuchungen` | **NON** : l'argent est perdu et ne compte nulle part | — | en cours |
| 16 | Lohn, Zuschläge, Verpflegungsmehraufwand payé | Wochenplan, Lohn | calcul de la paie | oui | `lib/geld.js` | — |
| 17 | Urlaub, Krank, Feiertag, Schulung payés | Anträge | idem | oui, « ohne Baustelle » | `firmenkosten.js` | — |
| 18 | Mindestlohn-Aufstockung, Büro, AZK payé | Lohn | idem | oui, « ohne Baustelle » | `firmenkosten.js` | — |
| 19 | Vorschüsse | Anträge | `state:sonstige_antraege` | non, et c'est juste : une avance sur la paie, déjà comptée dans le Lohn | | — |
| 20 | Eigene Kosten, une fois ou répétées | Statistik | `state:statistik` | oui | `hooks.js` | — |
| 21 | **Arbeitgeberanteile (part patronale)** | **nulle part dans l'app** | — | **NON** : le Lohn de la Statistik est le brut, sans la part patronale | — | décision du Chef : quel taux ? |
| 22 | Fahrgemeinschaft | — | — | n'a pas de coût à elle : une économie estimée | | — |
| 23 | Factures reçues, Subunternehmer, Mietwagen, Strafen | pas d'écran à eux ; saisis en 3, 6, 8 ou 20 | | oui, par ces portes | | — |

## Mesure Fuhrpark, Kraftstoff, Material (A4, 24.12.) : c4/kosten-voll-1224 @ 0cf24eb8be1, clé `statistik:kosten_voll_1224`
Un coût connu par champ, posé par la vraie porte, relu dans la Statistik et dans la Rentabilität du mois : 34 cas mesurés, 29 justes, 5 faux.
| Coût | Avant | Maintenant |
|---|---|---|
| Material-Verlust constaté après coup, 100 € | 0 € | 100 € |
| Pièce cassée puis réparée (rendue cassée, ou cassée sur la Baustelle), 100 € | 100 € pour toujours | 0 € : −100 € le jour de la réparation |
| Pièce cassée déplacée vers une autre Baustelle, 100 € | 200 € | 100 € |
| Versicherung sans date, 120 € | 120 € dans CHAQUE mois | 120 € dans le mois de la saisie |
- **Justes** : Leasing, Steuer, Versicherung, Reparatur, Sonstiges (Mietwagen), Panne, Unfall, Wartung, TÜV, la facture liée à une Panne (une fois), Material sorti, rendu, perdu, cassé, jeté, déplacé, loué ; Kraftstoff : Vorschuss, Beleg plus petit ou plus grand, besondere Fahrt, Rückzahlung.
- **À l'écran** (app montée, monde inventé) : 8.372 € posés → Rentabilität, Finanzen Überblick et Zahlen-Cockpit bougent de 8.372 €, au centime, pour la Geschäftsführung et l'Administrator. Statistiker : 8.295 €, il manque les 77 € du Mietmaterial ; son profil n'a pas le droit de lire ces prix, l'écran le dit. Droit pas changé.
- **Überwachung, Kosten je Abteilung** : 4.149 € → 8.377 €. Fuhrpark compte maintenant Pannen et Versicherungen, Material compte Verbrauch et Verlust. L'écart de 5 € est voulu : cette ligne compte le Kraftstoff envoyé (60 €), pas le Beleg (55 €).
- **Pas de montant dans l'app, donc rien à remonter** : Material commandé (coûte quand il sort), réparation d'une pièce de Material, Mangel sans Ereignis.
- **À dire au Chef** : une retenue sur le Lohn (Bußgeld, Selbstbeteiligung, Material perdu) ne baisse pas le coût dans la Statistik ; pour le Kraftstoff, il avait décidé le net.
- **Laissé à Z2** : lignes 8, 10 et 12 du tableau.

## Réparé par Z2 (24.12.) : c4/z2-statistik-audit-1224 @ 1697af61805
| Point | Maintenant |
|---|---|
| Lignes 1, 8, 10, 12, 15 du tableau | elles comptent : Ausgaben (real), Bußgeld sous son nom, location rangée, Tankbeleg sans Baustelle, Kaution gardée |
| Ligne 21, Arbeitgeberanteile | part légale 2026 : KV 7,3 + Zusatzbeitrag 1,45 + RV 9,3 + AV 1,3 + PV 1,8 = 21,15 %, sans Umlagen ni Berufsgenossenschaft, sans part sur le VMA. Un taux propre dans Lohn › Konditionen la remplace. Aucun salaire ne change |
| Retenue sur le Lohn | Bußgeld et Selbstbeteiligung comptent nets, au jour de la décision ; brut, retenu et net sont écrits dans Kostenmodell. Material : A4 |
| Somme du Lohn | refaite par le serveur 10 minutes après un changement et chaque jour ; année = somme des mois ; une vieille page ne l'écrase plus |
| Ce qui manque | une ligne en haut : Lohnsätze, Material sans prix, semaines de Kraftstoff non calculées, source vide ou non lue ; chaque mot ouvre l'écran |
| Contre-épreuve | faits : A1, A2, A3 (avis), B1, B3 à B7, C1 (assurance ; le reste est compté et dit), C3, C5, C7, D1, D3, D5, D6 |

**Règles qui étaient à trancher (réponses plus bas)** : B2 un seul ticket fait taire l'estimation du mois (décision du 26.10.) ; A4 un Tanken sans Baustelle s'ajoute à l'estimation ; C2 un coût annuel pèse tout sur son mois ; C4 un mois clos bouge quand un coût arrive plus tard ; C6 « pro Kopf & Tag » compte des jours, pas des têtes ; C8 une nuit de fin de mois compte au jour de début.

## Règles tranchées (COORD, 24.12., 19:48) : c4/z2-regeln-1224 @ 4d1e435aa9f
| Règle | Monde inventé : avant → après |
|---|---|
| B2 Kraftstoff : payé, sinon estimation, par semaine | un ticket de 10 €, trois semaines : 10 € → 110 € |
| A4 un Tanken au véhicule vaut pour ses Baustellen de la semaine | 130 € → 80 € |
| C2 coût annuel : un douzième ; trimestriel : un tiers | 1.000 € sur un mois → 83,33 € par mois ; année 1.000,00 € |
| C4 le coût garde son jour | 0 € d'écart ; l'écran dit « Seit dem Abschluss geändert » avec le nombre |
| C6 « pro Kopf & Tag » compte les personnes de chaque jour | 110 €, 10 et 1 personnes : 55 et 55 € → 100 et 10 € |
| C8 nuit de fin de mois au jour du début | rien ne change |

