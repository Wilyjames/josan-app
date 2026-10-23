# Lot C — fiche FAKTEN `chatRepository.dispoSenden`

Demandée par la coordination (train 3 bloqué, `FAKTEN-CHAT-DISPOSENDEN-01`).
Relevée à la source sur la base du train `001337a8b`, fusionnée dans
`sim5/korrektur-checkliste-a14`. **Posée à `scripts/v10/lauf4/kontrollen.mjs:1974`.**

`src/modules/chat/` n'est pas un module du lot C : la porte vient de
`b235931f3` (ABW-CHAT-203-01). J'écris la fiche parce que la coordination l'a
demandé, et je le dis dans son `zweifel`.

## Ce que j'ai relevé, et où

| fait | ligne vérifiée |
|---|---|
| la porte | `chat/repository.js:1011` |
| garde du fil d'un fait délégué | 1034 |
| garde du fil d'Abteilung | 1057 |
| garde du fil de chantier | 1089 (`darfDispoChatSchreiben`) |
| garde du fil archivé / lecture seule | 861 (`fassadeSenden`, l.857) |
| second clic, chemin table | 671-672 |
| second clic, chemin KV | 341-342 |
| l'écriture, chemin table | 688 (`insert`) |
| l'écriture, chemin KV | 345 (`sSet`) |
| collision de rejeu | 694 (`istRejeuKollision`) |
| audit | 360 (`nachricht_gesendet`) |
| cloche | 1104 → 900 (`sendeAlle`), type `chat_nachricht` |
| garde de domaine | 1427-1428 (`torWache("nachrichten")`) |
| message vide | 337 (KV) / 663 (table) |
| le retour | 1148 (`nachrichtZuruecknehmen`) |
| l'écran appelle la porte | `DispoChatFaeden.jsx:321` |
| la clé d'envoi vient de l'écran | `DispoChatFaeden.jsx:319` |
| destinataires de la cloche | mesurés : `["chefin","master","material","teamleiter"]` + les `empfaenger` |
| jour | `DREHBUCH-14-TAGE.md:402` — 28.11, acte CONSTRUIRE, Einsatzleitung Marek Wolf (section l.378) |
| ancre | `einsatzleiter-msgs-envoyer`, seul scénario de `seiten-abdeckung.json` qui nomme cette porte |

## Deux corrections au relevé d'O6

Le relevé donnait la sortie brute du Gate Sweep. Deux attributions ne tiennent
pas à la lecture de la source :

1. **AUDIT 1199 et STALE VERSION/CAS 1198** sont le `logEreignis
   faden_wieder_geoeffnet` de **`reaktivieren`**, une autre porte —
   `dispoSenden` s'arrête à 1118. Le vrai audit est `nachricht_gesendet`
   (l.360), et le commentaire de la porte le dit lui-même (l.1007 : « `kv.senden`
   écrit DÉJÀ `nachricht_gesendet` […] une seconde ligne ici donnerait deux
   entrées pour un seul fait »). La porte traverse `reaktivieren` pour un fil
   d'Abteilung (l.1046), ce qui explique vraisemblablement l'attribution.
2. **DOUBLE CLICK 1089** est une garde de **droit**. La vraie garde du second
   clic est la clé d'envoi, posée par l'écran et consommée par le backend.

Ce ne sont pas des reproches au relevé : il annonce des lignes de balayage, et
la consigne était justement de les vérifier à la source plutôt que de les
recopier.

## Un écart que personne n'avait nommé

**Aucun `sSeriell` dans tout `src/modules/chat/repository.js`** (0 occurrence,
mesurée). Le chemin KV lit la liste entière (`sGet` l.338) puis la réécrit
(`sSet` l.345) sans file : deux envois simultanés y perdraient un message. Le
chemin table n'a pas ce trou — une ligne par message. C'est dans le `zweifel`
de la fiche. Ce n'est pas un rouge de cette fiche, et je ne le corrige pas :
`chat/` n'est pas à moi.

