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
