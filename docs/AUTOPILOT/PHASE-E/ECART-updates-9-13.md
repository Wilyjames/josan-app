# Phase E, l'écart mesuré entre les updates 9 à 13 et le code

Ce fichier est tenu par les agents de la phase E. Chacun écrit SA section et ne
touche pas à celle des autres (la fusion se fait en union). Source de vérité :
`docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md` et
`docs/ANFORDERUNGEN-WORTLAUT.md` (Wortlaut 219, clauses 228, 232, 237, 249).

## Section LN (E3, update 11, « Module LN unifié et onglet Klassisch »)

Mesuré le 30.09.2026 sur la branche `worktree-wf_e0befa73-c6d-3`, après fusion
de `origin/v2-socle` (50888d3c) puis de la branche de P5 (b4170005, le moteur
L1 de `src/lib/lnw.js` avec la clause 237).

### 1. La table étapes utilisateur vers statuts

Elle est posée comme DONNÉE et non comme paragraphe : `SCHRITT_STATUS` dans
`src/modules/ln/dossier.js`. L'écran la rend (repli `lnd-schritte`), le banc la
parcourt, ce tableau la recopie. Une table écrite à la main vieillit ; celle qui
est lue par un banc ne le peut pas.

| Étape telle que l'utilisateur la vit | De | Vers | Porte qui l'écrit | Ce que le geste laisse |
|---|---|---|---|---|
| Nachweis vorbereiten | (rien) | `entwurf` | `lnDossierRepository.phaseSetzen` | brouillon au dossier, rien d'envoyé |
| Nachweis anfordern | `entwurf` | `angefordert` | `lnAnfrageRepository.anfordern` | cloche chez le Sakra |
| Nachweis hochladen | `angefordert` | `eingereicht` | `lnRepository.einreichen` | fichier, journal, cloche au LN-Management |
| Unterschriebenen Rücklauf empfangen | `eingereicht` | `rueckgabe_erhalten` | `lnDossierRepository.phaseSetzen` | fichier au dossier, pas encore lu |
| Prüfen und akzeptieren | `rueckgabe_erhalten` | `akzeptiert` | `lnManagementRepository.akzeptieren` | journal, cloche au déposant |
| Prüfen und ablehnen | `rueckgabe_erhalten` | `abgelehnt` | `lnManagementRepository.ablehnen` | motif obligatoire, journal, cloche |
| Zur Korrektur zurückgeben | `abgelehnt` | `in_korrektur` | `lnDossierRepository.phaseSetzen` | motif obligatoire, délai au dossier |
| Korrigierte Fassung hochladen | `in_korrektur` | `eingereicht` | `lnRepository.einreichen` | nouveau fichier, le compteur des refus reste |
| Entscheidung zurücknehmen | `akzeptiert` | `eingereicht` | `lnManagementRepository.akzeptanzZuruecknehmen` | motif obligatoire, journal |
| Dossier archivieren | `akzeptiert` | `archiviert` | `lnDossierRepository.phaseSetzen` | motif obligatoire, lecture seule ensuite |
| Phase zurücknehmen | `archiviert` | `akzeptiert` | `lnDossierRepository.phaseZuruecknehmen` | motif obligatoire, journal, cloche retirée |

`schritteOhneTor()` compte les lignes sans porte. Au 30.09 il rend zéro, et le
banc le vérifie : le jour où quelqu'un ajoute une étape sans l'écrire, le banc
le dira au lieu de laisser un trou muet.

### 2. Les quatre états ajoutés, reconnus avant d'être écrits

`entwurf`, `rueckgabe_erhalten`, `in_korrektur`, `archiviert`. La règle du
concept est un ORDRE : la reconnaissance d'abord, l'écriture ensuite.

1. `statusBekannt()` les connaît, `dossierMeta()` les nomme, et chacun porte la
   phrase qui dit ce qu'il affirme.
