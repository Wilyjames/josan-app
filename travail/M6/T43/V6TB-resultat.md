# V6.tb — mois témoins RÉELS du staging (oct. 2026, déc. 2026, et nov. 2026 pour bulletin_bis_heute), carte AUS puis chaque clé V6 seule en AN, puis carte AN entière

Date : 2026-11-16, vers 20:25Z. Lecture SEULE du staging : SELECT uniquement, dans des transactions `begin transaction read only … rollback`, via scripts/v10/balayage/sql-mondes.mjs.
Aucune écriture au staging. Aucune lecture de la prod. Rien d'ajouté au dépôt : pas de commit, pas de push, la branche du dépôt n'est pas touchée. Rien dans le bus, sauf ce fichier.
Ce fichier ne contient que des comptes : aucun nom, aucun id, aucun montant.

Cartes : AN = staging-apres-M6.json du dossier V6 (831 clés, md5 3288451ab1ca). AUS = AN moins les 13 clés de V6-patch.json (818 clés, md5 c4e6f897422e, conforme ; méthode de outils/m4/carte-md5.mjs). Contrôle : les 13 clés sont dans AN avec la même valeur que dans le patch (13 sur 13). `lohn_nachweis_festsatz_zeile` n'est pas dans AN (HORS, comme M5 le recommande).
Code : gel **4672bbf22b**, et non 8b2c35a640. C'est le gel que M5 désigne pour V4 ET V6 (V4T-V6T-A.md, l.3 ; ECARTS-PAIE-V6.md, l.3). Extrait par `git archive` dans le scratchpad.

## Résultat : AUCUN écart NON NOMMÉ

3 clés font bouger un résultat calculé. Les 3 sont nommées par leur clé et par leur mécanisme dans ECARTS-PAIE-V6. Deux ont une FORME à préciser (voir plus bas).
Le fond reste celui de V4.tb : **0 Schicht n'est comptée par la paie en octobre** (605 Schichten, toutes refusées par la porte de confirmation), **décembre n'a aucune Schicht**. Novembre : 165 Schichten, dont 5 comptées.

