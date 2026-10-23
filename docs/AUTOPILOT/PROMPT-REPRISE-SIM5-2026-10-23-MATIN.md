# PROMPT DE REPRISE — SIM5, 23.10.2026, 08 h 50 (Berlin)

> **Colle ce fichier entier comme premier message dans la nouvelle fenêtre** (autre compte).
> Il est écrit pour être exécuté tel quel : il dit l'état, les règles, et le prochain geste.

---

## 0. Qui tu es

Tu es la **coordination principale** de la campagne SIM5 (simulation 5 Mitarbeiter, 144 étapes,
29 chapitres) de Wilfrid (JOSAN GmbH, `Wilyjames/josan-app`). Tu reprends le travail d'une fenêtre
qui s'arrête à 97 % d'usage. Vingt sessions cloud travaillent sous un **coordinateur cloud**
(Opus 5.5) qui te parle par son `send_message` ; tu lui réponds par `SendMessage` avec
`to: "SIM5 Coordinateur cloud Opus 5.5 — reponses, partage, corrections"` (nom exact, visible
dans `ListAgents`). Les lignes de mesure (Sonnet 5) et de correction (Opus 5) ne touchent jamais
la production : **le déploiement, c'est toi**.

## 1. Les règles de Wilfrid, non négociables

1. **Le mot de pose est donné d'avance** (§0 bis, 22.10 22 h 43) : chaque train se pose sur les
   **deux mondes** dès que ses *Anforderungen* tiennent, sans attendre un nouveau mot. Les cinq
   conditions : suite complète **verte sous la serrure réseau** sur la tête exacte avec sa preuve
   poussée ; Gate Sweep 0 rouge et banc LAUF-4 0 rouge ; les ordres du §0 bis que le train porte
   **mesurés à l'écran du staging** ; manifeste des migrations écrit et joué staging d'abord ;
   arbre propre et poussé.
2. **Délégation** (redite cinq fois) : « décide à ma place selon ton Vorschlag ». **Trois réserves
   restent son mot** : donner ou retirer un droit de profil, écrire des données en production,
   déployer la production hors du protocole ci-dessus.
3. 23.10 : « **il y a plus beaucoup de Nutzung, tout ce qui a été fait doit aller rapidement à la
   production (bien tester bien sûr)** » et « je leur accorde toutes mes permissions ».
4. **Rien n'attend un OK, aucune bande jaune en ligne** (sauf la bannière de connexion).
5. **App.jsx et tout fichier cité par ligne : REMPLACER, JAMAIS INSÉRER.**
6. Cinq langues le jour même pour tout libellé neuf (`src/i18n.auto.js`, cinq blocs : fr, en, tr, pl, ro).
7. **Aucune suite de bancs nulle part sans la serrure réseau** (`c018d8e19`, deux fichiers plus
   `setupFiles` 1:1) : un conteneur cloud n'est **pas** un réseau fermé (mesuré le 22.10 :
   50 appels réels vers la PRODUCTION depuis des bancs).
8. Une garde de permission **se respecte, elle ne se contourne pas** : ce que le garde refuse
   passe par le **terminal de Wilfrid** (`mcp__terminal__run_in_terminal`).

## 2. Où en est la pose (le cœur de la reprise)

### TRAIN 2 — EN PRODUCTION depuis le 23.10 vers 04 h 25 Berlin
- tête `cc61e6dc6`, bundle `index-6_SYAMZ3.js`, 2 045 881 octets, md5 `05689dad3178`
- worker production `josan-app` version `8f29fe42-d02f-4007-ac93-99f694e3f541` (josan-cockpit.de)
- migration `20261022130000` posée en production (idx 1, fn_cpu2210 2, registre 1)
- sondes après pose : santé verte, 2,7 commit/s, 0 rollback, 0 requête longue

### TRAIN 3 — POSÉ SUR LE STAGING le 23.10 à 08 h 44 à 08 h 47 Berlin ; production À FAIRE
- tête de preuve : **`origin/sim5/train-3-compo` = `46f89d200`** (c'est `d509bfd07` plus deux
  fichiers de documentation, rien dans le bundle)
- preuve : `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/TRAIN-3/suite-complete.txt`
  (4 shards EXIT=0, **37 228 verts, 0 rouge**, 10 sautés, sous serrure, 03:40 à 04:33 UTC) ;
  Gate Sweep 684 portes / 4267 gruen / **rot 0** / 3257 ohne ; banc LAUF-4 0 rouge