2. Un état INCONNU ne retombe pas sur `angefordert` : il se nomme comme inconnu
   (`{ unbekannt: true }`), il passe en tête de file, et il BLOQUE la sortie du
   dossier. Un repli muet aurait relancé un Sakra pour un Nachweis qui n'est pas
   dû, ou fait passer pour acquis ce que personne n'a jugé.
3. `lnDossierRepository` refuse une phase qu'il ne connaît pas, et le refus la
   nomme. Il refuse aussi `akzeptiert` et `abgelehnt`, qui ont déjà leurs
   propres portes : deux portes pour un même fait, ce sont deux vérités.

### 3. Les trois mensonges fermés (le propriétaire, update 11)

| Phrase de le propriétaire | Où elle est tenue |
|---|---|
| un brouillon jamais envoyé n'est pas `eingereicht` | `dossierStatusVonRec` lit `rec.phase` avant tout |
| un document envoyé n'est pas `akzeptiert` | `st: hochgeladen` ou `digital` rend `eingereicht`, jamais mieux |
| une photo reçue non lue n'est pas `geprueft` | `st: rueckgabe` rend `rueckgabe_erhalten` ; la garde `entscheidungGesperrt` de `management.js` reste l'autorité, elle n'est pas réécrite |

`planX` ne fabrique plus d'`akzeptiert` : la croix du plan dit qu'un
justificatif est passé quelque part, elle ne dit ni qui l'a contrôlé ni qu'un
client l'a accepté. Le dossier rend donc `eingereicht`, et il pose le drapeau
`planXOhneEntscheidung` pour que l'écran le montre comme une trace.

Le garde existant n'est PAS affaibli : `mapStatus` (`logic.js`) rend exactement
ce qu'il rendait hier, et un cas du banc UNIT le mesure. C'est le dossier qui
est plus strict, pas la maison qui change d'avis sous les écrans d'avant.

### 4. Clause 237, le dossier suit la Baustelle et son Leistungszeitraum

La périodisation hebdomadaire tombe. Le dossier est bâti sur `lnwPerioden` du
moteur L1, qui rend UNE entrée pour toute la période, et son en-tête porte les
deux mois quand le chantier en traverse deux. Un chantier du lundi au jeudi
donne donc UN dossier de quatre jours, et non quatre feuilles.

Les clés journalières `week.tag|bi|d` ne sont pas écrasées : elles restent les
PIÈCES du dossier, visibles et cliquables, pour que les anciens LN se
retrouvent. L'identité du dossier, elle, est la Baustelle plus sa période
(`dossierId`), jamais le jour.

### 5. Ce que le dossier tient, et ce qu'il refuse d'inventer

Les onze cases du concept sont dans `lnDossier()` : période, chantier, Kunde,
modèle, destinataire, état, date limite, pièces et versions, checklist
d'erreurs, décision, rapprochement facture.

Quatre inconnus se disent au lieu de se taire :

1. `muster: null` quand aucun modèle n'est réglé chez le Kunde, ce qui n'est pas
   « la maison a réglé la liste vide ».
2. `frist: null` sans délai contractuel. Un défaut a été trouvé au banc et
   corrigé : `Number(null)` vaut zéro, et zéro est fini, donc un délai ABSENT
   fabriquait une échéance au dernier jour du chantier et le dossier passait en
   retard tout seul.
3. `rechnung.stand: "unbekannt"` quand les factures ne sont pas chargées, et
   `"offen"` quand elles le sont et qu'aucune ne correspond. Les deux se lisent
   différemment, et aucun n'écrit zéro euro.
4. `rechnung.betrag: null` dès qu'une seule facture ne porte pas sa somme. Un
   total partiel présenté comme un total serait un chiffre faux.

### 6. Klassisch, lecture seule avec lien (décision 15 du concept)

