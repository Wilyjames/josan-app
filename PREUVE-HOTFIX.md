# PREUVE · relecture adverse du HOTFIX Schicht-Sichtbarkeit (LAUF 4)

Cible : `coord/hotfix-schicht`, tête **44bf4ae53** (f82e69b88 + 44bf4ae53), base 0da52d588.
Prod : `k3/deploy-t22` **a1f95e4a4**. Relu le 06.11.2026 ~20:10 (Berlin), worktree jetable,
aucune connexion à la prod ni au staging, aucune donnée personnelle (démo uniquement).

## VERDICT : ACCEPTÉ (tête 44bf4ae53), sous deux conditions de déploiement

1. **Avant ou avec le déploiement**, faire « Plan senden » pour la semaine en cours. Le lot a
   mesuré en lecture seule **10 Schichten** de la semaine en cours sans `state:wa` : elles
   disparaissent du portail au déploiement.
2. Le client peut partir **avant** la migration 150600, **à condition qu'aucun appareil de
   Mitarbeiter n'ait `localStorage["v2:write_to"]="tables"`** (voir M2). Sinon, 150600
   doit partir en même temps que le client.

Aucun défaut bloquant.

## Chiffres

| Mesure | Résultat |
|---|---|
| patch-id --stable (0da52d588..44bf4ae53) | `6be0b9e353b75399f555b01be60702ffd9b46310` = annoncé `6be0b9e353b7` ✔ |
| Banc du lot sur les sources de la base | **17 rouges / 29** ✔ |
| Banc du lot + bancs voisins sur la tête | 75/75 (6 fichiers) ✔ |
| Tête fusionnée sur a1f95e4a4 : einsatzsteuerung, bestaetigung, ma, ln, w4-r35, hotfix-0311 + mes 9 cas | **267 fichiers, 2895 cas verts** |
| Même fusion : 45 fichiers voisins (weltFuerMa, schichtFreigegeben, naechsteAktion, GanzeWocheLeiste, useBestaetigung, Zwilling, PlanungsPanel, MaPlan) | **45 fichiers, 992 cas verts** |
| Mes mutants (15) | **14 tués, 1 survivant (M9 `ausser`)** |
| `liens.mjs --plan --controle` | exit **0** (7487 gestes, 4681 liens ouverts, rien à relancer) |
| `refus-motif-leer.mjs` | exit **0** (0 violation / 7487) |
| ESLint (fichiers .js/.jsx du diff) | exit **0**, 0 avertissement |
| `vite build` (tête) | exit **0** |
| Invariants | App.jsx **22520**, roles.js **1901**, styles.js **21440** ✔ ; App.jsx : 2 lignes touchées, **523 et 7110**, en remplacements purs ✔ |
| merge-tree vs a1f95e4a4 / 0da52d588 / 78c7a3e0d | **propre** ×3 |
| merge-tree vs coord/ma-erreichbarkeit (1d9916f39) | **2 conflits** : `src/__tests__/audit-schirm-rendu.test.js` (hérité) **et `src/modules/bestaetigung/hooks.js`** (le TABLEAU n'en annonce qu'un) |
| Playwright 390×844, démo, `/ma/plan?dev=ma` (Fabian Nack) | 0 carte, 0 bouton « bestätigen », pas de défilement horizontal ; « Diese Woche keine Schicht geplant » (`demo-390.png`) |

## Constats

### Majeur

**M1 · Le grain du masquage est le bloc-jour, pas la personne.**
`src/modules/einsatzsteuerung/planSenden.js:150-155` (`zelleSichtbar`) : `stand.am` est
l'empreinte de TOUTE la Schicht (bloc × jour). `planStand.js:38-50` (`schichtInhalt`) y met
toutes les lignes `p` du jour et le matériel `m`. Scénario (mon cas R2) : la semaine est
envoyée à Anna et Bernd le dimanche à 18:00. Le mercredi à 07:30, la Dispo modifie seulement
la case de Bernd, ou le matériel du jour. La Schicht du jour **d'Anna disparaît aussi** :
plan, Heute, Anwesenheit, .ics. Elle ne revient qu'au prochain « Plan senden », et
`veraltet` compte bien les deux noms. C'est conforme à la lettre de la décision (« une Schicht
datée après l'envoi reste cachée jusqu'au renvoi »), mais l'effet de bord sur le chantier, un
jour en cours, mérite d'être nommé à Wilfrid. À vérifier aussi : si une écriture du MA
lui-même passe par `updateWeek` (par exemple la quantité de matériel dans
`MaterialMaBereich.jsx:475`) et réestampe `stand.am`, il cache sa propre Schicht du jour.

