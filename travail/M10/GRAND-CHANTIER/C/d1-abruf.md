# Rapport M40-D1 — lot D1 « Abruf proposé à la Freigabe d'un LN » (mission 10 de M10, D35)

**Branche `m10/c-d1-abruf-1204` e962097a6c**, neuve. Base : `m10/c-integration-1204` @a7d700c21f (tête M40-CI, inchangée au départ).
Commits signés M40-D1, sans attribution. Clé neuve **AUS** : `projekte:ln_abruf_vorschlag_1204` (client seule ; aucune migration, aucune edge, aucun manifeste).
Fiche : `docs/schalter/projekte-ln-abruf-vorschlag-1204.md` ; une ligne dans `docs/schalter/ETAT-CIBLE.md` (pas de ligne JSON : aucune migration ne la lit).

## Ce qui est fait (périmètre de l'équipe C : lib, bancs ; aucun fichier de M11 ni de M13 touché)
1. **Module pur `src/lib/lv/lnAbrufTabelle.js`** :
   - `ABRUF_TABELLE` : la table de la décision 102, en données. C, O → 01.01.* ; A, F, L → 01.02.* ; M → 03.02.0010 seule (ZSS).
   - `abrufVorschlag(lnZeilen, lv)` rend des lignes `{ position, menge, quelle }`.
     - Les Zulagen **s'ajoutent** à 0010 : un dimanche compte en 0010 ET en 0040.
     - **1 ZSS par personne et par jour d'Einsatz** (pt 103), par groupe de positions.
     - Une ligne « zuzuordnen » a `position: null`, un `grund` (texte dans `GRUND_TEXT`) et la position `kandidat` quand la table la connaît.
   - Cas « zuzuordnen », jamais devinés :
     - **nuit** (0030) et **jour férié** (0050) : la fenêtre et le calendrier du contrat manquent (pt 102 a). Les heures NZ / FZ du LN sont rendues comme quantité ;
     - **lettre K** (pt 102 b) ;
     - **D, H, P, Q, U, V, W** (aucune position dans ce LV) ;
     - lettre absente ou inconnue ;
     - jour de semaine absent ;
     - heures absentes ;
     - nom absent (la ZSS ne se compte pas) ;
     - **dimanche d'une Schicht qui passe minuit** (sa part n'est pas écrite sur le LN) ;
     - position absente du LV du Los.
   - Quantités ≥ 0, arrondies au centième (les nombres négatifs sont refusés par `zahlVon`, la lecture de la maison).
   - **Aucune heure recalculée** : le module lit ce que le LN porte (SVS, NZ, FZ, remplis par la Vorbereitung, `lnw.js#lnwStunden`). Aucun calcul de paie.
   - Autres fonctions :
     - `lnZeilenAusDokument(dok)` : les lignes de personnel d'un LN telles que le document les porte (tables `blattN`, sans la ligne vide) ;
     - `abrufVorschlaegeFuerProjekt(projekt, dokumente)` : une proposition par LN Büro du projet dont la version en vigueur est freigegeben (`objekt.js#aktuelleVersion` + `letzteFreigabe`). Un LN déjà Abruf n'est pas reproposé (même LN-Nr. : **idempotent**, pt 7) ;
     - `abrufHinzufuegen(abruf)` (D38) : l'updater idempotent à passer à la porte ; `abrufAbweichungen(projekt, dokumente)` (D38) : les Abrufe confirmés dont le LN a été retiré ou relibéré, à signaler ;
   - `abrufAusVorschlag(vorschlag, { wahl, datum })` : l'Abruf `{ ln, rechnungNr, datum, mengen }` de la **porte existante** (`LnErfassen#onSpeichern`). La Leitung peut changer ou donner la position d'une ligne. Une ligne sans position ne part pas.
2. **Proposition à la Freigabe, rangée à côté du Los, sans écrire `los.abrufe`** :
   - Elle est **calculée** à partir des LN freigegeben, et non stockée au moment de la Freigabe.
   - Raison, prouvée au banc : celui qui libère (LN-Manager, `lnb`) **ne peut pas écrire** `state:projekte` (RLS ; banc C1 ⑪ et D1 ⑦). Ranger la proposition à la Freigabe demanderait donc une clé de stockage neuve, avec sa RLS et sa migration.
   - Le calcul donne la même promesse : proposée dès que le LN est freigegeben, idempotente, rien ne part seul.
   - Écriture **seulement** à la confirmation de la Leitung, par la porte existante (pt 31).
