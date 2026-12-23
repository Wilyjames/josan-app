# planspiel:fahrt_analyse_1222 — Planspiel: passen die Vorschläge für gemeinsame Fahrten noch? (Konzept V2, R58; C2-KONZEPT-RESTE P12, 22.12.2026)

**Clé** : `read_from["planspiel:fahrt_analyse_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration. Lue par `src/modules/planspiel1215/host/fahrtAnalyseOrt1222.js`, branchée par `host/pied1221/fahrtAnalyse.js`.

**Profil** : qui ouvre l'écran Fahrgemeinschaft. Sans ce droit, rien n'est lu ni montré.

**Rückweg** : clé absente, illisible ou ≠ « an » → aucune section, le morceau n'est jamais chargé, aucune lecture de plus : comportement identique. Rien n'est écrit en base.

**Empfehlung: an** — avec `planspiel:innen_ansicht_1218`.

## Ce que fait la clé AN
En bas des lieux Fahrgemeinschaft de la ville, pour un des sept prochains jours (demain au départ), Baustelle par Baustelle :
- la dernière analyse enregistrée, son heure et qui l'a lancée (Verlauf) ;
- un nouveau calcul fait à l'ouverture, à chaque changement du plan ou sur le bouton, même si le jour et la Baustelle sont les mêmes ; ce qui a changé est nommé : Fahrer, Mitfahrer, Fahrzeug ;
- un essai : « … fährt nicht » refait le calcul sans cette personne au volant ;
- une proposition reste une proposition : seuls les trajets confirmés de leur propre liste comptent comme confirmés.

Calcul existant : `fgAnalyse` de l'écran Fahrgemeinschaft. Enregistrer et confirmer restent des gestes de cet écran, ouvert par le bouton.

**Dans la page du Planspiel aussi (L15, 23.12.2026)** : la même clé allume `src/modules/planspielFassung/fahrt/FahrtEmpfang.jsx`. La maison Fahrgemeinschaft de la page pose la question, l'app relit le droit, lit, calcule avec les mêmes fonctions et répond ; rien n'est écrit. Clé AUS : la page dit « nicht gelesen » et ne demande rien. Banc : `src/modules/planspielFassung/fahrt/__tests__/fahrt-1223.test.js`.

## Limites
Les distances viennent des points déjà connus de l'app : aucune adresse n'est envoyée à l'extérieur. Un point inconnu → pas de kilomètres, les groupes se font par lieu. L'app ne garde pas la raison d'une ancienne analyse, seulement qui l'a lancée ; non trouvé → « nicht gespeichert ».

## Standardwerte
Sept jours d'avance. Les règles sont celles réglées dans Fahrgemeinschaft.

## Bancs
`src/modules/planspiel1215/host/__tests__/fahrt-analyse-1222.test.jsx`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (aucun montant).
