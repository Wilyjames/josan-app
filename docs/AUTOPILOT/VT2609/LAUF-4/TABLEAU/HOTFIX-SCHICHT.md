# HOTFIX-SCHICHT · visibilité et Bestätigung des Schichten · ligne d'état

Branche `coord/hotfix-schicht`, base `0da52d588` (= prod, `k3/deploy-t21`). Brief :
`coord/uebergabe:lots/hotfix-schicht-sichtbarkeit.md` (+ messages du coordinateur du 06.11).

**06.11 · RENDU** ·
- A/B : `planSenden.js` — `schichtFreigegeben` sans exception de jour ; `weltFuerMa` vide
  les cases non envoyées à partir de la semaine en cours ; `zelleSichtbar` cache la
  Schicht d'aujourd'hui ou plus tard datée après l'envoi (décision confirmée) ; une
  semaine ENTIÈREMENT passée jamais envoyée reste visible, jamais bestätigbar (variante b).
- C : `zwillingBlase.js` (magasin + localStorage) branché par jeton (App.jsx 523, 7110) ;
  PlanungsPanel retrouve le brouillon d'un Zwilling actif.
- D : un seul bouton « Wochenplan bestätigen » (`maPlanLogik.js`) ; après un update il ne
  confirme que l'update (`wochenplanBestaetigen.js`, hook) ; Wortlaut n° 558 déclaré.
- E : banc `hotfix-0611-schicht-sichtbarkeit` (29 cas, 17 rouges sur 0da52d588), 18/18 mutants
  tués ; 159 fichiers de bancs voisins verts (2157 cas).
- Captures 390 px clair/sombre : `RAPPORTS/HOTFIX-SCHICHT/` (données démo).
- Restes signalés : masquage côté client seulement ; le miroir RPC `woche_bestaetigen`
  (relationnel, dualSchreiben) confirme côté serveur toutes les offen/pendeln de la
  semaine ISO ; la démo n'a pas de `state:wa` (l'employé démo ne voit rien avant
  « Plan senden ») ; merge-tree vs ma-erreichbarkeit : 2 conflits (corrigé le 06.11, m6 du relecteur) — `src/__tests__/audit-schirm-rendu.test.js` (hérité de la base) et `src/modules/bestaetigung/hooks.js` ; recette d'union du relecteur : `RAPPORTS/HOTFIX-SCHICHT/union-hooks.diff`
  (`src/__tests__/audit-schirm-rendu.test.js`, présent aussi entre 0da52d588 et elle).

**06.11 · RPC (coord/hotfix-schicht-rpc, depuis 44bf4ae53)** · migration
`20261106150600_hotfix_schicht_woche_bestaetigen_nur_gesendet.sql` (numéro réservé par le
coordinateur, posée par lui) : `schicht_bestaetigbar_fuer_ma` (même règle que le client :
envoyé ET pas daté après l'envoi, jour passé excepté) et `woche_bestaetigen` à l'identique
+ ce filtre. Banc PGlite `hotfix-0611-rpc-woche-pglite` : parité JS↔SQL (14 cas × 7 jours),
RPC rouge sans le fichier / vert avec, joué ×2 ; 7/7 mutants SQL tués.

**06.11 · EN COURS (au-dessus de 44bf4ae53)** ·
- a) `bde3901ea` : une écriture du MA ne cache jamais sa Schicht (`stand.ma`, `planAm`).
- b) d) `25c077ee7` : après un update, le clic ne confirme que l'update (R7) ; banc `ausser` (M9).
- c) `06629459c` : la cloche « Schicht erfasst » suit l'envoi (`glockeFuerMaGesendet`).
- e) TABLEAU corrigé (2 conflits), `union-hooks.diff` versé. Après b), l'union de `hooks.js`
  prend aussi `faellige: wochenplanListe(week, wer, statusMap, { ausser }).faellige`.
- Ouvert : `lauf4/banc-spielen` ② — le monde VT2609 n'envoie jamais le plan, la cloche
  `durchfuehrung|M01` du 26.11 se tait désormais (question à la coordinatrice).

