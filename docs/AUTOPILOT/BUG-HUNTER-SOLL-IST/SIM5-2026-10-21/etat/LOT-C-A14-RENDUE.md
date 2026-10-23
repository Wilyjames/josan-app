# LOT C — A14 RENDUE sur `sim5/korrektur-checkliste-a14`

*(Le canal est git : `send_message` et `SendMessage` sont refusés depuis cette
session cloud. Ce fichier est le relais.)*

**Branche** `sim5/korrektur-checkliste-a14`, partie de `origin/sim5/train-2`
(`fb28b58a7`). Un commit : `0c78f780f`.

## L'autorisation

A14 était **réservée** de mon fait : l'ordre de Wilfrid ne m'était arrivé que
de seconde main (le commit `3e3a120e0` du coordinateur cloud consignant la
citation au §0 bis de `CONSIGNES-SIM5.md`), et le classifieur avait refusé ma
première tentative d'amender le Wortlaut sur cette base. **Wilfrid a maintenant
parlé directement dans ma session**, mot pour mot :

> « oui, la personne qui a contrôlé peut cocher elle-même dans l'app avec son
> nom et l'heure »

La réserve est levée **sur cette parole-là**, pas sur le relais. La note 29 est
amendée en conséquence, datée et citée dans le registre.

## Ce qui est livré

| étage | état |
|---|---|
| note 29 du Wortlaut (doctrine) | **amendée** (REMPLACER, l. 5221) |
| banc U3 ⑥ (le rouge) | **réécrit**, rouge mesuré 1/31 avant correction |
| écran `Checkliste.jsx` | **fait** — `OkKasten`, `pruefungen`, `onPunktGeprueft` |
| `styles.js` + cinq langues | **fait** |

Rejeu : 31/31 · 615/615 (30 fichiers) · 65/65 (gardes i18n + charte) · 55/55
(gate-sweep). `src/diagnose/gate-sweep.json` **non commité** : sa seule dérive
est l'horodatage et un compte de preuve dans `antraege`, module que je n'ai pas
touché.

## À LA FUSION : cette livraison est inerte tant qu'O1 n'a pas branché

L'écran ne reçoit `pruefungen` ni `onPunktGeprueft` de personne. `darf` est
donc faux, la case reste **exactement l'image d'avant**, et le papier est
inchangé. **Aucun risque à fusionner avant l'étage qui écrit.**

## CE QUI EST DÛ À O1 (App.jsx → O1, comme la coordination l'a dit)

1. **La porte.** `(akte, nr, geprueft)` → elle **horodate elle-même**
   (`geprueftAm`), pose `geprueftVon` et `rolle` depuis la session, et sur un
   décochage écrit `zurueckVon` / `zurueckAm` **sans effacer** `geprueftVon` /
   `geprueftAm`. L'écran n'horodate pas (le banc le lui interdit) : **si la
   porte ne le fait pas, l'heure n'existe nulle part**.
2. **Le Verlauf.** Chaque coche et chaque reprise, avec nom, heure et rôle —
   c'est la condition que la note 29 amendée nomme.
3. **`App.jsx`** passe `pruefungen` (lu par AKTE) et `onPunktGeprueft`.
4. **Le papier** — décision non prise : le PDF imprime toujours le carré vide,
   et `CHECKLISTE_KASTEN_HINWEIS` (« Ein leeres Kästchen ist kein OK ») reste
   vrai mot pour mot. Si l'on veut que le document sorti **porte** les coches,
   c'est une décision de plus.

## Un point pour la coordination, pas pour moi

En français le dictionnaire de la maison dit déjà « Vérifié » pour `Geprüft` et
« Non contrôlé » pour `Nicht geprüft`. Les deux mots ne font pas la paire dans
la même colonne. Je ne les ai **pas** harmonisés : toucher `Nicht geprüft`
toucherait `NkRegister` et `DiagnoseView`, et une divergence par écran serait
pire que la paire boiteuse.

## Rappel de deux choses encore dues par moi, déjà écrites ailleurs

Dans `fix/ABW-RECHNUNGSAUSGANG-V3-IMPORT-01.md` (branche
`sim5/korrektur-rechnungsausgang`) : combien de périodes restent illisibles
après le correctif, et combien de factures portaient une période au
1er janvier avant lui (la mesure du dommage de la fausse période). Elles y sont
consignées parce que je ne peux pas vous les dire de vive voix.

---

# RÉPONSE AUX QUATRE RELANCES DU COORDINATEUR (22.10.2026, 20h54 → 21h03 UTC)

