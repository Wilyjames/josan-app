# PAIE-RÉELLE — Constat : les fiches réelles et les règles de l'app (étape 2-3)

06.11.2026. Lot `coord/paie-reelle`. **Aucune donnée personnelle** : ni nom, ni identifiant, ni montant individuel.
Source : le rapport anonyme de A (bus `20261106T220142Z-A-B_paie-phuq`). A a lu les 147 fichiers (173 fiches remplies,
60 personnes, surtout janvier à mars 2026) dans son propre espace. Les fichiers ne sont jamais venus dans cette
session : il n'y a donc rien à effacer ici.
Banc : `src/modules/lohn/__tests__/paie-reelle-faelle-a.test.js`, qui rejoue les cas **inventés** du rapport
(« Testperson Fiktiv », 20 €/h, Zusatz 1 €/h pour le code 250) par les portes du Schirm (`rejoueFall`).

## La clé : deux régimes

A a rejoué des fiches de **janvier à mars 2026** avec les règles de l'app **d'avant le Stichtag LN (01.09.2026)** :
NZ de 22 h à 6 h avec la pause au prorata, FZ à 125 %, base Grundlohn + Zusatz, pas d'ÜZ, VMA 14 € en « hinweis ».
Depuis le 01.09.2026, l'app applique les règles des Lohnnachweise de la maison (`docs/LN-ABGLEICH/KONFORMITAET.md` ;
ordre du propriétaire du 04.11 : « tte les regle c est ab 01.09 »).

Contrôle : avec les règles LN éteintes, le harnais rend **exactement** les chiffres « app » du rapport
(NZ 39,53 €, cas du §2). Avec le régime en vigueur, il rend les chiffres « fiches » sur **12 cas sur 12**.

## Par règle

| Règle (§ du rapport) | Comptage du rapport (ancien régime) | Régime en vigueur (≥ 01.09.2026) | Cas synthétique (banc) |
|---|---|---|---|
| §1 Durée nette / pause | 111 lignes sur 1 649 en écart | Pause de 30 min jusqu'à 9 h compris, aucune jusqu'à 6 h : **identique**. Reste la pause *déclarée* différente de la règle (8 h sans pause) : c'est une **saisie**, pas une règle. Le Wortlaut (l. 5216) veut que la paie applique la règle, et le Lohn-Manager corrige par son décompte. | 06–15 → 8,50 h ✓ · 07–15 sans pause → 7,50 h (écrit) |
| §2 NZ 25 % | 0 ligne sur 230 identique | 23–06, pause entière, base Grundlohn : **identique** | jeudi 22:00–06:30 code 250 → 6,50 h, 32,50 € ✓ |
| §3 SZ 50 % | 1 ligne sur 46 identique | Dimanche civil, pause après minuit : **identique** | sam. 20:00–05:45 → SZ 5 h, NZ 6 h ✓ · dim. → SZ 4 h ✓ |
| §3 Samedi | conforme | **conforme** (`z-sa` inactif) | 0 € ✓ |
| §4a FZ | 2 lignes sur 2 en écart | 100 %, base Grundlohn : **identique** | 25.12, 07:00–15:30 → 8 h, 160 € ✓ |
| §4b Férié non travaillé | 29 lignes | 8 h au Grundlohn pour un Vollzeit (`feiertagBezahltAb`) : **identique** pour Vollzeit | 25.12 non travaillé → 8 h payées ✓ |
| §5 ÜZ 25 % au-delà de 8 h | 297 lignes sur 297 conformes avec l'option | Règle `ln-z-uez` active, base Grundlohn : **identique** | 07:00–18:00 → 2 h, 10,00 € ✓ |
| §6 Base des % | 116 fiches sur 134 au Grundlohn seul | Grundlohn seul (`zuschlagBasisAm`) : **identique** | nuit en code 250 → base 20 € ✓ |
| §7 Funktionszusatz | 22 sur 22 | **conforme** | 8 h × 1 € ✓ |
| §8 Grundlohn, absences 8 h, Krank | 43 sur 47 · 29 sur 29 | **conforme** | — |
| §9 AZK, compteur | 24 sur 25 | **conforme** | — |
| §9 AZK, argent | 12 fiches avec l'Aufbau déduit | **Décision du propriétaire du 05.11** (plus récente que les fiches) : l'Aufbau est payé le mois suivant, et le Lohn-Manager décide mois par mois. Pas un défaut. | — |
| §10 VMA | 401 lignes | 8 € par jour de chantier dès 8 h, versé (`vmaAb`) : **identique** | 8 h → 8 € ajoutés au total ✓ |
| §11 Somme Std. + Zulagen | défaut du gabarit Excel (FZ omise) | app correcte | — |
| §11 « Zus. Lohnk. » / « Ges. Lohn » (heures) | 134 fiches | **Décision du propriétaire du 28.10.2026** sur ces cases (`docs/VORLAGE-NACHWEIS.md` §5), plus récente que les fiches. Affichage seul, aucun euro : pas de changement. | — |
| §11 Damier | 71 sur 154 saisis à la main | app conforme à la règle écrite | — |
| §12 Code 999 / « Externe » | 37 fiches | Le Büro 999 est rejoué par le module Büro (KONFORMITAET) ; une feuille « Externe » sans panneau n'a pas de règle d'argent | — |

## Les règles des fiches contre le Wortlaut (§13)

1. **Férié non travaillé payé 8 h** : la décision du propriétaire du 04.11 (`feiertagBezahltAb`, plus récente) remplace le Wortlaut 152 pour un **Vollzeit**. Les 3 Werkstudent des fiches restent non payés (Wortlaut 153 / grille).
2. **Urlaub payé à des Werkstudent** : le Wortlaut 153 l'emporte (Vollzeit seulement). Pas de changement.
3. **ÜZ payée le mois même** : compatible avec les décisions du 30.10 et du 04.11, postérieures au Wortlaut 154, qui vise les heures au-delà du **contrat**. L'app paie l'ÜZ depuis le 01.09. À acter au Wortlaut par A.
4. **Aufbau déduit de la paie** : la décision du propriétaire du 05.11 l'emporte.
5. **FZ 100 %** : appliqué depuis le 01.09 (le 125 % du code n'est que le défaut d'avant le Stichtag).

## Conclusion

Aucun écart de **règle** ne demeure dans le régime en vigueur : il n'y a pas de correction de paie à faire. Ce qui reste est de la **saisie**
(pause déclarée, damier à la main, constantes de taux restées d'un autre Grundlohn), des **paramètres** (contrats) ou
des **décisions plus récentes du propriétaire** (AZK, cases d'heures de l'en-tête).
