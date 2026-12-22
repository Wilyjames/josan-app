# planspiel:ville_module_ln_geld_1222

**Clé** : `read_from["planspiel:ville_module_ln_geld_1222"]` = "an". Livrée AUS. Client seulement : aucune migration, aucune écriture, aucune fonction serveur neuve, aucun droit élargi.
**Profil** : tout profil qui ouvre le Planspiel (concept:planspiel_1215 AN). Un module ne se lit que si le profil a déjà son écran dans l'app (`ansichtenVon`) ; sinon aucune lecture ne part.
**Rückweg** : clé absente, illisible ou ≠ "an" → rien n'est chargé, la ville d'hier. SQL : `update public.app_config set value = value - 'planspiel:ville_module_ln_geld_1222' where key = 'read_from';`

**Ce que la clé fait** : dans la ville d'aujourd'hui, chaque bâtiment dit ce que le Zwilling fait dans ses modules (concept V1, chapitre 6 ; ligne de recette 9.1), sur les vraies lectures de l'app :
- LN-Management : Leistungsnachweise, LN-Postfach ;
- Projektmanager : Projekte, Projektierung ; Einsatzleitung : Anschläge ;
- Teamleiter : Abläufe contre leur modèle, Ketten, Koordination, Aufgaben, Tagesbericht ;
- Kraftstoff : Kraftstoff ; Statistiker : Kosten-Zuordnung, Kosten je Baustelle, Wirtschaftlichkeit, Defizite, Monat, Quartal ; Geschäftsführung : Bilanz ;
- Bahnhof 6 « Freigegeben » (la Lohnbuchhaltung reste dehors, sans intérieur) : Lohn et Monatsabschluss, **l'avancement seulement** (des nombres et une date : aucun montant, aucune personne).

**Règles** : celles des écrans, appelées et non recopiées (`src/modules/zwillingRegler/verhalten/*`). Quatre règles du chapitre 6 n'étaient pas codées, elles sont dans `regeln.js` : Ablauf contre modèle, chaînes ouvertes, Anschläge non lus à la prochaine Schicht, ce qui retient la clôture et la date prévue.
**Non lu** = « nicht gelesen », jamais 0. Une lecture sert à plusieurs modules pendant une minute, et se refait quand la ville relit.
**Droits** : montants du Kraftstoff pour le seul profil Kraftstoff (décision Z1 du 13.12) ; noms selon le droit de les voir ; AU manquantes : seulement le nombre agrégé par le serveur (profil Lohn), sinon « nicht gelesen ».

**Fichiers** : `src/modules/planspiel1215/host/plan1222/ville-module-ln-geld/{quellen,regeln,module,teil}.js`, `host/plan1222/compte4/lots/ville-module-ln-geld.js`. Affichage commun : `host/plan1222/ville-module/` (K3). Générés : `fichenIndex.json`, `schalterManifest.json`.
**Bancs** : `ville-module-ln-geld/__tests__/` (UTC et Europe/Berlin).
**Valeurs par défaut posées** : Projektierung lit les 12 dossiers les plus récents ; LN attendus sur six semaines ; Bilanz sur la dernière semaine finie (celle qui court n'a pas encore sa seconde photo).

## Pose — Empfehlung

**Empfehlung: an.**
