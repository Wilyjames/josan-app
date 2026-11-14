# PREPA — M2.s-noms37, couloir C9 (Verwaltung & Stammdaten)
Mesuré 12:00Z sur le candidat du gel 39 @e0744362ca (tête du moment ; à refaire sur le gel DÉFINITIF si la tête change).
Méthode, pour chaque item : tête de la source vérifiée, `git diff` contre la base commune (fichiers app seuls, bancs exclus), `git merge-tree` contre le candidat pour les conflits. Aucun code écrit : lecture seule tant que le gel n'est pas donné.
Rappel : App.jsx / styles.js / roles.js / backup.js ne sont PAS touchés dans ma branche — leurs lignes vont dans travail/M4/lignes/T41/<item>.txt (décision M4 11:20Z, plus de jetons).

| item | source (tête vérifiée) | app : fichiers (+/-) | conflits avec le gel | lignes pour M4 | migration | interrupteur | écran | taille |
|---|---|---|---|---|---|---|---|---|
| VW-02 | m3/fix-verw-2-reste-39-1113 @f2213a7a23 (source m2/fix-verw-2-1111 @bfbfabd15b) | 8 f., +112/-15 : verwaltung/ablaufPrioritaet.js (+22 neuf), freigabeMelden.js (+26 neuf), medizinOriginal.js (+29 neuf), mitarbeiterEntfernenDarf.js (+20 neuf), medizinSicht.js, plansperreFunktion.js, repository.js, components/VerwaltungBereich.jsx | 1 : verwaltung/repository.js | aucune | non | AUS, nom à fixer avec M5 | Verwaltung, Stammdaten (× fermé au TL) | M |
| VW-03 | m2/fix-verw-2-1111 @bfbfabd15b + a/u-app3-d-1111 @204b040fc4 | u-app3-d : 1 f., +15/-15, UNIQUEMENT src/legacy/App.jsx | 1 : App.jsx | OUI — tout l'item passe par travail/M4/lignes/T41/VW-03.txt | non | — | Verlauf Verwaltung | P |
| VW-04 | feat/qcm-pa1 @9642d99804 | 8 f., +344/-18 : verwaltung/notfallkontakt.js (+117 neuf), pflichtNachzug.js (+79 neuf), medizinSicht.js (+100), repository.js, components/VerwaltungBereich.jsx, lib/excel.js (+27), verlauf/aktionen.js, App.jsx (+4/-4) | 4 : App.jsx, verlauf/aktionen.js, VerwaltungBereich.jsx, 1 banc (w4-rechte-listen-gleich-katalog) | OUI — App.jsx (4 l.) → T41/VW-04.txt | non (données dokumentTypen) | — | Profil, Stammdaten › Excel, Dokumenttypen | M |
| VW-05 | l4c-d3 @013b50b65a | 17 f., +1105/-101 — MAIS seule une part est C9 : verwaltung/repository.js (+351/-32), logic.js (+84 neuf), VerwaltungBereich.jsx. Le reste est HORS de mon couloir (unterkunft +367, fuhrpark, material, anschlaege, fahrgemeinschaft, i18n, App.jsx) | 16 en tout (dont App.jsx, i18n.js, anschlaege/repository.js, 4 bancs) | OUI — App.jsx (1 l.) | non | — | Dokumente, Urlaub, Datencenter | G |
| VW-06 | sim5/provenance-1a1 @867da9a4e6 | 3 f., +4/-4 : components/RueckwegKnopf.jsx, components/VerwaltungBereich.jsx, logic.js | 3 (dont VerwaltungBereich.jsx ; 2 sont des fichiers docs/, hors app) | aucune | non | — | Schulungen, corbeille | P |
| VW-18 | fix/k1-urlaub-jahreswechsel @b621430c68 + fix/k3-abwesenheit-rest @e1479be45e | k1 : 7 f., +359/-101 (jahreswechsel.js +186 neuf, UrlaubJahreswechselKnopf.jsx +72 neuf, VerwaltungBereich.jsx, logic.js, repository.js, hooks.js, App.jsx +8). k3 : 6 f., +91/-24 (UebertragVerfallWaechter.jsx +48 neuf, uebertragVerfall.js +19 neuf, VerwaltungBereich.jsx, logic.js, repository.js, App.jsx +12) | k1 : 6 (App.jsx, VerwaltungBereich.jsx, logic.js, repository.js, 2 bancs) ; k3 : 3 (App.jsx, VerwaltungBereich.jsx, repository.js) | OUI — App.jsx (8 + 12 l.) → T41/VW-18.txt | non | — | Verwaltung › Urlaub, MA › Meine Stunden | G |

