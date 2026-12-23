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
| « 3.000 » dans le Fixgehalt du Büro-Personal devenait 3,00 € | sonde | le champ de nombres de la maison, sur 5 champs | `p7-eingabe-ehrlich` | FAIT |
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
| Fiche d'un sortant retirée : Urlaub, Krank et Feiertag du dernier mois perdus | 2 296 € → 2 936 € (= avec la fiche) | `lohn:austritt_abwesenheit_1223` | `p7-austritt-abwesenheit` 6/6 | FAIT, relu |
| Fiche retirée après la fin du mois : la retenue AZK du mois disparaît, puis l'AZK est encore versé | décembre 3 548 € → 2 924 € ; janvier 624 € → 752 € | la même | la même | FAIT, relu |
| Contrat changé le 28.12 : tout décembre jugé comme Minijob | 602,88 € → 2 864 € | `lohn:vertrag_ab_datum_1223` | `p7-vertrag-ab-datum` 8/8 | FAIT, relu |
| Krank à cheval sur les quatre premières semaines : heures non payées dans le DATEV | 24 h → 8 h, 128 € inchangés | `lohn:datev_stunden_bezahlt_1223` | `p7-krank-wartezeit` 4/4 | FAIT, relu |
| Corriger un ancien mois du Büro efface le salaire déjà prévu pour plus tard | décembre 2 200 € → 3 000 € | `lohn:buero_kondition_monat_1223` | `p7-buero-kondition-monat` 6/6 | FAIT, relu |
| Vorschuss reporté parce que son mois est déjà validé : plafond calculé sur l'ancien mois | janvier : 450 € retirés → 100 €, reste 350 € dû | `lohn:vorschuss_grenze_monat_1223` | `p7-vorschuss-grenze` 3/3 | FAIT, relu |
| Nachweis Büro : pas le montant payé (la paie ne bouge pas) | document 160 € → 960 € ; Fixgehalt 960 € → 3 000 € | `lohn:nachweis_buero_euro_1223` | `p7-nachweis-buero-euro` 7/7 | FAIT, relu |
| Nachweis Büro : la chaîne AZK comptait un jour d'absence à 8 h au lieu du Soll par jour (heures, jamais payées) | 20 jours d'Urlaub à 6 h : décembre s'ouvre à 46 h → 6 h | `lohn:buero_kondition_monat_1223` | `p7-buero-kondition-monat` 11/11 | FAIT, relu |
| « Kondition entfernen » enlevait aussi le Fixgehalt des mois d'avant encore ouverts | novembre : rien → 2 000 € ; décembre sans Fixgehalt dans les deux cas | la même | le même, et un vrai clic | FAIT, relu |
| PDF du Mitarbeiter-Verlauf : le Soll Büro courant valait pour tous les mois | Soll 120 h partout → 80 h en novembre, 120 h en décembre | la même | le même | FAIT, relu |
| Büro : on change de mois, le formulaire garde la condition de l'ancien mois | sans objet → novembre montre 2 000 | la même | vrai clic, pas de banc à lui | FAIT, relu |
| Trouvé par RECETTE, déjà en production : un Urlaub ou un Krank accordé au-delà de la sortie est payé (chantier, fiche gardée) | sortie le 10.12, absence jusqu'au 18.12 : 1 280 € → 512 € | `lohn:nach_austritt_unbezahlt_1223` | `p7-nach-austritt` 5/5 | FAIT, relu |
| Trouvé par RECETTE dans ma clé : un Krank des quatre premières semaines d'un sorti était payé | 1 024 € → 384 € (= avec la fiche) | `lohn:austritt_abwesenheit_1223` | `p7-austritt-abwesenheit` ④ | FAIT, relu |
| Trouvé dans ma clé : « Entfernen » archive les Anträge de la personne, son Urlaub et son Krank restaient donc perdus dans la vraie app, même clé allumée | 2 304 € → 2 816 € (= avec la fiche) | la même | le même, ⑤ | FAIT, relu |
| Trouvé par RECETTE dans ma clé (R7) : poser, retirer, reposer, retirer, et les mois du premier retrait redevenaient payés | mars et avril : 1 000 € → rien ; 37 suites fausses sur 5 000 → 0 | `lohn:buero_kondition_monat_1223` | `p7-buero-kondition-monat` 13/13 | FAIT, relu |
| Trouvé par RECETTE dans ma clé : la ligne Grundlohn du Nachweis Büro devenait négative (total juste) | 83 mois sur 1 500 → 0 ; la paie ne bouge pas | `lohn:nachweis_buero_euro_1223` | `p7-nachweis-buero-euro` 8/8 | FAIT, relu |
| Trouvé dans ma clé par une garde : un début de contrat refusé (date illisible, mois clos) ne disait rien, `toast` n'existait pas dans cet écran | rien à l'écran → « Vertrag nicht geändert », avec la raison ; le contrat ne bougeait pas | `lohn:vertrag_ab_datum_1223` | vrai clic ⑧, garde `kein-freies-identifiant` | FAIT, relu |
| Trouvé par une garde : la carte Echtzeit, le manifeste des clés et l'index des fiches ne connaissaient pas mes sept clés | refaits par leurs générateurs, aucun montant | aucune | `w2-datenschicht` | FAIT, lot 18 |

