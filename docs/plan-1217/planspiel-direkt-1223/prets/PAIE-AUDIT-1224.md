# Audit de la paie (A6, 24.12.2026) : un seul audit, une seule liste

Production au moment du compte : 217c0126b71 (tables 2 et 3 : 73884fbbf7f). Montants et personnes des exemples : inventés. Le nombre de vraies personnes touchées n'est mesuré nulle part : je ne lis pas la vraie base.

## Réponse au Chef (compte refait le 24.12. à 13:30)
**« Est-ce que le module Lohn est complètement corrigé ? » Dans le code, oui, sauf un point. En production, pas encore.**

Compté contre la production 217c0126b71 (zug4), par le sha de chaque correction. La liste a 138 défauts : les 132 d'avant et 6 trouvés depuis.

| Où en est la correction | Nombre | Lesquels |
|---|---|---|
| En production | 61 | P7-1 à P7-34, A5-1 à A5-11, A6-1 à A6-5, A6-7 à A6-12, AB2-1 à AB2-4, S1-1 |
| Dans zug7 | 1 | AB3-7 |
| Dans zug8 (lots d'A5) | 3 | AB3-8, AB3-9, AB3-10 |
| Lot 1, vert, pris par COORD dans zug8 | 38 | 1.1 à 1.8, 3.1 à 3.6, 5.1 à 5.4, MA2-1 à MA2-13, AB3-D1, AB3-D1b, AB3-D2, AB3-D3, AB3-D4, AB3-D5, AB3-6 |
| Lot 2 (congés, Kraftstoff, homonymes), essais en cours | 25 | 2.1 à 2.9, 4.1 à 4.11, MA2-14 à MA2-18 |
| Lot 3 (Nachweis, Statistik, exports, textes), essais à faire | 9 | 6.1 à 6.8, AB3-11 |
| Reste | 1 | A6-6 : Personalkosten du Planspiel, mois pas finis comptés. Écrit (ef5bead0580), clé éteinte, dans aucun train. Un chiffre du Planspiel, aucun montant payé |

**En production mais pas encore actif** : A6-11, Krank et Schicht le même jour, les deux payés. Le code est en ligne, la clé `lohn:krank_tag_antwort_1224` est éteinte : aujourd'hui les deux sont encore payés. Z4 finit une correction, puis la clé s'allume.

**Trouvés en plus, hors de cette liste** :
- Un Krank d'un seul jour laisse fermer le mois sans réponse (ABNAHME-2) : chez Z4, seulement avec la clé allumée.
- Un mois rouvert puis refermé, dont l'export est plus vieux que la nouvelle clôture, n'est plus montré : écrit dans le lot 3 (99c936af9c2, clé `lohn:wieder_offen_zeigen_1224` éteinte).
- Leitstand : une Schicht « nicht durchgeführt » n'est pas lue partout pour le Kraftstoff : commencé (5d2131c95bf), pas essayé.

Lu en production par COORD à 12:59, nombres seulement : allumer les clés des lots 1 et 2 ne change aucun montant tout de suite (0 mois fermé, 17 comptes de congé sans changement ; 5 personnes plus tard pour le Kraftstoff sur plusieurs jours).

- **Un inventaire ?** Oui, ce fichier. **Tout le code lu ?** Oui, 478 fichiers.
- « Complètement corrigé » veut dire : tous les défauts connus. Lire ne prouve pas qu'il n'en reste aucun.
- Les colonnes « En production » des tables 2 et 3 datent du matin ; ce tableau-ci les remplace.

## 1. Les fichiers
**478 fichiers calculent ou écrivent la paie, serveur compris. 478 relus.** La liste entière, un fichier par ligne (relu, par qui, défaut) : `PAIE-AUDIT-1224-FICHIERS.tsv`.

| Partie | Fichiers | Relu par |
|---|---|---|
| Lohn (calcul, Freigabe, exports, PDF, AZK, Büro) | 199 | registre D-LOHN ; 31 nouveaux par A6 ; 34 aussi par MA-2, d'après sa fiche |
| Serveur (migrations) | 91 | registre 71, A6 20 |
| Abwesenheit, Urlaub, Feiertage, Krank | environ 70 | A6 |
| Zeitbefund (heures réelles, décompte) | 36 | A6 |
| Clôture, DATEV, Anträge et Vorschuss | environ 25 | A6 |
| Kraftstoff, Fuhrpark, Kaution, sorties, Statistik, jumeau | le reste | A6, registre |

- Le registre a une preuve ligne par ligne, écrite du 16 au 23 décembre. 58 de ces fichiers ont changé depuis sans relecture : ces changements sont relus aussi, le 24. `logic.js` et `nachweis.js` relus en entier une seconde fois.
- « A6 » veut dire : six agents de lecture à moi ont lu les lignes ; je contrôle chaque défaut avant de livrer sa correction.
- Lu ne veut pas dire « sans défaut » : la relecture en a trouvé 46 de plus.
- Le calcul lui-même : ancien et nouveau code comparés sur 400 mois inventés, 0 centime d'écart.

## 2. Défauts trouvés par cette relecture (46)
Le premier chiffre est la partie : 1 heures, 2 absences et congés, 3 clôture, Vorschuss et retenues, 4 Kraftstoff, 5 serveur et jumeau, 6 calcul, Nachweis, Statistik.

| Nr | Défaut | Qui, et effet possible | Corrigé | En production | Clé |
|---|---|---|---|---|---|
| 1.1 | Une absence saisie dans la Zeiterfassung fait perdre à la paie le décompte du même jour, même une fois l'absence reprise | Tout jour décompté pour lequel une entrée d'absence `t:<jour>/p:<nom>` existe ou a existé (bouton « Abwesenheit über einen Zeitraum », toute la période). Fréquence en production non mesurée. | ae322365976 | **non**, lot 1 | `zeitbefund:abrechnung_trotz_abwesenheit_1224` éteinte, à allumer avec le lot |
| 1.2 | Dupliquer un Kasten fait perdre à la paie les décomptes des Kästen suivants de la semaine | Chaque duplication insérée à côté (pas en fin de semaine) dans une semaine déjà décomptée. Si un LN ou une Checkliste avec un état se trouve derrière, la copie va à la fin et rien ne bouge. | a482b397db0 | **non**, lot 1 | `zeitbefund:abrechnung_folgt_schicht_1224` éteinte, à allumer avec le lot |
| 1.3 | Même heure saisie pour une autre personne dans la même case : la porte dit « déjà fait », l'heure reste à l'ancienne personne | Case réattribuée après une saisie d'Ist, mêmes heures, mêmes marques. Chemin : les écrans qui passent par istAuftrag (Präsenz-Kontrolle, App.jsx). Rare. | 4e427883d63 | **non**, lot 1 | — |
| 1.4 | Après un changement de personne dans une case, la Zeiterfassung ne peut plus rien saisir pour la nouvelle personne | Chaque case réattribuée après une première saisie. Recharger n'aide pas. Pour l'Ist, d'autres heures passent par un écran qui n'envoie pas `erwartet` ; pour « anwesend » sur « anwesend », la porte ne réécrit jamais. | 4e427883d63 | **non**, lot 1 | — |
| 1.5 | Poste « ohne Pause » : le Vorschlag et la file des écarts retirent une pause que la paie ne retire pas | Chaque Schicht marquée P0 ou « ohne Pause » avec un Ist libéré. La paie est juste tant que personne ne décompte ; un décompte repris du Vorschlag ôte 1 h. | b1315b9f680 | **non**, lot 1 | — |
| 1.6 | « nicht durchgeführt » ne peut pas être choisi dans la Zeiterfassung | Tous les profils, à chaque fois, dans cet écran. Le tableau Durchführung reste un autre chemin (pas joué). | adf78387bf1 | **non**, lot 1 | — |
| 1.7 | Deux homonymes dans le même Kasten le même jour : une seule ligne à l'écran, et le décompte de l'un paie les deux | Seulement si deux personnes de même nom sont dans le même Kasten le même jour. Présence en production non vérifiée. | d58455b0321 | **non**, lot 1 | `zeitbefund:abrechnung_homonym_1224` éteinte, à allumer avec le lot |
| 1.8 | Absence saisie pour un nom porté par deux fiches : la première fiche est prise sans rien dire | Seulement en cas d'homonymes. L'effet sur le compte d'Urlaub ou la paie n'a pas été suivi. | c830b990826 | **non**, lot 1 | — |
| 2.1 | Enregistrer « Urlaub/J. » sur la fiche supprime le prorata d'entrée ou de sortie | toute entrée ou sortie en cours d'année dont Urlaub/J. a été enregistré par Stammdaten ou Büro-Personal ; nombre en prod non mesuré | 3827079d771 | **non**, lot 2 | `urlaub:prorata_fiche_1224` éteinte, à allumer avec le lot |
| 2.2 | Après le Jahreswechsel, un compte resté vide décompte lundi-vendredi au lieu des jours de la personne | personnes avec jours de travail cochés autres que lu-ve et compte encore vide au 31.12 ; à partir du premier passage en janvier 2027 ; nombre non mesuré | e904812ccfd | **non**, lot 2 | `urlaub:einheit_jahreswechsel_1224` éteinte, à allumer avec le lot |
| 2.3 | AU dans l'Urlaub : un compte encore en lundi-vendredi ne récupère que les jours cochés de la personne | mêmes personnes, comptes non convertis, à chaque AU (ou Schulung, ou Feiertag) dans un congé | a2294ffdf41 | **non**, lot 2 | `urlaub:rueckgabe_einheit_1224` éteinte, à allumer avec le lot |
| 2.4 | En janvier, avant le passage d'année, l'aperçu de l'accord ne déduit rien et tait le solde négatif | chaque accord d'un congé 2027 pour un compte dont le passage n'est pas encore enregistré | 4b2ec778afd | **non**, lot 2 | — |
| 2.5 | En janvier, téléphone et liste des absences calculent 2027 avec le droit de 2026 | entrées 2026, sorties 2027, changements de contrat au 01.01, jusqu'au passage enregistré ; même calcul : maDesign2/stunden/Stunden.jsx:231, legacy/App.jsx:21329, lib/assistent/wissen/fragen/leser/mitarbeiter.js:311 ; useUrlaubVors | bd7b5aff86f | **non**, lot 2 | — |
| 2.6 | Homonymes : la porte des absences bloque la seconde personne, et sa correction annule la Krankmeldung de l'autre | deux personnes au même nom, absentes en même temps ; rare | 4b7a5e81699 | **non**, lot 2 | — |
| 2.7 | Report échu : une demi-journée prise avant le 01.04 sauve un jour entier de report | employés du Büro avec « Urlaub ½ » entre janvier et mars et report non épuisé ; dès 2027 seulement si l'avertissement est inscrit au compte | a02da46cea6 | **non**, lot 2 | `urlaub:uebertrag_halbtag_1224` éteinte, à allumer avec le lot |
| 2.8 | Semaine de 3 jours : l'aperçu et la liste annoncent 5 jours, le compte en prend 3 | personnes aux jours cochés dont le compte suit la personne | 4b2ec778afd, 20f6f6e22e8 | **non**, lot 2 | — |
| 2.9 | Avertissement « unter 4 Wochen » faux dans les deux sens | a) entrées après le 30.06 et sorties en première moitié d'année sans nombre saisi ; b) temps partiels non convertis | fcbb69b5d57 | **non**, lot 2 | — |
| 3.1 | Reprendre la coupe d'un Vorschuss change l'Auszahlung d'un mois déjà freigegeben, et la Freigabe reste valable | Chaque reprise d'une coupe entre la Freigabe et la clôture du mois. Fréquence réelle non mesurée. | c3d408c9225 | **non**, lot 1 | — |
| 3.2 | Verrou du mois illisible : la retenue du Fuhrpark glisse d'un mois, ou le refus nomme un mois douze mois plus loin | Seulement quand state:monatsabschluss ne se lit pas (503, délai) au moment du geste. Rare. | 95aaff7080d | **non**, lot 1 | — |
| 3.3 | RPC en panne : le Fuhrpark retire une retenue que le Lohn a déjà confirmée, et peut la proposer une seconde fois | Panne de la RPC au moment du retrait, sur un écran qui montre encore la proposition. Rare ; le double demande en plus une seconde confirmation du Lohn. | a4d66922355, 632d700c372 | **non**, lot 1 | — |
| 3.4 | La reprise d'une coupe désigne la ligne par son rang : un écran périmé reprend la coupe suivante | Vorschuss coupé en deux fois ou plus, deux écrans, ou un second clic après une réponse perdue. Rare. | 94c75a6f82f | **non**, lot 1 | — |
| 3.5 | La cloche de départ dit « Lohnmonat bereits abgeschlossen » quand l'état du mois n'a pas pu être lu | Un départ saisi pendant une panne de lecture. L'écran passe toujours le jour même comme date, et abschluss.laufender_monat_zu=an empêche de fermer le mois courant : depuis cet écran, cette alarme est donc fausse quand elle paraît. | f95507a7061 | **non**, lot 1 | — |
| 3.6 | Retenue de Kaution proposée au Lohn : un nom tapé à la main sert de maId, et la ligne reste « Entscheidung beim Lohn » pour toujours | Chaque retenue de Kaution proposée au Lohn. Rien n'est retenu automatiquement : c'est écrit dans la fiche de la clé. | 1b1b965ac24 | **non**, lot 1 | — |
| 4.1 | « Fehlendes Geld » pour une Schicht d'un mois clos : la dette est écrite, la Rückzahlung reste ouverte ; l'argent peut être pris deux fois | Chaque « fehlendes Geld » dont la Schicht est dans un mois clos (cas courant : le remboursement se constate après la clôture). La double retenue exige en plus le paiement, puis la proposition de Lohnabzug. | b8998f717de | **non**, lot 2 | — |
| 4.2 | « Rückzahlung wieder öffnen » après « fehlendes Geld » : créance et dette vivent ensemble | Rare : il faut rouvrir une Rückzahlung soldée par « fehlendes Geld » (bouton offert sur chaque ligne soldée). | 896dbb13f31 | **non**, lot 2 | — |
| 4.3 | Freigabe corrigée à la baisse alors que l'avance est déjà réclamée : la baisse est retenue en plus | Toute correction faite après la réclamation, tant que le Beleg manque. Peu fréquent, mais aucun garde ni avertissement. | 70572db6370 | **non**, lot 2 | — |
| 4.4 | « Zeile löschen » dans le plan : toutes les personnes placées dessous sont signalées « nicht erschienen », montant entier | Toutes les personnes sous une ligne effacée qui ont une demande genehmigt de cette semaine. Un clic humain (« Rückzahlung anfordern ») sépare le faux cas de la réclamation. Même lecture dans gegenstandsloseAnfragen (logic.js:1816- | 8a7e322dd77 | **non**, lot 2 | — |
| 4.5 | Demande sur plusieurs jours : seul le premier jour décide du remboursement, et du montant entier | Chaque demande de plusieurs jours dont un jour, pas tous, tombe. | a122a815a83 | **non**, lot 2 | `kraftstoff:teil_rueckforderung_1224` éteinte, à allumer avec le lot |
| 4.6 | Un Lohnabzug repris change une paie déjà « freigegeben », et la Freigabe reste valable | Chaque retenue carburant reprise entre la Freigabe et la clôture. | d82cf377258 | **non**, lot 2 | — |
| 4.7 | « Mit Lohn aufgerechnet » cliqué par le Kraftstoff-Manager tombe dans un mois déjà libéré | Chaque aufrechnung faite par le Kraftstoff-Manager après la Freigabe de la personne. Direction et administrateur lisent la clé : non touchés. | ee4d0438d3f | **non**, lot 2 | — |
| 4.8 | Beleg corrigé après la retenue : le trop-retenu reste au compte carburant, rien ne le rend | Rare : une Prüfung corrigée après une retenue confirmée. | 5ad4d41d7d9 (cloche), 7ab161baf08 (bouton) | **non**, lot 2 | cloche sans clé ; bouton `lohn:abzug_erstattung_1224` éteinte, à allumer avec le lot |
| 4.9 | Exception accordée puis reprise : la créance revient au montant entier, la différence du Beleg est comptée deux fois | Rare : exception sur un cas non encore réclamé, avec un Beleg inférieur, puis reprise. Le montant faux dans l'avis touche chaque exception de ce genre. | 6780b58be8a | **non**, lot 2 | — |
| 4.10 | Beleg refusé pendant une Rückzahlung : la différence est effacée, jamais réclamée | Rare. Perte de l'entreprise, égale à la différence du Beleg. | 4ab075f2384 | **non**, lot 2 | — |
| 4.11 | Textes faux après une retenue : « Konto auf 0 » et « Im Lohn dieses Monats » | ① chaque Beleg inférieur déposé entre proposition et confirmation ; ② chaque report. | ba8190d9511 | **non**, lot 2 | — |
| 5.1 | Abgleich serveur : l'absence se lit par le nom, car la fonction ignore maId ; la Schicht d'un homonyme est annulée | Homonymes et personnes renommées. Depuis le 22.11 l'app écrit maId (saisie bureau App.jsx:13303-13305, dépôt Mitarbeiter App.jsx:19720 via antragMitMaId, ausDurchfuehrung.js:27) et je n'ai trouvé aucune écriture de mitarbeiterId s | 0910c2000a1, migration 20261224003500 | **non**, lot 1 | `abwesenheit:nach_maid_1224` éteinte, à allumer avec le lot |
| 5.2 | Décompte par groupe : une pause changée entre-temps n'est pas vue, l'ancien temps est figé | Rare : la pause seule est corrigée pendant que l'écran n'est pas encore relu (relecture 1,5 s après le signal, plus le calcul ; plus long hors ligne). Le décompte passe ensuite devant toute Ist-Zeit et reste. | f6e7e13114d | **non**, lot 1 | — |
| 5.3 | Vorschuss d'un homonyme : le Lohn disponible de l'autre personne | Seulement des homonymes avec un Vorschuss ouvert. Aucune écriture ici. | 17888371bac | **non**, lot 1 | — |
| 5.4 | « Bis du sie einträgst, zählt der Plan » alors que la Schicht compte 0 | Toute Schicht passée sans Ist-Zeit et pas encore constatée, depuis le 01.10.2026 ; courant dans les jours qui suivent la Schicht. | 4985a83733d | **non**, lot 1 | — |
| 6.1 | Le Nachweis imprime un Überstundenzuschlag que la paie ne verse pas quand une autre Schicht du même jour n'est pas payée | 15 € et 40 € dans les deux cas joués ; seulement les jours à deux Einsätze dont un n'est pas payé, et dont l'impayé commence avant. Document faux ; la paie et le DATEV restent justes. | fe1578538d6 | **non**, lot 3 | — |
| 6.2 | La Statistik ajoute le plancher de 8 h un jour que le Lohn-Manager a déjà tranché | Jusqu'à 8 h × taux moins les heures saisies, par jour tranché sous 8 h, depuis le 09.11.2026. Seulement les chiffres de la Statistik, aucun montant payé. | cd50a992442 | **non**, lot 3 | — |
| 6.3 | La Statistik compte deux fois la Schicht d'une personne écrite sur deux lignes du même Kasten | Le salaire entier de la deuxième ligne, à chaque Doppelzeile. Coûts de la Statistik seulement, aucun montant payé. Limite déjà notée dans docs/schalter/lohn-doppelzeile-einmal-1117.md (« pas encore couvert »). | d21143445d0 | **non**, lot 3 | — |
| 6.4 | Les exports du Mitarbeiter-Verlauf (CSV, Vorlage, Übersicht) partent sans le verrou du Lohn-Monat : le CSV perd les Abzüge si leur lecture tombe ou n'est pas finie | Le montant de la retenue du mois, dans le fichier remis au Steuerberater ; seulement quand vorschuss, Kraftstoff ou Fuhrpark n'est pas lu. | 0e046690b8b | **non**, lot 3 | — |
| 6.5 | Konditionen › ZUSCHLAG-SÄTZE : taux, « gültig ab », Aktiv changent un mois clos sans refus | 80 € dans le cas joué ; tous les mois clos touchés par la règle, pour tous. La photo de clôture ne bouge pas ; les documents recalculés changent et le Lohn-Monat signale un écart. | 0b75d27e34a | **non**, lot 3 | — |
| 6.6 | Kürzung de l'Urlaub retirée : la personne n'est pas prévenue | Chaque retrait ; la personne garde une information fausse sur son Urlaub. | c7755b8887c | **non**, lot 3 | — |
| 6.7 | Sonderfall levé : la personne n'est pas prévenue | Chaque Sonderfall levé. | c7755b8887c | **non**, lot 3 | — |
| 6.8 | Bouton « Nachweis Büro (Excel) » : le texte dit « ohne VMA », le fichier en porte | - | c85dced6a6e | **non**, lot 3 | — |

## 3. Défauts connus avant (86)

| Nr | Défaut | Qui, et effet possible | Corrigé | En production | Clé |
|---|---|---|---|---|---|
| P7-1 | Deux bancs rouges, valeur d'essai manquante | personne ; aucun montant | e7598075239 | oui | — |
| P7-2 | Verlauf et détail du mois sans les heures supplémentaires du jour | qui en a ce mois ; affichage | e7598075239 | oui | — |
| P7-3 | Une lecture en panne passait pour « rien à retenir » : export et clôture restaient ouverts | toutes, pendant une panne ; retenue oubliée | e7598075239 | oui | — |
| P7-4 | Verlauf sans la retenue Fuhrpark, Freigabe périmée encore « freigegeben » | personnes avec Bußgeld | e7598075239 | oui | — |
| P7-5 | Fixgehalt « 3.000 » enregistré 3,00 € | Büro ; salaire entier | e7598075239 | oui | — |
| P7-6 | Refus du serveur affiché comme un succès (DATEV-PNr., Vertragsstunden, réglages) | la personne modifiée | e7598075239 | oui | — |
| P7-7 | Feiertag changé dans un mois clos | toutes ce mois ; un jour payé | e7598075239 | oui | — |
| P7-8 | Le Lohn ne pouvait pas enregistrer le nom d'un Feiertag | aucun montant | e7598075239, migration 20261223460000 | oui | — |
| P7-9 | Mitarbeiter : « keine Lohnabrechnungen » alors que la lecture a échoué | toutes pendant une panne ; texte | e7598075239 | oui | — |
| P7-10 | Clôture Büro sans Urlaub ni Krank après une panne | Büro ; jours perdus | e7598075239 | oui | — |
| P7-11 | Le Sammel-PDF ne comptait pas les sortis | sortis ; texte | e7598075239 | oui | — |
| P7-12 | Sammel-PDF : une Freigabe dont le montant a changé était imprimée | personnes changées après Freigabe | e7598075239 | oui | — |
| P7-13 | VMA Außendienst du Büro versé mais absent d'Excel et PDF | Büro en déplacement ; document | e7598075239 | oui | — |
| P7-14 | Livre « Lohn » : compte AZK coupé au début (560 au lieu de 672 €) | personnes avec AZK ; document | e7598075239 | oui | — |
| P7-15 | Fiche d'un sortant retirée : Urlaub, Krank, Feiertag du dernier mois perdus (− 640 €) | chaque sortant | e7598075239 | oui | `lohn:austritt_abwesenheit_1223` allumée |
| P7-16 | Même cas : retenue AZK disparue, puis AZK encore versé (624 €) | sortants avec AZK | e7598075239 | oui | la même |
| P7-17 | Contrat changé le 28.12 : tout décembre jugé Minijob (603 au lieu de 2 864 €) | chaque changement de contrat | e7598075239 | oui | `lohn:vertrag_ab_datum_1223` allumée |
| P7-18 | DATEV : heures non payées d'un Krank des quatre premières semaines (24 au lieu de 8 h) | nouveaux malades ; heures | e7598075239 | oui | `lohn:datev_stunden_bezahlt_1223` allumée |
| P7-19 | Corriger un ancien mois Büro efface le salaire prévu plus tard (− 800 €) | Büro | e7598075239 | oui | `lohn:buero_kondition_monat_1223` allumée |
| P7-20 | Vorschuss reporté : plafond de l'ancien mois (450 au lieu de 100 €) | Vorschuss reportés | e7598075239 | oui | `lohn:vorschuss_grenze_monat_1223` allumée |
| P7-21 | Nachweis Büro : pas le montant payé (160 au lieu de 960 €) | Büro ; document | e7598075239 | oui | `lohn:nachweis_buero_euro_1223` allumée |
| P7-22 | Büro : absence comptée 8 h au lieu du Soll | Büro à temps partiel ; heures | e7598075239 | oui | `lohn:buero_kondition_monat_1223` allumée |
| P7-23 | « Kondition entfernen » efface aussi les mois d'avant (− 2 000 €) | Büro | e7598075239 | oui | la même |
| P7-24 | PDF du Verlauf : le Soll d'aujourd'hui pour tous les mois | Büro ; document | e7598075239 | oui | la même |
| P7-25 | Büro : le formulaire garde la condition de l'ancien mois | Büro ; saisie | e7598075239 | oui | la même |
| P7-26 | Absence après la sortie payée (1 280 au lieu de 512 €) | sortants avec absence accordée | e7598075239 | oui | `lohn:nach_austritt_unbezahlt_1223` allumée |
| P7-27 | Krank des quatre premières semaines d'un sorti payé (+ 640 €) | sortants récents | e7598075239 | oui | `lohn:austritt_abwesenheit_1223` allumée |
| P7-28 | « Entfernen » archivait les Anträge : absences perdues (− 512 €) | sortants | e7598075239 | oui | la même |
| P7-29 | Condition posée, retirée, reposée : mois redevenus payés (1 000 €) | Büro, rare | e7598075239 | oui | `lohn:buero_kondition_monat_1223` allumée |
| P7-30 | Nachweis Büro : Grundlohn négatif, total juste | Büro ; document | e7598075239 | oui | `lohn:nachweis_buero_euro_1223` allumée |
| P7-31 | Début de contrat refusé sans un mot | texte | e7598075239 | oui | `lohn:vertrag_ab_datum_1223` allumée |
| P7-32 | Sortie pendant un Krank : aucun avis (EFZG § 8) | sortants malades ; avis | e7598075239 | oui | — |
| P7-33 | Contrat changé en plein mois : tout le mois au nouveau Soll (808 au lieu de 1 783 €) | chaque changement en cours de mois, dès janvier 2027 | 1cfcf7e783a | code oui, **pas en vigueur** | `lohn:vertrag_anteilig_1223` **éteinte**, à allumer avant la clôture de janvier 2027 |
| P7-34 | Vorschuss repris puis accordé : échéance déjà passée | Vorschuss repris ; date | 1cfcf7e783a | oui | `lohn:vorschuss_neue_faelligkeit_1223` allumée |
| A5-1 | « Lohn freigeben » actif avant la fin de la lecture (128 au lieu de 640 €) | toutes ; montant libéré faux | 016736827e5 | oui | — |
| A5-2 | PDF du mois : mots coupés | texte | 016736827e5 | oui | — |
| A5-3 | Une lecture tombée laissait la Freigabe ouverte | toutes pendant une panne | 9844c5790fa | oui | — |
| A5-4 | Deux personnes à la fois : la seconde lit « 0 freigegeben » | texte | 274cb01913b | oui | — |
| A5-5 | Montant changé pendant la question : 640 libéré, 256 juste | la personne changée | 274cb01913b | oui | — |
| A5-6 | Panne pendant le Ja : « 25 freigegeben », 0 au serveur | toutes | 274cb01913b | oui | — |
| A5-7 | Mois clos pendant l'attente : Freigabe refusée montrée au vert | toutes | 274cb01913b | oui | — |
| A5-8 | Freigabe reprise pendant la question DATEV : la ligne part quand même | la personne | 274cb01913b | oui | — |
| A5-9 | DATEV sans la mention « geschlossen » | fichier | 274cb01913b | oui | — |
| A5-10 | Urlaub accordé pendant une panne : « genehmigt », rien au serveur | la personne ; jours | 016736827e5 | oui | — |
| A5-11 | Vorschuss, même cas | la personne | 016736827e5 | oui | — |
| A6-1 | Fichier de paie vide annoncé « exportiert » | toutes ; texte | lot 5 d'A6 | oui | — |
| A6-2 | Export : personnes non libérées pas dites | toutes | lot 7 d'A6 | oui | — |
| A6-3 | Lohn-Grundlage sur papier : colonnes coupées | document | lot 7 d'A6 | oui | — |
| A6-4 | « Stundenlöhne » : bloc muet pendant le chargement | texte | 78e371c63d4 | oui | — |
| A6-5 | Nachweis coupé à mi-hauteur | document à l'écran | bc98eff5c3c | oui | — |
| A6-6 | Personalkosten du Planspiel : mois pas finis comptés | chiffre du Planspiel | ef5bead0580, migration 20261223550000 | **non** | éteinte |
| A6-7 | Congés : le contrat de l'an prochain jugeait cette année (24 devenait 12 jours) | contrats changés au 01.01 | ed751c3cdce | oui | `urlaub:vertrag_am_1224` allumée |
| A6-8 | Montant changé pendant « Lohn freigeben? » pas dit avant le Ja | la personne | 778d39ef3d0 | oui | — |
| A6-9 | Heures réglées en groupe (Z4) : 101 salaires baissaient sur 300 mois inventés | jours sous 8 heures ; ex. − 111,56 € | b38eddb6cbc | oui, jamais en ligne sans la correction | — |
| A6-10 | Zeiterfassung : motif sous 8 heures pas demandé | jours avec une Schicht refusée | 6cbbf414bcf | oui | — |
| A6-11 | Krank et Schicht le même jour : les deux payés (160 € par jour à 20 €/h) | chaque cas ; Z4 y a trouvé deux défauts, corrigés | 308c2b829d3 | **non**, dans la file | `lohn:krank_tag_antwort_1224` éteinte |
| A6-12 | « Alle … in einem abgeschlossenen Monat » faux | texte | 308c2b829d3 | **non**, dans la file | — |
| MA2-1 | La cloche « Lohn freigegeben » perdue après une panne | la personne ; avis | 01479186572 | **non**, lot 1 | — |
| MA2-2 | Homonymes : la fiche de paie de l'un comptait pour l'autre | homonymes | 01479186572 | **non**, lot 1 | — |
| MA2-3 | « 640,00 € → 640,00 € » quand seul le Brutto change | texte | 01479186572 | **non**, lot 1 | — |
| MA2-4 | « Zuletzt gelesen » à l'heure de l'appareil | texte | 01479186572 | **non**, lot 1 | — |
| MA2-5 | Retenue Kraftstoff d'un mois passé absente de la chaîne | personnes avec retenue ouverte | 01479186572 | **non**, lot 1 | — |
| MA2-6 à 12 | Sept endroits où le nom décidait à la place de la maId (échange, reprise, Prüfassistent, 7e semaine de Krank, Personal, contrats) | homonymes ; Vorschuss compté deux fois | 7358dd1e55a | **non**, lot 1 | — |
| MA2-13 | Une active et une partie du même nom : congés, jours de travail et AZK partagés | homonymes, une partie | 083a8cbc9ce | **non**, lot 1 | — |
| MA2-14 | Klärung : le cas de l'une retenait aussi le Lohn de l'autre du même nom ; son propre cas ne pouvait pas être créé | homonymes | 74eaa7db2 (c4/paie-nummer-1224 @ 30ace104fe7) | **non** | — |
| MA2-15 | Prüfassistent, « Kommt wieder » : un problème chez chacune comptait comme une répétition | homonymes ; texte | eade6c689 (même tête) | **non** | — |
| MA2-16 | Verlauf : Schichten et retenues d'une partie du même nom chez l'active | homonymes, une partie ; affichage | b63481d4222 (même tête) | **non** | — |
| MA2-17 | Verlauf de deux homonymes : le Vorschuss (`mitarbeiterId`) manquait, Auszahlung affichée trop haute | homonymes ; affichage | b63481d4222 (même tête) | **non** | — |
| MA2-18 | Firmenkosten : l'absence payée d'une partie manquait quand une active porte son nom (exemple inventé : 504 au lieu de 888 €) | chiffre de la Statistik | b63481d4222 (même tête) | **non** | — |
| AB2-1 | Congé au prorata : le mot de la clé n'était pas compris (24 au lieu de 6 jours) | entrées et sorties en cours d'année | 989a5d140cd ; la clé dit maintenant « ein » | oui | `verwaltung:ad4_urlaub_anteilig` = ein |
| AB2-2 à 4 | Josan : nom perdu, nom inconnu, « dein » oublié | réponses fausses, aucune fuite | 49c43e3909c, d'après son titre ; pas rejoué ici | oui | `josan:zwilling_eins_1223` |
| S1-1 | Josan : « rien ne bloque » alors que des Stundensätze manquent | texte | 656055295ae | oui | la même |
| AB3-D1 | Mois rouvert puis reclos : l'écart compté sur la première clôture (− 72 au lieu de − 36 €) | chaque mois rouvert et corrigé | A5 | **non** | décision du Chef |
| AB3-D1b | Nachtrag dans un mois clos jamais rouvert : pas compensé | idem | A5 | **non** | décision du Chef |
| AB3-D2 | Clore moins de 30 s après un changement fige l'ancien montant | rare | A5 | **non** | — |
| AB3-D3 | « nicht gelesen » 5 minutes après le retour du serveur | texte | 534ebbaf9db | **non**, dans la file | — |
| AB3-D4 | Le lien ouvre la mauvaise semaine | écran | 534ebbaf9db | **non**, dans la file | — |
| AB3-D5 | La feuille passe à décembre avant le DATEV de novembre | écran | 534ebbaf9db | **non**, dans la file | — |
| AB3-6 | « Fertig » alors que des Schichten restent | texte | 534ebbaf9db | **non**, dans la file | — |
| AB3-7 | « Freigabe zurücknehmen » coupé à 1440 | bouton | A5 | **non** | — |
| AB3-8 | « Nach der Freigabe … gesperrt » faux | texte | 6f6a4f96fac | **non** | — |
| AB3-9 | « Werksreset … Monat geschlossen → offen » dans la carte de clôture | texte | 69f723ad744 | **non** | — |
| AB3-10 | Panne : « dieses Profil darf … nicht ändern » à qui a le droit | texte | 3bbc6403883 | **non** | — |
| AB3-11 | Le dépôt propose décembre juste après la clôture de novembre | écran | 229b3dcc857 | **non** | — |

## 4. Questions au Chef
Les quatre questions sont tranchées (COORD4, 24.12.) :
1. **Mois rouvert (D1)** : la question « Wurde dieser Monat schon ausgezahlt? » vient ; A5 l'écrit.
2. **Congé au prorata (2.1)** : les prochains enregistrements gardent le prorata ; les comptes déjà écrits paraissent dans une liste à la Verwaltung ; l'app ne change aucun solde seule.
3. **Kraftstoff sur plusieurs jours (4.5)** : seule la part des trajets tombés est réclamée.
4. **Beleg corrigé après la retenue (4.8)** : la cloche tout de suite, et le bouton « Zu viel abgezogen: zurückzahlen » ; jamais automatique.

Reste ouvert, sans urgence : une absence encore en cours et un décompte du Lohn-Manager le même jour, lequel l'emporte ? Avec la clé `zeitbefund:abrechnung_trotz_abwesenheit_1224` allumée, c'est le décompte.
