# TRI-OUBLIS — axe 1 (par le contenu), part de M5

**REPRIS à 05:27Z par ordre du propriétaire (…hzta). Reste : AX1-m2-2, 17 branches (M2.chef-serveur-2) ; AX1-m2-3, 3 branches (M2.s-noms37) ; AX1-a-3, 22 branches (M1.ba-18 prend les 11 premières, M2.s-noms37 les 11 dernières). Fin : 07:30Z. Rendus : m2-1, a-1, a-2, m1-1, m1-2, m4.**

(ancien) **ARRÊTÉ par le propriétaire (STOP 05:12Z, relance de l'axe 2 seul à 05:14Z). Ce qui est écrit reste écrit : on ne poursuit pas.**
Mis à jour : 14.11 04:56Z. LECTURE SEULE (HALTE du propriétaire 04:47Z). Aucun commit de code, aucune fusion.
Source : travail/M4/OUBLIS-PAR-CONTENU.md, sections 1 et 2, préfixes m1/ m2/ a/ m4/ = 183 branches (m2 70, a 66, m1 43, m4 4) + 1 illisible.

## AVANCEMENT (brut, avant dédoublonnage ; M5 05:46Z)
### Axe 1 (branches), compte brut à 05:46Z
| fichier | lignes | DÉJÀ | À REPRENDRE | REFUSÉ |
|---|---|---|---|---|
| travail/M1.a2-ma/TRI-AX1-m1-1.md | 90 | 43 | 32 | 0 |
| travail/M1.a3-sql/TRI-AX1-m1-2.md | 220 | 75 | 124 | 0 |
| travail/M1.ba-18/TRI-AX1-a-3a.md | 69 | 51 | 12 | 0 |
| travail/M2.a2-durch/TRI-AX1-a-1.md | 77 | 7 | 70 | 0 |
| travail/M2.chef-37/TRI-AX1-m2-1.md | 84 | 20 | 37 | 0 |
| travail/M2.chef-serveur-2/TRI-AX1-m2-2.md | 93 | 47 | 39 | 0 |
| travail/M2.s-maplan37/TRI-AX1-a-2.md | 98 | 57 | 41 | 0 |
| travail/M2.s-noms37/TRI-AX1-a-3b.md | 45 | 41 | 1 | 0 |
| travail/M2.s-noms37/TRI-AX1-m2-3.md | 135 | 90 | 42 | 1 |
| travail/M4.r-paie-39/TRI-AX1-m4-et-AX2-M5.md | 12 | 0 | 12 | 0 |
| **TOTAL brut** | 923 | 431 | 410 | 1 |

## Règle de chaque ligne (une ligne par FONCTION, pas par branche)
| branche | fonction (ce que ça fait) | verdict | preuve ou travail |
- DÉJÀ : la fonction est en prod (coord/train-ecrans-5) ou dans le 39 (a/train39b-1113). Preuve = fichier:ligne sur la prod/39, par fichier touché.
- À REPRENDRE : fichiers, ce qui doit évoluer sur la tête d'aujourd'hui, taille (lignes), dépendances, clé, écran.
- Interdit : « LAISSÉ », « sans doute », « probablement ». Exceptions déjà refusées par le propriétaire : vidéo, AD-4 Urlaub prorata, 030100, T45, R1 unterkunft / kvs:lohnsaetze / Q1 / Q4 → écrire « REFUSÉ PROPRIÉTAIRE (n°) ».
- Chaque fenêtre écrit dans travail/<son-adresse>/TRI-<lot>.md, puis RENDU à M5.

## Lots
| lot | fenêtre | nb | fin visée |
|---|---|---|---|
| AX1-m2-1 | M2.chef-37 | 24 | 08:00Z |
| AX1-m2-2 | M2.chef-serveur-2 | 24 | 08:00Z |
| AX1-m2-3 | M2.s-noms37 | 22 | 08:00Z |
| AX1-a-1 | M2.a2-durch | 22 | 08:00Z |
| AX1-a-2 | M2.s-maplan37 | 22 | 08:00Z |
| AX1-a-3 | M2.s-wagons37b | 22 | 08:00Z |
| AX1-m1-1 | M1.a2-ma | 22 | 08:00Z |
| AX1-m1-2 | M1.a3-sql | 21 | 08:00Z |
| AX1-m4 | M4.r-paie-39 | 4 | 08:00Z |

Consolidation par M5 : 08:30Z (dissection COMPLÈTE).

### AX1-m2-1 → M2.chef-37
- m2/a2-droits-1113
- m2/a2-droits-min37-1113
- m2/a2-plan-14-1113
- m2/s-wagons37b-gemeldet390-38-1113
- m2/design-stamm5-1112
- m2/design-stamm5-refus-1112
- m2/fautes-app-1112
- m2/fautes-app-nw-1112
- m2/fix-lohnexport-typ-1111
- m2/fix-nach-versand-client-1111
- m2/koepfe-direkt-1112
- m2/off-l-04-35-1112
- m2/t14-union-archiv-1112
- m2/t25-monat-zu-1112
- m2/zero-lohn-l-01-1112
- m2/zero-authgate-1111
- m2/zero-lohn-lib-1111
- m2/zero-n2-push-1111
- m2/zero-p098-3-lohn-gruppe-1111
- m2/zero-pr-off-f-01-1111
- m2/zero-pr-off-f-04-1111
- m2/l-audit-mix-39-1113
- m2/a2-durch-a1-1114
- m2/a2-stamm-39-1114

### AX1-m2-2 → M2.chef-serveur-2
- m2/a6-erloes-karten-39-1113
- m2/s-koord-d3-39-1113
- m2/rouges-p4-39-1114
- m2/l-revue-b-39-1113
- m2/s-lohn04-paie-1113
- m2/a2-partiels-mineures-1113
- m2/a2-plan-09-nacht-1113
- m2/q6-je-konto-1112
- m2/verw-c-38-1113
- m2/a2-droits-verlauf-1113
- m2/s-lib37-waise-brouillon-1113
- m2/noms-v3-1112
- m2/fix-verw-2-1111
- m2/fix-plan-1111
- m2/fix-plansperre-client-2-1111
- m2/josan-ja7-rp-1112
- m2/t18-worker-1112
- m2/verw-c-konflikt-1112
- m2/fix-plansperre-client-1111
- m2/josan-sur34-preuve-1112
- m2/koepfe-schluessel-1112
- m2/preuve-34-ensemble-1112
- m2/zero-plan-woche-archiv-1112
- m2/fuehrerschein-maske-1112

### AX1-m2-3 → M2.s-noms37
- m2/ketten-einmal-1112
- m2/rechte-rt-session-1112
- m2/t18-sicherung-1112
- m2/zero-abschluss-journal-1111
- m2/zero-g10-verlauf-maske-1111
- m2/zero-g38-pdf-1111
- m2/zero-g42-spiegel-alarm-1111
- m2/train33-candidat-1111
- m2/zero-pr-dispo-l-04-1111
- m2/zero-pr-tl-c-04-1111
- m2/verwaltung-ad4-prorata-1111
- m2/hotfix-ln-zeitraum-1111
- m2/zero-verwaltung-av-1111
- m2/lohn-entscheide-1111
- m2/zero-pr-ma-f-03-1111
- m2/audit-parcours-1111
- m2/audit-parcours-2-1111
- m2/hotfix-team-css-1111
- m2/zero-ein-fix-stunden-1111
- m2/zero-p077-2-team-retour-1111
- m2/zero-p078-1111
- m2/zero-pr-ma-f-05-1111

### AX1-a-1 → M2.a2-durch
- a/d8-1114
- a/chef-uniques-magold-1111
- a/chef-uniques-t38-klassen-1112
- a/g13-demo-1112
- a/kennzahlen-vorlauf-1112
- a/l-audit-lohn-3-1111
- a/off-l-03-lib-1112
- a/perf-plan-2-verlauf-1111
- a/tl-l-02-lib-1112
- a/u-app1-j-1111
- a/u-app3-e-1111
- a/u-app3-f-1111
- a/u-app3-t51w1-1112
- a/hotfix-ecrans-bureau-1111
- a/l-revue-b-1111
- a/mod-tutorial-1111
- a/rev-koordination-1111
- a/rev-mateam-1111
- a/u-app3-h-1111
- a/u-app3-c-1111
- a/l-audit-mix-1111
- a/u-app3-fzteam-1112

### AX1-a-2 → M2.s-maplan37
- a/u-app1-lotc-fusion-1111
- a/l-audit-lohn-2-1111
- a/l-audit-lohn-1111
- a/u-app3-archiv-1112
- a/ba11-e1-1111
- a/w1-verlauf-lib-1112
- a/chef-uniques-fonte33-1111
- a/chef-uniques-smart-1112
- a/kontrollen-wer-purge-1111
- a/l-refus-10-1111
- a/l-refus-7-1111
- a/l-refus-9-1111
- a/l-refus-9b-1111
- a/l-refus-g13-1111
- a/t18-1112
- a/u-app1-adrfelder-1111
- a/u-app1-ba02-26-1111
- a/u-app1-ba07-f9-1111
- a/u-app1-f-1111
- a/u-app1-wochejahr-1111
- a/u-app3-d-1111
- a/u-app3-g-1111

### AX1-a-3 → M2.s-wagons37b
- a/u-app3-t34t45-1112
- a/rev-lib-1111
- a/u-app1-1111
- a/mod-lib-1111
- a/lot-c-sid-1111
- a/corr-g3-divers-1111
- a/rev-chat-1111
- a/lot-g-offline-nummern-1111
- a/rev-unterkunft-1111
- a/l-perf-1111
- a/rev-statistik-1111
- a/l-f47-f94-1111
- a/rev-dateien-1111
- a/rev-fahrgemeinschaft-1111
- a/l-p083-1111
- a/rev-anforderungen-1111
- a/rev-dispoteam-1111
- a/rev-ma-profil-1111
- a/rev-matabbar-1111
- a/u-app1-i-1111
- a/wagon-3-1-1111
- a/mod-ma-profil-1111

### AX1-m1-1 → M1.a2-ma
- m1/ba-02-f6-quelle-1111
- m1/ba-02-avis-tag-1111
- m1/ba-05-a7w03r01-abandon-1111
- m1/ba-10-transversal-1111
- m1/c-lohn2-1111
- m1/lohn-algo-okt-1111
- m1/ba-22-d5-39-1113
- m1/ba-18-t03-v2-1113
- m1/a2-ma-anciens-39-1114
- m1/ba-01-ma-39-1113
- m1/e7-qcm-1113
- m1/a3-lib-fix-1113
- m1/ba-20-t48-v2-1113
- m1/a2-outils-premier-tour-1113
- m1/ba-23-T51-37-1113
- m1/a3-lib-wagon37-1113
- m1/ba-18-d5-mig-39-1113
- m1/ba-21-T05-37-1113
- m1/ba-13-36-2-1112
- m1/ba-13-t06-37-1113
- m1/ba-19-t38r16-1113
- m1/rendu-38-austritt-1113

### AX1-m1-2 → M1.a3-sql
- m1/sans-npx-2-1113
- m1/ba-05-material-1111
- m1/ba-03-paie-1111
- m1/ba-05-suite-1111
- m1/ba-04-chantier-1111
- m1/ba-01-ma-1111
- m1/ba-01-ma-propre-1112
- m1/ba-06-verwaltung-1111
- m1/ba-02-dispo-1111
- m1/ba-06-buero-1111
- m1/ba-01-edge-version-1112
- m1/ba-04-t01-ohne-netz-1112
- m1/ba-14-t07-1112
- m1/ba-07-gf-1111
- m1/ba-13-t05-1112
- m1/ba-09-komm-1111
- m1/ba-15-t48-train35-1112
- m1/ba-01-eslint-profil-1112
- m1/ba-02-plan-gesendet-1111
- m1/ba-08-admin-1111
- m1/c-antraege-1111

### AX1-m4 → M4.r-paie-39
- m4/hotfix-zentrale-390-1114
- m4/r-paie-d14-39-1113
- m4/r-paie-ld7-39-1113
- m4/r-paie-a7-39-1114

### Illisible du préfixe → M4.r-paie-39 (avec AX1-m4)
voir section 4 de OUBLIS-PAR-CONTENU.md (seule ligne m1/m2/a/m4).
