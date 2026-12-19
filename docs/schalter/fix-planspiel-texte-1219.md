# `fix:planspiel_texte_1219` — Planspiel: Texte der Stadt ohne Wiederholung, ohne interne Namen, „nicht gelesen“ statt „keins“ (PLANSPIEL-3, audit visuel 390, 19.12.2026)

**Clé** : `read_from["fix:planspiel_texte_1219"] = "an"` — AUS par défaut (absente). Clé client, sans migration.
Lue dans la carte `read_from` que l'hôte du Planspiel a déjà lue (`PL_APP._q.karte`) : `docs/planspiel-1215/plan/p1b-app.js` (`TEXT_FIX`),
`p4-blatt.js`, `p6-seite.js`, assemblés par leur script dans `src/modules/planspiel1215/host/planspiel.gen.js` (fichier généré).
Aucune ligne dans host/schalter.js, design.js ni dans un fichier épinglé. Fiche écrite le 19.12.2026 par K-FICHES (compte 3) :
la clé était lue par le code sans fiche (contrôle « clé lue sans registre »). Source : `docs/plan-1217/pose-m/PLANSPIEL-VISUEL-390-CORRECTIFS.md` (§ TEXTE).

**Profil** : alle Büro-Profile, die das Planspiel sehen (die Stadt in der App); nur Texte ändern sich, keine Zahlen, keine Rechte. Ein Mitarbeiter hat kein Planspiel.

## Ce que la clé ouvre (PLANSPIEL-VISUEL-390-CORRECTIFS.md, § TEXTE)
- un complément identique au titre n'est plus répété (« Arbeitsunfall · Arbeitsunfall ») ;
- les lignes en double n'apparaissent qu'une fois (Überblick, Läuft) ;
- « keins / keine » devient « nicht gelesen » (Mein Platz) ;
- noms internes dans Einstellen (« MA1 · … », « Regel 10 · … ») : le code d'un Ablauf ou d'un Signal prend son nom allemand LU
  (`lesen.ablaeufe` / `lesen.signale`) ; sans nom lu, la ligne est masquée ;
- « Hier gestellt · 449 » devient « 449 Einstellungen an diesem Element ».
Banc : `src/modules/planspiel1215/host/__tests__/visuel-1219-browser.test.js` ② ; mesure `scripts/planspiel-1219/visuel-390.mjs --fix`
(texte interne 288 → 40 vues, PLANSPIEL-VISUEL-390-ZAHLEN.md).

**Rückweg** : clé absente ou ≠ "an" → `TEXT_FIX()` rend faux, les listes et textes passent tels quels : « Clé `fix:planspiel_texte_1219`
AUS : texte des 96 vues comparées identique à la prod » (PLANSPIEL-VISUEL-390-ZAHLEN.md) — app identique. En base : rien n'est écrit
(texte seul) ; rien ne reste, rien à défaire.

## Valeurs par défaut
Aucune valeur à régler : les mots (« nicht gelesen », « Einstellungen an diesem Element ») sont fixes dans `p1b-app.js`, `p4-blatt.js`,
`p6-seite.js` (source : PLANSPIEL-VISUEL-390-CORRECTIFS.md).

Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne change aucun texte de paie ni de projet et n'en lit aucun.

**Empfehlung: an** — texte seul, mesuré (texte interne 288 → 40, AUS identique à la prod), demandé par l'audit visuel 390 ; avec le Planspiel déjà allumé.