**M2 · Le miroir RPC `woche_bestaetigen` confirme côté serveur ce que le client cache.**
`src/modules/bestaetigung/repository.js:321-329` et `:383-384`, SQL
`20260717100001_p2_bestaetigung_rpcs.sql:262-268`. Le RPC confirme toutes les offen/pendeln
de la semaine ISO, y compris une Schicht ajoutée après l'envoi et donc invisible pour lui.
Classement : Majeur latent, **non bloquant**. L'appel n'a lieu que si `dualSchreiben()` est
vrai (`storage.js:1759-1763`, drapeau local `v2:write_to=tables` par appareil), et le KV
reste le modèle de lecture. Côté KV, `kv.wocheBestaetigen` n'écrit que les `faellige`
passées, calculées sur le monde filtré. La table `zuweisungen` peut donc dire « bestätigt »
pour une Schicht jamais vue. L'écart existait déjà pour les Schichten finies ; le hotfix y
ajoute les Schichten cachées. Le client peut partir avant 150600 sous la condition 2.

### Mineur

- **m1 · La cloche `schicht_erfasst` n'est pas filtrée par l'envoi.**
  `src/modules/durchfuehrung/repository.js:463-477`. Le seul filtre des cloches est
  `App.jsx:8882`, et il ne couvre que `schicht_zuweisung` et `schicht_aenderung`. Scénario :
  une Schicht de la semaine en cours est importée par Excel, jamais envoyée, puis la
  Kontrolle la marque `durchgefuehrt`. Le MA reçoit alors « Deine Schicht (date) · Baustelle
  wurde als durchgeführt erfasst » vers un Plan vide. C'est un écart à 558 ① (« cloche »).
  Vu en démo : « NEUE BENACHRICHTIGUNG · Schicht erfasst » au-dessus d'une semaine vide.
- **m2 · Après un update, « Wochenplan bestätigen » emporte aussi un ancien `pendeln`.**
  `wochenplanBestaetigen.js:32` (`faellige` = offen + pendeln). Mon cas R7 : une Schicht est
  en `pendeln`, une autre en `geaendert`. Le clic confirme les deux, alors que l'ordre dit
  « ce n'est que l'update ». C'est hérité de la sémantique Ganze Woche et du RPC ; à faire
  trancher par Wilfrid.
- **m3 · Mutant survivant M9.** Le filtre `ausser` (absence accordée, AUD-D06-G2-007) de
  `wochenplanListe` (`wochenplanBestaetigen.js:29`) n'est couvert par aucun banc. Une
  régression confirmerait une Schicht sur un jour d'Urlaub ou de Krank.
- **m4 · Wortlaut n°558 sans preuve au code.** `WORTLAUT-ABDECKUNG.md` : 558 est « aucune »,
  et la dette de la Campagne Zéro passe de 3 à 4. Le banc cite 558 dans le Wortlaut, mais
  aucune source ne porte « 558 ».
- **m5 · Le masquage est côté client seulement.** La RLS est inchangée : un client API lit
  `state:wa` et les semaines brutes. C'est connu et signalé par le lot, et acceptable pour
  ce hotfix.
- **m6 · TABLEAU inexact** : 2 conflits avec ma-erreichbarkeit, pas 1. Recette ci-dessous.

### Vérifié sans défaut

- **A/B** : `schichtFreigegeben` (`planSenden.js:92-95`) n'a plus d'exception. Mes mutants M5
  (exception rendue) et M6 (passé caché) sont tués. La frontière du dimanche et le jour
  passé d'une semaine envoyée sont tués (M2, M3).
- **(b)** : une semaine entièrement passée et jamais envoyée reste visible et n'est jamais
  confirmable (`selbstAntwortErlaubt`, M10 tué).
- **Clés « ohne: »** : `ohne:${k}` (ma-erreichbarkeit) ne coïncide jamais avec
  `wKey(tag,nom)`. Elle n'ouvre ni la visibilité, ni la Freigabe, et elle ne retire pas le
  MA de `offen` (R1). La casse et les espaces du nom sont normalisés (R3).