La règle vit en logique pure, `klassischNurLesen()`, pour que l'écran legacy
n'ait plus qu'à la citer et qu'un banc puisse la tenir sans monter React. Elle
rend trois choses : `nurLesen: true` toujours, la phrase du refus que le bouton
désactivé porte en `title`, et l'adresse du dossier où l'on décide
(`{ view: "ln", unteransicht: "dossier", lnKey }`).

`sichtenVergleich()` mesure la recette « statut et nombre de pièces identiques
dans file, Postfach et Klassisch ». Une vue non mesurée n'est PAS comptée comme
une divergence : on ne condamne pas ce qu'on n'a pas lu.

### 7. Ce qui reste ouvert

1. Le montage dans `src/legacy/App.jsx` appartient à l'intégrateur. Les lignes à
   changer sont nommées dans le rapport de la mission E3.
2. Le rapprochement facture lit une liste de lignes `{ nummer, anr, von, bis,
   betrag }`. Le branchement sur `rechnungRepository` reste à poser par
   l'intégrateur, et tant qu'il manque le dossier dit « nicht gemessen » plutôt
   que d'afficher zéro.
# ÉCART — updates 9 à 13 du concept de professionnalisation

Wortlaut 219, docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md, section 3 « Phase E ».
Chaque section est écrite par l'agent de sa mission et mesurée sur la source du jour.
Les sections absentes n'ont pas encore été mesurées : c'est un état, pas un zéro.

| Section | Update | Mission | Mesurée le |
|---|---|---|---|
| Wirtschaft | 9 | E1 | pas encore mesurée |
| Lohn | 10 | E2 | 30.09.2026 |
| LN | 11 | E3 | pas encore mesurée |
| Lohn-Manager | 16 | E4 | pas encore mesurée |

---

## Lohn — update 10, « une seule vérité salariale » (mission E2, 30.09.2026)

Mesuré sur la tête de `v2-socle` du 30.09 (50888d3c) plus la fusion de Z3 (bbe8294b).
Tous les numéros de ligne renvoient à cet état.

### 1. Les quatre entrées, telles qu'elles sont

Le menu VERWALTUNG (`src/legacy/App.jsx:2519`) ouvre quatre vues de paie.

| Clé de vue | Titre au menu | Ce qui répond | Taille |
|---|---|---|---|
| `lohnauto` | Lohn (automatisch) | `src/modules/lohn/components/LohnBereich.jsx` (module) | 2 224 lignes |
| `lohn` | Lohnabrechnungen | `LohnView`, `src/legacy/App.jsx:9572` | 81 lignes |
| `lohnmonat` | Lohn-Monat | `LohnMonatView`, `src/legacy/App.jsx:11572` | 620 lignes |
| `loehne` | Stundenlöhne | `LohnSaetzeView`, `src/legacy/App.jsx:9939` | 5 lignes plus `LohnSaetze` |

Le montage se lit aux lignes 3899 à 3908 de `App.jsx`.

### 2. Les sept onglets internes de « Lohn (automatisch) »

Barre d'onglets : `LohnBereich.jsx:2189` à `2199`, montage `2203` à `2221`.

| Onglet | Composant | Ce qu'il tient |
|---|---|---|
| Lohn-Monat | `MonatTab` | l'agrégat du mois, les exports CSV et DATEV |
| Mitarbeiter-Verlauf | `VerlaufTab` | la série par période, avec les Abzüge |
| Nachweis | `NachweisTab` | le Stundenzettel et l'AZK |
| Büro | `BueroTab` | la paie du bureau, séparée (voir Büro = paie séparée) |
| Abzüge | `LohnabzuegeTab` | Vorschuss et coupures carburant |
| Klärung | `KlaerungTab` | les cas que le Lohnbüro ouvre |
| Konditionen | `KonditionenTab` | Stundensätze, règles de Zuschlag, Pausen, régime VMA |

