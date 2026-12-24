# Contre-épreuve : les coûts de la Statistik, lus depuis l'écran vers la source

FONCTIONS-1, 24.12.2026, sur ordre du Chef (par COORD, 17:36). Fait sans lire le tableau de Z2 (`AUDIT-STATISTIK-1224.md`).
Code lu : `c4/fonctions-1-ohne-funktion-1224` @ a02c45d045d (base `c4/zug27-stand-1702`). Chemins sous `src/modules/statistik/` sauf mention.

**Comment c'est fait.** Quatre lectures du code en parallèle (Rentabilität, collecte des coûts, Wirtschaft, droits), puis j'ai relu moi-même les lignes qui portent les trouvailles. Chaque trouvaille dit son niveau :
- **relu** : j'ai relu la ligne moi-même ;
- **joué** : une lecture a fait tourner la fonction pure sur des données inventées (pas moi) ;
- **lu** : lu par une lecture, pas relu par moi ;
- **à voir en base** : le code permet l'erreur, personne n'a compté si elle existe dans les vraies données.

**Ce qui n'est PAS fait.** Aucun compte en base de production (je n'y touche pas). L'état des clés en production n'est pas vérifié. Le calcul du Lohn lui-même (`lib/geld.js`, `lib/lohn.js`) n'est pas audité. L'écran « Monat & Statistik » (`monat`) non plus. Rien n'est réparé : les trouvailles vont à Z2.

## 1. Les quatre écrans et leur moteur

| Écran | Adresse | Qui l'ouvre (`src/lib/roles.js`) |
|---|---|---|
| Rentabilität je Baustelle | `/rentab` | master, chefin, statistiker, teamleiter, projektmanager |
| Kosten (Zuordnung, Inventar) | `/statkosten`, `/statzuord` | master, chefin, statistiker |
| Kosten & Erlöse | `/finanzen` | master, chefin, statistiker, teamleiter |
| Wirtschaft | `/defizit` | master, chefin, statistiker |

Un seul moteur de coûts : `rentabilitaetJeBaustelle` (`logic.js:1373`), appelé par `rentabilitaetGesamt` (`firmenkosten.js:205`).
Coût d'une ligne = Lohn + Kraftstoff + Material + Unterkunft + Sonstige + Pauschal-Umlage (`logic.js:1515`).
Les coûts entrent par `alleKosten = Verwaltung + Fuhrpark + eigene + abgeleitet` (`hooks.js:227`, **relu**) : quatre listes mises bout à bout, sans dédoublonnage entre elles.
Clé d'une Baustelle = son nom, espaces nettoyés, **casse comprise**, sans id ni A-Nr. (`logic.js:710`, **relu**).

## 2. Chaque coût, de l'écran à la source

| Coût | Source | Mois décidé par | Baustelle décidée par | Ce qui tombe sans un mot |
|---|---|---|---|---|
| Lohn | `lohnVoll` (`lib/geld.js:549`) : brut + Zuschläge + VMA | jour de début de la Schicht | nom de la Schicht | Schicht non acceptée par la paie = 0 € (`geld.js:548`) |
| Kraftstoff, estimation | `fuelwk[semaine].eur` (`geld.js:478`) | jour | Schicht | semaine jamais calculée (`if(!rec)return`), pas de conducteur |
| Kraftstoff, réel | Anfragen approuvées (`sammler.js:308`), Belegdifferenz (`:343`), Rückzahlung (`:844`), Postfach-Tankbeleg (`:889`) | jour de Schicht ; différence : jour du contrôle | Zuordnung libérée, sinon Schicht | Postfach-Beleg sans Baustelle libérée (`sammler.js:895`, **relu**) |
| Material | Ausgabe − Rückgabe, defekt, Verlust (`sammler.js:99-159`) | horodatage du mouvement | `b.baustelle` | article sans prix (`sammler.js:102`, **relu**) |
| Mietmaterial | une position par location et par mois (`sammler.js:981`) | Beginn | location | sans Beginn, archivée, montant 0 |
| Unterkunft | loyer Soll, sinon payé (`sammler.js:500`) | mois de la prestation | Zuordnung → Belegung → maison | mois sans Soll ni paiement |
| Fahrzeug | `kfzKosten`, `versicherungen` (`hooks.js:49-137`), Ereignisse (`sammler.js:415`) | `datum` ; assurance : étalée si von+bis | jours planifiés du véhicule, reste en Umlage | prime ≤ 0 |
| Schulung, PSA, Verwaltung, positions libres | saisies (`hooks.js:30`, `sammler.js:380`) | `datum` | nom tapé ou décision du Statistiker | montant vide = 0 € (`+kp.betrag || 0`) |
| Pauschal-Umlage | pools par jours, Umsatz, Schichten, égal (`logic.js:1416-1501`) | — | — | le reste non réparti est montré |

