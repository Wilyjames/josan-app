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

### 3. Les trois mensonges fermés (Wilfrid, update 11)

| Phrase de Wilfrid | Où elle est tenue |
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
