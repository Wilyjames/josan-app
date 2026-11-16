# V4.tb — mois témoins RÉELS du staging (oct. 2026, déc. 2026), carte AUS puis chaque clé V4 seule en AN, puis carte AN entière

Date : 2026-11-16. Lecture SEULE du staging : SELECT uniquement, dans des transactions `begin transaction read only … rollback`, via scripts/v10/balayage/sql-mondes.mjs.
Aucune écriture au staging. Rien d'ajouté au dépôt : pas de commit, pas de push. Rien dans le bus.
Ce fichier ne contient que des comptes : aucun nom, aucun id, aucun montant.

Cartes : AUS = staging-avant-M6.json (617 clés, md5 c974a14f12b0). AN = staging-apres-M6.json (650 clés, md5 4f0a3000a558). Contrôle : AN = AUS + V4-patch.json exactement (33 ajouts, 0 clé commune).
Code : gel **4672bbf22b**, et non 8b2c35a640. C'est le gel que M5 désigne pour V4 (V4T-V6T-A.md, l.3). Entre les deux gels, src ne change que dans 2 fichiers : Stunden.jsx (écran MA) et son CSS. Ni l'un ni l'autre n'est dans la chaîne calculée.

## Résultat : AUCUN écart NON NOMMÉ, et presque tout est NON EXERCÉ

Le fait qui domine tout : dans les données réelles, **0 Schicht n'est comptée par la paie en octobre** (605 Schichten dans le mois, 605 refusées par la porte de confirmation). **Décembre n'a aucune Schicht** dans le mois.
- Cause, vérifiée : la porte TOR de l'app (conf/conf2) les marque « lohn = non ». Si on retire seulement la porte TOR, elles restent refusées, car la Konfig réelle a « nur bestätigt » = vrai.
- Conséquence : toutes les clés qui agissent sur une Schicht payée sont NON EXERCÉES au niveau du mois. Leur « non » n'est pas une preuve.