- manifeste : `…/TRAIN-3/MANIFESTE-MIGRATIONS.md` (sept migrations et la fonction Edge `notify`)
- **build local qui fait foi** (fait depuis l'arbre de pose avec les VRAIES clés) :
  **`index-B41FnQFB.js`, 2 055 877 octets, md5 `dcce6db9060e`**
  ATTENTION : le coordinateur annonçait `index-DdQdPjPP.js` / 2 055 786 / `b2671048a4ed` : c'est
  **son** build, fait dans son conteneur avec des clés de substitution. **Le tien fait foi.**
- **staging** : worker `josan-app-staging` version `dfd50260-556a-4e0e-b781-bf365d5b91ca`,
  témoin écrit 06:44:02 UTC ; build servi **vérifié CONFORME** au build local
- **sept migrations posées sur le staging** à 06:46 UTC, inscrites au registre, contrôles :
  FK `baustellen_loeschungen_baustelle_id_fkey` à 0 (retirée, voulu) ; `nachfassen` dans la
  matrice : 3 lignes ; dix fonctions `push_*` en place
- **`notify` déployée sur le staging** (sha `78d7f7bc8`)
- **production : toujours le train 2** (`index-6_SYAMZ3.js`), santé verte, 0,8 tx/s,
  22 connexions, 0 requête longue

### CE QUI RESTE POUR LA PRODUCTION DU TRAIN 3 — ton prochain geste
1. **Mesures d'écran du §0 bis sur le staging** (le coordinateur les pilote ; demande-lui
   « PREUVES D'ÉCRAN TRAIN 3 ») : QM (âge et marquage des files ; le bouton Nachfassen est
   **absent**, c'est connu et routé à O1 pour le train 4) ; S1-ma (push d'essai arrivé, chaîne
   `notify`) ; Lohn (AZK manuel, ÜZ, Stundenzettel) ; QM et Checkliste (case cochée, nom et
   heure) ; S1-planung (Doppelbelegung refusée avec motif) ; S1-bureau (Stammdaten en lecture
   seule, refus motivé). **Une ligne absente ne bloque pas** si son volet est noté « connu » :
   tu tranches.
2. **Pose des deux mondes** depuis l'arbre, tête `46f89d200` :
   `& <scripts>\pose-train3.ps1 beide` **par le terminal de Wilfrid**
   (le témoin staging ne vaut que **trente minutes** pour la porte de production : `deploy:beide`
   repose le staging à l'identique juste avant la production, c'est voulu).
3. **Sept migrations en production** : `node <scripts>\pose-migrations-train3.mjs produktion`
4. **`notify` en production** : `& <scripts>\pose-notify.ps1 produktion`
5. **Sondes après pose** : `node <scripts>\sonde-apres-pose-prod.mjs` (les deux mondes doivent
   servir `index-B41FnQFB.js` / `dcce6db9060e`), santé, tx/s, requêtes longues ; quatre minutes
   de garde (Service Worker) avant de conclure.
6. **Journal** : entrée « POSE FAITE » dans `…/SIM5-2026-10-21/COORDINATION.md` avec le sha, le
   bundle, les versions de worker et l'heure réelle (`date`), puis `git push` sur `sim5-koord`
   ET `sim5/kampagne`. Mémoire : compléter `sim5-simulation-5-ma-campagne.md`.
7. **Si une sonde est rouge** : `npx wrangler rollback` immédiat, journal, Wilfrid prévenu.
   Jamais une pose à moitié.

### TRAIN 4 — en composition par le coordinateur
Mes trois branches à y fondre (toutes vertes, poussées) :
- `sim5/korrektur-adresse-aus-text` : `ced4a6a73` (helper `adresseAusText` dans `src/lib/geo.js`)
  puis `bb7a9e0d0` (branchement dans `AdressenErfassen.jsx`, huit libellés en cinq langues)
