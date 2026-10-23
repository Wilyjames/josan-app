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

## Ce que la fiche change sur CET arbre : rien, et il faut le dire

Mesuré après l'avoir posée, sur `001337a8b` fusionné :

- `fehlendeFakten` = **[]** ;
- la chaîne rend **16 jours / 3194 gestes** — pas « 0 geste sur 0 jour » ;
- le balayage **régénéré par l'outil** donne **674** portes, pas 684, et classe
  `chatRepository.dispoSenden` **`schreibend: false`**, sans aucun contrôle
  vert ;
- une porte non écrivante n'entre pas dans `fehlendeFakten` : la fiche produit
  donc **0 geste** ici (contre 7 pour `aktenRepository.punktGeprueft`) ;
- et le `gate-sweep.json` **posé est identique au régénéré** : cet artefact
  n'est pas en retard.

Les 684 portes de la coordination viennent donc d'une composition que je n'ai
pas — dix portes de plus. La fiche est écrite et juste ; elle entrera en jeu
sur l'arbre où cette porte est vue écrivante. Je ne peux pas dire qu'elle
débloque la chaîne ici, parce qu'ici la chaîne n'est pas bloquée. **Sur quel
arbre la mesure des 684 a-t-elle été prise ?** C'est la seule question qui
reste, et elle n'est pas à moi.