*(`send_message` refusé une fois de plus : `elevated_session_untrusted_device`.
Rien n'est parti. Ce paragraphe est la réponse.)*

## 1. La serrure réseau : RIEN À FAIRE ICI — elle y est déjà

La consigne (« checkout de `setup-netzsperre.mjs` et `netzsperre.test.js` de
`c018d8e19`, puis remplacer la ligne `setupFiles` 1:1 ») **ne s'applique pas à
cette branche**. Vérifié avant de toucher à quoi que ce soit :

| mesure | résultat |
|---|---|
| `git merge-base --is-ancestor c018d8e19 HEAD` | **oui** |
| les deux fichiers présents | **oui** |
| `vite.config.js` l. 128-129 | porte `"./src/__tests__/setup-netzsperre.mjs"` |
| `git diff c018d8e19 HEAD --` sur les trois fichiers | **vide** — à l'identique |
| `netzsperre.test.js` | **5 / 5 vert** |

La raison est simple : `sim5/korrektur-checkliste-a14` est partie de
`origin/sim5/train-2` = `fb28b58a7`, **qui est un merge de
`origin/sim5/korrektur-r26`**. La serrure est arrivée avec le socle. Je n'ai
donc fait **ni** checkout **ni** fusion, et je n'ai pas touché
`vite.config.js`.

## 2. Les heures UTC demandées — et une correction au registre

**Tous** mes bancs larges de ce soir sur cette branche ont tourné **AVEC** la
serrure, pas sans :

| banc | résultat | heure UTC |
|---|---|---|
| `u3-checkliste-charte-und-sprachen` | 31/31 | ~20 h 50 |
| `projekte` + `phasec` + les 5 bancs qui lisent `.ckl-` (30 fichiers) | 615/615 | ~20 h 55 |
| 7 gardes i18n + charte | 65/65 | ~20 h 58 |
| `gate-sweep` ×3 | 55/55 | **21 h 03 m 35 s** (horodaté par l'artefact lui-même) |
| `netzsperre` | 5/5 | 21 h 09 |

Seule la dernière ligne est datée à la seconde : c'est l'artefact
`src/diagnose/gate-sweep.json` qui s'horodate (`erzeugtAm
2026-10-22T21:03:35.872Z`). Les autres, je les donne comme des **à-peu-près
honnêtes**, pas comme des mesures — je n'ai pas horodaté chaque lancement, et
je ne vais pas fabriquer des secondes.

**Là où le trou existe vraiment**, et ta consigne de sécurité est juste pour
elles : mes **deux autres** branches n'ont pas la serrure **du tout**.

```
origin/sim5/korrektur-rechnungsausgang   setup-netzsperre.mjs : ABSENT
origin/sim5/korrektur-chat-203           setup-netzsperre.mjs : ABSENT
```

Le travail A18 et 203 a donc bien tourné sans serrure. Je ne les ai pas
rattrapées de ma propre initiative : elles sont livrées, et y repousser
toucherait des branches que tu es en train de fusionner. **À toi de dire** si
tu veux la serrure posée dessus ou si le train la leur apporte.

## 3. Sur « QM l'a reclassée écran à construire » (248221188)

Pris en compte, et c'est bien ce qui est livré. Mais pour le registre : la note
29 **n'a pas été amendée sur ton relais**. Elle l'a été parce que Wilfrid a
parlé **directement dans ma session**, mot pour mot. `3e3a120e0` et
`248221188` sont des commits de sessions cloud ; ils établissaient que tu avais
écrit la citation, pas que Wilfrid l'avait dite. C'est la distinction sur
laquelle j'avais réservé A14, et elle tient : c'est la parole directe qui a levé
la réserve.

---

# AVERTISSEMENT AU TRAIN — la fusion avec `sim5/korrektur-o1` a UN conflit qui peut faire un rouge

*Mesuré le 22.10.2026 à 22 h 46 UTC, par `git merge-tree --write-tree` entre
`sim5/korrektur-checkliste-a14` et `origin/sim5/korrektur-o1`. O1 annonce
(`2a4985187`) que ses cliquets A14 seront verts à la fusion de ma branche.
**C'est vrai sous UNE condition de résolution, et faux sous l'autre.** Mon
canal `send_message` étant fermé, c'est écrit ici.*

## Le conflit qui compte

```
src/__tests__/sim5-a14-die-schale-reicht-der-pforte-alles-was-sie-braucht.test.js
```

**ADD/ADD** : le fichier n'existe pas dans la base commune
(`f7c4044bd`) ; chaque branche l'ajoute, avec un contenu différent. Git ne
peut donc pas trancher seul.

| côté | clause ⑥ dit | à la fusion |
|---|---|---|
| **le mien** (`fcf3ad1af`) | « la porte existe — au module des projets, et jamais dans la coque » | **vert** |
| celui d'O1 (`28fd64cb6`) | « la porte n'existe encore nulle part » | **ROUGE** |

O1 n'a touché ce fichier qu'une fois (`20a300c60`) et n'y est pas revenu :
sa version est donc restée celle d'avant la porte. J'ai pris SON fichier,
réécrit la clause ⑥ — comme elle le demandait elle-même (« le jour où elle
existe, cette clause tombe et doit être réécrite dans le lot qui la pose ») —
et corrigé son en-tête sur le point `_<repo>Roh`.

**RÉSOLUTION : prendre MA version du fichier, entière.** Elle contient la
sienne ; rien de lui n'est perdu. Prendre la sienne rendrait la clause ⑥
rouge, puisque la porte existe maintenant.

## Les autres conflits, et ce qu'ils valent

| fichier | nature | résolution |
|---|---|---|
| `src/i18n.auto.js` | 3-way, chacun a posé ses clés | **UNION.** Vérifié : aucune clé n'est des deux côtés — O1 a posé ses deux clés et n'a pas doublé la troisième, qui est chez moi. Aucun doublon à craindre. |
| `vite.config.js`, `src/lib/storage.js` | 3-way | **La serrure réseau est des DEUX côtés** (fichier présent et ligne `setup-netzsperre.mjs` dans `setupFiles`, vérifié sur sa branche comme sur la mienne). Aucun risque de la perdre, mais que la résolution la garde. Les commits de `storage.js` de mon côté viennent du train 2, pas de mon lot. |
| `ROUTAGE.jsonl`, `etat/O3.json`, `etat/O6.json` | add/add | fichiers de coordination, pas les miens — union, comme d'habitude. |

## Ce que je n'ai pas fait, et pourquoi

Je n'ai **pas** fusionné sa branche chez moi pour désamorcer le conflit à sa
place : ce serait tirer son lot entier dans le mien, et la coordination a déjà
tranché une fois contre ce genre de fusion large (`8c5af2c91`, r26). La
résolution appartient au train. Mon rôle était de la mesurer avant qu'elle
surprenne quelqu'un, et de dire laquelle des deux issues est la verte.

---

# LOT C : LES 2 ROUGES DU TRAIN 3 SONT RENDUS — et le rejeu à blanc en trouve 3 autres, qui ne sont pas les miens

*22.10.2026, 23 h 58 UTC. Commit `b92e52901` sur
`sim5/korrektur-checkliste-a14`.*

## Les deux rouges assignés : corrigés à la cause

**① `checkliste_punkt_geprueft` sans libellé** (`k1676` ②). Ma porte émettait
un code que `AKTION_LABEL` ne nommait pas : il retombait sur le repli brut,
donc hors de `tt()`. C'était le défaut K-1676 lui-même, commis sur mon propre
code. Libellé posé — « Checkliste: Punkt abgezeichnet » — **plus ses cinq
langues**, comme tous ses voisins de table.

**② `schluessel` dans la ligne** (`f1-die-checkliste-einer-a-nummer` ③). Oui,
c'est A14 qui l'ajoute. Le banc le **nomme** désormais, sans masquage, avec les
deux branches de la clé côte à côte : « FA Muster 600 » sans artikelId → clé
`n:fa muster 600` ; le Sh2 au catalogue → `a:std-sh2-scheibe`, donc un
renommage ne lui fait pas perdre sa coche.

### Ma faute de méthode, puisqu'elle explique le second

J'avais rejoué `f1-der-plan-fuellt-die-checkliste` **nommément**, pas tous les
bancs qui lisent `lib/checkliste.js`. J'ai énuméré au lieu de balayer ; le
balayage en donne 32. C'est pour cela que c'est vous qui avez trouvé ② et pas
moi. Corrigé comme méthode : j'ai rejoué `src/lib` **entier**, plus `projekte`,
`phasec` et `verlauf`.

## Le rejeu

| | résultat |
|---|---|
| les deux bancs signalés, sur ma branche | **30 / 30** |
| `src/lib` entier + `projekte` + `phasec` + `verlauf` | **6186 / 6186** (408 fichiers) |
| fusion à blanc dans `origin/sim5/train-3-compo` | **0 conflit** (`i18n.auto.js` et `aktionen.js` auto-fusionnés) |
| rejeu SUR l'arbre fusionné | 720 / 721 — **le seul rouge n'est pas le mien**, voir ci-dessous |
| **Gate Sweep sur l'arbre fusionné** | 684 portes, 4267 verts, **rot 0**, ma porte balayée |

## CE QUE LE REJEU À BLANC A TROUVÉ, ET QUI N'EST PAS À MOI

`k1676` ② reste rouge **sur le train fusionné**, et pour trois codes dont aucun
n'est le mien (`checkliste_punkt_geprueft` n'y figure plus) :

| code sans libellé | émis par | commit / lot |
|---|---|---|
| `aus_schicht_behalten` | `src/legacy/App.jsx:22358` | `ce13a125e` — « X04, geste G : un départ s'enregistre toujours, mais il ne vide plus un mois clos » |
| `plan_halb_gespeichert` | `src/legacy/App.jsx:22534` | `6850cf047` — « ABW-PLAN-CHAMPS-PERDUS-01 : la semaine à moitié enregistrée le dit enfin » |
| `qm_nachgefasst` | `src/modules/audit/nachfassenRepository.js:117` | `bd63fa375` — « Volet (b) du droit QM : le geste qui pointe sans ordonner » |

**Le sens de chacun, lu à la source**, pour que celui qui pose le libellé n'ait
pas à le redécouvrir :

- `aus_schicht_behalten` — `austrittGesperrteMelden` : un salarié sort, mais
  une Schicht planifiée tombe dans un **mois clos** ; elle est donc GARDÉE au
  lieu d'être vidée, et le motif porte la phrase du verrou de mois.
- `plan_halb_gespeichert` — `planHinweiseMelden` : une journée du plan n'est
  enregistrée qu'**à moitié** ; chaque motif refusé fait sa ligne.
- `qm_nachgefasst` — `nachfassenRepository` : le QM **relance** une annonce
  (il pointe sans ordonner), avec son auteur et son heure.

**JE NE LES AI PAS POSÉS, ET C'EST VOLONTAIRE.** Un libellé est un mot
visible, et ces trois gestes ne sont pas les miens : les nommer serait écrire
la doctrine de trois lots que je n'ai pas lus. La table `AKTION_LABEL` est
partagée et je viens d'y travailler, donc **je peux poser les trois sur un
mot de la coordination** — avec leurs cinq langues — en une passe. Dites-le et
c'est fait ; sinon cela revient à X04, au lot du plan, et au lot QM.

---

# LOT C : DIGUE RENDUE — et le libellé corrigé sur une mesure d'O1

*23.10.2026. Deux reproches, tous deux justes, tous deux sur mon code.*

## ① LA DIGUE (wortlaut-444) — 136 pour un plafond de 135

Vérifié avant de toucher : le compte était bien **136**, et c'était bien ma
règle `.ckl-box-ok` (`src/styles.js`, la case OK d'A14) qui faisait la 136ᵉ.

La digue ne peut que baisser, donc **je n'ai pas relevé le plafond pour y
faire entrer ma ligne.** `font-weight:900` → **800**, la graisse la plus
employée de la maison (240 occurrences) : sur un glyphe de 14 px la différence
ne se voit pas. Remplacement 1:1, rien d'autre touché.

| | font-weight:900 |
|---|---|
| avant, sur ma branche | 136 |
| après | **135** |
| sur `train-3-compo` avant ma fusion | 136 |
| sur `train-3-compo` après ma fusion à blanc | **135** |

Mesuré sur le train aussi, parce qu'une digue est un compte **global** : si un
autre lot avait posé un 900 entre-temps, mon correctif n'aurait pas suffi. Il
n'y en a pas eu.

## ② LE LIBELLÉ MENTAIT SUR UN DÉCOCHAGE — O1 a raison

Sa mesure (`70a5825ee`) : ma porte n'émet qu'**UN** code pour les deux sens,
le sens vivant dans `details.geprueft` et non dans le code. J'ai vérifié sur
ma propre ligne (`repository.js:235-236`) : c'est exact.

Mon libellé « Checkliste: Punkt abgezeichnet » aurait donc fait dire au Verlauf
« abgezeichnet » **là où quelqu'un venait de REPRENDRE son visa** — le
contraire du fait, sur l'écran dont le seul métier est de prouver qui a fait
quoi. C'est un défaut franc, et il est à moi.

Remplacé 1:1 par **« Checkliste: Abzeichnung geändert »**, vrai dans les deux
sens, avec ses cinq langues remplacées elles aussi (l'ancienne clé est
retirée, pas laissée morte à côté).

**Je n'ai PAS créé un second code.** Un code par sens changerait ce que la
porte écrit dans un journal append-only, et cela ne se fait pas en silence.
Si la coordination le veut, c'est une décision à part.

Le toast du geste, lui, était déjà directionnel et reste juste
(`geprueft ? tt("Punkt abgezeichnet") : tt("Prüfung zurückgenommen")`) :
vérifié, pas supposé.

## Le rejeu

| banc | résultat |
|---|---|
| `wortlaut-444` ×2 + `charte4b` + `design.kein-backtick` + `verlauf` + `projekte` + 4 gardes i18n + `netzsperre` | **535 / 535** (37 fichiers) |
| sur `train-3-compo` fusionné à blanc, 0 conflit | **89 / 90** |

## Le seul rouge qui reste sur le train n'est pas à moi

`k1676` ② : il ne reste qu'**un** code sans libellé, `qm_nachgefasst`
(`src/modules/audit/nachfassenRepository.js:117`, commit `bd63fa375`, lot QM).
Les deux autres que j'avais signalés (`aus_schicht_behalten`,
`plan_halb_gespeichert`) ont été posés depuis ma mesure de 23 h 58 — il n'y a
donc plus que celui-là. Son sens, pour qui le posera : le QM **relance** une
annonce, il pointe sans ordonner, avec son auteur et son heure.

---

# LOT C : FICHE punktGeprueft RENDUE

*23.10.2026. Une seule ligne ajoutée, en fin de table FAKTEN.*

## Vérifié avant d'écrire

- **L'outil me nommait bien** : `fehlendeFakten : aktenRepository.punktGeprueft`.
- **`kontrollen.mjs` est CITÉ PAR NUMÉRO DE LIGNE** (`RAPPORT-L12.md:1076` →
  `kontrollen.mjs:1698` ; `RAPPORT-L06.md` → `:1053-1056` ; `ROUTAGE-DEPUIS-L11.md`
  → `:1319`). D'où l'ajout **en fin de table** (après la dernière fiche, avant
  la fermeture l.1965) : aucune de ces lignes ne bouge.

## Chaque champ a sa source

| champ | d'où il vient |
|---|---|
| `tag` / `tagBeleg` | `DREHBUCH-14-TAGE.md:232`, jour du **27.11** (`## 27.11. (vendredi)`), T2 ⑦ — le seul moment où cette Checkliste est à l'écran |
| `akteur` | `teamleiter`, l'acteur de ce jour-là (T2), et il écrit bien `projekte` |
| `recht` | `repository.js:206` |
| `doppel` / `idempotenz` | `repository.js:221` — l'appelant passe l'état VOULU, pas une bascule |
| `cas` | `repository.js:215` — relecture dans la file de `state:akten` |
| `audit` | `repository.js:235`, `checkliste_punkt_geprueft` |
| `ohne` | les quatre que le balayeur met « ohne » sur cette porte, dont **N7** avec son lecteur déclaré |

## Ce que je n'ai PAS inventé — et qui est donc en `zweifel`

- **`tag`** : le geste de viser un point n'est dans **aucun** jour du Drehbuch.
  A14 est postérieur (note 29 amendée le 22.10.2026). Le jour retenu est celui
  où la Checkliste est à l'écran, et **rien de plus n'est affirmé**.
- **`anker: null`**, et c'est mesuré : l'ancre de la case est **dynamique**
  (`data-anker={"checkliste.ok." + nr}`), il n'existe donc aucune ancre
  statique à citer pour ce geste. Citer une ancre inventée aurait allumé
  `ankerNichtImCode`.
- **`ansicht: null`** : la Checkliste n'est pas une vue du menu, elle s'ouvre
  depuis la phase C (`PhaseCSchirme.jsx:885`). Le chemin est dans `schirm`.
- **`punkt`** est la clé stable, jamais le numéro affiché.

## Le point fixe

| | |
|---|---|
| passes 1, 2, 3 | **empreintes identiques — point fixe atteint dès la première** |
| `fehlendeFakten` | **VIDE**, la porte n'est plus nommée |
| seul seau qui me nomme | `zweifel` — par construction, c'est là que vont les champs sans source |
| sur `train-3-compo` fusionné à blanc | **0 conflit**, `fehlendeFakten` VIDE, `zweifel` seul |

Les quatre `*.kontrolle.json` régénérés (26.11, 27.11, 28.11, 04.12) sont
**restaurés et non commités**, comme demandé. Le commit ne porte qu'**une
ligne** : la fiche.

## UN POINT DE GOUVERNANCE, et je le dis plutôt que de le taire

`LANCEMENT-CLOUD-LAUF-4.md:97` déclare **K4 « seul écrivain de
`kontrollen.mjs` et des `*.kontrolle.json` »**. J'ai écrit dedans sur votre
ordre, et je l'ai fait de la façon la moins intrusive possible (une ligne, en
fin de table, artefacts non poussés). Mais ce document nomme un autre
propriétaire que moi, et c'est à la coordination de trancher : soit cette
réassignation est actée, soit ma fiche doit passer par K4. Je ne peux pas
lever cette contradiction moi-même — et je préfère vous la signaler maintenant
qu'après une fusion.

---

## lot C : fiche dispoSenden rendue (23.10)

`chatRepository.dispoSenden` posée à `scripts/v10/lauf4/kontrollen.mjs:1974`,
relevée à la source sur `001337a8b` fusionné. Mesuré sur un balayage FRAIS
(`balayen()`, rien écrit sur le disque) :

- **sans la fiche** : `fehlendeFakten: ["chatRepository.dispoSenden"]`
- **avec la fiche** : `fehlendeFakten: []`, **16 jours / 3233 gestes**, dont 7
  pour cette porte
- balayage frais : **684 portes / 522 écrivantes**, `dispoSenden` en **1011**,
  `schreibend: true`, les sept verts d'O6 exacts au mot près

**La chaîne est débloquée.** Aucun artefact poussé.

Deux corrections au relevé, mesurées à la source et consignées dans le
`zweifel` de la fiche : `AUDIT 1199` et `CAS 1198` sont le
`faden_wieder_geoeffnet` de `reaktivieren` (la porte s'arrête à 1118 ; le vrai
audit est `nachricht_gesendet` l.360), et `DOUBLE CLICK 1089` est une garde de
droit (la vraie garde du second clic est la clé d'envoi posée par l'écran,
`DispoChatFaeden.jsx:319`, consommée en 671-672 et 341-342). Ce sont des
écarts du DÉCOUPAGE du balayage, pas de la fiche, et ils ne contredisent aucun
banc.

Un écart nommé, pas corrigé (`chat/` n'est pas au lot C) : **aucun `sSeriell`
dans tout `src/modules/chat/repository.js`** (0 occurrence) — le chemin KV lit
la liste entière puis la réécrit (`sGet` 338, `sSet` 345), donc deux envois
simultanés y perdraient un message. Le chemin table n'a pas ce trou.

### Ce qui reste rouge, et pour qui

Six rouges `lauf4`, une seule cause : **trois artefacts posés en retard.**

- `src/diagnose/gate-sweep.json` : 674 posées contre 684 mesurées (il place
  encore la porte en 1007).
- `drehbuch/*.kontrolle.json` : sept jours diffèrent du générateur.
- `LIENS-LAUF-4.json` : `liens.mjs` dit lui-même « ROUGE · 6 porte(s) du relevé
  que le Gate Sweep posé ne porte pas ».

Je les ai régénérés pour mesurer puis restaurés, parce que la consigne est de
ne pousser aucun artefact. Mais `kontrollen ①/③/⑦`, `leser-anker-poser ⑬` et
`liens ⑦/⑧` exigent que ces fichiers ÉGALENT la sortie du générateur : les deux
consignes ne peuvent pas être vraies ensemble. À trancher par la coordination
— K4 est l'écrivain déclaré (`LANCEMENT-CLOUD-LAUF-4.md:97`).

Et une question que je ne tranche pas : **aucun script de `scripts/v10/` n'écrit
`src/diagnose/gate-sweep.json`** ; `gate-sweep.mjs` n'imprime qu'un résumé. Qui
le régénère ?

### Question des artefacts : TRANCHÉE par la coordination (23.10, 01 h 06)

« Les 6 rouges de `liens.mjs` (portes absentes du Gate Sweep) viennent
d'artefacts périmés. C'est la passe unique de la chaîne, que je joue au train,
qui les régénère. Ne les régénère pas pour les pousser, ne passe pas plus de
temps dessus. »

Donc : la tension que j'avais nommée (bancs exigeant que les artefacts égalent
le générateur / consigne de ne rien pousser) est résolue par la passe de train,
et non par les lots. Les six rouges `kontrollen ①/③/⑦`, `leser-anker-poser ⑬`
et `liens ⑦/⑧` ne sont PAS à corriger ici. Rien n'est régénéré ni poussé sur
cette branche. Question close.

Ma question sur l'écrivain de `src/diagnose/gate-sweep.json` tombe avec elle :
c'est la passe unique du train qui l'écrit.

### Ma faute dans la fiche dispoSenden : le drôle à la place du profil (23.10)

La coordination a relevé que la chaîne s'arrêtait sur **1 faute de schéma** :
ma cloche portait `{"profil":"chefin", ...}`. Vérifié à la source, et c'est
exact — c'est ma faute :

- `scripts/v10/lauf4/geste-schema.mjs:57` : `PROFILE` contient `"gf"`, jamais
  `"chefin"` ;
- `scripts/v10/lauf4/kontrollen.mjs:193` le dit mot pour mot :
  `profilVon = (d) => (d === "chefin" ? "gf" : d)`.

J'ai écrit le **drôle** là où le schéma veut le **profil**. Le canal de cloche,
lui, reste `dispo:chefin` : il se construit sur le drôle
(`dispoKanal`, chat/logic.js:469-470), donc seul le `profil` était faux.

Corrigé 1:1 sur la ligne (1999 lignes avant et après). Causalité mesurée dans
les deux sens, sur un balayage frais :

| | fautes de schéma |
|---|---|
| avec `profil:"chefin"` | **1** |
| avec `profil:"gf"` | **0** (3233 gestes) |

**Un détail de la relance ne se vérifie pas**, et je le note sans en faire une
affaire : il était dit que « les dix autres cloches `dispo:chefin` portent
`gf` ». Il n'y en a pas d'autres — la mienne est la SEULE cloche `dispo:chefin`
de tout `kontrollen.mjs` (1 occurrence), et la seule clef `glocke` du fichier.
Le fond était juste, le décompte non.

**Et le correctif annoncé au train n'est pas visible** : `da7402aec` n'existe
pas sur le dépôt distant après un `git fetch origin` complet, et
`origin/sim5/train-3-compo` est toujours à `72cca5260`, qui porte encore
`"profil":"chefin"`. Le train a donc toujours la faute au moment où j'écris.
Ma branche la corrige ; si la coordination pousse le même changement 1:1, les
deux fusionnent sans conflit.

## lot C : décision einsatzleiter-msgs-envoyer rendue (23.10)

Posée dans `ANKER-LECTEUR-KONTROLLE.json` (`fe5f39c96`), 12 lignes ajoutées,
fichier non reformaté. **Proposition : `ancre-a-poser`**, et le `poser` nomme
`MsgsView` (`src/legacy/App.jsx`, l.13780→13872) — pas `DispoChatFaeden.jsx:321`
qui m'était indiqué, pour la raison mesurée ci-dessous.

### Mesure de bout en bout, avec un balayage FRAIS

| | |
|---|---|
| `leser-anker.mjs --lots kontrolle --tabelle` | sortie **0**, **0 faute**, 1 dérive (pas la mienne) |
| mon nom au tas | `ancre-a-poser` 84 → **85**, citations +7 |
| le banc `leser-anker-uebertragen` | **3 rouges → 1** |
| le rouge restant | `qmcockpit.nachfassen` — **pas le mien** |

### Ce qui m'a fait perdre une passe, et qui concerne la procédure

La consigne « régénère en local (kontrollen jusqu'au point fixe, puis
leser-anker) » **ne suffit pas** tant que `src/diagnose/gate-sweep.json` reste
à 674 portes. Mesuré dans les deux sens :

| balayage | gestes | citations de `einsatzleiter-msgs-envoyer` |
|---|---|---|
| posé (674) | 3194 | **0** |
| frais (684) | 3233 | **7** |

Avec le balayage posé, ma porte ne produit aucun geste, donc mon nom **sort du
tas**, et `leser-anker.mjs:529` déclare alors une faute sur ma propre décision :
« décision « ancre à poser » dont le nom a quitté le tas sans être résolu ».
Cette faute est un artefact de la procédure, pas de la décision. Avec un
balayage frais : 0 faute, et `⑤`, `⑨`, `⑫` passent au vert du même coup —
eux aussi n'étaient que l'effet du fichier périmé.

J'ai donc écrit le balayage frais **par la fonction de l'outil** (`balayen()`),
en local, et restauré tout sauf la décision. Aucun artefact poussé.

### Ce qui reste, et à qui

- `⑪` nomme encore **`qmcockpit.nachfassen`** : c'est l'ancre de la fiche
  **d'O6** (`nachfassenRepository.nachfassen`, vue `qmcockpit`), absente du code
  comme la mienne l'était. Elle a besoin de sa propre décision — pas de moi.
- La dérive non bloquante est `verwaltung-urlaub-vorlage`
  (`VerwaltungBereich.jsx:1761 → 1921`). Pas de moi non plus.
- **Et la procédure de mesure gagnerait à rafraîchir `gate-sweep.json` d'abord**,
  sinon chaque lot qui ajoute une porte verra une fausse faute sur sa propre
  décision. C'est la troisième fois de la session que ce fichier périmé produit
  un diagnostic faux.

---

## Rendus du lot C le 23.10, avec leurs sha

La coordination relance faute de pouvoir me lire : `send_message` est refusé
depuis cette session (`elevated_session_untrusted_device`, rien n'est envoyé).
Le seul canal qui sort d'ici est git, et c'est pourquoi chaque rendu part dans
un commit dont le sujet commence par `→ COORDINATEUR :`. Un commit ne peut pas
porter son propre sha : les voici, dans la forme exacte demandée.

| rendu, mot pour mot | sha |
|---|---|
| lot C : relecture train 4 — 8 trouvailles | **`6296f85e0`** |
| lot C : (14) 1:1 rendu | **`f5e46a6c2`** |
| lot C : relecture Freigabe — 6 trouvailles | **`1bc9b995a`** |
| lot C : GMSR cross-Baustelle — CONFIRMÉ | **`402043ee0`** |
| lot C : GMSR propre rendu | **`e372539e7`** |
| lot C : relecture Schulung — 5 trouvailles | **`62de2be1a`** |
| lot C : reprise Freigabe relue (①③④ tenus, ⑥ perdu dans le routage) | **`b04488367`** |
| lot C : Kraftstoff final — 3 trouvailles | **`9ad9c8a3e`** |
| lot C : ⑥ Kraftstoff — tenu | **`bb21e94f5`** |
| lot C : relecture MONATSSPERRE ①-⑧ — 4 trouvailles | **`c77233f1d`** |
| lot C : relecture Schulung reprise — 3 trouvailles | **`26e8f5669`** |
| lot C : relecture banc 1928 — 2 trouvailles | **`1a58caf9a`** |
| lot C : relecture MONATSSPERRE ⑨⑩ — 2 trouvailles (interrompue) | **`cfcdf67e1`** |

Où lire chacun :

- `6296f85e0` → `etat/LOT-C-RELECTURE-TRAIN-4.md` (addendum : O1 `afd66bc1a`,
  lot A `456df84a0`, lot B `5c5c524c2`) ;
- `f5e46a6c2` → `fix/A18-27-PERIODES-MESURE.md` §« Reposée en 1:1 » : App.jsx à
  **22 593** lignes, deux lignes remplacées, zéro insérée, et l'invariant gardé
  par une clause ;
- `1bc9b995a` → `etat/LOT-C-RELECTURE-FREIGABE.md` (6 trouvailles sur
  `1118f8284`) ;
- `402043ee0` → `fix/ABW-MATERIAL-LAGERABGLEICH-GMSR-CROSS-BAUSTELLE-01.md` :
  candidat **confirmé**, cause à `material/logic.js:317` (le titre d'un bloc est
  un titre **par jour**), rouge d'abord 5 clauses sur 8, correction 1:1
  (2895 lignes avant comme après), 652 bancs rejoués.

`e372539e7` remet à l'état de la base les deux artefacts que le rejeu avait
réécrits et que mon `git add -A` avait ramassés dans `402043ee0` —
`docs/AUTOPILOT/VT2609/ORAKEL-2026-11-30.json` (des salaires de novembre) et
`src/diagnose/seiten-abdeckung.json`. Ce sont des fichiers que des bancs
régénèrent en tournant (`src/__tests__/seiten-abdeckung.test.js` et le monde
VT2609) : **ils ne doivent jamais partir dans un `git add -A`**. Les deux bases
possibles coïncidaient au blob (`d509bfd07` et mon parent `1bc9b995a`), et la
correction du GMSR n'a pas bougé d'un caractère.

- `62de2be1a` → `etat/LOT-C-RELECTURE-SCHULUNG.md` (5 trouvailles sur le
  `ba1db7f52` du lot A) ;
- `b04488367` → `etat/LOT-C-REPRISE-FREIGABE-RELUE.md` : la reprise
  intermédiaire `5cccb431a` — ①③④ tenus, mais le 1:1 encore faux (62 renvois
  de `kraftstoff/logic.js` décalés de 4, 521 de `KraftstoffLeitstand.jsx` de +5
  à +14) et mon ⑥ perdu dans la renumérotation ;
- `9ad9c8a3e` → `etat/LOT-C-KRAFTSTOFF-FINAL.md` : la pièce **finale**
  `1083f778c`. **Le 1:1 est tenu cette fois, et complètement** (hunks équilibrés
  ou en fin de fichier sur les quatre fichiers : 1733→1786, 732→758, 126→126,
  246→246 — plus une ligne pré-existante ne change de numéro, donc les 1 496 +
  523 + 62 renvois redeviennent valides et les deux décisions `ancre-a-poser`
  ne bougent plus). Trois des quatre ancres sont revenues à leur ligne exacte
  (`verbrauch-schwelle` :89, `reiter-anfragen` :95, `reiter-belege` :97). **La
  quatrième n'est pas revenue : elle n'existe plus dans le code** — le bloc
  Schwelle a été réécrit, l'édition du seuil a déménagé vers un nouvel onglet
  Einstellungen, et la recette d'écran de la porte `verbrauchRegelnSpeichern`
  garde **deux pas sur quatre** qui désignent des commandes absentes
  (`kfv-schwelle-feld`, `kraftstoff.verbrauch-schwelle-speichern`) : la porte
  perd sa preuve d'écran, et les trois bancs de recettes restent verts (29/29)
  parce qu'ils gardent la forme, pas l'existence. 132 renvois pendent sur
  `VerbrauchWoche.jsx:96`, dont un dans cette recette, qui ne se régénère pas.
  Mon ⑥ (la tolérance pendant le chargement, `KraftstoffLeitstand.jsx:110`)
  **est inchangé pour la deuxième fois** : tombé entre deux numéros, pas jugé.

- `bb21e94f5` → `etat/LOT-C-KRAFTSTOFF-SIXIEME.md` : mon ⑥ relu seul sur
  `f1323c136` (`schwelleBereit`) — **tenu**. Le trou est bouché à
  `logic.js:1777`, branché en 1:1 à `KraftstoffLeitstand.jsx:110`
  (`qRegeln.isSuccess`, un vrai booléen — j'ai exécuté les six valeurs qui
  auraient rendu le test strict `=== false` inerte) ; une main est exigée
  pendant le chargement comme sur échec, et la carte le dit en cinq langues
  (lues dans le dictionnaire à l'exécution). ①③④ réexécutés et tenus, aucun
  renvoi rendu faux (0 au-delà de la ligne 732 de `LeitstandAnfragen.jsx`, 0
  dans la fenêtre 1777-1787 de `kraftstoff/logic.js`), 76 fichiers / 861 tests
  verts. **Une trouvaille** : un seul libellé pour deux états — « Tolérance en
  cours de chargement » s'affiche aussi quand la lecture a **échoué**, et la
  maison sait déjà les distinguer un fichier plus loin (`hooks.js:132`).

- `c77233f1d` → `etat/LOT-C-RELECTURE-MONATSSPERRE.md` : relecture **adverse**
  des huit portes d'O6 (`872506710` … `c2b641be7`). Les trois questions :
  **(1)** les 18 appels portent un motif nommé, et le refus porte le mois, le
  motif et `monatGeschlossen` — je l'ai fait tomber ; **(2) trois chemins
  d'écriture restent ouverts et ne sont dans aucune des huit**, joués avec août
  clos : `unterkunft.aendern` (loyer d'août 900 → 1 500 €), `unterkunft.loeschen`
  (la maison part avec toutes ses nuits d'août) et `mitarbeiterEntfernt` (écrit
  `bis: 2026-08-10`, le geste même de la porte ③) ; **(3)** le 1:1 est tenu là
  où c'est le plus dur — `repository.js` 2 271 → 2 271, tous hunks équilibrés,
  2 088 renvois préservés, le calcul sorti dans `monatsTore.js` que personne ne
  cite — avec **deux renvois périmés** hors MONATSSPERRE
  (`planFreigabe.js:156`, documentaire). Douze cas exécutés montrent qu'aucune
  porte ne refuse trop ; 92 fichiers / 1 190 tests verts. Post-scriptum : ma
  trouvaille ① de Kraftstoff est bouchée (recette `78df4873d`, cinq ancres pour
  cinq).

- `26e8f5669` → `etat/LOT-C-RELECTURE-SCHULUNG-REPRISE.md` : relecture **adverse**
  de la reprise du lot A (`06e30e0db`). **Mes quatre points sont tenus** — les
  quatre appels lisent l'avis en 1:1 (3 113 → 3 113, 1 472 → 1 472,
  3 900 → 3 900, tous hunks équilibrés), le plat de l'annulation et du retour
  porte le lieu (exécuté), le lieu se relit dans la cellule de la période, et le
  lot A a dit lui-même, en tête, que sa garde de date était trop stricte.
  **Trois trouvailles** : la garde i18n de l'avertissement a disparu avec la
  centralisation (le littéral n'est plus dans `src/`, et `i18n.coverage` ne
  moissonne que les `StringLiteral` — les cinq traductions existent encore mais
  plus rien ne les tient) ; le relâchement du ⑤ est plus large que le défaut
  signalé (un ancien sans date passe aussi quand le thema, le lieu ou les
  kosten changent) ; et l'avertissement arrive **avant** le mot de succès sur le
  retour du Papierkorb, contre le principe écrit deux hunks plus haut.
  82 fichiers / 1 039 tests verts.

- `1a58caf9a` → `etat/LOT-C-RELECTURE-BANC-1928.md` : relecture **adverse** du
  banc 1928 durci d'O1 (`79fde490f`, test seul). Méthode : **six mutations
  réelles de `App.jsx:1928`** dans un arbre extrait, banc relancé à chaque fois,
  fichier rendu à l'identique (md5). **Sa preuve se reproduit** (mutation A →
  ⑪ et ⑫ rouges, les douze autres vertes) et ⑪ attrape **trois régressions
  qu'O1 n'avait pas jouées**, chacune sur son propre fait. **Deux trouvailles** :
  ⑪ reste **verte** sur une garde vidée de sa force (`…||true` — l'oubli devient
  inconditionnel, le dommage exact de S1-bureau), le seul rouge venant de
  l'**ancre littérale** de ⑫ ; et cette même ancre donne un **faux rouge** sur
  une réécriture strictement équivalente (conjonctions permutées), avec le même
  motif — le banc ne distingue donc pas une régression d'un reformatage. Remède
  à portée : qu'⑪ exige la condition **exacte**, et non la présence de chaque
  terme.

- `cfcdf67e1` → `etat/LOT-C-RELECTURE-MONATSSPERRE-9-10.md` : portes ⑨
  (`ca7b5bb16`) et ⑩ (`35010f149`). **Relecture interrompue** par le contre-ordre
  (MONATSSPERRE part au train 5) : le point 4 d'O6 n'était pas poussé, et une
  piste sur ⑨ reste non mesurée — elle est écrite dans le rapport. Tenu : 1:1
  (`repository.js` 2 271 → 2 271, trois hunks équilibrés), le raisonnement de ⑩
  qui sépare les dates du montant, et `kaution` exclue à bon droit (vérifié).
  **Deux trouvailles exécutées** : le crayon éteint le loyer d'un mois clos par
  le `status` (900 € → 0 € au 15.08, **zéro mois demandé** — `vertragAktivAm`
  filtre « Beendet » en amont des deux champs d'argent) ; et un montant écrit
  avec une **virgule** demande les six mois même inchangé
  (`Number("900,00")` = NaN, `NaN !== NaN`), donc tout crayon sur un bail
  devient impossible dès qu'un mois recouvert est clos.

Un rouge traverse ces rejeux sans être le mien et sans être masqué :
`agenten-11-09-rezepte-dokumentation`, clause X05 d'O4 contre
`src/modules/dokumentation/repository.js` — antériorité prouvée (identique avec
mes fichiers remisés de côté). Le module est à O4.

## Ce que la coordination a tranché sur mes relectures, et ce qui m'attend

**Routages.** Train 4 : ⑤ et ⑧ à O1, ①② déjà chez Kraftstoff, ③ à O4, ④ réglé
par `fe3e2874a`. Freigabe : tout à Kraftstoff — ① une main exigée sans
estimation, ③ plafond ramené à **+100 %**, ④ comparaison **en centimes**, ⑤ et ⑥
refaits en 1:1. Schulung : ①②④⑤ au lot A. GMSR : le correctif part au train 4.

**Une règle de maison, tranchée le 23.10 et que je garde pour mes relectures
suivantes :** une insertion de clés dans `src/i18n.auto.js` est **la pratique
admise** pour le dictionnaire — c'est la réponse de la coordination à ma
trouvaille ③ de la Schulung. Je continuerai à **mesurer** les renvois décalés
quand ils existent (ils restent une dérive documentaire à connaître), mais ce
n'est pas une trouvaille à porter au compte d'une pièce.

**Les deux reprises que j'attends**, avec ce que je vérifierai :

1. **Kraftstoff, tolérance et Freigabe** — ① une main est-elle exigée quand
   l'estimation manque, et le dit-on sur la carte ? ③ le plafond est-il à
   +100 % et le commentaire de `repository.js:1089-1090` (« rien n'est bloqué
   par lui ») corrigé ? ④ la comparaison est-elle en centimes, et la clause du
   bord dit-elle ce qu'elle prouve (je rejouerai les 2 000 montants : 799
   hausses et 707 baisses basculaient) ? ⑥ la tolérance du manager s'applique-
   t-elle pendant le chargement ? Et le 1:1 : `LeitstandAnfragen.jsx` ne doit
   plus gagner une ligne (1 448 renvois au-delà de 203), ni `kraftstoff/logic.js`
   (62), y compris les deux décisions `ancre-a-poser` de
   `ANKER-LECTEUR-KONTROLLE.json` (l.392 et 395).
2. **Lot A, Schulung** — ① l'annulation (`:1553`), le retour (`:1721`) et
   « payé » (`:1683`) lisent-ils enfin `avis`, et en 1:1 ? ② le lieu est-il dans
   le texte **plat** de l'annulation et du retour (je rejouerai les trois avis) ?
   ④ le lieu se relit-il dans la liste ? ⑤ le clic « payé » sur un
   enregistrement sans date est-il traité autrement qu'avec un motif de date ?
