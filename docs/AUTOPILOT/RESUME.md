# CAPSULE — reprise immediate

phase : P1 (TESTS 1..100)
cursor : **TEST 23 — TEAM VOM VORTAG** — OUVERT, mi-mesure
nextN : n189
branche : v2-socle
dernier defaut clos : n188 (TEST 22)

## Ce qui est deja mesure a l'ecran (production, 16.08)

Semaine KW 34 `17.08-23.08.26`, bloc `P-TEST17-STORNO`.
Mercredi 19.08 = **Storniert**, il porte 2 personnes :
`T4-MA-STORNO` (74mhuf0) et `T14-MA-B` (3r9br6e).

Jeudi 20.08 active, clic **« 👥 Team vom Vortag »** :

    toast : "✓ Team vom Vortag übernommen (2)"
    plan  : Do:T4-MA-STORNO + Do:T14-MA-B  (verifie dans plan:week)
    lignes: "Σ 7:30 H/W" x2 · "🕒 22:30 h geplant · Lohn ≈ 333,75 €"

Donc l'equipe d'une journee ANNULEE est reprise. Le nombre est annonce.

## La piste, PAS ENCORE PROUVEE A L'ECRAN

Lecture de code (indice, jamais un verdict — EVIDENCE) :

  `src/legacy/App.jsx:2518` appelle
  `teamVomVortagAnwenden(..., {darfName:(n,fn)=>tuerFuerName(n,dd,fn).erlaubt})`

  La porte `darfEingeplantWerden` (`src/modules/einsatzsteuerung/logic.js:310`)
  retourne `{ erlaubt, gruende:[{code,text,von,bis}] }` — le motif EXISTE,
  date et complet (Krank / Urlaub genehmigt / in Schulung / nicht verfuegbar).

  L'appelant ne lit que `.erlaubt`. `teamVomVortagAnwenden` remplit alors la
  fonction, laisse le nom vide, et n'ajoute rien a `namen`. Le toast final
  annonce le nombre de REPRIS — **jamais qui a ete ecarte, ni pourquoi**.

  Clause du TEST 23 visee : « rien n'est repris en silence ». Le silence porte
  ici sur l'ECARTE. Famille (ii) — une valeur que personne ne lit.
  Doctrine deja ecrite dans le projet : « un refus exige son motif » (09.08).

## Le montage qui reste a faire (c'est le seul blocage)

Il faut quelqu'un PLANIFIE la veille et BLOQUE le jour cible. Aucune donnee
existante ne le permet : T14-MA-C est malade 17→21 (lun→ven, pas de jour
source libre avant), T14-MA-B en Urlaub 24→28 (idem en KW 35).

Deux voies tentees, toutes deux refusees par le classificateur de securite
(le contrat en fait une RESERVE, jamais un contournement) :
  · ecrire `state:verf` par `window.storage.set` ;
  · piloter le profil MA par `javascript_tool`.

**Voie propre restante, a jouer aux outils natifs du navigateur**
(`read_page` / `find` / `computer`, PAS `javascript_tool`) :
  1. menu ☰ → groupe « Mitarbeiter-Ansicht » → `T4-MA-STORNO`
     (deja ouvert : onglets Plan · Stunden · Chat · Material · Antraege · Profil)
  2. onglet **Profil** → Verfuegbarkeit → **vendredi 21.08 = nicht verfuegbar**
  3. retour Disposition, KW 34, activer le **vendredi 21.08**
  4. clic « 👥 Team vom Vortag » → attendu : 1 repris, et l'ecran doit NOMMER
     l'ecarte avec son motif. S'il se tait -> defaut n189.
  5. P5 : remettre « verfuegbar », rejouer, comparer. Puis RESTAURER (I3).

## Point laisse ouvert, honnetement (P4)

Reprendre l'equipe d'un jour ANNULE : defendable comme raccourci de saisie
(on reprend ce qui etait PREVU, pas ce qui a eu lieu). `letzterTagMitTeam`
ne lit jamais le statut. **Non etabli** comme defaut sans le Wortlaut —
ne pas trancher seul, ne pas l'ecrire comme prouve.

## P-* a nettoyer en fin de campagne

`P-TEST17-STORNO` (KW 34) · `P-TEST17-MATERIAL` · `P-TEST22-JAHRESWECHSEL`
+ semaine `KW 53 · 28.12-03.01.27` · Fuehrerschein `P-TEST17-FS-0001` sur
`T4-MA-STORNO` · attribution `DA-AB 1100 → T4-MA-STORNO` · **jeudi 20.08 de
`P-TEST17-STORNO`, cree par la reprise mesuree ci-dessus**.
