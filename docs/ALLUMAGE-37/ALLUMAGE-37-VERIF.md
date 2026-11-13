# Train 37 · ALLUMAGE — vérification du plan M3 contre la tête du 37

M1.allumage, 13.11.2026. Plan lu : `docs/ALLUMAGE-37/LOTS-37.json` et `CLASSE-C.md`, branche `m3/allumage-37-1113` @1337d4d526 (base 09ec1b0b4c).
Tête vérifiée : **b003a4f881** (prod da87c48200 + 3 correctifs). Rien n'est allumé ici : **M1 fait toutes les lectures et toutes les bascules**, staging puis prod.

## Ce qui a été vérifié, clé par clé (34 clés)

1. La clé est lue dans le code de la tête (`git grep` src/ et supabase/), ou seulement côté SQL.
2. La valeur EIN exacte est celle que le code compare (`schalterAn` = `"an"`, backendFlag.js:169-172 ; lecteurs directs et fonctions SQL = `"ein"`). **34/34 conformes à M3.**
3. La fiche `docs/schalter/*.md` est dans la tête : **33/34**. Manque : `postfach:domaenen` (334).
4. Les migrations citées existent dans la tête : **toutes**. Qu'elles soient **posées** n'est lisible que par M1 (Q3 de M3).
5. Les lignes INTERDIT de `registre/jetons.md` : **aucune** clé du 37 (croisé à nouveau 13.11).