## Ce que je retiens pour l'ordre de pose
1. verwaltung/repository.js est touché par VW-02, VW-04, VW-05, VW-18 et par P3 P57, P3 P40 et UK-11. J'en suis l'écrivain unique : je pose dans CET ordre, un commit par item, pour que les conflits se règlent une fois chacun — P57 (2 l.), UK-11 (2 l.), VW-02, VW-04, VW-05, VW-18.
2. components/VerwaltungBereich.jsx est le deuxième point de passage (VW-02, VW-04, VW-05, VW-06, VW-18) : même discipline.
3. VW-03 n'a QUE des lignes d'App.jsx : rien à poser dans ma branche, tout part en fichier de lignes. L'arbitrage technique (garder stammdaten, sans mitarbeiter_entfernt) est déjà tranché au plan.
4. VW-05 : seule la part verwaltung/ m'appartient ; les 14 autres fichiers (unterkunft, fuhrpark, material, anschlaege, fahrgemeinschaft, i18n) sont hors couloir — à qui vont-ils ? Question à M5.
5. Banc AD-4 (prorata) à RETIRER de VW-02 : refus du propriétaire.
6. Le plan donne VW-02 comme « oui vs 39 » sur repository.js : mesure confirmée (1 conflit, ce fichier).

## À FAIRE dès le gel définitif
- Refaire ces mesures si la tête du gel n'est pas @e0744362ca.
- P3 P57 et UK-11 d'abord (petits, 4 lignes en tout), puis VW-02.

## MISE À JOUR 12:14Z — le candidat du gel a BOUGÉ
origin/m4/train39-gel-1114 est passé de @e0744362ca à **@cad00277cf** (11 commits de plus : correctifs d'allumage 38 n°1/n°5/n°7, notiz, 433160 cron des orphelins, manifeste m02, T40 « Änderung beantragen »). UK-11 a été rédigé sur @aaade41fde, qui est l'un de ces 11.
Vérifié sur @cad00277cf : les 2 hooks conditionnels du travail C sont TOUJOURS là (Checkliste.jsx:392, Zeiterfassung.jsx imFlug) — mon correctif reste nécessaire. Relint du nouveau candidat en cours ; je dirai si les 11 commits ont ajouté des erreurs.

### Lignes exactes relevées sur @cad00277cf (prêtes à poser dès le gel, RIEN n'est écrit)
P3 P57 — src/modules/verwaltung/akteNoetig.js : fichier NEUF, 17 lignes, copié tel quel de fix/k3-ma-dokumente @c0c59ef82c (akteNoetig() : vrai si DEMO, profil absent ou droits pas chargés ; sinon personal.akte_lesen || personal.select).
P3 P57 — src/modules/verwaltung/repository.js, 2 remplacements, aucune insertion :
- l.29 (et non l.20 : au gel, l.20 est un commentaire ; l'ordre disait « l'import sur la ligne existante ») — ajouter `import { akteNoetig } from "./akteNoetig.js";` en fin de la ligne d'import existante.
- l.531 — ancienne : `const [roh, akte] = await Promise.all([sGet(VERWALTUNG_KEY, null), akteLesen()]); …` → remplacer `akteLesen()` par `akteNoetig() ? akteLesen() : null`.
  (La fonction akteLesen() est déclarée l.492 ; zusammenfuehren reçoit déjà `akte` et doit accepter null — à vérifier avant de poser.)
UK-11 — src/modules/verwaltung/repository.js, 2 remplacements (lignes confirmées sur @cad00277cf) :
- l.1215 `    let betten = 0;` → `    let betten = 0, bettenGesperrt = 0;`
- l.1220 `        betten = (r && r.belegungen) || 0;` → ajouter `bettenGesperrt = (r && r.gesperrt) || 0;` sur la même ligne.
- facultatif, l.1268 et l.1270 : porter `bettenGesperrt` au rapport. À faire seulement si M5 le veut (l'écran Datencenter ne peut pas dire le nombre de lits gardés sans ça).
Dépendance : UK-11 ne sert que si C8 (M1.ba-18) a posé son `gesperrt` dans unterkunft/repository.js, mitarbeiterEntfernt. Interrupteur `unterkunft:austritt_monat_zu` (AUS), tenu par C8.
