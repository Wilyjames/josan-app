PRÊT · eingang, stunde, L13 Kommunikation, page (Gefährdet) · c2/direkt-stunde-1223 @ 96abf31661f · égalité 6/6 (trois écarts voulus) · eingang 0,17 s, stunde 0,45 s (Node, monde inventé)

## Troisième lot (23.12., ordre de COORD2 de 03:07)

1. **« Nachgewiesen »**. Si la chaîne a une mesure, elle parle. Sinon la gare prend les LN acceptés de l'écran LN (`LNGELD` de K2, besoin facultatif). Sans `LNGELD`, elle écrit « geschätzt » et n'annonce aucun manque.
2. **Nouvel An**. « 225 Std. warten, noch nichts angenommen. » à 00:30 et à 12:00, au lieu de « 303,8 Std. fehlen » et « nicht gelesen ». « Durchgeführt » et « Freigegeben » avaient le même défaut ce jour-là : elles disent « 225 Std. warten, noch nicht erfasst. »
3. **Semaine sans feuille**. Chaque gare dit « Für KW 1 ist noch kein Wochenplan angelegt. », avec de vrais 0. Une semaine dont la lecture a échoué reste « nicht gelesen ».
4. **Page** (`seite/`). « Gefährdet » : la règle `bis > jetzt` y était déjà ; j'ai retiré l'ancien nombre montré avant le calcul (« läuft … » à la place) et le repli sur l'ancienne règle (« nicht gelesen »). `legende-mehr.js` : Gefährdet, Offen, Geschätzt. `d1-fenster.js` : « (geschätzt) » à côté du nombre ; une case sans valeur mais sans panne montre « – ».

| Instant joué (réunion h96 f0f9ce72ec4 + ce lot, monde inventé) | Avant | Maintenant |
|---|---|---|
| 23.12., 02:00, clé `fix:kette_ln_schirm_1223` AUS | 142,5 h, sans dire « geschätzt » | 90 h, comme `LNGELD` |
| même instant, clé AN | 90 h | 90 h |
| 01.01.2027, 00:30 et 12:00 | fausse perte, fausse panne | les heures attendent |
| 06.01.2027, feuille retirée | « nicht gelesen (Wochenplan) » | « noch kein Wochenplan angelegt » |

Les 67,5 h de K9 viennent d'un autre instant ; je n'ai pas rejoué son épreuve.

**Contrôlé** : planspielFassung 67/67 en UTC et à Berlin ; sur la réunion h96, 579/580, le rouge est celui de la paie dans `bau` (fiche C2-ROUGES-SUITE). Page construite avec le muster : 1440 et 390, 0 erreur ; `pruefen.mjs` partie 2 aux deux tailles et partie 5 à 1440, 0 trouvaille ; une Schicht de 16 h rendue passée fait descendre « Gefährdet » de 103,5 à 87,5.
**Suite large** (1 390 fichiers, UTC et Berlin, jouée sur b3efdd8870a, pas rejouée sur 96abf31661f qui ne change que `stunde`, son test et son banc) : 9 rouges, tous déjà sur 58cb887ae24. À Berlin, 2 de plus une seule fois (fichier temporaire disparu, délai) ; seuls, ils passent.
**À savoir** : `stunde` n'importe plus `lib/lohn.js` mais `lib/schichtKern.js`, comme `zahlen` ; sinon `rechte.test.js` aurait eu un deuxième rouge.
**Pas prouvé** : la page avec les vraies données du direct ; un vrai téléphone. **Vu, pas corrigé** : le lundi matin, avant la fin de la première Schicht, la ligne de la semaine en cours dit « nicht gelesen » alors que rien n'est encore échu.

## Deuxième lot (23.12., ordre de COORD2 de 02:12)

**À poser par COORD2 : une migration**, `20261223030000_v2_erinnerungen_zurueckgezogen_1223.sql` (inverse dans `supabase/rollback/`). Lecture seule, direction seule, un jour et un nombre. L'app appelle cette fonction depuis le 21.12., mais elle n'existait dans aucune branche. Sans elle, la maison Kommunikation dit « Zurückgezogene Erinnerungen : nicht gelesen ». Essayée sur l'arbre entier des migrations (PGlite), pose ×2 et inverse ×2 ; ni staging ni prod.

