# V4.t et V6.t — prévision par le code des mois témoins (oct. 2026, déc. 2026)

M5 · 2026-11-16 14:55Z. Gel 4672bbf22b. Même chaîne que V3T-A.md. La carte AUS d'une vague est la carte d'APRÈS la vague précédente.
Ce n'est pas le mois témoin réel : celui-là, c'est V4.tb / V6.tb, par M6 au staging. Monde FICTIF (Mitarbeiter 1 à 10), comptes seuls, aucun montant.
Rejoué par M5 : sortie identique à l'octet. Contrôle sans nom : 0. Banc : v4t-v6t-banc.test.js.txt (md5 7cfbeaa33e50). Sorties : v4t-v6t-sortie-berlin.txt et v4t-v6t-sortie-utc.txt.
AUS contre AUS = 0 dans les 2 vagues et les 2 mois.

## V4 (après V3 → après V4, 33 clés, md5 cible 6ec8b969c1db) : AUCUN écart NON NOMMÉ
| clé | oct. | déc. | ECARTS-PAIE-43 |
|---|---|---|---|
| entscheide_1111_nz6h (A) | oui 71 champs / 16 lignes | oui 17/4 | nommé |
| entscheide_1111_uhrzeit (C) | oui 153/22 | non | nommé (nuit du 24→25.10) |
| entscheide_1111_werkstudent_okt (E) | oui 94/8 | non | nommé (oct.–nov.) |
| entscheide_1111_lohngruppe_vertrag (F) | oui 19/15, Nachweis | oui 16/12, Nachweis | nommé |
| nachweis_pause_gelebt | oui 2/2 (colonne pause) | non | nommé (affichage) |
| nachweis_zuschlag_vertrag_tag | oui 4/2, Nachweis | non | nommé (Lohn-Monat inchangé, confirmé) |
| netminutes_24h_null | oui 74/10 | oui 74/10 | nommé |
| uez_je_tag | oui 70/11 | oui 72/10 | nommé |
| wartezeit_krank_baustelle | oui 14/3 | non | nommé |
| nachweis_feiertag_unbezahlte_schicht | non | oui 49/8 | nommé, PRÉCISÉ : le Lohn-Monat bouge aussi (12 champs) |
| nachweis_feiertag_vertrag_am | non | oui 49/8 | nommé, PRÉCISÉ : le Lohn-Monat bouge aussi (12 champs) |
| minuten_seit_basis_berlin (⑦) | non | non | nommé « hors Berlin » : à Berlin, rien ; en TZ=UTC, oui en octobre (153/22) |
| les 33 ensemble | oui 375/56 | oui 249/38 | seulement les chemins ci-dessus |

NON EXERCÉES, faute de données dans le monde :
- entscheide_1111_azk_konto (B), entscheide_1111_vma999_okt (D) ;
- urlaubsentgelt_nur_bezahlt, wochenstunden_vertrag_am ;
- buero_kondition_datiert, buero_fixgehalt_unbezahlt, grundlohn_je_satz ;
- zeitbefund:abrechnung_ohne_sid, zeitbefund:ist_folgt_person ;
- nachweis_verlauf_feiertage_berechnet (n'agit qu'à partir de 2027).

HORS DE LA CHAÎNE CALCULÉE (verrou, écriture, PDF, cloche, LN, Statistik) :
- azk_vormonat_monat_zu, abzug_verfuegbar_altformat, entscheide_1111_beginn_ende (G) ;
- vertragwechsel_rueckwirkend, vertrag_verlauf_nachtrag ;
- nachweis_pdf_azk_folgemonat, glocken_nur_lohn, pruefassistent_mineurs ;
- lnw_zuschlaege_wie_paie, lnw_bis_2400, rentabilitaet_wie_paie.

POINT OUVERT, l'interaction C / ⑦ :
- Mesuré clé par clé : à Berlin, l'écart d'octobre vient de C ; en UTC, il vient de ⑦.
- Les deux clés ALLUMÉES ENSEMBLE n'ont pas été mesurées séparément de la carte entière.
- La carte entière en octobre (375/56) contient l'effet attendu de C.
- À regarder dans V4.tb (staging, fuseau Berlin).

## V6 (après V5b.12 → après V6, 13 clés) : AUCUN écart, comme ECARTS-PAIE-V6 le prévoit
- Les 13 clés, seules puis ensemble : non en octobre, non en décembre (0 champ).
- Ce sont des verrous, des refus d'écriture, des dépôts, un avis et une section Bußgeld.
- Le seul montant prévu, lohn:bulletin_bis_heute (PDF du mois EN COURS), n'est pas calculé par ce banc. Il est à voir au mois en cours dans V6.tb.

## Limites
- Monde fictif : un « non » ne prouve rien pour une clé non exercée.
- Le banc compte les champs qui changent, pas le sens de l'écart.
- La marque lohnZaehltNicht est posée par le banc ; dans l'app, c'est lohnZaehltMarkiert.
- Rien n'est calculé côté PDF, écrans, serveur, DATEV, LN ou Statistik.

## Relecture paiea39-r : JUSTE (7zgi, 15:02Z)
Sorties rejouées identiques (Berlin 270da2f5f6dd, UTC 0ffe7c2cfe5c). La PRÉCISION d'ECARTS-PAIE-43 est confirmée par le code (nachweis.js l.1219 et l.1225 → kategorienAusDaten → Lohn-Monat).

### Liste OBLIGATOIRE pour V4.tb (M6, au staging, fuseau Berlin)
- a) **C / ⑦ n'est que partiellement fermé par le code.** lohn.js l.1405 saute ⑦ quand C est EIN, mais dates.js l.683 (minutenSeitBasis) lit ⑦ sans regarder C. Lire la nuit du 24→25.10 avec les deux clés allumées.
- b) **F (entscheide_1111_lohngruppe_vertrag) : la partie « montant » n'est PAS exercée.** Il la faut sur une fiche dont la Lohngruppe du contrat a un taux différent de celui de la fonction.
- Plus les 10 clés non exercées listées ci-dessus.
