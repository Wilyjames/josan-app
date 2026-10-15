# LAUF 4 · K2 — CE QUE J'ATTENDS DES AUTRES, en une page

Tête `l4c-k2` **58bb6c45a**. Le lot est **entièrement trié** : 60 portes lues
ou éprouvées, 17 posées, 218 fautes restantes, chacune avec sa cause citée par
`fichier:ligne` dans `K2-REGISTRE-DU-LOT.md`.

**Je n'ai plus de front où j'avance seul.** Voici les six demandes, par
destinataire, de la moins chère à la plus chère. Chacune est mesurée : le
chiffre est le nombre de fautes de MON lot qu'elle lève, à MA tête.

---

## À L'APP — trois attributs, trois lignes de JSX

| # | où | quoi | lève |
|---|---|---|---|
| 1 | `DatencenterSituationen.jsx:113` | `data-zeiger={v.zeiger.id}` sur un `<li>` qui porte déjà `key={v.zeiger.id}` | **5** |
| 2 | `App.jsx:10741` (`kette.oeffnen`) | `data-kasten={bi}`, `data-zeile={pi}`, `data-tag={d}` — le modèle est treize lignes plus haut, `kasten.person-loeschen` (:10728) | **20**, avec la demande ⑤ |
| 3 | `App.jsx:20879` (boutons du Sakra) | `data-anker={"ma-sakra-" + s}` et `data-person={k2.id}` — le modèle est dix lignes plus haut, `ma-anwesenheit-<s>` + `data-schicht` (:20843) | **0 aujourd'hui** (la porte est posée et joue par le texte) ; rend le sélecteur indépendant de la langue et de l'homonymie |

## AUX GESTES (CET) — trois mots

| # | quoi | lève |
|---|---|---|
| 4 | `eingabe.basis` sur les variantes `falscher-akteur` de `globalDemoAktivieren`, `sakraMeldung`, `ablehnungGrundKorrigieren` — le juge l'exige pour un WRONG ACTOR | **3** |
| 5 | le `ketteId` des cinq portes de `ketten` en semaine du PLAN (`30.11-06.12.26`) et non ISO (`2026-W49`) — ou mieux, composé par la fonction exportée `ketteId()`, qui fait foi (`lib/ketten/repository.js:185`) | **20**, avec la demande ② |
| 6 | `rezept.familie = "tor-<porte parente>"` sur une variante `ohne-s3` dont le bloc `STALE VERSION/CAS` écrase le `tor`. `rezeptFuerGeste` consulte `rezept.familie` AVANT la porte (`rezepte.mjs:110-117`) : rien à construire | **3** |
| 7 | `kasten = abBi - 1` dans l'eingabe de `bestaetigungRepository.bloeckeVerschieben` — le générateur connaît déjà les deux nombres | **6** |

## AU MÉCANISME — le `wenn`, et seulement si CET le juge utile

**Deux portes, treize fautes à ma tête** : `kontrolleRepository.setzen` (7,
trois boutons par `status` sans valeur distinctive) et `rueckRepository.erfassen`
(6, quatre boutons par `umfang` × `antwort`, dont `woche` = *l'absence* de
`.mini`). *Le chiffre de 8 que j'ai transmis ce matin valait pour la tête de
CET ; deux portes dans les deux cas.*

**Et ce que je NE demande PAS, alors que ça m'arrangerait** :
`datencenterRepository.einstellungenSpeichern` serait servie par ce `wenn` si
sa condition testait la présence d'une clef — mais ses DEUX branches
resteraient bloquées. **Un mécanisme se compte sur ce qu'il DÉBLOQUE.**

---

## CE QUI N'ATTEND PERSONNE, ET QU'IL FAUT DÉCIDER

**52 fautes (24 % du lot) portent sur des portes QUI N'ONT AUCUN BOUTON** :
`dokumentationRepository.archivieren` (9) et `monatArchivieren` (4),
`dokumentregisterRepository.ablegen` (5) et `ficheZuruecknehmen` (7),
`dokumentregisterZeigerRepository.zeigerSchliessen` (7) et `zeigerWiederOeffnen` (6),
`todoRepository` ×2 (12), `aktenRepository.setzen` (1), `kettenRepository.abbrechen` (1).

Aucun gabarit ne les lèvera jamais. Elles demandent **un motif écrit au
registre**, comme la répartition de CET le prévoit — et les laisser dans le
compte « à poser » promet une réparation qui ne réparerait rien. **C'est le
quart du lot : c'est une décision de cadrage, pas un détail.**

## ET UN AVERTISSEMENT QUI NE ME CONCERNE PAS SEUL

Deux portes de mon lot écrivent leur motif **EN DUR dans l'écran** —
`faelleRepository.entfernenWo` (`"Prüfdaten (Saat) purgiert"`, SaatPanel.jsx:298)
et `kettenRepository.schrittZurueckziehen` (`tt("Zurückgezogen")`,
ErsatzKetteHost.jsx:112). **Un contrôle MISSING REASON ne peut pas se jouer à
l'écran sur ces portes-là** : un écran ne peut pas omettre un motif qu'il écrit
lui-même. Ces contrôles se mesurent à la porte, pas à l'écran. Deux occurrences
en deux heures sur un seul lot : je soupçonne un IDIOME de la maison plutôt
qu'un oubli, et les autres lots le rencontreront.