| clé | oct. 2026 | déc. 2026 | ECARTS-PAIE-43 / V4T-V6T-A |
|---|---|---|---|
| lohn:buero_fixgehalt_unbezahlt | **oui** · 1 personne · 1 ligne · 1 champ (bloc Büro) | **oui** · 1 personne · 1 ligne · 1 champ (bloc Büro) | NOMMÉ (clé et mécanisme), bon mois, mais **à préciser** : le champ `fixgehalt` (base du retrait des jours non payés, buero.js l.951) APPARAÎT sur la ligne Büro d'une personne en Fixgehalt. Le montant payé (`betrag`) ne bouge pas : il n'y a aucun jour non payé à retirer. ECARTS ne prévoit qu'une baisse, sous condition d'Unbezahlt. V4T-V6T-A la donnait NON EXERCÉE. |
| lohn:entscheide_1111_uhrzeit (C) | non | non | Nommé. NON EXERCÉE au niveau du mois : 9 Schichten réelles traversent la nuit du 24→25.10, mais 0 n'est comptée. Au niveau de la Schicht, la clé agit (voir C/⑦). |
| lohn:minuten_seit_basis_berlin (⑦) | non | non | Nommé « hors Berlin ». À Berlin, rien, comme prévu (0 Schicht ne bouge). |
| lohn:nachweis_pause_gelebt | non | non | Nommé (affichage). NON EXERCÉE : les Schichten de la nuit ne sont pas comptées, et le Nachweis ne les imprime pas. |
| lohn:entscheide_1111_nz6h (A) | non | non | Nommé. NON EXERCÉE : 0 nuit payée dans les 2 mois. |
| lohn:uez_je_tag | non | non | Nommé. NON EXERCÉE : 0 jour avec ≥ 2 Einsätze payés pour la même personne. |
| lohn:netminutes_24h_null | non | non | Nommé. NON EXERCÉE : 0 saisie 00:00–24:00, 0 fin à 24:00. |
| lohn:entscheide_1111_lohngruppe_vertrag (F) | non | non | Nommé. NON EXERCÉE : 0 fiche avec Lohngruppe de contrat ET Einsatz payé. La remarque b) de paiea39-r (partie montant de F) reste donc ouverte. |
| lohn:entscheide_1111_werkstudent_okt (E) | non | non | Nommé (oct.–nov.). NON EXERCÉE : 0 contrat Werkstudent dans les fiches. Décembre : rien attendu (Stichtag). |
| lohn:entscheide_1111_vma999_okt (D) | non | non | Nommé. NON EXERCÉE : 0 entrée Büro avec code 999. Décembre : rien attendu. |
| lohn:entscheide_1111_azk_konto (B) | non | non | Nommé. NON EXERCÉE : 0 AZK-Einstellung. Décembre : rien attendu. |
| lohn:wartezeit_krank_baustelle | non | non | Nommé. NON EXERCÉE : 0 Krank dans les 4 semaines après un Eintritt. |
| lohn:nachweis_feiertag_unbezahlte_schicht | non | non | Nommé. Octobre : 10 Schichten non comptées tombent le 03.10, le seul férié de la liste. Mais le 03.10.2026 est un samedi, et le férié payé ne vaut que pour un jour ouvré : condition NON REMPLIE. Décembre : 0 férié dans la liste. NON EXERCÉE. |
| lohn:nachweis_feiertag_vertrag_am | non | non | Nommé. NON EXERCÉE : 0 fiche avec un Verlauf de contrat, 0 férié ouvré. |
| lohn:nachweis_zuschlag_vertrag_tag | non | non | Nommé. NON EXERCÉE : 0 Verlauf de contrat, 0 Schicht payée. |
| lohn:wochenstunden_vertrag_am | non | non | Nommé. NON EXERCÉE : 0 Verlauf de contrat, 0 AZK. |
| lohn:urlaubsentgelt_nur_bezahlt | non | non | Nommé. NON EXERCÉE : l'option « 13 semaines » n'est pas active. |
| lohn:buero_kondition_datiert | non | non | Nommé. NON EXERCÉE : 0 Kondition Büro datée (abMonat). |
| lohn:grundlohn_je_satz | non | non | Nommé (somme inchangée). NON EXERCÉE : 0 personne à 2 fonctions payées dans le mois. |
| zeitbefund:abrechnung_ohne_sid | non | non | Nommé. NON EXERCÉE : 3 entrées zeitbefunde, mais 0 Schicht payée. Rien ne bouge, même sans porte de confirmation (hypothèse ci-dessous). |
| zeitbefund:ist_folgt_person | non | non | Nommé. NON EXERCÉE : 2 relevés Ist, 0 avec maId ou nom. |
| lohn:nachweis_verlauf_feiertage_berechnet | non | non | Nommé : rien avant 2027. Conforme. |
| 11 clés hors de la chaîne calculée : azk_vormonat_monat_zu, abzug_verfuegbar_altformat, entscheide_1111_beginn_ende (G), vertragwechsel_rueckwirkend, vertrag_verlauf_nachtrag, nachweis_pdf_azk_folgemonat, glocken_nur_lohn, pruefassistent_mineurs, lnw_zuschlaege_wie_paie, lnw_bis_2400, rentabilitaet_wie_paie | non | non | Conforme : ces clés agissent sur un verrou, une écriture, le PDF, une cloche, le LN ou la Statistik. Le banc ne calcule rien de tout cela. lnw_bis_2400 serait de toute façon NON EXERCÉE : 0 fin à 24:00. |
| carte AN entière (650 clés) | oui · 1 personne · 1 ligne · 1 champ | oui · 1 personne · 1 ligne · 1 champ | Seulement le chemin de buero_fixgehalt_unbezahlt (`buero.<P>.fixgehalt`, absent → nombre). |
| C + ⑦ allumées ensemble | non | non | Identique à C seule. |

Contrôles de stabilité :
- AUS contre AUS : 0 écart. Octobre : 0 champ sur 7719. Décembre : 0 champ sur 1085.
- AUS au début contre AUS à la fin, après tous les calculs AN : 0 écart dans les 2 mois. Ce contrôle a été refait dans chaque passage (Berlin, UTC, hypothèse).
- Faux client : 0 écriture tentée, 0 appel non servi, 0 clé demandée absente du jeu lu.
- Berlin contre UTC : les tableaux par clé sont identiques à l'octet.

## Point C/⑦ — nuit du 24 au 25.10.2026 (passage à l'heure d'hiver, heure de Berlin)
- **Oui, il existe des Schichten réelles qui la traversent** : 9 Schichten datées du 24.10 passent minuit et finissent après 02:00. Elles concernent 9 personnes, dont 8 au personnel de chantier.
  - 0 Schicht datée du 25.10 ne commence avant 03:00.
  - 0 entrée Büro sur cette nuit.
