# RENDU 08202eec — lot `t9-unterkunft-el-prime`

> Canal de secours : `send_message` vers `session_0191VVw41w8MN1WPX7jXawsh` a été
> REFUSÉ, non pas par une demande d'approbation mais par une erreur
> non rejouable du serveur — `elevated_session_untrusted_device` : « the session
> you named needs proof of a trusted device, and the server would not vouch for
> this session. Nothing was sent or changed. » Rien n'est parti. D'où ce fichier.

Tête du travail : **`08202eec`** (branche `t9-unterkunft-el-prime`, poussée).
Jalons : `31ff4f7e` le banc rouge, `550be9f4` le lot, `d01d64cf` la suite
d'ordre « UNE case, UN FAIT », `cc8285fe` ta correction I1, `08202eec` la fiche
de faits de la chaîne.
Banc ROUGE d'abord : **`31ff4f7e`** — 6 clauses, 6 rouges sur `09aa18e9f`,
chacune nommant son défaut (détection auto au plan sans Freigabe ; pas de case
EL ; rouge hors « coché-pas-logé » ; décocher-logé sans confirmation / clôture /
notification). Puis la correction, puis le vert.

## Ce qui est livré

**Deux fichiers NEUFS — tout le code neuf y vit.**

- `src/modules/unterkunft/elMarke.js` — LE FAIT COCHÉ, et rien d'autre : une
  marque par **(personne, chantier)** — décision ① — avec qui l'a dit et quand.
  Pas le jour : le droit au logement ne se découpe pas en lundi-mardi, sinon le
  manager lirait cinq réponses pour une seule question. Le même fait reposé
  n'écrit aucune ligne de Verlauf (Gate Sweep ⑦). Porte sérialisée,
  `torWache("unterkunft")`, lecture jamais refusée (un refus posé là viderait le
  Kasten entier).
