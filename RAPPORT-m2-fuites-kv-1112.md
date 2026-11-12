# RAPPORT M2 · chasse aux fuites KV (type « permis ») · 12.11.2026

Lot de M2.smart-f4. Lecture de code et PGlite seulement. Aucun monde réel n'a été touché, et ce lot n'apporte **aucun correctif**.
Base : `c502a3e5b3` (= coord/train-ecrans-5). Branche : `m2/fuites-kv-1112`.
Aucune donnée réelle, aucun nom réel. Toutes les valeurs sont des témoins inventés.

## 1. Méthode (celle de M2.chef-serveur-2)

**Le monde.** Le monde est `src/__tests__/audit-droits/_welt.js`. Il contient :
- toutes les migrations et le seed ;
- les **droits de production** (`supabase/baseline/rollenrechte-produktion.json`) ;
- les interrupteurs MA « scharf » ;
- 17 comptes : les 15 profils dispo, plus `ma` (anna-a) et `ma2` (bert-b).

**Les miroirs.** On met les 121 domaines `kv_spiegel` sur « an » avant d'écrire. C'est le pire cas, car l'état de ces interrupteurs en prod n'est pas dans le dépôt.

**Les valeurs.** Les valeurs inventées sont dans `_faelle.js`. Chaque champ sensible porte un témoin unique : `FK<code>Z` pour le tiers « zora-z », `FK<code>A` pour le MA lui-même. Pour un montant, c'est un nombre témoin (987xx.17), et pour une date une date témoin.

**Les chemins mesurés.** On mesure tous les chemins qu'un compte `authenticated` peut prendre :

| code | chemin |
|---|---|
| **L** | ligne entière : `select value from app_state` (RLS `app_state_lesbar`) et `app_state_praefix_lesen` |
| **E** | projection eigen ou dispo : `app_state_eigen_lesen` et `app_state_eigen_viele_lesen` |
| **K** | `kv_tabellen_lesen([clé])` |
| **T:nom** | table miroir ou table de suivi où le témoin a été recopié. Toutes les tables et vues de `public` sont fouillées par le superutilisateur, puis relues sous chaque compte |

**Le banc.** Le banc est `src/__tests__/m2-fuites-kv-1112/fuites-kv-mesure.test.js` : 3/3 verts. Le tableau mesuré est figé dans `fuites-kv-1112.erwartet.json`, et le rapport ci-dessous en est la lecture. Le banc vérifie aussi le témoin de chef-serveur-2 : `unterkunft` lit le numéro de permis du tiers par la projection dispo, et le MA ne le lit pas.

**Les profils.** Abréviations des profils (et leur rôle en prod) :
- M master (administrator), C chefin (geschaeftsfuehrung) ;
- TL teamleiter, EL einsatzleiter, UK unterkunft, FG fahrgemeinschaft ;
- ST statistiker, PM projektmanager, LO lohn, KS kraftstoff ;
- FP fuhrpark, VW verwaltung, MAT material (materialwirtschaft) ;
- LNB lnb (ln_manager), QM qm (qualitaetsmanagement).

**Les marques.**
- 🔴 **FUITE** : le profil lit la donnée d'un tiers par un chemin qui **contourne un masque déjà voulu** (spec eigen, policy SELECT), ou sans aucun besoin métier visible.
- 🟠 **À TRANCHER** : le droit de prod l'ouvre exprès, mais le besoin métier paraît douteux.
- ⚪ : il y a un besoin métier, ou rien n'est lu.

## 2. Ce qui va bien (mesuré)

- **`ma` et `ma2` ne lisent AUCUN témoin du tiers, par aucun chemin.** Cela vaut pour les 22 clés, les 5 RPC et les 16 tables où un témoin a été recopié.
- `state:dispoprofiles` (tel, naissance) et la table `dispo_profile` : seulement M et C.
- `state:personalakte` (AU, Abmahnung, montants, accès médicaux) et la table `personalakte_kv_dokumente` : seulement M, C et VW.
- `state:sonstige_antraege` (montants, motifs de retenue) : seulement M, C et LO.
- `state:bueroabschluss`, `state:buerokonfig` (fixgehalt), `state:lohnsaetze`, `state:lohnkonditionen` : seulement M, C et LO.
- `state:verwaltung.maDokumente[].notiz` : seulement M, C et VW.
- La table `app_state_datei_segmente` reçoit des copies de `state:antraege`, `state:lohn` et `state:personalakte`, mais **aucun** des 17 comptes ne la lit.