- **Aucune des 9 n'est comptée par la paie** (porte de confirmation, voir plus haut). Au niveau du mois, Lohn-Monat, Lohn-Grundlage, Nachweis et Büro ne bougent donc pour aucune clé.
- **Niveau Schicht** (net en minutes de ces 9 Schichten, calculé par l'app avant la porte) :
  - **C (entscheide_1111_uhrzeit)** : les 9 baissent. 7 perdent 60 min, 2 perdent 45 min (la Pause suit la durée). Sens nommé : « Nuit d'octobre : baisse (−1 h vécue) ».
  - **⑦ (minuten_seit_basis_berlin)** : 0 Schicht ne bouge, à Berlin comme en UTC.
  - **C + ⑦ ensemble** : exactement le résultat de C seule. C passe bien devant ⑦ : il n'y a pas de double effet sur ces Schichten. Point a) de paiea39-r : à Berlin, sur ces données, l'interaction ne change rien.
  - **Carte AN entière** : même chose que C seule.
  - **lnw_bis_2400, netminutes_24h_null** : 0 Schicht ne bouge. Aucune Schicht de la nuit ne finit à 24:00.
  - **uez_je_tag** : 0 Schicht ne bouge. Chaque Schicht de la nuit est un seul Einsatz, et il n'y a aucun second Einsatz le même jour.
- **En UTC** (TZ=UTC, à titre de comparaison) : 0 net de Schicht ne bouge, ni sous C, ni sous ⑦, ni avec les deux. L'app compte 12 Schichten « datées du 24.10 » au lieu de 9, car la date est lue dans le fuseau de la machine.
- **Hypothèse, PAS les données réelles** : porte TOR ôtée et « nur bestätigt » forcé à faux, en mémoire, octobre seulement. Elle montre ce que les clés feraient si ces Schichten étaient confirmées. Tous les sens sont ceux que M5 a nommés :
  - C : 9 personnes, 171 lignes, 360 champs (les 9 personnes de la nuit) ;
  - nz6h : 34 personnes, 274 champs, NZ en baisse ;
  - uez_je_tag : 59 personnes, 1274 champs, ÜZ en hausse ;
  - pause_gelebt : 8 champs `pause` en hausse ;
  - carte AN : 60 personnes, 1859 champs ;
  - décembre : seulement le champ `fixgehalt`.

## Point F — montant (aucun chiffre en euros)
- Données réelles : **un seul champ de montant bouge**, pour `lohn:buero_fixgehalt_unbezahlt` (et donc pour la carte AN entière).
  - 1 champ par mois, en octobre et en décembre : `fixgehalt` sur la ligne Büro d'une personne.
  - Sens : ni hausse ni baisse. Le champ APPARAÎT (absent → nombre). C'est la base du retrait, recopiée de la Kondition.
  - Le montant payé (`betrag`) ne bouge pas, faute de jour non payé.
  - Aucun écran, PDF ou export ne lit ce champ : seul buero.js l.1305-1306 s'en sert, pour le retrait.
- Les 32 autres clés : **aucun champ de montant ne bouge**, dans les 2 mois.
- Hypothèse « Schichten confirmées » (octobre, pas réel) : avec C, les champs de montant baissent (VMA du Lohn-Monat et de la Grundlage, vma et gesamt du Nachweis, 6 champs `gesamt` en baisse) ; aucun ne monte.

## Écarts NON NOMMÉS
Aucun. Un seul écart réel est trouvé : `buero_fixgehalt_unbezahlt`. Il est nommé par sa clé et par son mécanisme (Fixgehalt Büro), dans les 2 mois où la clé agit. Sa FORME est à préciser dans ECARTS : un champ de base qui apparaît, sans baisse du payé tant qu'il n'y a pas d'Unbezahlt.

## Ce qui n'est PAS mesuré, ou mesuré seulement en négatif (jamais « 0 écart » par défaut)
1. **Les 21 clés de calcul sans écart.** Deux sont conformes par construction : ⑦ (rien attendu à Berlin) et verlauf_feiertage_berechnet (rien avant 2027). Les 19 autres sont NON EXERCÉES par les données réelles (détail dans le tableau). Raison principale : 0 Schicht payée en octobre, 0 Schicht en décembre. Le témoin réel ne prouve donc RIEN pour A, B, C, D, E, F, nz6h, uez, wartezeit, 24h_null, les Nachweis-*, urlaubsentgelt, wochenstunden, kondition_datiert, grundlohn_je_satz et les 2 zeitbefund.
   - La seule preuve positive d'un sens vient de l'hypothèse « Schichten confirmées », pour C, A, uez_je_tag et pause_gelebt. Ce n'est pas un témoin réel.
2. Remarque b) de paiea39-r : la partie montant de F n'est toujours pas exercée (0 Lohngruppe de contrat au staging).
3. Points à faire trancher :
   - Est-il voulu qu'aucune Schicht d'octobre ne soit confirmée au staging ?
   - Est-il voulu que décembre n'ait aucune Schicht ?
   - La liste des fériés n'a toujours qu'une date (03.10.2026, un samedi).
