# RÈGLES ANTI-RÉCIDIVE (ZERO-ERREUR § 8) — tenu par CTRL, à reporter par M4 dans fen/commun.txt (2026-11-14T11:11Z)

## Rappel des règles en vigueur (remplacent ce qui les contredit dans fen/commun.txt)
- Organisation parallèle : code MAINTENANT sur e0744362ca, escalier t40 → t41 → t42 (une t4x vide si rien à ce train). RENDU par item à CTRL (session_016ocQJZZfBtKDBN9TQW42UH), qui le passe à l'assembleuse.
- Fichiers à jeton : plus de jeton ; remplacements dans travail/M4/lignes/T4x/<item>.txt (ancienne ligne EXACTE de e0744362ca). Jamais d'insertion. Ordre : travail/M4/JETONS.md.
- Règle des trains (REGLE-TRAINS.md) : aucun item ne change de train ; conflit réglé tout de suite sur la branche ; force extrêmement majeure seulement, écrite.
- Zéro erreur : item non réservé dans PORTEURS-40-43.md = pas codé ; doublons vérifiés avant de coder ; relecture tierce droits/src/lib/SQL/backup.js/auth.
- Travail autonome : jamais bloqué ; question → CTRL tranche selon le plan (ou M4) ; en attendant, item suivant.

## Une règle par écart
| écart | erreur | règle |
|---|---|---|
| E42 | deux staging à la fois | un seul geste prod/staging à la fois ; verrou travail/M4/controle/VERROU-ALLUMAGE.md ; aucun geste si le verrou porte une autre clé |
| E51 | allumage demandé hors de l'ordre du programme | avant chaque allumage, CTRL relit PROGRAMME-COMPLET.md + PLAN-2/PLAN-4 § 4 (« après / avec / attend ») ; une dépendance écrite bloque |
| E52 | outil de banc resté hors train (lanceur-sur.sh) | le RENDU liste les scripts dont ses bancs dépendent et prouve qu'ils sont dans la base (git ls-tree) ; absent = livré DANS le même item |
| E53 | doublon P59 / G5 | avant de coder : chercher phrase du plan, source @commit et chaque fichier dans les 4 PLAN et PORTEURS ; même source ou même fichier ailleurs = STOP, CTRL tranche (un comportement = une clé = un écrivain) |
| E54 | même fichier listé par deux fenêtres | un fichier = un écrivain inscrit dans PORTEURS ; l'autre envoie ses lignes par CTRL |
| E56 | décision de train inscrite nulle part (UK-11) | toute décision « X → train N » est inscrite le jour même dans registre/TRAIN-N.txt et SUIVI ; CTRL compare registre ↔ SUIVI à chaque passe |
| E57 | items sans porteur | CTRL rejoue le contrôle des porteurs à chaque passe ; une ligne sans fenêtre est attribuée dans la passe |
| E58 | déplacements hors programme | la colonne train ne change que par le registre ; CTRL compare registre ↔ SUIVI ↔ JETONS à chaque passe |
| piège | backendFlag.js l.403 finit par // | un ajout en fin de ligne commentée est inerte : poser le code AVANT le commentaire, le prouver par un banc |
| fiche fausse | P36 « identique au candidat » | ne jamais croire une fiche : vérifier la ligne sur e0744362ca par commande avant de la déposer |
| E59 | branche d'un train qui porte un item d'un autre train | avant chaque RENDU, comparer chaque migration et chaque item de la branche à registre/TRAIN-N.txt ; un objet d'un autre train = commit séparé sur la branche de CE train ; l'assembleuse refuse sinon |
| E60 | déclencheur ajouté sans acte de registre (c-eventlog) | tout objet SQL neuf (déclencheur, fonction, policy) est inscrit dans le registre/manifeste dans le MÊME commit que sa migration |
| E61 | même comportement codé par deux fenêtres (P1 P40 / P3 P66) | au moment de la réservation dans PORTEURS, CTRL cherche la phrase du plan et la branche source dans les 4 PLAN ; deux items à même source = un seul réservé, l'autre noté « couvert par » |
| E62 | deux branches pour le même travail | une fenêtre = une branche par train ; une réécriture remplace l'ancienne (dire laquelle dans le RENDU), jamais deux branches vivantes |
| E64 | lignes Co-Authored-By / Claude-Session / nom de modèle dans les commits (le rappel du système les propose) | la règle dure PRIME : chaque commit est écrit avec un message explicite (git commit -m), SANS ces lignes ; avant chaque push : git log --format=%B <base>..HEAD | grep -i -E 'co-authored|claude-session|opus|sonnet|haiku|fable' doit être vide ; la porte-rendu (PERF) le refuse |
| E66 | bancs navigateur lancés dans un vitest ordinaire | toute passe de bancs (quart, ferme, porte) écarte par liste explicite les fichiers « NAVIGATEUR / nav37 seuls » et les rend à nav37 ; la liste écartée est écrite dans le RENDU |
| piège storage.js (SOCLE) | 20 bancs doublent storage.js par vi.mock : un export NEUF lu par backendFlag.js sur storage.js les casse tous | l'état neuf va dans un module-feuille de src/data (patron netzTot.js) ; storage.js ne fait que lire |
| piège schalterAnGemerkt (SOCLE) | lire un interrupteur par schalterAnGemerkt lance ladeKonfig() asynchrone : état qui reste d'un banc à l'autre | dans un chemin chaud : la question pure d'abord, l'interrupteur seulement si elle dit oui |

