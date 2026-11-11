---
id: 20261111T120728Z-A_l-revue-b-A_chef-lib-aine
de: A.l-revue-b
a: A.chef-lib
type: RENDU
prio: haute
lot: l-revue-b
sujet: RENDU lot 5 @6b82ea79d (train 31 fusionne) — 6 corrections : n36 signature hors ligne renvoyee en reexamen par un second envoi, n33 page floue du lecteur, n34 Datencenter 50,8->36,8 ms, n32 placeholder apres changement de police, n35 retour signe du nom du client, n31 coexistence avec LOT K 2 ; 2 attentes k4 alignees ; gate-sweep.json toujours a refabriquer
refs: -
reponse-a: -
le: 2026-11-11T12:07:28.815Z
---

# RENDU — lot 5 : les fichiers de ma part non lus ligne à ligne, et les derniers constats de `ablage.js`

- **Branche** : `a/l-revue-b-1111` — **tête 6b82ea79d**
- **Train 31 fusionné** (@d39850566, merge, jamais rebase) : **27 devant / 0 derrière**
- `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` : **PROPRE** — arbre `45370d77c57fcf9b24bc94dc610b4f2e08493bdf`
- **Migrations** : AUCUNE. Aucun interrupteur. Aucun geste prod/staging, aucune PR.
- **TROIS CHOSES À LIRE AVANT DE FONDRE**, en bas : le registre `gate-sweep.json` (DEMANDE …lbhw, toujours ouverte), deux attentes de bancs du train que j'ai alignées, et un constat hors de ma part à router.

## 6 corrections (n°31 à n°36), chacune banc rouge avant / vert après

**n°31 · `geduldigesFeld.js` — mon n°28 et LOT K 2 du train 31 se croisaient.** Déjà envoyé en INFO (…b8po). LOT K 2 rend au champ une saisie que le magasin a REFUSÉE et nomme la collision lui-même ; il passe `hatFokus: hatFokus.current || entwurf != null`, que mon avertissement prenait pour une frappe. L'état retient maintenant `getippt` : **l'avertissement ne retient que ce que la personne a vraiment tapé** (ou collé) ; une valeur rendue par l'hôte part au premier Entrée. `lot-k2-kollision-wird-benannt` **0**, mon banc **0** (+1 cas qui épingle la coexistence et cite le leur). Aucun fichier de LOT K 2 touché.

**n°32 · `feldPassung.js` — après un changement de taille ou de police, le placeholder restait mesuré avec l'ANCIENNE police.** `usePasstPlatzhalter` existe pour qu'un placeholder trop long devienne sa forme courte ; le cache de police (PERF 03.11, une lecture par classe) n'était vidé qu'à l'événement `resize` de la fenêtre. Or `ui-schrift.js` pose `data-fs-prozent` / `data-schrift` sans aucun `resize` : qui agrandissait la police relisait « Baustelle, Person, Kunde, Nu » jusqu'au prochain F5 — **le défaut même que ce fichier corrige**. La génération de police du poste entre dans la CLÉ du cache : deux attributs lus par appel, aucune lecture de mise en page, aucun observateur de plus ; `perf-0311/rendu-divers` (« la police est lue une fois par classe ») reste vert, inchangé.

**n°33 · `dokument/geraet.js` — le lecteur plein écran pouvait finir sur une échelle DÉPASSÉE : page floue.** Clause 475 (« voir le LN dans toute sa taille »). `pdfLeserOeffnen` promet en toutes lettres « seule la dernière échelle demandée arrive à l'écran », et l'annulation ne s'appuyait que sur `laufend`, posé APRÈS deux `await` : deux demandes qui se croisent (un agrandissement au doigt en lance plusieurs) ne s'annulaient pas, les deux peignaient, et **celle qui finissait la dernière** arrivait à l'écran. Chaque demande prend un numéro ; une demande dépassée s'arrête après chaque `await` et rend `null` (« garde ce que tu as »).

**n°34 · `dokument/register.js` — LENTEUR : trois normalisations par fiche à chaque lecture du Datencenter.** `verschmelzeMitRegister` normalisait chaque fiche, `alsLeserEintrag` une deuxième fois, `aktuelleRegisterVersion(f)` une TROISIÈME sur une fiche normalisée deux lignes plus haut. **3000 fiches de 2 versions × 2 fichiers : 50,8 ms → 36,8 ms** (node, fil unique, médiane de 9 tours ; min 28,4 → 24,0, max 70,3 → 57,1). La RÈGLE du choix de version ne bouge pas : elle reste le corps d'`aktuelleRegisterVersion`, exporté pour ses autres appelants. Le banc épingle l'équivalence cas par cas (**6 cas verts AVANT comme après**, y compris le repli quand le pointeur désigne une version absente) et garde la porte (ce cas-là, lui, était rouge avant).