## Ce que la fiche débloque — mesuré, après m'être trompé une fois

**Première mesure, fausse, et je dis pourquoi.** J'avais annoncé que rien
n'était bloqué : `fehlendeFakten` vide, 674 portes, `dispoSenden` classée
`schreibend: false`, donc fiche inutile. Tout cela venait du
`src/diagnose/gate-sweep.json` **posé**, qui est périmé — il place la porte en
**1007** alors qu'elle est en **1011** depuis la fusion. J'avais cru l'avoir
régénéré : `node scripts/v10/gardes/gate-sweep.mjs` **n'écrit pas** ce fichier,
il imprime un résumé sur la sortie standard. L'horodatage du fichier (23:42,
des heures avant mon essai) le disait, et je ne l'avais pas regardé avant de
conclure. Ce qui m'a mis sur la voie, c'est `liens.mjs` lui-même :
« ROUGE · 6 porte(s) du relevé que le Gate Sweep posé ne porte pas », dont
`chatRepository.dispoSenden`.

**Mesure refaite sur un balayage FRAIS** (`balayen()` en mémoire, jamais écrit
sur le disque) :

| | |
|---|---|
| portes | **684**, dont **522** écrivantes |
| `dispoSenden` | **ligne 1011**, `schreibend: true` |
| ses verts | `GOOD ACTOR` / `WRONG ACTOR` / `LIVE RIGHT REMOVED` 1427, `STALE VERSION/CAS` 1198, `DOUBLE CLICK` 1089, `AUDIT` 1199, `NOTIFICATION` 900 |
| **sans** ma fiche | `fehlendeFakten: ["chatRepository.dispoSenden"]` |
| **avec** ma fiche | `fehlendeFakten: []`, **16 jours / 3233 gestes**, dont **7** pour cette porte |

Les 684 portes et les sept verts de la coordination et d'O6 sont donc exacts,
et au mot près. **La fiche débloque bien la chaîne.** Ce n'est pas « un arbre
que je n'ai pas » : c'est le mien, lu par le bon instrument.

Les lignes 1198 et 1199 restent celles que le **balayage** attribue à cette
porte, et c'est le balayage qui les écrit dans le geste engendré — ma
correction (le vrai audit est 360, le vrai second clic la clé d'envoi) est de
la documentation dans le `zweifel`, elle ne contredit aucun banc. Si la
coordination veut que le balayage lui-même cesse de prêter à `dispoSenden`
l'audit de `reaktivieren`, c'est un écart du découpage, pas de la fiche.

## Et ce qui reste rouge : trois artefacts posés en retard

Même cause unique pour les six rouges de `lauf4`, maintenant nommée fichier
par fichier :

- `src/diagnose/gate-sweep.json` : **674** portes posées contre **684**
  mesurées ;
- `docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/*.kontrolle.json` : sept jours
  diffèrent de la sortie du générateur ;
- `docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json` : le registre ne porte ni
  `punktGeprueft` ni les six portes que `liens.mjs` nomme.

Je les ai régénérés pour mesurer, puis **restaurés** : la consigne est de ne
pousser aucun artefact, et je m'y tiens. Mais les bancs `kontrollen ①/③/⑦`,
`leser-anker-poser ⑬` et `liens ⑦/⑧` exigent précisément que ces fichiers
ÉGALENT la sortie du générateur. Les deux consignes ne peuvent pas être vraies
en même temps, et c'est à la coordination de trancher : soit les artefacts
voyagent avec les lots, soit ils sont régénérés au train par leur seul
écrivain déclaré (`LANCEMENT-CLOUD-LAUF-4.md:97` : K4).

Je note enfin que je n'ai pas trouvé l'outil qui ÉCRIT
`src/diagnose/gate-sweep.json` : aucun script de `scripts/v10/` ne le fait, et
`gate-sweep.mjs` n'imprime qu'un résumé. Celui qui le régénère sait comment ;
moi je ne l'ai pas mesuré, donc je ne l'invente pas.