Trois onglets se replient quand la session n'a que le suivi (`nurSuivi`) : Lohn-Monat, Verlauf, Nachweis, Abzüge, Klärung, Konditionen. Seul « Büro » reste alors.

### 3. Le moteur par Einsatz est déjà unique

`lohnVoll` (`src/lib/lohn.js:603`) est la seule porte qui transforme une Schicht en euros. Elle est appelée par `lohnEinsatz` (le module), par le Nachweis, par la Statistik et par le bandeau de coût du plan. Sur ce point le concept décrit l'état, il ne demande rien.

### 4. L'agrégateur du mois, lui, existe en DEUX exemplaires

| | Module | Entrée « Lohn-Monat » du menu |
|---|---|---|
| Où | `src/modules/lohn/logic.js:255`, `berechneLohnMonat` | `src/legacy/App.jsx:11679` à `11741`, un `useMemo` nommé `rows` |
| Total | `res.summe`, l.437 | recomposé l.11742 (`tot`) |
| CSV | `csvMonat`, logic.js:1049 | écrit sur place, App.jsx:11788 (`csv`) |
| DATEV | `datevZeilen`, logic.js:1374 | écrit sur place, App.jsx:11816 (`datev`) |

Champ par champ, ce que le second ne sait pas :

| Champ rendu par `berechneLohnMonat` | Présent dans le `rows` legacy | Conséquence mesurable |
|---|---|---|
| `vma`, `vmaTage`, `vmaLohnart` | non | régime VMA « auszahlung » (BEFUND LNS-005, Lohnart 1005) : la ligne est versée par le module et absente de l'autre écran ET de son fichier DATEV. Sur une Schicht de 8 h nettes, 14,00 € par jour et par homme |
| `bruttoGerundet` | non | le réglage d'arrondi du Brutto (`LOHN_KONFIG_DEF.rundung`, « none / cent / euro ») n'est pas lu |
| `maId` | non, un identifiant de repli est fabriqué à partir de la clé (`abM[id]`) | un homme parti garde son identifiant côté module (S15, `lohnStamm`), pas de l'autre côté |
| `ausfallMin` | non | les heures d'Ausfall bezahlt ne se distinguent pas |
| `istCount` | non | on ne sait pas combien de Schichten ont été payées sur le RÉEL constaté |
| `einsatzStd` | non | les heures décimales arrondies par ligne, celles que le Nachweis imprime |
| `katTage` | non | la journée d'une absence payée, dont le Prüfassistent a besoin |

Les deux tiennent en revanche la même règle d'arrondi (`geldLinie`, défaut n°230) et la même clé de nom (`namensSchluessel`, n°321).

### 5. Ce que E2 pose contre cet écart

`src/modules/lohn/einheit.js` : un ADAPTATEUR, pas un troisième agrégateur.
`lohnMonatEinheitlich(args)` appelle `berechneLohnMonat` et rend `{ res, karte, tot }`, la carte étant indexée par `namensSchluessel` et portant les deux graphies de chaque champ (`net` et `netMin`, `zu` et `zuschlagSum`, `nom` et `name`, `noRate` et `ohneSatz`). Sur chaque ligne d'Einsatz, `L.zu` et `L.zuschlaege` désignent le même objet : une vue legacy et une vue du module lisent le même euro.

### 6. Le taux horaire n'avait pas de date d'effet

Les règles de Zuschlag en ont une depuis le 05.09 (`gueltigAbVon`, `regelGiltAm`, `zuschlagAusserKraftAm`, `src/lib/lohn.js:160` à `247`). Le régime VMA aussi (`vmaRegelAm`, l.302). Le taux horaire, non : `sd.loehne[maId]` porte trois nombres nus, `std`, un taux explicite par fonction, et `zusaetze[code]`.

Conséquences mesurées :