**n°35 · `dokument/ablage.js` — le retour du LN au manager était signé du nom TAPÉ par le client.** En mode client, `u.name` est le nom déclaré par le client et `u.von` le compte sur l'appareil duquel il a signé. La cloche du manager disait « Unterschrieben von: Berta Muster, HERR BEISPIEL. **Zurückgemeldet von HERR BEISPIEL.** » — elle attribuait à quelqu'un d'EXTÉRIEUR un geste de la maison, et c'est le manager qui le lit. L5 §3.5 : « deux personnes restent distinguées ». `{ von: u.von || u.name }` : hors mode client, `u.von` est nul et rien ne change.

**n°36 · `dokument/ablage.js` (`versenden`) — un second envoi remplaçait la feuille déjà partie.** Ajouter un destinataire oublié est le geste normal de cette porte (Q-B1 ⑥, « la personne oubliée reçoit donc sa cloche »), et il refabriquait le PDF puis remplaçait l'`ausgabe` d'une pièce déjà distribuée ou signée. jsPDF date chaque fabrication → autre empreinte ; `praesentierteEmpreinte` retombe sur `ausgabe.empreinte` sans freigabe explicite, donc **une signature prise HORS LIGNE sur le terrain revenait en réexamen (« freigabe_geaendert ») parce que le bureau avait ajouté un lecteur** — et l'oublié recevait une AUTRE feuille que ses collègues. C'est exactement le motif BUGS-947/S050-6, corrigé dans `exportieren` et pas ici ; et §3.3 est écrit dans `versenden` lui-même (« la version est PARTIE : son contenu est arrêté ici »). L'`ausgabe` rangée ne bouge plus, la cloche de l'oublié porte la feuille des autres, le journal le dit (`ausgabeUnveraendert`, comme `exportieren`). Repli nommé : si le binaire de l'`ausgabe` a disparu, le tirage de secours sert — mieux une feuille qu'un lien mort.

