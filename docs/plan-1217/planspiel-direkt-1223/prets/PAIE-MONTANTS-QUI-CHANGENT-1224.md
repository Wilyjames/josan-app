# Paie : quels montants déjà affichés changent, et dans quel sens (A6, 24.12.2026)

Lots 1 à 3. Tous les exemples sont inventés. Je ne lis pas la vraie base : le nombre de personnes touchées n'est pas connu.

**Règle pour tous : un mois fermé ne change jamais.** Un mois ouvert, ou freigegeben mais pas fermé, peut changer dès qu'une clé est allumée. À comparer personne par personne avant d'allumer.
Preuve à ce jour : 200 mois inventés sur la partie « heures », clés éteintes et allumées, 0 € d'écart pour qui n'est pas dans un des cas ci-dessous. Le mois entier des lots réunis est à ABNAHME-2.

## 1. Avec une clé : la paie elle-même change
| Clé | Lot | Qui | Avant → après | Sens | Vu par |
|---|---|---|---|---|---|
| `zeitbefund:abrechnung_trotz_abwesenheit_1224` | 1 | Heures décomptées par le Lohn-Manager, puis une absence saisie le même jour, même reprise | 450 → 600 min payées | vers le décompte : plus s'il était au-dessus du plan, **moins** s'il était en dessous | bureau et Mitarbeiter |
| `zeitbefund:abrechnung_folgt_schicht_1224` | 1 | Heures décomptées dans un Kasten placé après un Kasten dupliqué, même semaine | 450 → 600 min payées | vers le décompte, plus ou **moins** | bureau et Mitarbeiter |
| `zeitbefund:abrechnung_homonym_1224` | 1 | Deux personnes du même nom, même Kasten, même jour ; seulement pour un décompte fait après l'allumage | la seconde : 600 → 450 min | la seconde retrouve ses heures : **moins** ou plus | bureau et Mitarbeiter |
| `abwesenheit:nach_maid_1224` | 1 | Deux personnes du même nom, l'une en congé | la Schicht de l'autre reste confirmée : 0 → 160 € (8 h à 20 €) | plus, pour les cas à venir | bureau et Mitarbeiter |
| `lohn:schon_ausgezahlt_frage_1224` | 1 (A5) | Mois rouvert avant d'être payé, puis corrigé encore | retenue du mois suivant : 72 → 36 € | plus dans cet exemple | bureau et Mitarbeiter |
| `lohn:nachtrag_ausgleich_1224` | 1 (A5) | Nachtrag dans un mois fermé après l'allumage | mois suivant : 0 → l'écart exact | plus ou **moins** | bureau et Mitarbeiter |
| `lohn:abzug_erstattung_1224` | 2 | Beleg corrigé après la retenue ; seulement après un clic du Lohn | mois suivant : 1.000,00 → 1.075,69 € | plus | bureau et Mitarbeiter |
| `kraftstoff:teil_rueckforderung_1224` | 2 | Demande de Kraftstoff sur plusieurs jours, un jour tombe | premier jour : 60 → 20 € réclamés ; un autre jour : 0 → 20 € | moins, ou **plus** réclamé | bureau et Mitarbeiter |

## 2. Avec une clé : des jours de congé changent, pas la paie du mois
| Clé (lot 2) | Qui | Avant → après | Sens |
|---|---|---|---|
| `urlaub:prorata_fiche_1224` | Entrée ou sortie en cours d'année, au prochain enregistrement de « Urlaub/J. » | droit 24 → 6 jours | **moins**. Les comptes déjà écrits ne bougent pas : une liste paraît à la Verwaltung |
| `urlaub:einheit_jahreswechsel_1224` | Semaine de moins de 5 jours, compte vide au passage d'année | 5 → 3 jours retirés | plus de reste |
| `urlaub:rueckgabe_einheit_1224` | Malade pendant le congé, même genre de semaine | 3 → 5 jours rendus | plus de reste |
| `urlaub:uebertrag_halbtag_1224` | Demi-journées prises avant le 01.04 | report encore compté 2 → 1 jour | **moins** |

## 3. Sans clé : seul un chiffre montré change, la paie ne bouge pas
| Où | Lot | Avant → après | Sens |
|---|---|---|---|
| Nachweis, Überstundenzuschlag d'un jour où une autre Schicht n'est pas payée | 3 | 15 € ou 40 € de trop retirés du document | moins |
| Statistik, jour déjà tranché par le Lohn-Manager | 3 | 339,00 → 300,00 € | moins, comme la paie |
| Statistik, une personne sur deux lignes du même Kasten | 3 | 288,75 → 168,00 € | moins, comme la paie |
| Zeiterfassung, Vorschlag d'un poste « ohne Pause » | 1 | 660 → 720 min proposées | plus, comme la paie |
| Vorschuss, « Lohn disponible » d'une personne qui a un homonyme | 1 | 3.000 → 200 € | la vraie personne, plus ou moins |
| Congés en janvier : téléphone, liste, aperçu avant l'accord, CSV, Personalbuch | 2 | droit et reste de la bonne année, dans les jours de la personne (5 → 3) | plus ou moins, comme la Verwaltung |
| Chaîne de la paie, retenue Kraftstoff ouverte d'un mois passé (MA-2) | 1 | absente → montrée | une retenue de plus se voit ; son montant ne change pas |

## 4. Sans clé : un double compte ne peut plus se faire (à partir du lot, rien en arrière)
| Où | Lot | Ce qui arrivait | Maintenant |
|---|---|---|---|
| Une autre personne prend la place dans une case déjà remplie | 1 | ses heures étaient refusées : 450 min payées au lieu de 540 saisies | la saisie passe |
| Pause changée pendant un décompte par groupe | 1 | 570 min figées au lieu de 510 | refus dit, on relit |
| Avance de Kraftstoff déjà réclamée, puis baissée | 2 | 70 € repris pour 50 € | refus, avec le geste à faire |
| Même argent réclamé et mis au compte | 2 | compté deux fois | refus |
| Exception reprise | 2 | la différence du Beleg comptée deux fois | seul le reste, 40 € |
| Beleg refusé pendant une réclamation | 2 | 10 € perdus | refus |
| « Zeile löschen » dans le plan | 2 | des présents réclamés comme absents | plus de réclamation |
| Retenue reprise dans une paie déjà freigegeben | 1 et 2 | le montant versé changeait en silence | refus, avec le geste à faire |
| Règle de Zuschlag changée pour un mois fermé | 3 | le mois fermé montrait un autre montant | refus |
| Export du Verlauf pendant une panne | 3 | 160 € au lieu de 60 € | refus |

## Ce que je conseille avant d'allumer
Les deux premières clés peuvent changer un mois ouvert dès l'allumage. Les allumer une par une, et lire au Lohn-Monat la liste des montants changés. « Moins » sur un montant déjà vu par un Mitarbeiter : le lui dire avant.
La correction « Krank et Schicht le même jour » n'est pas ici : Z4 l'écrit encore.
