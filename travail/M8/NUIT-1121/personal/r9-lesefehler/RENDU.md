# R9 local — `verwaltung:lesefehler_nicht_planbar` : ÉCHEC à la base (clé inerte) ; correctif proposé en lot

**En tête : ce lot passe SEUL, hors train, et exige le OUI de M3** (sous « ein », le verdict atteint les appelants Lohn de `maPlanbar`).

## 1. Ce que la clé change, pour qui (fiche + code)
- Valeur d'allumage : **« ein »** (leseFehlerUrteil.js:39). « an » = éteinte.
- Promesse : quand la lecture de `state:verwaltung` tombe, `maPlanbar` rend « nicht planbar » pour TOUT le monde, motif « Verwaltung (Prüfung nicht möglich) », au lieu de juger un dossier vide (= tout le monde planbar sous le régime par défaut).
- Qui le voit : tout profil qui lit un verdict de planification — Personal › Dokumente & Befähigungen (« WER IST NICHT PLANBAR »), cellules du Wochenplan, Einsatzsteuerung, Lohn (sammelfreigabe, Lohnsperre). Le Mitarbeiter ne voit rien de neuf.

## 2. Résultat à la base 5e218490a6 : ÉCHEC — la clé ne fait rien
`useVerwaltung` pose le drapeau par `q.isError` ; `uebersicht()` lit par `sGet`, qui ne lève jamais. Lecture tombée → `q.isError` reste faux → drapeau faux. Navigateur (build de la base, PGlite, lecture de `state:verwaltung` répondue 503, clé « ein ») : « WER IST NICHT PLANBAR (0) — Alle Mitarbeiter sind planbar », à 1280 et à 390, clair et sombre. Captures `basis-ein-*.png`. Banc : `vw17-lesung-gefallen-erreicht-den-hook-nicht.test.js`, EXIT=1 à la base (1 rouge / 4).

## 3. Correctif (branche `m8/nuit-vw17-lesefehler-inert-1121`, tête `f39431c759a1796ead63b467ad3bf9e6da7bb967`, arbre `f1e46ed88aa8d1e45a0959c01cca5a6cf3e5e4a8`, base 5e218490a6)
- Fichiers : `src/modules/verwaltung/leseFehlerUrteil.js` (74 → 78 l. : `verwaltungLesefehlerVerdeckt()` lit AUSSI `leseFehlerFuer("state:verwaltung")`, l'interrupteur d'abord), `docs/schalter/verwaltung-lesefehler-nicht-planbar.md` (Nachtrag), le banc. `hooks.js` et `logic.js` inchangés (leurs lignes citées ne bougent pas).
- Rouge avant : EXIT=1 (`expect(u.planbar).toBe(false)` reçoit true). Vert après : EXIT=0, 12/12 avec le banc d'origine. Voisins : `src/modules/verwaltung` + `droits-fuites` + `m2-audit-verwaltung` + lohn/sammelfreigabe → EXIT=0, 151 fichiers, 1812 verts, 20 sautés.
- **Variante CODÉE : A, fail-closed total** — toute lecture tombée de `state:verwaltung` ferme, même servie depuis le miroir (hors ligne compris). C'est ce que dit la fiche.
- **Variante B, NON codée** (à choisir par M6/M2) : fermer seulement si la lecture est tombée ET que le miroir est vide ou plus vieux que N minutes. Elle demande de lire l'âge du miroir (`spiegelstand:`) depuis storage.js : un export de plus, et un paramètre N à trancher. Si B est retenue, je la code sur cette branche.
- Retour de la lecture : le registre se vide à la première lecture réussie (`leseFehlerFrei`), le verdict rouvre (banc, cas 3).

## 4. R9 du correctif (build local, PGlite boot-bank, Chromium, compte master ; rien hors 127.0.0.1 : 0 requête étrangère)
| état | lecture | 1280 clair / sombre | 390 clair / sombre | requêtes (total / dont state:verwaltung), 1er → 2e passage |
|---|---|---|---|---|
| AUS (clé absente) | tombée (503) | 0 gesperrt, « Alle Mitarbeiter sind planbar » | idem | 1280 : 139/10 → 143/11 ; 390 : 108/19 → 134/39 |
| AN (« ein ») | tombée (503) | 5 gesperrt, « 🔒 Verwaltung (Prüfung nicht möglich) » | idem | 1280 : 138/10 → 142/11 ; 390 : 108/19 → 134/39 |
| AN (« ein ») | saine | 0 gesperrt, pas de bandeau | idem | — |
| « an » (mauvaise valeur) | tombée | comme AUS (premier passage du harnais) | idem | — |
- Texte allemand : « gesperrt », « 🔒 Verwaltung (Prüfung nicht möglich) » ; bandeau « Quelle fehlt — Verwaltung — die Daten konnten nicht gelesen werden. Angezeigtes kann unvollständig sein. » (présent AUS comme AN : il existait déjà).
- 390 px : défilement horizontal 0 ; aucun bouton de l'écran sous 44 px ; rien de coupé (captures).
- Droits : la clé n'ouvre aucun écran ni aucune donnée ; elle ne fait que FERMER un verdict. Un profil sans le droit ne voit rien de plus.
- Geste fait 2 fois (quitter l'écran, revenir) : même compte (5), même texte, rien de doublé.
- Requêtes : AUS = AN à ±1 près ; aucune requête de plus.
- Hérité, AUS comme AN : sous lecture tombée, l'écran reste en squelette ~11 s à 1280 avant de se peindre. (Les 30 s mesurés à 390 viennent de mon harnais — un clic d'attente sur le menu — pas de l'app.)
- Limites du harnais : read_from = celui du monde de banc (`verwaltung: kv`), pas la carte de prod entière (le monde boot-bank n'est semé que pour cela) ; un seul profil (master) ; les noms des captures sont ceux, inventés, de `demoData`.

## 5. Captures (16, échelle 1, 50–94 Ko)
`aus-…`, `an-…`, `basis-ein-…` (base non corrigée + « ein »), `an-gesund-…` (« ein », lecture saine) × `1280-hell`, `1280-dunkel`, `390-hell`, `390-dunkel`.

## 6. Avis
- Ne pas allumer en prod sur la base : sans effet.
- Avec le correctif : PASS technique du R9 ; l'allumage reste une décision d'exploitation (variante A ou B) + OUI de M3 (Lohn).
