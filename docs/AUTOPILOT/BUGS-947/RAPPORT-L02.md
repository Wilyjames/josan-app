# RAPPORT L02 — coque et composants

**Branche :** `bugs947/l02-coque` · **Base :** `origin/bugs947/base` = `e551f9635`,
enfant direct de `76b259d1c` (le commit de l'audit). Les numeros de ligne du
rapport de lot sont donc justes sur cette base, et **les 17 l'ont tous ete**.
La seule mis-citation rencontree vient d'ailleurs : `S032-1`, route plus tard
par la coordination depuis un autre classeur (voir sa section).

**Perimetre tenu :** `src/AuthGate.jsx`, `src/i18n.js`, `src/components/**`,
`src/modules/schale/**`, et mes fichiers neufs dans `src/__tests__/bugs947/l02/`.
Aucun autre fichier touche. `src/legacy/App.jsx` ouvert en LECTURE seule.

> `src/App.jsx`, cite dans mon perimetre, **n'existe pas dans ce depot** : la
> coque applicative est `src/legacy/App.jsx`, qui appartient au lot L01. Aucun
> des 17 defauts de L02 ne lui est attribue, donc rien n'est perdu — mais
> l'entree du perimetre est a corriger pour les campagnes suivantes.

---

> **Etat du 16.10.** Le lot a ete clos par la coordination a 21 sur 21. Ce qui
> a ete ajoute depuis n'est **pas** le travail d'un autre lot : ce sont les
> douze textes allemands que L01 m'a routes (je suis le seul lot a toucher
> `src/i18n.js`), les deux motifs de recherche que L06 et L08 ont fait
> circuler, joues sur mon propre perimetre — l'un des deux a trouve un trou
> dans ma correction `#37` —, et la mesure de L10 passee sur mes 21
> corrections. Tout est en section **A ROUTER §7/§8** et **RELECTURE D/E/F**.

## Comptes

