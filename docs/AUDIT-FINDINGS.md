# AUDIT-FINDINGS — constats, preuves, corrections

> Un constat par section. Preuve `fichier:ligne`, reproduction, cause racine,
> correction, test, validation. Les constats fermés restent ici : ils disent
> comment le défaut avait échappé, ce qui vaut souvent plus que le correctif.

---

## JOSAN-P0-002 — le Lohn ne pouvait voir AUCUN Vorschuss · VALIDÉ

**Priorité** P0 · **Clauses** n°114, n°115

> « (b) ÜBERSICHT : l'onglet Abzüge du Lohn-Managers montre désormais, au-dessus
> des coupures carburant, la liste des VORSCHÜSSE (nom, montant, date, statut) —
> les genehmigt en évidence comme « à déduire du Lohn », les beantragt comme
> « en attente ». » — n°114
>
> « L'Übersicht du Lohn-Managers (onglet Abzüge, n°114) montre chaque Vorschuss
> accordé : nom complet, date, montant, motif, décideur — ET sa FÄLLIGKEIT :
> accordé jusqu'au 15 inclus → coupé au salaire du 15 de CE mois ; accordé après
> le 15 → au 15 du mois SUIVANT. » — n°115

**Attendu** — un Vorschuss déposé apparaît chez le Lohn-Manager.
**Observé** — « VORSCHÜSSE — ÜBERSICHT & ABZUG AM 15. (0) · Keine
Vorschuss-Anträge », alors qu'un Vorschuss de 250 € BEANTRAGT existe et
s'affiche côté Mitarbeiter.

**Preuve** — `src/modules/lohn/components/LohnabzuegeTab.jsx:101` appelait
`sonstigeAntraegeRepository.liste()`. Le repository
(`src/modules/antraege/repository.js:50-211`) expose : `uebersicht`,
`antragStellen`, `antragBearbeiten`, `vorschussAbziehen`, `antragLoeschen`,
`checkinBuchen`. **`liste` n'existe pas.**