1. l'onglet Konditionen écrit `sd.loehne[id][key]` par `setStammdaten` (`LohnBereich.jsx:1593`, `setLohnSatz`), sans porte : ni droit vérifié, ni comparaison au Monatsabschluss ;
2. tout lecteur qui rejoue un mois déjà payé (second tirage DATEV, Stundenzettel réimprimé, photographie du Monatsabschluss) recalcule au taux du JOUR ;
3. la ligne de Verlauf est écrite par l'ÉCRAN seul (n°226), donc absente dès qu'un import ou une autre surface touche le barème.

E2 pose `src/modules/lohn/konditionen.js` (la couche datée, pure) et deux portes dans `src/modules/lohn/repository.js` (`konditionenSetzen`, `konditionenZuruecknehmen`). `loehneAm(sd, konditionen, datum)` rend `sd.loehne` LUI-MÊME tant qu'aucune version n'existe : la maison paie exactement ce qu'elle payait hier.

### 7. Un trou trouvé en écrivant le banc

`gueltigAbVon` ne juge que la FORME d'une date (`^\d{4}-\d{2}-\d{2}$`). « 2026-13-45 » la passe, et ce n'est pas un jour. Pour une règle de Zuschlag c'était sans conséquence visible ; pour un taux cela ouvrait deux portes :

1. la serrure du mois comparerait « 2026-13 » à un Monatsabschluss qui n'existera jamais, donc elle ne refuserait rien ;
2. la version se rangerait dans l'ordre lexical à une place que personne ne peut atteindre.

La question est posée par `istEchterTag` dans `konditionen.js`, à la porte qui en a besoin. `gueltigAbVon` n'est pas touché : c'est un garde existant, partagé avec les Zuschläge et le VMA, et le durcir sous d'autres portes n'appartient pas à cette mission. À rendre à la maison : la même question devrait être posée aux règles de Zuschlag et au régime VMA.

### 8. La réduction des clics, mesurée

le propriétaire (update 10) : « Mesurer la réduction des clics/redondances, pas seulement renommer les onglets. »

Ce que E2 retire, en lignes de code et en chemins :

| Redondance | Avant | Après (quand l'intégrateur aura câblé) |
|---|---|---|
| Agrégat du mois dans `LohnMonatView` | 63 lignes de `useMemo` (11679 à 11741) plus 1 ligne de `tot` | 1 appel à `lohnMonatEinheitlich` |
| Composition des Zuschläge par Lohnart | refaite l.11702 à 11706 (par `A.zuschlaege[z.name]`) | portée par `karte[cle].zuschlaege` |
| Arrondi de fin de mois | refait l.11737 à 11741 | fait une fois, dans l'agrégateur |
| Chemin vers un taux daté | aucun : il fallait changer le barème et accepter qu'il réécrive le passé | 1 écran, 1 champ « Gültig ab », 1 porte |

Ce qui n'est PAS mesuré ici, et qui reste dû à une sonde d'écran : le nombre de clics réels d'un Lohn-Manager pour passer un taux de 15,00 à 16,50 € au 1er octobre. Ce banc n'est pas un navigateur.

### 9. Ce que E2 ne fait pas, et à qui cela revient

- Les quatre entrées ne sont PAS recâblées : `src/legacy/App.jsx` est réservé aux intégrateurs. Les changements sont nommés ligne par ligne dans `docs/AUTOPILOT/PHASE-E/RAPPORT-E2-30-09.md`, section « App.jsx ».
- L'onglet Konditionen existant garde ses champs : l'écran « Konditionen mit Gültig-ab » s'ajoute, il ne remplace rien (menus sacrés, n°60).
- La double fonction `302 SAS/BE` : la règle est déjà unique (`abrechnungsCode`, la première fonction pour le Lohn, décision du 17.09) et ne crée pas une seconde paie. E2 ne la touche pas ; elle est visible et auditée par le Nachweis, qui écrit les deux codes dans sa colonne « als ». Rien à corriger de ce côté, et c'est dit plutôt que passé sous silence.