Exclues de ce rendu : **315** `dokumente:ma_beteiligt_schluessel` (mesure d'abord, ordre M1), **C6** du 1113 (preuve s-lohn04 + É1), et les D_attente de M3 (330 db:pflichten, 331 verlauf:antraege_wie_bildschirm, anschlaege:nur_besetzte_rollen, audit:mappe_pdf).

## Ordre des lots

| ordre | lot | clés | condition avant EIN |
|---|---|---|---|
| 1 | L01-A-ecrans | 301 302 303 304 305 306 307 (**334 retenue**) | aucune migration |
| 2 | L02-A-notation-verlauf | 308 309 310 | Q3 : 402120 posée ; 310 peut être DÉJÀ (sonde) |
| 3 | L03-A-avec-migration | 311 312 313 314 | Q3 : 431320, 432200, 432240, 432230 posées |
| 4 | L04-B-serveur | 316 317 318 319 (**315 exclue**) | Q3 : 432310 + Edge notify v13, 432270, 429860 |
| 5 | C1-plan-paie | 320 → 321, 322, 323 | 319 ein ; Q3 : 429900, 429950, 431400, 432280 |
| 6 | C2-vues-gestes | 324 325 326 327 328 329 | 313 ein ; Q3 : 432250 |

Dépendances : **319 → 320 → 321** ; **313 → 324, 325**. Clés sans écran (serveur seul) : 315, 317, 319, 320, 322, 323 ; 304 et 316 n'ont pas d'écran propre.
Après chaque lot : `err24.mjs staging` ≤ 0,3 après 15 min (règle M3), puis vérification de rendu (plus bas), puis prod.
Retour d'un lot : les retours ci-dessous **dans l'ordre inverse**.

## Commandes exactes

Sonde avant (attendu `∅`) et après (attendu la valeur EIN) :
`select coalesce((select value ->> '<clé>' from public.app_config where key='read_from'),'∅') as wert;`


### L01-A-ecrans

| nr | clé | EIN | allumer | retour |
|---|---|---|---|---|
| 301 | `audit:kennzahlen_schirm` | `an` | `update public.app_config set value = value || jsonb_build_object('audit:kennzahlen_schirm','an') where key='read_from' returning value->>'audit:kennzahlen_schirm' as wert;` | `update public.app_config set value = value - 'audit:kennzahlen_schirm' where key='read_from' returning coalesce(value->>'audit:kennzahlen_schirm','∅') as wert;` |
| 302 | `cockpit:metier` | `an` | `update public.app_config set value = value || jsonb_build_object('cockpit:metier','an') where key='read_from' returning value->>'cockpit:metier' as wert;` | `update public.app_config set value = value - 'cockpit:metier' where key='read_from' returning coalesce(value->>'cockpit:metier','∅') as wert;` |
| 303 | `verwaltung:kosten_archiviert` | `an` | `update public.app_config set value = value || jsonb_build_object('verwaltung:kosten_archiviert','an') where key='read_from' returning value->>'verwaltung:kosten_archiviert' as wert;` | `update public.app_config set value = value - 'verwaltung:kosten_archiviert' where key='read_from' returning coalesce(value->>'verwaltung:kosten_archiviert','∅') as wert;` |
| 304 | `lesen:fehler_gnade` | `an` | `update public.app_config set value = value || jsonb_build_object('lesen:fehler_gnade','an') where key='read_from' returning value->>'lesen:fehler_gnade' as wert;` | `update public.app_config set value = value - 'lesen:fehler_gnade' where key='read_from' returning coalesce(value->>'lesen:fehler_gnade','∅') as wert;` |
| 305 | `josan.dimensionen` | `ein` | `update public.app_config set value = value || jsonb_build_object('josan.dimensionen','ein') where key='read_from' returning value->>'josan.dimensionen' as wert;` | `update public.app_config set value = value - 'josan.dimensionen' where key='read_from' returning coalesce(value->>'josan.dimensionen','∅') as wert;` |
| 306 | `projekte:nachtrag_tracker` | `an` | `update public.app_config set value = value || jsonb_build_object('projekte:nachtrag_tracker','an') where key='read_from' returning value->>'projekte:nachtrag_tracker' as wert;` | `update public.app_config set value = value - 'projekte:nachtrag_tracker' where key='read_from' returning coalesce(value->>'projekte:nachtrag_tracker','∅') as wert;` |
| 307 | `ma:plan_nur_echter_storno` | `an` | `update public.app_config set value = value || jsonb_build_object('ma:plan_nur_echter_storno','an') where key='read_from' returning value->>'ma:plan_nur_echter_storno' as wert;` | `update public.app_config set value = value - 'ma:plan_nur_echter_storno' where key='read_from' returning coalesce(value->>'ma:plan_nur_echter_storno','∅') as wert;` |
| 334 | `postfach:domaenen` | `an` | **NON — fiche docs/schalter/postfach-domaenen.md ABSENTE de la tête b003a4f881 (seulement sur m3/allumage-37-1113) : règle « fiche + preuve » → attend la fiche dans la tête** | — |

### L02-A-notation-verlauf

| nr | clé | EIN | allumer | retour |
|---|---|---|---|---|
| 308 | `notation:bitte_zur_karte` | `an` | `update public.app_config set value = value || jsonb_build_object('notation:bitte_zur_karte','an') where key='read_from' returning value->>'notation:bitte_zur_karte' as wert;` | `update public.app_config set value = value - 'notation:bitte_zur_karte' where key='read_from' returning coalesce(value->>'notation:bitte_zur_karte','∅') as wert;` |
| 309 | `notation:objektiv_mit_punkten` | `an` | `update public.app_config set value = value || jsonb_build_object('notation:objektiv_mit_punkten','an') where key='read_from' returning value->>'notation:objektiv_mit_punkten' as wert;` | `update public.app_config set value = value - 'notation:objektiv_mit_punkten' where key='read_from' returning coalesce(value->>'notation:objektiv_mit_punkten','∅') as wert;` |
| 310 | `verlauf:archiv_tabelle` | `an` | `update public.app_config set value = value || jsonb_build_object('verlauf:archiv_tabelle','an') where key='read_from' returning value->>'verlauf:archiv_tabelle' as wert;` | `update public.app_config set value = value - 'verlauf:archiv_tabelle' where key='read_from' returning coalesce(value->>'verlauf:archiv_tabelle','∅') as wert;` |

### L03-A-avec-migration

| nr | clé | EIN | allumer | retour |
|---|---|---|---|---|
| 311 | `josan.gedaechtnis` | `ein` | `update public.app_config set value = value || jsonb_build_object('josan.gedaechtnis','ein') where key='read_from' returning value->>'josan.gedaechtnis' as wert;` | `update public.app_config set value = value - 'josan.gedaechtnis' where key='read_from' returning coalesce(value->>'josan.gedaechtnis','∅') as wert;` |
| 312 | `unterkunft:meldung_status` | `an` | `update public.app_config set value = value || jsonb_build_object('unterkunft:meldung_status','an') where key='read_from' returning value->>'unterkunft:meldung_status' as wert;` | `update public.app_config set value = value - 'unterkunft:meldung_status' where key='read_from' returning coalesce(value->>'unterkunft:meldung_status','∅') as wert;` |
| 313 | `ma:arbeitsunfall` | `an` | `update public.app_config set value = value || jsonb_build_object('ma:arbeitsunfall','an') where key='read_from' returning value->>'ma:arbeitsunfall' as wert;` | `update public.app_config set value = value - 'ma:arbeitsunfall' where key='read_from' returning coalesce(value->>'ma:arbeitsunfall','∅') as wert;` |
| 314 | `kraftstoff:ma_nachtraeglich` | `ein` | `update public.app_config set value = value || jsonb_build_object('kraftstoff:ma_nachtraeglich','ein') where key='read_from' returning value->>'kraftstoff:ma_nachtraeglich' as wert;` | `update public.app_config set value = value - 'kraftstoff:ma_nachtraeglich' where key='read_from' returning coalesce(value->>'kraftstoff:ma_nachtraeglich','∅') as wert;` |

### L04-B-serveur

| nr | clé | EIN | allumer | retour |
|---|---|---|---|---|
| 315 | `dokumente:ma_beteiligt_schluessel` | `ein` | **NON — exclue par M1 : mesure d'abord (recherche par clés)** | — |
| 316 | `notify:id_stabil` | `ein` | `update public.app_config set value = value || jsonb_build_object('notify:id_stabil','ein') where key='read_from' returning value->>'notify:id_stabil' as wert;` | `update public.app_config set value = value - 'notify:id_stabil' where key='read_from' returning coalesce(value->>'notify:id_stabil','∅') as wert;` |
| 317 | `nk:zweite_meldung` | `an` | `update public.app_config set value = value || jsonb_build_object('nk:zweite_meldung','an') where key='read_from' returning value->>'nk:zweite_meldung' as wert;` | `update public.app_config set value = value - 'nk:zweite_meldung' where key='read_from' returning coalesce(value->>'nk:zweite_meldung','∅') as wert;` |
| 318 | `material:stueck_familien` | `an` | `update public.app_config set value = value || jsonb_build_object('material:stueck_familien','an') where key='read_from' returning value->>'material:stueck_familien' as wert;` | `update public.app_config set value = value - 'material:stueck_familien' where key='read_from' returning coalesce(value->>'material:stueck_familien','∅') as wert;` |
| 319 | `funktion.code_normalisieren` | `ein` | `update public.app_config set value = value || jsonb_build_object('funktion.code_normalisieren','ein') where key='read_from' returning value->>'funktion.code_normalisieren' as wert;` | `update public.app_config set value = value - 'funktion.code_normalisieren' where key='read_from' returning coalesce(value->>'funktion.code_normalisieren','∅') as wert;` |

### C1-plan-paie

| nr | clé | EIN | allumer | retour |
|---|---|---|---|---|
| 320 | `plan.sperre_serveur` | `ein` | `update public.app_config set value = value || jsonb_build_object('plan.sperre_serveur','ein') where key='read_from' returning value->>'plan.sperre_serveur' as wert;` | `update public.app_config set value = value - 'plan.sperre_serveur' where key='read_from' returning coalesce(value->>'plan.sperre_serveur','∅') as wert;` |
| 321 | `plansperre.je_funktion` | `ein` | `update public.app_config set value = value || jsonb_build_object('plansperre.je_funktion','ein') where key='read_from' returning value->>'plansperre.je_funktion' as wert;` | `update public.app_config set value = value - 'plansperre.je_funktion' where key='read_from' returning coalesce(value->>'plansperre.je_funktion','∅') as wert;` |
| 322 | `lohn:abrechnung_nur_lohn` | `an` | `update public.app_config set value = value || jsonb_build_object('lohn:abrechnung_nur_lohn','an') where key='read_from' returning value->>'lohn:abrechnung_nur_lohn' as wert;` | `update public.app_config set value = value - 'lohn:abrechnung_nur_lohn' where key='read_from' returning coalesce(value->>'lohn:abrechnung_nur_lohn','∅') as wert;` |
| 323 | `buero:alter_monat_sperre` | `an` | `update public.app_config set value = value || jsonb_build_object('buero:alter_monat_sperre','an') where key='read_from' returning value->>'buero:alter_monat_sperre' as wert;` | `update public.app_config set value = value - 'buero:alter_monat_sperre' where key='read_from' returning coalesce(value->>'buero:alter_monat_sperre','∅') as wert;` |

### C2-vues-gestes

| nr | clé | EIN | allumer | retour |
|---|---|---|---|---|
| 324 | `arbeitsunfall:foto_nur_verbandbuch` | `an` | `update public.app_config set value = value || jsonb_build_object('arbeitsunfall:foto_nur_verbandbuch','an') where key='read_from' returning value->>'arbeitsunfall:foto_nur_verbandbuch' as wert;` | `update public.app_config set value = value - 'arbeitsunfall:foto_nur_verbandbuch' where key='read_from' returning coalesce(value->>'arbeitsunfall:foto_nur_verbandbuch','∅') as wert;` |
| 325 | `arbeitsunfall:unfall_ohne_fileindex` | `an` | `update public.app_config set value = value || jsonb_build_object('arbeitsunfall:unfall_ohne_fileindex','an') where key='read_from' returning value->>'arbeitsunfall:unfall_ohne_fileindex' as wert;` | `update public.app_config set value = value - 'arbeitsunfall:unfall_ohne_fileindex' where key='read_from' returning coalesce(value->>'arbeitsunfall:unfall_ohne_fileindex','∅') as wert;` |
| 326 | `komm:anfragen_nur_mit_recht` | `an` | `update public.app_config set value = value || jsonb_build_object('komm:anfragen_nur_mit_recht','an') where key='read_from' returning value->>'komm:anfragen_nur_mit_recht' as wert;` | `update public.app_config set value = value - 'komm:anfragen_nur_mit_recht' where key='read_from' returning coalesce(value->>'komm:anfragen_nur_mit_recht','∅') as wert;` |
| 327 | `notation:bewertet_schliesst` | `an` | `update public.app_config set value = value || jsonb_build_object('notation:bewertet_schliesst','an') where key='read_from' returning value->>'notation:bewertet_schliesst' as wert;` | `update public.app_config set value = value - 'notation:bewertet_schliesst' where key='read_from' returning coalesce(value->>'notation:bewertet_schliesst','∅') as wert;` |
| 328 | `todo:team_person_allein` | `an` | `update public.app_config set value = value || jsonb_build_object('todo:team_person_allein','an') where key='read_from' returning value->>'todo:team_person_allein' as wert;` | `update public.app_config set value = value - 'todo:team_person_allein' where key='read_from' returning coalesce(value->>'todo:team_person_allein','∅') as wert;` |
| 329 | `todo:fremde_abteilung_sperre` | `an` | `update public.app_config set value = value || jsonb_build_object('todo:fremde_abteilung_sperre','an') where key='read_from' returning value->>'todo:fremde_abteilung_sperre' as wert;` | `update public.app_config set value = value - 'todo:fremde_abteilung_sperre' where key='read_from' returning coalesce(value->>'todo:fremde_abteilung_sperre','∅') as wert;` |

Retour attendu de `returning` : la valeur EIN à l'allumage, `∅` au retour. Toute autre valeur = STOP et retour.

## Qui perd quoi (classe C, d'après les fiches ; voir CLASSE-C.md de M3)

| nr | clé | qui perd | ce qui reste |
|---|---|---|---|
| 320 | plan.sperre_serveur | les rôles plan.write : ajouter par RPC/REST une personne gesperrt | l'écran refusait déjà ; aucun droit de table |
| 321 | plansperre.je_funktion | les hommes d'une fonction « sperrt auch wenn fehlt » sans la pièce deviennent non planbar (cloche + Todo) | ce sont ceux que l'écran PLANSPERRE JE FUNKTION nomme déjà |
| 322 | lohn:abrechnung_nur_lohn | einsatzleiter et lnb : écriture d'un décompte par REST | l'écran ne l'offrait pas ; lohn, chefin, master, teamleiter inchangés |
| 323 | buero:alter_monat_sperre | lohn.write par REST : sortir une ligne d'un mois clos | règle déjà appliquée à l'écran |
| 324 | arbeitsunfall:foto_nur_verbandbuch | 11 profils Dispo sur 15 : la photo d'accident | lesen.verbandbuch (Verwaltung, Lohn, GF, Admin) et le MA déclarant |
| 325 | arbeitsunfall:unfall_ohne_fileindex | 15 profils Dispo : la ligne de la photo dans state:fileindex | le fichier lui-même ; tout autre fichier |
| 326 | komm:anfragen_nur_mit_recht | Teamleiter et QM : « LN prüfen » et « Bewerten » dans les Anfragen | écrans LN et Stellungnahme lisibles ; aucun droit serveur |
| 327 | notation:bewertet_schliesst | le MA : le champ de réponse d'une affaire déjà jugée | porte stellungnahmeAntworten inchangée (décision 05:00Z) |
| 328 | todo:team_person_allein | collègues du même rôle : la tâche nommée pour une autre personne dans « Meine » et son « Erledigt » | « Alle Aufgaben » ; la personne nommée, le poseur, la GF |
| 329 | todo:fremde_abteilung_sperre | profil Dispo étranger : Starten, Blockieren, retour à Offen | porteur, poseur, GF / Admin |

Geste quotidien : 321 rend des hommes non planbar d'un coup. **Avant EIN de 321, M1 compte** les hommes concernés (fonction réglée « sperrt auch wenn fehlt » × pièce absente) en staging et en prod ; si le compte n'est pas celui que l'écran nomme déjà, STOP.

## Vérification de rendu (leçon de ce matin : cartes de la Lage sans style)

Demandée à **nav37, en local** (dist factice, 0 sortant), sur la tête b003a4f881, valeur EIN posée dans le mock de read_from.
Pour chaque écran : (a) il s'ouvre sans erreur console ; (b) les cartes, boutons et tableaux portent leur classe et un style calculé non nul (fond, bordure ou padding ≠ défaut navigateur) ; (c) capture avant/après ; (d) pour une clé C, le geste perdu est absent **et** le reste de l'écran est intact.

| nr | écran |
|---|---|
| 301 | KennzahlenSchirm (sous Audit-Mappe) — GF, Administrator |
| 302 | CockpitMetier — lohn, verwaltung, lnb, material |
| 303 | Verwaltung › Kosten, case « auch archivierte » |
| 305 | Assistent : AntwortDimensionen dans AssistentFrage |
| 306 | Projekte : TrackerCockpit, TrackerAntrag, EinsatzProjektChip |
| 307 | MA « Deine Woche » (statut réel au lieu de « frei ») |
| 308 | Cloche « Stellungnahme erbeten » → carte de notation |
| 309 | Pastille de notation (points objectifs) |
| 310 | Verlauf (archive en table) |
| 312 | Unterkunft › UkProbleme, ProfilMaquette (MA) |
| 313 | ArbeitsunfallMelden, KrankUnfallFeld, Verbandbuch, MaC2Antrag |
| 314 | TankMa, TankNachtraeglich (MA) |
| 318 | Material › Bestandskorrektur (refus 1,5 Stck) |
| 321 | Verwaltung › PlansperreJeFunktion |
| 324 | Verbandbuch : photo d'accident (profil Dispo sans lesen.verbandbuch → absente proprement) |
| 326 | Mitteilungen-Zentrale, Team › Anfragen (Teamleiter / QM : boutons absents) |
| 327 | MaStellungnahme (affaire jugée : pas de champ) |
| 328 | TodoEcke / « Meine » (collègue même rôle) |
| 329 | Todo : Starten / Blockieren / Offen (profil étranger) |

Une clé dont le rendu est rouge chez nav37 **n'est pas allumée en prod** (elle peut l'être en staging pour la lecture).
