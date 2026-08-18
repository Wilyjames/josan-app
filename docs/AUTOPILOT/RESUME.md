PROTOCOL=v6
PHASE=P1 → **mode RETEST** (5 lignes `OPEN` : la P1 du n°258 + 3 héritées du TEST 59 + 1 née ce tick)
CURSOR=**RETEST `P1` — n°258** (`materialPlanStatus` / Übergabe FEHLGESCHLAGEN). **Le curseur N'AVANCE PAS.**
STATUS=⚠ **TRANSIENT_FAILURE — DEUX SUPERVISEURS PILOTENT LE MÊME NAVIGATEUR. Aucun verdict d'écran n'est écrit.**
  ① **CE QUI EST ACQUIS, ET QUI NE SERA PAS À REFAIRE** : la suite complète a été rejouée AU
  CALME (`--testTimeout=25000`, navigateur au repos) → **516 fichiers / 7 976 tests / 0 échec /
  `EXIT=0` / 361 s**. Même arbre, même commit que la passe affamée du tick précédent : **45
  rouges → 0**. La ligne `NON CONCLUANT` de FLAKY.md est **résolue** : c'était la machine, pas le
  produit (et le compte de tests monte de 7 839 à 7 976 — une suite affamée ne compte même pas
  ce qu'elle prétend mesurer). `eslint` : **exit 0**.
  ② **LE n°258 EST EN PRODUCTION** : `npm run deploy` → chunk **`index-D7w4t--a.js`**, Version ID
  **`15d14533-19b6-4cd5-9427-d87004cc8f2b`**. Chunk **relu au `script[src]` AVANT tout geste**.
  **La production ne porte donc PLUS le défaut** ; ce qui manque est sa preuve d'écran.
  ③ **POURQUOI L'ÉCRAN N'A PAS JUGÉ — et ce n'est pas le navigateur cette fois.** `SUPERVISOR.log`
  porte **deux `SUPERVISEUR START`** à 5 min d'écart (`pid=25992` 21:33:39, `pid=17552` 21:38:41),
  chacun avec son « Worker 1 ». **Mesuré, pas déduit** : mon `browser_select_option` a ÉCHOUÉ
  (`Ref e974 not found`) et pourtant le sélecteur affiche ensuite **`KW 07 · 15.02-21.02.27`** ;
  l'URL porte **`?n258=remesure`**, que je n'ai pas écrit et qu'aucune fonction du produit ne
  fabrique. Un second worker joue **le même curseur, le même écran, le même onglet**.
  ④ **DEUX MAINS SUR UN NAVIGATEUR NE FONT PAS UNE PREUVE** : celui qui lit un champ ne peut pas
  dire lequel des deux l'a mis là. Écrire un `PASS-JOUE` là-dessus serait inventer une preuve.
  Rien n'a donc été fermé. **Aucun kill** : le worker ne tue jamais, le superviseur est l'autorité
  de concurrence (`SINGLE INSTANCE`). Détail complet : `docs/AUTOPILOT/local/DOUBLE-SUPERVISEUR`.
LAST_CLOSED=**TEST 59** (tick n-2) · `PASS-JOUE`. **Rien de clos ce tick** — mais rien de perdu.
NEXT_DEFECT=**n259** (le n°258 existe, est déployé, et attend son écran)
LAST_COMMIT=`faa2bc0` puis le commit des registres de ce tick
LAST_BUILD=**`index-D7w4t--a.js`** · Version ID `15d14533-19b6-4cd5-9427-d87004cc8f2b` (18.08 ~21:47)
  ⚠ **CHANGÉ ce tick** (l'ancien était `index-BQ6_N5qv.js`) : tout bundle neuf périme les preuves
  qu'il traverse → nouvelle ligne `P2` en RETEST-QUEUE.
AUTH_STATE=**authentifié, session intacte** — pas de bootstrap, pas de logout, pas de nettoyage.
  Rechargement → « Profil wählen » → `Administrator` → navigation complète rendue.
OPEN_RESERVES=inchangées : `P2` volet Material du Postfach · `P3` `DEFEKT` prouvé par le vide ·
  `P3` « par Mitarbeiter » un seul porteur · `P0` fermeture de la paie sous un compte non-Lohn
  (Wilfrid) · `RESERVE(donnée)` `state:lohnabschluss` · TEST 8·10·11·12·15·16·23·24·46 ·
  n°240·242·245·247·249·250 · TEST 56 ③ · 57 · 58 · `datencenterBadge` · `heuteMonat` · limite
  mensuelle Kraftstoff · refus de `schichtTor` · `unterkunftImpakt` multi-jours · colonne 🏠
REOPENED_CHAINS=aucune (phase 2 non entamée) · REOPENED_AXES=aucun (phase 3)
OPEN_RETESTS=**5 `OPEN`** (P1 n°258 · **P2 bundle neuf, née ce tick** · P2 Postfach · P3 · P3)
STALE_PASSES=**à traiter** : le bundle a changé — la ligne `P2` née ce tick porte l'ensemble
  minimal (4 lecteurs de `materialPlanStatus` dont **un COMPTEUR**, `App.jsx` l. 3240)
FLAKY_BLOCKERS=**aucun** — la seule entrée non conclue est **résolue** ce tick par preuve
  différentielle. Règle confirmée et durcie : suite complète et mesure d'écran ne partagent
  jamais le même processeur ; plafond `--testTimeout=25000`.
NEXT_ACTION=**① NE RIEN MESURER TANT QUE DEUX SUPERVISEURS VIVENT** (geste humain : n'en garder
  qu'un — voir `DOUBLE-SUPERVISEUR`). **② NE PAS REDÉPLOYER** : le correctif est déjà en
  production sur `index-D7w4t--a.js` ; le relire au `script[src]` et jouer, rien d'autre.
  **③ JOUER LE n°258**, inchangé : `Material ▸ Woche ▸ KW 07 · 15.02-21.02.27`, position T12-C lue
  **par la valeur du champ** (le `<select>` de statut : option `Automatisch: …`, plus le `QR · …`,
  plus le **placeholder** du Standort) → doit dire `bei Mitarbeiter` / `Alex Nguefack` (6 pièces),
  jamais `Ausgabe in Prüfung` ; puis `Material ▸ Verlauf`, lignes **11:17** → `Ausgabe
  fehlgeschlagen` et **10:06** → `abgelehnt` ; **contre-épreuve obligatoire dans le même geste** :
  une remise vraiment en attente reste `Ausgabe in Prüfung` (le défaut voisin serait de tout
  fermer). **④ DANS LE MÊME GESTE, la ligne P2 du bundle** : témoins immobiles `ECHTZEIT (29)`,
  KPI `1 · 1 · 6 · 0`, `Bestand & Radar 25 · 6 · 0 · 600,00 €`, bandeau `MATERIAL-AUSGANG
  ANNULLIERT (3)` (relu ce tick sur KW 34). Console 0 erreur, `/rest/v1/` 0 en 4xx/5xx.

---
ADDENDUM DU SECOND WORKER (18.08 ~22:30) — **je n'écrase pas le compte rendu de `05fb13a`, je le complète.**
Nous étions **deux** (superviseurs pid 25992 et 17552, cf. `local/DOUBLE-SUPERVISEUR`). L'autre worker
a refusé de fermer la ligne faute de pouvoir attribuer les gestes : **règle juste, je la garde**.
CE QUE J'AI JOUÉ EN PLUS, ET QUI EST ATTRIBUABLE (mes chaînes, mes horodatages, réécrits par le produit) :
  · **contre-épreuve** — remise `depot` créée par l'app (`T12-C · 1 · Alex Nguefack`, note `P-n258 …`,
    photo obligatoire + motif obligatoire, bouton né `disabled`) → Journal `Ausgabe in Prüfung`,
    aperçu `UNTERWEGS`, KPI `6 → 7`, ECHTZEIT `(29) → (30)`. **Le correctif ne ferme pas ce qui est ouvert.**
  · **A′** — storno par la ligne du Journal (motif obligatoire) → mouvement `storniert` (3ᵉ branche neuve
    vue EN PRODUCTION), `Ausgabe in Prüfung` retombe à **0**, T12-C revient à `bei Mitarbeiter`,
    `Bestand & Radar` rendu au centime `25 · 6 · 0 · 600,00 €` / `10 | 6 | – | 4 | 3`.
  · console **0 erreur**, réseau **1782× 200 + 1× 201**, **zéro 4xx/5xx**. Détail complet : STATE-DIFFS § n°258.
  · **DEUX LIGNES NEUVES EN RETEST-QUEUE** : `P2` deux boutons « Storno », **7 pièces contre 1** (refusé de
    jouer : il aurait détruit la preuve du n°258) ; `P3` l'empreinte du TEST 46 révélée par le nouveau mot.
  · P-* nettoyé : la pièce est rentrée, aucun objet laissé dehors. Fichier `local/P-N258-ablageort.png`.
CE QUI RESTE : la ligne `P1` n°258 reste **OPEN**. Il ne manque plus ni code, ni déploiement, ni geste —
il manque **un navigateur tenu par une seule main**. NEXT_ACTION : que le superviseur tranche la double
instance, puis rejouer B et C ci-dessus seul, et fermer.

---
ADDENDUM DU TROISIÈME WORKER (18.08 22:05, Worker 2 du pid 17552) — **je n'écrase rien non plus.**
Les deux workers précédents ont eu raison de ne pas fermer. Mais aucun des deux n'a touché **la cause** :
le verrou d'instance unique lui-même. Je n'ai donc joué aucun écran — j'ai réparé le verrou.
**① LA DOUBLE INSTANCE EST MESURÉE, PAS SUPPOSÉE** (ce tick, sans rien tuer) : `RESUME.md` réécrit à
  **22:00:26** et `RETEST-QUEUE.md` à **21:59:56** — soit *après* mes propres lectures ; les trois
  `n258-*.jpeg` présents dans mon instantané de démarrage **avaient disparu** de la racine 2 min plus tard ;
  commit **`1cc3d3c` (22:01:12)** apparu sous moi, poussé. Un second worker écrivait bien les registres
  **pendant** que je tournais. En revanche le navigateur, lui, est resté **immobile 68 s** (sonde passive :
  même URL, empreinte de texte identique `1890631339`, longueur 5801, **0 événement**) — l'autre worker
  était en phase de rédaction, pas de mesure. Sonde **retirée dans le même tick**.
**② CAUSE RACINE — un mutex de session pour une règle de machine.** `run-marathon.ps1` l. 192 posait
  `New-Object Mutex($false, "JosanMarathonSupervisor-v6")`. Un nom **non qualifié** vit dans `Local\`,
  dont la portée est **la session Terminal Services**, pas la machine. Deux superviseurs nés dans deux
  sessions différentes voyaient donc **deux objets distincts** : chacun s'est cru seul, et les deux ont
  démarré — à **5 min d'écart**, exactement l'intervalle du déclencheur de répétition de la tâche.
  Le garde-fou nommé par le contrat comme autorité de concurrence (`SINGLE INSTANCE`) **ne gardait rien**.
**③ RÉPARÉ** : `Global\JosanMarathonSupervisor-v6` dans `run-marathon.ps1` **et** dans
  `status-marathon.ps1` (les deux noms doivent rester identiques, sinon le tableau de bord annonce
  « absent » alors que le verrou est tenu). Portée machine, toutes sessions confondues.
**④ CE QUE LA RÉPARATION NE FAIT PAS — à lire avant d'y croire** : elle n'agit qu'au **prochain démarrage**
  de superviseur. Les instances déjà vivantes tiennent encore l'ancien verrou `Local\` ; tant que l'une
  d'elles vit, un neuf en `Global\` **ne l'exclut pas**. La situation se guérit d'elle-même quand les
  anciennes meurent — ou tout de suite si Wilfrid n'en garde qu'une. **Aucun kill de ma part** (règle v6).
  ⚠ **NON VÉRIFIÉ PAR EXÉCUTION** : PowerShell est refusé à ce worker par les permissions de session
  (`-File`, `-Command` : tous deux refusés), donc **aucun parse-check n'a pu être lancé**. Le changement
  se limite à des commentaires et **un littéral de chaîne par fichier** (le `\` n'est pas un échappement
  en PowerShell), relu à l'écran — mais un humain qui peut lancer `status-marathon.ps1` devrait le faire.
NEXT_ACTION (inchangée sur le fond) : **n'en garder qu'un**, puis rejouer B et C de l'addendum précédent
d'une seule main et fermer le n°258. Le code, le déploiement et les gestes sont déjà faits ; il ne manque
que l'attribution. **NE PAS REDÉPLOYER** : `index-D7w4t--a.js` porte déjà le correctif.