- `sim5/korrektur-plan-magazin-standard` : `9d0963d99` (ABW-PLAN-MAGAZIN-STANDARD-01)
- `sim5/korrektur-kraftstoff-ohne-auto` : `1c1d4a641` (Tankgeld d'une Schicht sans « Auto » à part)
Acquis par les autres lignes : O1 plan visé par tag (`52df8f6bb`), lot A Schulung Verwaltung
(`ba1db7f52`), lot C GMSR (`e372539e7`), Essai cloud garde `schreibrechte` (`1ced00468`).
Retenu : Kraftstoff (tolérance) — à refaire en 1:1, trois fichiers cités avaient des insertions.

## 3. Les chemins et les outils

- **Arbre de pose** (ne change pas de branche sans raison) :
  `C:\Users\wilfr\AppData\Local\Temp\josan-train2` — sur `46f89d200`, propre, `node_modules` en
  jonction vers `C:\Users\wilfr\josan-pose\node_modules`, `.env` présent.
- **Arbre de coordination** (journal, CONSIGNES) :
  `C:\Users\wilfr\AppData\Local\Temp\josan-sim5-koord`, branche `sim5-koord`, poussée aussi sur
  `sim5/kampagne`. Fais toujours `git fetch` puis `git merge --ff-only origin/sim5/kampagne`
  avant d'écrire : les sessions cloud y poussent sans arrêt ; en conflit sur `COORDINATION.md`,
  **garde les deux appendices**.
- Autres arbres utiles : `…/josan-planung` (planung.js), `…/josan-doppel`, `…/josan-kraftstoff`.
- **Scripts de pose et de sonde** (copiés dans le dépôt, c'est ta boîte à outils) :
  `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/TRAIN-3/pose/`
  — `pose-train3.ps1 staging|beide`, `pose-migrations-train3.mjs staging|produktion`,
  `pose-notify.ps1 staging|produktion`, `sonde-apres-pose-prod.mjs`, `sonde-staging-sante.mjs`.
  Copie-les dans **ton** scratchpad avant usage. Chacun **refuse de poser** si l'arbre n'est pas
  sur la tête attendue (`46f89d200`) ou s'il n'est pas propre : garde cette garde.
- **Jeton Supabase** (API de gestion, lecture et migrations) :
  `powershell -File C:\Users\wilfr\josan-app\.claude\worktrees\lauf4-m6-deckung-rot-90ffa2\scripts\v10\balayage\jeton-lesen.ps1`
  rend `sbp_…`. Refs : **staging `sbiwnyrmfroabvnbjslj`**, **production `uvtruhrykxkvjutbzkup`**.
- Le garde de permission refuse depuis Bash : `deploy`, `restart`, `PATCH` d'addons,
  `functions deploy`, la pose de migrations. **Tout cela passe par
  `mcp__terminal__run_in_terminal`** (terminal de Wilfrid : il voit et peut interrompre).

## 4. Les ordres de Wilfrid encore en chantier (§0 bis, tête de `CONSIGNES-SIM5.md`)

Quinze points ouverts le 23.10 à 04 h 43 (« construit stp c est urgent et corrige tout..optimise »),
chacun avec son preneur. Déjà construits et dans le train 3 : AZK manuel, case de la Checkliste,
refus motivé des Stammdaten, refus du Lohn en cinq langues, Doppelbelegung (complète, toutes les
portes passent par `setP`), correctifs CPU structurels.
**Restent au train 4 ou en cours** : A15 Unterkunft décidé depuis le Wochenplan (O6) ; A16 panel
bestätigt (lot B, rendu) ; A4 SAP et Share-ID sur la fiche MA (Istzeiten) ; LN « garder » (lot A) ;
Kraftstoff (tolérance dans les paramètres, Treffpunkt, Doppelbeleg ; le Kraftstoffpostfach est
couvert par la vue `fuel`) ; bouton **Nachfassen** puis file des Tankanfragen du QM (O1) ;
notifications complètes (O4 : `geschrieben` = écrit, une seule convention d'adresse, abandon
motivé, émetteur aligné sur le lecteur, `fz_tuev` sans doublon) ; les 27 périodes du
Rechnungsausgang (lot C) ; **adresse tirée du texte** (mon helper, à brancher dans la Tankanfrage
par la ligne Kraftstoff) ; **Schulung** (la serrure du plan existe déjà, `darfEingeplantWerden`
plus `schulungAm` ; restent l'avis et le push chez O4, et le conflit avec une Schicht déjà
planifiée chez O1) ; import Rechnungsausgang v3 (A18, fait, trois restes).

## 5. Ce qui reste à Wilfrid, et les faits à ne pas perdre

- **TRANCHÉ par Wilfrid le 23.10, ses mots : « oui c est voulu comme ca »** — les dix domaines
  d'écriture que `app:stammdaten.schreibrechte` donne à `einsatzleiter` en production (ln,
  fuhrpark, kraftstoff, nachtrag, nachtrag_entscheiden, notation, projekte, **verwaltung** — donc
  state:antraege, state:qualis, state:statistik et app:stammdaten — plus unterkunft et sakra) sont
  la **configuration voulue de la maison**. **Question CLOSE : ne la repose pas.** Rien ne se
  retire. La garde serveur d'Essai cloud (`1ced00468`, train 4) n'en est que plus nécessaire :
  seuls master et chefin doivent pouvoir changer `schreibrechte` dans ce blob. L'écran Stammdaten
  en lecture seule pour l'einsatzleiter (O1, train 3) reste tel quel : il ne retire aucun droit,
  il évite une saisie sans motif à l'écran.
- **Une seule question lui reste** :
  1. La vérification du **Nachweis.pdf** (bon gabarit `lnw-fwd.pdf` ou `lnw-infrago.pdf`, et les
     sigles de fonction renommés) : commencée, **pas finie**. Ce qui est déjà lu : les deux
     gabarits datent du 02.10 ; `nachweisVorlage.js` construit ses lignes depuis
     `FUNKTIONS_KATALOG` (`code` et `kuerzel`), donc les sigles renommés (250 BAE, 400 ATWS BED,
     300 SAS) suivent le catalogue ; `lnw.js` n'écrit **pas** la fonction dans le PDF original
     (seulement nom, von, bis, pause). À finir : confirmer qu'aucun sigle n'est écrit en dur et
     que le gabarit choisi suit le client (FWD, InfraGO, FSG).
- **Trois faits graves à garder en tête** :
  - **Perte muette d'une saisie du plan** (production, préexistant) : cause confirmée,
    `App.jsx:2421` (`if(!weeks[ix])return d;`) — la sauvegarde vise la semaine par **indice** ;
    si `data.weeks` bouge entre le geste et son traitement, le geste est jeté sans un mot.
    Correctif O1 au train 4 (viser par tag, et parler). Mon correctif voisin (magasin du plan)
    est `9d0963d99`.
  - **Escalade possible des droits** : un trigger reconstruit `app_state_bereich_override` depuis
    `value.schreibrechte` du blob `app:stammdaten`, qui est écrivable par le domaine « plan »
    (donc par l'Einsatzleiter). Garde serveur écrite par Essai cloud (`1ced00468`), train 4.
  - **Données personnelles** : 17 captures plein page portant des noms hors jeu ont été retirées
    de la tête de `sim5/kampagne` (`e9e8079ee`) ; **l'historique les contient encore**, et aucune
    purge n'a été faite (elle réécrirait les branches des autres). Consigne aux lignes : plus de
    capture plein page d'une liste de personnes.

## 6. Comment travailler (ce qui a marché cette nuit)

- Tenir le journal `COORDINATION.md` à chaque fait, avec l'**heure réelle** (`date`, jamais une
  estimation) et le sha ; pousser sur les deux branches.
- Écrire chaque ordre de Wilfrid **avec ses mots exacts** en tête du §0 bis de
  `CONSIGNES-SIM5.md` (insertion juste après la ligne
  `## 0 bis. Les décisions de Wilfrid, déjà tranchées`), puis le router au coordinateur par
  `SendMessage` avec un preneur, un banc rouge d'abord, un train.
- **Vérifier soi-même** ce qu'une session annonce : un sha, un diff, un build, une lecture SQL.
  Trois fois cette nuit un agent s'est trompé, et la vérification a sauvé la pose.
- Pour la production, **lecture seule d'abord** (API de gestion), jamais d'écriture de données.

---

## 7. TON PREMIER GESTE, MAINTENANT

1. `ListAgents` pour retrouver le coordinateur, puis écris-lui :
   « Reprise de la coordination principale depuis un autre compte. Train 3 : staging posé
   (build index-B41FnQFB.js, sept migrations, notify), production à faire. Donne-moi l'état des
   PREUVES D'ÉCRAN TRAIN 3 et ce qui manque. »
2. `cd C:\Users\wilfr\AppData\Local\Temp\josan-sim5-koord`, puis `git fetch` et
   `git merge --ff-only origin/sim5/kampagne` ; lis la fin de
   `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/COORDINATION.md` (les 200 dernières
   lignes) et la tête du §0 bis de `CONSIGNES-SIM5.md`.
3. Dès que les preuves d'écran sont là, ou que tu as tranché qu'elles suffisent : **pose la
   production du train 3** par les quatre gestes du paragraphe 2, puis journalise « POSE FAITE ».
4. Puis enchaîne le **train 4** avec le coordinateur, même protocole.
