# AUDIT STATISTIK · 24.12.2026 (Z2)

## Tableau final pour le Chef (FONCTIONS-1, 24.12. 19:10) : chaque coût arrive-t-il dans la Statistik ?

**La preuve.** Un mois inventé (octobre 2026), chaque source posée une fois par sa vraie porte, treize montants tous différents : 2 354,00 € de coûts + 273,75 € de Lohn = **2 627,75 €**. La même somme, au centime, à six endroits : le Ledger de la Statistik, la Rentabilität, Kosten & Erlöse, le GF-Cockpit, Wirtschaft, et Wily (Wily compte sans le Lohn et le dit). Le Lohn est calculé deux fois, par l'écran et par la fonction du serveur de Z2 : même nombre. Un profil sans Lohnsätze lit la même somme. Septembre et novembre : aucun de ces coûts n'y passe.
Essais : `src/__tests__/ein-monat-eine-summe-1224/` (7 cas passés), branche `c4/fonctions-1-ein-monat-eine-summe-1224` @ cfc3c81b533. **Pas encore en production** : la branche attend le train de COORD.

« En production aujourd'hui » vient de la lecture jouée par COORD à 18:13 (nombres seulement, aucun nom).

| Coût | Dans l'app, le coût arrive ? | En production aujourd'hui |
|---|---|---|
| Lohn, Zuschläge, Verpflegung payée | **arrive** (prouvé : écran = serveur, au centime) | saisi ; la somme déposée était vieille, Z2 la fait refaire par le serveur |
| Urlaub, Krank, Büro, Mindestlohn | **arrive**, « ohne Baustelle » (essai de Z2, pas le mien) | saisi |
| Part patronale (Arbeitgeberanteil) | **n'arrive pas** dans la version en ligne ; Z2 l'ajoute à 21,15 % dans sa branche | — |
| Kraftstoff (avance, Beleg, remboursement) | **arrive** (prouvé) | saisi |
| Tankbeleg du Postfach sans Baustelle | **n'arrive pas** dans la version en ligne ; réparé par Z2 dans sa branche | pas compté par ma lecture |
| Material sorti, perdu, cassé | **arrive si l'article a un prix** (prouvé) | **16 articles sur 16 sans prix : 13 sorties comptent 0 €** |
| Material loué (Miete) | **arrive** (prouvé) ; une location archivée disparaît (Z2) | pas compté par ma lecture |
| Unterkunft (loyer, place vide) | **arrive** (prouvé) | **rien de saisi** |
| Fahrzeug : Leasing, Steuer, Reparatur | **arrive** (prouvé) | **rien de saisi** (0 facture) |
| Fahrzeug : Versicherung | **arrive**, une fois (prouvé) | 33 contrats saisis, aucun compté deux fois |
| Fahrzeug : Panne, Unfall, TÜV | **arrive** (prouvé) | pas compté par ma lecture |
| Bußgeld | **arrive** (prouvé par sa vraie porte : Fuhrpark › Ereignisse › Bußgeld, avec l'heure et le montant). Dans la version en ligne il s'appelle « Kfz-Reparatur » dans la Statistik ; dans la branche réunie il s'appelle « Bußgeld » (Z2) | pas compté par ma lecture |
| Schulung | **arrive** (prouvé) | **rien de saisi** |
| PSA, Kleidung | **arrive** (prouvé) | **rien de saisi** |
| Verwaltung (Büromiete, etc.) | **arrive** (prouvé) | pas de position sans date ; nombre non relevé |
| Coût tapé dans la Statistik | **arrive** (prouvé) | **rien de saisi** (0) |
| Anciennes « Ausgaben (real) » de Finanzen | **n'arrive pas** dans la version en ligne ; réparé par Z2 dans sa branche | pas compté par ma lecture |
| Kaution gardée par le bailleur | **n'arrive pas** (Z2, en cours) | pas compté |

**En une phrase.** Tout coût saisi par sa porte arrive, une seule fois, et tous les écrans disent la même somme. Ce qui manque aujourd'hui en production n'est pas un défaut de calcul : ce sont des saisies absentes (prix des articles, Unterkunft, factures de véhicule, Schulung, PSA) et quatre trous connus (part patronale, Tankbeleg sans Baustelle, anciennes Ausgaben, Kaution), dont trois sont réparés dans la branche de Z2, pas encore en ligne.

**Mise à jour 19:58, branche réunie (Z2 + A4 + FONCTIONS-1 sur le train 32, `c4/fonctions-1-statistik-reunie-1224` @ 66d207bddaa, pas en ligne).** L'épreuve y est rejouée et verte. La part patronale y est comptée dans le Lohn (21,15 %, taux légal 2026) : le Lohn du mois inventé passe de 273,75 € à 331,65 €, la somme de 2 627,75 € à 2 685,65 €, la même aux six endroits. La ligne « In diesen Kosten fehlt » y nomme chaque coût absent une fois et mène en un clic à son écran : Material (articles sans prix), Fuhrpark, Versicherung, Unterkunft, Schulungen, PSA.

**Ce que cette preuve ne dit pas.** C'est un essai sur des données inventées, pas une lecture des vrais montants. Les cas « doubles » et « mauvais mois » de la contre-épreuve (A3, A4, B2, C2 à C6, C8, D6) sont encore ouverts chez Z2.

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

**Règles à trancher par le Chef, rien n'est changé** : B2 un seul ticket fait taire l'estimation du mois (décision du 26.10.) ; A4 un Tanken sans Baustelle s'ajoute à l'estimation ; C2 un coût annuel pèse tout sur son mois ; C4 un mois clos bouge quand un coût arrive plus tard ; C6 « pro Kopf & Tag » compte des jours, pas des têtes ; C8 une nuit de fin de mois compte au jour de début.