**06.11 · RPC, relecture (coord/hotfix-schicht-rpc, au-dessus de 303c0f97f)** · 150600 complétée
avant pose : juge à trois réponses (`schicht_sicht_fuer_ma`), refus/pendeln bloqués si jamais
envoyée, ouverts si datée après l'envoi (`schicht_antwort_richter`, après le gate d'idempotence) ;
KV fait foi ; espaces Unicode ; tampon MA par `plan` ; déclencheur `trg_05_status_richter` (UPDATE
direct). Banc `hotfix-0611-rpc-relecture-pglite` (14 cas). Client a)–e) fusionné pour la parité.
`union-hooks.diff` régénéré (fusion réelle 3d9565d99 × ma-erreichbarkeit 410ca576f, ESLint 0) : plus
de `faelligOhne`/`faelligeVon` ; `faellige: wochenplanListe(week, wer, statusMap, { ausser }).faellige`.
Sur hotfix-schicht-rpc (R7'), les deux appels prennent aussi `conf2: daten.conf2`.

**06.11 · mi-5 REFUSIONNÉ (coord/hotfix-schicht-mi5, fe2e3affe + hotfix-schicht-rpc 6afe3fdfb, B.hotfix)** ·
3 conflits : `planSenden.js` (imports `planAm` + `meineSchicht` ; `glockeFuerMaGesendet` de c) gardée
au-dessus du `schichtFreigegeben` par cellule de mi-5), `hooks.js` (recette `union-hooks.diff` + R7' :
`wochenplanListe(week, wer, statusMap, { ausser, conf2: daten.conf2 })`, au clic et pour `faellige` ;
`wer` partout ailleurs), banc D (hotfix-0611-schicht-sichtbarkeit). Assertions de source suivies à la
forme fusionnée (précédent 369a4ab3f) : hotfix-0611-nur-das-update:61 (`name|wer`) et
m3-zellname-schluessel:154/156 (`conf2`, `.faellige`) ; mutant `wer→name` tué par M3.
Bancs : 7 hotfix-0611 (dont mi5-maid, rpc-relecture, rpc-woche) 112/112 ; voisins 28 fichiers 522/522
après suivi M3. Build 0. Porte 2 : 0. Porte 1 : 1, IDENTIQUE sur fe2e3affe (portesCiteesInconnues
210180/210229, héritée de ma-erreichbarkeit ; table refabriquée à la pose), 0 sur 6afe3fdfb. ESLint :
seule `process` m3-zellname:14, héritée. App.jsx 22520, intouché. Base nommée a1f95e4a4 : absente
d'origin à 06.11 ; rebase sur la prod du train 23 au sha de A.

**06.11 · ronde relecture RPC (C.rel-rpc : RPC 6afe3fdfb et mi-5 9780c8c1d ACCEPTÉS avec mineurs, B.hotfix)** ·
RPC `cb6f608ac` : K1 carte temps réel régénérée (w2-datenschicht P04) ; m-1 banc « clé KV présente mais
vide » (150600:114), mutant M8 rouge. Bancs RPC 12 fichiers 141/141. mi-5 refusionné (conflit sur la carte
fabriquée : régénérée sur l'arbre fusionné). m-3 (parité client par cellule/maId ↔ 150600 par nom de fiche) :
LATENT, serveur plus strict, pas de fuite → reporté à une prochaine migration (169999 max, non posée), par
analogie avec la règle « aucune exception » (le refus est le côté sûr). m-2 : juste, aucun geste.

**06.11 · mi-5 REBASÉ sur la prod du train 23 (coord/hotfix-schicht-mi5-t23, base dcccbfb32, B.hotfix)** ·
Écarté du train 24 (conflits planSenden.js / PushEinladung.jsx). Fusion de e4fd7ea27 sur dcccbfb32,
branche neuve, aucune force. Conflits : planSenden.js (setMsgs = msgsOhneGleicheWiederholung de t23
+ verdict state:wa/state:wa_ohne par cellule de mi-5 ; les deux blocs de fin gardés), lohn/repository.js
(imports droits-fuites B2 gardés, darfLohnsaetze retiré : t23 ne l'emploie plus), echtzeitKarte.js
régénérée. PushEinladung.jsx : aucun conflit sur cette base. state:wa_ohne dans BACKUP_KEYS : ligne de
ma-erreichbarkeit 077e2e1c5 (MJ4) à l'identique. merge-tree 0 avec notif-bout-en-bout 5dd1562cf et avec
ma-erreichbarkeit 077e2e1c5. Bancs : 7 hotfix-0611 + 79 voisins + hygiene-base : 1164/1165 puis
backup-portee vert. Build 0, porte 2 : 0, porte 1 : 1 (table périmée, 0 sur dcccbfb32 ; refabriquée à la pose).