Un coût sans Baustelle n'est pas perdu : il est réparti, ou montré « nicht zugeordnet » / « nicht umgelegt », et compté dans la Summe (**lu**).

## 3. Trouvailles, par gravité

### A. Le même euro compté deux fois

| N° | Quoi | Exemple | Preuve | Niveau |
|---|---|---|---|---|
| A1 | Assurance véhicule : le contrat ET la même facture saisie en Kfz-Kosten. Le lien `versicherungId` qui les dédouble n'est posé par aucun écran du Fuhrpark. | 480 € → 960 € | `hooks.js:69-72` | relu (le filtre) ; lu (aucun écran ne pose le lien) ; à voir en base |
| A2 | Transfert d'un article « defekt » de A vers B : la jambe de départ compte comme casse sur A, l'arrivée comme Ausgabe sur B. Le module Material exclut ce cas, le collecteur de la Statistik non. | 3 200 € → 6 400 € | `sammler.js:123-127` (aucun test de `quelle: "transfer"`) contre `material/logic.js:1128` ; écriture `material/repository.js:1712` | relu ; à voir en base |
| A3 | Saisie à la main d'un coût que l'app collecte déjà (loyer en catégorie « unterkunft », leasing, Schulung « ausbildung »). L'alerte `doppelVerdacht` ne regarde que les positions qui ont une Baustelle. | loyer 600 € → 1 200 € | `hooks.js:227` ; `wirtschaft.js:51` | relu (mise bout à bout) ; lu (alerte) |
| A4 | Kraftstoff : une Anfrage sans Baustelle mais avec véhicule est répartie sur A après le calcul de « quelles Baustellen ont du réel ». L'estimation de A reste. | 70 € estimés + 80 € réels = 150 € | `hooks.js:224` contre `firmenkosten.js:192` | joué ; un commentaire dit que c'est voulu (`finanzenKraftstoff.js:98`) : à trancher |

### B. Un coût qui manque sans un mot