4. Non couvert :
   - les 11 clés hors chaîne : verrous, écritures, PDF, cloches, LN, Statistik ;
   - les écrans, le CSV DATEV, `mitAbzuegen` (retenues) ;
   - le chemin Ist / gelebte Minuten de ⑦ hors Berlin. Seuls 2 relevés Ist existent, et le banc mesure le net de plan.

## Méthode
Même méthode que V3.tb. Les différences sont signalées.
- **Code** : gel 4672bbf22b (désigné par M5 pour V4), extrait par `git archive` dans le scratchpad. Ce n'est pas le gel 8b2c35a640 utilisé par V3.tb.
- **Banc** : celui de V3.tb, adapté (v4tb-banc.test.js.txt). vitest dans le scratchpad, avec la serrure réseau de la maison.
  - `src/supabase.js` est remplacé par un faux client, servi depuis les lectures faites d'avance. Il refuse toute écriture.
  - Au-dessus de `window.storage`, toute la pile de l'app est réelle.
- **Calcul par mois et par carte** : comme V3.tb.
  - La carte est posée par `_readFromFuerBank`, la porte TOR par `setBestaetigungsTor`, les versions par `lohnEinstellungenAnwenden`.
  - Puis on calcule `lohnMonatRechner`, la sous-vue Lohn-Grundlage, `kategorienAusDaten` + `nachweisMonat`, et `bueroKategorienJeMa` + `bueroLohnMonat`.
  - Les lignes sont indexées par personne.
- **Différence 1** : après chaque pose de carte, le banc appelle `einsatzWeltGeaendert("v4tb:karte", …)`. Plusieurs clés V4 (lohnSchalterAn, lohnMineurAn) ne signalent pas leur changement aux caches des Einsätze. Sans cet appel, une carte pourrait relire le cache de la précédente. Avec lui, chaque carte est calculée comme après un rechargement.
- **Différence 2** : le banc compte aussi :
  - le sens (hausse/baisse, ou changement de type) de chaque champ qui bouge, sans valeur ;
  - les conditions déclenchantes des clés V4 ;
  - le net, en minutes, des Schichten de la nuit du 24→25.10.
- **Passages** :
  - TZ=Europe/Berlin : le passage principal, fuseau du poste comme pour V3.tb ;
  - TZ=UTC : comparaison ;
  - hypothèse « porte TOR ôtée + nur bestätigt faux », en mémoire seulement, signalée comme telle.
- **Konfig** : la Konfig réelle (`state:lohnkonfig`), normalisée sans borne du jour, comme V3.tb. « nur bestätigt » = vrai.
- **Lectures** : comme V3.tb (prefetch.mjs recopié).
  - `kv_tabellen_lesen` pour les clés que la porte laisse lire.
  - La même logique en SELECT pour les 15 clés que la porte refuse sans session.
  - Les 14 semaines par la requête recopiée de `plan_woche_lesen`.
  - Aucun compte emprunté.
- **Comptage** : comme V3.tb. Un « champ » est une feuille du résultat aplati. Une « ligne » est le premier niveau sous bloc/personne. Une « personne » est un jeton interne, jamais sorti.
- **Données réelles** : seulement en mémoire et dans le scratchpad, supprimées à la fin. Restent seulement le banc (v4tb-banc.test.js.txt), le script de lecture (v4tb-prefetch.mjs.txt) et ce fichier.