## 3. Tableau des fuites et des cas à trancher

Seuls les cas où un profil lit la donnée d'un **tiers** sont listés. M et C lisent tout par L, E, K et les miroirs. Ce n'est pas répété ligne par ligne.

### 3.1 `app:stammdaten` → table miroir `public.mitarbeiter` 🔴 (le plus grave, même forme que le permis)

La projection eigen masque déjà ces champs :
- `geburtstag`, `notfallName`, `notfallTel`, `ausweisNr` sont masqués sans `personal.select|mitarbeiter.write` ;
- `steuerklasse` et `vertrag` sont masqués sans `lohn.betraege_lesen|personal.select|mitarbeiter.write`.

**La table miroir `mitarbeiter` les rend en entier.** Sa policy est `mitarbeiter_select = authorize('mitarbeiter.select') OR eigene`, et `mitarbeiter.select` est accordé aux 15 profils.

| champ du tiers | lu par E (projection) | lu SEULEMENT par T:mitarbeiter (le masque est contourné) |
|---|---|---|
| naissance, nom et tél. d'urgence, n° de pièce d'identité | TL, VW | **EL, UK, FG, ST, PM, LO, KS, FP, MAT, LNB, QM** 🔴 |
| Steuerklasse, contrat | TL, LO, VW | **EL, UK, FG, ST, PM, KS, FP, MAT, LNB, QM** 🔴 |
| tél. privé, e-mail | les 15 profils (aucune règle `ohne`) | — |
| adresse de départ (domicile), geo | les 15 profils (`stammdaten.adressen_lesen` accordé aux 15) | — |

- 🔴 **11 profils lisent naissance, contact d'urgence et pièce d'identité d'un tiers par la table.** La projection le leur refuse exprès.
- 🔴 **10 profils lisent Steuerklasse et contrat d'un tiers par la table.** La projection le leur refuse exprès.
- 🟠 Le tél. privé et l'e-mail d'un tiers sont lus par les 15 profils, sans aucune règle. Il y a un besoin pour TL, EL, FG et UK (joindre, organiser le trajet ou le logement). Pour ST, PM, MAT, LNB, QM, KS et LO, le besoin est douteux.
- 🟠 L'adresse du domicile (`start`, `geo`) est lue par les 15 profils, parce que le droit `stammdaten.adressen_lesen` est donné aux 15 en prod. Il y a un besoin pour FG, TL, EL, UK et KS (distances, trajets) et pour LO (paie). Pour ST, PM, MAT, LNB et QM, le besoin est douteux.

**Condition.** Cette fuite n'existe que si la table `mitarbeiter` est remplie. Elle l'est par le miroir `kv_spiegel.stammdaten` et par `sd_fiche_ablegen`. L'état de l'interrupteur en prod est à vérifier par lecture, jamais par l'app.

Note : un champ inconnu (le témoin `iban`) passe tel quel dans la valeur et dans le miroir. Dans le code, aucun champ `iban` n'existe dans les Stammdaten (`MA_SPALTEN`). Ce n'est donc pas une fuite aujourd'hui, mais rien ne le masquerait s'il apparaissait.

### 3.2 `state:monatsabschluss` → table `public.monatsabschluesse` 🔴

La spec masque `schnappschuss.lohn.jeMitarbeiter[*].brutto` (et abzuege, auszahlung, …) sans `lohn.betraege_lesen`. La table `monatsabschluesse` (policy `authorize('abschluss.select')`) rend le **brut par personne** à :

| profil | E | L | T:monatsabschluesse |
|---|---|---|---|
| **TL, EL, ST, LNB, QM** | — | — | **oui** 🔴 |
| LO | oui | oui | oui ⚪ |

- 🔴 **5 profils lisent le brut mensuel d'un tiers.** La projection et la ligne entière le leur refusent.

### 3.3 Table `public.event_log` (et sa partition du mois) 🔴

L'`event_log` recopie la valeur des changements de `app:stammdaten`, `state:monatsabschluss`, `state:lohnklaerung` et `state:verwaltung`. Sa policy est `verlauf.select`, ce qui donne en prod M, C, **TL** et **QM**.