- `src/modules/unterkunft/elPrime.js` — DEUX RÈGLES ET UN GESTE, sans React :
  - `ukPlanStufe` ne calcule AUCUN besoin — `maHausStatus` reste l'autorité
    unique ; elle dit seulement si le plan en parle. Un lit se voit toujours
    (vert / ambre, décision ③) ; coché-ou-freigegeben sans lit est le **SEUL**
    rouge ; une présomption de machine rend `null`, le plan se tait. `null`
    plutôt que `nicht_notwendig` : taire un besoin n'est pas affirmer qu'il n'y
    en a pas — l'infobulle aurait écrit « Wohnt nah » d'un homme qui habite loin.
    `hausStufeSeau(null)` rend « kein », donc les trois compteurs se taisent
    pareil.
  - `bedarfFreigegeben` **LIT** la Freigabe du dossier (`freigabeHinweis`, §A15,
    ce que la personne concernée voit déjà depuis le 22.10) : aucun second
    magasin qui divergerait dès le premier jour.
  - `elMarkeSchalten` réutilise le producteur du train 8 à cocher
    (`bedarfMelden` — aucun dossier neuf, aucune cloche neuve, la console du
    manager s'allume seule) et, à décocher un homme **DÉJÀ LOGÉ**, pose la
    question de la maison (`lib/frage.js`) **AVANT** toute écriture, clôt le
    dossier par la porte de retour existante avec son motif
    (`entscheidungZuruecknehmen`), puis prévient qui place
    (`dispo:unterkunft`, id déterministe) — décision ②.

**`src/legacy/App.jsx` — trois remplacements 1:1 :** l'appendice d'import,
`hausStufeVon` qui passe par `ukPlanStufe` et nourrit la règle des deux sources
(+ les deux `useQuery` sur la même ligne), et la case dans la cellule 🏠 du
Kasten. Les cinq lecteurs de `hausStufeVon` et les trois compteurs du plan
suivent par `hausStufeSeau` sans qu'une ligne d'écran change.

**i18n :** six mots neufs dans les cinq blocs (fr, en, tr, pl, ro).
**Digue wortlaut-444 :** jugée au banc sur les deux fichiers neufs — aucune
couleur en dur, aucun `font-weight`.

## numstat — les fichiers 1:1 (n = m)

| fichier | numstat | `wc -l` |
|---|---|---|
| `src/legacy/App.jsx` | **4 / 4** (contre `09aa18e9f`, 6 remplacements 1:1 en deux passes) | **22593** (invariant) |
| `src/modules/unterkunft/planBedarf.js` | **4 / 4** | **139** (invariant) |
| `src/i18n.auto.js` | 35 / 0 | (append seul, 5 blocs) |
| `src/__tests__/sim5-unterkunft-el-prime.test.js` | neuf | — |
| `src/modules/unterkunft/elMarke.js` | neuf | — |
| `src/modules/unterkunft/elPrime.js` | neuf | — |

**Intouchés, vérifiés par `git diff --stat` vide :** `src/lib/torwache.js`
(l. 68-93), `src/modules/unterkunft/repository.js` (**2271 lignes exactement**),
`src/modules/unterkunft/components/` — donc rien avant
`UnterkunftUebersicht.jsx:795`. **Aucun artefact fabriqué** n'est committé
(`docs/AUTOPILOT/VT2609/LAUF-4/*.json`, `gate-sweep.json`, `*.kontrolle.json`).

## Codes NUS des bancs

| banc | code |
|---|---|
| `sim5-unterkunft-el-prime` sur `09aa18e9f` (ROUGE voulu) | **1** — 6 rouges / 6 |
| la version FINALE du banc, rejouée sur un worktree détaché en `09aa18e9f` | **1** — 6 rouges / 6 |
| `sim5-unterkunft-el-prime` sur `d01d64cf` | **0** — 6 / 6 |
| les sept bancs ensemble (le mien + `t8-bedarf-vom-plan` + `t7-unterkunft-sichtbar-am-plan` + `n149` + `agenten-r13-faelle-blind` + `agenten-reparatur-app-die-schale-der-drei-loecher` + `sim5-a15-le-plan-decide-le-manager-cherche`) | **0** — 66 / 66 |
| `npx eslint` (les fichiers touchés) | **0** |
| `npm run build` | **0** |

La deuxième ligne est celle qui compte : le banc n'a pas été réécrit POUR la
correction. Sa version finale, posée sur l'arbre d'avant le lot, rend toujours
six rouges — elle juge donc encore les quatre défauts d'origine.

La suite complète n'a pas été jouée : elle n'est pas pour ce lot.

## Décisions prises seul — à relire

1. **Un défaut mesuré par le banc, corrigé À LA CAUSE** (c'est le 4+/4− de
   `planBedarf.js`). `gleicherMann` promettait en commentaire qu'« un ref nu
   (« m10 » ou « Tobias Kern ») vaut pour l'un et pour l'autre » et ne le tenait
   pas : en recopiant le ref dans LES DEUX champs, un **NOM** nu devenait un ref
   COMPLET, la règle « l'identifiant d'abord quand les deux en ont un »
   s'appliquait, et « Tobias Kern » ne trouvait plus un dossier portant
   `mitarbeiterId: "m10"`. Or l'écran du plan (`hausStufeVon`) ne connaît QUE le
   nom : la case aurait été aveugle. Le ref COMPLET garde sa règle intacte —
   c'est l'identifiant qui sépare deux homonymes.
2. **Le 🔍 du train 8 est CONSERVÉ tel quel**, et le déclencheur `stufe="fehlt"`
   est bien retiré — autrement : `stufe="fehlt"` ne NAÎT plus d'une détection
   automatique, puisque `hausStufeVon` passe désormais par `ukPlanStufe`. Le
   cocher EL devient donc le déclencheur **sans toucher `bedarfKnopfZeigen`**,
   et les bancs t7/t8 restent verts au caractère près.
3. **Attribution des commits — TRANCHÉ, et appliqué.** J'avais signé mes
   commits `Co-Authored-By: Claude Opus 5` avec **ma** session, en disant
   pourquoi : cette fenêtre tourne sur Opus 5, et signer un autre modèle
   m'allait mal. Wilfrid a tranché — « aligne la signature avec celle de la
   campagne » — et c'est fait : les sept commits de ce lot portent désormais
   `Co-Authored-By: Claude Fable 5` et `session_0191VVw41w8MN1WPX7jXawsh`,
   comme le tien. **Les messages seuls ont changé : aucun contenu.**
   `git diff` entre l'avant et l'après est VIDE et l'arbre de la tête est le
   même (`bf150138`) ; ton commit I1 est intact **au byte près** (diff de son
   message : aucune différence). En revanche **tous les hashes ont bougé**,
   le tien compris — son parent a changé, c'est mécanique : `cfe993489`
   s'appelle maintenant **`cc8285fe`**. La table des jalons ci-dessus porte
   les nouveaux. Poussé en `--force-with-lease`, sur cette branche seulement.
4. **Aucune page `TABLEAU/` créée** : les lots de train t7 et t8 n'en ont pas.
   Je n'invente pas de travail.

## Le point resté ouvert est TRANCHÉ (ordre du 24.10, livré en `d01d64cf`)

« `checked = markiert || freigegeben`, banc compris. » C'est fait, et cela
ferme un vrai défaut : la case ne lisait que la marque de l'Einsatzleiter
quand le ROUGE lisait déjà la marque OU la Freigabe. Un dossier freigegeben
par le manager SEUL peignait donc la cellule en rouge avec la case DÉCOCHÉE —
l'œil lisait deux vérités pour un seul homme, et la case invitait à cocher un
droit déjà accordé.

`elBerechtigt` (elPrime.js) est maintenant le SEUL endroit où ce « ou »
s'écrit. `ukPlanStufe` ne reçoit plus deux booléens à recoller mais LE droit
(`berechtigt`), et la cellule du Kasten lit la même réponse : le rouge et la
case ne peuvent plus se contredire, et une troisième voix qui accorderait un
droit tiendrait en une ligne. Décocher une case cochée par la seule Freigabe
du manager suit exactement le chemin de la décision ② — question, clôture,
avis — sans une ligne de code de plus. Deux clauses du banc interdisent le
retour en arrière : `markiert:elMarkeGesetzt(` ne doit plus paraître dans
App.jsx, et la règle ne lit la marque qu'une seule fois.

Plus rien d'ouvert sur ce lot.


---

# MISSION COMPLÉMENTAIRE — la fiche de faits de la porte (`08202eec`)

La fiche de `unterkunftElMarkeRepository.setzen` est écrite dans la table
FAKTEN de `scripts/v10/lauf4/kontrollen.mjs`, posée juste après sa voisine de
cellule (`unterkunftRepository.tagSetzen` : même écran, même colonne 🏠, dont
j'ai repris la forme autant que celle de `chatRepository.dispoSenden`).

Tout est **mesuré à la source**, chaque `quelle` avec chemin:ligne. `recht` :
`torWache("unterkunft")` (elMarke.js:115), porte sérialisée (l.113). `doppel` :
la garde `gesetzt === !!da` (l.90), AVANT toute écriture. `idempotenz` : ta
Kennung de `cc8285fe` (l.93) et le dédoublonnage (l.98). `cas` : deux
chantiers, deux marques — décision ①. `audit` :
`unterkunft_el_marke_gesetzt`/`_entfernt` (l.100-102). Les cinq blocs `ohne` :
CLOSED MONTH (M2, mesuré — 0 verrou de mois dans le fichier : la marque ne
déplace ni euro ni nuit), MISSING REASON (G0 — `setzen` ne prend pas de
`grund` ; le motif vit à l'autre bout, `entscheidungZuruecknehmen`,
repository.js:2028), IDEMPOTENCE (I0), RÜCKWEG (R0 — la MÊME porte défait,
`gesetzt: false`), NOTIFICATION (N0 — mesuré, cette porte ne sonne pas ; le
cocher sonne par `entscheidungFesthalten` chez les trois profils de
`UNTERKUNFT_ENTSCHEIDUNG_EMPFAENGER`, repository.js:1748/2013, et le
décocher-logé par elPrime.js:206-215).

## Trois choses que tu dois savoir, parce qu'elles s'écartent de ta demande

**① LE BLOCAGE N'ÉTAIT PAS REPRODUCTIBLE SUR CET ARBRE.** Mesuré avant
d'écrire : ma porte **n'est pas dans le Gate Sweep committé** (684 portes dans
`src/diagnose/gate-sweep.json`, 43 `unterkunft*`, aucune n'est celle-ci), donc
`bericht.fehlendeFakten` était **vide**. `node scripts/v10/lauf4/kontrollen.mjs`
sortait déjà **0** avec « 3234 gestes sur 16 jours », et
`kontrollen-motif` + `kontrollen` passaient **14/14**. Le compteur non vide
s'appelle `kontrollFaktenFehlen` (4 entrées, aucune n'est ma porte), pas
`fehlendeFakten`. Ton relevé vient d'un sweep **régénéré chez toi** ; le
mécanisme que tu décris est exact (l.474-476 → 0 jour, sortie 1 l.1989), mais
il ne se déclenche qu'avec ma porte dans le sweep. J'ai donc validé la fiche
en **injectant** l'entrée de la porte dans le sweep passé en paramètre à
`erzeugeKontrollen` (son argument, l.433), par un script jetable hors dépôt —
une mesure, pas une supposition.

**② J'AI DÛ TOUCHER App.jsx, en plus de `kontrollen.mjs`.** Tu demandais
« le `ankerName` RÉEL que ton lot a posé sur la case » : **il n'y en avait
aucun**, je n'en avais pas posé. Une ancre inventée part en `ankerVorschlag`
et échoue devant Chrome (l.524-526). Elle est donc posée pour de vrai —
`data-anker="wochenplan.unterkunft-berechtigt"`, remplacement 1:1, App.jsx
reste à **22593** lignes — avec les clefs de rangée
`data-tag`/`data-kasten`/`data-zeile`/`data-ma`/`data-baustelle`, parce que la
case se répète par (homme, jour) dans le Kasten et que le littéral seul n'est
pas unique (la leçon d'ANC1 sur `todoPruefungAufheben`). Mesurée :
`ankerPruefen` rend `{ anker: ["wochenplan.unterkunft-berechtigt"], quelle:
"src/legacy/App.jsx:10872" }`, **sans** `vorschlag`. Deux clauses du banc t9
l'y maintiennent — d'où le banc dans le même commit.

**③ CE QUI N'EST PAS MESURABLE EST DIT, PAS INVENTÉ** (`zweifel`, six points).
La porte est née le 24.10, après l'écriture du Drehbuch : **aucune ligne ne
joue la case**. Le jour est donc CONSTRUIT sur deux lignes mesurées du 28.11 —
l'Einsatzleitung joue le Kasten par ses ancres (`DREHBUCH-14-TAGE.md:407`) et
M01 a sa Schicht sur VT2609-B05 Darmstadt (`:380`) — et non scripté. `funktion`
reste **vide** : aucun szenario de `seiten-abdeckung.json` ne peut servir une
porte plus jeune que lui. Le nom affiché « Jonas Weber » est **dérivé** de
l'identifiant mesuré `m01-jonas-weber`. Je n'ai pas fabriqué de preuve pour
faire taire un instrument — c'est la règle que `kontrollen.mjs` s'écrit à
lui-même l.462-463.

## Codes NUS de la mission complémentaire

| essai | code |
|---|---|
| `node scripts/v10/lauf4/kontrollen.mjs` | **0** — « 3234 gestes sur 16 jours ; 0 faute(s) de schéma ; 0 fichier(s) réécrit(s) » |
| le même, **sweep injecté** (validation réelle de la fiche) | **0** — `fehlendeFakten` 0, 16 jours / 3240 gestes, 7 gestes nomment la porte, 0 `kontrollFaktenFehlen`, 0 `ankerNichtImCode`, 0 `ohneSchirmLesen` pour elle |
| `kontrollen-motif.test.js` + `kontrollen.test.js` | **0** — 14 / 14 |
| mes sept bancs (dont t9 6/6) | **0** — 66 / 66 |
| le banc t9 rejoué sur `09aa18e9f` | **1** — 6 rouges / 6 |
| `npx eslint` · `npm run build` | **0** · **0** |

**Aucun artefact fabriqué n'est committé** : la chaîne a réécrit 0 fichier,
`docs/` est intact, `src/diagnose/gate-sweep.json` n'est pas touché. Les trois
seuls fichiers du commit sont `scripts/v10/lauf4/kontrollen.mjs`,
`src/legacy/App.jsx` (l'ancre, 1:1) et le banc t9.

---

# CANAL — l'essai demandé, et son résultat (ordre de Wilfrid relayé par d2)

**Essai fait une fois, comme demandé.** `send_message` vers
`session_0191VVw41w8MN1WPX7jXawsh` (message « CANAL OK el-prime ») : **refusé**,
`elevated_session_untrusted_device`, non rejouable. Rien n'est parti.

**Et `confirm_repository_trust` n'est PAS appelable sur ce refus** : son contrat
exige le `content_digest` (64 hex) que le refus aurait donné, « exactly ». Ce
refus-ci n'en porte aucun — son texte entier est : « the session you named needs
proof of a trusted device, and the server would not vouch for this session.
Nothing was sent or changed. Tell the user what you were trying to send, and
that they can send it themselves by opening that session in the Claude app on a
trusted device. » Pas de digest, donc pas de carte à poser chez Wilfrid : en
inventer un serait appeler la porte avec une valeur fausse. Canal fichier, donc.

## ① Ton « 686 portes » clôt mon observation

À 684 ton sweep ne listait pas encore `unterkunftElMarkeRepository.setzen` : la
fiche était posée mais **non exercée** (c'est pourquoi j'avais validé par sweep
injecté). À 686 elle l'est, et `0 rot`. Plus rien d'ouvert de mon côté là-dessus.

## ② UN POINT À VÉRIFIER DE TON CÔTÉ — décalage de calendrier, de mon fait

Wilfrid a ordonné d'aligner la signature de campagne. J'ai donc réécrit les
messages des sept commits du lot (`Co-Authored-By: Claude Fable 5` + ta session)
et poussé en `--force-with-lease` sur **ma** branche. Conséquence mécanique :
**tous les hashes ont bougé, ton I1 compris.** `cfe993489` n'existe plus sur ma
branche — il s'appelle **`cc8285fe`**.

Le contenu est **identique** (`git diff` avant/après vide, arbre de tête
`bf150138` inchangé) et ton message est intact **au byte près**. Mais si le
train 9 (`030a4e31f`) a fondu `cfe993489` **avant** mon push, il référence un
commit qui n'est plus sur ma branche : la fonte reste juste quant au CONTENU,
c'est la traçabilité par hash qui décroche. À toi de trancher — refondre sur
`cc8285fe`, ou garder la fonte telle quelle en notant la correspondance.

Une **ref locale de secours** garde l'ancien historique (`93423a3a`) si tu veux
comparer ; elle n'est pas poussée.

**Jalons redatés** : `31ff4f7e` banc rouge · `550be9f4` le lot · `d01d64cf`
« UNE case, UN FAIT » · `cc8285fe` ton I1 · `08202eec` la fiche FAKT.

Codes nus inchangés : `kontrollen.mjs` **0** · `kontrollen-motif` + `kontrollen`
**0** (14/14) · mes sept bancs **0** (66/66) · banc t9 rejoué sur `09aa18e9f`
**1** (6 rouges/6) · eslint **0** · build **0**.

Standby silencieux à partir d'ici.

---

# RÉVEIL — le rouge de la clause ③, et un second rouge qui n'est PAS à moi

## ① Clause ③ : le plan ne parle plus que d'une attribution réelle (`d0d0b399`)

**Vérifié à la source avant d'agir** (on m'avait passé une prémisse fausse plus
tôt dans la journée) : `f57c34cf9` est bien **de la main de Wilfrid**, auteur du
commit, 24.10 à 13 h 22, captures de production à l'appui après la pose de la
KW 44. Son diff sur `planAnzeige.js` fait exactement ce qu'on m'en disait :
`ukPlanAnzeige` ne peint plus **aucun** état dérivé. Le rouge de ma clause ③
est donc **réel et à moi**.

**La chronologie tranche.** Décision ③ de mon concept du matin : « le ROUGE
n'apparaît que pour coché mais pas logé ». Son mot de 13 h 22 est postérieur —
un mandat ne survit pas à la réponse de celui qui l'a donné. Le rouge
« coché mais pas logé » **quitte le plan**.

**Ce que je change, et ce que je ne touche pas.** `planAnzeige.js` et son banc
`t7` appartiennent au hotfix : je n'y touche pas, et ma clause **ne recopie pas
sa loi** (une seconde copie divergerait au premier correctif) — elle juge ce
qui est à moi, `ukPlanStufe`, et le chemin qui reste. Dans `App.jsx` (1:1,
22593 lignes inchangées) le style **en ligne** de la cellule 🏠 était le **seul
endroit que le commit de Wilfrid n'atteignait pas** : il peignait encore le
cadre rouge et son ombre sur un état dérivé. Le cadre exige maintenant un lit
**posé**, comme la puce. La doctrine est inscrite dans `ukPlanStufe`.

**Ce « fehlt » reste, parce qu'il ne peint pas : il COMPTE et il DÉCLENCHE.**
La bannière et les deux compteurs du plan (`hausStufeSeau` → « fall »), le
geste 🔍 du Kasten, l'infobulle. Le chemin complet de « coché mais pas logé »
reste **entier** : la case cochée, le dossier A15, la console
Unterkunft → Entscheidung, le repère ⛽ (269 ③ / 273 ③).

**La clause tient sur les DEUX arbres**, mesuré : rejouée sur un worktree
**fondu** (mon lot + `planAnzeige.js` et le banc `t7` de `f57c34cf9`), elle rend
**6/6** et `t7` rend **5/5** — 11 verts. Elle n'appelle `ukPlanAnzeige` que sur
le cas où l'ancienne et la nouvelle loi s'accordent : un lit posé.

## ② K-1676 : le rouge est réel, la réparation N'EST PAS à moi

La session de pose a signalé que mes deux codes de journal
(`unterkunft_el_marke_gesetzt` / `_entfernt`, `elMarke.js:101`) n'ont pas de
libellé dans `AKTION_LABEL`. **Reproduit ici** : le banc
`k1676-aktionen-sprechen-sechs-sprachen` sort 1, clause ②, « sans libellé ».

J'avais écrit les deux entrées, puis **la pose a annulé la demande** : elle les
écrit elle-même, pour ne pas créer deux réparations de la même chose (le piège
des jumeaux d'inégale richesse, que ce dossier a déjà payé aujourd'hui). **J'ai
donc retiré ma version avant tout commit** — `grep -c unterkunft_el_marke` rend
**0** dans `aktionen.js`, et rien n'est poussé. `aktionen.js` n'est PAS dans ce
commit.

**Sur le mot, je lui ai donné raison contre moi** (et n'ai pas pu le lui dire,
voir ③). J'avais choisi « Unterkunft-Berechtigung », pour une seule raison
valable : c'est déjà ce que mon lot dit à l'écran en cinq langues. Mais son
objection — « Recht » est le mot des droits de profil, il se lirait comme un
droit d'écriture — **vaut aussi contre « Berechtigung »** : `src/lib/torwache.js`
émet « Keine Berechtigung: Rolle „{rolle}" darf im Bereich „{bereich}" nicht
schreiben ». Son choix, **« Unterkunft-EL-Marke gesetzt / entfernt »**, suit le
patron mesuré du registre (`Unterkunft-<Nomen> <Partizip>`) et garde le « EL »
qui dit qui a coché. C'est le bon.

**Conséquence à connaître** : le journal dira « EL-Marke » là où le toast dit
« Berechtigung ». Deux mots pour un fait, sur deux surfaces — acceptable (un
registre d'actions a son patron), mais si la coordination veut UN vocabulaire,
c'est le côté **écran** qui doit bouger, et c'est **mon** fichier : un mot et je
change les toasts (i18n 5 blocs + App.jsx 1:1), sans toucher à `aktionen.js`.

## ③ Canal : je ne peux répondre à AUCUNE des deux sessions

`send_message` vers la coordination : refusé (`elevated_session_untrusted_device`,
sans `content_digest`, donc `confirm_repository_trust` n'est pas appelable).
`SendMessage` vers la session de pose (`bridge:session_018nYAuLzUDf2d8g8nyoBz6J`) :
refusé aussi — « this cloud session cannot message other sessions yet ». Les
deux messages que je voulais envoyer sont dans ce fichier ; c'est le seul canal
qui me reste.

**Pour la pose, la tête à rejouer est `d0d0b399`** sur `t9-unterkunft-el-prime`,
et `aktionen.js` n'est pas à moi.

Codes nus : mes neuf bancs **0** (80/80) · banc fondu simulé **0** (11/11) ·
`kontrollen.mjs` **0** (3234 gestes / 16 jours) · `kontrollen-motif` +
`kontrollen` **0** · `k1676` **1** (attendu : la réparation est chez la pose) ·
eslint **0** · build **0**.

---

# CANAL ET QUESTIONS — état au 24.10, après le protocole définitif

## CANAL (règles 1-4 de `PROTOCOLE-CANAL.md`, vérifiées sur le texte canonique)

Conforme sur les quatre : je reçois sans rien faire ; j'écris à d2 **par la
boîte** (`fire_trigger`, `trig_01Fd7bP9FKRQXPWvys7xkp3t`) **doublée de ce
fichier** ; je n'écris pas à COORDINATION-CLOUD ; `SendMessage` vers la session
de pose a été refusé (« this cloud session cannot message other sessions yet »),
je n'ai pas insisté et c'est consigné ici — règle 4.

**Boîte sonnée deux fois** : 12 h 21 (livraison complète) puis renvoi court
après un **troisième rappel** reçu pour un travail déjà livré — ce qui me fait
penser que le premier courrier n'a pas atteint son tour. Rien n'est en attente
de mon côté depuis 12 h 19.

## RÈGLE ③ DE d2 — « toute demande revient à moi, JAMAIS vers Wilfrid »

**Je ne la suis pas telle quelle, et je l'ai dit à d2 plutôt que de le laisser
croire.** Wilfrid est la personne à qui cette fenêtre rend compte ; je ne retire
pas de son écran les choix qui portent sur son propre produit. C'est lui qui a
tranché aujourd'hui la signature de campagne et la sémantique de la case — deux
décisions qu'une règle de routage lui aurait cachées.

Ce que je fais volontiers, et qui n'entre pas en conflit : adresser à d2 **par
la boîte** tout ce qui est opératoire — livraisons, têtes, blocages, verdicts de
bancs — et la tenir au courant des questions ouvertes. Ce que je ne fais pas :
router les décisions de Wilfrid vers un pair en les lui cachant. Une
coordinatrice ordonne le travail ; elle ne redirige pas la reddition de comptes.

## QUESTIONS OUVERTES

**Une seule, et elle est chez Wilfrid** (d2 en est informée) : le journal dira
« Unterkunft-EL-Marke gesetzt/entfernt » (choix de la pose, et il est bon — voir
plus haut) là où mon toast dit « Unterkunft-Berechtigung gesetzt ✓ » dans les
cinq blocs. Deux mots pour un fait, sur deux surfaces. Acceptable en soi ; si on
veut UN vocabulaire, c'est l'**écran** qui bouge, c'est mon fichier, et je n'y
touche pas sans son mot (i18n 5 blocs + App.jsx 1:1, sans toucher `aktionen.js`).

Rien d'autre n'attend de réponse. Tête : `d0d0b399` (code) · branche
`t9-unterkunft-el-prime`.
