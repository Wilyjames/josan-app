# P7-LOHN · inventaire du Lohn (base `reprise/c2-h96-tete-1223` @ c8df5beecde)

Branche `c4/app-lohn-1223`. Données inventées partout. FAIT = corrigé et prouvé par un banc. MANQUE = trouvé, pas corrigé.
Les bancs s'appellent `src/modules/lohn/__tests__/p7-*-1223*.test.js`.

## Sans clé : affichage, lecture, refus (aucun montant payé ne change)
| Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|
| p057 ③, les deux copies rouges | 2 rouges | le build du banc reçoit une fausse clé Push ; aucune attente changée | 4/4 et 2/2 | FAIT |
| Verlauf et détail du mois sans les heures supplémentaires du jour ; double ligne et refus avec heures réelles plus signalés | 4 rouges sur l'ancien code | `logic.js`, `LohnBereich.jsx` | `p7-verlauf-wie-monat` 4/4 | FAIT |
| Une lecture en panne passait pour « rien à retenir » ou « aucune Klärung » : export, clôture et Abzug restaient ouverts | rejoué par sonde | ces gestes se ferment et disent pourquoi | `p7-lesung-gefallen` 6/6 | FAIT |
| Verlauf sans la retenue Fuhrpark ; une Freigabe périmée en sortait encore « freigegeben » | sonde | mêmes portes que le Lohn-Monat | même banc | FAIT |
| « 3.000 » dans le Fixgehalt Büro devenait 3,00 € | sonde | le champ de nombres de la maison, sur 5 champs | `p7-eingabe-ehrlich` | FAIT |
| DATEV-PNr., Vertragsstunden, Rechnungsausgang, Lohn-Einstellungen : un refus du serveur s'affichait comme un succès | sonde | le refus se dit | même banc | FAIT |
| Un Feiertag s'ajoutait ou s'enlevait dans un mois clos | sonde | refusé, avec le mois | même banc | FAIT |
| Le profil Lohn ne pouvait pas enregistrer le nom d'un Feiertag | banc PGlite rouge | migration `20261223460000`, avec son retour | 2/2, 16 rôles : seul lohn change | FAIT, à poser |
| Mitarbeiter : « Noch keine Lohnabrechnungen » alors que la lecture a échoué | banc | l'écran dit « pas lu » (les deux profils) | `p7-nicht-gelesen` 9/9 | FAIT |
| Clôture et calendrier Büro sans Urlaub ni Krank après une lecture en panne | banc | rien n'est clos, rien n'est repris | même banc | FAIT |
| Le bouton du Sammel-PDF ne comptait pas les sortis | banc | il compte ce qu'il imprime | même banc | FAIT |
| Sammel-PDF : une Freigabe dont le montant a changé était encore imprimée | banc | elle reste dehors, avec le nom | `p7-sammel-frisch` 3/3 | FAIT |
| VMA Außendienst d'un jour Büro : versé, absent de l'Excel, du PDF et de l'onglet Büro | banc | il s'y lit | `p7-nachweis-buero-euro` | FAIT |
| Livre « Lohn » de la Dokumentation : la chaîne AZK était coupée au début de la période (560 € au lieu de 672 €) | banc | toutes les semaines sont lues, comme à l'écran | `paie-a1` ⑦ | FAIT |

## Derrière une clé neuve éteinte (montant, ou heures du fichier DATEV)
| Défaut | Même mois, avant → après | Clé | Banc | État |
|---|---|---|---|---|
| Fiche d'un sortant retirée : Urlaub, Krank et Feiertag du dernier mois perdus | 2 296 € → 2 936 € (= avec la fiche) | `lohn:austritt_abwesenheit_1223` | `p7-austritt-abwesenheit` 6/6 | FAIT, à relire |
| Fiche retirée après la fin du mois : la retenue AZK du mois disparaît, puis l'AZK est encore versé | décembre 3 548 € → 2 924 € ; janvier 624 € → 752 € | la même | la même | FAIT, à relire |
| Contrat changé le 28.12 : tout décembre jugé comme Minijob | 602,88 € → 2 864 € | `lohn:vertrag_ab_datum_1223` | `p7-vertrag-ab-datum` 8/8 | FAIT, à relire |
| Krank à cheval sur les quatre premières semaines : heures non payées dans le DATEV | 24 h → 8 h, 128 € inchangés | `lohn:datev_stunden_bezahlt_1223` | `p7-krank-wartezeit` 4/4 | FAIT, à relire |
| Corriger un ancien mois du Büro efface le salaire déjà prévu pour plus tard | décembre 2 200 € → 3 000 € | `lohn:buero_kondition_monat_1223` | `p7-buero-kondition-monat` 6/6 | FAIT, à relire |
| Vorschuss reporté parce que son mois est déjà validé : plafond calculé sur l'ancien mois | janvier : 450 € retirés → 100 €, reste 350 € dû | `lohn:vorschuss_grenze_monat_1223` | `p7-vorschuss-grenze` 3/3 | FAIT, à relire |
| Nachweis Büro : pas le montant payé (la paie ne bouge pas) | document 160 € → 960 € ; Fixgehalt 960 € → 3 000 € | `lohn:nachweis_buero_euro_1223` | `p7-nachweis-buero-euro` 7/7 | FAIT, à relire |
| Nachweis Büro : la chaîne AZK comptait un jour d'absence à 8 h au lieu du Soll par jour (heures, jamais payées) | pas chiffré ici | `lohn:buero_kondition_monat_1223` | lu dans le code, pas de banc à lui | FAIT, preuve à compléter |

## Vérifié, rien à corriger
- Vertragswochenstunden sans garde de mois clos : ce réglage nourrit le Stundenkonto et le contingent, pas le Brutto.

## MANQUE
| Défaut | Nature |
|---|---|
| Büro : « Kondition entfernen » retire aussi la condition des anciens mois encore ouverts. L'écran le dit maintenant, le geste n'a pas changé | montant |
| PDF du Mitarbeiter-Verlauf : le Soll Büro courant vaut pour tous les mois | affichage |
| Konditionen à 1440 px : un tableau dépasse de 224 px | mise en page, pour la fenêtre CSS |
| Vrais clics sur les gestes corrigés, et images avant / après de chaque défaut | preuve |

## Questions pour le Chef
1. Un contrat qui change exprès au milieu d'un mois : combien d'heures doit-on ce mois-là ? Proposition : partager selon les jours de travail de chaque contrat.
2. Un Vorschuss repris puis accordé de nouveau garde son ancienne échéance. Proposition : une nouvelle échéance.