| profil | ce qu'il lit d'un tiers par `event_log` et qu'il ne lit PAS par la clé |
|---|---|
| **QM** | naissance, contact d'urgence, pièce d'identité, Steuerklasse, contrat (Stammdaten) ; **brut mensuel** (Monatsabschluss) ; **motif d'une Lohnklärung** 🔴 |
| **TL** | **brut mensuel** ; **motif d'une Lohnklärung** 🔴 |

Les gardes `verlauf_med_verdeckt` et `verlauf_direkt_verdeckt` ne couvrent pas ces clés.

### 3.4 `state:zeitbefunde` → table `public.zeitbefunde` 🔴

La policy SELECT exige `zeitbefund.select AND lohn.betraege_lesen`. Mais la policy **ALL** `zeitbefunde_schreiben` (`zeitbefund.write`) ouvre aussi la lecture, car une policy ALL vaut pour SELECT.

- 🔴 **TL, EL et LNB lisent le taux horaire (`satzCentProStunde`) d'un tiers.** La policy SELECT et la spec eigen le leur refusent.

### 3.5 `state:antraege` (Krankmeldung) 🟠

`detail`, `grund` (le motif de la maladie) et `fname` (le nom du fichier AU) d'un tiers sont lus par E et K par **TL, EL et VW**. Ces trois profils ont `personal.gesundheit_lesen` en prod : le droit est voulu.

- 🟠 Pour planifier, TL et EL ont besoin des dates d’absence (lisibles par les 15 profils). Ils n'ont pas besoin du motif médical. Le motif ou le diagnostic d'un tiers chez le chef d'équipe reste douteux.
- ⚪ Le montant (`betrag`) est lu par LO seulement.

### 3.6 `state:fuhrpark.fuehrerscheine[].nummer` (le cas de départ)

| profil | chemin |
|---|---|
| UK, ST, PM, MAT, LNB | E et K seulement 🔴 (correctif de chef-serveur-2 : 20261112431500, interrupteur `fuhrpark:fuehrerschein_maske`) |
| TL, EL, FG, FP | L, E, K, T:fuhrpark_kv_eintraege ⚪ (contrôle des permis, affectation des conducteurs) |
| **LO, KS, VW, QM** | L, E, K, T:fuhrpark_kv_eintraege 🟠 (lisent la ligne entière, mais le besoin du numéro est douteux : étage 2 de chef-serveur-2) |

### 3.7 `state:fuelreq.anfragen[].startAdresse` 🔴

La spec masque `betrag` et `konten` (IBAN), mais pas `startAdresse`. Cette adresse peut être le domicile.

- Ils lisent `startAdresse` par E et K : **TL, EL, UK, FG, ST, PM, FP, VW, MAT, LNB et QM** (11 profils).
- 🔴 UK, ST, PM, FP, VW, MAT, LNB et QM n'ont aucun besoin visible de cette adresse.
- 🟠 Pour TL, EL et FG, le besoin est douteux (trajet).
- ⚪ Les comptes et retenues (`konten[].iban`, `lohnabzuege[].betrag`) sont lus seulement par M, C, LO et KS.

### 3.8 Paie : `state:lohn`, `state:lohnexporte`, `state:lohnsonderfall`, `state:azkkorrektur`, `state:nachweis`, `state:lohnklaerung` 🟠

Ces clés n'ont pas de spec eigen : c'est la ligne entière ou rien, et la table `lohn_kv_eintraege` suit. **EL** a `lohn.select` en prod, et lit donc d'un tiers, par L, K et `T:lohn_kv_eintraege` / `T:lohn_klaerungsfaelle` :
- le **brut** et l'**IBAN** (`state:lohn`) ;
- l'**IBAN** de l'export (`state:lohnexporte`) ;
- le motif d'un cas spécial, le motif d'une correction AZK et les heures du Nachweis ;
- le motif d'une Lohnklärung.

- 🟠 L'IBAN et le brut d'un tiers chez l'Einsatzleiter : aucun besoin métier visible. Le droit `lohn.select` est donné exprès, mais il ouvre toute la paie. `state:lohnsaetze` et `state:lohnkonditionen` restent fermées à EL (règle `app_state_lohn_enger`).

### 3.9 `state:notation` (notes RH) 🟠

`bewertungEreignisse[].notiz`, `notenVorschlaege[].notiz` et `stellungnahmen[].antworten[]` d'un tiers sont lus par L, K et `T:notation_kv_eintraege` par **TL, EL, LO et QM**. La spec dispo masque ces champs, mais ces 4 profils lisent la ligne entière.