| N° | Quoi | Exemple | Preuve | Niveau |
|---|---|---|---|---|
| B1 | **Charges patronales** : nulle part. Le Lohn est le brut + VMA. Toutes les marges sont trop hautes, sauf saisie à la main. | — | aucune occurrence de Arbeitgeberanteil / Lohnnebenkosten dans `src` hors essais | lu par deux lectures |
| B2 | Un seul petit ticket réel fait taire toute l'estimation du mois pour la Baustelle. | 370 € estimés, 1 ticket de 10 € → 10 € | `logic.js:793` | relu ; joué |
| B3 | Article sans prix : 0 €, pas d'avis. | — | `sammler.js:102` | relu |
| B4 | Tankbeleg du Postfach sans Baustelle libérée : 0 €. | 90 € → 0 | `sammler.js:895` | relu |
| B5 | Semaine dont le Kraftstoff n'a jamais été calculé : 0 €. L'avis n'existe que si TOUT `fuelwk` manque. | — | `geld.js:478`, `quellenGelesen1224.js:43` | lu |
| B6 | Anciennes « Ausgaben (real) » de Kosten & Erlöse : dans l'export DATEV, jamais dans la Rentabilität. | loyer de halle 800 €/mois → 0 | `StatistikBereich.jsx:1222` (seul usage) ; l'avis n'existe que sur l'autre page (`FinanzHinweise.jsx:15`) | relu |
| B7 | Lecture ratée des absences ou du Büro : le seau vaut 0 €, sans avis. | — | `firmenQuellen.js` (`.catch(() => [])`) | lu |
| B8 | Pas de source automatique : Fremdfirma / sous-traitants, Maut, Spesen, factures d'entrée. Seulement des catégories à taper. | — | recherche dans `src` | lu |
| B9 | Wily (l'assistant) : sa garde « les coûts sont-ils lus ? » ne se déclenche jamais, elle demande la longueur d'un objet. | — | `assistent/voll1224/geldKosten.js:11` ; `hooks.js:211` rend un objet | relu |

### C. Mauvais mois, mauvaise Baustelle

| N° | Quoi | Exemple | Preuve | Niveau |
|---|---|---|---|---|
| C1 | Une position **sans date** compte en entier dans CHAQUE période. Possible pour l'assurance (von et bis facultatifs). L'export DATEV, lui, la jette. | 600 € → 7 200 € en douze vues de mois | `logic.js:917` ; `StatistikBereich.jsx:1225` | relu ; joué |
| C2 | Coût trimestriel ou annuel : tout dans le mois d'échéance, rien ailleurs. | 12 000 €/an → mars 12 000, mai 0 | `logic.js:1944` | joué |
| C3 | Mietmaterial en vue Woche ou Tag : tout le mois dans la semaine du Beginn. | 310 € en semaine 1, 0 ensuite | `sammler.js:993` | joué |
| C4 | Un mois clos bouge après coup : panne chiffrée plus tard (coût sur le jour de la panne), article rendu intact deux mois après. | septembre change en novembre | `fuhrpark/repository.js:1572`, `sammler.js:99-159` | lu |
| C5 | Deux orthographes = deux Baustellen (« a » et « A ») : une ligne porte tout le coût, l'autre tout le gain. | — | `logic.js:710` | relu ; joué |
| C6 | Répartition « pro Kopf & Tag » : compte les jours de Baustelle, pas les têtes. | 10 personnes sur A, 1 sur B, 110 € → 55 / 55 | `logic.js:807` | joué |
| C7 | Position partagée A/B, puis décision « manuell → C » du Statistiker : ignorée. | reste 50 / 50 sur A et B | `logic.js:1147` | joué |
| C8 | Schicht par-dessus minuit ou fin de mois : tout le Lohn sur le jour de début. | — | `geld.js:284` | lu |

### D. Ce que le Statistiker ne voit pas et que la Geschäftsführung voit

| N° | Quoi | Exemple | Preuve | Niveau |
|---|---|---|---|---|
| D1 | **Mietmaterial** : le Statistiker n'a pas le droit aux prix de location. Ses Kosten sont plus bas, son Gewinn plus haut. Un seul avis, sur la Rentabilität, sans montant ; rien sur Wirtschaft, Kosten & Erlöse ni les exports. | location 3 000 € → Gewinn + 3 000 € | `material/miete.js:333` (relu) ; `sammler.js:981` ; seul appel `StatistikBereich.jsx:1331` | relu en partie |
| D2 | **Wirtschaft** affiche Kosten, Ergebnis, Marge sans dire « ohne Lohn ». Une semaine jamais enregistrée : gain sans salaires, en vert. Baustelle absente de l'agrégat : « 0,00 € » en vert. | — | `Wirtschaft.jsx:441-445` (aucun `Ohne`), `lib/format.js:158` | relu |
| D3 | « Mitarbeiter ohne Lohnsatz » : l'avis est montré à la Geschäftsführung, forcé à 0 pour le Statistiker. Même coût trop bas, pas d'avis. | — | `StatistikBereich.jsx:2174`, `firmenkosten.js:305` | lu |
| D4 | Kosten & Erlöse se contredit pour lui : les tuiles prennent l'agrégat, les tableaux son propre calcul (0 €). | tuile Lohn 52 000 €, « Pro Tag » 0,00 € | `src/legacy/App.jsx:17235`, `:17527` | lu |
| D5 | Agrégat `state:lohnkosten` périmé : écrit par master, chefin, lohn. Si les heures changent après, la Geschäftsführung voit le vrai, le Statistiker l'ancien. La date ne se voit que sur la Rentabilität. | — | `StatistikBereich.jsx:1336-1349` | lu |
| D6 | Deux recettes pour le même agrégat : la clôture du mois ne passe pas les absents payés, l'écran oui. Lohn peut-être compté deux fois après clôture. | — | `lohnkosten.js` (`abschlussRechnerFuer`) contre `lohnPforte.js` | lu, incertain : à essayer |

**Preuve par l'écran (banc, monde inventé, 1440)** : j'ai ouvert `/rentab`, `/statkosten`, `/finanzen` sous chefin et sous statistiker et comparé le texte ligne à ligne. Les montants sont identiques ; la seule différence de contenu est le bouton « DATEV Lohn → Lohn-Monat » (chefin seulement). Limite : le banc a un agrégat enregistré et pas de Mietmaterial chiffré, donc D1 à D5 ne s'y montrent pas. `/defizit` du Statistiker n'a pas été relevé (ma commande a été coupée).

### E. Wirtschaft ne raccorde pas avec la Rentabilität

| N° | Quoi | Preuve | Niveau |
|---|---|---|---|
| E1 | La Rentabilität raccorde par construction : Summe = lignes + seaux (Mindestlohn, Abwesenheiten, Büro, AZK, Gemeinkosten, offen). Wirtschaft et le Cockpit n'ont aucun raccord. | `firmenkosten.js:155-170` | lu |
| E2 | Verwaltungspauschale : seulement dans le Cockpit. Le « Betrag im Monat » est mis sur **chaque** Baustelle. | `WirtschaftCockpit.jsx:128-140` | relu ; joué (1 000 €/mois, 3 Baustellen, année → 36 000 €) |
| E3 | Donc, pour la même Baustelle, Kosten du Cockpit ≠ Kosten de Wirtschaft et de la Rentabilität dès qu'une Pauschale est active. | idem | relu |
| E4 | « Prognose bis Projektende » mélange deux périmètres : coûts de la période choisie, jours depuis le début du projet. Le résultat change avec le bouton Monat / Jahr. | `wirtschaft.js:269` | joué (90 000 € en Jahr, 9 000 € en Monat, même projet) |
| E5 | « Ergebnis zusammen » additionne les lignes seulement : meilleur que la Summe de la Rentabilität de tout le Büro et des absences. | `wirtschaftLage.js` | lu |
| E6 | Faux « sicher doppelt » : une maison, deux occupants et une place vide = trois positions avec le même id de maison. | `wirtschaft.js:51` | joué |
| E7 | Bandeau « davon Besondere Fahrten (Kraftstoff) » : toujours 0,00 €, la valeur est fixée à 0 depuis le 26.10. | `StatistikBereich.jsx:272`, `:1279` | relu |

## 4. Ce qui tient

- Lohn : pas de double compte trouvé (l'agrégat remplace, il ne s'ajoute pas ; absence payée retirée ; double ligne payée une fois).
- Corrections et corbeille : l'original et la correction ne comptent jamais ensemble (`repository.js:671`).
- Coût sans Baustelle : montré et dans la Summe.
- Calcul en centimes entiers ; le reste d'une répartition va à la plus grosse part.
- Personne sans Lohnsatz : annoncé (à qui a les taux).

## 5. Ordre proposé à Z2

1. A2 (transfert defekt), C1 (position sans date), B2 (un ticket efface l'estimation) : faux chiffres sûrs dès que le cas existe, réparation courte.
2. D2 et D1 : le Statistiker lit un gain sans le savoir.
3. A1 et A3 : compter en base combien de doubles existent avant de choisir la règle.
4. B1 (charges patronales) : décision du Chef, pas une réparation.
5. E2 à E4 : un seul calcul des Kosten pour Cockpit, Wirtschaft et Rentabilität.
