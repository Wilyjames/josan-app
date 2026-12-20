# fix:n91_euro_texte_1220 — Les montants que le moteur v2 colle à « € » passent par le formateur commun (n°91, « OPÉRATION 0 ROUGE »)

**Clé** : `read_from["fix:n91_euro_texte_1220"] = "an"` — livrée AUS (absente). Aucune ligne dans `src/modules/v2/pilot/plan.js` (clé fix:).

**Profil** : textes composés par la logique v2 (alarmes, phrases de décision, coûts simulés), sans paie. Visible quand la clé est AN : le format du montant change.

**Rückweg** : clé ≠ "an" (absente, « aus », « AN », « 1 », illisible, lecteur qui jette) → chaque phrase rend ses octets d'hier.
`update public.app_config set value = value - 'fix:n91_euro_texte_1220' where key = 'read_from';`

## Pourquoi
Le banc `src/lib/__tests__/n91-euro-in-den-texten.test.js` ① (« aucune monnaie composée à la main ») était rouge sur la base 7eadf2f34a :
27 gabarits `${…} €` dans 15 fichiers de `src/` hors `lib/format.js`. Aucun fichier de paie (garde : `istPaie` = false pour les 15).

## Ce que fait la clé
- `lib/format.js` gagne `euroSatz(betrag, alt = betrag)` : **AN** → `euro(betrag)` si `betrag` est un nombre fini ; sinon (montant illisible,
  chaîne, absent) → le texte d'hier. **AUS** → `` `${alt} €` ``, la composition d'hier, à l'octet.
- Chaque site garde son expression d'hier comme `alt` (ex. `de(s.summe, 2)`, `EURO.format(k)`, `toLocaleString("de-DE")`) : AUS rend donc les mêmes octets.
- Sites sous la clé (euroSatz) : `krise/uebung.js` (5), `libellen/modell.js` (2), `vergleich.js` (1, branche AUS de fix:n91_euro_1219),
  `zwilling/kriseFinition.js` (1), `zwilling/modell.js` (3), `resilienz/anwendung.js` (1), `resilienz/kosten.js` (1), `szenario/krise.js` (1),
  `teamUnterkunft1219/naechteJePerson.js` (4), `lib/hotfixZahlen1215.js` (2, branche AUS de hotfix:zahlen_1215).
- **Option A (décision COORD3, 20.12.2026 22:24Z)** — sites HORS clé, octets d'hier AN comme AUS : `ziel/kosten.js` (1), `gedaechtnis/baustelleAbschluss.js` (1),
  `gedaechtnis/profil.js` (1), `dossier/entscheidung.js` (1, atteint par gedaechtnis/index.js via dossierBezug.js). Leurs bancs de pureté
  (ziel/__tests__/reinheit, gedaechtnis/__tests__/reinheit, versprechen-1219) leur interdisent lib/ et toute lecture de clé : ils passent par
  `src/modules/v2/ziel/geldText.js`, composeur pur sans clé ni import, exempté NOMMÉMENT par le banc n91 (chemins exacts, test ⓪).
  Écart : posé dans ziel et non dans kern (kern/__tests__/kern.test.js fige la liste du kern). Assouplissement d'un fichier, déclaré à COORD2.
- `v2/ansicht/euro1219.js` (`euroText`, clé fix:n91_euro_1219) : ses centimes entiers passent désormais par `euro()` puis l'espace devient insécable —
  **sans clé**, mêmes octets prouvés par balayage. Écart déclaré : l'en-tête disait « aucun import du formateur commun » ; il est réécrit.
- `ziel/kosten.js` disait « PUR : aucun import » : il importe `./geldText.js` (en-tête réécrit).
- Imports posés en fin de première ligne d'import (aucun compte de lignes déplacé), sauf `ziel/kosten.js` (+1 ligne, il n'en avait aucun).
- Voisins (553 fichiers : importeurs jusqu'à 3 niveaux, 84 bancs de pureté, dossiers ziel/kern/gedaechtnis/dossier), branche contre prod d8742681d1 :
  0 nouveau rouge en UTC et en Europe/Berlin ; 1 guéri (n91 ①).

## Preuves
- `n91-euro-in-den-texten.test.js` : 7/7 (UTC et Europe/Berlin), dont ⓪ (les deux exemptés nommés).
- Banc `src/lib/__tests__/n91-euro-texte-1220.test.js` (UTC et Europe/Berlin) : AUS = `` `${alt} €` `` sur 18 valeurs de tous types ; AN = `euro()`
  pour les nombres finis et texte d'hier sinon ; lecteur qui jette = AUS ; `euro1219.euroText` = ancienne fabrique sur plus de 90 000 valeurs
  (pas de centime, tirage à graine fixe, demi-centimes) ; un site pur (`ziel/kosten.euroText`) : octets d'hier AUS comme AN.

**Empfehlung: an** — hors écrans R3 (krise, vergleich, szenarien) verrouillés : la clé touche aussi leurs phrases, la décision reste à COORD2.
**Lohn/Projekte : non concernés.** Aucun montant réel, aucun nom.

## Standardwerte
Aucune valeur à régler.
