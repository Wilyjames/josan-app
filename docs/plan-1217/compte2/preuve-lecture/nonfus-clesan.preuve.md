# Preuve de lecture intégrale — non-fusionnees.txt et cles-an.txt

Répertoire : /tmp/claude-0/s/431028195639/scratchpad/bus/docs/plan-1217/coord-compte1/controle/
Lecture faite avec l'outil Read, par morceaux consécutifs (offset/limit), sans trou. Aucun autre fichier ouvert, rien modifié.
Vérification par `wc -l` : 1099 non-fusionnees.txt, 1219 cles-an.txt (2318 au total).

---

## 1. non-fusionnees.txt

- Fichier : non-fusionnees.txt
- Nombre total de lignes (`wc -l`) : **1099**
- Format : une ligne par branche distante non fusionnée, sous la forme `origin/<branche> <sha court> <date> <auteur>`

### Plages lues

| plage lue | fait précis cité |
|---|---|
| 1–400 | L1 `origin/a/chef-uniques-fonte33-1111 8105a96eb7 2026-11-12 A.chef-uniques` ; L223 `origin/app-coord ee35522493 2026-10-15 Wilfrid` ; L320 `origin/coord/bus-1111 b6a3902284 2026-12-16 REPRISE` ; L400 `origin/coord/ma-erreichbarkeit-t25b bd4bb0f556 2026-11-07 Claude` |
| 401–800 | L401 `origin/coord/ma-heute-srv-k5 847f9c7744 2026-11-08 Claude` ; L412 `origin/coord/paie-reelle 473e11bdc6 2026-11-06 Claude` ; L561 `origin/dok/geld-nie-1215 723b51269b 2026-12-15 DOK` ; L800 `origin/m1/ba-01-ma-1111 4847158c6a 2026-11-12 Claude` |
| 801–1099 | L801 `origin/m1/ba-01-ma-browser-1112 6274b96da3 2026-11-12 Claude` ; L890 `origin/m10/zw-paie-schritt-stufe3-1204 d2f917e5c6 2026-12-04 M10` ; L1099 (dernière) `origin/m2/zero-g42-spiegel-alarm-1111 0e8d0888bb 2026-11-12 M2` |

### Points notables

- **Les branches les plus récentes** (décembre 2026, elles comptent le plus) :
  - L320 `coord/bus-1111` daté 2026-12-16, auteur REPRISE : la branche non fusionnée la plus récente
  - L561 `dok/geld-nie-1215` (2026-12-15, DOK)
  - L562 `dok/projektdoku-1214` (2026-12-14, DOK)
  - L888–893 : branches M10 du 04 au 06/12, dont L890 `m10/zw-paie-schritt-stufe3-1204` et L889 `m10/d1-branchement-1206`
  - L894–895 : branches M13 du 04/12 (`m13/ln-format2-1204`, `m13/rouges-1204b`)
- **Paie** :
  - L412 `coord/paie-reelle` et L413 `coord/paie-reelle-prod`
  - L486 `coord/preuves-paie-reelle-a`
  - auteur « A.rel-paie » aux L440, 465, 468, 469, 486, 489, 503, 507, 508
  - L890 `m10/zw-paie-schritt-stufe3-1204`
  - L954 `m2/glocke-geld-1112`
  - branches LOHN de la série asm/hf-1126* aux L227–232 (auteur « LOHN »)
- **Projekte** :
  - L175 `a/rev-projekte-1111`
  - L342 `coord/gf-projekte-t25b`
  - L562 `dok/projektdoku-1214`
  - L917 `m2/audit-unterkunft-projekte-1111`
- **Steuerung** : L161 `a/rev-einsatzsteuerung-1111` et L306 `coord/audit-einsatzsteuerung`.
- **Spiegel et alarme** : L1099 `m2/zero-g42-spiegel-alarm-1111`. C'est sans doute le lien avec la clé demandée « kv.spiegel_fehler_alarm », mais cette clé n'existe pas dans cles-an.txt (voir plus bas).
- **SHA en double** (même commit sous deux noms) :
  - `15945679ab` : L289 `bugs947/integration` et L543 `cpu/plan-woche-schreiben-schneller`
  - `945914d17c` : L187 `a/train38-1113` et L929 `m2/chef-serveur-2-regel38-1113`
  - `f196b19c59` : L689 `fix/r33-modul-unterkunft-fuhrpark` et L691 `fix/r34-material-knopf`
- **Séries volumineuses** :
  - `a/parcours-001…100-1111` (L46–145)
  - `audit/business-01…40` + `gesamt` (L241–281)
  - `ersatz/tb-*` par M8.ersatz-m3 (L563–584)
  - `coord/preuves-*` (L414–508)
  - `m2/p-<rôle>-<c|f|l>-1111/1112` (L990–1031)
  - `m2/v01…v18-1111` (L1069–1086)
- Aucune ligne de ce fichier ne contient « krise », « vergleich » ni « szenari » (contrôlé par grep sur ce même fichier).

