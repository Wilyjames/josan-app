# Interrupteur `lohn:gruppe_maid_1122`. La ligne de paie suit la fiche MA, pas le nom (22.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:gruppe_maid_1122"`. Seule la valeur `"an"` allume ; absente ou autre (`""`, `"aus"`, `"ein"`, `true`, `"AN"`) = AUS.
Lu par `lohnGruppeMaIdAn()` (`src/modules/lohn/lohnGruppeMaId.js`, constante `LOHN_GRUPPE_MAID_SCHALTER`, `schalterAn(...) === true`, repli false). Interrupteur CLIENT, aucune migration.

## Pourquoi
Défaut préexistant (trouvé le 22.11). `berechneLohnMonat` (`src/modules/lohn/logic.js`) range chaque Einsatz sous `namensSchluessel(e.name)`, et `lohnVoll` (`src/lib/lohn.js`) lit le taux et le contrat par `lohnStamm(sd, e.name)`, c'est-à-dire le PREMIER homonyme. Deux fiches MA distinctes portant le même nom donnaient UNE ligne de paie : heures et montants fusionnés, au taux du premier. La carte de LohnMonatView (`lohnMonatKarte`, clé = nom) et le DATEV (Personalnummer par le nom) suivaient.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| Une ligne par NOM : deux homonymes fusionnés, au taux et à la Personalnummer du premier. | Une ligne par FICHE : la clé est le `maId` de la cellule (`abMaId` si substitué). Chaque homonyme a sa ligne, ses heures, son taux, son contrat, sa Personalnummer DATEV. Une cellule SANS maId suit le nom seulement si ce nom désigne une seule fiche. Une cellule sans maId au nom PARTAGÉ fait une ligne à part, sans fiche (« ohne Satz », pas de Personalnummer) : jamais attribuée à un homonyme deviné. | `src/__tests__/m8-nuit-1122/lohn-gruppe-maid.test.js` |

La garde « nom partagé » lit la MÊME source que l'identité : `sd.mitarbeiter` (vivants), puis `sd.austritte` (départs) seulement si aucun vivant ne porte ce nom. C'est l'ordre de `lohnStamm`.

Monde sans homonyme : AN = AUS à l'octet (même clé `namensSchluessel(e.name)`, mêmes `sd` et Einsatz passés au calcul, mêmes lignes, mêmes montants). Seule exception : une cellule dont le `maId` désigne une autre fiche que son nom est rangée, sous AN, chez la fiche du `maId`.

## Ce qui suit la clé (AN)
- `berechneLohnMonat` : Einsätze, Doppelzeilen, VMA, plancher de 8 h (contrat de la fiche).
- Portes qui n'ont qu'un NOM (catégories payées, AZK-Geld, Ausgleich) : nom d'une seule fiche, comme aujourd'hui ; clé « #id » d'une fiche (portes T3, ci-dessous) : la ligne de CETTE fiche ; nom partagé sans fiche, la ligne à part.
- `lohnMonatKarte` (LohnMonatView) : clé du nom tant qu'elle retrouve CETTE fiche, sinon le `maId` (qui sert alors d'id de Freigabe), « ?nom » pour la ligne sans fiche (non libérable : « Kein Stammdatensatz »).
- LohnMonatView (App.jsx, lignes REMPLACÉES) : Freigabe (`toggleAb` et contrôle du Prüfungsschein), CSV (Steuerklasse), garde des Personalnummern DATEV.
- `datevZeilen` (DATEV du module et Lohn-Grundlage) : Personalnummer et Steuerklasse de la fiche du `maId` de la ligne.