**Corrections de K9**
- Schicht annulée : elle ne compte plus dans les gares ni dans les conditions (son point 2, pour `stunde`).
- Bestätigt : 397,5 h au lieu de 360, compté par personne ; même nombre que `ZAHLEN.werte['bestaetigt.stunden']` de K9. La page lit déjà ce nombre dans le Teil (`b2-werte.js`, `g3erl`) : rien à y changer.
- Gefährdet : calculé dans la page ; fait, voir le troisième lot.

**L13 Kommunikation** (dans la lecture commune des maisons, donc aussi dans la ville de l'app)
- Tausch terminé : visible quatre semaines dans la dernière pièce, avec ses dates.
- Relances retirées : une ligne par jour, sept jours, « 3 Erinnerungen zurückgezogen », jamais à qui.
- Fils et tâches : déjà comptés sans texte de message. Une tâche garde son titre, comme avant.
- Pour la fenêtre du Teil `bau` (c2/direkt-bau-1223 @ 42ed26e282c) : ajouter `notifications` et `uhr` à `tabellen`, sinon la maison ne se relit ni quand une relance est retirée ni à minuit.

**Contrôlé** : tests planspielFassung et maisons 1308/1308 en UTC ; planspielFassung et domaines 554/554 à Berlin. Dans planspiel1215, deux rouges restent (`wenn-eins-hand-1222`, `inventar`), les mêmes sur 58cb887ae24. `stunde` ne s'arrête plus si `profil` ou `motoren` manque (`gern`).
**Pas prouvé** : FILES, PROFIL15 et MOTTEIL2 réels (à rejouer sur la réunion).

## Premier lot

- **Socle** : contient c2/direkt-lauf-1223 @ 543ad47001c ; les deux Teile suivent aussi `uhr`.
- **Égalité** : `scripts/planspiel-direkt-1223/gleich-stunde.mjs` (même minute gelée) : EIN, KATALOG, VORSCHLAG, HEUTEROT, ZIELE, STUNDEOUT. Les autres dates jouées : lundi 28.12. et 01.01.2027 (eingang égal ; stunde contrôlé seul, l'origine ne tourne que dans la KW 52). 35 tests verts dans planspielFassung (9 à moi), UTC et Berlin.
- **Noms** : `eingang` demande AS (Teil `appstand`). `stunde` livre STUNDEOUT, pas STUNDE : STUNDE vient déjà de `graph`.
- **Banc** : FILES, PROFIL15 et MOTTEIL2 n'étaient pas livrés ; il prend les cas de la Chefin par l'app et des valeurs inventées pour les deux autres.

Écarts voulus avec `f/stunde.js` :
1. Les semaines suivent K.montag (4 avant, 2 après). L'origine les écrit en dur et dit « Noch kein Wochenplan » pour les deux suivantes même quand un plan existe ; le Teil montre alors leurs heures, sans perte ni Engpass.
2. `WSTAND`, lu par l'origine, n'est fabriqué par aucun des 56 scripts : le Teil calcule ces semaines lui-même (`standBauen`).
3. L'Engpass vient des données (l'origine écrivait « g3 · Bestätigt »).
4. Le lundi, l'état commun montre la semaine d'avant (décision du 14.12.) : chaque gare commence alors par « KW 52: ».
5. Une condition dont les cas ne sont pas lus dit « nicht gelesen (Offene Fälle) ».

Réserve R3 (dates, semaines, noms, numéros en dur dans `direkt/`), faite le 23.12. à 01:53 par recherche de texte : rien dans c2/direkt-einstellen-1223 @ 6de5892ba71, c2/direkt-lauf-1223 @ 543ad47001c, c2/direkt-sakra-1223 @ 1acdb16a1c4. À refaire quand les autres Teile arrivent.