---

## 2. cles-an.txt

- Fichier : cles-an.txt
- Nombre total de lignes (`wc -l`) : **1219**
- Format : une clé « an » par ligne (`domaine:clé` ou `domaine.clé`), triée par ordre alphabétique

### Plages lues

| plage lue | fait précis cité |
|---|---|
| 1–400 | L1 `abschluss.durchfuehrung_pflicht` ; L53 `auth:einladung_tokenhash_1218` ; L169 `dokumente:archiv` ; L227 `fix:v2_geld_sicht_1218` ; L400 `kraftstoff:beleg_zuschneiden_1208` |
| 401–800 | L401 `kraftstoff:chat_zuruecknehmen` ; L494 `lohn:abrechnung_fenster_nur_ok_1117` ; L697 `netz:paie_schritt_1204` ; L713 `netz:steuerung_1201` ; L800 `planung:senden_nur_gespeichert_1122` |
| 801–1219 | L801 `planung:tag_mit_personen_sichtbar_1119` ; L812 `projekte:budget_bestellt_referenz_1204` ; L1207 `zwilling:steuerung_1201` ; L1219 (dernière) `zwilling:was_waere_ueberall_1213` |

### Points notables (clés « an » sensibles)

- **paie** : le mot n'apparaît qu'à l'intérieur de clés plus longues :
  - L553 `lohn:lnw_zuschlaege_wie_paie`
  - L576 `lohn:rentabilitaet_wie_paie`
  - L697 `netz:paie_schritt_1204`
  - Le bloc paie proprement dit est le domaine `lohn:` (L494–605), plus L606 `lohn_nachweis_festsatz_zeile`.
  - Liées à la paie : L4 `abschluss:lohnkosten_beim_abschluss`, L227 `fix:v2_geld_sicht_1218`, L809 `postfach:lohn`, L913 `statistik:lohnkosten_server`, L1052–1054 `verlauf:lohn_verdeckt*` et `verlauf:lohnsatz_maske`, L1092 `verwaltung:loehne_nicht_purgen`.
- **Projekte** :
  - le domaine `projekte:` occupe L812–837 (26 clés), dont L820 `projekte:loeschen-nur-mit-nachtrag`, L823 `projekte:marge-ohne-erloes` et L834 `projekte:pdf-ohne-namen` (seules clés avec des tirets)
  - autres : L333 `hotfix:projekte_lv_zuordnung_1214`, L1071 `vernetzung:luecken_projekte_1217`, et le domaine `projektierung:` L838–859
- **dokumente:blob** : **ABSENTE**. Le domaine `dokumente:` (L169–174) ne contient que `archiv`, `archiv_nachholen`, `archiv_ohne_warten`, `korrektur_feld_recht`, `ma_direkt`, `schon_unterwegs_streng`. Aucune ligne ne contient « blob ».
- **kv.spiegel_fehler_alarm** : **ABSENTE**. Les seules clés « spiegel » sont L98 `chantier:spiegel_fest`, L99 `chantier:spiegel_lesen_wie_kv` et L428 `lesen:spiegel_konto_marke`. Il n'existe aucune clé commençant par `kv.` ou `kv:`. Une branche correspondante existe dans non-fusionnees.txt : L1099 `m2/zero-g42-spiegel-alarm-1111`.
- **fix:ma_suche_ersatz_1218** : **ABSENTE**. Le domaine `fix:` va de L210 à L229. Les clés `_1218` qu'il contient sont L211 `fix:abwesenheit_fremd_maid_1218`, L216 `fix:leser_akteur_1218`, L217 `fix:material_gsmr_1218`, L223 `fix:refus_vorab_1218` et L227 `fix:v2_geld_sicht_1218`. Aucune ligne ne contient « ma_suche ».
- **krise** : ABSENTE (aucune ligne).
- **vergleich** : ABSENTE (aucune ligne).
- **szenarien** : ABSENTE sous cette forme. La seule clé approchante est L136 `concept:v2_szenario_1216` (au singulier).
- **steuerung** :
  - L273 `gf:abteilung_steuerung_1119` et L274 `gf:abteilung_steuerung_unten_1122`
  - L713 `netz:steuerung_1201`
  - L1204 `zwilling:schritt_steuerung_1204`, L1207 `zwilling:steuerung_1201`, L1208 `zwilling:steuerung_tempo_1204`
  - plus le domaine `einsatzsteuerung:` (L185–187)
- **Autres clés récentes (_1217 et _1218)** :
  - L53 `auth:einladung_tokenhash_1218`
  - L122, 124, 125, 127, 132, 135, 137 `concept:v2_*_1218`
  - L1044–1045 `v2audit:*_1218`
  - L886–889 `sicherheit:*_1217`
  - L1055–1084 `vernetzung:*_1217` (30 clés)
  - L780–781 `planspiel:*_1217`
- **Domaines les plus gros** : `zwilling:` (L1131–1219, 89 clés), `lohn:` (L494–605) et `hotfix:` (L296–348).
