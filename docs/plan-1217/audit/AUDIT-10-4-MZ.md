# AUDIT 10.4 — suite côté V2-MZ (zone `src/modules/v2/ansicht/mz/**`)

Fenêtre V2-MZ, 18.12.2026 ~23:00 UTC. Branche `reprise/v2-mz-audit104-1218`, depuis `reprise/v2-mz-lotc-1218` @ `48b34b50f5` (Lot C entier).
Rapport de départ : `docs/plan-1217/audit/AUDIT-10-4.md` (compte 2, `reprise/c2-audit-10-4-1219` @ `f66f78b5fa`).

## Clé
Une seule : **`concept:v2_audit_10_4_1219`** (celle de l'audit : même chose, pas de deuxième clé). `audit104/schalter.js`,
`audit104/erster.js`, `audit104/zielPur.js` et la fiche `docs/schalter/concept-v2-audit-10-4-1219.md` sont apportés **à l'octet**
depuis `f66f78b5fa` (banc : égalité vérifiée). Un seul calcul pour la ligne §10.2 : `ersterSchirm` du voisin.
AUS : l'écran d'hier, à l'identique (constats AUS gardés dans le banc).

## Constats dans mes fichiers

| # | Vrai ? | Banc rouge d'abord | Correctif (clé AN) |
|---|---|---|---|
| E-3 ligne §10.2 sans Schritte/Aufträge | **vrai** (un Schritt + un Auftrag ouverts → « Heute keine eigenen Schritte oder Aufträge offen ») | rouge | `mz/audit104.js` `mzErster` → `ersterSchirm` ; `V2MeinZwilling.jsx` l.125 : `mzLibell` reçoit le compte réuni et la complétude réunie (étapes/ordres non lus → « Eigene Aufgaben noch nicht vollständig geprüft », jamais « keine ») |
| E-4 « Wo werde ich gebraucht? » → « Im Blick » | **vrai** (`m.imBlick.length ? "v2.mz.blick"`) | rouge (par l'écran, E-3) | `V2MeinZwilling.jsx` l.126 : la cible est `ersterSchirm.gebraucht` (première liste où le profil agit, sinon la liste commune ; jamais `v2.mz.blick`) |
| E-5 « Besetzung bestätigen » | **vrai** : le cas « zu bestätigen » demande de relancer la réponse, pas de confirmer soi-même | rouge | `mz/modell.js` l.145/148 : « Bestätigung nachfassen », résultat « Antwort des Teams eingeholt » ; `mz/modulWeg.js` l.21 : même module « Bestätigungen » (vue `unbest`, le cas suit par `?v2fall=`) |
| E-7 nuit / unités | **en partie hors zone** : ma part (le cas transmis, `?v2fall=` + semaine) existe ; sélectionner la nuit / les unités revient aux modules Unterkunft et Material (zone C) | — | rien ici ; listé |
| E-8 Vertretung non lue sans réessayer | **vrai** (`host.jsx` lisait une fois ; aucun bouton) | rouge | `host.jsx` : `runde`, relecture de la source ; `V2MeinZwilling.jsx` l.178 : « Erneut prüfen » à côté de « Vertretung: nicht gelesen. » (seulement s'il y a une source à relire) ; les autres « Erneut prüfen » de l'écran relisent aussi |

Montage : lignes existantes complétées dans `V2MeinZwilling.jsx`, `host.jsx`, `modell.js`, `modulWeg.js` (0 ligne ajoutée) ;
`mz/audit104.js` neuf et pur. Banc : `src/modules/v2/ansicht/mz/__tests__/mz-audit104-1218.test.jsx` (15, UTC + Berlin).

## Le voisin `audit104/` et le Lot C — doublons et contradictions
1. **Doublon** si `HeuteZuerst` est monté au-dessus de V2-MZ : « Deine Rolle heute », « Heute in Vertretung » et la ligne §10.2
   (phrase + liste commune + bouton) apparaissent DEUX fois. **Un seul : celle de V2-MZ** (le système des libellés 10.2, monté,
   même rendu sur tous les écrans) — désormais calculée par leur `ersterSchirm`. `HeuteZuerst` ne devrait garder que ce qui
   manque à V2-MZ : l'objectif du jour (E-1) et les trois en tête sur toutes les sources (E-2).
2. **Contradiction** : `HeuteZuerst` dit « N eigene Schritte heute offen » même quand une source n'est pas lue ; le concept 10.2
   (l. 768) demande alors « Eigene Aufgaben noch nicht vollständig geprüft » — c'est ce que fait la ligne de V2-MZ.
3. **Contradiction avec le Lot C·E (E1-396)** : `mitAudit104` reçoit `useVerdikte: useV2Verdikte` sans l'option `heuteWoche` ;
   monté ainsi, ses trois en tête reprendraient sous « heute » les verdicts de la semaine affichée au Wochenplan. À injecter :
   `useVerdikte: (f, o) => useV2Verdikte(f, { ...o, heuteWoche: warumAn() })`.
4. Lot C·B (le module garde le cas) : pas de conflit, les points de `HeuteZuerst` n'ouvrent aucun module.
5. **Gardes de leur banc** (`audit-10-4.test.jsx`) qui tombent à la pose avec V2-MZ : « aucun fichier n'importe audit104 »
   (`mz/audit104.js` l'importe) et « mz/** identique à la base » (le Lot C touche déjà `mz/**`). À adapter dans leur fichier.
6. Paie : `f66f78b5fa` n'importe plus `koordination/logic.js` hors banc (`zielPur.js` n'importe rien) ; essai de fusion
   `1fcd6827a7` + `f66f78b5fa` : `keine-paie.test.js` 203/203, `mz-1218` 29/29, `mz-audit104-1218` 15/15.

## Ajout — audit QUELLEN « nicht gelesen ≠ 0 » (`reprise/quellen-null-1218` @ `1de5665410`, NULL-STATT-0-TRIAGE.md n° 3)
- **Vrai** : sans source lue (données réelles allumées, aucun Wochenplan ouvert), « Mein Zwilling » disait
  « Keine eigene Aufgabe offen · Geprüft: 0 Einsätze dieser Woche für kein Profil. » et « Meine Aufgaben heute 0 ».
- C'est la ligne « Zéro réel » du §10.4 (préciser le périmètre) : même clé `concept:v2_audit_10_4_1219`.
- AN (`mz/audit104.js` `nullStatt0`, `mz/modell.js` l.217/219/224 et `V2MeinZwilling.jsx` l.152 complétées) : non lu →
  « Meine Aufgaben heute · nicht gelesen », « Eigene Aufgaben nicht gelesen · Noch kein Wochenplan geöffnet: keine Einsätze
  geprüft. », plus de « 0 » ; profil inconnu → « Profil nicht gelesen » ; le vrai 0 (source lue, rien à faire) reste.
  AUS : rendu identique à l'octet (banc). Banc : `mz-audit104-1218.test.jsx` (20).

## Ajout — E-7 (ordre de la coordination, TERRAIN surchargé ; TERRAIN prévenu, « pas de conflit »)
- Le jour du cas voyage dans l'adresse : `mz/modulWeg.js` pose `?v2tag=<jour ISO>` à côté de `?v2fall=` (clé AN) ;
  `warum/kachelWeg.js` le garde dans le chemin du module (seulement avec un cas). Lecteur pur : `mz/fallOrt.js`.
- Unterkunft : `unterkunft/components/FallNacht.jsx` — la ou les maisons de la Baustelle du cas, les lits occupés ce jour-là
  (`belegungAm`, la règle du module), « Haus öffnen » par la porte existante `oeffneHaus`. Hôte `UnterkunftBereich.jsx`
  (l.12, l.290 complétées).
- Material : `material/components/FallEinheiten.jsx` — les positions prévues pour la Baustelle ce jour-là (`materialVerlauf`),
  « Wochenplanung öffnen ». Hôte `MaterialModulKopf.jsx` (ligne d'import et ligne `return` complétées).
- Pourquoi dans les modules : `material/logic.js` importe `lib/lohn.js` et `lib/woche.js` — interdit depuis v2 (keine-paie).
- Garde `zeit.test.js` V2_HOSTS : +2 hôtes (`FallNacht.jsx`, `FallEinheiten.jsx` → `ansicht/mz/fallOrt.js`). App.jsx intouché.
- Banc : `src/modules/v2/ansicht/mz/__tests__/mz-e7-1218.test.jsx` (12, UTC + Berlin) ; AUS : pas de v2tag, rien rendu.