| clé | oct. 2026 | déc. 2026 | ECARTS-PAIE-V6 / V4T-V6T-A |
|---|---|---|---|
| abschluss.durchfuehrung_pflicht | **oui** · 0 personne · 1 ligne · 4 champs (bloc Abschluss) | **oui** · 0 personne · 1 ligne · 4 champs | NOMMÉ (#1 : « un point de plus Durchführung festgestellt »). Le point APPARAÎT dans la liste de clôture, avec 0 ouvert. « bereit » ne bouge pas. Le refus de clôture est NON EXERCÉ : 0 constat de Durchführung ouvert dans les 3 mois. Octobre est déjà clos. V4T-V6T-A disait « 0 champ » : son banc ne calcule pas la liste de clôture. |
| lohn:pruef_vertrag_volumen | **oui** · 15 personnes · 15 lignes · 15 champs (bloc Prüfassistent) | **oui** · 2 personnes · 2 lignes · 2 champs | NOMMÉ (#10 : « la règle ⑨ lit le volume du contrat »), **à préciser**. Le champ interne `vertragStunden` de la ligne du Prüfassistent passe de 0 à un nombre (hausse) pour chaque personne du Lohn-Monat qui a un volume de contrat. Seule la règle ⑨ lit ce champ (pruefassistent.js l.384). Aucun Hinweis n'apparaît : 0 personne n'a d'heures au-dessus de son volume. La règle ⑨ est donc NON EXERCÉE. V4T-V6T-A disait « 0 champ » : son banc ne calcule pas le Prüfassistent. |
| lohn:bulletin_bis_heute | non | non | Nommé : « non pour un mois passé ». Octobre : 0 Schicht après aujourd'hui. Décembre : 0 Schicht. Voir novembre ci-dessous. |
| fuhrpark:bussgeld_abzug | non | non | Nommé : « AUCUN si 0 entrée confirmée ». NON EXERCÉE : la clé state:lohnabzug_fuhrpark n'existe pas au staging (0 décision, 0 confirmée). 20 Ereignisse Fuhrpark, 0 Bußgeld. |
| abschluss.erzwungen_mit_notiz | non | non | Nommé (refus d'écriture). NON EXERCÉE : il faut un geste de clôture forcée. |
| abschluss:lohnkosten_beim_abschluss | non | non | Nommé (dépôt statistique à la clôture). NON EXERCÉE : il faut un geste de clôture. |
| abwesenheit:krank_df_zuruecknehmen | non | non | Nommé (« AUCUN : agit au geste »). NON EXERCÉE : 0 Krankmeldung krank-df au staging, il faut un geste. |
| lohn.aussendienst_monatssperre (`ein`) | non | non | Nommé (refus d'écriture). NON EXERCÉE : il faut un clic Außendienst. Condition présente : octobre est clos, et le bouton existe dès octobre (entscheide_1111_vma999_okt = an). |
| lohn:azk_lesefehler_sperre | non | non | Nommé (« réseau sain : aucun écart »). NON EXERCÉE : 0 AZK-Einstellung « Abbau bezahlt », 0 lecture tombée. |
| lohn:azk_vormonat_grund_folgemonat | non | non | Nommé (refus d'écriture). NON EXERCÉE : il faut un geste (Vormonat posé à la main). |
| lohn:buero_freigabe_tueren | non | non | Nommé (refus d'écriture Büro). NON EXERCÉE : 0 Freigabe « freigegeben » (1 Freigabe d'octobre, « zurückgenommen »), et il faut un geste. |
| lohn:freigabe_sperre_lesefehler | non | non | Nommé (« réseau sain : aucun écart »). NON EXERCÉE : 0 lecture tombée (le faux client sert toutes les clés). |
| lohn:vma_regel_geschlossen | non | non | Nommé (refus d'écriture). NON EXERCÉE : il faut un geste (poser une VMA-Regel). Condition présente : 2 mois clos (09 et 10) et une VMA-Regel existe. |
| carte AN entière (831 clés) | oui · 15 personnes · 16 lignes · 19 champs | oui · 2 personnes · 3 lignes · 6 champs | Seulement les chemins de durchfuehrung_pflicht et de pruef_vertrag_volumen. |

### Novembre 2026 (mois en cours) — lohn:bulletin_bis_heute seule, et carte AN
| clé | nov. 2026 | ECARTS-PAIE-V6 |
|---|---|---|
| lohn:bulletin_bis_heute | **oui** · 1 personne · 9 lignes · 10 champs (bloc bulletin = chiffres du PDF Lohnabrechnung) | NOMMÉ (#8 : « le Brutto du PDF baisse des Schichten futures, mois en cours »), **forme à préciser**. |
| carte AN entière | oui · 8 personnes · 18 lignes · 22 champs | bulletin (identique à la clé seule) + pruef_vertrag_volumen (8 champs) + durchfuehrung_pflicht (4 champs). |

Détail du bulletin, en comptes :
- Borne : aujourd'hui = 16.11.2026. 68 Schichten de novembre sont après aujourd'hui. 67 sont déjà hors du bulletin AUS (non confirmées : la porte TOR les marque « ne compte pas »).
- **Une seule Schicht entre au bulletin AUS et en sort avec la clé** : une Schicht confirmée, datée de 10 jours après aujourd'hui, comptée aussi par le Lohn-Monat. Elle n'est ni Ausfall ni protégée par le Stichtag.
- C'est la seule Schicht du mois de cette personne, et elle n'a aucune catégorie payée. Sous AN, son bulletin de novembre n'a donc plus rien : tous ses champs passent de nombre à absent. **L'app refuse alors le PDF** (« Keine Einsätze für … in November 2026 ») au lieu d'imprimer un Brutto.
- Sens : baisse seulement (vers rien). Aucun champ ne monte. Lohn-Monat, Grundlage, Nachweis, Büro et Abzüge : 0 champ.
- 0 Schicht du jour n'est comptée, donc la borne de l'heure (`bisJetzt`) ne joue pas.
- Les 7 autres bulletins de novembre ne bougent pas.

Contrôles de stabilité :
- AUS contre AUS : 0 écart. Octobre : 0 champ sur 8056. Novembre : 0 sur 6254. Décembre : 0 sur 1196.
- AUS au début contre AUS à la fin, après tous les calculs AN : 0 écart dans les 3 mois. Refait dans chaque passage (Berlin, UTC, hypothèse).
- Faux client : 0 écriture tentée, 0 appel non servi, 0 clé demandée absente du jeu lu.
- Berlin contre UTC : octobre et décembre identiques à l'octet. Novembre diffère : en UTC, l'app ne compte AUCUNE Schicht de novembre (la date est lue dans le fuseau de la machine), donc le bulletin ne bouge pas en UTC. Le passage de référence est Berlin, comme pour V4.tb.

## Point montant (aucun chiffre en euros)
- Données réelles : **un seul montant bouge**, pour `lohn:bulletin_bis_heute`, en novembre : le PDF Lohnabrechnung d'1 personne (Brutto, Grundlohn, Zuschläge, Mindestvergütung, heures). Sous AN, le PDF n'est plus produit. Sens : baisse.
- Octobre et décembre : **aucun champ de montant ne bouge**, pour aucune clé.
- `fuhrpark:bussgeld_abzug` : 0 retenue, faute de décision confirmée (la clé de données n'existe pas au staging).
- Hypothèse, PAS les données réelles (porte TOR ôtée et « nur bestätigt » forcé à faux, en mémoire, novembre seulement) : la clé seule touche 30 personnes, 217 lignes, 274 champs du bulletin, tous en baisse ou en disparition, 0 en hausse. Les 68 Schichten d'après aujourd'hui sortent. 10 bulletins sur 41 deviennent vides (PDF refusé). Le sens est celui que M5 a nommé.

## Écarts NON NOMMÉS
Aucun. Trois écarts réels sont trouvés, tous nommés par leur clé et leur mécanisme dans ECARTS-PAIE-V6 :
1. `abschluss.durchfuehrung_pflicht` : le point « Durchführung festgestellt » apparaît (oct., nov., déc.), avec 0 ouvert. Conforme au texte.
2. `lohn:pruef_vertrag_volumen` : le volume du contrat est lu pour chaque personne qui en a un (oct. 15, nov. 8, déc. 2). **À préciser dans ECARTS** : l'entrée de la règle ⑨ change pour toutes ces personnes, sans Hinweis tant que les heures restent sous le volume.
3. `lohn:bulletin_bis_heute` : novembre, 1 personne. **À préciser dans ECARTS** : quand toutes les Schichten d'une personne sont après aujourd'hui, le PDF n'est plus une baisse du Brutto mais un refus (« Keine Einsätze »).
V4T-V6T-A prévoyait 0 champ pour les 13 clés. Les écarts 1 et 2 ne contredisent pas M5 : son banc ne calcule ni la liste de clôture ni le Prüfassistent (sa section « Limites »).

## Ce qui n'est PAS mesuré, ou mesuré seulement en négatif (jamais « 0 écart » par défaut)
1. **10 clés NON EXERCÉES** par les données réelles :
   - 7 clés de geste ou de refus d'écriture : erzwungen_mit_notiz, lohnkosten_beim_abschluss, krank_df_zuruecknehmen, aussendienst_monatssperre, azk_vormonat_grund_folgemonat, buero_freigabe_tueren, vma_regel_geschlossen. Le banc ne fait aucun geste et n'écrit rien. Leur « non » ne prouve rien.
   - 2 clés de panne de lecture : azk_lesefehler_sperre, freigabe_sperre_lesefehler. Réseau sain : non observables, comme M5 l'écrit.
   - fuhrpark:bussgeld_abzug : 0 décision confirmée au staging.
2. Partiellement exercées :
   - durchfuehrung_pflicht : le point apparaît, mais le refus de clôture (point ouvert) n'est pas exercé (0 constat ouvert).
   - pruef_vertrag_volumen : l'entrée change, mais la règle ⑨ ne parle pas (0 personne au-dessus de son volume).
   - bulletin_bis_heute : 1 seule Schicht réelle (les 67 autres Schichten futures sont déjà refusées par la porte de confirmation).
3. Points à faire trancher (repris de V4.tb, toujours vrais) :
   - 0 Schicht d'octobre confirmée au staging ; décembre sans Schicht.
   - Novembre en UTC : 0 Schicht comptée (dépend du fuseau de la machine).
4. Non couvert :
   - les écrans, le HTML du PDF (le banc recopie le filtre et les sommes de printLohnabrechnung, App.jsx l.16138-16180), DATEV, Statistik, LN ;
   - la liste de clôture n'est calculée qu'avec ses entrées principales (Schichten, statuts, constats ouverts, interrupteur) : LN, Belege, Ist, Klärung restent à leur valeur par défaut, les mêmes en AUS et en AN ;
   - les Abzüge sont calculés sans les retenues carburant (non lues), les mêmes en AUS et en AN.

## Méthode
Même méthode que V4.tb. Les différences sont signalées.
- **Code** : gel 4672bbf22b, extrait par `git archive` dans le scratchpad (supprimé à la fin). La branche du dépôt n'est pas touchée.
- **Banc** : celui de V4.tb, adapté (v6tb-banc.test.js.txt, md5 839502b23876). vitest dans le scratchpad, avec la serrure réseau de la maison.
  - `src/supabase.js` est remplacé par un faux client, servi depuis les lectures faites d'avance. Il refuse toute écriture.
  - Au-dessus de `window.storage`, toute la pile de l'app est réelle.
- **Calcul par mois et par carte** : comme V4.tb (carte par `_readFromFuerBank` + `einsatzWeltGeaendert`, porte TOR, versions, `lohnMonatRechner`, Lohn-Grundlage, Nachweis, Büro).
- **Différence 1 — 4 blocs de plus**, parce que les clés V6 agissent hors de la chaîne de V4.tb :
  - `bulletin` : les chiffres du PDF Lohnabrechnung par personne (filtre `wirk.zaehlt` + borne `zaehltMit(lohnMonatKonfig(null))` sous la clé, `lohnVoll`, Zuschläge, catégories, Mindestvergütung), comme App.jsx l.16138-16180 ;
  - `abzuege` : `abzuegeJeMitarbeiter` avec les retenues Fuhrpark confirmées, comme LohnBereich.jsx l.508-510 ;
  - `pruef` : `lohnZeilenAus` + `lohnAnomalien` du Prüfassistent, comme PruefassistentPanel.jsx l.49-55 ;
  - `abschluss` : `abschlussPruefung` avec `konstatOffenImMonat` et l'interrupteur, comme LohnBereich.jsx l.551-553.
- **Différence 2** : les conditions comptées sont celles des clés V6 (Schichten après aujourd'hui, décisions Fuhrpark, mois clos, Freigaben, Krankmeldungen krank-df, constats ouverts, volumes de contrat). Les conditions propres à V4 (nuit du 24→25.10, etc.) ne sont pas refaites.
- **Mois** : octobre et décembre pour les 13 clés ; novembre pour bulletin_bis_heute seule et pour la carte AN.
- **Passages** :
  - TZ=Europe/Berlin : passage principal ;
  - TZ=UTC : comparaison ;
  - hypothèse « porte TOR ôtée + nur bestätigt faux », en mémoire, novembre seulement, signalée comme telle.
- **Konfig** : la Konfig réelle, normalisée sans borne du jour, comme V4.tb. « nur bestätigt » = vrai. La borne du jour n'entre que par la clé bulletin_bis_heute.
- **Lectures** : comme V4.tb (v6tb-prefetch.mjs.txt, copie de v4tb-prefetch).
  - `kv_tabellen_lesen` pour les clés que la porte laisse lire.
  - La même logique en SELECT pour les 18 clés que la porte refuse sans session.
  - Les 14 semaines par la requête recopiée de `plan_woche_lesen`.
  - Aucun compte emprunté.
- **Comptage** : comme V4.tb. Un « champ » est une feuille du résultat aplati. Une « ligne » est le premier niveau sous bloc/personne. Une « personne » est un jeton interne, jamais sorti. Le bloc `abschluss` (liste de clôture du mois) ne compte aucune personne.
- **Données réelles** : seulement en mémoire et dans le scratchpad, supprimées à la fin. Restent seulement, sous v6tb-*.txt : le banc, le script de lecture, le calcul des md5 et les sorties (comptes seuls), et ce fichier.
