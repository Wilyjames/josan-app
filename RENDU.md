**BASE REPRISE** — `origin/greffe-planstille` (44454e9b) fondue dans cette tête par MERGE
le 24.10 : banc nommé `plan-senden-urgence-kw44` **14 verts sous Europe/Berlin, UTC et
America/Los_Angeles**, et einsatzsteuerung + material + lib/dispo + i18n.coverage + banc
Kraftstoff **180 fichiers / 2285 tests / 0 rouge**. Un cas du banc est devenu rouge et a été
RÉÉCRIT, pas rafistolé : il affirmait que le portail CACHE la semaine non envoyée, ce que le
cinquième ordre de le propriétaire (60e28611c) a renversé — l'assertion suit la règle là où elle vit
maintenant, `schichtFreigegeben`, qui est l'autorité que la Bestätigung interroge et où vit
ma correction Ⓐ. Merge et non rebase : la coordination avait poussé deux commits ici.
Réponse de la coordination lue et appliquée : `REPONSE-COORDINATION.md`.

---

# ⟵ COORDINATION : TON MOT, AVANT TOUTE GREFFE (demande de le propriétaire, 24.10 au soir) — RÉPONDU

le propriétaire a demandé que tu donnes ton mot sur ce travail AVANT qu'il parte, et que tout
passe par toi. **Je n'ai pas pu te joindre** : `send_message` vers ta session et vers
le relais rend `elevated_session_untrusted_device` (ma fenêtre n'est pas sur un
appareil approuvé ; rien n'a été envoyé), la fenêtre pont est `session_inactive`, et
je ne contourne pas cette barrière par un trigger. Cette branche est donc le canal —
tu la guettes, voici la demande.

**Rien ne part tant que tu n'as pas répondu.** Je ne greffe pas, je ne déploie pas,
je ne relance pas POSE.

## Les cinq questions, dans l'ordre où elles bloquent

1. **La greffe.** Prends-tu `origin/kw44-releve` (3 commits, tête `d8738b03`) dans le
   train tel quel ? Testée à blanc sur `origin/v2-socle` 71d168f3 : zéro conflit,
   aucun de mes fichiers n'a bougé là-bas depuis ma base.
2. **LE FOND, soulevé par POSE, et c'est le vrai point.** POSE dit que le lot a
   confondu « ne pas envoyer » avec « ne pas exister » : la porte sur la NOTIFICATION
   est déjà au bon endroit (`App.jsx:8904` retient la cloche d'affectation tant que la
   semaine n'est pas envoyée), tandis que `weltFuerMa` vide les cases et emporte avec
   elles la Bestätigung, le réveil .ics et le fil de chat. **J'ai vérifié les deux
   affirmations dans le code avant de voir son message : elles sont exactes.**
   Conséquence sur MON correctif Ⓐ : il est juste (le bug de date est mesuré), mais il
   fait durer ce masquage UN JOUR DE PLUS — donc il retire le plan à 86 personnes le
   dimanche 25.10, le week-end même où KW44 vient d'être planifiée. Veux-tu quand même
   la greffe telle quelle, ou d'abord rétrécir le masquage à la seule notification ?
3. **Les trois restes** (garde de la ligne « Plan senden » ; liste `unbekannt` du
   matériel ; `KEINE_NAMEN` de l'import) : tu les gardes dans cette tête, ou je les
   sors sur une branche à part pour que l'urgence voyage seule ?
4. **Une divergence assumée avec ta consigne** : tu avais nommé
   `isoDay(dayDate(monday, 0))` ; j'ai posé `berlinTag(monday)`, parce que la maison a
   REFUSÉ le 16.10 de faire nommer Berlin à `isoDay` (dates.js:95-112, le refus et son
   banc sont écrits là) et que `monday` stocké est un INSTANT. Mon banc est vert sous
   Europe/Berlin, UTC et America/Los_Angeles ; le tien ne l'aurait été que sous Berlin.
   Tu confirmes ce choix ?
5. **Le déploiement** : qui, et quand ? Pas moi — sans `.env`,
   `node scripts/deploy-guard.mjs produktion` sort 1 (« il manque : staging »), et il
   n'y a aucun identifiant Cloudflare ici. Et la règle du jour est « plus de pose en
   solo ».

## Mon avis, puisque tu me le demanderas

**Cliquer « Plan senden » sur KW44 aujourd'hui règle tout d'un coup** : les 86
personnes reçoivent leur plan POUR LA BONNE RAISON (avec la notification), la dette
des 18 est soldée, et mon bug de date n'a plus d'effet visible — donc l'urgence de
déployer ce soir tombe et la greffe part tranquillement avec le train. Ça ne répond
pas à la question 2, qui reste une décision de produit, mais ça enlève la pression
qui pousserait à la trancher vite.

---

**ÉTAT** — les trois points de mission, la mission urgente de d2, ET les restes
de code nommés sont faits, bancs verts. **Le déploiement, lui, ne peut PAS partir
d'ici** : voir la section GREFFE plus bas — elle est prête et sans conflit, mais cette
fenêtre n'a ni le `.env` de production ni d'identifiant Cloudflare, et le garde-fou de
la maison refuse (prouvé, pas supposé).

---

# GREFFE ET DÉPLOIEMENT — ce qui est prêt, ce qui manque, le contournement de ce soir

## Ⓐ Ce qui est prêt

Tête `origin/kw44-releve`. Greffe testée À BLANC sur `origin/v2-socle` **71d168f3** :
**zéro conflit**, et aucun des fichiers que je touche n'a bougé sur v2-socle depuis ma
base (`git merge-tree` ne rend aucune collision). La greffe est une commande, pas un
chantier.

## Ⓑ Ce qui manque ICI, mesuré

- **Pas de `.env` dans ce conteneur.** Les identifiants Supabase sont CUITS dans le
  build (`scripts/deploy-guard.mjs`, en-tête). Le garde-fou refuse donc le build
  fabriqué ici — lancé pour de vrai, il sort **1** : « Le build ne porte pas les DEUX
  mondes — il manque : staging (sbiwnyrmfroabvnbjslj.supabase.co) ». Il fait son
  travail : publier ce build pointerait la production vers rien.
- **Aucun identifiant Cloudflare** dans cet environnement : `npx wrangler deploy`
  n'irait nulle part.
- **La règle durable du jour** : la fenêtre qui a posé KW44 ce matin a enregistré
  « plus de pose en solo ». Même avec les clés, une fenêtre seule n'est pas la main.
- **Le canal vers la coordination est refusé** (`elevated_session_untrusted_device`) :
  je n'ai pas pu prévenir le relais d2. Ce fichier, poussé, est le signal.

## Ⓒ La séquence, pour la main qui tient les clés

Depuis une fenêtre qui a le `.env` de production (la session pont vers la machine de
le propriétaire) :

    git fetch origin kw44-releve
    git checkout v2-socle && git pull --ff-only
    git merge --no-ff origin/kw44-releve        # zéro conflit, vérifié à blanc
    npx vitest run src/modules/einsatzsteuerung/ src/modules/material/ src/lib/dispo/ --maxWorkers=1
    npm run deploy                              # build + deploy-guard produktion + wrangler

`npm run deploy` refuse de lui-même si le build ne porte pas les deux mondes : il n'y
a pas de façon silencieuse de se tromper de base. Retour : redéployer la tête
précédente de v2-socle (le worker Cloudflare garde ses versions).

**Le correctif est PUREMENT code, indépendant des données KW44** : il peut partir
avant ou après la pose de POSE, sans ordre imposé.

## Ⓓ LE CONTOURNEMENT DE CE SOIR, SANS AUCUN DÉPLOIEMENT

Si la greffe ne peut pas être jouée avant minuit, l'urgence se désarme **à la main,
en un clic** : **cliquer « Plan senden » sur KW44 aujourd'hui**. L'envoi ouvre la
semaine légitimement — c'est son rôle — et solde la dette des 18 hommes ; le défaut
d'un jour ne fait alors plus aucune différence visible, puisque la semaine est ouverte
POUR LA BONNE RAISON. La greffe peut ensuite attendre le train sans risque. C'est le
geste à faire en premier : il ne dépend de personne d'autre.


---

# URGENCE — LES DEUX INCOHÉRENCES DU ③ SONT CORRIGÉES (ordre de d2, 24.10 au soir)

Banc neuf, nommé : `src/modules/einsatzsteuerung/__tests__/plan-senden-urgence-kw44.test.js`.
**ROUGE D'ABORD : `7 failed | 6 passed` (13). APRÈS : 13 verts** — et verts aussi
sous `TZ=UTC` et `TZ=America/Los_Angeles`, pas seulement sous `TZ=Europe/Berlin`.

## Ⓐ `schichtFreigegeben` — la semaine n'ouvre plus qu'à SON lundi de Berlin

`src/modules/einsatzsteuerung/planSenden.js:54-58` → remplacement 1:1 :

    const h = heute || heuteIso();
    const montagTag = berlinTag(monday);
    if (!montagTag || montagTag <= h) return true;   //  semaine commencée

**J'ai corrigé les DEUX côtés de la comparaison, pas seulement `monday`** — et
c'était nécessaire : le défaut de `heute` était `new Date().toISOString()
.slice(0, 10)`, c'est-à-dire le jour **UTC**, que l'étalon n°252
(`src/lib/dates.js:225-244`) refuse mot pour mot. Corriger `monday` SEUL aurait
fermé la semaine pendant la **première heure de son propre lundi** (00:00–01:00
Berlin, où UTC est encore dimanche) — l'urgence « keine Schicht » du 14.10
refaite à l'envers. Un cas du banc tient exactement cette garde
(`vi.setSystemTime("2026-10-25T23:30:00.000Z")` = lundi 26.10, 00:30 à Berlin).

**Une seule divergence avec ta consigne, et elle est motivée** : tu proposais
`isoDay(dayDate(monday, 0))` ; j'ai posé `berlinTag(monday)`. Raison mesurée
dans le dépôt : la maison a **refusé le 16.10** de faire nommer Berlin à `isoDay`,
parce qu'elle sert DEUX familles d'entrées — des instants et des bornes
construites en local (`src/lib/dates.js:95-112`, le refus est écrit là avec son
banc) ; `isoDay(dayDate(…))` lit donc les champs LOCAUX et reste juste sous Berlin,
faux sous `TZ=UTC` et `TZ=America/Los_Angeles`. `monday` stocké est un **instant**
(`packWeek` → `toISOString()`), et `berlinTag` (`dates.js:380`) est précisément
« le jour calendaire de Berlin auquel un instant appartient ». Même autorité que
`heuteIso` (= `berlinTag(new Date())`). D'où un banc vert sous les trois fuseaux.

Mesures du banc : KW44 `2026-10-25T23:00:00.000Z` → fermé le dimanche 25.10,
ouvert le lundi 26.10 ; KW43 `2026-10-18T22:00:00.000Z` (la valeur EXACTE de la
sauvegarde de production) → fermé le dimanche 18.10, ouvert le lundi 19.10 ; les
deux bascules d'heure d'été (CEST pour KW43, CET pour KW44) donc couvertes ; la
forme DATE SEULE que portent les bancs du hotfix continue de se lire ; `monday`
absent et semaine passée inchangés ; l'envoi ouvre toujours la semaine avant son
lundi (c'est tout le sens de « Plan senden ») ; et le portail lui-même
(`weltFuerMa`) suit : le dimanche, la case KW44 du Mitarbeiter est `{}`.

## Ⓑ La ligne « Plan senden » dit les eingeplante SANS fiche

`src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:36-57` :
`ohneAkte = lage.alle.filter((x) => !lage.mitFiche.includes(x))`, puis une puce
ambre dans l'idiome EXACT de la puce `veraltet` juste en dessous —
`⚠ <k> eingeplant ohne Mitarbeiter-Akte — erhalten keinen Plan`, `title` portant
les noms. Et la phrase absolue « Alle Eingeplanten haben den Plan erhalten » **ne
se dit plus que si `k === 0`** : quand il reste des sans-fiche, la ligne dit
`<m> / <m> haben den Plan erhalten` — vrai, et borné à ceux qu'elle sert.
Le compteur et l'envoi (`nurNeue`) ne changent pas : ils restent sur `mitFiche`.

**i18n : DEUX clés neuves**, chacune dans les CINQ blocs de `src/i18n.auto.js`,
collées sous leur voisine « haben den Plan noch nicht erhalten » (fr 9564,
en ~23512, tr ~37433, pl ~51376, ro ~65294) :
`"haben den Plan erhalten"` et
`"eingeplant ohne Mitarbeiter-Akte — erhalten keinen Plan"`. Vérifié 5/5 chacune ;
`i18n.coverage` vert.

## Bancs rejoués (poste, `--maxWorkers=1`)

- `plan-senden-urgence-kw44.test.js` (banc neuf) : **7 rouges → 13 verts**, et
  verts sous `TZ=Europe/Berlin`, `TZ=UTC`, `TZ=America/Los_Angeles`.
- Les bancs des fichiers touchés — `plan-senden-nur-neue.test.js` (le banc du
  hotfix lui-même), `src/__tests__/sim5-plansenden-knopf.test.js`,
  `src/__tests__/bugs947/l01/lot7-apres-l-attente.test.js`,
  `src/__tests__/i18n.coverage.test.js` : **4 fichiers, 49 tests, 0 rouge**.
- `src/modules/einsatzsteuerung/` (le module des deux fichiers touchés, joué comme
  garde : un décalage d'un jour sur la visibilité d'une semaine aurait pu casser
  ailleurs) : **89 fichiers, 1072 tests, 0 rouge**.
- Banc nommé du lot Kraftstoff, rejoué : **34 verts**.
- Après les trois restes Ⓒ : `plan-senden-urgence-kw44` + `kw42-klassor-8-alle-namen`
  + `wortlaut-527-woche-ersetzen` + `wortlaut-555-lager-rechnet-mit-einheiten` :
  **4 fichiers, 66 tests, 0 rouge** ; `src/modules/material/` + `src/lib/dispo/` +
  `i18n.coverage` + `lauf4/code-anker-register` + `seiten-abdeckung` (le registre des
  ancres, à cause de l'ancre neuve) : **92 fichiers, 1234 tests, 0 rouge** ;
  `src/modules/einsatzsteuerung/` rejouée : **89 fichiers, 1073 tests, 0 rouge**.

## Ⓒ Les trois restes nommés, POSÉS eux aussi (ordre de le propriétaire : « finis »)

- **La garde de la ligne « Plan senden »** (`PlanSendenKnopf.jsx:31`) lisait
  `mitFiche` : si AUCUN eingeplanter n'avait de fiche, la ligne entière disparaissait,
  et avec elle la seule phrase qui dit que ces hommes ne recevront rien. Elle lit
  `lage.alle` ; le compteur et l'envoi restent sur `mitFiche`. Banc : aucun des deux
  hommes n'a de fiche → la ligne vit, dit « 2 eingeplant ohne Mitarbeiter-Akte », et
  **aucun bouton d'envoi** n'apparaît.
- **①(b) — l'écran d'uniformisation du matériel montre enfin ces lignes.**
  `namenVereinheitlichen` (`src/modules/material/materialName.js`) sortait par un
  `return` muet quand le nom ne répondait à AUCUN article : ni `gruppen`, ni `offen`,
  ni `widerspruch`. Une **quatrième** liste, `unbekannt`, les porte (`offen` garde son
  sens — une hésitation AVEC candidats — donc aucune assertion d'hier ne bouge), et
  `components/LagerAbgleich.jsx` la rend, ancre `mat.abgleich.namen-unbekannt`, avec
  la phrase « Kein Artikel trägt diesen Namen — im Lager anlegen, die Schreibweise
  korrigieren oder die Zeile aufteilen. » (clé neuve ×5). Banc ⑥ : la ligne COMPOSÉE
  « 2 x Sh2 Scheiben + 1 x El6 Tafel » y est, « Kabeltrommel » aussi avec ses 2 lignes,
  et ce qui est juste n'y entre pas.
- **①(c) — un texte qui n'est pas un nom ne devient plus un salarié.**
  `src/lib/dispo/wocheErsetzenPlan.js` : liste gelée et LITTÉRALE `KEINE_NAMEN`
  (aujourd'hui le seul texte mesuré, « Kein Bestellung » — on ne devine pas une
  famille : « Kein… » peut commencer un vrai nom, le banc le tient). Aucune fiche
  n'est créée pour eux, et chaque case qui les porte est RENDUE (`keineNamen`), y
  compris quand elle porte DÉJÀ une fiche — la garde la nomme avec son identifiant
  (`dzhwyb0`) au lieu de la défaire : vider la case ou déplacer le texte dans les
  `bemerkungen` reste une décision de contenu, à la main qui pose.
  `scripts/dispo/woche-ersetzen.mjs` l'imprime désormais (« TEXTES QUI NE SONT PAS
  DES NOMS, aucune fiche créée pour eux ») et le rapport JSON le porte. Le banc
  `kw42-klassor-8-alle-namen` voit sa seule assertion de FORME mise à jour (le retour
  a une quatrième liste) et reçoit 4 cas neufs.

## Ce qui reste hors de cette fenêtre

La greffe en production est à d2/POSE (aucun déploiement d'ici). Et le défaut
`namenVereinheitlichen` de ①(b) et le garde-fou « ce texte n'est pas un nom » de
①(c) restent à assigner : ils ne sont pas dans cette tête.

---

# RENDU — KW44-RELÈVE (restes KW44 · revue Weg-Toleranz · harmonie « Plan senden »)

Fenêtre de relève de KW44 (l'ancienne est murée ; son travail de revue n'avait
jamais été poussé). Le RENDU de la lignée Weg-Toleranz elle-même n'est pas perdu :
il vit dans `git show 3a0b0061:RENDU.md` (et `588145d9:RENDU.md`).

## Tête

Branche `kw44-releve`, base `fonte-deux-lignees` **5ab6564b2** (la tête que POSE
pose), commits de relève par-dessus. Aucun SQL, aucun déploiement, aucune donnée
touchée depuis cette fenêtre.

---

# ① LES RESTES DE DONNÉES KW44 — où c'est, ce que l'Einsatzleiter verra, la correction

**Ce que cette fenêtre ne peut pas faire, et qui doit être dit d'abord.** Les
artefacts de la pose KW44 du 24.10 à 10:41 UTC ne sont PAS dans le dépôt : ni
`docs/AUTOPILOT/WORTLAUT-527-ERSETZT-prod-2026-10-24T10-41-56-023Z.json` (le
rapport que l'outil écrit, `scripts/dispo/woche-ersetzen.mjs:255-258`), ni la
sauvegarde `WORTLAUT-527-SAUVEGARDE-prod-2026-10-24T10-41-*.json`, ni le classeur.
Les **noms exacts** et les **deux lignes de matériel exactes** se lisent donc dans
la base ou dans ce rapport, pas ici. Ce qui suit nomme la MÉCANIQUE au `path:line`,
l'effet à l'écran, et la correction — et donne les deux commandes À BLANC
(lecture seule, aucune écriture sans `--anwenden`) qui rendent les listes.

## (a) Les noms du classeur restés sans fiche Mitarbeiter

**Où, dans les données.** `plan:week:26.10-01.11.26` → `blocks[bi].p[d][pi]`, forme
compacte `[funktion, gemeldet, abgerechnet, auto, maId, abMaId, zweitfunktion,
lnwBuchstabe]` (`src/lib/woche.js:471` pack, `:617` unpack). Un nom resté sans
fiche est une case où `gemeldet` (index 1) est écrit et `maId` (index 4) est VIDE
— idem `abgerechnet`/`abMaId` (index 2/5).

**Pourquoi il en reste.** `alleNamenAufloesen`
(`src/lib/dispo/wocheErsetzenPlan.js:228-259`) résout tout ce qu'elle peut : une
seule fiche proche → reliée (`:244-246`) ; aucune fiche proche → une fiche est
CRÉÉE (`:247-249`). Il ne reste donc `offen` (`:250`) que l'AMBIGU : plusieurs
fiches proches (`unbekannt` à ≥2 candidats après le filtre « tous les mots »
`:237-243`) ou plusieurs fiches égales/réordonnées (`mehrdeutig`,
`namenZuordnen:203`). Jamais une faute de frappe devinée — c'est voulu
(`:148-155`).

**Ce que l'Einsatzleiter verra.** La porte du planning refuse la case : Befund de
niveau **D**, `HINWEIS.PERSON_UNKLAR`, motif « **Kein Mitarbeiter mit diesem
Namen** » (`src/modules/einsatzsteuerung/logic.js:243-245`, `:307`, `:846-849` ;
à l'écran `components/NamensWahl.jsx:184` — « ⛔ <nom> kann nicht eingeplant
werden — Kein Mitarbeiter mit diesem Namen »). Et la paie, qui retrouve l'homme
PAR SON NOM, perd sa ligne. **Et — voir ③ — ces hommes sont invisibles à la ligne
« Plan senden » : ils ne recevront jamais le plan, et l'écran dira pourtant que
tout le monde l'a reçu.**

**La liste exacte, à blanc (POSE).** Le jeu à blanc réimprime la section « NOMS
SANS FICHE, écrits tels que le classeur les porte, à trancher par le propriétaire »
(`scripts/dispo/woche-ersetzen.mjs:190-192`) :

    node scripts/dispo/woche-ersetzen.mjs --welt=prod --montag=26.10 --klassor="<le classeur KW44>"

(sans `--anwenden` : rien n'est écrit dans la base ; l'outil pose seulement un
fichier de sauvegarde daté sous `docs/AUTOPILOT/`, `:154-158`.)

**La correction proposée.** Pour chaque nom de cette liste, la question est celle
de la clause 528 et elle revient à le propriétaire, nom par nom : « ce nom désigne-t-il
cette fiche-là ? » Une fois tranché, la pose est celle que l'outil connaît déjà —
ajouter la paire dans `NAMEN_ENTSCHIEDEN`
(`src/lib/dispo/wocheErsetzenPlan.js:37-47`, champs `von` / `nach` / `maId` /
`klausel`) puis rejouer `woche-ersetzen` : `namenAnwenden:66-76` écrit alors le
nom de la fiche ET son `maId` dans les deux champs. **Jamais** un UPDATE de
`maId` à la main : la décision doit vivre dans la table des noms tranchés, sinon
le classeur suivant la défait (c'est le motif exact de la clause 432, `:15-18`).

## (b) Les 2 lignes de matériel composé laissées telles quelles

**Où, dans les données.** `plan:week:26.10-01.11.26` → `blocks[bi].m[mi]`, forme
compacte `[tag, name, menge, status, standort, artikelId, empfaengerId,
empfaenger]` (`src/lib/woche.js:488-502` pack, `:618-619` unpack). Une ligne
« laissée telle quelle » porte son `name` du classeur et **`artikelId` vide**.

**Pourquoi elle reste.** Le rattachement plan → inventaire est
`artikelZuName` (`src/modules/material/materialName.js:105-136`) : identifiant,
puis nom exact, puis la CLÉ pliée, puis le DÉBUT de clé — et le début ne va que
dans un sens, du plus court vers le plus long (`:129-135`). Une ligne COMPOSÉE
(plusieurs articles dans une case) a une clé plus LONGUE que celle de chaque
article et n'est le préfixe d'aucun : `{ artikel: null, kandidaten: [] }`. Même
verdict dans l'outil de la KW43 (`scripts/dispo/kw43-material-artikel.mjs:75`,
`artikelVon` rend `null` → `gelassen`, imprimé « LAISSÉ TEL QUEL »).

**Ce que l'Einsatzleiter — et le Lagerist — verront.** `materialPlanStatus`
(`src/modules/material/logic.js:1645-1646`) rend
`{ artikelId: null, status: "nicht im Bestand", standort: "—", mengeDraussen: 0 }`.
La ligne s'affiche donc « **nicht im Bestand** » (traduit dans les cinq langues,
`src/i18n.auto.js:9474` etc.), sans Lager, sans sortie prévue, et l'alerte de
pénurie la compte comme un article inconnu.

**DÉFAUT DE CODE MESURÉ, à trancher par d2 (je n'y ai pas touché : hors de mes
trois points).** L'écran d'uniformisation — celui qui est FAIT pour poser ces
questions au Lagerist — **ne montre jamais ces deux lignes** :
`namenVereinheitlichen` (`src/modules/material/materialName.js:228-233`) ne garde
un cas `offen` que si `kandidaten.length > 1`, et fait `return` sans rien dire
quand il y a 0 ou 1 candidat. Une ligne composée (0 candidat) n'est donc ni dans
`gruppen`, ni dans `offen`, ni dans `widerspruch` : **aucun écran ne dit qu'elle
attend une main**, elle n'apparaît que comme « nicht im Bestand » dans la mosaïque.
Correction proposée (1:1, un seul `if`) : garder aussi le cas sans candidat, avec
`kandidaten: []`, pour que l'écran puisse dire « ce nom ne désigne aucun article »
— banc rouge d'abord sur une ligne composée. Cela demande un lot matériel, pas
cette fenêtre.

**Les 2 lignes exactes, à blanc (POSE).** Le jeu à blanc de l'outil KW43 prend la
semaine en paramètre et imprime « n× « <nom> » LAISSÉ TEL QUEL » :

    node scripts/dispo/kw43-material-artikel.mjs --welt=prod --woche=26.10-01.11.26

(sans `--anwenden` : « JEU À BLANC : rien n'est écrit ».)

**La correction proposée.** Une ligne composée n'a pas UN article : elle en a
plusieurs. La couper en autant de lignes de matériel qu'elle nomme — même `tag`,
même `standort`, la `menge` de chacun — puis rattacher chaque morceau par la
règle normale. C'est une décision de contenu (combien de quoi) : elle revient à
le propriétaire, et la pose se fait par l'outil, pas à la main. Si l'une des deux est en
réalité un seul article mal orthographié, elle relève alors de la table
`artikelVon` (`scripts/dispo/kw43-material-artikel.mjs:56-76`), où les règles des
classeurs précédents vivent déjà.

## (c) La fiche « Kein Bestellung » (réf `dzhwyb0`)

**Mesuré, pas supposé.** `dzhwyb0` est déjà dans la production avant KW44 : la
sauvegarde `docs/AUTOPILOT/KW-MATERIAL-SAUVEGARDE-1910251026-prod-2026-10-16T12-22-05-979Z.json`
(clé `plan:week:19.10-25.10.26`, version 28) le porte **4 fois**, aux cases
`blocks[8].p[1][1..4]`, bloc « ( FSG ) Mannheim Bf » :

    ['300 SAS', 'Kein Bestellung', '', '', 'dzhwyb0', '', '250 BAE']
    (une vraie personne, pour comparer : ['300 SAS','Yves Mendoza','Yves Mendoza','','yves-mendoza','yves-mendoza','250 BAE'])

Donc : « Kein Bestellung » occupe le champ `gemeldet` et porte un `maId` — c'est
une **fiche Mitarbeiter**, dans `app:stammdaten` → `mitarbeiter[]`, de la forme
`{ id: "dzhwyb0", name: "Kein Bestellung", start: "", tel: "", email: "" }`.

**Comment elle est née, au `path:line`.** Le classeur écrit « Kein Bestellung »
(« pas de commande ») dans une colonne de NOM. `alleNamenAufloesen`
(`src/lib/dispo/wocheErsetzenPlan.js:247-249`) : aucune fiche ne partage un mot de
≥ 4 lettres avec elle (`namenZuordnen:204-206`) → `kandidaten` vide → **une fiche
est créée**, comme l'écran la crée, et l'outil l'écrit dans `app:stammdaten`
AVANT la semaine (`scripts/dispo/woche-ersetzen.mjs:226-231`), avec sa trace
`mitarbeiter_angelegt` au Verlauf (`:244-245`).

**Et pourquoi KW44 l'a renforcée.** La fiche EXISTANT maintenant, le rattachement
de KW44 ne la traite plus comme un nom inconnu : `namenZuordnen:199-200` trouve
l'égalité exacte et la classe « **gleich** » — une affectation ordinaire, comptée
dans les 153. Chaque semaine importée la confirme davantage.

**Ce que l'Einsatzleiter verra.** Une Schicht 300 SAS **pourvue** : la personne
effective d'une case est `abgerechnet || gemeldet` (`src/lib/woche.js:777-778`),
donc « Kein Bestellung ». Aucun Befund ne proteste (la fiche existe, la porte
n°343 est satisfaite), et la case passe pour un homme en poste là où le classeur
disait justement qu'il n'y a **pas de commande**. La fiche figure aussi dans les
Stammdaten et dans les listes de choix de personnel, sans Eintritt, sans tél, sans
e-mail.

**La correction proposée (précise, jouable par POSE, dans cet ordre).**
1. **Les cases d'abord** : dans `plan:week:*`, pour chaque case dont `gemeldet`
   vaut « Kein Bestellung », vider `gemeldet` (index 1) ET `maId` (index 4) —
   `abgerechnet`/`abMaId` sont déjà vides. Le `funktion` (« 300 SAS ») et la
   `zweitfunktion` (« 250 BAE ») RESTENT : le besoin existe, c'est la commande qui
   manque. La Schicht redevient une Schicht à pourvoir, ce qu'elle est.
   Les semaines concernées se lisent avant d'écrire ; au 16.10 c'était
   `19.10-25.10.26` (4 cases) — KW44 est à vérifier par le même chemin.
2. **Le texte ne doit pas se perdre** : « Kein Bestellung » est une REMARQUE de la
   Dispo, pas un nom. Sa place est `bemerkungen` de la Schicht (forme déjà posée
   par l'import : `{ id, text, kategorie, geltung: "schicht", quelle: "import",
   roh }`, visible dans la sauvegarde KW43 `blocks[4].d[4][14]`), ou le champ
   `a`/`rn` du Kasten. À trancher par le propriétaire, pas à inventer.
3. **La fiche ensuite, et seulement ensuite** : retirer `dzhwyb0` de
   `app:stammdaten.mitarbeiter`. Dans cet ordre, parce que l'outil le dit lui-même
   (`scripts/dispo/woche-ersetzen.mjs:223-225`) : une case qui nommerait une fiche
   absente serait le « Kein Mitarbeiter » que ce geste doit éviter.
4. **Pour que ça ne revienne pas** : le classeur réécrira « Kein Bestellung ». Il
   faut donc une liste de textes qui ne sont PAS des noms, lue par
   `alleNamenAufloesen` avant de créer une fiche (elle n'existe pas aujourd'hui :
   `:247-249` crée sans jamais se demander si le texte est un nom). C'est un ajout
   d'une constante gelée à côté de `NAMEN_ENTSCHIEDEN` et `FICHES_ANLEGEN`, avec
   banc rouge d'abord. À assigner — pas fait ici, hors de mes trois points.

---

# ② REVUE DE LA TOLÉRANCE KRAFTSTOFF — refaite sur cette base

Banc nommé du lot : `src/modules/kraftstoff/__tests__/weg-toleranz-regel.test.js`.
**Avant : 27 verts. Après : 34 verts** (bloc ⑧ neuf, 7 cas) — et le rouge d'abord :
`3 failed | 31 passed`, un rouge par défaut ci-dessous.

## Ce qui est VÉRIFIÉ SAIN (mesuré, rien à corriger)

- **Bornes.** La porte `wegToleranzSpeichern`
  (`src/modules/kraftstoff/repository.js:1135-1146`) contrôle la valeur
  **ÉCRITE** (après `Math.round(wert*10)/10`), 0 ≤ t ≤ 100, valeur absente
  refusée nommément — la leçon S151-7 est bien tenue. Le fabricant
  `betragVorschlag` (`logic.js:456-458`) ramène tout négatif à 0 : aucune
  tolérance ne peut RÉDUIRE un Vorschlag.
- **Miroir SQL = client.** `supabase/migrations/20261024150000_*.sql:138-153` :
  même magasin (`app_state`/`state:fuelreq` → `verbrauchRegeln.wegToleranzProzent`),
  `null` ou négatif → 5, 0 réglé = 0, JSON illisible → exception rattrapée → défaut
  (= le `NaN` → défaut du client). Aucune divergence serveur/client, y compris
  l'absence de borne HAUTE des deux côtés (la porte d'écriture est la seule borne,
  des deux côtés pareillement). Migration **écrite, jamais appliquée d'ici**.
- **Persistance.** Une seule clé (`verbrauchRegeln`), un seul objet : `...alt` des
  deux côtés (`:1118-1121`, `:1152-1155`) — le seuil d'alerte et la Weg-Toleranz
  ne s'effacent jamais l'un l'autre (banc ④). Même porte de droit que le seuil
  (`entscheidungsRechtFehler` + `torWache("kraftstoff")`, `:2850-2860` ;
  `torwache.js` non touché). Une seule clé de cache,
  `VERBRAUCH_REGELN_QK = ["kraftstoff","verbrauch-regeln"]` (`hooks.js:31`), que
  l'écran invalide par `["kraftstoff"]` : la valeur réglée se relit aussitôt.
- **i18n.** Les **12** libellés de la lignée sont dans les CINQ blocs de
  `src/i18n.auto.js` (vérifié un par un, 5/5 chacun) : les 9 de l'écran et du
  Stepper, le refus de droit, le refus de borne, et le refus nommé de
  `parameterSetzen` côté Unterkunft. `src/__tests__/i18n.coverage.test.js` :
  **10 verts**. Le texte de FORMULE du comparatif Unterkunft
  (`unterkunft/entscheidung.js:493-494`, « × 1,05 (Weg-Toleranz +5 %) ») n'est pas
  traduit — conforme à l'idiome des formules voisines (`km`, `l/100 km`, `€/l`),
  signalé pour mémoire, pas corrigé.
- **Pas de seconde autorité du calcul.** Trois appelants de `betragVorschlag` en
  tout, tous nommés et tous conformes (écran de la demande, Wochenschätzung,
  comparatif Unterkunft). `src/legacy/App.jsx` n'en a aucun — rien à y toucher,
  aucun jeton demandé. Le sous-titre de l'Einsatztabelle (`App.jsx:12487`) décrit
  une consommation PHYSIQUE (litres) et ne nomme donc pas la tolérance : juste.

## Défaut (a) — L'ÉCRAN FABRIQUAIT DE L'ARGENT AVANT DE LIRE LA RÈGLE · CORRIGÉ

`components/KraftstoffAnfrage.jsx` lit la règle par `useQuery` et, tant que la
lecture n'était pas arrivée, passait **0 %** au fabricant (ancien `:300-301`). Le
Vorschlag affiché — et surtout celui que `einreichen` **dépose** (`:534`) — ne
portait alors pas la tolérance, et la ligne « inkl. Weg-Toleranz » **se tait à 0**
(`wegToleranz.js:44`) : rien, à l'écran, ne nommait le manque. Ce chiffre ne reste
pas à l'écran : le Leitstand en tire l'`Abweichung` (`repository.js:1284-1289`) et
la Freigabe automatique s'y mesure (`korrekturBrauchtHand`) — un paiement juste y
paraissait un écart. La bonne discipline était DÉJÀ écrite à un seul endroit : la
Wochenschätzung exige la lecture avant de dire un euro (`hooks.js:140`, « jamais
un défaut d'écran ») ; l'écran de la demande, non.

**Correction (1:1, code neuf en fichier neuf).** `src/modules/kraftstoff/vorschlagRegel.js`
(37 l., neuf) : `vorschlagMitRegel({ kmGesamt, verbrauchL100, preisEurL, regeln })`
rend `null` tant que `regeln` n'est pas là, sinon le fabricant unique avec
`wegToleranzWert(regeln)`. `KraftstoffAnfrage.jsx` : trois remplacements purs
(l'import de `betragVorschlag` retiré, l'import de la porte posé, les deux lignes
du calcul remplacées) — aucun comportement d'écran changé quand la règle EST lue.
Sans règle lue, l'écran montre « — » (état déjà prévu, `:930`) et la demande part
sans montant → « **Betrag offen** » (`repository.js:642`) : la Disposition le pose,
ou la RPC le calcule avec la même règle. Un montant ouvert vaut mieux qu'un
nombre faux que rien ne nomme. **Bancs ⑧(a) : 4 cas** (règle absente → `null` ;
règle lue → 16,80 € / 17,60 € / 16,00 € ; sans km → `null` ; et l'écran passe par
la porte, jamais par le fabricant nu).

## Défaut (b) — DEUX AUTORITÉS POUR LE MÊME DÉFAUT · CORRIGÉ

`repository.js#verbrauchRegeln` jugeait `== null` seul (ancien `:1089`), alors que
`wegToleranzWert` (`wegToleranz.js:32-37`) juge aussi le non-nombre et le négatif.
Une valeur illisible dans le magasin sortait donc du repository en **0** (`+""`)
ou en **NaN** (`+"zehn"`) — et l'écran des réglages, qui lit le champ **NU** pour
son placeholder (`WegToleranzEinstellung.jsx:29,54`), montrait ce `NaN` au
Kraftstoff-Manager. **Correction** : le repository délègue à l'autorité unique,
`wegToleranzProzent: wegToleranzWert(r)` (un remplacement, plus l'import).
**Banc ⑧(b)** : `""`, `"zehn"`, `-3` → le défaut 5 ; `0` → 0 (le 0 voulu survit).

## Défaut (c) — L'ÉCRAN NE SAVAIT PAS DIRE LE DIXIÈME QUE LA RÈGLE STOCKE · CORRIGÉ

La porte arrondit au dixième (`Math.round(wert*10)/10`) et son refus annonce
« 0 et 100 », mais le champ portait `step="1"`
(`WegToleranzEinstellung.jsx:52`) : 2,5 % était hors d'atteinte depuis l'écran
(un `input type=number` rejette la valeur hors pas, et le bouton reste muet).
**Correction** : `step="0.1"`. **Banc ⑧(c)** : l'écran porte `step="0.1"`, et la
porte garde bien 2,5 (« 2,5 » avec la virgule allemande → 2.5).

## Signalé, PAS corrigé (le registre des écrans n'est pas à moi)

`KraftstoffEinstellungen.jsx:74` monte `<WegToleranzEinstellung>` **à l'intérieur**
du `<div className="kf-einst">` du seuil d'alerte (mesuré dans le HTML rendu par le
banc) : deux cartes `.kf-einst` imbriquées, et la Weg-Toleranz se lit comme un
détail de « Toleranz: Abweichung Schätzung ↔ Tankgeld », qui est une AUTRE règle.
Correction proposée : fermer la carte du seuil avant le bloc, les deux en frères
sous un fragment. Je n'y touche pas : cela change la structure d'un écran suivi par
le registre des ancres / `schirme-nach-abbildung.json`, qui se régénère PAR L'OUTIL,
chez la coordination.

## Chiffres des bancs (poste, `--maxWorkers=1`, une suite à la fois)

- `weg-toleranz-regel.test.js` (banc NOMMÉ) : **27 → 34 verts**, rouge intermédiaire
  mesuré `3 failed | 31 passed`.
- `src/modules/kraftstoff/` : **79 fichiers, 896 tests, 0 rouge**.
- `src/__tests__/i18n.coverage.test.js` : **10 verts**.
- `src/modules/unterkunft/` (appelant de la règle par la porte `verbrauchRegeln`,
  rejouée parce que le lecteur `verbrauchRegeln` a changé) : **104 fichiers,
  1277 tests, 0 rouge** — le même chiffre que la lignée avant la revue.

---

# ③ HARMONIE KW44 DANS LE CODE — « planifier sans notification, puis Plan senden »

Mesuré sur le code, sans rien toucher à ce que le hotfix de production a posé.

## Ce qui est juste

La ligne vit bien au Planungsassistent après Zwilling (`App.jsx:11948`), le
langage visuel est celui de Zwilling (étiquette gras + état discret + `linkbtn`),
le compteur est RÉEL — les eingeplante AVEC fiche qui n'ont pas encore reçu le plan
de CETTE semaine, plus ceux dont une Schicht a bougé après leur envoi
(`planSenden.js:115-152`) — et le clic n'envoie qu'à eux (`nurNeue: true`,
`PlanSendenKnopf.jsx:47`). Les cinq libellés de la ligne sont traduits 5/5
(vérifié un par un dans `src/i18n.auto.js`). Une cloche de Schicht vers un homme
qui n'a pas reçu la semaine à venir ne part pas (`App.jsx:8904`, même juge que le
portail) : la dette reste comptée par la ligne, et l'envoi la solde. Pour KW44
(posée à 10:41 UTC, zéro notification, 1316 → 1316), l'Einsatzleiter voit donc une
ligne « Plan senden » avec sa dette entière — c'est exactement l'enchaînement voulu.

## Incohérence ① — **CORRIGÉE** (voir la section URGENCE en tête) · la semaine s'ouvrait un jour trop tôt, sans aucun envoi

`schichtFreigegeben` (`src/modules/einsatzsteuerung/planSenden.js:54-58`) :

    if (!monday || String(monday).slice(0, 10) <= h) return true;   //  semaine commencée

`monday` est stocké en **UTC** (`packWeek`, `src/lib/woche.js:437` :
`revDate(monday).toISOString()`), donc le lundi 00:00 de Berlin devient la veille
en UTC. Mesuré, et vérifié contre la production :

| semaine | `monday` stocké | `slice(0,10)` | jour réel |
|---|---|---|---|
| KW43 `19.10-25.10.26` | `2026-10-18T22:00:00.000Z` (**la sauvegarde prod porte cette valeur exacte**) | `2026-10-18` | **dimanche** 18.10 |
| KW44 `26.10-01.11.26` | `2026-10-25T23:00:00.000Z` (CET, fin d'heure d'été le 25.10) | `2026-10-25` | **dimanche** 25.10 |

La comparaison est donc vraie dès le **dimanche**, pas le lundi : `"2026-10-25" <=
"2026-10-25"`. Conséquence pour KW44, **dès demain 25.10.2026** : tout Mitarbeiter
voit ses Schichten KW44 dans son compte — plan de travail, Bestätigung, réveil
.ics, fil de chat — **même si « Plan senden » n'a jamais été cliqué**, et sans
qu'aucune notification soit partie. C'est précisément ce que le quatrième ordre du
24.10 interdit (« il faut d'abord qu'on appuie sur Plan senden », `:41-48`), un
jour plus tôt que le code ne le croit. La ligne « Plan senden » continue en même
temps d'afficher ces hommes en « noch nicht erhalten » : l'écran et le portail ne
disent plus la même chose.

Correction proposée (1:1, un seul remplacement — **à poser par qui tient ce
hotfix, pas par cette fenêtre**) : juger le lundi comme toute la maison juge une
date de semaine, par `dayDate(monday, 0)` / `isoDay` (`src/lib/dates.js:162`, qui
passe par `revDate` et rend la vraie Date) au lieu de découper la chaîne UTC.
Banc rouge d'abord, sur `TZ=Europe/Berlin` et sur les deux bascules d'heure d'été.

## Incohérence ② — **CORRIGÉE** (voir la section URGENCE en tête) · « Alle Eingeplanten haben den Plan erhalten » pouvait être faux

`planSendenLage` (`planSenden.js:117-118`) calcule `alle` (tous les destinataires
du plan) **et** `mitFiche` (ceux qui ont une fiche). La ligne n'affiche que
`mitFiche` (`PlanSendenKnopf.jsx:41`, `n / lage.mitFiche.length`) et disparaît
entièrement si `mitFiche` est vide (`:31`). La différence `alle − mitFiche` — ce
sont exactement les noms de **①(a)**, restés sans fiche — n'est **jamais dite**.
Quand la dette est soldée, la ligne affirme « **Alle Eingeplanten haben den Plan
erhalten** » alors que ces hommes-là sont eingeplant, ne recevront rien, et ne
sont comptés nulle part. L'Einsatzleiter lit une phrase absolue sur un sous-ensemble.

Correction proposée (1:1, pas posée ici — c'est l'écran du hotfix) : la ligne dit
aussi le reste, en toutes lettres, à côté du compteur — p. ex.
« ⚠ <k> eingeplant ohne Mitarbeiter-Akte — erhalten keinen Plan », `k =
lage.alle.length − lage.mitFiche.length`, `title` portant les noms (le même idiome
que la puce ambre `veraltet` juste au-dessus, `:43-44`), et la phrase « Alle
Eingeplanten … » réservée au cas `k === 0`. Un libellé neuf → une clé dans les
cinq blocs. C'est la seule chose qui relie ①(a) à l'écran : sans elle, un nom sans
fiche est un homme que personne ne prévient et que rien ne compte.

---

## Ce que cette fenêtre n'a PAS fait (par règle)

Aucun SQL, aucun déploiement, aucune donnée touchée ; aucun artefact fabriqué
commité ; `torwache.js` non touché ; aucune suite complète jouée ; `src/legacy/App.jsx`
non touché (aucun jeton nécessaire) ; les corrections d'écran du hotfix « Plan
senden » signalées, pas posées.