Sans clé, demandé par COORD4 : à la sortie d'une personne krank ce jour-là, l'app affiche un Hinweis (EFZG § 8). Bancs `p7-krank-am-austritt` 3/3, et vrais clics ⑨ (« Mitarbeiter entfernen? ») et ⑩ (Büro, « Austreten »).

## Vérifié, rien à corriger
- Clés neuves éteintes, base c8df5beecde contre 0f0be5e8904, épreuve au hasard de RECETTE sur 400 mois : 2 000 lignes de paie, DATEV et Büro compris, 0 centime d'écart.
- Même comparaison sur 40 années entières (480 mois) : 0 différence.
- Les deux clés de sortie allumées : fiche retirée ou fiche gardée avec la sortie, 0 écart sur les mêmes 400 mois.
- Vertragswochenstunden sans garde de mois clos : ce réglage nourrit le Stundenkonto et le contingent, pas le Brutto.

## Vrais clics, app montée, mêmes gestes avant (c8df5beecde) et après (a0e663b9ebc)
Images et scripts : `compte4/captures/p7-lohn/clic-*`, `klicks.mjs`, `klicks2.mjs`.
| Geste | Avant | Après |
|---|---|---|
| Büro-Personal, Fixgehalt « 3.000 » | enregistré 3,00 € | enregistré 3.000,00 € |
| Retirer le 1er mai, mai clos | retiré | refusé : « Der Monat Mai 2026 ist geschlossen » |
| Mitarbeiter, lecture des Lohnabrechnungen en panne (1440 et 390 px) | « Noch keine Lohnabrechnungen abgelegt » | « konnten gerade nicht gelesen werden » |
| Export DATEV, Lohn-Einstellungen en panne | l'export s'ouvre | refusé, la source est nommée |
| Lohn-Einstellungen en panne | « 0 abweichend vom Standard » | « ? », et un bandeau rouge |
| Feiertag retiré, le serveur refuse | seulement un message général | en plus, le refus est écrit sous la liste |
| Kondition entfernen en décembre | tout l'historique part | clé allumée : 2 000 € d'octobre et de novembre gardés |
| Minijob → Vollzeit le 23.12. | l'ancien contrat finit le 22.12. | clé allumée : l'app demande la date, il finit le 31.12. |

## Vrais clics, cinq gestes (A6, 24.12.2026, 00:19 ; app montée, profil Chefin, données inventées)
`c4/lohn-korrektur-1223` @ 78e371c63d4, clés neuves éteintes puis allumées.
| Geste | Éteintes | Allumées |
|---|---|---|
| Vorschuss de 450 € accordé en octobre, repris, accordé de nouveau, puis « am 15. abgezogen » | échéance 15.10.2026, retenu sur octobre, mois passé | échéance 15.01.2027, 144 € retenus sur janvier (ce qu'on peut retenir), 306 € restent dus et affichés |
| Personne sortie le 30.12, fiche retirée, Urlaub accordé jusqu'au 06.01 | 2 380,00 € | 2 940,00 € : trois jours d'Urlaub et le Feiertag, rien après la sortie |
| DATEV, Krank à cheval sur les quatre premières semaines | 40 h pour 544 € | 32 h pour 544 € |
| Excel du mois | sort, 2 380 € | sort, 2 940 € : les montants de l'écran |
| Sammel-PDF | 14 Nachweise ; un Stundenlohn change après la Freigabe : 13, la personne est nommée | pareil |
| Contrat changé au 15.01.2027 | le contrat change le jour du clic, sans question | la question s'ouvre et annonce le partage ; l'ancien contrat vaut jusqu'au 14.01 |

## MANQUE
Rien de connu. Le montant d'un mois partagé (janvier 2027) est prouvé par banc, pas encore lu à l'écran.

Retiré de la liste : le tableau des Konditionen à 1440 px. Il défile dans son cadre, la page ne déborde pas ; ce n'était pas un défaut.

## Tranché le 23.12.2026 (A6, `c4/lohn-korrektur-1223` @ 1cfcf7e783a)
| Point | Avant → après (données inventées) | Clé, éteinte | Banc |
|---|---|---|---|
| Contrat changé en plein mois : le Soll se partage selon les jours de travail | Vollzeit → Minijob le 15.10.2027 : 808,00 € → 1 783,20 € ; Minijob → Vollzeit : 2 688,00 € → 1 880,80 € | `lohn:vertrag_anteilig_1223` (à partir de janvier 2027) | `a6-vertrag-anteilig-1223` |
| Vorschuss repris puis accordé de nouveau : nouvelle échéance | 15.10., déjà passée → 15.12. | `lohn:vorschuss_neue_faelligkeit_1223` | `a6-vorschuss-neue-faelligkeit-1223` |
| Krank après une sortie : l'app s'arrête à la sortie | 1 280 € → 512 € | `lohn:nach_austritt_unbezahlt_1223` (existait déjà) | `p7-nach-austritt-1223` |