**Reproduction** — profil Mitarbeiter (Daniel Hebinger) → Anträge → Vorschuss →
250 € → « Antrag senden » (l'écran confirme `BEANTRAGT`) → basculer sur le profil
Lohnbuchhaltung → Lohn (automatisch) → Abzüge.

**Cause racine** — l'appel d'une méthode inexistante lève ; `useQuery` capture
l'erreur sans la propager ; l'écran lit `(((vq.data || {}).antraege) || [])`.
Le `|| {}` transforme **un échec dur en liste vide**. L'écran annonce donc
« aucun Vorschuss » là où il devrait annoncer « je n'ai pas pu lire ». Un écran
qui ment ainsi ne se soupçonne pas : « (0) » se lit comme une information.

**Impact métier** — aucun Vorschuss n'était jamais visible chez le Lohn, donc la
coupure au salaire du 15 (n°115) ne pouvait jamais être exécutée. Le circuit
était mort-né, et invisible.

**Correction** — `LohnabzuegeTab.jsx:101` appelle `uebersicht()`.

**Test** — `src/__tests__/interaktion.repository-methodes.test.js` : lit les
sources et exige que chaque `xxxRepository.methode()` appelée existe réellement.
Structurel — il attrapera tout renommage ou faute de frappe à venir, pas
seulement celui-ci.

**Validation** — VORSCHÜSSE **(2)** avec le tableau complet du n°115
(nom · montant · beantragt am · genehmigt am · **ABZUG FÄLLIG (15.)** · motif ·
décideur · statut). Vu en moins de 2 s. Console vierge. 2925 tests verts.

**Risque résiduel** — le motif `|| {}` qui masque les erreurs de requête existe
ailleurs. À traiter comme sujet transversal.

---

## JOSAN-P1-004 — trois écrans n'attendaient que le balayage des 15 s · VALIDÉ

**Priorité** P1 · **Clauses** n°39, n°96, n°110, n°114

> « une modification dans un module se reflète immédiatement dans tous les
> modules concernés, sans double saisie et sans rechargement manuel » — n°39

**Observé** — trois requêtes portaient une racine de clé qu'**aucune**
invalidation ne visait.

**Preuve**

| Racine lue | Fichier | Invalidée par |
|---|---|---|
| `["sonstige","lohn"]` | `LohnabzuegeTab.jsx:101` | personne (le domaine invalide `sonstige_antraege`) |
| `["antraege","lohn"]` | `LohnBereich.jsx:133` | personne |
| `["ma-warnung","fuelreq"]` | `App.jsx:5098` | personne |

**Cause racine** — TanStack Query invalide par **préfixe**. `sonstige_antraege`
n'est pas le préfixe de `sonstige` : deux racines distinctes ne se rencontrent
jamais. Asymétrie révélatrice : `LohnabzuegeTab.jsx:124` invalidait bien
`["sonstige"]` après **sa propre** action — l'onglet se rafraîchissait après
lui-même, jamais après autrui.

**Nuance, mesurée et non supposée** — `App.jsx:605` lance un
`queryClient.invalidateQueries()` **sans clé** toutes les 15 secondes et à chaque
événement temps réel. Rien n'était donc éternellement périmé. Mais ce balayage
aveugle est un **filet**, pas le mécanisme : le n°39 dit « immédiatement », et
attendre quinze secondes pour voir une avance à déduire n'est pas immédiat.
Le n°110 est plus sensible encore — le gros Warnung « ne s'éteint que quand le
LN est bearbeitet », pas quinze secondes après.

**Correction**
- `LohnabzuegeTab.jsx:101,124` → racine `sonstige_antraege` (lecture et invalidation)
- `App.jsx:632` → `setAntraege` invalide `["antraege"]` (seul écrivain de `state:antraege`, qui n'a pas de repository)
- `App.jsx:5098` → `["kraftstoff","ma-warnung"]`, pour hériter des invalidations du domaine qu'il lit

**Test** — `src/__tests__/interaktion.invalidation-clefs.test.js` : toute racine
interrogée doit avoir une invalidation ciblée.

**Validation** — Vorschuss visible en moins de 2 s. 2925 tests verts.

---

## JOSAN-P1-001 — les pastilles de statut mentaient · VALIDÉ (commit `dc1d875`)

**Clause** n°116 · **Preuve** `App.jsx:1491` (avant correction)

La mosaïque indexait ses libellés sur la **classe CSS** de la carte, pas sur le
statut : `{g:"Erfolg", b:"Geplant", a:"Problem", r:"Kritisch", x:"Offen"}`.
Trois de ces mots ne figurent dans aucun catalogue. Et `Storniert` tombait sur la
classe `x`, libellée **« Offen »** — un chantier annulé s'affichait « Offen ».

Constaté sur **Homburg (Saar)**, annulé dans les données de démo depuis toujours.
Les compteurs l'excluaient correctement : l'affichage contredisait son propre
compteur.

**Correction** — table des libellés dans `lib/woche.js`, collée au catalogue
`STATUS`. Un Kasten sans statut n'affiche plus rien.
**Test** — `interaktion.status-pastille.test.js` (7 tests).

---

## JOSAN-P1-002 — écrasement silencieux entre navigateurs · VALIDÉ (`dc1d875`)

**Preuve** `supabase.js:32` (avant) — `upsert` inconditionnel.

Chaque écriture est un cycle lire-modifier-écrire sur `app_state`. La file
`sSeriell` ne protège qu'un onglet ; entre deux navigateurs, le premier écrivain
disparaissait sans bruit.

**Correction** — compare-and-swap par version, la reprise rejouant la **mutation
entière** (rejouer la seule écriture réappliquerait l'état périmé).
Rétrocompatible : sans la colonne, repli sur l'ancien `upsert`.
**Test** — `interaktion.kollision-cas.test.js` (6 tests, dont un qui reproduit le défaut).
**Reste à faire** — appliquer `supabase/migrations/20260806000000_app_state_version_cas.sql`.

---

## JOSAN-P1-003 — solde de congés négatif inventé · VALIDÉ (`dc1d875`)

**Clause** n°64 · **Preuve** `verwaltung/logic.js:329` (avant) ·
`VerwaltungBereich.jsx:583`

Le droit dérivé du contrat (Vollzeit 24 / Teilzeit 12) n'existait qu'en
**pré-remplissage du formulaire**. Le solde affiché comptait l'Anspruch pour 0.
Séquence réelle : contrat Vollzeit + 5 jours approuvés → « Anspruch : — ·
Rest : −5 » au lieu de 24 et 19.

**Correction** — le droit du contrat compte dans le solde ; l'écran distingue le
dérivé (« du contrat ») du saisi ; une saisie manuelle garde le dernier mot,
y compris un `0` explicite.
**Test** — `interaktion.urlaub-anspruch.test.js` (11 tests).

---

## JOSAN-P0-001 — l'autorisation `app_state` · BLOQUÉ EXTERNE

**Priorité** P0 · **Preuve** `src/supabase.js:20-60` · aucune policy `app_state`
dans `supabase/migrations/`.

Toute l'app lit et écrit **une seule table** avec la **clé publiable**. Les
cloisons entre profils sont posées dans l'écran (`roles.js`), et elles tiennent
parfaitement **à l'écran** — vérifié sur les 12 profils. La question ouverte est
celle de la porte arrière : un compte parlant directement à la base obtient-il
les données ?

**Pourquoi bloqué** — la réponse est dans la base, pas dans le dépôt. Une sonde
depuis la console exigerait `import('/src/supabase.js')`, interdit (seconde
instance de module → écriture dans le vrai KV). Le classificateur l'a d'ailleurs
refusée, à juste titre.

**Ce qui est fourni** — `docs/CONTROLE-AUTORISATION.md` : trois requêtes en
lecture seule à coller dans le SQL Editor, la grille de lecture de chaque
résultat, et les deux remèdes selon le verdict.

---

## Sujet transversal ouvert — le motif `|| {}` qui masque les pannes

Découvert par JOSAN-P0-002 : `(((vq.data || {}).antraege) || [])` a transformé
une requête en échec en liste vide crédible. À recenser partout où une lecture
de cache retombe silencieusement sur une valeur par défaut : ce sont autant
d'écrans capables d'annoncer « rien » au lieu de « je n'ai pas pu lire ».