## Portes T3 (22.11, branche `m3/w8-lohn-gruppe-maid-portes-1122`) — MÊME clé, AUS = base à l'octet
Sous AN, les cartes par Mitarbeiter qui nourrissent `berechneLohnMonat` sont rangées par FICHE, plus par nom.
Une seule vérité, dans `lohnGruppeMaId.js` :
- `lohnFicheSchluessel(sd, ma)` : la clé d'une fiche dans une carte. AUS → `namensSchluessel(ma.name)`. AN → la même si le nom ne désigne que cette fiche, « #id » pour un homonyme.
- `lohnZeileSchluessel(sd, A)` : la clé d'une ligne de paie (ou d'une ligne de photo `{ name, maId }`). AN → `lohnFicheSchluessel` de la fiche du `maId` ; sans maId et nom partagé → « ?nom » (la ligne à part).
- `lohnGruppeResolver(sd).name("#id")` rend la clé que `.einsatz` donne aux Einsätze de CETTE fiche (le nom pour le premier homonyme, « #id » pour les autres), sa vue des Stammdaten et son nom. « ?nom » rend la ligne à part.

| Porte | AN : ce qui change | Banc (ROUGE sur la base b325e7ead2, VERT ici) |
|---|---|---|
| `kategorienJeMaBauer` (`lohnMonatQuelle.js`) | une entrée par fiche ; chaque homonyme paie SES catégories à SON taux | ① |
| `lohnAusgleich` (+ `ausgleichFuer`, `lohnAusgleichBauer` passent `sd`) | `jeMa` par fiche ; relu sur la bonne ligne | ② |
| `azkAuszahlungJeMa` | une entrée par fiche, sur les seuls Einsätze de la fiche, sa vue (taux, contrat) | ③ |
| `azkKategorienJeMaBauer`, `azkEntscheidUebersicht` (voisines, même carte) | idem | ⑦ |
| `lnAbgleichVergleich` (affichage) | une ligne « baustelle » par fiche (catégories, Ausgleich, lignes) | ⑥ |
| photo de clôture (`schnappschuss`) | rien à changer : elle copie les lignes et leur `maId` ; les lecteurs (`BueroTab`, `bueroMitFoto`, `lohnAusgleich`) cherchent par `maId` d'abord | ④ témoin (vert sur la base sans catégories) |
| `LohnBereich.jsx` : puces de catégories de la ligne | lues par `lohnZeileSchluessel(sd, A)` (ligne remplacée, sans banc rendu) | — |

Monde sans homonyme : AUS = AN = base (empreintes md5 relevées sur la base, ⑤ ⑥ ⑦). Banc : `src/__tests__/m3-w8-1122/lohn-gruppe-maid-portes.test.js`.
`lib/lohn.js` et `App.jsx` : non touchés.

## Porte kategorienAusDaten (22.11, branche `m3/w9-lohn-gruppe-maid-reste-1122`) — MÊME clé, AUS = base à l'octet
- `kategorienAusDaten` (`nachweis.js`) : sous AN et SEULEMENT pour un nom porté par plusieurs fiches (`fichenMitNamen`), les Anträge et les Einsätze lus (Urlaub, Krank, « le travail l'emporte », férié, week-end planifié) sont ceux de CETTE fiche : maId = la fiche ; sans maId → à aucune, signalé par `kategorienOffeneAntraege`, jamais deviné. Code dans `src/modules/lohn/lohnGruppeKategorien.js` ; dans `nachweis.js`, deux lignes REMPLACÉES (import, `const out = []`), aucune insérée (banc sim5 ⑩, 1374 lignes). Schulungen (`mitarbeiterId`) et Büro (`maId`) : inchangés.
- Couvre par ricochet les appelants qui passent `sd` : `kategorienJeMaBauer` (Lohn-Monat), `bueroKategorienJeMa` et `bueroStundenkonto` (Büro : Anträge), `azkAuszahlungMonat`, NachweisTab, LohnBereich (Verlauf). Sans `sd` (ou une vue `sd` à une seule fiche), le code d'aujourd'hui ; `firmenkosten` : FAIT (M3.w12, plus bas).
- Büro : `bueroKategorienJeMa` (carte déjà par maId) — le retrait Fixgehalt des jours « Unbezahlt » lisait le NOM ; il lit `antragDerFiche` (ligne remplacée dans `buero.js`). `lnAbgleichVergleich` côté Büro : déjà par maId (`buero|maId`), rien à changer ; ses Anträge passent par `bueroKategorienJeMa`. Banc `lohn-gruppe-maid-buero.test.js` (2 rouges sur la base).
- LohnBereich (`LohnBereich.jsx`, lignes REMPLACÉES, aucune insérée) : `maIdVon(name, A)` → `lohnZeileFreigabeId` (lohnGruppeMaId.js) : AUS ou sans ligne = `lohnFreigabeId` d'aujourd'hui ; AN = la fiche de la ligne, « ?nom » pour la ligne sans fiche. Portent la ligne : `sperrGruende`, `freigeben`, `freigabeZurueck`, `istFreiFuerExport` (CSV, DATEV, Gesamt, PDF via `freigabeAuswahl`), `frei` / `dokSperre` / `gesperrt` de la ligne ; `key` et `open` → `lohnZeileAnzeigeKey` (AUS = `A.name`). Banc `lohn-gruppe-maid-lohnbereich.test.js` (5 rouges sur la base).
- Banc : `src/__tests__/m3-w9-1122/lohn-gruppe-maid-kategorien.test.js` (4 rouges sur la base 90a80e3678, verts ensuite) ; empreintes md5 AUS et monde sans homonyme : base = branche.

<<<<<<< HEAD
## LohnBereich, reste b (22.11, branche `m3/w11-lohnbereich-reste-b-1122`) — MÊME clé, AUS = base à l'octet
Code dans `src/modules/lohn/lohnGruppeZeile.js` ; dans `LohnBereich.jsx`, lignes REMPLACÉES, aucune insérée.
- Ancres de ligne (`data-id`, trois) : `lohnZeileFreigabeId(sd, A.name, A)` — deux homonymes, deux ancres (celles de leur Freigabe).
- Date de sortie : `lohnZeileAustritt(sd, A)` — fiche vivante = pas partie ; fiche du registre = SA date ; ligne sans fiche = `null`.
- Pré-sperre : `lohnZeileVorab(sd, A, …)` — `freigabeVorabSperre` d'aujourd'hui ; ligne sans fiche : mois clos d'abord, sinon « Kein Stammdatensatz — Lohn nicht freigebbar ».
- Verlauf : le sélecteur propose une entrée par fiche (`lohnVerlaufOptionen` : AUS la valeur est le nom, AN « #id » pour un homonyme) ; `istFreiMonat` lit `lohnVerlaufFreigabeId` (la fiche choisie).
- Banc : `src/__tests__/m3-w11-1122/lohn-gruppe-maid-lohnbereich-b.test.js` (rouge sur la base a5b6a24331). Empreinte md5 AUS : base = branche.
- Reste : le reste du Verlauf (`maVerlauf`, `kategorien`, `monatsZeile`, `maMonatDetail`, Abzüge) lit toujours le NOM — sous AN, le second homonyme choisi voit les heures par nom ; `lohnMaId` l.683 (`r.maId ||` d'abord).
=======
## Porte firmenkosten (22.11, branche `m3/w12-firmenkosten-gruppe-maid-1122`) — MÊME clé, AUS = base à l'octet
- `firmenSeaue` (`statistik/firmenkosten.js`, seau « kategorien ») parcourait les NOMS : un nom partagé ne comptait que la 1re fiche (`lohnStamm`), avec les Anträge des deux homonymes ; la 2e n'était jamais payée. Sous AN, et SEULEMENT pour un nom porté par plusieurs fiches (`fichenMitNamen` sur les Stammdaten COMPLÈTES) : une entrée par fiche, sa vue (taux, contrat), ses Anträge / Einsätze triés sur les Stammdaten complètes AVANT l'appel (la vue réduite à une fiche ne peut pas décider du « nom partagé »). Sans maId au nom partagé : payé à personne.
- Code : `src/modules/statistik/firmenkostenGruppe.js` ; dans `firmenkosten.js`, un import et une branche (AUS → `null`, chemin d'aujourd'hui).
- Banc : `src/__tests__/m3-w12-1122/firmenkosten-gruppe-maid.test.js` (2 rouges sur la base a5b6a24331, verts ensuite) ; empreinte md5 AUS (homonymes, monde sans homonyme) = base.
>>>>>>> 83797095b5

## Réserve (reste à faire, AUS comme AN)
- LohnBereich, FAIT (M3.w10, `lohnBereichFiche.js`, lignes REMPLACÉES) : `konstatJeName` → `konstatJeZeile` / `konstatDerZeile` (compteur par clé de ligne du résolveur ; AUS = `konstatOffenJeName`) ; Prüfliste DATEV → `datevPrueflingeZeilen` (AN : `{ maId, name }` de la fiche, ligne « ?nom » laissée à datevOhnePnr) ; `SammelFreigabeKnopf` / `SammelRuecknahmeKnopf` → `maIdVon(A.name, A)`. Banc `src/__tests__/m3-w10-1122/` (rouge sur a5b6a24331). Encore par NOM : `data-id={lohnMaId(sd, A.name)}` (ancres) ; `freigabeVorabSperre({ name })` ; `austrittsDatum(sd, A.name)` ; le Verlauf du Mitarbeiter (`istFreiMonat`, l.1599). Le signalement à l'écran de `kategorienOffeneAntraege`.
- LohnBereich, encore par NOM : `konstatJeName` (compteur d'affichage, `konstatOffenJeName`) ; `datevPnrPruefliste(auswahl.rows.map(A => A.name))` à l'export DATEV (le pendant de `lohnKartePrueflinge`) ; `SammelFreigabeKnopf` / `SammelRuecknahmeKnopf` (id de Freigabe en interne, non regardés) ; (ancres, `freigabeVorabSperre`, `austrittsDatum`, `istFreiMonat` : FAIT, M3.w11). Le signalement à l'écran de `kategorienOffeneAntraege`.
- `kategorienAusDaten` : FAIT (M3.w9, voir plus haut).
- `kategorienOffeneAntraege` existe (les Anträge sans maId au nom partagé) mais n'est encore affichée par aucun écran : le signalement à l'écran (LohnBereich, NachweisTab) reste à poser.
- `lnAbgleichVergleich` côté Büro et `bueroKategorienJeMa` : FAIT (M3.w9).

## Basculer
```sql
update public.app_config set value = value || '{"lohn:gruppe_maid_1122": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : `value - 'lohn:gruppe_maid_1122'`.