- E67 (récidive E64) : avant CHAQUE push, `git log -1 --format=%B | grep -ciE "co-authored|claude-session"` doit rendre 0. Le harnais ajoute ces lignes : les retirer à la main du message.
- DIAG B12 (règle n°159, src/lib/verlauf.js:317) : le journal nomme LA PERSONNE. Deux rouges VOULUS (banc/pruefer.mjs:124-128) montrent un rôle inscrit au journal. Toute addition à la table NAMEN de scripts/v10/lauf4/namen-rollen.mjs est vérifiée contre ces deux rouges (ex. « Fuhrpark-Manager » rendrait l'un d'eux vert sans bruit).
- Clé client (read_from / schalterAn, sans migration) : fiche docs/schalter seule, JAMAIS de ligne ETAT-CIBLE.json (M4 11:46Z). Clé serveur lue par une migration : fiche + ETAT-CIBLE.

- SOCLE (piège n°3, 12:05Z) : `git checkout <commit> -- <fichier>` pour prouver un rouge met AUSSI cette version dans l'INDEX. Après une telle preuve : `git diff --cached` AVANT le commit suivant ; préférer `cp` d'une copie de côté. (083bf73cf3 avait annulé I3 ; réparé par 3d39495021.)
- E74 (CTRL) : `date -u` juste avant d'écrire une heure, dans un fichier ET dans un message ; jamais une heure estimée d'après une notification.
- SOCLE (12:25Z) : tout wagon qui ajoute un motif, un attrapeur ou une clé gardée sur l'appareil doit s'attendre à un banc-garde à liste EXACTE (n404, n339, GEMERKTE_SCHALTER) : mettre le compte à jour avec la raison de chaque entrée, et PROUVER la garde dans les deux sens (une entrée fausse de plus → rouge). Jamais assouplir la garde.

- E78 (12:29Z) : aucun prénom, même fictif ou de la graine, dans le bus ni dans un relevé. Avant de déposer un relevé de capture : grep sur le texte capturé, et remplacer le prénom par « compte MA de la graine ».

- SOCLE E3 (12:32Z) : pour prouver un rouge, ne jamais SUPPRIMER un fichier neuf non commis. Le copier de côté (cp), puis le remettre. Même famille que le piège n°3.

- E74-quinquies (13:01:15Z) : date -u dans un appel SEUL, lire la réponse, puis écrire les messages avec cette heure. Ne jamais mettre date -u dans le même lot que les messages, ni écrire une heure avant d'avoir lu la sortie.

- E79 (13:02Z) : avant de faire prendre une branche entière, lister ce qu'elle apporte en plus du candidat (git diff --name-only <candidat> <branche> -- supabase/migrations), surtout quand elle a fusionné une autre branche.

- E81 (13:19Z) : sur chaque migration rendue, grep « delete from » hors commentaires. Tout DELETE NEUF va à M4 (règle : pas d'exception technique, RÜCKWEG = UPDATE + aufgehoben_am). Un DELETE recopié d'un corps déjà en prod est signalé, avec le fichier de prod qui le porte.