- **weltFuerMa** : fonction pure, sans mutation (R6). Elle n'est appelée que par le portail
  MA (`App.jsx:19537`). `updateWeek` écrit le monde brut (`App.jsx:2409`). La Dispo, le
  Lohn, l'Ist côté Dispo, UnbestaetigtBoard et le Plan-senden ne lisent pas ce monde :
  **rien ne disparaît côté Dispo**. Les index `wi`, `bi` et `pi` sont conservés (les cases
  deviennent `{}`, rien n'est retiré). Côté MA, ses propres heures (Stunden) ne montrent pas
  les cases cachées, et c'est voulu.
- **D** : un seul libellé (`maPlanLogik.js`, M12 tué). `gesperrt` couvre aussi l'update
  (M11 tué). Les `bestaetigt` ne sont jamais réécrites : `kv.wocheBestaetigen` n'écrit que
  `faellige`, et `aktualisiert` passe par la porte individuelle (M7 et M8 tués).
- **C** : `zwillingBlase.js` (magasin de module + localStorage). Seul `null` l'éteint (M13
  et M14 tués). App.jsx n'est touché qu'aux lignes 523 et 7110.
- **Démo sans `state:wa`** : l'employé démo ne voit rien (capture). Conforme à la
  décision ; à dire à qui fait des démos.

## Recette d'union avec ma-erreichbarkeit (`src/modules/bestaetigung/hooks.js`)

Côté imports, garder ceux de ma-erreichbarkeit
(`schichtBestaetigen, antwortProjektion, wocheNachZellenBestaetigen`) et y ajouter
`import { wochenplanListe, wochenplanBestaetigen } from "./wochenplanBestaetigen.js";`.
Dans le corps, `wochenplanListe(week, wer, …)` avec le `wer` de M3, le lot par cellule via
`wocheNachZellenBestaetigen`, et la projection unitaire par `antwortProjektion` (diff
complet : `union-hooks.diff`) :

```js
const liste = wochenplanListe(week, wer, statusMap, { ausser });
if (!liste.faellige.length && !liste.aktualisiert.length) return 0;
const n = await wochenplanBestaetigen({ liste,
  woche: (faellige) => wocheNachZellenBestaetigen({ week, maId,
    eigene: faellige.map((e) => ({ name: e.name, schichtKey: sKey(e), snap: schnappschuss(e, week.monday), maId: e.maId || null })),
    beiProjektion: (gruen, zelle) => onLegacyRef.current && onLegacyRef.current(gruen, zelle) }),
  einzeln: async (e) => {
    const { auswirkungen } = await schichtBestaetigen({ week, einsatz: e, name: e.name, status: "bestaetigt", grund: null });
    const projektion = antwortProjektion(auswirkungen, e);
    if (onLegacyRef.current && projektion) onLegacyRef.current(...projektion);
  } });
if (!n) return 0;
```

Il faut aussi, dans le même train, recaler la regex de source du banc
`hotfix-0611-schicht-sichtbarkeit.test.js:218` (`name` → `wer`).

Résultat de l'union (ESLint 0) : 354 fichiers verts sur 362. Les 8 rouges se décomposent
ainsi : 6 rouges w4 pglite **déjà rouges sur ma-erreichbarkeit seule** (tour 9 WIP),
`audit-schirm-rendu` ⑨ (conflit hérité, résolu ici côté « theirs » seulement) et la regex
ci-dessus.

## Fichiers de cette preuve

- `zz-relecture-hotfix.test.js` : mes 9 cas (R1 à R9), tous verts sur la tête et sur la
  fusion avec a1f95e4a4. R2 et R7 **démontrent** M1 et m2.
- `mut.sh` : le harnais des mutants. Les 15 expressions et leurs résultats sont dans le
  tableau ci-dessous.
- `pw.mjs`, `demo-390.png` : la passe Playwright 390 px en démo.
- `union-hooks.diff` : la recette d'union appliquée.

| Mutant | Fichier | Tués |
|---|---|---|
| M1 am ignoré | planSenden.js | 3 |
| M2 dimanche inclus | planSenden.js | 2 |
| M3 jour passé caché | planSenden.js | 1 |
| M4 abgerechnet ignoré | planSenden.js | 1 |
| M5 exception rendue | planSenden.js | 9 |
| M6 passé caché | planSenden.js | 4 |
| M7 update oublié | wochenplanBestaetigen.js | 1 |
| M8 update par lot | wochenplanBestaetigen.js | 1 |
| **M9 ausser ignoré** | wochenplanBestaetigen.js | **0 (survit)** |
| M10 passé confirmable | wochenplanBestaetigen.js | 1 |
| M11 gesperrt sur faellige seul | maPlanLogik.js | 1 |
| M12 libellé « Ansehen » | maPlanLogik.js | 2 |
| M13 Zwilling non persisté | zwillingBlase.js | 2 |
| M14 null ignoré | zwillingBlase.js | 1 |
| M15 nom d'autrui | planSenden.js | 5 |