3. **Fichiers de M11 et M13 : non modifiés.** Diffs proposés plus bas.
4. Fiche + ETAT-CIBLE. **Aucune migration** : la plage 20261204202300–202390 n'est pas utilisée.

## D38 (M40, 23:50Z) : la proposition CALCULÉE est acceptée à titre provisoire (confirmation M10/M3 demandée par M40). Conditions prouvées
1. **Coût**
   - Calcul **mémoïsé** par identité des entrées (`WeakMap` : le projet × la liste des documents). Un second rendu avec les mêmes objets rend le même résultat, gelé, sans aucun calcul.
   - Mesure sur le plus gros projet du banc, un an de LN (52 LN × 7 jours × 10 personnes = 3 640 lignes, plus 500 autres documents) : **premier calcul ≈ 15 ms, calcul mémoïsé ≈ 0,004 ms (mesuré en UTC sur cette machine)**. La borne du banc est < 1 s au premier calcul, < 5 ms au calcul mémoïsé.
   - **Aucun coût au rendu hors clé** : aucun fichier de l'app n'importe le module (garde `git grep` au banc ⑧). L'accroche M11 proposée ne le monte que sous la clé.
2. **Seuls les LN freigegeben** entrent : version en vigueur + `letzteFreigabe`, comme la Freigabe de l'app. Un LN **modifié ou retiré** après la confirmation est **signalé**, et l'Abruf confirmé ne change **jamais** (rien n'est écrit ; `abrufAbweichungen` : « nicht_mehr_freigegeben », « nicht_gefunden », « neue_fassung »). L'Abruf né d'une proposition porte son origine (`ausLn: { dokId, version }`) ; un Abruf saisi à la main n'est pas jugé (hier).
   - Bancs : unitaires ⑨ ; PGlite ⑪ (Freigabe retirée APRÈS « Bezahlt » : écart signalé, Los identique à l'octet, toujours « Bezahlt », rien n'est reproposé).
3. **Idempotence**
   - Un Abruf confirmé n'est jamais reproposé (même LN-Nr.).
   - Deux confirmations font **un seul** Abruf : `abrufHinzufuegen(abruf)` est l'updater passé à la porte (`onLos`). Il s'applique sur l'état frais relu par la porte (CAS) et rend le Los tel quel si le LN-Nr. y est déjà.
   - Bancs : unitaires ⑩ ; PGlite ⑧b (second clic : un Abruf, Los identique à l'octet).
4. Le diff M11 reste ci-dessous, **non posé**.

## Pour arbitrage M3 (diffs proposés, non posés)
**M13 (modèle de lignes du LN) : aucune accroche nécessaire.** La proposition se calcule depuis les LN freigegeben ; aucun geste n'est ajouté à la Freigabe.
Seule proposition optionnelle : que M13 reprenne `lnZeilenAusDokument` (la lecture des tables `blattN`) dans `src/lib/lnw*.js`, pour qu'il n'existe qu'un lecteur des lignes du LN. Le module D1 l'importerait alors.

**M11 (écran de confirmation)**, sous la clé D1 seulement, ce qui garde AUS à l'octet :
- (a) fichier neuf `src/modules/projekte/components/AbrufVorschlaege.jsx` (environ 40 lignes) :
```jsx
import { useState } from "react"; import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js"; import { sGet } from "../../../lib/storage.js";
import { abrufVorschlaegeFuerProjekt, abrufAusVorschlag, abrufHinzufuegen, abrufAbweichungen, GRUND_TEXT, QUELLE_TEXT } from "../../../lib/lv/lnAbrufTabelle.js";
/** D1 (clé projekte:ln_abruf_vorschlag_1204) : les LN freigegeben du projet, proposés au Los ; « Übernehmen » = la porte existante. */
export default function AbrufVorschlaege({ projekt, losId, positionen = [], onLos }) {
  const q = useQuery({ queryKey: ["projekte", "ln-abruf-dokumente"], queryFn: () => sGet("state:dokumente", []) });   // lu SOUS la clé seulement (monté AN)
  const [wahl, setWahl] = useState({}); const [laeuft, setLaeuft] = useState(false);
  const liste = abrufVorschlaegeFuerProjekt(projekt, q.data || []).filter((v) => !v.losId || v.losId === losId);   // mémoïsé (mêmes objets → aucun calcul)
  const abw = abrufAbweichungen(projekt, q.data || []).filter((a) => a.losId === losId);   // LN modifié / retiré après la confirmation
  if (!liste.length && !abw.length) return null;
  const kurz = (nr) => { const p = positionen.find((x) => x && x.nr === nr); return p ? `${nr} · ${p.kurztext}` : nr; };   // libellé du LV (D9)
  return (<>{abw.map((a) => <div key={a.ln} className="hint" role="status" data-testid="lv-abruf-abweichung">{a.ln}: {tt(a.text)}</div>)}
  <ul className="kf-liste pj-abstand" data-testid="lv-abruf-vorschlaege">{liste.map((v) => (
    <li key={v.ln} className="kf-item-z" data-testid={`lv-abruf-vorschlag-${v.ln}`}>
      <b>{v.ln}</b> <span className="fns">{tt("Vorschlag aus dem freigegebenen LN")}</span>
      <ul>{v.zeilen.map((z, i) => (<li key={i} className="fns">{z.position ? kurz(z.position) : tt(GRUND_TEXT[z.grund])} · {tt(QUELLE_TEXT[z.quelle] || z.quelle)}: {String(z.menge).replace(".", ",")}
        {!z.position && <select className="inp w-kurz" aria-label={tt("Position wählen")} value={(wahl[v.ln] || {})[i] || ""} onChange={(e) => setWahl((w) => ({ ...w, [v.ln]: { ...(w[v.ln] || {}), [i]: e.target.value } }))}>
          <option value="">{tt("zuzuordnen")}</option>{positionen.map((p) => <option key={p.nr} value={p.nr}>{kurz(p.nr)}</option>)}</select>}</li>))}</ul>
      <button type="button" className="btn-dark" style={{ minHeight: 44 }} disabled={laeuft || !abrufAusVorschlag(v, { wahl: wahl[v.ln] })}
        onClick={async () => { setLaeuft(true); const a = abrufAusVorschlag(v, { wahl: wahl[v.ln] }); if (a) await onLos(abrufHinzufuegen(a)); setLaeuft(false); }}>{tt("Übernehmen")}</button>
    </li>))}</ul></>);
}
```
- (b) `src/modules/projekte/components/LvLosePanel.jsx:169`, juste avant `<LnErfassen …>` dans `LosBlock` (qui doit recevoir `projekt` : une prop de plus à `:105` et `:256`) :
```diff
+      {darf && lnAbrufVorschlagAn() && <AbrufVorschlaege projekt={projekt} losId={s.id} positionen={los.positionen || []} onLos={onLos} />}
       {darf && <LnErfassen los={s} onSpeichern={(abruf) => onLos((l) => ({ ...l, abrufe: [...(l.abrufe || []), abruf] }))} />}
```
- (c) `src/modules/projekte/components/NachtragModellPanel.jsx:334`, juste avant `<LnErfassen …>` de l'onglet Los du modèle :
```diff
+                {lnAbrufVorschlagAn() && <AbrufVorschlaege projekt={projekt} losId={t.losId} positionen={(appLos.positionen || []).filter(Boolean)} onLos={onLos(t.losId)} />}
                 <LnErfassen los={{ positionen: (appLos.positionen || []).filter(Boolean) }} … />
```
- Plus les imports : `lnAbrufVorschlagAn` depuis `../../../lib/lv/lnAbrufTabelle.js`, et `AbrufVorschlaege`.
- Conséquences : clé AUS, rien n'est monté, rien n'est lu (empreinte AUS du banc D1 inchangée). Clé AN, porte visuelle à faire par M11 sur ce bloc (390/1280, clair et sombre).
- Droit : la Leitung (projektmanager) lit `state:dokumente` (prouvé au banc D1 ⑦, sous RLS).

## Bancs (`--maxWorkers=1`, flock), en UTC ET Europe/Berlin
| banc | UTC | Berlin |
|---|---|---|
| **AUS md5 sur la base a7d700c21f AVANT tout changement** (`src/lib/lv/__tests__/ln-abruf-vorschlag-1204-aus.test.jsx` : vrai `LvLosePanel` en SSR, écran d'hier et vues du Nachtrag-Modell, sans et avec LN, + `modellStand` ; commit 5562439f75, avant tout code) | 4/4 | 4/4 |
| AUS md5 sur la tête (mêmes empreintes, clé D1 absente ET « an ») | 4/4 | 4/4 |
| unitaires du module (`ln-abruf-vorschlag-1204.test.js`) : chaque lettre de la légende, chaque cas « à affecter », ZSS, LN vide, décimaux, aucun négatif, projet, idempotence, confirmation, D38 ⑧–⑩ (mémo, coût, garde « aucun import par l'app », LN retiré / relibéré, double confirmation) | 51/51 | 51/51 |
| intégration PGlite (`src/__tests__/offenbach-circuit-1204/ln-abruf-vorschlag-1204-pglite.test.js`) : ①–⑥ circuit C1 jusqu'à la Freigabe → ⑦ proposition sans écriture (Leitung lit sous RLS ; lnb ne peut pas écrire le projet) → ⑧ confirmation par la porte → RE fehlt → ⑧b seconde confirmation = 1 Abruf → ⑨ RE offen → ⑩ Bezahlt → ⑪ Freigabe retirée : signalée, Los identique | 7/7 | 7/7 |
| projekte (`src/modules/projekte`, 152 fichiers) + Offenbach (`src/__tests__/offenbach-circuit-1204`) + `src/lib/lv` : 157 fichiers | 153/157 fichiers ; 1336 verts, 10 rouges, 19 « expected fail » | 153/157 ; 1346 verts, 10 rouges, 19 « expected fail » |
| build | 140 assets (MAX_ASSETS 140 inchangé) | — |
| eslint (6 fichiers du lot) | 0 | — |

- Les **10 rouges sont hérités** : ce sont les bancs « DÉFAUT … » de C3/C4 (`offenbach-tracker-1204-defauts(.jsx|-kreis.js)`, `offenbach-mail-1204-defauts-(pglite|schirm)`). Je les ai rejoués sur la **base nue a7d700c21f** (worktree à part) : les **mêmes 10 rouges**, en UTC et en Berlin (10 rouges, 17 verts sur 27). Mon lot ne touche aucun de ces fichiers.
- Écart de 10 tests entre UTC (1365) et Berlin (1375) : le run Berlin a démarré après mes ajouts D38 (+8 unitaires, +2 PGlite). Ce n'est pas un test qui dépend du fuseau. Les bancs D1 seuls, rejoués sur la tête : 62/62 dans les deux fuseaux.
- `t12-etat-cible` : **rouge hérité** de l'intégration C (R1 : 286 gardes attendues, 288 lues). Il ne juge que les gardes lues par une migration ; ma clé (client seule) n'y entre pas. Lot C-bis.

## Porte visuelle
**Aucun écran changé** par ce lot : aucun fichier `.jsx` d'application touché, aucune capture à faire dans `captures-visuel-1204/D1/`. L'empreinte AUS md5 le prouve, la clé AN aussi. L'écran viendra avec l'accroche M11 (diff (a)–(c)) ; sa porte visuelle sera faite à ce moment.

## Hérités, pas à moi
- Rouge `t12-etat-cible` hérité de l'intégration C (relecture C, R1 : deux clés absentes d'ETAT-CIBLE). Non corrigé ici : c'est le lot C-bis. Ma clé, client seule, n'ajoute aucun écart à ce banc (il ne juge que les gardes lues par une migration).
- R2 (cinq changements de l'edge ln-mail sans clé) : non touché, lot C-bis.
- Les cas `it.fails` « DÉFAUT D1 / C1-D1 / D-C2-7 » des bancs de C restent des `it.fails`. Le défaut est clos par le module et le chemin prouvé (banc D1), mais il ne le sera à l'écran qu'avec l'accroche M11. Ces bancs jugent l'écran et le Los d'hier, et restent donc « fails » sous AUS. À passer en `it` quand l'accroche sera posée sous la clé AN.

## Questions à M10 (D38 : rien d'inventé ; en cas de doute, la ligne reste « à affecter »)
1. **ZSS par groupe de positions** (pt 103) : « 1 ZSS par personne et par jour d'Einsatz » est la proposition de M10, à confirmer d'un mot par la propriétaire. Codée par groupe : une même personne en C (01.01) puis en A (01.02) le même jour donne une ZSS en 01.01.0020 ET une en 01.02.0020. Est-ce juste, ou une seule par jour (laquelle) ? Je n'ai rien changé.
2. **Heures de M (Bahnerder) non montrées** : la table 102 dit « — » pour les heures de M ; seule la ZSS 03.02.0010 est proposée, et les heures de M n'apparaissent pas, pas même en « à affecter ». Faut-il les montrer en « à affecter », pour information ? Rien n'est changé tant que M10 n'a pas répondu.
3. **Calcul plutôt que stockage** : accepté à titre provisoire par M40 (D38), confirmation de M10/M3 en attente.
4. Lettre K, nuit, jour férié : restent « à affecter » tant que le papier (K) et le texte long du contrat (fenêtre de nuit, calendrier) manquent (pt 102 a/b).

## D1-113 (M40-D1B) — branche `m10/c-d1-abruf-1204` @ **eb8c381abe** (base e962097a6c, qui n'avait pas bougé ; ni prod ni C fusionnées)
Un commit, auteur M40-D1B, 3 fichiers : `src/lib/lv/lnAbrufTabelle.js`, son banc unitaire et la fiche de la clé. Rien ne change sous AUS : le module n'est importé par aucun écran de l'app (garde ⑧), et le banc AUS md5 n'est pas touché. Aucune migration, aucun calcul de paie, aucun fichier de M11/M13.

### Ce qui change (décision 113)
- **(a) Une seule ZSS par personne et par jour.** Pendant la boucle, les heures SVS du LN sont cumulées par (personne, jour) et par groupe ZSS candidat (01.01.0020 pour C et O, 01.02.0020 pour A, F et L). Après la boucle, une ZSS par (personne, jour) va au groupe qui a le plus d'heures. En cas d'égalité, comparée au centième, elle va à **01.01** quel que soit l'ordre des lignes. Aucune heure n'est recalculée.
- **(b) M (Bahnerder)** n'est pas candidat à la ZSS. Sa ligne **03.02.0010 ne change pas** : une par (personne, jour), comme hier. Ses heures du jour sont rendues « zuzuordnen » avec le motif neuf `bahnerder_stunden` (texte dans `GRUND_TEXT`, ajouté en dernier : l'ordre des autres motifs ne change pas), `kandidat: null`, pour information. Rien ne disparaît.
- **(c) Clé « personne »** : `personSchluessel` = trim, espaces multiples réduits à un, minuscules. Elle vaut pour la ZSS de groupe ET pour la 03.02.0010. Nom ou jour absent : comportement d'hier (« name_fehlt », une ligne par ligne du LN).
- **Schicht qui passe minuit** : le jour est la date de la ligne du LN, c'est-à-dire le jour de début, comme hier. Le groupe majoritaire se juge sur ce jour.

### Bancs (`--maxWorkers=1`, flock), UTC ET Europe/Berlin
| banc | UTC | Berlin |
|---|---|---|
| AUS md5 de D1 (`ln-abruf-vorschlag-1204-aus`, **fichier et empreintes inchangés**) | 4/4 | 4/4 |
| unitaires du module (51 → 56) | 56/56 | 56/56 |
| PGlite Offenbach `ln-abruf-vorschlag-1204-pglite` | 7/7 | 7/7 |
| audit-knopf-ohne-grund | 3/3 | 3/3 |
| `src/lib/lv` + `src/__tests__/offenbach-circuit-1204` + `src/modules/projekte` + audit-knopf (158 fichiers) | 154/158 ; 1 354 verts, **10 rouges**, 19 « expected fail » | idem : 154/158 ; 1 354 / **10** / 19 |
| coût ⑧ (3 640 lignes + 500 documents) : premier calcul / mémoïsé | 31,4 ms / 0,005 ms | 29,9 ms / 0,007 ms |
| build | 140 assets | — |
| eslint (module + banc) | 0 | — |
- **Les 10 rouges sont les mêmes que dans le rapport D1** : les 4 fichiers « DÉFAUT » de C3/C4 (tracker-defauts ×4, defauts-kreis ×1, mail-defauts-pglite ×3, mail-defauts-schirm ×2). Je les ai rejoués sur la base **e962097a6c** dans un worktree à part : la liste des noms est **IDENTIQUE** (diff vide) en UTC et en Berlin. Aucun de ces fichiers n'est touché.
- Coût ⑧ sur la base e962097a6c (UTC) : 29,7 ms. La nouvelle règle ne coûte rien de mesurable (bornes < 1 s et < 5 ms inchangées).

### Banc ④ REMPLACÉ (voulu par la décision 113 ; écrit en tête du banc)
L'ancien cas « C puis A le même jour → une ZSS par groupe » est retiré. Le nouveau banc ④ a 8 cas :
- même personne, deux lignes / deux jours / deux personnes (gardé d'hier) ;
- C puis A le même jour → une ZSS au groupe majoritaire, dans les deux sens, avec les heures d'un groupe additionnées (C 3 + O 3 > A 5) ;
- égalité → 01.01, quel que soit l'ordre, aussi en décimales (F 4,25 = O 4,25) ;
- M + C : la ZSS va à C même quand M a plus d'heures, 03.02.0010 reste, M est « zuzuordnen » ; M seul ce jour-là : pas de ZSS de groupe ;
- noms à espaces doubles, à espaces aux bords et en majuscules : une seule personne, pour la ZSS de groupe et pour la 03.02.0010 ;
- deux personnes distinctes → deux ZSS ;
- Schicht qui passe minuit → jour de début ;
- nom ou jour absent (gardé d'hier), plus un nom fait seulement d'espaces.

Deux autres attentes changent, et c'est voulu par **113 (b)**. Chacune est annotée dans le banc :
- ② M : `offen` passe de `[]` à la ligne `bahnerder_stunden` ;
- ⑤ « semaine mêlée » : + `bahnerder_stunden` en fin de liste.

Le banc « chaque motif a son texte » gagne le motif neuf. Aucune autre assertion n'est touchée, aucune borne n'est relevée.

### Questions
1. Le motif `bahnerder_stunden` rend les heures SVS de M ; ses NZ/FZ ne sont pas montrées (la table 102 n'a pas de nuit ni de jour férié pour M). Faut-il les montrer aussi, pour information ? Rien n'est inventé tant que M10 ne l'a pas dit.
2. La normalisation (c) vaut aussi pour la 03.02.0010 de M : deux graphies d'un même nom le même jour donnent une Zulage au lieu de deux. C'est la lecture que je fais de la remarque D1-1 ; à confirmer.

### D50 de M40 (réponses aux 2 questions) — tête finale `m10/c-d1-abruf-1204` @ **01b5dd1585**
- **(1) NZ/FZ de M** : code changé, commit séparé 01b5dd1585. Les heures NZ et FZ que le LN porte pour une ligne M sortent « zuzuordnen » sous le même motif `bahnerder_stunden` (quelle `nacht` / `feiertag`, sans position, rien recalculé). La règle 102 a ne les montrait pas pour M (M sortait avant elle) : il n'y a donc aucun double affichage. Le banc « D50 (1) » le prouve : M et C la même nuit fériée ; les sommes nuit et férié de la proposition égalent celles du LN (6 + 1 et 2 + 3), rien n'est perdu ni compté deux fois. L'attente ② M (NZ 2, FZ 8,5) montre maintenant les trois lignes `bahnerder_stunden` ; c'est annoté dans le banc.
- **(2) Une seule clé « personne »** : rien à changer dans le code (c'était déjà fait dans eb8c381abe). Banc « D50 (2) » ajouté : trois graphies du même nom, deux lignes M et une C, donnent 1 ZSS 01.01 et 1 Zulage 03.02.0010. Les lignes d'entrée ne sont pas modifiées, et `lnZeilenAusDokument` garde le nom du LN tel quel (espaces doubles compris).
- **Bancs sur 01b5dd1585, UTC ET Berlin** :
  - unitaires 58/58 ;
  - AUS md5 4/4 (fichier inchangé depuis e962097a6c) ;
  - PGlite 7/7 ;
  - lv + Offenbach + projekte + audit-knopf, 158 fichiers : **1 356 verts, 10 rouges, 19 « expected fail »**, avec la liste des 10 rouges **IDENTIQUE** à celle de la base e962097a6c ;
  - coût ⑧ 32,8 ms (UTC) / 31,0 ms (Berlin), mémoïsé ≤ 0,005 ms ;
  - build 140 assets ; eslint 0.