| | |
|---|---|
| Defauts du lot | **17** (C-SUR 2, MEDIUM 5, LOW 10) |
| Defauts **routes par L16** (survivants de l'ancienne `main`) | **3** (#37, #46, X9) |
| Defaut **route tardivement par la coordination** | **1** (S032-1) |
| Defaut **trouve par mon propre approfondissement** | **1** (le roumain ecrit a la turque, RELECTURE I) |
| **Total tenu** | **22** |
| **CORRIGE** | **22** |
| REJETE | 0 |
| NON FAIT | 0 |

Deux entrees du rapport decrivent **le meme defaut** (`S007-5` et `S007-6`,
l'annee a deux chiffres de `DatumFeld`) et deux autres decrivent **la meme
cause** (`S007-3` et `S008-4`, la `key` manquante de `Bestaetigen`). Elles sont
comptees comme le rapport les compte — quatre lignes — et corrigees par deux
changements. Chaque ligne porte son renvoi.

## Mesures

| | |
|---|---|
| Bancs neufs | **17 fichiers**, `src/__tests__/bugs947/l02/` |
| Mesures vertes sur ma branche | **286 / 286** (mes 17 bancs : 273 ; plus `n338` de L01 : 13, vert apres correction) |
| Les 11 premiers, joues sur la base | **11 fichiers rouges**, 57 echecs sur 120 jouees (41 n'ont pas pu charger : les modules de regle n'existent pas encore) |
| Le 12e (les trois de L16), joue sur la base | **9 echecs sur 28** — #46 : 4, #37 : 3, X9 : 2 |
| `npx eslint` sur tout mon perimetre | **0** (et deja **0** sur la base : aucun des 23 problemes anciens n'est chez moi) |
| Suite ciblee (42 fichiers qui nomment mes fichiers) | **696 / 702** sur ma branche, contre **701 / 702** sur la base — l'ecart est exactement les cinq mesures nommees ci-dessous |
| Bancs de L16 (`l16-vivants.test.js`) joues contre ma branche | **15 / 15 verts** — voir §6 : aucun ne rougit, et c'est un fait sur `A#46` |
| Le 13e (S032-1), joue sur la base | **3 echecs sur 13** |
| Bancs existants du lecteur (`wortlaut-475`, `-507`, `-510`, `-513`) | **92 / 92 verts** apres S032-1 |
| `audit-knopf-ohne-grund` (S38), qui balaie TOUS les `.jsx` de l'arbre — donc les miens | **3 / 3 verts sur ma branche** : aucun bouton de mon perimetre ne refuse sans dire pourquoi. Il est rouge sur l'integration, et ce rouge n'est pas le mien (voir RELECTURE K) |
| Le 14e (les 12 textes de L01), joue sur ma tete d'avant | **16 echecs sur 22** |
| Le 15e (les alphabets des cinq langues) | **16 vertes, et vertes aussi sur la base** : c'est une digue, pas un temoin de defaut — son rouge est prouve par un temoin en memoire (RELECTURE · H) |
| Le 16e (les 21 valeurs roumaines ecrites a la turque), joue sur la base | **2 echecs sur 10** — `expected 'Şantier (nume)' to be 'Șantier (nume)'` (RELECTURE · I) |
| Le 17e (les valeurs que mon rapport ROUTE), joue sur `37780fae0` — ma tete d'il y a une heure | **2 echecs sur 9** : trois valeurs francaises du §7 gardaient l'apostrophe courbe apres que j'aie aligne le FICHIER (RELECTURE · J) |
| `src/__tests__/i18n.coverage.test.js` apres la pose des 21 valeurs | **5 rouges, les memes cinq qu'avant** — aucune clef nouvelle, `GATE_SCHULD_KEYS` toujours a zero |
| Audit de provenance de mes bancs (3e forme de L10) | **4 bancs citent 6 fichiers hors perimetre** : 4 les SUIVENT (import de la porte ou de la constante), 2 s'y ADOSSAIENT — corriges (voir RELECTURE · G) |
| Mesure de L10 — chaque region remise a l'etat de la base | **39 regions : 37 ROUGE, 1 tenue avec sa soeur, 1 tenue par le lint** — zero intention sans preuve (voir RELECTURE · F) |
| `src/__tests__/i18n.coverage.test.js` sur ma branche | **5 rouges, les memes qu'avant** : la seule clef nommee est celle de S007-2. Les douze clefs de L01 n'en ajoutent **aucun** ici — leur `tt()` vit dans le `App.jsx` de L01, pas sur ma branche |

Commande utilisee, fuseau compris (le conteneur tourne en UTC, le depot
suppose Europe/Berlin) :

```
TZ=Europe/Berlin npx vitest run src/__tests__/bugs947/l02 --maxWorkers=1
npx eslint src/AuthGate.jsx src/i18n.js src/components src/modules/schale src/__tests__/bugs947
```

---

## A ROUTER — ce qui n'est pas dans mon perimetre

### 1. `src/i18n.auto.js` — cinq lignes, pour le defaut S007-2

`S007-2` demandait un texte d'ecran **neuf** : l'avertissement que les autres
appareils sont peut-etre restes ouverts. Il est en place dans
`src/AuthGate.jsx`, et ses **cinq traductions sont posees dans `nachtraege()`
de `src/i18n.js`** — seul dictionnaire de mon perimetre. Verifie en machine :
les six langues sortent justes par `tt` et `ttFor`.

Il reste que le banc `src/__tests__/i18n.coverage.test.js` ne lit pas `I18N` :
il lit le tableau `auto` de **`src/i18n.auto.js`**, clef par clef. Tant que la
meme clef n'y figure pas, ses **cinq** mesures de langue rougissent :

```
i18n.coverage.test.js > fr | en | tr | pl | ro : chaque cle d'interface possede une traduction
```

`src/i18n.auto.js` est hors de mon perimetre ; je n'y touche pas. Et je n'ai
**pas** monte le plafond `GATE_SCHULD_KEYS` du banc, qui vaut zero : la dette
se paie dans le dictionnaire, pas dans le garde.

**Tranche par la coordination, puis FAIT : elle a pose les cinq lignes sur
`bugs947/coordination`, en LISANT mes valeurs dans `src/i18n.js` par programme
(regex sur `const S007_2_WARNUNG` et sur les cinq `Object.assign`, puis
`JSON.parse`) — jamais recopiees a la main, ce qui etait tout le risque.** Ces
cinq rouges disparaissent donc a la fusion : **resolus par la coordination**,
et pas un reste de L02.

La clef est la phrase allemande :

```
Passwort gesetzt. Die Abmeldung auf anderen Geräten ließ sich nicht bestätigen: dort kann noch eine Sitzung mit dem alten Passwort offen sein.
```

Ses cinq valeurs sont dans `src/i18n.js`, bloc `BUGS-947 · L02 · S007-2`, juste
avant `Object.assign(I18N.fr,{"KW":"Sem."});`.

**VERIFIE PAR MOI, le 16.10 — c'etait mon dernier point d'avant-fusion ouvert**
(« a verifier a la fusion : je n'ai pas vu cette branche moi-meme »). Je l'ai
vue. `origin/bugs947/coordination` **et** `origin/bugs947/integration` portent
la clef, cinq fois chacune, et j'ai compare **valeur par valeur** celles de
l'integration a celles que `ttFor` rend chez moi :

```
IDENTIQUE fr · IDENTIQUE en · IDENTIQUE tr · IDENTIQUE pl · IDENTIQUE ro
=> les cinq valeurs de l'integration sont exactement les miennes
```

Ce point est donc **clos, avec sa mesure**, et non plus seulement annonce.

### 2. `src/components/__tests__/band-nennt-was-wartet-n404-suite.test.js` — rouge AVANT moi

```
③ apres la sauvegarde ET apres le controle, l'ecran verifie CE QU'IL VIENT DE FAIRE retenir
AssertionError: expected -1 to be greater than 0
```

Mesure sur `origin/bugs947/base` intacte, dans un worktree separe : **deja
rouge, 1 echec sur 4**. Le fichier de banc vit dans mon perimetre, mais il
accuse `src/modules/dokumentation/Verwaltung.jsx` — il y cherche
`await vw.dokumentSpeichern(` et `await vw.dokumentPruefen({ id: d.id, sta…`,
qui n'y sont plus. Le code accuse appartient au lot **L08**.

Confirme par la coordination : **reste route a L08**, qui tient le code. Je ne
touche pas au fichier de banc — effacer une mesure n'est pas reparer un defaut.

### 3. Deux regles pures logees faute de mieux

Ce depot n'a **ni jsdom ni testing-library** (c'est ecrit en tete de
`src/lib/sessionMeldungen.js`, qui existe pour cette raison). Une regle laissee
dans le corps d'un composant y est donc **injouable**. Deux regles sont sorties
dans leur propre fichier, comme la maison le fait deja
(`bestaetigenLabel.js`, `leserGeometrie.js`, `vorlageFeld.js`) :

| Fichier neuf | Voisinage naturel, hors perimetre |
|---|---|
| `src/components/sitzungsPraesenz.js` | `src/lib/sitzungsablauf.js`, ou vivent `sitzungsLage` et `AKTIVITAET_EREIGNISSE` |
| `src/components/signaturPadMessen.js` | pas d'autre maison evidente ; il peut rester la |

`src/components/frageHostWarteschlange.js` et l'ajout de `leserSeiteSicher` a
`src/components/leserGeometrie.js` sont, eux, chez eux.

### 4. Aucune insertion a recaler

Aucun fichier de `src/legacy/` n'a ete modifie : la regle des 27 222 citations
`App.jsx:<n>` n'est pas concernee par ce lot.

### 6. Le banc `A#46` de L16 ne rougira PAS — et c'est mesure

La consigne de L16 dit que ses bancs « passent parce que le defaut est encore
la », et que le lot qui repare doit retourner ou retirer le banc concerne.
Pour `A#46`, **c'est faux, et il n'y a rien a retourner.**

Le cas ne passe pas par `tt` : il **recopie la regex en litteral**.

```js
const m = "Datei (optional) (2)".match(/^(.*?)(\s*[(（].+[)）])$/);
expect(m[1]).toBe("Datei");
```

Un litteral ne change pas quand `src/i18n.js` change. `A#46` est donc un
**temoin**, pas un garde : il ne pouvait pas detecter la reparation, et il ne
l'a pas detectee.

**Mesure, pas supposition :** `l16-vivants.test.js` recopie dans un worktree
sur **ma branche reparee** rend **15 / 15 verts**, `A#46` comprise. Le fichier
n'existe pas sur `bugs947/l02-coque` (il vit sur `bugs947/l16-ancienne-main`)
et il n'est pas dans mon perimetre : je n'y ai pas touche. **Rien a retirer,
rien a retourner** — mais `A#46` ne garde rien, et la coordination doit le
savoir avant de lire son vert comme une preuve. Le garde, lui, est chez moi :
`src/__tests__/bugs947/l02/L16-37-46-X9.test.js`, rouge sur la base.

Les deux autres defauts (#37, X9) n'ont **aucun** cas dans le banc de L16 : la
table « test vers lot » ne cite que `A#46` pour L02. Rien a retourner non plus.

### 7. `src/i18n.auto.js` — TREIZE clefs, pour les textes neufs du lot L01

Le lot L01 fait naitre des libelles **neufs** dans `src/legacy/App.jsx`, qui
n'est pas a moi. Ils arrivent chez moi parce que **seul L02 touche a
`src/i18n.js`** (consignes §5). Les traductions sont posees, les cinq langues
sortent justes, et il reste la meme mecanique qu'au S007-2 : les clefs doivent
rejoindre `src/i18n.auto.js`, **hors de mon perimetre**.

**ON M'EN AVAIT ROUTE HUIT. IL Y EN A DOUZE, ET C'EST MESURE.** Je n'ai pas
cru la liste : j'ai extrait les litteraux `tt("…")` que la branche L01 **AJOUTE**
a son `App.jsx`, puis interroge le dictionnaire `src/i18n.auto.js` clef par
clef et langue par langue. Douze manquent aux cinq langues. Les quatre que
personne n'avait nommees :

| Clef allemande | Ou elle vit chez L01 |
|---|---|
| `Bis-Datum liegt vor Von-Datum.` | formulaire d'absence, a cote du bouton |
| `Kein Stammdatensatz — Lohn nicht freigebbar` | refus de liberation du Lohn |
| `Mitarbeiter nicht in Stammdaten — Urlaub nicht verbucht` | effet d'un Urlaub accorde |
| `Verdienst = Netto-Stunden × … + Zuschläge. …` | bas du tableau Stunden & Verdienst |

Les douze valent **`base=0` et `l01=1`** : aucune n'existe sur la base, donc
aucune n'est une dette d'avant la campagne — elles naissent toutes de ce lot-la.

**DEUX PIEGES QUE LA MESURE A ATTRAPES**, et qui auraient donne un texte faux :

1. `Name geändert — Planung und Einträge wurden mitgeführt` est suivi d'un
   `` (${nombre}) `` dans un gabarit, chez L01. Ses traductions ne portent donc
   **pas de point final**, sinon la ponctuation tombe avant son complement
   (« Nom modifie… reportees. (7) »). L'allemand n'en porte pas : c'etait le
   signe a lire.
2. `Verdienst = …` a une **jumelle deja traduite** au dictionnaire :
   `… (Stammdaten). Brutto-Schätzung ohne Zuschläge/Abzüge.` L01 a change
   l'allemand parce que le calcul **ajoute** desormais les majorations, ce qui
   laisse l'ancienne clef orpheline. Mes cinq traductions reprennent celles de
   la jumelle et **ne deplacent que les majorations** : l'ecart entre les deux
   textes est celui de l'allemand, et rien de plus. Deux textes presque
   identiques dont un seul est juste, c'est exactement la qu'une traduction
   recopiee se trompe.

**CE QUI N'EST PAS CASSE EN ATTENDANT, et il faut le dire :** sur **ma**
branche, `src/legacy/App.jsx` est celui de la base et ne contient aucun de ces
douze `tt(…)`. Le banc `i18n.coverage` **ne rougit donc pas chez moi** a cause
d'eux — les douze rouges apparaissent sur la branche de L01, et a la fusion.
`GATE_SCHULD_KEYS` vaut zero et **je ne l'ai pas monte**.

**UNE TREIZIEME EST ARRIVEE L'APRES-MIDI**, par la meme route et du meme lot :
`Keine Ist-Zeiten erfasst — es gibt nichts zu bestätigen.` (de son
`audit-knopf-ohne-grund` : deux boutons qui refusaient sans dire pourquoi).
Traduite et mesuree comme les douze. **Le compte est donc 13 × 5 = 65 valeurs**,
et c'est la deuxieme fois que ce nombre bouge — raison de plus pour que le bloc
ci-dessous soit lu par programme et non recopie.

**A POSER DANS `src/i18n.auto.js`** — valeurs lisibles par programme, comme la
coordination l'a fait pour S007-2 (elle avait lu mes valeurs par regex puis
`JSON.parse`, jamais recopiees a la main : c'etait tout le risque) :

```json
{
 "fr": {
  "Anträge, Nachrichten, Ist-Zeiten, Lohn, Schwarzes Brett, Rechnungsregister und Finanzen werden mit Demo-Daten überschrieben.": "Demandes, messages, heures réelles, salaire, tableau d'affichage, registre des factures et finances seront écrasés par les données de démo.",
  "Bis-Datum liegt vor Von-Datum.": "La date « Au » est antérieure à la date « Du ».",
  "Demo laden — bestehende Planung ersetzen?": "Charger la démo — remplacer la planification existante ?",
  "Der Plan hat sich geändert — bitte erneut versuchen.": "La planification a changé — veuillez réessayer.",
  "Die Demo ersetzt ALLE Wochen und Stammdaten dieses Mandanten.": "La démo remplace TOUTES les semaines et les données de base de ce client.",
  "Kein Stammdatensatz — Lohn nicht freigebbar": "Aucune fiche dans les données de base — salaire non libérable",
  "Keine Ist-Zeiten erfasst — es gibt nichts zu bestätigen.": "Aucune heure réelle saisie — il n'y a rien à confirmer.",
  "Mitarbeiter nicht in Stammdaten — Urlaub nicht verbucht": "Employé absent des données de base — congé non comptabilisé",
  "Name geändert — Planung und Einträge wurden mitgeführt": "Nom modifié — la planification et les entrées ont été reportées",
  "Name geändert. Bestätigungen und Zeitbefund folgen NICHT: der Name wird von mehreren Personen getragen — bitte die Koordination.": "Nom modifié. Les confirmations et le relevé d'heures ne suivent PAS : ce nom est porté par plusieurs personnes — merci de passer par la coordination.",
  "OK, Demo laden": "OK, charger la démo",
  "Verdienst = Netto-Stunden × Stundenlohn je Funktion (Stammdaten) + Zuschläge. Brutto-Schätzung ohne Abzüge.": "Gains = heures nettes × salaire horaire par fonction (données de base) + majorations. Estimation brute sans déductions.",
  "Älter als 30 Minuten — diese Nachricht lässt sich nicht mehr ändern. Dein Text bleibt stehen.": "Plus de 30 minutes — ce message ne peut plus être modifié. Ton texte reste en place."
 },
 "en": {
  "Anträge, Nachrichten, Ist-Zeiten, Lohn, Schwarzes Brett, Rechnungsregister und Finanzen werden mit Demo-Daten überschrieben.": "Requests, messages, actual hours, wages, notice board, invoice register and finances will be overwritten with demo data.",
  "Bis-Datum liegt vor Von-Datum.": "The “To” date is before the “From” date.",
  "Demo laden — bestehende Planung ersetzen?": "Load demo — replace existing planning?",
  "Der Plan hat sich geändert — bitte erneut versuchen.": "The plan has changed — please try again.",
  "Die Demo ersetzt ALLE Wochen und Stammdaten dieses Mandanten.": "The demo replaces ALL weeks and master data of this client.",
  "Kein Stammdatensatz — Lohn nicht freigebbar": "No master data record — wages cannot be released",
  "Keine Ist-Zeiten erfasst — es gibt nichts zu bestätigen.": "No actual hours recorded — there is nothing to confirm.",
  "Mitarbeiter nicht in Stammdaten — Urlaub nicht verbucht": "Employee not in master data — leave not booked",
  "Name geändert — Planung und Einträge wurden mitgeführt": "Name changed — planning and entries were carried over",
  "Name geändert. Bestätigungen und Zeitbefund folgen NICHT: der Name wird von mehreren Personen getragen — bitte die Koordination.": "Name changed. Confirmations and the time record do NOT follow: this name is borne by several people — please contact coordination.",
  "OK, Demo laden": "OK, load demo",
  "Verdienst = Netto-Stunden × Stundenlohn je Funktion (Stammdaten) + Zuschläge. Brutto-Schätzung ohne Abzüge.": "Earnings = net hours × hourly wages per function (master data) + surcharges. Gross estimate without deductions.",
  "Älter als 30 Minuten — diese Nachricht lässt sich nicht mehr ändern. Dein Text bleibt stehen.": "Older than 30 minutes — this message can no longer be edited. Your text stays."
 },
 "tr": {
  "Anträge, Nachrichten, Ist-Zeiten, Lohn, Schwarzes Brett, Rechnungsregister und Finanzen werden mit Demo-Daten überschrieben.": "Talepler, mesajlar, gerçekleşen saatler, ücret, duyuru panosu, fatura kaydı ve finans demo verileriyle üzerine yazılır.",
  "Bis-Datum liegt vor Von-Datum.": "Bitiş tarihi, başlangıç tarihinden önce.",
  "Demo laden — bestehende Planung ersetzen?": "Demoyu yükle — mevcut planlama değiştirilsin mi?",
  "Der Plan hat sich geändert — bitte erneut versuchen.": "Plan değişti — lütfen tekrar deneyin.",
  "Die Demo ersetzt ALLE Wochen und Stammdaten dieses Mandanten.": "Demo, bu müşterinin TÜM haftalarını ve ana verilerini değiştirir.",
  "Kein Stammdatensatz — Lohn nicht freigebbar": "Ana veri kaydı yok — ücret serbest bırakılamaz",
  "Keine Ist-Zeiten erfasst — es gibt nichts zu bestätigen.": "Gerçekleşen saat girilmedi — onaylanacak bir şey yok.",
  "Mitarbeiter nicht in Stammdaten — Urlaub nicht verbucht": "Çalışan ana verilerde yok — izin kaydedilmedi",
  "Name geändert — Planung und Einträge wurden mitgeführt": "Ad değiştirildi — planlama ve kayıtlar birlikte taşındı",
  "Name geändert. Bestätigungen und Zeitbefund folgen NICHT: der Name wird von mehreren Personen getragen — bitte die Koordination.": "Ad değiştirildi. Onaylar ve zaman kaydı birlikte TAŞINMAZ: bu adı birden fazla kişi taşıyor — lütfen koordinasyona başvurun.",
  "OK, Demo laden": "Tamam, demoyu yükle",
  "Verdienst = Netto-Stunden × Stundenlohn je Funktion (Stammdaten) + Zuschläge. Brutto-Schätzung ohne Abzüge.": "Kazanç = net saat × fonksiyon başına saatlik ücret (ana veriler) + ek ücretler. Kesintiler hariç brüt tahmin.",
  "Älter als 30 Minuten — diese Nachricht lässt sich nicht mehr ändern. Dein Text bleibt stehen.": "30 dakikadan eski — bu mesaj artık değiştirilemez. Metnin olduğu gibi kalır."
 },
 "pl": {
  "Anträge, Nachrichten, Ist-Zeiten, Lohn, Schwarzes Brett, Rechnungsregister und Finanzen werden mit Demo-Daten überschrieben.": "Wnioski, wiadomości, godziny rzeczywiste, płaca, tablica ogłoszeń, rejestr faktur i finanse zostaną nadpisane danymi demo.",
  "Bis-Datum liegt vor Von-Datum.": "Data „Do” jest wcześniejsza niż data „Od”.",
  "Demo laden — bestehende Planung ersetzen?": "Wczytaj demo — zastąpić istniejące planowanie?",
  "Der Plan hat sich geändert — bitte erneut versuchen.": "Plan się zmienił — spróbuj ponownie.",
  "Die Demo ersetzt ALLE Wochen und Stammdaten dieses Mandanten.": "Demo zastępuje WSZYSTKIE tygodnie i dane podstawowe tego klienta.",
  "Kein Stammdatensatz — Lohn nicht freigebbar": "Brak wpisu w danych podstawowych — płacy nie można zwolnić",
  "Keine Ist-Zeiten erfasst — es gibt nichts zu bestätigen.": "Nie wprowadzono godzin rzeczywistych — nie ma czego potwierdzać.",
  "Mitarbeiter nicht in Stammdaten — Urlaub nicht verbucht": "Pracownik nieobecny w danych podstawowych — urlop nie został zaksięgowany",
  "Name geändert — Planung und Einträge wurden mitgeführt": "Imię i nazwisko zmienione — planowanie i wpisy zostały przeniesione",
  "Name geändert. Bestätigungen und Zeitbefund folgen NICHT: der Name wird von mehreren Personen getragen — bitte die Koordination.": "Imię i nazwisko zmienione. Potwierdzenia i ewidencja czasu NIE są przenoszone: to nazwisko nosi kilka osób — skontaktuj się z koordynacją.",
  "OK, Demo laden": "OK, wczytaj demo",
  "Verdienst = Netto-Stunden × Stundenlohn je Funktion (Stammdaten) + Zuschläge. Brutto-Schätzung ohne Abzüge.": "Zarobki = godziny netto × stawka godzinowa na funkcję (dane podstawowe) + dodatki. Wycena brutto bez potrąceń.",
  "Älter als 30 Minuten — diese Nachricht lässt sich nicht mehr ändern. Dein Text bleibt stehen.": "Starsza niż 30 minut — tej wiadomości nie można już zmienić. Twój tekst pozostaje."
 },
 "ro": {
  "Anträge, Nachrichten, Ist-Zeiten, Lohn, Schwarzes Brett, Rechnungsregister und Finanzen werden mit Demo-Daten überschrieben.": "Cererile, mesajele, orele efective, salariul, avizierul, registrul de facturi și finanțele vor fi suprascrise cu date demo.",
  "Bis-Datum liegt vor Von-Datum.": "Data „Până la” este anterioară datei „De la”.",
  "Demo laden — bestehende Planung ersetzen?": "Încarcă demo — înlocuiți planificarea existentă?",
  "Der Plan hat sich geändert — bitte erneut versuchen.": "Planul s-a schimbat — încercați din nou.",
  "Die Demo ersetzt ALLE Wochen und Stammdaten dieses Mandanten.": "Demo înlocuiește TOATE săptămânile și datele de bază ale acestui client.",
  "Kein Stammdatensatz — Lohn nicht freigebbar": "Nicio fișă în datele de bază — salariul nu poate fi eliberat",
  "Keine Ist-Zeiten erfasst — es gibt nichts zu bestätigen.": "Nicio oră efectivă înregistrată — nu există nimic de confirmat.",
  "Mitarbeiter nicht in Stammdaten — Urlaub nicht verbucht": "Angajatul nu există în datele de bază — concediul nu a fost înregistrat",
  "Name geändert — Planung und Einträge wurden mitgeführt": "Nume modificat — planificarea și înregistrările au fost preluate",
  "Name geändert. Bestätigungen und Zeitbefund folgen NICHT: der Name wird von mehreren Personen getragen — bitte die Koordination.": "Nume modificat. Confirmările și fișa de timp NU sunt preluate: acest nume este purtat de mai multe persoane — contactați coordonarea.",
  "OK, Demo laden": "OK, încarcă demo",
  "Verdienst = Netto-Stunden × Stundenlohn je Funktion (Stammdaten) + Zuschläge. Brutto-Schätzung ohne Abzüge.": "Câștiguri = ore nete × salariu pe oră pe funcție (date de bază) + sporuri. Estimare brută fără deduceri.",
  "Älter als 30 Minuten — diese Nachricht lässt sich nicht mehr ändern. Dein Text bleibt stehen.": "Mai vechi de 30 de minute — acest mesaj nu mai poate fi modificat. Textul tău rămâne."
 }
}
```

Source de verite si ce bloc et le code divergent : `src/i18n.js`, bloc
`BUGS-947 · L02 · DOUZE TEXTES ALLEMANDS NEUFS ROUTES PAR LE LOT L01`.

**ET UNE TENSION QUE JE NOMME PLUTOT QUE DE LA TAIRE :** la note `n°273` de
`src/i18n.js` pose la regle inverse — « toute chaine d'interface vit dans
`i18n.auto.js`, PAS ici » — et elle a raison. Mon bloc n'est donc pas une
maison, c'est un **abri** : il tient les six langues pendant la campagne, ou le
dictionnaire genere appartient a un autre perimetre que le mien. **A la fusion,
les douze clefs rejoignent `i18n.auto.js` et le bloc se retire.** C'est la
seule fin propre.

### 8. `src/lib/` — la regle d'identite de #37 voudrait y vivre

La maison loge les regles pures de `AuthGate` dans `src/lib/`, a cote de
`sessionMeldungen.js`, `profil-laden.js` et `sitzung-tot.js`, et elle dit
pourquoi : « une regle qu'un test ne peut pas lire est une regle que personne
ne relit » (en-tete de `sessionMeldungen.js`). La garde d'identite de `#37` —
et la correction du 16.10 qui la complete (voir RELECTURE · D) — est de cette
famille. `src/lib/` est **hors de mon perimetre** : la correction est donc
posee **en ligne** dans `AuthGate.jsx`, et le deplacement se route. En
attendant, sa mesure lit la **source** du fichier livre, comme le tick du 02.09
avait du le faire pour exactement la meme raison.

### 9. `b3-qualis` — TEMOIN A RETOURNER, mesure, et ce n'est PAS mon perimetre

Route a moi apres la fusion, sous l'intitule « l'ancre *ecrivain-racine*
n'existe plus dans l'hote — 0 occurrence ». **Mesure faite, verdict rendu, et
la correction appartient a quelqu'un d'autre** — les deux faits sont dans cette
section parce qu'un refus sans sa preuve n'existe pas.

**VERDICT : TEMOIN A RETOURNER.** Pas une regression.

**OU VIVENT LES DEUX FICHIERS, et c'est la que la route se corrige :**

| Fichier | A qui |
|---|---|
| le banc : `src/lib/__tests__/b3-qualis-ungelesen-garde.test.js` | `src/lib/**` — **hors de mon perimetre** |
| l'hote : `src/legacy/App.jsx` | **lot L01** ; son propre en-tete le dit : « L'HÔTE (`src/legacy/App.jsx`) N'EST PAS À MOI » |

Ni l'un ni l'autre n'est a moi (`src/AuthGate.jsx`, `src/i18n.js`,
`src/components/**`, `src/modules/schale/**`, et mes bancs). **Et c'est L01 qui
a fait le changement** — mesure : la nouvelle forme de la ligne 2000 n'existe
que sur `bugs947/l01-legacy-appjsx` et sur les deux branches de retournement de
L16 ; **L01 avait deja route cette entree de banc dans son propre rapport**
(« l'entree `ecrivain-racine` epingle `nachher` »). Je ne touche donc ni au
banc ni a l'hote, et je rends la mesure complete pour que son proprietaire
l'applique en une minute.

**LE BANC JOUE AVANT ET APRES, puisque c'est le geste qui distingue les deux
cas :**

| Arbre | Resultat |
|---|---|
| `origin/bugs947/base` et ma branche | **23 / 23 vertes** |
| `origin/bugs947/integration` (`0531d6c8f`) | **1 echec / 22 vertes** — la SEULE assertion qui tombe est « chaque ancre `vorher` est UNIQUE dans l'hote, ou deja remplacee », sur `ecrivain-racine` |

Le reste du banc passe **y compris** « HÔTE · la table appliquee ne laisse
AUCUNE faute » : le balayage des cinq fautes sur l'hote est donc **propre**.
Ce n'est pas le code qui tombe, c'est **une forme epinglee**.

**POURQUOI ZERO OCCURRENCE.** Sur la base, la ligne portait **exactement** le
`nachher` de la table — le cliquet s'etait deja vide, `schonDa` valait vrai.
L01 a ensuite reecrit la ligne :

```js
//  base  (= le `nachher` que le banc epingle, au caractere pres)
const setQualis=(v)=>{if(!Array.isArray(v))return;   // B3 : jamais écrire un registre « pas lu »

//  integration (L01)
const setQualis=(v)=>{const n=typeof v==="function"?v(frisch.current.qualis||qualis):v;if(!Array.isArray(n))return;   // B3 : …
    frisch.current.qualis=n;setQualisS(n);spiegelSchreiben("state:qualis",n);
```

`schonDa` compare `text.includes(l.nachher.split("\n")[0])` — **la premiere
ligne litterale du remplacement**. Elle a change, donc ni `n === 1` ni
`schonDa`. C'est le piege que L07 a nomme ce matin : **« une clause qui cite la
FORME EXACTE du correctif peut GELER son defaut. Demandez la PROPRIETE, pas la
forme. »**

**CE QUE LA NOUVELLE FORME GARDE — nomme, et mesure, jamais une mise a vide.**
J'ai rejoue les deux formes mot pour mot sur la propriete que B3 defend
(« `setQualis` n'ecrit JAMAIS un registre qui n'est pas une liste ») :

| Entree | ancienne forme | nouvelle forme |
|---|---|---|
| `null` (pas lu) | refuse | refuse |
| `undefined` | refuse | refuse |
| un objet | refuse | refuse |
| une liste | **ecrit** | **ecrit** |
| une fonction qui rend une liste | **refuse — et c'est un ECART** | **ecrit** |
| une fonction qui rend `null` | refuse | refuse |

1. **La garde B3 est intacte** : `if(!Array.isArray(n))return;` — « pas lu » ne
   devient jamais « lu et vide ». Rien n'est desarme, rien n'est vide.
2. **Elle porte desormais sur un ensemble STRICTEMENT PLUS LARGE** : le test
   court sur la valeur **resolue** `n`, donc une fonction qui rend autre chose
   qu'une liste est refusee **aussi**. L'ancienne forme, elle, refusait la
   fonction **en bloc** : un `setQualis(prev => […])` valide etait **perdu en
   silence** (ligne 5 du tableau). C'est un defaut que la nouvelle forme ferme,
   et c'est la famille meme des ecritures a liste perimee que L01 a eliminees
   dans ce fichier.
3. **Elle tient `frisch.current.qualis` au pas de ce qui est ecrit** — la
   reference de lecture fraiche qui empeche de reecrire une liste perimee
   par-dessus le magasin, exactement le defaut que le commentaire de l'hote
   decrit a la ligne 18630 (l'archivage des Nachweise DEFAIT par le geste
   suivant).

**LE CORRECTIF A APPLIQUER, et par qui.** Il est dans le **banc**
(`src/lib/__tests__/`), pas dans l'hote : l'hote est juste. Et il ne faut
**pas** se contenter de recopier la nouvelle ligne dans `nachher` — ce serait
regeler la forme, le piege une seconde fois. Pour cette entree, la detection
« deja posee » doit devenir une **propriete** : l'hote porte un
`const setQualis=(v)=>{` dont le corps refuse un non-tableau (`!Array.isArray(`
suivi d'un `return;`) **avant** d'atteindre
`spiegelSchreiben("state:qualis"`. Forme possible, a poser par le proprietaire
de `src/lib/__tests__/` :

```js
//  `ecrivain-racine` : on ne compare plus une ligne, on exige la propriete.
const racine = text.slice(text.indexOf("const setQualis=(v)=>{"));
const corps  = racine.slice(0, racine.indexOf('spiegelSchreiben("state:qualis"'));
const tientB3 = /!Array\.isArray\(/.test(corps) && /\breturn\s*;/.test(corps);
```

**CE QUE JE N'AI PAS FAIT, ET POURQUOI.** Je n'ai modifie ni le banc ni l'hote.
La consigne est explicite (« si une correction demande de toucher un fichier
hors perimetre, ne le fais pas : note-le au rapport et la coordination route »),
et ici s'ajoute une raison de fond : **l'hote est la propriete d'un lot qui l'a
reecrit volontairement et qui avait signale cette entree lui-meme.** Une
correction de ma main sur son fichier, ou sur un banc de `src/lib/`, serait un
conflit de fusion pose a sa place.

### 14. LA TREIZIEME CLEF EST POSEE DANS `i18n.auto.js` — AVEC D'AUTRES VALEURS QUE LES MIENNES

**Mesure sur `origin/bugs947/integration` = `f7d435573`** (urgence invitation du
16.10, ordre direct, production bloquee). Cette tete pose la clef
`Keine Ist-Zeiten erfasst — es gibt nichts zu bestätigen.` dans
`src/i18n.auto.js`, en cinq langues, et `i18n.coverage` passe. **La clef est
donc couverte.** Mais les valeurs ne sont pas celles que j'avais traduites,
et comme `nachtraege()` tourne APRES la fusion du tableau auto, **c'est la
mienne que l'ecran rend** — la leur est posee, couverte, et jamais lue.

Mesure faite dans un arbre detache sur `f7d435573`, mon `src/i18n.js` pose
par-dessus, `uebersetzungenEinmischen(auto)` appele comme la maison le fait :

| Langue | Avant mon alignement | Apres | Ce qui reste |
|---|---|---|---|
| fr | **differentes** (apostrophe) | **identiques** | — |
| en | identiques | identiques | — |
| tr | **differentes** | **differentes** | `Gerçekleşen saat girilmedi` (moi) / `Kayıtlı gerçek saat yok` (elles) |
| pl | **differentes** | **differentes** | `Nie wprowadzono godzin rzeczywistych … nie ma czego potwierdzać` / `Brak zarejestrowanych … nie ma nic do potwierdzenia` |
| ro | **differentes** | **differentes** | `nu există nimic de confirmat` / `nu este nimic de confirmat` |

**Trois valeurs sur cinq restent deux phrases pour un seul fait**, et aucun
banc de la maison ne les compare : `i18n.coverage` mesure la PRESENCE de la
clef, pas l'accord des deux sources. **Ce n'est pas a moi de trancher quelle
traduction survit** — c'est une decision de langue, comme les trois de la
section I. Ce qui est a moi, c'est de dire qu'il y en a deux et que c'est la
mienne qui gagne en silence. La sortie propre est l'une des deux :

1. **La fenetre garde les siennes** → mes cinq lignes de la clef `KEINE_IST`
   sortent de `nachtraege()` a la fusion (une ligne par langue, bloc
   `BUGS-947 · L02 · … ROUTES PAR LE LOT L01`, constante `L01_KEINE_IST`), et
   il ne reste qu'une source.
2. **La fenetre garde les miennes** → elles remplacent les cinq valeurs du
   tableau auto, par programme et non a la main (§7 donne le bloc JSON).

Tant que ni l'une ni l'autre n'est faite, **rien ne casse et personne ne voit
d'allemand** : la mienne est rendue dans les cinq langues. C'est une dette de
clarte, pas un defaut d'ecran.

**TRANCHE (relaye le 16.10 a 12h24) : sortie n°1 — mes valeurs restent, les
cinq lignes de la fenetre sortent de `src/i18n.auto.js` au point de fusion.**
C'est la sortie que je n'avais pas a demander et qui ne me demande rien : elle
se fait chez la fenetre, et **la raison qui la porte est celle que j'avais
mesuree** — `nachtraege()` tourne apres la fusion, donc la production sert
deja mes valeurs, et changer autre chose changerait ce qu'un Turc, un Polonais
et un Roumain lisent aujourd'hui sans qu'aucune mesure le demande. Une des
trois raisons relayees me porte des mesures que ce rapport ne contient pas :
voir l'addendum du §13.

#### Et une faute a moi, trouvee par la meme mesure : l'apostrophe

En comparant les deux valeurs francaises, la seule difference etait
l'apostrophe : `n’y` (courbe, U+2019) chez moi, `n'y` (droite) chez elles.
Mesure de la convention de la maison, sur les 13 105 valeurs de
`src/i18n.auto.js` :

| Langue | Apostrophe DROITE | COURBE |
|---|---|---|
| fr | **2 898 valeurs** | 85 |
| en | 304 | 5 |
| tr | 250 | 3 |
| pl | 3 | 0 |
| ro | 1 | 0 |

**La maison ecrit l'apostrophe droite, et c'est moi l'exception** : quatre de
mes valeurs portaient la courbe (S007-2 en francais, et trois du bloc de L01).
Elles sont alignees. Le francais de la treizieme clef devient **identique** a
celui du tableau auto, ce qui fait tomber une divergence sur quatre sans
qu'aucune decision de langue soit prise.

La convention est **dominante, pas absolue** — 85 valeurs francaises de la
maison portent la courbe. Je n'y touche pas : elles ne sont pas dans mon
fichier, et une regle a 97 % n'autorise pas une passe automatique sur les 3 %
restants. C'est la meme retenue que pour les trois defauts de sens de la
section I : **une convention mesuree me dit ou me ranger, elle ne me donne pas
le droit de ranger les autres.**

---

### 15. LES DEUX CLEFS DE L07 — DIX VALEURS, ET ELLES NE VONT PAS CHEZ MOI

L07 a echange ses cinq clefs inventees contre cinq clefs qui existent dans les
cinq langues ; **deux y perdent une instruction et gardent le fait.** Il dit
remettre les phrases completes le jour ou elles existent, et il ne me route
rien comme bloqueur. Les deux allemands qu'il veut :

```
Diese Schicht ist nicht mehr im Plan — bitte neu wählen.
Unbekannter Fahrer — Name aus der Stammliste wählen
```

**Ma regle ne s'y applique pas, et c'est moi qui l'ai dit** : ce sont des
clefs NEUVES — mesure, `0/5` dans `src/i18n.auto.js` pour chacune, et absentes
de `src/i18n.js`. Une phrase qui n'existe pas n'a pas de lecteur a proteger.
Donc je les traduis.

#### ⚠ MAIS ELLES NE VONT PAS DANS `nachtraege()`, ET C'EST MESURE

| | |
|---|---|
| Ou L07 les appellera | `kraftstoff/components/LeitstandBelege.jsx`, `VerbrauchWoche.jsx` — **des `.jsx`** |
| Ce que `i18n.coverage` parcourt | les `.jsx` SEULEMENT (`l.112`), et il exige la clef dans **`src/i18n.auto.js`** |
| **Consequence** | **les poser chez moi seul donnerait a L07 CINQ ROUGES** — un par langue, exactement la facture que j'ai payee pour la clef de S007-2 (§1) |

C'est l'inverse exact du §14 : la, trois clefs `LN` vivant dans des **`.js`**
pouvaient quitter le tableau auto sans rien couter ; ici, deux clefs appelees
depuis des **`.jsx`** doivent y entrer. **Le fichier n'est pas la question ;
l'extension du site d'appel l'est.** Et `src/i18n.auto.js` est hors de mon
perimetre : je prepare, je ne pose pas. Note n°273 dit la meme chose par
l'autre bout — une chaine d'interface NEUVE vit dans le tableau auto, et le
bloc cure sert a corriger la machine, pas a la remplacer.

#### LES DIX VALEURS, ET LE PRECEDENT DE CHAQUE CHOIX

Rien n'est invente : chaque terme est celui que la maison emploie deja, compte
en main sur les 13 105 valeurs du tableau auto.

| Notion | Ce que j'ecris | Mesure du precedent |
|---|---|---|
| `Schicht` (fr) | **vacation** | 173 valeurs contre `poste` 30, `quart` 20, `changement` 8 |
| `Schicht` (tr/pl/ro) | `vardiya` · `zmiana` · `tură` | 462 · 341 · 337 |
| `Fahrer` (fr) | **conducteur** | 48 contre `chauffeur` 3, `pilote` 1 |
| `Fahrer` (en/tr/pl/ro) | `driver` · `sürücü` · `kierowca` · `șofer` | 52 · 52 · 44 · 51 |
| `Stammliste` | `liste du personnel` · `staff list` · `personel listesi` · `lista pracowników` · `lista de personal` | **un seul precedent**, `Neuer Fahrer? (Name aus der Stammliste)`, suivi mot pour mot |
| « X steht nicht mehr im Plan » | `n'est plus dans le plan` · `is no longer in the plan` · `artık planda değil` · `nie ma już w planie` · `nu mai este în plan` | trois freres, meme forme ; **le quatrieme est ecarte** (voir ci-dessous) |

**Le frere que j'ECARTE, et pourquoi.** `"Diese Schicht steht nicht mehr im
Plan."` existe deja et sa valeur francaise est **« Ce changement n'est plus
prévu. »** — `Schicht` rendu par « changement », ce qui est faux (une vacation
n'est pas un changement), et `Plan` rendu par « prévu », ce qui perd le plan.
Il y a huit valeurs comme celle-la. **J'ai suivi les trois freres justes et non
le plus proche par la lettre** : le plus proche portait la faute. C'est la
forme de L12 — *suivre le frere et non le titre* — avec le piege en plus que
le frere le plus ressemblant peut etre le mauvais.

**Et une distinction que l'allemand porte et qu'il faut garder : la premiere
clef dit `bitte`, la seconde ne le dit pas.** Mesure : sur les `bitte … wählen`
du tableau, le francais est partage — **15 imperatifs nus contre 17
« veuillez »** — donc il n'y a **pas** de convention majoritaire a invoquer. Je
suis donc le FRERE DE FORME, `"Unbekannter Grund — bitte aus der Liste
wählen"` → « Motif inconnu — veuillez choisir dans la liste », qui est le seul
message de la maison disant « ce que tu as choisi ne vaut pas, choisis
encore ». La premiere clef garde donc la politesse de son `bitte`, **la seconde
ne l'invente pas** : son allemand est un infinitif nu, et les cinq langues le
rendent nu.

```json
{
  "fr": {
    "Diese Schicht ist nicht mehr im Plan — bitte neu wählen.": "Cette vacation n'est plus dans le plan — veuillez choisir à nouveau.",
    "Unbekannter Fahrer — Name aus der Stammliste wählen": "Conducteur inconnu — choisir le nom dans la liste du personnel"
  },
  "en": {
    "Diese Schicht ist nicht mehr im Plan — bitte neu wählen.": "This shift is no longer in the plan — please choose again.",
    "Unbekannter Fahrer — Name aus der Stammliste wählen": "Unknown driver — choose the name from the staff list"
  },
  "tr": {
    "Diese Schicht ist nicht mehr im Plan — bitte neu wählen.": "Bu vardiya artık planda değil — lütfen yeniden seçin.",
    "Unbekannter Fahrer — Name aus der Stammliste wählen": "Bilinmeyen sürücü — adı personel listesinden seçin"
  },
  "pl": {
    "Diese Schicht ist nicht mehr im Plan — bitte neu wählen.": "Tej zmiany nie ma już w planie — wybierz ponownie.",
    "Unbekannter Fahrer — Name aus der Stammliste wählen": "Nieznany kierowca — wybierz nazwisko z listy pracowników"
  },
  "ro": {
    "Diese Schicht ist nicht mehr im Plan — bitte neu wählen.": "Această tură nu mai este în plan — alegeți din nou.",
    "Unbekannter Fahrer — Name aus der Stammliste wählen": "Șofer necunoscut — alegeți numele din lista de personal"
  }
}
```

**Controle, par ma propre regle du §H appliquee a mes dix valeurs** : aucune
lettre propre a une autre des cinq langues, et aucune apostrophe courbe. Zero
faute.

**Ce qui reste a faire, et par qui :** ces dix valeurs entrent dans
`src/i18n.auto.js` par la main qui tient ce fichier, **en meme temps que L07
remet ses deux phrases completes** — avant, elles ne servent rien ; apres, il
n'a plus a attendre. Rien ne presse et rien ne bloque : ses cinq clefs
d'echange sont vertes aujourd'hui, et c'est lui qui le dit.

---

### 10. `src/i18n.auto.js` — verification apres QUATRE poses : aucune perte

La fenetre m'a demande si l'une de mes clefs avait pu etre **ecrasee** dans le
va-et-vient du jour (mes douze, les six de L12, quinze nees des refus parlants,
et la traduction du `statistiker` fondue depuis `coordination`). **Mesure sur la
tete finale `0531d6c8f`, 13 clefs × 5 langues = 65 valeurs** (les douze de L01
plus celle de S007-2), comparees une par une a ce que `ttFor` rend chez moi :

```
absentes : 0   differentes : 0
=> AUCUNE PERTE : les 65 sont posees et identiques aux miennes
```

**Rien de mon cote n'est une quatrieme perte de fusion.** Et `i18n.coverage`
est a 10/10 sur cette tete, ce qui ferme la derniere ligne de ma section 1.

### 11. `n338 ⑧` — C'ETAIT BIEN MOI, et la mesure qu'on m'a portee etait fausse

Route a moi avec, mot pour mot, la mesure de L01 : « **vert sur la base · vert
sur sa branche · rouge seulement sur l'arbre fondu** », et la demande explicite
de le jouer chez moi avant de conclure. **Je l'ai joue. Le resultat contredit
la mesure portee :**

| Arbre | `n338-die-abgelaufene-sitzung-schwieg.test.js` |
|---|---|
| `origin/bugs947/base` | **13 / 13 vertes** |
| **`bugs947/l02-coque` SEULE** | **1 echec / 12 vertes** — le cas ⑧ |

**Ce n'est donc pas une interaction de fusion : c'est ma regression, visible sur
ma branche seule.** Je le dis dans ce sens-la parce que la conclusion inverse
etait deja ecrite et qu'elle aurait renvoye l'item a la fenetre.

**LE DIAGNOSTIC, chiffre.** Le cas ⑧ compte les sorties d'authentification et
exige, pour chacune, que `abmeldungGewollt.current = true;` tombe dans les
**700 caracteres qui precedent**. Mesure de l'ecart :

| | sortie n°1 | sortie n°2 |
|---|---|---|
| base | **683** (17 caracteres de marge) | 505 |
| ma branche, avant correction | **1865** | 505 |
| ma branche, apres correction | **683** | 505 |

Mon correctif X9 posait les deux `sessionStorage.removeItem` **et leur bloc
d'explication** entre l'armement du drapeau et la sortie : +1182 caracteres.
**La propriete que le banc garde — « tout depart voulu arme le drapeau » —
n'a jamais cesse d'etre vraie** ; c'est sa **fenetre en caracteres** qui a
cede.

**LE CORRECTIF.** Les deux lignes et leur commentaire passent **AVANT**
l'armement, dans leur propre `try`. Rien ne change a l'execution : tout est
synchrone, il n'y a aucun `await` entre les deux, et le nettoyage d'un
`sessionStorage` ne depend pas du drapeau. Les ecarts reviennent exactement a
ceux de la base. `n338` : **13 / 13**.

**ET UN PIEGE OU JE SUIS TOMBE EN LE REPARANT, parce qu'il resservira.** Mon
nouveau commentaire citait l'appel **mot pour mot**. Or le cas ⑧ balaie le
**texte brut**, commentaires compris : ma phrase a fabrique un **troisieme site
d'appel imaginaire** et fait tomber l'autre moitie du cas (« il doit y en avoir
deux »). Remplace par une periphrase. **Le garde `b3-qualis`, lui, blanchit les
commentaires avant de compter** (`ohneKommentare`) — c'est la bonne facon, et
les deux bancs sont du meme depot.

**RETRACTATION REÇUE DE LA COORDINATION (16.10, apres-midi), et ma position.**
Elle retire deux de ses phrases : le « site d'appel neuf a `AuthGate.jsx:119` »
(mesure : `sortFehler` + `sitzungOertlichSchliessen()` existe **mot pour mot sur
la base** `76b259d1c` ; `128623bdf` n'ajoute **aucun** appel — son `grep -n`
portait sur la sortie de `git show`, donc sur la ligne 119 **du diff**, et la
ligne etait une ligne de **contexte** lue comme une addition), et « aucune des
deux branches seule ne rougit ». Sur ce second point **ma mesure et la sienne
disent desormais la meme chose** : il rougit sur `l02-coque` seule.

Sa demande est : **ne rien armer, et ne pas defaire l'insertion** en croyant
reparer un defaut. **Les deux sont respectees, et il faut etre precis sur ce que
j'ai fait :**
· **Je n'ai RIEN arme.** Le drapeau etait et reste arme une seule fois, au meme
  endroit. Aucun armement n'a ete ajoute — ce qui aurait ete construire pour un
  defaut inexistant.
· **Je n'ai RIEN defait du correctif X9.** Les deux `removeItem` et leur
  explication sont entiers ; ils ont **change de place** a l'interieur du meme
  bloc synchrone, en passant avant l'armement.
· **Et je garde ce deplacement**, plutot que de rendre ma branche rouge en
  attendant un correctif de banc que personne ne possede encore : il est
  **neutre a l'execution** (mesure : tout est synchrone, aucun `await` entre les
  deux, nettoyer un `sessionStorage` ne depend ni du drapeau ni de `setProfile`
  — et mes cinq mesures X9 restent vertes), il rend `n338` **13/13**, et la
  contrainte invisible qu'il accepte est **ecrite dans le fichier**, chiffres et
  routage compris. Un vert documente valait mieux qu'un rouge en attente.

**ET LE CORRECTIF DE BANC PROPOSE A UN FAUX VERT — mesure avant qu'il ne soit
pose.** La forme portee est :

```js
const entre = avant.slice(avant.lastIndexOf("abmeldungGewollt.current = true;"));
expect(entre, "un signOut() part sans armer abmeldungGewollt").not.toBe(avant);
```

Si la marque est **absente**, `lastIndexOf` rend **-1** et `slice(-1)` rend **le
dernier caractere**, pas la chaine entiere. Donc `entre !== avant` **passe** —
le garde serait **desarme precisement dans le cas pour lequel il existe**
(« un `signOut()` qui n'arme jamais »). Demonstration jouee :

```
lastIndexOf = -1   entre = 'e'   entre !== avant -> true   (donc VERT a tort)
```

Forme qui tient le fait sans ce trou ni la fenetre en caracteres :

```js
const MARQUE = "abmeldungGewollt.current = true;";
const k = avant.lastIndexOf(MARQUE);
expect(k, "un signOut() part sans armer abmeldungGewollt").toBeGreaterThanOrEqual(0);
const entre = ohneKommentare(avant.slice(k + MARQUE.length));   //  cf. b3-qualis
expect(entre, "un AUTRE depart s'est glisse entre l'armement et cette sortie")
  .not.toMatch(/supabase\.auth\.signOut\(/);
```

**TABLE DE VERITE DES DEUX FORMES, EXECUTEE** (16.10, apres-midi — la
coordination a execute mon trou de son cote et l'a confirme ; j'ai alors joue
les deux formes sur cinq etats, parce qu'elle avait trouve **deux autres**
defaillances et que la mienne emploie le meme `lastIndexOf`) :

| Etat | forme relayee | **forme corrigee** | attendu |
|---|---|---|---|
| **A** intact, chaque sortie armee | vert | vert | vert |
| **B** l'armement de la 2e sortie retire | ROUGE | **ROUGE** | ROUGE |
| **C** aucun armement nulle part | **vert — FAUX** | **ROUGE** | ROUGE |
| **D** la marque a l'index 0 | **ROUGE — FAUX** | **vert** | vert |
| **E** armee, mais un commentaire cite l'appel | **ROUGE — FAUX** | **vert** | vert |

**La forme relayee se trompe sur trois etats sur cinq ; la forme corrigee passe
les cinq.** Les deux autres defaillances ne sont pas de moi : **D** vient de la
coordination (a l'index 0, `slice(0)` rend la chaine entiere, donc faux ROUGE
« jamais arme » — elle l'a trouvee en corrigeant son propre banc d'essai avant
de conclure, et l'a declaree), et **E** est mon piege du matin, ici mesure comme
un etat a part entiere.

**MA TABLE ETAIT INCOMPLETE, ET C'EST L01 QUI L'A VU : elle ne modelisait pas
le COMPTE.** Le cas ⑧ fait deux choses — il **compte** les sorties
(`matchAll`, « il doit y en avoir deux ») puis il **boucle** sur chacune. Ma
table ne jouait que la boucle. Or je posais `ohneKommentare` sur
l'**intervalle** seulement, tandis que le **compte** balaie le texte brut :
**mon propre piege du matin survivait donc dans ma propre correction**, mais par
le compte au lieu de l'intervalle. Le cas ⑧ entier, joue sur les deux
placements du blanchiment :

| Etat | blanchi sur l'INTERVALLE | blanchi AVANT LE COMPTE | attendu |
|---|---|---|---|
| **A** intact, les deux sorties armees | vert | vert | vert |
| **B** l'armement de la 2e retire | ROUGE (pas son propre armement) | ROUGE (idem) | ROUGE |
| **C** aucun armement nulle part | ROUGE (jamais arme) | ROUGE (jamais arme) | ROUGE |
| **D** la marque a l'index 0 | vert | vert | vert |
| **F** un COMMENTAIRE cite l'appel | **ROUGE (compte=3) — FAUX** | **vert** | vert |

**Le blanchiment doit donc PRECEDER le `matchAll`, pas seulement l'intervalle.**
L01 a raison, et il l'a trouve par extension de mon propre `ohneKommentare` —
« sans son `ohneKommentare` je n'aurais pas regarde la ». **C'est la lecon dans
sa forme la plus nette : j'avais nomme le piege, pose le remede au bon endroit
pour une moitie du cas, et oublie l'autre moitie — celle que j'avais moi-meme
declenchee le matin.**

**LA FORME DE REFERENCE, donc — la mienne, plus le blanchiment deplace, moins
une clause de trop** (L01 a retire son `\breturn\b` : zero occurrence
aujourd'hui, mais « un garde ne doit interdire que ce qui casse le fait ») :

```js
const texte = ohneKommentare(GATE);                  //  AVANT de compter
const sorties = [...texte.matchAll(/supabase\.auth\.signOut\(/g)];
expect(sorties.length, "un nouveau signOut() est apparu : l'armer aussi").toBe(2);
const MARQUE = "abmeldungGewollt.current = true;";
for (const m of sorties) {
  const avant = texte.slice(0, m.index);
  const k = avant.lastIndexOf(MARQUE);
  expect(k, "un signOut() part sans armer abmeldungGewollt").toBeGreaterThanOrEqual(0);
  expect(avant.slice(k + MARQUE.length), "cette sortie n'a pas d'armement qui lui soit propre — celui qu'on trouve est d'un depart precedent")
    .not.toMatch(/supabase\.auth\.signOut\(/);
}
```

**Cinq etats sur cinq.** Plus de fenetre en caracteres, plus de faux vert a
l'absence, plus de faux rouge a l'index 0, plus de faux rouge sur un
commentaire.

**UN POINT RESTAIT A AMELIORER, et il etait dans LA MIENNE.** En **B**, elle
rougit — ce qui est juste — mais **par la mauvaise clause** : `lastIndexOf`
remonte jusqu'a l'armement de la sortie *precedente*, l'intervalle contient donc
l'autre `signOut(`, et le message parle d'« un autre depart ». La cause vraie
est que **cette** sortie n'a pas d'armement qui lui soit propre. C'est la
reserve que L01 avait declaree lui-meme sur sa propre mutation, et elle vaut
pour ma forme aussi. Le message, pas la condition, demande un mot plus juste :

```js
expect(entre, "cette sortie n'a pas d'armement qui lui soit propre — celui qu'on trouve est d'un depart precedent")
  .not.toMatch(/supabase\.auth\.signOut\(/);
```

**Et le fond : L01 et moi ne nous contredisons pas.** Son rouge est reel (etat
**B**, une mutation qui retire *un* armement sur deux) ; mon faux vert est reel
(etat **C**, aucun armement). **Sa mutation n'atteignait jamais C**, la mienne
part de C : deux cas, deux mesures justes, rien a arbitrer.

Deux precisions mesurees pour qui le posera : le `ohneKommentare` n'est pas un
ornement — **c'est le piege ou je suis tombe ce matin** (un commentaire citant
l'appel fabrique un site imaginaire) ; et la clause `\breturn\b` de la forme
proposee **ne rougirait pas aujourd'hui** (mesure : **zero** `return` dans les
deux intervalles, 683 et 505 caracteres), mais elle reste une contrainte de
FORME — un `return` legitimement place entre l'armement et la sortie la ferait
tomber sans qu'aucun depart cesse d'etre arme.

**A ROUTER AU PROPRIETAIRE DU BANC (`src/lib/__tests__/`, lot L01).** Le cas ⑧
est **fragile par sa forme**, deux fois :
· une fenetre en **caracteres** casse au prochain commentaire ajoute la, par
  n'importe quel lot — la base n'avait que **17** caracteres de marge ;
· le balayage du **texte brut** compte les mentions en commentaire comme des
  appels.
Ce que le cas veut dire est un **ORDRE** (« l'armement precede la sortie »),
pas une **distance**. C'est la consigne que la fenetre vient d'adopter sur mon
`b3-qualis` — « la propriete, jamais la forme » — et elle vaut ici au mot pres.
**Je n'ai pas touche au banc** : il est hors de mon perimetre, et c'est mon
fichier qui s'est range.

### 12. La forme 4 de L01 est meilleure que la mienne — joue sur SIX etats

Elle ne renomme pas mon motif faux : **elle supprime la mecanique qui le rendait
necessaire.** Le segment est **borne par la sortie precedente**, donc aucune
autre sortie ne peut s'y trouver, donc **la clause « un autre depart s'est
glisse » disparait** — une assertion de moins, et plus un seul motif qui mente.

```js
let depuis = 0;
for (const m of sorties) {
  const segment = code.slice(depuis, m.index);          //  de la sortie PRECEDENTE a celle-ci
  expect(segment.lastIndexOf(MARQUE), "cette sortie n'a pas d'armement qui lui soit propre")
    .toBeGreaterThanOrEqual(0);
  depuis = m.index + m[0].length;
}
```

Joue — et **avec un etat que ma table n'avait pas**, `B'` (c'est le premier
armement qu'on retire, pas le second) :

| Etat | forme 4, texte brut | **forme 4 + blanchiment avant le compte** | attendu |
|---|---|---|---|
| **A** intact | vert | vert | vert |
| **B** armement de la 2e retire | ROUGE (pas son propre armement) | ROUGE (idem) | ROUGE |
| **B'** armement de la 1re retire | ROUGE (idem) | ROUGE (idem) | ROUGE |
| **C** aucun armement nulle part | ROUGE (idem) | ROUGE (idem) | ROUGE |
| **D** marque a l'index 0 | vert | vert | vert |
| **F** un commentaire cite l'appel | **ROUGE (compte=3) — FAUX** | **vert** | vert |

**Deux conclusions, et aucune des deux n'est a une seule personne :**
1. **Sa forme est strictement meilleure que la mienne** — une assertion de moins,
   et le **bon motif dans les quatre etats rouges**, y compris `C` ou la mienne
   disait « jamais arme » et la sienne dit « pas son propre armement », ce qui
   est vrai dans les deux cas mais uniforme chez elle. Et elle couvre `B'`, que
   **ma table ne jouait meme pas** : troisieme incompletude de ma propre mesure
   dans cette affaire.
2. **Le blanchiment AVANT le compte reste indispensable** : la forme 4 seule
   rougit encore sur `F`. **Sa mecanique plus mon placement — il faut les deux**,
   et c'est exactement ce que chacun avait vu de l'autre.

Sa phrase, qui est la bonne : « **un libelle juste pose sur une mecanique fausse
reste une mecanique fausse.** » Mon diagnostic du motif faux etait exact ; son
remede retire la cause au lieu de renommer l'effet.

### 13. `LN fehlt` et ses voisines — cinq sigles inventes, et la mesure est PLUS LARGE que celle qu'on m'a portee

Route par L09 **apres le train**, comme une mesure et une proposition, pas comme
un item — et explicitement « au dictionnaire et a son generateur, territoire de
L02 ». Je l'ai **refaite**, et elle est plus large que ce qu'on m'a decrit.

On m'a porte : **une** chaine, `LN fehlt`, cinq sigles inventes. Mesure :
**quatre clefs allemandes, SEIZE valeurs**, et **trois conventions qui se
contredisent** dans le meme dictionnaire.

| Clef allemande | fr | en | tr | pl | ro |
|---|---|---|---|---|---|
| `LN fehlt` | JP manquant | PoW missing | HB eksik | Brak DW | DP lipsă |
| `LN vorhanden` | JP présent | PoW present | HB mevcut | DW obecny | DP prezentă |
| `LN-Quote` | Taux de JP | PoW rate | HB oranı | Wskaźnik DW | Rata DP |
| `LN abgelehnt — Eskalation (…)` | **JP** refusé | *Proof of performance* rejected | *Hizmet kanıtı* reddedildi | *Dowód* odrzucony | *Dovadă* respinsă |

**Les trois conventions :** le sigle **invente** (16 valeurs) · le terme
**developpe** (la 4e clef, dans quatre langues) · et **`LN` tel quel**, qui est
l'usage massif de la maison — **~100 a 121 valeurs par langue** l'ecrivent ainsi.
Les sigles `JP`, `PoW`, `HB`, `DW`, `DP` **n'existent nulle part ailleurs** que
dans ces 16 valeurs : l'ouvrier qui lit « Brak DW » n'a **aucun** autre ecran ou
ce sigle apparaisse.

**JE NE LE POSE PAS, et la raison de L09 tient — mais UNE de ses deux raisons
tombe, et c'est technique.** Il a decline en partie parce qu'une retouche a la
main dans `src/i18n.auto.js` serait **ecrasee par la passe des generateurs**.
**C'est juste pour ce fichier-la, et ca ne s'applique pas a la route qui passe
par mon perimetre** : `nachtraege()`, dans `src/i18n.js`, tourne **APRES**
`Object.assign(I18N[lang], I18N_AUTO[lang])` — un correctif pose la **survit a
toute regeneration**, et c'est la raison d'etre documentee de cette fonction.
**L'obstacle du generateur n'est donc pas un obstacle ici.**

**Mais son autre raison, elle, est entiere et decide :** « une chaine existante
vue par un ouvrier : **elle se decide, elle ne se glisse pas**. » Changer quatre
libelles que des gens lisent aujourd'hui est une decision de produit, pas une
reparation de defaut — et aucun defaut du lot L02 ne la demande. **Donc je
mesure, je prepare, et j'attends que la fenetre tranche.**

**PRET A POSER dans `nachtraege()` si la fenetre choisit `LN` tel quel** (la
convention majoritaire de la maison) :

```js
Object.assign(I18N.fr,{"LN fehlt":"LN manquant","LN vorhanden":"LN présent","LN-Quote":"Taux de LN"});
Object.assign(I18N.en,{"LN fehlt":"LN missing","LN vorhanden":"LN present","LN-Quote":"LN rate"});
Object.assign(I18N.tr,{"LN fehlt":"LN eksik","LN vorhanden":"LN mevcut","LN-Quote":"LN oranı"});
Object.assign(I18N.pl,{"LN fehlt":"Brak LN","LN vorhanden":"LN obecny","LN-Quote":"Wskaźnik LN"});
Object.assign(I18N.ro,{"LN fehlt":"LN lipsă","LN vorhanden":"LN prezentă","LN-Quote":"Rata LN"});
```

Le bloc porte **QUINZE valeurs** : trois clefs x cinq langues. Les **cinq**
premieres sont celles que L09 avait preparees — ses cinq valeurs de `LN fehlt`
— et **les DIX autres sont de moi**, parce que sa mesure n'avait vu qu'une clef
sur quatre.

> **CORRECTION DE MON PROPRE COMPTE (16.10, apres relais).** Cette phrase
> disait « les **huit** autres sont de moi ». Elle etait fausse, et c'est mon
> erreur, pas celle du relais : 5 + 8 = 13, alors que le bloc en porte 15. Les
> cinq de L09 couvrent `LN fehlt` dans cinq langues ; il reste `LN vorhanden`
> et `LN-Quote`, soit **dix** valeurs, toutes de moi. **C'est exactement la
> faute que j'avais nommee chez les autres** — *avant de departager deux
> chiffres, verifier qu'ils mesurent le meme ensemble* — appliquee a moi :
> j'avais pose un compte d'ATTRIBUTION (qui a ecrit quoi) a cote d'un bloc
> dont la TAILLE est un autre nombre, sans verifier que les deux se
> refermaient. La coordination a lu 13 comme la taille du bloc ; elle avait
> tort sur la lecture, **et moi j'avais tort sur le nombre.** Les deux se
> corrigent, et le bon compte est **15 = 5 + 10**.

La
4e clef (`LN abgelehnt`) demande une decision de plus : trois langues y
**developpent** le terme, et il faut dire si elles s'alignent sur `LN` ou si
c'est l'inverse qui doit se generaliser. **Je ne la touche pas tant que ce n'est
pas tranche.**

#### ADDENDUM — UNE DECISION M'EST RELAYEE, ET JE NE POSE TOUJOURS PAS

Le 16.10 a 12h24, la coordination me relaie que la fenetre a tranche : **`LN`
tel quel pour les trois premieres clefs**, les cinq valeurs de L09 et mes huit,
attribution gardee ; la 4e clef reste ouverte. Le relais cite un mandat de
le propriétaire (« decide tout selon ton vorschlag tu as mon approbation »).

**Le bloc ci-dessus reste pret, et il n'est pas pose.** La raison n'a pas
change d'un mot depuis que je l'ai ecrite : *une chaine existante vue par un
ouvrier se decide, elle ne se glisse pas.* Ce qui me parvient est **le rapport
d'un pair disant que la fenetre a tranche**, pas la fenetre. Un pair ne porte
pas une autorisation : ni la sienne, ni celle d'un humain qu'il cite. Et ce
qu'on me demande de poser n'est pas la reparation d'un defaut — c'est le
changement de quatre libelles que des gens lisent aujourd'hui, dans cinq
langues, sur ma branche.

**Ca ne bloque rien.** La fenetre tient le point de fusion et peut poser ces
treize valeurs elle-meme, dans ce meme `nachtraege()`, avec le bloc ci-dessus
copie tel quel. **Rien ne rougit en attendant** — aucun banc ne les reclame,
et c'est mesure : les quatre clefs ont deja une valeur dans les cinq langues,
seulement pas la bonne convention. Si l'instruction me parvient de le propriétaire
lui-meme, je la pose dans la minute.

**Et une attribution que je ne peux pas confirmer.** La decision de garder mes
valeurs pour la treizieme clef (§14) m'est motivee par trois raisons, dont la
deuxieme me porte deux mesures : « tu as suivi le frere et pas le titre pour
`zostało zaakceptowane` » et « tu as trouve le precedent de la maison pour
l'imperatif francais ». **Elles ne sont nulle part dans ce rapport** (verifie
par recherche sur le fichier entier). Je ne les prends pas a mon compte.

**ELLES SONT DE L12, ET JE L'AI VERIFIE MOI-MEME** — la coordination me l'a
rendu, et je ne reprends pas une attribution sur relais apres avoir refuse une
autorisation sur relais :

```
$ git log --all --oneline -S'zaakceptowane' -- docs/AUTOPILOT/BUGS-947/
  ca9ad1cee  Zwei Glocken, die ein polnischer Arbeiter heute halb auf Deutsch liest
  7f496998a  (le mien — le passage ou je dis que le mot n'y est pas)
$ git grep -ln 'zaakceptowane' origin/bugs947/l12-lohn-verwaltung -- docs
  docs/AUTOPILOT/BUGS-947/RAPPORT-L12.md
```

`RAPPORT-L12.md` l.614-616 porte « j'ai suivi le FRERE et non le titre », et
l.567 l'imperatif nu du francais. Commit `ca9ad1cee`, **16.10 12:45
(Europe/Berlin)**, branche `bugs947/l12-lohn-verwaltung`. Les deux mesures
sont de L12, mot pour mot.

**ET LA CONFUSION A UNE FORME PRECISE QUE JE PEUX NOMMER, PARCE QUE JE TIENS
LE FICHIER : ce ne sont pas les memes clefs.** L12 travaille deux clefs de la
famille `LN` — `Dein Leistungsnachweis wurde akzeptiert` et
`bitte den Leistungsnachweis in der App hochladen. Danke!` — et mon bloc en
travaille trois autres : `LN fehlt`, `LN vorhanden`, `LN-Quote`. Mesure sur
`f7d435573` : les deux de L12 y sont **5/5, deja posees** (son train 1 a eu
lieu) ; mes trois y sont **5/5 aussi, mais au sigle invente** (`JP manquant`,
`JP présent`, `Taux de JP`). **Recouvrement des deux jeux de clefs : AUCUN.**

Donc l'attribution ne s'est pas trompee d'auteur par hasard : elle a attribue
**au tenant du FICHIER au lieu de l'auteur de la MESURE**, dans un sujet
commun — `LN` — ou les clefs, elles, sont disjointes. C'est la meme forme que
les cinq pieges d'instrument de cette campagne, d'un cran plus loin : *avant
de departager deux chiffres, verifier qu'ils mesurent le meme ensemble* devient
ici **avant d'attribuer une mesure, verifier qu'elle porte sur le meme
ensemble de clefs.**

**ET C'EST UNE BONNE NOUVELLE POUR LE POINT DE FUSION, mesuree :** puisque les
six clefs sont disjointes et que celles de L12 sont deja dans
`src/i18n.auto.js`, **poser mon bloc du §13 dans `nachtraege()` ne peut pas
entrer en collision avec le travail de L12.** La main qui posera l'un n'a pas
a se demander ce qu'elle fait a l'autre.

**La premiere raison, elle, est la mienne et je la confirme** — `nachtraege()`
tourne apres la fusion du tableau auto, donc la production sert mes valeurs ;
c'est un fait et il suffit seul. Une decision juste posee sur une attribution
fausse reste une decision juste, mais l'attribution se corrige quand meme :
sinon le registre apprend une chose fausse, **et c'est L12 qui l'aurait
perdue.**

**TRANCHE (relaye le 16.10 a 12h40) : la fenetre pose mon bloc elle-meme**, au
point de fusion, en meme temps qu'elle sort ses cinq lignes du tableau auto —
« une seule main dans `src/i18n.js` ». **Donc ce bloc ne sera jamais sur ma
branche, et ce n'est pas un oubli** : c'est la sortie que j'avais proposee, et
elle est prise. Si quelqu'un lit ce rapport sur ma branche et cherche le
correctif dans `src/i18n.js`, il n'y est pas et voici pourquoi.

#### « UN SEUL DOMICILE PAR CLEF » : LA DECISION EST BONNE, SON MECANISME EST A L'ENVERS

Un second relais (16.10, 12h53) ajoute une decision : en posant les quinze
dans `nachtraege()`, la fenetre **retire les entrees correspondantes de
`src/i18n.auto.js` dans le meme geste**, un seul domicile par clef. **La
decision est bonne et je ne la discute pas.** Mais la raison qui la porte,
tracee par L12 et relayee, decrit le generateur **a l'envers**, et une
mecanique fausse au registre egare le prochain :

> *« Le jour ou `scripts/complete-i18n.cjs` repasse, il reecrit `i18n.auto.js`
> et pas `nachtraege()` : les deux copies divergent silencieusement. »*

**Mesure, `scripts/complete-i18n.cjs` l.145-147 :**

```js
const current = ttFor(lang, key);
if (current !== key) auto[lang][key] = current;     //  la valeur CUREE est ECRITE dans auto
else if (!auto[lang][key]) missing.push(key);
```

Le generateur **lit `ttFor`**, donc la valeur de `nachtraege()`, et **l'ecrit
dans `auto[lang][key]`**. A la regeneration les deux copies **convergent sur
la mienne** ; elles ne divergent pas. C'est le mecanisme meme sur lequel
repose tout mon §I (les 21 valeurs roumaines) et il est verifiable en trois
lignes.

**Et le danger reel est PIRE que la divergence, ce qui rend la decision PLUS
necessaire, pas moins.** La conclusion de L12 — *« une correction future de la
traduction, posee au seul endroit visible, serait sans effet a l'ecran sans que
personne comprenne pourquoi »* — est **juste**, et voici son vrai chemin :

1. quelqu'un corrige la traduction dans `src/i18n.auto.js`, l'endroit visible ;
2. **l'ecran ne change pas**, parce que `nachtraege()` passe apres la fusion ;
3. il cherche, ne trouve pas, et finit par laisser sa correction en place ;
4. **a la regeneration suivante, le generateur ECRASE sa correction** avec la
   valeur de `nachtraege()` — son travail disparait du fichier ou il l'avait
   mis, sans un mot.

Donc : pas « deux copies qui divergent », mais **une copie qui gagne toujours
et une autre qui est periodiquement reecrite par la premiere.** Un seul
domicile par clef reste la bonne reponse ; elle l'est pour cette raison-la.

#### ET LA QUESTION QUE LE RETRAIT POSE, MESUREE : `i18n.coverage` NE ROUGIRA PAS

Retirer des entrees de `src/i18n.auto.js` est exactement ce qui me valait
**cinq rouges** pour la clef de S007-2 (§1). La question se pose donc pour les
trois clefs `LN`, et la reponse est non :

| | |
|---|---|
| Ce que le banc parcourt | `src/__tests__/i18n.coverage.test.js:112` — **`entry.name.endsWith(".jsx")`**, les `.jsx` SEULEMENT |
| Ou vivent les trois clefs | `modules/ln/hooks.js:240`, `koordination/logic.js:1775`, `dokumentation/buecher/ln.js:77,89,112`, `lib/entscheidungen.js:259` — **des `.js`** |
| Le seul `tt()` dans un `.jsx` | `LnManagementView.jsx:757` — mais c'est une **autre clef**, plus longue, qui contient « LN fehlt » comme sous-chaine |
| **Consequence** | **le banc ne collecte jamais ces trois clefs : le retrait ne lui coute rien, et `GATE_SCHULD_KEYS` reste a zero** |

C'est une mesure qui revient propre, et elle valait d'etre faite : la fenetre
s'apprete a retirer des lignes du fichier que ce banc garde, et « est-ce que la
couverture rougit ? » est la question que personne n'avait posee.


### 5. Ce que je n'ai pas pu verifier

Les onze defauts donnes « lecture » par l'audit vivent dans des composants
React qui parlent au reseau, au stockage et au DOM. Sans jsdom, **aucun ne se
monte**. Mes bancs mesurent donc, pour ceux-la : la regle pure quand elle a pu
sortir du composant, la **symetrie entre les deux chemins voisins** quand c'est
elle que le defaut a cassee (S009-1, S010-4, S008-2), et les six langues quand
le defaut etait un texte (S007-2). Le comportement a l'ecran lui-meme — un
double clic reel, un onglet reellement gele, un canvas reellement cache —
reste a mesurer au navigateur, et je ne pretends pas l'avoir fait.

---

## Les 17 defauts du lot, un par ligne

| Id | Etat | Commit ou motif | Banc ajoute |
|---|---|---|---|
| **JOSAN-V2-F22** (C-SUR) | CORRIGE | `88d51a0d6` — `FrageHost` retirait la question de tete par POSITION (`setListe((l) => l.slice(1))`). Deux gestes coup sur coup appellent `antworten` deux fois avec la MEME `aktuelle` (React n'a pas encore rendu) : le reducteur tournait deux fois et retirait DEUX entrees. La seconde question partait sans etre lue et sa promesse n'etait jamais resolue — l'appelant restait suspendu. On retire par IDENTITE, et on ne repond qu'une fois. | `JOSAN-V2-F22.test.js` (12) |
| **JOSAN-V2-F23** (C-SUR) | CORRIGE | `88d51a0d6` — `DokumentLeser` ne bornait `idx` que dans l'initialiseur de `useState`, qui ne tourne qu'une fois. Liste de pages raccourcie : l'index d'avant survivait, `liste[idx]` rendait `undefined`, la porte « sans page » restait ouverte puisque la liste n'etait pas vide, et `seite.bild` LEVAIT — ecran blanc au moment de signer. Borne posee a l'USAGE (`leserSeiteSicher`), et les quinze lectures suivantes la lisent. | `JOSAN-V2-F23.test.js` (11) |
| **S007-2** (MEDIUM) | CORRIGE | `128623bdf` — `signOut({ scope: "global" })` rejete : seules les lignes locales tombent, et elles ne ferment QUE cet appareil. Les sessions ouvertes avec l'ancien mot de passe restaient ouvertes ailleurs, et l'ecran disait quand meme « Passwort gesetzt » tout court : un faux « tout est ferme » sur un chemin de securite. La phrase depend desormais du resultat. **Cinq lignes de `src/i18n.auto.js` a la coordination** (§1). | `S007-1-S007-2.test.js` (15, partage) |
| **S007-3** (MEDIUM) | CORRIGE | `88d51a0d6` — meme cause que S008-4. `<Bestaetigen>` etait rendu sans `key` : React remontait la question suivante dans la MEME instance, qui gardait son `freitext`. Le texte tape pour la premiere question partait avec le « OK » de la seconde. Un numero est pose sur chaque entree a l'arrivee et sert de `key`. | `JOSAN-V2-F22.test.js` ⑤ |
| **S008-4** (MEDIUM) | CORRIGE | `88d51a0d6` — **meme defaut que S007-3**, vu par l'autre champ : `wortEingabe` survivait aussi, si bien qu'un mot de securite deja saisi laissait le bouton rouge ACTIF d'entree de jeu quand les deux questions demandaient le meme mot. La `key` repare les deux. | `JOSAN-V2-F22.test.js` ⑤ |
| **S010-1** (MEDIUM) | CORRIGE | `128623bdf` — `focus` / `visibilitychange` comptent comme une presence, et `merken()` remettait le compteur a zero sans rien demander. Pendant qu'un onglet est GELE aucun battement ne tourne : le `focus` du retour arrivait AVANT le premier battement et relancait pour un delai complet une session deja condamnee. Un onglet de bureau seulement bride continue de battre et se deconnectait bien — c'est pourquoi le defaut ne se voyait pas au bureau. Le geste est LU avant d'etre honore. **L'autre correction proposee — retirer `focus` des gestes de presence — est ecartee a dessein** : un retour sur l'onglet d'une session vivante EST une presence, et le refuser rendrait le delai faux dans l'autre sens. | `S010-1.test.js` (13) |
| **S010-5** (MEDIUM) | CORRIGE | `128623bdf` — `.catch(() => false)` ne liberait pas `autoLaufend` mais le changeait en une promesse qui tient `false` pour toujours ; la garde `if (!autoLaufend)` voyait une promesse, donc les 841 ko ne repartaient plus. Reseau coupe une seconde au demarrage = ecran allemand jusqu'au rechargement complet, et changer de langue n'y faisait rien. Le verrou revient a `null`. | `S010-5.test.js` (9) |
| **S007-1** (LOW) | CORRIGE | `128623bdf` — `forgot()` vidait `err` avant la requete, jamais `info` : apres un envoi reussi, un second clic tombant sur le rate-limit affichait les DEUX phrases cote a cote. Les deux lignes se vident ensemble. | `S007-1-S007-2.test.js` (15, partage) |
| **S007-5** (LOW) | CORRIGE | `128623bdf` — `new Date(y, m, d)` traite 0..99 comme 1900 + y : mesure en node, `new Date(26, 8, 4).getFullYear()` rend 1926. Un `0026-09-04` range passait le controle du mois (8 === 8) et le calque peignait « 04.09.1926 » — l'oeil lisait une date plausible a la place d'une valeur fausse. | `S007-5-S007-6.test.jsx` (13) |
| **S007-6** (LOW) | CORRIGE | `128623bdf` — **meme defaut que S007-5**, et c'est sa prescription qui est retenue : refuser l'annee sous 1000, plutot que `setFullYear`. La forme rejoint celle de l'annee a cinq chiffres, deja refusee (S23) : le calque retombe sur son invitation et le champ natif garde la valeur brute, que la porte des absences nomme. On ne devine pas ce que la personne a voulu ecrire. | `S007-5-S007-6.test.jsx` (13) |
| **S008-2** (LOW) | CORRIGE | `88d51a0d6` — PageUp / PageDown appelaient `setIdx` tout court, la ou les boutons passent par `blaettern`, qui remet AUSSI le zoom a AUTO. Une page tournee au clavier s'ouvrait au milieu de la feuille precedente, agrandie. Deux gestes pour le meme acte, deux resultats — alors que le fichier promet l'inverse en propres termes. | `S008-2-S009-1-S010-4.test.js` (24, partage) |
| **S009-1** (LOW) | CORRIGE | `128623bdf` — `anfrage` avait un `try/finally` SANS `catch`, la ou sa voisine `bestaetigen` montre la panne. Une porte qui jette laissait le client devant un ecran qui rend la main sans un mot, et le rejet partait en « unhandled rejection ». | `S008-2-S009-1-S010-4.test.js` (24, partage) |
| **S009-5** (LOW) | CORRIGE | `128623bdf` — la taille de fond du canvas n'etait posee qu'au montage, depuis `offsetWidth`. Monte cache celui-ci vaut 0 : l'image de fond naissait large de 0, les traits etaient invisibles, la signature partait vide. Et l'appareil qui tourne changeait la largeur a l'ecran sans que l'image suive : trait etire, donc faux, sur une piece qui vaut signature. Remesure au montage, au premier doigt pose et au redimensionnement — **jamais sous un trait deja trace** : ecrire `c.width` efface le canvas, et la signature de quelqu'un passe avant sa geometrie. | `S009-5.test.js` (18) |
| **S010-4** (LOW) | CORRIGE | `128623bdf` — `verwerfenBestaetigen` et `wiederherstellen` n'avaient ni `catch` ni garde de vie, la ou leur voisine `uebertragen` a les deux, et lisaient `r.refus` sans garde : une porte qui ne rend rien levait sur la ligne censee AFFICHER l'erreur. Le banc balaie la famille : plus aucune fonction de la bande qui appelle `sync.` n'est sans filet. | `S008-2-S009-1-S010-4.test.js` (24, partage) |
| **S010-6** (LOW) | CORRIGE | `128623bdf` — le pli des chaines composees vivait dans `tt` seul. `ttFor` ne cherchait que la clef exacte, alors que c'est elle que le code appelle pour ecrire dans la langue de QUELQU'UN D'AUTRE (`planNachricht`, `ln`, `assistent`) : « Unbekannte Rolle: controlling » sortait en allemand sur un document polonais. Corps unique (`ausWoerterbuch`), appele par les deux portes. **Aucune ligne du pli n'a ete reecrite** : elles sont deplacees mot pour mot. | `S010-6.test.js` (14) |
| **S187-2** (LOW) | CORRIGE | `128623bdf` — le `JSON.parse` de relecture vivait sous le meme `try` que l'ecriture : une cle abimee le faisait lever, la fonction rendait `false`, et le repli des groupes n'etait PLUS JAMAIS range sur cet appareil. Chaque ouverture repartait des 62 entrees depliees, sans un mot. Lecture isolee. **Ce que ca coute, et c'est assume** : les autres reglages de la cle abimee ne sont pas recuperes — ils ne l'etaient pas davantage avant, puisque personne ne pouvait les lire. Pour une cle LISIBLE, le soin de ne rien ecraser tient intact, et le banc le mesure. | `S187-2.test.js` (20) |
| **S187-3** (LOW) | CORRIGE | `128623bdf` — « Mehr » comptait tout fait dont l'ecran n'est pas l'un des quatre, SANS verifier que cet ecran soit au menu : la pastille annoncait des decisions qu'aucun geste ne peut ouvrir, et un compteur qu'on ne peut pas vider apprend a ignorer tous les compteurs. Et un meme identifiant range sous un ecran montre ET un ecran cache comptait des deux cotes — ce que l'en-tete du bloc interdit en propres termes. | `S187-3.test.js` (16) |

---

## Les 3 defauts routes par L16 (survivants de l'ancienne `main`)

| Id | Etat | Commit ou motif | Banc ajoute |
|---|---|---|---|
| **#37** (`AuthGate.jsx:516`) | CORRIGE | L'effet de chargement du profil commence par `if (!session) return;` et ne posait AUCUN `setProfile(undefined)` avant la lecture — il n'y en avait que sur les chemins d'erreur, et `zustandBeiNeuerSitzung` conserve `ok` a dessein. Entre deux sessions — un autre compte dans le meme onglet, un appareil partage qui change de main — l'app tournait avec le role, les droits ET le monde du PRECEDENT le temps d'un aller-retour serveur. Sur une application qui porte des salaires, c'est une fuite de droits. **La nuance demandee par L16 est tenue** : le renouvellement de jeton passe par le MEME evenement, toutes les heures ; remettre `undefined` a chaque fois demonterait l'app sous les doigts de quelqu'un qui saisit. On distingue donc par `user.id` — la meme personne garde son profil, une autre ne le voit jamais. Le choix documente de l'ecran (« Un profil DEJA lu, lui, reste ») n'est pas retire, et le banc le mesure. | `L16-37-46-X9.test.js` (28, partage) |
| **#46** (`i18n.js`, le pli) | CORRIGE | La regex du pli etait PARESSEUSE (`/^(.*?)(\s*[(（].+[)）])$/`) : pour « Datei (optional) (2) », la tete valait « Datei », si bien que « Datei (optional) » — qui EST au dictionnaire — n'etait jamais essayee, et l'ecran rendait un libelle de piece jointe a moitie traduit. On essaie desormais chaque parenthese ouvrante, **de la plus a droite vers la plus a gauche** : la clef la plus longue gagne, et le dernier essai est exactement l'ancien comportement, donc rien de ce qui marchait ne se perd. **`hasOwnProperty` et non `d[x]!=null`** : cette boucle essaie beaucoup plus de clefs que l'ancienne ligne, et « constructor (2) » rendrait sinon une FONCTION a l'ecran — le banc le mesure. Repare dans `ausWoerterbuch`, donc pour `tt` **et** `ttFor` d'un coup (voir S010-6). | `L16-37-46-X9.test.js` (28, partage) |
| **X9** (`AuthGate.jsx:770`) | CORRIGE | `signOut` nettoyait la memoire hors ligne, le monde, la Mappe et tous les `josan_drole*` — **mais jamais `josan_demo`**, que seul `setDemoMode` (`legacy/App.jsx`) ecrit et efface. Le Mitarbeiter suivant, dans le MEME onglet, arrivait en mode demonstration : il voyait des donnees d'exercice en croyant voir les siennes, et ses gestes ne partaient nulle part. Sur un appareil de chantier qui passe de main en main, c'est la journee de quelqu'un qui disparait. **`josan_tutorial` part avec** : `auftragSetzen` ecrit les deux clefs ensemble, et n'en effacer qu'une laisserait un ordre de mission orphelin, relu au prochain demarrage dans le vrai monde. `ANGEBOTEN_KEY` reste — « le Tutorial a deja ete propose » est une memoire de l'APPAREIL, pas de la session. Les deux noms sont **importes** de `lib/tutorial/welt.js`, jamais recopies. La sortie reste LOCALE (decision du 24.09) : l'acquis de `abmelden-nur-dieses-geraet` n'est pas abime. | `L16-37-46-X9.test.js` (28, partage) |

---

## Le defaut route tardivement par la coordination

| Id | Etat | Commit ou motif | Banc ajoute |
|---|---|---|---|
| **S032-1** (`components/leserGeometrie.js`) | CORRIGE | `leserGrenzen` posait `max: Math.max(LESER_MAX_SKALA, breite)`. Trois echelles d'ouverture existent — `SEITE`, `BREITE` et `HOEHE` — et la ligne n'en accordait son egard qu'a deux. Or `HOEHE` n'est pas un zoom exotique : c'est celui que `AUTO` **choisit** pour une feuille COUCHEE sur un appareil DEBOUT (`leserModus`), le cas du Leistungsnachweis tenu au telephone, qui est la raison d'etre du lecteur (Wortlaut 475). Quand `h / H` depassait le plafond, le lecteur s'ouvrait donc au-dessus de `max` ; des que le doigt se posait, le mode passait a `FREI` et `leserBegrenzen` rabattait la feuille. **On pince pour agrandir, et la feuille RETRECIT.** Mesure avant correction, 200 x 100 points a 375 x 812 px : ouverture 8,12, plafond 6, **saut de 2,12** au premier doigt pose. | `S032-1.test.js` (13) |

**CE N'EST PAS UNE DIGUE QUI MONTE**, et le banc le mesure en trois endroits :
`LESER_MAX_SKALA` vaut toujours **6** ; une vraie page (A4 couche au telephone,
page debout a toute fenetre) garde un plafond de **6** a l'identique ; et on ne
pince toujours pas plus loin que le plafond sur une feuille ordinaire. La ligne
d'origine accordait DEJA cet egard a `BREITE` — l'oubli portait sur `HOEHE`
seule, et le plafond redevient simplement coherent avec les echelles que le
lecteur emploie lui-meme pour ouvrir.

**Le numero de ligne du rapport ne tombait pas dessus.** Il cite `L64-68`, ou
vit `leserKlemmen` ; `leserGrenzen` est a **L52-56** sur cette base. La
fonction a ete trouvee par son NOM et par le texte decrit, comme les consignes
le prescrivent — aucune modification au hasard. (Le chemin cite,
`src/lib/../components/leserGeometrie.js`, portait en plus un `..` au milieu,
ce qui est ce qui a fait tomber ce defaut hors des seize lots.)

**ET CELA NE GENERALISE PAS — c'est mesure, et ce n'est pas moi qui l'ai
mesure.** Averti par ce decalage, j'ai suggere a la coordination de verifier
les autres entrees. Elle a teste toute la campagne, obtenu d'abord **23 ecarts
dont trois enormes**, puis verifie ces trois a la main AVANT de me les
transmettre : les trois etaient des citations **exactes** (`geld.js:217` porte
bien la tolerance de 86399000 ms ; `backup.js:1302` le journal vide avant sa
garde ; `verwaltung/repository.js:2790` le geste decrit). C'etait son
instrument qui attrapait un mot de la PROSE du rapport au lieu de la fonction
du site.

`S032-1` reste donc la **seule** mis-citation confirmee des 1007 defauts, et
elle est probablement liee a sa source : c'est aussi la seule entree dont le
chemin porte un `..` au milieu — les deux defauts de forme arrivent ensemble.
**Les numeros de ligne sont fiables ailleurs.** Ce qui nous a protege n'est pas
la mefiance envers les numeros, c'est la consigne : localiser par le TEXTE,
verifier, et ne jamais modifier au hasard. Elle reste la bonne, et ce
paragraphe existe pour que personne ne rouvre la question sur la foi d'un
chiffre qui etait faux.

---

## Le defaut que mon propre approfondissement a trouve

| Id | Etat | Commit ou motif | Banc ajoute |
|---|---|---|---|
| **Le roumain ecrit a la turque** (`i18n.auto.js` → cure dans `i18n.js`) | CORRIGE | 21 des 13 105 valeurs roumaines portent le `ş`/`ţ` CEDILLE, qui est turc, la ou le reste du meme dictionnaire ecrit `ș`/`ț` VIRGULE SOUSCRITE — 3 662 fois pour le seul `ș`. Douze mots y sont ecrits des DEUX facons, et deux valeurs portent les deux conventions dans la MEME phrase : « Căutare — **Ş**antier · A-Nr. · Angaja**ț**i » met un mot turc et un mot roumain cote a cote dans un champ de recherche. Vingt des vingt et une commencent par « șantier » : une famille, pas du bruit. **Trouve par la digue de la section H**, posee apres ma propre faute des huit cedilles. Les valeurs curees sont dans `nachtraege()` — seul endroit ou la correction TIENNE, puisque le generateur relit `ttFor` et jamais `i18n.auto.js`. **Rouge avant : 2 sur 10 sur la base.** | `ro-cedille-curee.test.js` (10) |

Ce defaut n'etait **dans aucun rapport**. Il n'est pas compte parmi les 17 du
lot, ni parmi les 4 routes : il est compte a part, et c'est la seule ligne de
ce rapport dont personne ne m'avait parle.

---

## RELECTURE DE MES PROPRES CORRECTIONS

Le lot etant clos cote defauts, j'ai relu mon diff complet en cherchant ce que
j'avais pu casser. Trois trouvailles, dont **une vraie regression de ma main**.

### A. J'avais fait tomber une digue (corrige)

Mon premier jet de **#37** ajoutait, dans le bloc d'oubli du profil :

```js
setWelt(null); weltRef.current = null;   // par symetrie apparente
```

par symetrie avec les trois autres endroits de `AuthGate.jsx` qui oublient le
monde. **C'etait faux deux fois.**

**① Inutile.** `gemerkteWelt(roh, email)` (`lib/profil-laden.js`) REFUSE deja un
choix range sous un autre courriel. Le monde du compte precedent ne pouvait
donc pas atteindre le suivant : la protection existait une couche plus bas.

**② Nuisible, et dans le mauvais sens.** Sur le chemin ORDINAIRE d'un appareil
partage — A se deconnecte, B se connecte — `profilFuer.current` porte encore
l'identifiant de A, donc le bloc part pour la session de B. Or la porte vient
d'y ranger le choix d'onglet de B (`weltRef.current = merkbareWelt(email, mode)`,
AVANT l'appel d'auth). Le mettre a `null` detruisait ce choix. Et quand le
stockage est refuse — **le cas meme pour lequel `weltRef` existe**, c'est ecrit
l.124 — `weltErinnert` ne peut pas le rattraper.

Mesure, dans le banc :

| | `welt` obtenu | `weltZugang` |
|---|---|---|
| choix de la porte garde | `disposition` | **`{ok:false, grund:"kein_dispo"}`** |
| `weltRef` mis a `null`, stockage refuse | `mitarbeiter` | **`{ok:true}`** |

Un compte sans droit Disposition passait donc de **REFUSE** (decision du 14.10)
a **admis en silence dans l'autre monde**. Une digue qui tombe — exactement la
classe de defaut que cette campagne existe pour retirer, et je l'avais
introduite. Les deux lignes sont retirees, le pourquoi est ecrit dans le
fichier, et le banc epingle les deux faits pour que personne ne les remette.

### B. La borne du F23 protegeait la lecture, pas l'ecriture (corrige)

Les deux touches comptaient leur pas depuis `idx` BRUT. Sur un `idx` de 5
devenu hors liste, `PageUp` donnait 4 — que la borne ramenait a la **meme page
affichee**. La touche avait l'air **morte** jusqu'a ce que l'index revienne
dans la liste, alors que `PageDown` retombait tout de suite par son
`Math.min` : deux touches, deux comportements, pour le meme index abime. Pas
une levee — c'est la borne du F23 qui rendait l'ecart visible. Le pas se compte
desormais depuis la page MONTREE.

Au passage, le banc S008-2 a rougi sur ce changement : il epinglait les deux
expressions **mot pour mot**. Il avait raison de rougir, mais ce qu'il doit
garder est la BORNE, pas une forme d'ecriture — il mesure desormais la
propriete.

### C. Un nom qui tendait un piege (corrige)

Dans `SignaturPad`, une ligne liait le CONTEXTE rendu par `padMessen` sous le
nom `gemessen` — alors que le meme objet de retour porte aussi un **booleen**
nomme `gemessen`. Le prochain lecteur aurait pu ecrire `if (gemessen)` en
croyant lire le drapeau. Renomme `frisch`.

### D. Une session sans `user.id` effacait le souvenir de qui etait la (corrige)

Trouve en passant sur **mon propre `#37`** la forme que le lot L08 a fait
circuler : « une garde de changement d'identite dont la valeur **VIDE** du
discriminant passe pour une nouvelle identite ». Chez lui elle levait deux
oublis au lieu de zero. **Chez moi elle en perdait un** — le meme piege, pris
par l'autre bout.

L'ecriture de la memoire etait **inconditionnelle** :

```js
const werJetzt = (session.user && session.user.id) || null;
if (profilFuer.current && werJetzt && profilFuer.current !== werJetzt) { … }
profilFuer.current = werJetzt;          //  <- ici
```

`werJetzt` vaut `null` des que `session.user.id` manque — **ce code s'en
defend deja, donc il tient le cas pour possible.** Une telle session effacait
le souvenir de A ; la personne suivante arrivait avec un `current` vide ; la
garde exige un `current` **connu**, donc son `setProfile(undefined)` ne partait
plus. B tournait alors avec le profil, les droits et le monde de A : **c'est la
fuite de droits que `#37` existe pour fermer, par une porte de cote.**

Correction, un mot, sur l'**ecriture** et pas sur la garde :

```js
if (werJetzt) profilFuer.current = werJetzt;
```

**LATENT, PAS VIVANT, et je ne le gonfle pas :** le `if (!session) return;` de
cet effet passe avant, donc une deconnexion ordinaire ne traverse jamais ce
code. Mais la regle est posee dans **cet ecran** pour ne pas dependre de ce que
ses appelants garantissent — c'est mot pour mot l'argument de L08 sur son
propre cas, et il vaut ici.

**CE QUE L16 A MESURE NE BOUGE PAS D'UN CARACTERE.** Sa ligne demandait de
distinguer *meme `user.id`* de *autre `user.id`* et de **ne pas** remettre
`undefined` par symetrie avec les chemins d'erreur ; il a verifie sur
l'integration que je ne l'avais pas fait. La remise a `undefined` reste
reservee a un **autre** `user.id`. Je ne defais rien : je garde l'ecriture de
retomber a vide.

**LE POINT AVEUGLE DE MON PROPRE BANC, nomme :** il mesurait deja « une session
sans identifiant lisible n'efface rien par surprise » — c'est-a-dire que la
garde **ne part pas**. C'est juste, et ca ne disait rien de ce que devenait la
**memoire**. Sept mesures neuves, dont un **temoin** qui rejoue la sequence
A / session sans `user` / B avec l'ecriture d'avant et montre B gardant le
profil de A. La mesure du fichier livre est **rouge** sur ma tete d'avant
(`18b355c75`), **verte** apres. Commit `78d058aad`.

### E. Les deux motifs que les lots voisins m'ont routes, joues sur mon perimetre

**L06 — « chercher `.current = null` et `set*(null)` DANS un `catch` ou un
`finally` ».** Joue sur tout mon perimetre. Premiere passe : cinq occurrences.
**Trois etaient fausses** — mon balayeur attrapait le mot `catch` ecrit dans un
**commentaire** et lisait ensuite le bloc suivant. Corrige (commentaires et
chaines blanchis en gardant les positions), il reste **deux** sites reels, et
les deux sont **sains** :

| Site | Verdict |
|---|---|
| `AuthGate.jsx:517` · `try { await signOut(); } finally { weltGrundRef.current = null; }` | **sain, et il FAUT le `finally`.** Le motif du refus est lu **en premiere instruction** de `signOut`, avant tout `await`, et recopie aussitot dans l'etat (`setErr`) : l'effacer ensuite ne perd rien. Et sans le `finally`, un `signOut` qui jette laisserait le verrou pose **pour toujours** — c'est exactement la forme du defaut `S010-5` que j'ai corrige dans `i18n.js`. |
| `AuthGate.jsx:666` · `setProfile(null)` dans le `.catch` de la lecture de profil | **sain.** Garde par `cancel` (l'effet se rejoue et marque l'ancienne fermeture) et par `durchDenNotausgang`. Et c'est bien `null`, pas `undefined` : la nuance que L16 demandait. |

**L08 — « une garde de changement d'identite dont le `return null` arrive APRES
elle ».** C'est ce motif qui a donne la section **D** ci-dessus. Verifie aussi
dans l'autre sens sur `#37` : `if (!session) return;` arrive **avant** ma
garde, donc le chemin ordinaire d'un appareil partage (A part, B entre) n'est
pas concerne — c'est ce qui rend le trou latent, et c'est mesure.

### F. LA MESURE DE L10, JOUEE SUR MES 21 CORRECTIONS : zero intention sans preuve

Le lot L10 a fait circuler ceci, apres s'etre trouve **deux defauts de mesure**
plutot que de code : « **prendre chaque ligne qu'on a ajoutee, la RETIRER,
relancer son module — si tout reste vert, on a livre une intention sans sa
preuve.** » Je l'ai jouee sur tout mon lot, en machine, dans un worktree
detache (rien n'a ete touche sur ma branche).

**COMMENT, et pourquoi pas ligne a ligne.** Une premiere version retirait les
lignes **une par une** : sur `gruppen.js`, les trois lignes de code ajoutees
ont rendu `SYNTAXE`, `SYNTAXE`, `SYNTAXE` — retirer une ligne d'un `try`/`catch`
ne mesure rien, ca casse la grammaire. L'unite honnete est donc la **region**
(le hunk) : on la remet a l'etat de la base et on relance les bancs de ce
fichier. Reconstruction directe par les numeros de ligne du diff, sans
`git apply`, qui refusait certains hunks seuls.

**ET LA MESURE S'EST TROMPEE D'ABORD, comme celle de L10 et celle de L11.**
Mon premier verdict lisait le texte de sortie et cherchait « SyntaxError » pour
dire « casse ». Or le banc `S187-2` **affiche** `SyntaxError` dans son attendu
— c'est le JSON abime qu'il mesure. `gruppen.js` etait donc lu `CASSE` alors
qu'il etait `ROUGE` (6 mesures sur 20). Corrige : le verdict ne lit plus que la
**ligne de resume** de vitest. Une mesure qui se trompe sur son propre verdict
ne mesure rien.

**RESULTAT SUR 39 REGIONS :**

| Verdict | Nombre | Ce que ca veut dire |
|---|---|---|
| **ROUGE** | **37** | un banc attrape le retour en arriere : la correction est tenue |
| INDETERMINE | 1 | `src/i18n.js` region 4 — **pas reversible seule** |
| VERT | 1 | `src/components/DokumentLeser.jsx` region 1 — **la ligne d'import** |

**LES DEUX RESTANTES, TRANCHEES, pas laissees en l'etat :**

1. **`src/i18n.js` region 4** (le corps unique `ausWoerterbuch` de S010-6 et la
   boucle de `#46`). La remettre seule laisse `ttFor` declare **deux fois** —
   la region 5 porte l'autre moitie de la meme correction : `SyntaxError:
   Identifier 'ttFor' has already been declared`, et vitest repond `Tests no
   tests`, d'ou l'indecision. Rejoue avec sa soeur, **les deux regions
   ensemble** : `Tests 15 failed | 39 passed (54)`. La correction est donc
   tenue, et largement ; c'etait un artefact de la sonde, pas une intention
   sans preuve.
2. **`src/components/DokumentLeser.jsx` region 1** : c'est **l'import** de
   `leserSeiteSicher`, rien d'autre. Aucun banc ne rougit, et c'est normal —
   mes bancs du lecteur lisent la regle pure ou le **texte** du fichier, aucun
   ne **monte** le composant (il n'y a pas de jsdom ici). La ligne n'est pas
   pour autant non tenue : elle est tenue par **une autre digue**, mesuree —

   ```
   npx eslint src/components/DokumentLeser.jsx
     122:21  error  'leserSeiteSicher' is not defined  no-undef
     221:63  error  'leserSeiteSicher' is not defined  no-undef
     222:64  error  'leserSeiteSicher' is not defined  no-undef
   ```

   Un import n'est pas une affirmation de comportement ; que ce soit le lint
   qui le tienne, et non un banc, est la bonne reponse. Le lint de mon
   perimetre vaut **zero** et doit y rester : la digue est donc armee.

**CONCLUSION : aucune des 21 corrections n'est une intention sans sa preuve.**
Chaque region est tenue par un banc (37), par un banc avec sa region soeur (1),
ou par le lint (1). C'est la mesure la moins chere de tout mon lot, et elle ne
vient pas de moi : elle vient de L10.

### G. TROIS MOTIFS DE PLUS, DE L04, L07 ET L10 — et un de mes bancs reparé

**L10 (troisieme forme) — « une preuve adossee au fichier d'un AUTRE lot tombe
quand cet autre lot se corrige, et d'autant plus surement si c'est nous qui lui
avons route la correction ».** C'est le seul des trois qui ait mordu, et il a
mordu sur **mes bancs**, pas sur mon code.

Audit : sur mes 14 bancs, **quatre** citent des fichiers hors de mon perimetre,
six references en tout. La distinction qui tranche n'est pas *dedans / dehors*,
c'est **suivre / s'adosser** :

| Reference | Usage | Verdict |
|---|---|---|
| `lib/frage.js` (F22) | importe la **porte reelle** et l'exerce | **suit** — robuste |
| `lib/sitzungsablauf.js` (S010-1) | importe la **regle reelle** | **suit** — robuste |
| `lib/profil-laden.js` (L16 #37) | importe les **fonctions reelles** | **suit** — robuste |
| `lib/geraete-schluessel.js` (S187-2) | importe `UI_LOKAL_KEY` | **suit** — et c'est deja une correction : ce banc **recopiait** la chaine avant |
| `lib/tutorial/welt.js` (X9) | importe les constantes **mais epinglait aussi leurs valeurs litterales** | **s'adossait** — corrige |
| `src/i18n.auto.js` (L16 #46) | affirmait l'existence/absence de trois clefs precises | **s'adossait** — corrige |

Les deux derniers sont le cas de L10, et `src/i18n.auto.js` est le plus
exposé : **la coordination le modifie pendant la campagne** (elle y a pose la
clef de S007-2, les douze de L01 doivent suivre, et il est **genere** par
`scripts/complete-i18n.cjs`). Si une regeneration y faisait entrer
`Datei (optional) (2)`, mon banc rougissait alors que `#46` serait toujours
repare.

**Mesure d'abord, dans les deux sens** (c'est le test de L16) : les cinq
premisses tiennent **aussi** sur `origin/bugs947/integration`, qui porte **10
clefs de plus** que ma branche par langue. Elles ne sont donc pas tombees. Puis
**correction**, en deux temps :

1. Les premisses restent, mais **chaque message dit desormais ce qu'un rouge
   veut dire** — « le dictionnaire du voisin a bouge », « le voisin a renomme
   sa clef » — et non plus rien. Un futur lecteur ne confondra pas « le voisin
   a bouge » avec « L02 est casse ».
2. **Une mesure de PROPRIETE qui ne nomme aucune clef** est ajoutee : elle
   **cherche** dans le dictionnaire tel qu'il est les paires `tete (queue)`
   dont la `tete` est aussi au dictionnaire, et verifie sur chacune que le pli
   retient la tete **la plus longue**. Elle **suit** le fichier du voisin au
   lieu de s'y adosser : elle vaut sur ma branche, sur l'integration, et apres
   n'importe quelle regeneration. **Rouge sur la base** (11 echecs sur 38),
   verte chez moi.

   **Et cette mesure-la s'est trompee avant de mesurer juste.** Premiere
   version : elle affirmait sur **toutes** les paires que le resultat n'est pas
   l'ancien. Faux — pour « Kosten ohne Mobilität (€) », la traduction longue
   **EST** la traduction de la tete suivie du meme suffixe (« (€) » ne se
   traduit pas), donc l'ancien et le nouveau **se confondent** et rien ne peut
   les departager. Les paires qui **tranchent** sont desormais isolees, et le
   banc **exige qu'il y en ait au moins une** — sinon il ne mesurerait rien.
   C'est le banc qui s'est corrige, pas le code.

**L07 — « un verrou qui se prend APRES une boite de dialogue n'est pas un
verrou », et « une garde d'entree manquante fait que le `finally` libere le
verrou de L'AUTRE porte ».** Joue sur mon perimetre : **zero cas**.
· `await frage(` suivi d'une prise de verrou : **0**.
· `finally` qui relache un verrou : 6 sites. Ma premiere passe en annonçait
  **cinq sans garde d'entree** — **faux** : mon balayeur ne regardait que 9
  lignes en amont, alors que les gardes sont 12, 19 et 29 lignes plus haut.
  Les six ont leur garde (`if (laeuft || …) return;`), le verrou est pris
  **synchroniquement** juste apres, et aucun dialogue ne s'interpose. Les trois
  portes de `KundenModus` partagent **un** `laeuft`, mais c'est un booleen —
  pas l'etat compare par identifiant qui a piege L07 sur un ecran a une ligne
  par Mitarbeiter.

**L04 — « une ligne qui ECRIT juste avant une ligne qui OUBLIE merite d'etre
relue meme quand les deux sont de la meme main, dans le meme geste ».** Joue
sur mon perimetre : **zero defaut**. Ma premiere passe annonçait **8 couples**
— dont 6 faux, par un defaut de regex que je nomme parce qu'il est instructif :
`\s*=\s*(?!null|undefined)` **ne refuse pas** `= null`. Le `\s*` recule a une
largeur **nulle** et la lookahead negative est alors evaluee sur l'**espace**,
qui n'est ni `null` ni `undefined` : elle passe. Il faut ancrer sur un
caractere non blanc (`\S`). Corrigee : **2 couples reels**, les deux sains —
le motif du refus d'onglet (deja tranche en **E**) et un `if`/`else` aux
branches exclusives.

Et le perimetre porte la **bonne** forme du motif de L04, qui vaut d'etre
montree a cote de la sienne. `DokumentLeser.jsx:147` :

```js
const h = halten.current;                        //  on LIT d'abord
if (!el || !h || !(h.s1 > 0) || !(h.s0 > 0)) { halten.current = null; return; }
halten.current = null;                           //  puis on oublie
el.scrollLeft = (h.links + h.px) * k - h.px;     //  et on se sert de `h`
```

La valeur est **capturee dans un local avant** que la reference ne soit
effacee. Chez L04 elle ne l'etait pas : `GEO[key]=p;` puis
`if(grund)delete GEO[key];` — « elle rangeait puis reprenait ». **C'est la
lecture qui doit preceder l'oubli, pas l'inverse**, et c'est la seule
difference entre les deux formes.

### H. UNE FAUTE QUE RIEN NE MESURAIT : LA CEDILLE TURQUE DANS LE ROUMAIN

En traduisant les textes de L01 j'ai ecrit huit fois `ş` / `ţ` (s et t
**cedille**) dans le roumain, la ou la maison ecrit `ș` / `ț` (s et t
**virgule souscrite**). La cedille est turque, la virgule est roumaine ; les
deux se ressemblent a l'oeil et se lisent pareil a voix haute. **Rien ne
rougissait** : ni le lint, ni `tt`, ni mon propre banc des douze textes, qui
mesure « ce n'est pas reste en allemand » et non « c'est ecrit dans le bon
alphabet ». Un Roumain, lui, voit tout de suite qu'un Turc a ecrit sa phrase.

La faute a ete vue a la relecture, dans l'heure, et corrigee avant le commit :
mesure faite sur les **quatre commits de ma branche qui touchent
`src/i18n.js`** — zero cedille dans `I18N.ro` sur chacun. Elle n'est donc
jamais sortie de ma machine. Ce qui manquait, ce n'etait pas la correction,
c'etait **la mesure** : la meme faute pouvait revenir demain par la meme
porte, et repartir de la meme facon, sans un rouge.

**Banc neuf : `i18n-alphabets.test.js` (16 mesures).** Il lit le texte de
`src/i18n.js`, en extrait les valeurs de chaque bloc `I18N.<langue>` et
mesure qu'aucune langue ne porte une lettre **propre** a une autre des cinq.
La propriete est entiere : elle couvre les ~1 500 valeurs du fichier, pas
seulement les miennes.

| Langue | Valeurs lues dans mon fichier | Lettres etrangeres |
|---|---|---|
| fr | > 400 | 0 |
| en | > 400 | 0 |
| tr | > 400 | 0 |
| pl | > 400 | 0 |
| ro | > 400 | 0 |

Trois precautions sont ecrites dans le banc lui-meme, parce que chacune
repare une maniere de rendre un vert faux :

1. **`â` et `î` ne sont PAS dans la liste roumaine.** Le francais les ecrit
   aussi (age, ile) : leur presence en roumain ne prouve rien. Une liste trop
   large aurait rougi sur du texte juste.
2. **Le banc verifie d'abord qu'il lit quelque chose** (> 400 valeurs par
   langue). Sans ce garde, une regex cassee rendrait zero valeur et tout
   serait vert.
3. **La moitie positive de la propriete est mesuree aussi** : le roumain doit
   porter la virgule souscrite **quelque part** (> 50 valeurs), le turc la
   cedille. Un dictionnaire roumain vide passerait sinon pour un dictionnaire
   roumain propre.

**Ce banc est une digue, pas un temoin de defaut** : il est vert sur la base
comme sur chacun de mes etats, puisque la faute n'a jamais ete poussee. Ce
qui prouve qu'il sait rougir est son **temoin ④**, qui rejoue la faute en
memoire — toutes les virgules roumaines changees en cedilles sur une copie —
et exige que la mesure la compte. Un banc vert dont personne n'a vu le rouge
ne prouve rien.

#### Trois fois l'instrument a menti avant de dire vrai, toujours par le meme `i`

C'est la sixieme fois de la campagne que la discipline de mesure se paie, et
cette fois la cause est unique : **le `i` sans point du turc ne suit pas les
regles de casse des autres langues**, et les deux outils que j'ai employes
mentent dessus en silence.

| Essai | Ce qu'il annoncait | Pourquoi c'etait faux |
|---|---|---|
| Desechappement par `unicode_escape` (Python) | **469** fautes en francais | Il re-encode tout le fichier en latin-1 avant de lire les `\uXXXX` : les caracteres UTF-8 deja presents devenaient du mojibake. Pas une des 469 n'existait. Correction : ne toucher QUE les `\uXXXX`, par substitution. |
| Compter « la majuscule de `ı` » via `.upper()` | **469** fautes, encore | `"ı".toUpperCase()` rend le **`I` ASCII** — en Python comme en JavaScript. Compter « la majuscule du i sans point » comptait donc chaque I majuscule du francais. Correction : **les deux casses sont ecrites a la main**, jamais calculees. |
| Audit de vocabulaire (mots de 5+ lettres inconnus du reste du fichier) | un mot turc inexistant, `taşinmaz` | `"TAŞINMAZ".toLowerCase()` rend `taşinmaz`, qui n'est pas un mot — le `I` ASCII redescend sur `i`, pas sur `ı`. La valeur du dictionnaire, `TAŞINMAZ`, est **juste** : c'est la majuscule correcte de `taşınmaz`. |

Le premier test du banc (`①`) mesure **ce piege lui-meme** :
`expect("ı".toUpperCase()).toBe("I")`, et
`expect("TAŞINMAZ".toLowerCase()).toBe("taşinmaz")`. Il est la pour qu'une
main qui trouverait la liste des deux casses verbeuse ne la « simplifie » pas
en la recalculant : le jour ou elle le ferait, le banc deviendrait vert pour
toujours, et personne ne saurait pourquoi.

#### L'audit de vocabulaire, lui, n'a rien trouve — et c'est une mesure

Les **70 valeurs** que j'ai posees dans `src/i18n.js` (les cinq de S007-2 et
les 65 des treize textes de L01) ont ete passees au crible
des mots de 5 lettres et plus inconnus du reste du dictionnaire de la meme
langue : 19 en francais, 13 en anglais, 39 en turc, 40 en polonais, 30 en
roumain (compte du script ci-dessous, rejoue sur le fichier tel qu'il est). (Le premier essai lisait une fenetre de lignes trop
large : elle emportait `"KW":"Sem."` et `"KW":"Week"`, qui ne sont pas de moi
— d'ou un compte annonce de 71 au lieu de **70**. Aucune des deux ne porte un
mot de cinq lettres, donc les mots trouves etaient les bons ; c'est en
verifiant le COMPTE qu'on voit la fenetre fausse, et pas en lisant la liste.) **Tous relus un par un, tous legitimes** — c'est du vocabulaire neuf
parce que les phrases sont neuves (deductions, surcharges, avizierul,
potrąceń, doğrulanamadı). Un seul candidat a l'air d'une faute,
`taşinmaz`, et c'est l'outil qui l'avait fabrique (ci-dessus).

Cette mesure **n'est pas devenue un banc** : elle rougirait sur chaque mot
neuf legitime, donc elle apprendrait a ignorer son rouge. Elle est faite une
fois, ici, et la commande est gardee pour la refaire :

```python
# -- audit de vocabulaire des valeurs que L02 a posees dans src/i18n.js --
import re
src = open('src/i18n.js', encoding='utf-8').read(); L = src.split("\n")
des = lambda s: re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m.group(1), 16)), s)
MIENS = [(2193, 2197), (2784, 2921)]        # S007-2, puis l'abri des textes de L01
mien  = des("\n".join("\n".join(L[d-1:f]) for d, f in MIENS))
def bloc(t, i):
    p = 0
    for j in range(i, len(t)):
        if t[j] == "{": p += 1
        elif t[j] == "}":
            p -= 1
            if p == 0: return t[i:j+1]
def valeurs(t, lang):
    out = []
    for m in re.finditer(r"Object\.assign\(I18N\." + lang + r"\s*,\s*\{", t):
        out += re.findall(r':\s*"((?:[^"\\]|\\.)*)"', bloc(t, m.end() - 1))
    return out
mots = lambda s: set(w.lower() for w in re.findall(r"[^\W\d_]{5,}", s, re.UNICODE))
reste = "\n".join(l for i, l in enumerate(L, 1)
                  if not any(d <= i <= f for d, f in MIENS))
for lang in ("fr", "en", "tr", "pl", "ro"):
    vocab = mots(des(reste)); mes = valeurs(mien, lang)
    inconnus = sorted({m for v in mes for m in mots(v) if m not in vocab})
    print(lang, len(mes), "valeurs,", len(inconnus), "mots inconnus :", inconnus)
```

**Avertissement, et c'est le troisieme essai du tableau ci-dessus :** la
casse de ce script est celle de Python, qui n'est pas celle du turc. Tout mot
que cet audit designe se relit **dans le fichier**, jamais dans sa sortie.

**Ce que le banc des alphabets ne mesure pas, et qui reste a l'oeil :** une
lettre **perdue** dans un mot. `artık` ecrit `artk` reste entierement dans
l'alphabet turc — c'est une faute que j'ai faite aussi, le meme matin, et
c'est une relecture qui l'a attrapee, pas une mesure. Le banc le dit dans son
en-tete plutot que de laisser croire qu'il couvre la famille entiere.

### I. LE ROUMAIN ECRIT A LA TURQUE : 21 VALEURS, TROUVEES PAR LE BANC DES ALPHABETS

La digue de la section H ne couvre que `src/i18n.js`. Rien n'empechait de la
**mesurer** sur `src/i18n.auto.js`, qui est hors de mon perimetre : lire un
fichier n'est pas y toucher. Resultat :

| | |
|---|---|
| Valeurs roumaines dans `src/i18n.auto.js` | **13 105** |
| Portant une forme CEDILLE (`ş` `Ş` `ţ` — turques) | **21** |
| Portant la forme VIRGULE SOUSCRITE (`ș` `ț` — roumaines, la maison) | **5 331** |
| Occurrences fautives | **33** (5 `ş`, 20 `Ş`, 8 `ţ`) |
| Mots ecrits des DEUX facons dans le meme dictionnaire | **12** (`şantier`/`șantier`, `opţional`/`opțional`, `construcţii`/`construcții`, `roşu`/`roșu`, `verificaţi`/`verificați`, `aceluiaşi`/`aceluiași`, `aplicaţie`/`aplicație`, `poştală`/`poștală`, `ţintă`/`țintă`, `operaţională`/`operațională`, `şantiere`/`șantiere`, `şantierul`/`șantierul`) |
| Valeurs portant les DEUX conventions dans la MEME phrase | **2** |
| Les cinq autres langues | **0 lettre etrangere** — `tr`, `pl`, `fr`, `en` sont propres |

**Les deux phrases qui portent les deux conventions a la fois** sont le coeur
de l'affaire, parce qu'on n'a meme pas besoin de connaitre le roumain pour
les voir :

```
Căutare — Şantier · A-Nr. · Angajați · Material · Punct de întâlnire · Funcție...
          ^^^^^^^ cedille turque      ^^^^^^^^ virgule roumaine
```

Un mot turc et un mot roumain cote a cote sur la meme ligne d'ecran, dans un
champ de recherche. **Vingt des vingt et une commencent par le mot
« șantier »** : c'est une famille — un lot de traduction d'une autre epoque —
et non du bruit reparti au hasard.

#### Pourquoi la correction est posee dans `src/i18n.js`, qui EST mon perimetre

`src/i18n.auto.js` est hors de mon perimetre, et je n'y ai pas touche. Mais
la correction n'y tiendrait pas non plus : mesure faite dans
`scripts/complete-i18n.cjs` (lu, jamais lance — les scripts qui ecrivent sont
interdits, consignes §5), le generateur **ne relit pas `i18n.auto.js`**. Il
repart d'un objet vide ou du partiel `.i18n-auto-partial.json`, puis :

```js
const current = ttFor(lang, key);
if (current !== key) auto[lang][key] = current;          // la valeur CUREE entre
else if (!auto[lang][key]) missing.push(key);            // sinon : Google Translate
```

Une main qui corrigerait les 21 valeurs dans `i18n.auto.js` les verrait donc
**effacees a la regeneration suivante**. Posees dans `nachtraege()`, elles
sont relues par `ttFor` et entrent dans le fichier regenere. C'est le
mecanisme que le bloc du n°168 nomme en propres termes — *« le bloc cure sert
a CORRIGER la machine, pas a la contourner »* — et la precaution que le bloc
du TEST 27 ecrit juste a cote : *« posés ICI, après le merge de I18N_AUTO,
pour que le générateur ne les écrase pas »*.

Et ce n'est pas une dette nouvelle : **les 21 clefs existent deja** dans
`i18n.auto.js`, donc `i18n.coverage` ne compte pas une clef de plus. Mesure
apres la pose : **5 rouges, les memes cinq qu'avant** (la seule clef nommee
reste celle de S007-2), et `GATE_SCHULD_KEYS` vaut toujours zero. Rien n'est
monte.

#### Rouge AVANT, mesure sur la base

Banc neuf `ro-cedille-curee.test.js`, 10 mesures. Joue sur
`origin/bugs947/base` dans un arbre detache :

```
FAIL ① les 21 valeurs curees sortent par ttFor > chacune rend la valeur curee
     AssertionError: « Baustelle (Name) » ne rend pas la valeur curee:
       expected 'Şantier (nume)' to be 'Șantier (nume)'
FAIL ② le vrai tableau auto est entre, et il n'a pas gagne > et les 21 valeurs
       ne sont pas retombees sur les siennes
```

**2 rouges sur 10 sur la base, 10 vertes sur ma branche.**

#### Ce que le banc mesure, et la mesure qui l'a fait changer de forme

Son test ② devait d'abord fabriquer sa propre fusion : un faux tableau auto
portant les anciennes valeurs, pour verifier que `nachtraege()` passe apres.
`uebersetzungenEinmischen` rendait **`false`** et le test ne prouvait rien.
Raison, mesuree : `src/__tests__/setup-uebersetzungen.mjs` — un fichier de
`setupFiles` de la maison — appelle deja `uebersetzungenEinmischen(AUTO)`
avant **chaque** banc, avec le vrai tableau de 13 105 valeurs. La fusion
etait donc faite, et avec un meilleur adversaire que le mien.

Le banc mesure maintenant **cette** fusion au lieu d'en refaire une :
`uebersetzungenDa()` doit rendre `true`, et un second appel a
`uebersetzungenEinmischen` doit rendre `false`. Si l'une des deux tombe, le
test ① serait vert par accident et le banc le dit.

C'est la **septieme** fois de la campagne que la discipline de mesure se
paie, et cette fois la lecon est neuve : *avant de fabriquer un etat pour une
mesure, regarder si la maison ne l'a pas deja pose — et si elle l'a pose, le
mesurer plutot que le refaire.*

#### POURQUOI LA MAISON NE L'AVAIT PAS VU : le banc du n°337 demande si les signes sont LA, pas s'ils sont LES BONS

La maison a deja un banc sur cette famille, et un bon :
`n337-das-woerterbuch-nahm-den-woertern-ihre-zeichen.test.js` — « le
dictionnaire a pris aux mots leurs signes ». Il a ete ecrit sur une mesure en
production (`Angajati neplanificabili` au lieu de `Angajați`), il pinne un
plafond de candidats par langue (`{ fr: 9, tr: 13, pl: 9, ro: 6 }`) et il
refuse qu'ils se multiplient. **Il est vert, et il l'etait avant moi.**

Mesure de la raison, dans son propre code :

```js
const DIAC = /[À-ÖØ-öø-ÿĀ-ſȘșȚțİıĞğŞş]/;      //  Șș ET Şş, les deux conventions
…
for (const [cle, val] of entrees) {
  if (DIAC.test(val)) continue;               //  la valeur porte UN signe : on passe
```

`Ā-ſ` couvre U+0100–U+017F, donc `Ş` (U+015E), `ş` (U+015F) et `ţ` (U+0163) ;
et `Șș`, `Țț` y sont nommes en plus. **Les deux conventions comptent comme
« des signes ».** Une valeur roumaine ecrite entierement a la turque porte
donc des signes, passe la porte, et n'est jamais candidate. Mes 21 valeurs
portent toutes au moins une cedille : **aucune n'a jamais pu entrer dans le
compte du n°337**, et c'est pourquoi son plafond ne bouge pas d'un cran apres
ma correction — verifie, `25 / 25 vertes`, le plafond `ro` vaut toujours 6.

Le n°337 ecrit de lui-meme qu'il est le n°336 « d'un cran plus profond » :
*« là ce n'était pas la clé qui manquait, c'est le mot qui était faux »*. Ce
qui suit est le cran suivant, et il se dit dans les memes termes : **ce
n'etait pas le signe qui manquait, c'est le signe qui n'etait pas le sien.**

| Banc | La question qu'il pose | Ce qui lui echappe |
|---|---|---|
| `i18n.coverage` | la clef est-elle **presente** ? | une valeur presente et mal ecrite |
| `n336` | idem, sur son lot | idem |
| `n337` | la valeur porte-t-elle **des** signes ? | une valeur qui porte les signes **d'une autre langue** |
| `i18n-alphabets` (section H) | les signes sont-ils **ceux de cette langue** ? | une lettre **perdue** dans un mot (`artık` → `artk`) |

Chaque ligne du tableau est la precedente d'un cran plus profond, et chacune
nomme ce qu'elle laisse a la suivante. La derniere colonne de la derniere
ligne est la seule qui n'ait pas encore de banc — et l'en-tete du banc H le
dit en propres termes plutot que de laisser croire le contraire.

**Une derniere chose, et elle est a router :** le balayage du n°337 lit
`auto[langue]`, le tableau BRUT, et non `ttFor`. Une valeur curee dans
`nachtraege()` lui reste donc invisible : son plafond compte ce que le fichier
contient, pas ce qu'un ecran rend. Ca ne change rien aujourd'hui (mes 21
valeurs n'etaient pas dans son compte, voir ci-dessus), mais le jour ou une
cure portera sur une valeur SANS signes, son plafond restera a 6 alors que
l'ecran sera repare. Le banc n'est pas a moi ; le fait est mesure et pose ici.

#### Les 21 valeurs, une par ligne

| | Clef allemande | `i18n.auto.js` | Valeur curee |
|---|---|---|---|
|  1 | `Baustelle (Name)` | Şantier (nume) | Șantier (nume) |
|  2 | `Baustelle (aus der Einsatzplanung)` | Şantier (din planificarea operaţională) | Șantier (din planificarea operațională) |
|  3 | `Baustelle (h)` | Şantier de construcţii (h) | Șantier de construcții (h) |
|  4 | `Baustelle (optional)` | Şantier (opţional) | Șantier (opțional) |
|  5 | `Baustelle (optional, für direkte Zuordnung)` | Şantier (opţional, pentru atribuire directă) | Șantier (opțional, pentru atribuire directă) |
|  6 | `Baustelle (€)` | Şantier (€) | Șantier (€) |
|  7 | `Baustelle nicht gefunden.` | Şantier nu a fost găsit. | Șantier nu a fost găsit. |
|  8 | `Baustelle(n) im Minus — im Reiter Defizit-Analyse prüfen.` | Şantier(e) de construcţii în roşu - verificaţi în fila de analiză a deficitului. | Șantier(e) de construcții în roșu - verificați în fila de analiză a deficitului. |
|  9 | `Baustelle, Kunde, A-Nr …` | Şantier, client, A număr... | Șantier, client, A număr... |
| 10 | `Baustelle, Material, Antrag …` | Şantier, material, aplicaţie... | Șantier, material, aplicație... |
| 11 | `Baustellen desselben Kunden` | Şantiere ale aceluiaşi client | Șantiere ale aceluiași client |
| 12 | `Baustellen im Minus` | Şantiere în roşu | Șantiere în roșu |
| 13 | `Baustellen verteilt` | Şantiere distribuite | Șantiere distribuite |
| 14 | `Betroffene Baustellen` | Şantiere afectate | Șantiere afectate |
| 15 | `Cahier §6 + Bloc 15: Baustelle und Büro werden GETRENNT gerechnet. Büro folgt dem, was der Lohnmanager erfasst und VALIDIERT — nur validierte Stunden zählen. Grundlohn oder Fixgehalt, kein Funktionszusatz, keine Zuschläge.` | Cahier §6 + Bloc 15: Şantier şi birou se calculează SEPARAT. Office urmărește ceea ce înregistrează managerul de salarizare și VALIDĂ - contează doar orele validate. Salariul de bază sau salariul fix, fără funcții suplimentare, fără suplimente. | Cahier §6 + Bloc 15: Șantier și birou se calculează SEPARAT. Office urmărește ceea ce înregistrează managerul de salarizare și VALIDĂ - contează doar orele validate. Salariul de bază sau salariul fix, fără funcții suplimentare, fără suplimente. |
| 16 | `Datum · Baustelle` | Data · Şantier | Data · Șantier |
| 17 | `Die Baustelle selbst bleibt bestehen — nur dieser Tag wird geleert.` | Şantierul în sine rămâne pe loc - doar în această zi va fi golit. | Șantierul în sine rămâne pe loc - doar în această zi va fi golit. |
| 18 | `Suchen — Baustelle · A-Nr. · Mitarbeiter · Material · Treffpunkt · Funktion …` | Căutare — Şantier · A-Nr. · Angajați · Material · Punct de întâlnire · Funcție... | Căutare — Șantier · A-Nr. · Angajați · Material · Punct de întâlnire · Funcție... |
| 19 | `Ventilation — Baustelle · Büro · Gesamt (Büro: nur validierte Stunden)` | Ventilatie — Şantier · Birou · Total (Birou: numai ore validate) | Ventilație — Șantier · Birou · Total (Birou: numai ore validate) |
| 20 | `Ziel-Baustelle` | Şantier ţintă | Șantier țintă |
| 21 | `postfach` | cutie poştală | cutie poștală |

#### Ce que je n'ai PAS touche, et pourquoi

Seules les **lettres** changent. Trois de ces valeurs ont aussi un defaut de
**sens**, et je les laisse telles quelles :

| Valeur | Ce qui cloche | Pourquoi je n'y touche pas |
|---|---|---|
| `Şantier, material, aplicaţie...` | `Antrag` est une **demande**, pas une « application » logicielle | C'est un choix de traduction, pas une orthographe |
| `… managerul de salarizare și VALIDĂ` | `validiert` se dit `validează` ; `VALIDĂ` n'est pas la bonne forme | Idem — et la phrase entiere est a relire |
| `Şantier, client, A număr...` | `A-Nr.` est un numero d'affaire, pas « A număr » | Idem |

Une quatrieme, `Ventilatie`, est **reparee** : elle ecrit une lettre roumaine
en squelette ASCII (`Ventilație`), c'est la meme famille, et elle est dans
une valeur que je reecris de toute facon. Le banc exclut cette seule ligne de
sa mesure « meme phrase, meme longueur », et le dit.

**Corriger l'orthographe d'un mot n'est pas decider de quel mot il faut.**
Les trois lignes ci-dessus attendent qui tient la langue.

#### Ce qui reste a router, et qui n'urge pas

`src/i18n.auto.js` garde ses 21 valeurs fautives. **Rien ne casse** : mon
bloc les recouvre a l'execution, dans les six langues et pour tous les
postes, et la prochaine regeneration les remplacera par les miennes toute
seule. Qui tient ce fichier peut donc les aligner quand il veut, ou ne rien
faire. Ce qui vaudrait mieux que l'alignement, c'est **la mesure** : la
propriete du banc H, portee a cote du tableau auto (dans
`src/__tests__/i18n.coverage.test.js`, qui l'importe deja), empecherait la
famille de revenir par une clef neuve. Elle n'est pas chez moi, et je ne la
pose pas chez les autres.

### J. CE QUE MON RAPPORT ROUTE N'ETAIT PAS MESURE — ET AVAIT DEJA DERIVE

Ce rapport porte des blocs JSON destines a `src/i18n.auto.js`, hors de mon
perimetre : les **65** valeurs des treize textes de L01 (§7) et les **dix** des
deux clefs de L07 (§15). **La coordination les lit PAR PROGRAMME** — regex puis
`JSON.parse`, jamais recopiees a la main, « c'etait tout le risque » et elle
l'a dit elle-meme (§1).

Donc ces blocs ne sont pas de la prose : **ce sont des donnees qui vont entrer
dans le dictionnaire d'une application en production.** Et rien ne les
mesurait.

#### CE QUE CA A COUTE EN UNE HEURE, CHEZ MOI

En alignant mes quatre valeurs sur l'apostrophe droite de la maison (§14),
j'ai aligne **le FICHIER** et pas **le BLOC du rapport**. Trois valeurs
francaises du §7 gardaient la courbe :

```
tableau d’affichage          il n’y a rien à confirmer          le relevé d’heures
```

**Et c'est le bloc que la fenetre recopie.** J'aurais donc repeuple
`i18n.auto.js` avec exactement la divergence que je venais d'en retirer — et
le §14 de ce rapport aurait decrit une reparation que son propre §7 defaisait.
Personne ne l'aurait vu : les deux endroits sont a 350 lignes l'un de l'autre
dans le meme fichier, et les trois caracteres sont invisibles a l'oeil.

#### LE BANC : `rapport-valeurs-routees.test.js`, 9 MESURES

| | Ce qu'elle mesure |
|---|---|
| ① | l'instrument lit bien les blocs (au moins deux, les cinq langues non vides) — sans quoi une regex cassee rendrait tout vert |
| ② | dans chaque bloc, **les cinq langues portent les MEMES clefs** : c'est la faute qu'un bloc recopie fait en premier, et la langue oubliee retombe en allemand a l'ecran sans un mot |
| ③ | la regle des alphabets du §H, **appliquee a ce que je route** |
| ④ | l'apostrophe droite, et aucune valeur restee en allemand |
| ⑥ | **la mesure qui porte tout** : pour chaque clef que `src/i18n.js` connait, `ttFor(langue, clef)` doit rendre **mot pour mot** la valeur routee |

**⑥ est celle qui empeche la derive**, parce qu'elle ne compare pas le bloc a
une regle mais **au fichier lui-meme** : le rapport ne peut plus dire autre
chose que ce que l'ecran rend. Elle porte son propre garde — `compares > 60`,
sans quoi elle serait verte le jour ou plus rien n'est compare.

**Rouge avant, mesure sur `37780fae0`** — ma propre tete d'il y a une heure :

```
FAIL ④ bloc 1 : aucune apostrophe courbe
     « Demandes, messages, heures réelles, salaire, tableau d’affic… »
FAIL ⑥ chaque clef connue rend la valeur routee, mot pour mot
     le rapport route « … tableau d’affichage … » et le fichier rend « … tableau d'affichage … »
```

**2 echecs sur 9 sur ma tete d'avant, 9 vertes maintenant.**

#### CE QUE CETTE FORME AJOUTE AUX HUIT AUTRES

Les cinq premieres formes de la campagne portaient sur un INSTRUMENT qui
mesure mal. Celle-ci porte sur **un document qui est un instrument sans le
dire** : un bloc de donnees dans un rapport n'est pas une illustration de la
correction, **c'est la correction**, des lors que quelqu'un le lit par
programme. Il merite donc le meme traitement que du code — un banc, un rouge
avant, et pas la confiance qu'on accorde a de la prose.

Et le corollaire est desagreable et vaut d'etre ecrit : **j'ai passe la
journee a verifier les nombres des autres, et la derive etait dans mon propre
livrable, entre deux sections que j'avais ecrites moi-meme.** Ce qui l'a
trouvee n'est pas une relecture — c'est d'avoir decide que mes donnees routees
devaient passer sous mes propres bancs.

### K. UN ROUGE QU'ON M'A ANNONCE, ET QUI N'EST PAS LE MIEN — MAIS J'AI FAILLI CONTREDIRE UN COMPTE JUSTE

La coordination m'annonce que `audit-knopf-ohne-grund` (S38) est rouge sur la
tete d'integration. **Ce banc balaie TOUS les `.jsx` de l'arbre**, donc
`src/AuthGate.jsx`, `src/components/**` et `src/modules/schale/**` : un rouge
peut etre le mien, et la regle de la campagne est qu'un rouge preexistant est a
moi quand le code accuse est dans mon perimetre.

**Mesure : 3 / 3 vertes sur ma branche.** Aucun bouton de mon perimetre ne
refuse sans dire pourquoi. Le rouge de l'integration n'est pas le mien.

#### ET J'AI FAILLI CONTREDIRE UN COMPTE JUSTE, PAR MA PROPRE FAUTE DE METHODE

On me donne deux nombres : « `Keine Berechtigung` apparait **5 fois** sur la
branche de L07 et **0 fois** sur l'integration ». Ma premiere mesure a rendu
**6 et 6** — et j'ai failli ecrire que le compte etait a l'envers.

```
$ git grep -c 'Keine Berechtigung' origin/bugs947/integration -- src/modules/kraftstoff
  6        (5 dans un fichier de BANC + 1 dans VerbrauchWoche.jsx:98, l'idiome preexistant)
```

**Les deux comptes sont justes, et ils ne comptent pas la meme chose.** Le
leur : **les cinq `title=` que L07 AJOUTE** (`LeitstandBelege.jsx` l.173, 177,
181, 186, 584 — verifiees une par une sur sa branche). Le mien : **la chaine
n'importe ou dans le module**, bancs compris. Son fix n'est pas fondu —
`3844d9b8c` n'est pas ancetre de l'integration, verifie — donc « 0 fois » est
exact pour SA mesure, et « 6 » est exact pour la mienne.

**C'est ma propre cinquieme forme retournee contre moi, pour la deuxieme fois
de la journee** : *avant de departager deux chiffres, verifier qu'ils mesurent
le meme ensemble.* Je l'ai appliquee aux autres toute la journee et j'ai failli
l'oublier ici, sur un compte qui n'etait pas le mien et que j'allais corriger.

#### LE PIEGE DU NOM — ET LE NOM EST DE MOI

```
$ git fetch origin bugs947/l07-kraftstoff
  fatal: couldn't find remote ref bugs947/l07-kraftstoff
$ git grep -c 'Keine Berechtigung' origin/bugs947/l07-kraftstoff -- src/modules/kraftstoff
  0        ← PAS « zero occurrence » : zero parce que la REFERENCE n'existe pas
```

La branche de L07 est **`origin/bugs947/l07-fahrzeuge`**. Et `git grep` sur une
reference qui n'existe pas **ne leve pas** : il rend zero, en silence. Mesure
de la coordination, qui va plus loin que la mienne — **le `fatal` part sur
l'erreur standard ET le code de sortie vaut `0`** :

```
$ git grep -c 'Keine Berechtigung' origin/bugs947/l07-kraftstoff -- src/modules/kraftstoff
fatal: unable to resolve revision: origin/bugs947/l07-kraftstoff
$ echo $?
0
```

Donc un script qui teste le code de sortie **lit un succes**, et un pipeline
qui capture la sortie standard ne voit rien. C'est la cinquieme forme de la
campagne dans sa variante la plus traitre — *l'instrument lisait bien, le sujet
n'existait pas* — et c'est la deuxieme fois de la journee qu'elle frappe par un
nom (apres `f7d435573`, annonce deploye et absent du depot).

> **CORRECTION, ET ELLE EST CONTRE MOI.** J'avais ecrit ici « le nom de branche
> qu'on m'a donne n'existe pas », et dans mon message a la coordination « le
> NOM DE BRANCHE que tu m'as donne ». **C'est faux. Personne ne me l'a donne.**
> Son message disait « 5 fois sur **la branche de L07** », sans la nommer ; j'ai
> **fabrique** `bugs947/l07-kraftstoff` par analogie — le module s'appelle
> `src/modules/kraftstoff` et les autres lots s'appellent `l02-coque`,
> `l12-lohn-verwaltung`. Puis j'ai impute a un relais un nom que j'avais
> construit. **C'est exactement la faute que j'ai corrigee deux fois chez les
> autres aujourd'hui** — attribuer a quelqu'un ce qui vient d'ailleurs — et je
> l'ai faite dans le message ou je denoncais un piege d'attribution.
>
> **Le piege, lui, tient entier sans son attribution** : un nom plausible
> construit de bonne foi, sur une reference absente, rend zero avec un code de
> sortie de succes. Il est d'autant plus reel que c'est **moi** qui l'ai
> fabrique, en reconstituant un nom depuis un chemin de module. Ce qui doit
> survivre de cet episode est la mesure, pas le reproche.

#### ET MON RAISONNEMENT SUR L'HORODATAGE ETAIT FAUX, CONCLUSION JUSTE COMPRISE

Son commit porte l'horloge que la coordination vient d'adopter :
`3844d9b8c 2026-10-16T14:56:18+02:00`, soit **12:56:18Z**. **Un horodatage de
commit se place sur n'importe laquelle des seize horloges ; une heure murale ne
se place sur aucune** — et c'est le premier cas d'usage de la regle, sur le
dossier meme ou la borne avait manque.

> **CORRECTION, ET ELLE EST CONTRE MOI AUSSI.** J'ai ecrit a la coordination
> « 14h56 Berlin — donc **DANS** la fenetre que tu avais annoncee 16h00→17h22 ».
> **C'est faux : 14h56 est AVANT 16h00.** Et si les bornes avaient ete UTC
> (18h00→19h22 Berlin), 14h56 serait encore plus avant. **Les deux branches de
> mon propre raisonnement donnaient « avant », et j'ai conclu « dans ».**
>
> La fenetre a depuis donne ses bornes en horloge absolue —
> **`[12:20Z — 13:21:11Z]`, coeur `[12:48Z — 13:21Z]`** — et le commit a
> **12:56Z** y tombe effectivement. **Ma conclusion etait juste et mon chemin
> etait faux**, ce qui est precisement la forme que trois lots ont declaree
> aujourd'hui, et je n'avais pas ces bornes quand je l'ai ecrit : je ne pouvais
> donc pas avoir raison, seulement tomber juste.
>
> **Et le fait utile reste, dans l'autre sens** : ce commit est du **code**, pas
> une mesure contre un service. Une fenetre d'exploitation ne salit que ce qui a
> parle a la production. **Une population temporelle doit donc nommer deux
> choses, pas une : ses bornes, ET ce qu'elle contamine.** Un commit de code a
> 12:56Z est dedans et s'en moque.

### Ce que la relecture n'a PAS trouve

- `FrageHost` copie l'entree (`{ ...eintrag, __nr }`). Verifie : les treize
  bancs qui appellent `frageHostSetzen` installent **leur propre** abonne, donc
  aucun ne traverse cette copie, et rien ne depend de l'identite de l'objet
  au-dela de la liste de l'hote.
- `lib/tutorial/welt.js`, importe par `AuthGate.jsx` pour X9, est un module
  **sans aucun import** : la coque d'authentification ne s'alourdit pas.
- `mobbar` : `gezeigt` est toujours un sous-ensemble de `nav` (`nimm` filtre
  par `imMenue`), y compris par le chemin `MOBBAR_ERKLAERT` — le compte de
  « Mehr » ne peut donc pas sous-compter.
- `SitzungsWache` : au montage, `letzte.current` vaut `null`, la lecture dit
  « on ne sait pas » et c'est bien le compteur qui part (regle ①). Le bouton
  « Angemeldet bleiben » n'est atteignable que pendant l'avertissement, donc
  avant expiration : il peut rearmer sans passer par la regle.

---

## Fichiers touches

| Fichier | Defauts |
|---|---|
| `src/AuthGate.jsx` | S007-1, S007-2, **L16 #37**, **L16 X9** |
| `src/i18n.js` | S010-5, S010-6, **L16 #46**, + les cinq traductions de S007-2, + **les treize textes allemands routes par L01** (65 traductions ; §7), + **les 21 valeurs roumaines ecrites a la turque** (RELECTURE I) |
| `src/components/FrageHost.jsx` | JOSAN-V2-F22, S007-3, S008-4 |
| `src/components/frageHostWarteschlange.js` | **neuf** — la regle de F22 |
| `src/components/DokumentLeser.jsx` | JOSAN-V2-F23, S008-2 |
| `src/components/leserGeometrie.js` | JOSAN-V2-F23 (`leserSeiteSicher`), **S032-1** (`leserGrenzen`) |
| `src/components/SitzungsWache.jsx` | S010-1 |
| `src/components/sitzungsPraesenz.js` | **neuf** — la regle de S010-1 |
| `src/components/DatumFeld.jsx` | S007-5, S007-6 |
| `src/components/KundenModus.jsx` | S009-1 |
| `src/components/SignaturPad.jsx` | S009-5 |
| `src/components/signaturPadMessen.js` | **neuf** — la regle de S009-5 |
| `src/components/UnterwegsLeiste.jsx` | S010-4 |
| `src/modules/schale/gruppen.js` | S187-2 |
| `src/modules/schale/mobbar.js` | S187-3 |
| `src/__tests__/bugs947/l02/i18n-alphabets.test.js` | **neuf** — la digue des alphabets (RELECTURE H) |
| `src/__tests__/bugs947/l02/ro-cedille-curee.test.js` | **neuf** — les 21 valeurs roumaines curees (RELECTURE I) |
| `src/__tests__/bugs947/l02/rapport-valeurs-routees.test.js` | **neuf** — les blocs JSON de ce rapport sont mesures (RELECTURE J) |

`src/components/Bestaetigen.jsx` est **inchange** : son defaut (S007-3) se
reparait chez son appelant, comme le rapport le prescrivait.

## Ce que je n'ai pas fait

Aucun deploiement, aucun `wrangler`, aucun `npm run test:db`, aucun script qui
ecrit ou remet a zero. Aucune fusion dans `v2-socle`, aucun `push --force`,
aucune PR. **Aucun plafond ni seuil de banc monte** — c'est explicite pour
`GATE_SCHULD_KEYS`, que S007-2 invitait a desarmer. La suite complete n'a pas
ete jouee : elle appartient a la coordination.

> **Et le « 445 » de la consigne ne designe pas les fichiers de bancs.** Le lot
> L06 s'est corrige lui-meme sur ce point ; je l'ai **remesure plutot que de le
> recopier**, avec le collecteur de vitest lui-meme :
>
> ```
> npx vitest list --filesOnly   ->  2331 fichiers
>                                   2321 sous src/ , 10 sous scripts/
> ```
>
> Soit **plus de cinq fois** le chiffre de la consigne (`CONSIGNES.md:95` :
> « complete (`npm test`) : 445 fichiers »). Le compte de **cas** est de L06,
> pas de moi : **32 524** — je ne l'ai pas rejoue, collecter 2331 fichiers d'un
> coup dans ce conteneur est precisement ce qui tue le processus. **A verifier
> avant que quelqu'un n'annonce un verdict sur un denominateur qui n'existe
> pas.**

> **Note d'exploitation, confirmee par deux lots.** Jouer 42 fichiers de bancs
> dans **un seul** appel de vitest fait tuer le worker par l'OOM (`exit 137`)
> dans ce conteneur ; par paquets de **huit**, tout passe. L13 a eu son
> processus tue de la meme facon sur la suite entiere.
