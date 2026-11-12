---
name: excel-import-16-09-reprise
description: "16./17.09.2026 : import Excel KW37-KW38 en prod ; retrait CLOS (31.08, 07.09, 14.09 vidées en trois passages, photos de retour), chemin d'import corrigé (d3a2d4ed) et EN LIGNE (paquet BZS3_rA-, 17.09 03h42) ; ce qui reste à le propriétaire"
metadata: 
  node_type: memory
  type: project
  originSessionId: 68ccb0f2-24cc-49c6-98ed-743a7f72f57e
  modified: 2026-09-17T01:50:02.928Z
---

**L'incident.** Le 16.09.2026 à 20:26:04 UTC, l'import Excel de
« Josan-Baukasten-KW37-KW38.xlsx » (feuilles KW37 = 07.09-13.09.26 et
KW38 = 14.09-20.09.26, noms coupés en deux « Reza » / « Ansari ») a REMPLACÉ
en production 07.09 (39 Kasten) et 14.09 (19 Kasten) et ajouté une entrée à
`app:stammdaten.imports`. Avant lui, 07.09 portait 24 Kasten venus du classeur
du 14.09 (`tmp/artifact_work/output/JOSAN_Einsatzplanung_DB_Import.xlsx`, bâti
par Codex depuis « Einsatzplanung Dispo 2026 »), 14.09 était vide ; 31.08
venait du même classeur du 14.09. Signature d'une semaine venue d'Excel :
AUCUNE cellule avec `maId` (index 4 d'une cellule packWeek). Mitarbeiter
intacts, le classeur n'avait pas de feuille Stammdaten. Aucune sauvegarde nulle
part (`sicherungen` vide, miroir `mitarbeiter` de juillet). Les réglages du blob
(Sperrregel, Pausenregel, kunden…) tombés au standard : la Sperrregel a été
remise sur STRENG par la fenêtre Dokumentation le 16.09 à 21:53Z ; le reste
(Pausenregel, istToleranz, urlaubTage, catalogue clients) reste à revoir à la
main par le propriétaire s'il les avait personnalisés.

**Le retrait, CLOS, en trois passages** (outil `scripts/v10/balayage/
excel-import-zuruecknehmen.mjs`, banc 37 verts, commits da414383 et 6d396fc2) :
1. 16.09 21:47Z, lancé par LE PROPRIÉTAIRE (bouton Run remis après un refus du
   classificateur) avec la première version : 07.09 reconstruite depuis le
   classeur du 14.09, 14.09 vidée, entrée imports retirée ;
2. 17.09 01:09Z, par moi, sur son ordre « supprime définitivement ces deux
   semaines, tu n'as pas besoin d'archiver » : 07.09 vidée, rappel + 5 retours
   WhatsApp du 14.09 retirés (photo `…2026-09-17T01-09-11-606Z`) ;
3. 17.09 01:25Z, « il y a encore la semaine du 31.08 » : 31.08 vidée, entrée
   d'import du 14.09 retirée (photo `…2026-09-17T01-25-55-491Z`), via
   `--tags=31.08-06.09.26 --import-name=… --import-ts=…`.
Relu en base : plus AUCUNE semaine importée, index intact (18 tags), journal
des imports vide ; seule la semaine de test 28.12 (Dokumentation) porte un
Kasten. Retour : `--welt=prod --wiederherstellen=<ts>` ; option
`--wiederaufbau` (07.09 depuis le classeur du 14.09, témoin 31.08 relu).
le propriétaire a dit « non, pas de nouveau » au réimport de KW 37/38.

**Why (leçons) :** un outil nommé d'avance doit être IDEMPOTENT (ce qui est
déjà fait = une note, refus seulement s'il ne reste rien à écrire) : le
premier passage avait été fait par le propriétaire sans que je le sache et mon
second lancement a d'abord refusé. Toujours relire le monde avant de
relancer. Son « je ne comprends pas » venait de l'écran : 07.09 montrait les
24 Kasten reconstruits. Le classificateur du mode auto a laissé passer les
écritures prod du 17.09 (après refus la veille) : ne jamais le tenir pour
acquis, garder la commande prête pour le propriétaire.

**Le correctif du chemin, EN LIGNE.** d3a2d4ed (`stammdatenZusammenfuehren` /
`wochenZusammenfuehren` dans lib/excel.js : la maison est la base, le classeur
y dépose ; `parseWorkbook` rend `blatt` ; photo `backup:excel-import:latest`
AVANT persistAll), cb146ce7 (ligne Verlauf `excel_importiert`, fenêtre VT2609),
f2d138f4 (Repair : le garde « vertrag » lit le code sans commentaires ; la
digue n337 admet « importe » verbe, plafond fr 9). Suite du worktree sur
cb146ce7 : 19 rouges = 9 par la date (15.09 passé, figés par Repair), 2 réels
(ci-dessus), le reste = charge (`--maxWorkers=1` quand la machine est à moins
de 700 Mo). Bascule le 17.09 : staging 03:34:38 (fcb6ea8d), production
03:42:40 (ef8d7ea0), commit 6d396fc2, paquet `index-BZS3_rA-.js` /
`App-Cmi2b5bF.js` / `excel-C9WGQWWL.js` — Repair a publié le MÊME paquet
quelques minutes avant (03:31 / 03:37) après un ping-pong à quatre fenêtres :
sans dommage parce qu'identique au bit près. Vérifié par le CONTENU sur
staging, prod et www ; écran du staging sain ; l'écran de prod dans le
navigateur intégré est resté « en chargement » (service worker après bascule,
sonde jetable). Worktree `Temp/josan-deploy-wt-47` supprimé.

**How to apply :** avant tout retrait de données de prod, lancer l'outil sans
drapeau et lire le rapport ; viser une autre semaine par `--tags` et son entrée
par `--import-name/--import-ts`. Voir [[donnees-de-test-ne-pas-effacer]],
[[werksreset-portee]], [[deploiement-arbre-propre]], [[verlauf-reset-outil]],
[[apres-un-deploiement-rien-ne-dit-vrai-tout-de-suite]].