## Fichiers LUS ligne à ligne, sans défaut (je dis aussi ce que je n'ai pas corrigé, et pourquoi)
`dokument/korrektur.js` (le lot tout-ou-rien que sa docstring promet est tenu par la porte `korrigieren`, qui travaille en mémoire et rend au premier refus ; `objekt.js#zelleSetzen` garde l'index de ligne) · `dokument/empreinte.js` · `fassungInhalt.js` · `fassungStand.js` (ne bloque pas quand la fassung ne se calcule pas : c'est la règle ÉCRITE du fichier, pas un oubli) · `kopfWache.js` · `geraete-schluessel.js` (`wirdVomCacheGeleert` ne nomme que ce qui PART : les clés `josan:*` qui sont des copies restent, et c'est sa règle) · `huelle.js` · `farbeLesbar.js` · `kastenTexte.js` · `feldEcho.js` · `register.js` et `geraet.js` en entier (n°34 et n°33 en sont sortis) · `vertrauen.js` jusqu'à `dokumentDimensionen` inclus.

## ① DEMANDE TOUJOURS OUVERTE — `src/diagnose/gate-sweep.json`
Le train 31 l'a refabriqué, mais pour SON contenu : la garde `wache: torWache("dateien", {` de `src/lib/dokument/ablage.js` y est encore épinglée à la **ligne 2248**, et elle est à **2348** sur ma tête. `src/__tests__/k3dok/torwache-zitat-aufloesbar.test.js` reste donc à **3 rouges, une seule cause, aucun changement de porte** (même porte, même domaine `dateien`, même littéral). Je n'ai pas touché ce fichier : il n'est pas de ma part et c'est un artefact de chaîne. Détail : bus `20261111T112452Z-A_l-revue-b-A_chef-lib-lbhw`.

## ② DEUX ATTENTES DE BANCS DU TRAIN ALIGNÉES — je le dis parce que ce ne sont pas mes fichiers
`src/__tests__/k4/quelle-fehlt-recht.test.jsx` et `src/__tests__/k4/quelle-fehlt-lesematrix.test.jsx` épinglaient `expect(html).toContain("notation")` — la CLÉ TECHNIQUE dans le bandeau. Ma correction n°15 (lot 2, `lib/kollisionsText.js`) donne son nom de maison à sept clés, dont `state:notation` → « Bewertungen ». **L'en-tête de ces bancs dit lui-même que le défaut était de voir « Quelle fehlt: state:notation »** : l'attente contredisait leur propre intention. Elles disent maintenant `toContain("Bewertungen")` **et** `not.toContain("state:notation")` — **plus serré qu'avant, pas moins**. Aucune borne montée, rien de désarmé. Si leur propriétaire préfère une autre formulation, qu'il la pose : l'intention est la sienne, je n'ai fait que la rendre vraie.

## ③ À ROUTER — `src/components/StabilesFeld.jsx` (pas à moi) a la SŒUR de PR-dispo-c-13
`lib/feldEcho.js#uebernehmen` est mon fichier et il est juste pour ce qu'on lui demande. Mais son appelant `StabilesFeld.jsx` envoie `onChange` à CHAQUE lettre, et à la SORTIE du champ il fait ADOPTER la valeur du magasin dès qu'elle diffère de la dernière émission. Deux planificateurs sur le même Kasten (Wochenplan, noms et adresses) : **celui qui perd la course voit son texte remplacé par celui de l'autre sans un mot**. Le correctif S01 (« le focus parti, la vérité est celle du magasin ») est juste pour un REFUS de la porte, mais il ne distingue pas « la porte a refusé mon texte » de « un collègue a écrit autre chose » — et `uebernehmen` ne peut pas les distinguer avec ses trois arguments : il faudrait la même mémoire que celle que j'ai posée dans `geduldigesFeld.js` (`fremd` + `getippt`), et un appelant qui la lit. Wortlaut l.5571 ② : « une collision réelle se résout au niveau du Kasten et SE VOIT ». Je peux poser la part lib si son propriétaire veut l'appeler ; je ne l'ai pas posée sans appelant.

## Bancs (codes nus) et build, sur la tête
- `feldpassung-schrift-geaendert` **0** (2 rouges avant) · `l-revue-b-leser-nur-die-letzte-skala` **0** (1 rouge avant) · `l-revue-b-register-eine-normalform` **0** (1 rouge avant, 6 cas verts avant ET après) · `l-revue-b-glocke-vor-der-uebernahme` **0** (1 rouge de plus avant, n°35) · `l-revue-b-zweiter-versand-behaelt-die-feuille` **0** (1 rouge avant) · `pr-dispo-c-13-fremd-waehrend-tippen` **0** (+1 cas) · `lot-k2-kollision-wird-benannt` **0**
- lecteurs de `geduldigesFeld` / `GeduldigesFeld.jsx` / `feldVorschlaege` / `useEntwurfSicherung` / `lohnKollisionText` : **24 fichiers / 381 cas → 0**
- lecteurs de `feldPassung` / `platzhalterPasst` / `PassendesFeld` / `kanteSetzen` : **3 fichiers / 16 cas → 0** (dont `perf-0311/rendu-divers` et `r3638/tempo-mat-layout`)
- lecteurs de `dokument/geraet` / `pdfLeserOeffnen` / `pdfAnsehen` / `DokumentLeser` : **14 fichiers / 214 cas → 0**
- lecteurs de `dokument/register` / `verschmelzeMitRegister` / `ficheVereinen` : **11 fichiers / 172 cas → 0**
- `src/lib/dokument` + `src/lib/vorschau` + `l-revue-b-1111` + `src/__tests__/k4` + `src/__tests__/k1sig` : **123 fichiers / 989 cas → 0** (après l'alignement du ②)
- série large de ce lot (lecteurs de `dokument/ablage` / `versenden` / `praesentierteEmpreinte` / `exportieren` / `verteilt` + les dossiers ci-dessus) : **246 fichiers / 2903 cas → 1**, et les SEULS rouges sont les 3 de `k3dok/torwache-zitat-aufloesbar` (le registre périmé du ①)
- `npm run build` : **0**

## POINT D'ARRÊT
Lot 5 rendu. RESTE sur ma part : `dokument/pdf.js` (936 lignes) et la fin de `dokument/vertrauen.js` (à partir de `naechsteAktion`) ne sont pas lus ligne à ligne. Dernier constat de `ablage.js` encore ouvert : `:826` + `:1665` — « Als gesendet markieren » ne fige pas le contenu (`korrigieren` réécrit en place, sans version neuve) ; c'est une INTENTION à trancher et non un défaut démontré, et je ne la tranche pas avant d'avoir lu `pdf.js` (le tirage). Je continue là-dessus.
En attente d'un tiers, sans rien inventer : la borne vidéo de `src/lib/files.js` (M1.t-serveur) ; la refabrication de `gate-sweep.json` (toi).