- 🟠 Pour LO, aucun besoin visible des notes de comportement.
- ⚪ Pour TL, EL et QM, il y a un besoin (évaluation, qualité).

### 3.10 `state:verwaltung.urlaubKonto` → table `urlaub_konto`

Le solde de congé d'un tiers est lu par E par TL, EL, LO et QM, et par la table `urlaub_konto` (`urlaub.select`) par TL, LO, VW et QM.

- ⚪ TL, EL, LO et VW ont un besoin.
- 🟠 Pour QM, le besoin est douteux. Ce n'est pas une donnée de santé ni un montant.

### 3.11 Hors périmètre

`state:akten` est le registre des **dossiers de projet** (`projekte/repository.js`), pas des personnes. Il est lisible par les 15 profils, par L. Le banc y a posé des témoins « personnels » pour le vérifier : rien ne les masquerait. Mais la clé ne porte pas de donnée personnelle par conception. **Ce n'est pas une fuite.**

## 4. Résumé pour trancher

| # | clé → chemin | profils qui lisent un tiers sans besoin | marque |
|---|---|---|---|
| 1 | app:stammdaten → T:mitarbeiter | naissance, urgence, pièce d'identité : EL UK FG ST PM LO KS FP MAT LNB QM ; Steuerklasse et contrat : EL UK FG ST PM KS FP MAT LNB QM | 🔴 |
| 2 | state:monatsabschluss → T:monatsabschluesse | brut par personne : TL EL ST LNB QM | 🔴 |
| 3 | event_log (verlauf.select) | QM (Stammdaten masquées, brut, Lohnklärung), TL (brut, Lohnklärung) | 🔴 |
| 4 | state:zeitbefunde → T:zeitbefunde (policy ALL) | taux horaire : TL EL LNB | 🔴 |
| 5 | state:fuhrpark → E (dispo) | n° de permis : UK ST PM MAT LNB (correctif 20261112431500 déjà prêt) | 🔴 |
| 6 | state:fuelreq → E | adresse de départ : UK ST PM FP VW MAT LNB QM (TL EL FG 🟠) | 🔴 |
| 7 | state:antraege → E | motif médical : TL EL (VW ⚪) | 🟠 |
| 8 | state:lohn / lohnexporte → L, T | IBAN et brut : EL | 🟠 |
| 9 | app:stammdaten → E | tél. privé et domicile : ST PM MAT LNB QM (KS LO pour le tél.) | 🟠 |
| 10 | state:fuhrpark → L | n° de permis : LO KS VW QM | 🟠 |
| 11 | state:notation → L, T | notes RH : LO | 🟠 |
| 12 | state:verwaltung → E, T:urlaub_konto | solde de congé : QM | 🟠 |

**Cause commune des 🔴 1 à 4.** Le masque est posé sur **un seul chemin** (la spec eigen ou une policy SELECT). Un chemin voisin le rend en clair :
- 1 et 2 : une table miroir avec sa propre policy, plus large ;
- 3 : l'`event_log`, qui recopie la valeur ;
- 4 : une policy ALL qui ouvre la lecture.

C'est exactement la forme du permis.

## 5. Limites (dites, pas cachées)

- **Les miroirs ont été mesurés tous allumés.** L'état réel des interrupteurs `kv_spiegel` en prod est à lire, par lecture seule. L, E et K n'en dépendent pas.
- **Les témoins sont posés dans la forme lue par le code** (`MA_SPALTEN`, specs `kv4_spiegeln`, contraintes des tables). Les 22 clés entrent, et `kv_spiegel_fehler` est vide.
- **Chemins non mesurés :**
  - Storage (fichiers AU, Akte) ;
  - Realtime ;
  - les RPC métier autres que les 5 listées ;
  - les clés `plan:*` et `chat:*` ;
  - les exports.
- **Les « besoins métier » sont une proposition.** Ils se lisent sur les écrans de chaque profil. M2, puis le propriétaire, tranchent.

## 6. Preuves

- Banc : `./node_modules/.bin/vitest run src/__tests__/m2-fuites-kv-1112/fuites-kv-mesure.test.js`, lancé avec les `env -u` de la règle. Résultat : **3/3 verts**.
- Tri navigateur sur le banc et ses imports transitifs : 0.
- eslint : propre.
- Aucun fichier de l'app touché : seulement `src/__tests__/m2-fuites-kv-1112/` et ce rapport.
