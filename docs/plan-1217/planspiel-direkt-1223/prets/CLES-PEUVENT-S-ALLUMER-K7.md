# Clés qui peuvent s'allumer maintenant · K7, 24.12.2026 (liste PARTIELLE)

**État (COORD)** : toutes les clés du § 1 sont déjà « an » dans la carte de production de 18:00, ou ont été allumées à 18:11 et 19:54. Cette page dit ce qui a été joué, elle n'est plus une liste à faire.

Banc : app montée (build de `build-schalter.json`), base PGlite inventée, clés lues à 11:48, 1440 et 390, clé éteinte puis allumée. Rien allumé nulle part, aucune vraie base.
Code : `c4/zug28-stand-1708` (fcc2b395fd8) ; branche `c4/k7-cles-1224` @ 65eebb07d61 (seuls changements : liste CSS critique et son outil de relevé).
Images : `bilder-CLES-K7/<nom>-off|on-1440|390.jpg`. Essais existants : 1 487 verts sur 1 488 ; le rouge (`dossier-warum-1219` ④, fichiers épinglés : `AssistentFrageSpaet.jsx`) ne vient pas d'une clé ni de ma branche.

## 1. PEUT S'ALLUMER (jouées à l'écran, sans défaut bloquant, aucune erreur console relevée)

| Clé | Lot | Essai joué | Image |
|---|---|---|---|
| `fix:urlaub_nachholen_1224` | h167 | Genehmigen pendant que `state:verwaltung` ne se lit pas : éteinte « NICHT abgezogen », jamais décompté ; allumée « wird nachgeholt », décompté seul au retour | `urlaub_nachholen` |
| `stammdaten:wie_vorher_1224` | h135 | les deux cartes tout en bas, fermées sur une ligne. **Seulement avec `seite:ein_block_1224` éteinte** (voir § 4) : allumée, elle les enferme dans « Hier wartet » | `wie_vorher` |
| `zwilling:schwellen_admin_1224` | h187 | Administrator, Selbstständigkeit, « Experte » ouvert : la carte avec 10 / 30 / 5 ; rien enregistré au banc. **Migration 20261224003800 d'abord.** Petit reste : « ab 5 Fälle » au lieu de « Fällen » (un essai fige ce texte, non touché) | `schwellen_admin` |
| `antraege:krank_zuerst_1224` (avec `antraege:ersatz_oben_1223`) | A1 | Krank d'aujourd'hui : « Ersatz suchen » dans « Jetzt erledigen », bandeau en haut des Anträge | `krank_zuerst-lage`, `krank_zuerst-antraege` |
| `ketten:naechster_schritt_1224` | A1 | Ersatz choisi, deux « Ja » : la carte du prochain pas reste en haut (« Ja, ausführen », puis « Plan senden an … ») | `ketten`, `ketten-gewaehlt` |
| `planung:bester_plan_vor_senden_1224` | FONCTIONS-1 | Wochenplan : « +22,5 Std. besetzt … Übernehmen · Ansehen ». « Übernehmen » non pressé par moi | `bester_plan` |
| `zwilling:folgen_vor_geste_1224` | ZWILLING-SMART-2 | Anträge, avant « Genehmigen » : « 22,5 Std. offen … Beste Lösung … ». « Übernehmen » non pressé par moi | `folgen_vor_geste` |
| `zwilling:neue_baustelle_termin_1224` | JUMEAU-3 | Zwilling-Steuerung › Vergleich : carte « Ab wann geht ein ganzes Team? » (propose aujourd'hui, 24.12., comme premier jour) | `neue_baustelle_termin` |
| `zwilling:ziel_alle_quellen_1224` | JUMEAU-3 | « Alle Quellen gelesen » au lieu de « nicht gelesen » | `ziel_alle_quellen` |
| `zwilling:ziel_mittel_suche_1224` (après la précédente) | JUMEAU-3 | « Mit diesem Team » sous chaque variante, option Langzeitmiete | `ziel_mittel_suche` |
| `zwilling:ziel_mittel_stunden_1224` (après les deux) | JUMEAU-3 | 576 → 504 Std., « 72 Std. nicht mitgezählt » | `ziel_mittel_stunden` |
| `zwilling:ziel_fahrer_zuerst_1224` (après les deux premières) | JUMEAU-3 | aucune différence à l'écran sur ce monde (attendu par sa fiche), rien de cassé | `ziel_fahrer_zuerst` |

Déjà allumées à la construction : `perf:brotli_1221`, `perf:ma_leicht_1223`.

## 1 bis. La cloche de l'Administrator (24.12. au soir), jouée dans l'app montée à 390 et 1440

Lot : `c4/k7-glocke-kopien-1224` @ bb951f9075d. Sans migration, App.jsx non touché.

| Clé | Constat | Images |
|---|---|---|
| `fix:glocke_eigene_kopie_1224` | **Répare un défaut présent en production.** Un avis envoyé à plusieurs services pouvait manquer en entier chez l'Administrator, même un Arbeitsunfall critique : `glocke:noetig_1208` cachait la seule copie gardée quand elle était adressée à un autre service. Clé allumée, l'avis s'affiche. Même réparation pour la Geschäftsführung et la Teamleitung (essais, pas joué à l'écran) | `glocke-eigene-kopie` |
| `glocke:kopien_zusammen_1224` | Un clic sur « Zur Kenntnis genommen » règle les trois copies (lu dans la base du banc). « Ablehnen » et « Erinnern » : essais verts, pas joués à l'écran | `glocke-kopien-zusammen-on` |

Sans clé, dans le même lot : une confirmation faite sans réseau garde l'heure du clic.

## 1 ter. Le Wochenplan à deux (24.12. au soir), joué avec deux navigateurs à 390 et 1440

Lot : `c4/k7-feld-merge-1224` @ 7cb3e33e721, réuni avec c4/zug38-stand-2215. Sans migration. App.jsx reste à 22520 lignes.

| Clé | Constat | Images |
|---|---|---|
| `fix:wochenplan_beides_gespeichert_1224` (éteinte) | Deux personnes changent deux champs : les deux restent, avec ou sans la clé ; clé allumée, l'écran le dit en une phrase. Les deux changent le même nom : une question au lieu de cinq, un clic vaut pour toute la semaine. Au téléphone, la question s'ouvre dans la feuille du Kasten ; clé éteinte, son bouton est couvert et ne se laisse pas toucher | `wochenplan_zu_zweit-beides`, `wochenplan_zu_zweit-gleich` |

## 1 quater. Les six clés à suivre (COORD, 24.12. au soir)

App montée sur le train 38 et mon lot, données inventées, 390 et 1440, clé allumée.

| Clé | Constat | Images |
|---|---|---|
| `material:papierkorb_1224` (allumée au train 37) | **Marche.** Un article supprimé part avec son mouvement, puis revient avec lui (lu dans la base du banc). « Material-Dashboard zurücksetzen » (Geschäftsführung) : 3 mouvements et 1 Rückgabe partent, puis reviennent | `material_papierkorb-frage`, `-artikel`, `-journal` |
| `lohn:azk_abbau_monatsende_1224` (allumée au train 37) | **Le réglage marche** : « erst am Monatsende » se choisit, s'enregistre et se relit. L'effet sur un mois entier est joué (§ 1 sexies). Pas joué : l'edge `lohnkosten-rechnen` | `azk_abbau` |
| `josan:stimme_haus_1224` | éteinte, FONCTIONS-2 la corrige encore pour le Mitarbeiter : pas jouée | |
| `josan:wily_startseite_1224`, `josan:wily_plattform_1224`, `josan:wily_lernt_1224` | code absent de `c4/zug38-stand-2215` : rien à jouer encore | |

## 1 quinquies. La ligne « n Sachen gelernt » à la première ouverture de la ville

Lot : `c4/k7-stadt-gelernt-1224` @ 12030732f10 (base c4/zug39-stand-2258). Sans migration, App.jsx non touché, pas de nouvelle clé (`zwilling:ein_gedaechtnis_1224`). Joué avec la page de la ville de ff81f91e206, à 390 et 1440 : le nombre lu en retard exprès, la ligne manque 3 fois sur 3 sans le lot et elle est là 4 fois sur 4 avec. Tant que la page de la ville du train ne contient pas cette ligne, rien ne se voit. Images : `gedaechtnis-stadt-erste-oeffnung-on`.

## 1 sexies. L'AZK-Abbau sur un mois entier (25.12., 00:45)

Joué dans l'app montée, compte Lohn, une personne inventée : décembre 184 h (16 h au compte), janvier 88 h sur 168 h, 15 €/h. L'heure de l'app est avancée. Chiffres calculés à la main, tous retrouvés à l'écran.

| Moment, réglage | Proposition | Compte | Brutto |
|---|---|---|---|
| 15.01., « erst am Monatsende » (1440 et 390) | aucune, « Der Monat läuft noch. Der Vorschlag kommt am Monatsende. » | 16 h → 16 h | 1.320 € (80 h) |
| 31.01., 23:59, même réglage | aucune | 16 h → 16 h | 1.440 € (88 h) |
| 01.02., 00:00, même réglage | 16 h, + 240 € | 16 h → 0 h | 1.680 € |
| 15.01., « sofort », sans réglage, ou clé éteinte | 16 h, + 240 € | 16 h → 0 h | 1.560 € |
| 10.02., « kein Vorschlag » | aucune, « wird von Hand gewählt » | 16 h → 16 h | 1.440 € |

**La clé fait ce que dit sa fiche.** Sans réglage du Lohnmanager, elle ne change rien. Le choix à la main n'est pas joué à l'écran ; son calcul est tenu par l'essai. L'edge `lohnkosten-rechnen` n'est pas joué. Images : `azk_monat-15-januar`, `azk_monat-1-februar`.

## 2. PRÊTE SOUS CONDITION (pas à allumer sans décision)

| Clé | Constat |
|---|---|
| `perf:css_kritisch_1221` (build) | Le défaut « Profil wählen » est corrigé. Écrans de démarrage : 0 différence à 320, 390, 412, 1440. Premières pages des 15 profils : 30 rouges avant ma liste, 0 après (390, 1440 ; aussi 768 et sombre en échantillon). **Mais elle désactive `perf:css_datei_1223`, allumée** (le code les exclut), et la vitesse n'a pas été remesurée entre les deux. Fusionner `c4/k7-cles-1224` d'abord ; toute retouche de `styles.js` demande `css-kritisch.mjs --erneuern`. Images `css_kritisch-wahl` |

## 3. NON JOUÉES À L'ÉCRAN (essais existants verts, sauf mention) : PAS dans la liste

`lohn:wieder_offen_zeigen_1224` (A6) · `kraftstoff:nicht_durchgefuehrt_lesen_1224` (A6 ; le rouge ci-dessus est dans ses essais) · `tank:beleg_ausgang_1224` (MA-3) · `abwesenheit:nach_maid_1224` (h199, migration 003500) · `urlaub:einheit_jahreswechsel_1224`, `urlaub:prorata_fiche_1224`, `urlaub:rueckgabe_einheit_1224`, `urlaub:uebertrag_halbtag_1224` (h200 ; changent des soldes en jours, avant le 31.12.) · `josan:namen_1224`, `josan:stadt_bereit_1224`, `josan:stimme_geraet_1224`, `josan:wily_stimme_1224` · `server:selbstheilung_1224` (migration 005700) · `zwilling:ruhe_1224`, `zwilling:wege_messen_1224` · `perf:huelle_leitstand_1123` (build ; sa fiche dit « aus »)
Code absent de cette branche, aucun essai lancé : `planspiel:bisher_orte_1224` (`c4/ruhe-app-1224` et autres), `lohn:ablage_monat_1224` (`c4/lohn-ablage-monat-1224`).

## 4. Réglé, relu à 18:00

Les cinq clés que ce paragraphe signalait sont absentes de la carte de production de 18:00, donc éteintes (relu par COORD). Rien à faire. La table de 11:48 que j'avais était dépassée.

## 5. EXCLUES

| Clés | Raison |
|---|---|
| `concept:v2_events_factures_1219` | aucun écran ne l'importe (vérifié) : rien à voir ; fiche « aus, décision du Chef » |
| `lohn:krank_tag_antwort_1224`, `zeitbefund:abrechnung_*` (3), `lohn:nachtrag_ausgleich_1224`, `lohn:schon_ausgezahlt_frage_1224`, `lohn:abzug_erstattung_1224`, `kraftstoff:teil_rueckforderung_1224`, `lohn:vertrag_anteilig_1223`, `vernetzung:wirkung_lohn_1217` | montants de paie ou remboursements |
| `notifications:purge_gelesen_1216`, `verlauf:personendaten_ohne_wert_1223` | effacement de données |
| `fix:rollen_recht_1219`, `zwilling:ja_nur_zustaendige_1223`, `planspiel:rechte_pult_1223`, `planspiel:personalkosten_summe_1223`, `rechte:gesundheit_lesen_katalog_1122`, `ln:sakra_aendern` | droits |
| Les 14 du Chef (dont `autopilot:geld_1214`, jamais), `concept:v2_erstes_bild_1219`, `nav:*_1223`, `planung:vertrag_kontingent_sperre_1119`, celles qui dépendent de `arbzg_streng`, les 5 éteintes du 24.12. au matin | refus du Chef |
| `gf:profil_v2`, `zeit:zf_mineurs`, `auth:ma_sitzung_id`, `kvs:lohnsaetze` | verrouillées dans le code |
| `sicherung:ohne_dateien_1223`, `dateien:zeiger_1223` | attendent une sauvegarde de nuit vérifiée (SRV2) |
| `smart.kein_modell`, `planspiel:direkt_vorrat_aus_1223`, `fix:ma_suche_ersatz_1218` | interrupteurs de panne |
| `kraftstoff:alarm_server` | traitée par quelqu'un d'autre |

## 6. Suite : images de trois clés (24.12., soir)

App montée depuis `c4/zug34-stand-2055` @ 0968caa0298, données inventées, clé éteinte puis allumée, `seite:ein_block_1224` et les autres clés éteintes retirées. Rien allumé, aucune vraie base, aucun calcul corrigé. Images dans `bilder-CLES-K7/`, noms en `…-on|off-1440|390[-dunkel].jpg`.

### `material:verlust_lohnabzug_1224` (migration 20261224011300)
**Marche**, 1440 et 390, clair et sombre : « Verlust melden » (Material › QR-Verfolgung) montre la perte et « Lohnabzug vorschlagen » ; formulaire prérempli (personne, 40,00 € = 2 × 20 €, motif) ; question de confirmation ; chez le Lohn « Abzüge aus Fuhrpark und Material (1) », « Bestätigen », puis « Vom Lohn abziehen? », puis liste à 0 ; Statistik « brutto 40,00 €, vom Lohn einbehalten 40,00 €, netto 0,00 € ». Éteinte : pas de bloc, liste « Fuhrpark-Abzüge », pas de ligne.
**Défaut / à savoir** : la ligne de la Statistik **n'apparaît pas avec la clé seule** : il faut aussi `statistik:kosten_voll_1224`, absente de la table de 11:48 et non nommée par la fiche. (Sur une page Material, un refus 403 `planspiel_qm_woche_lesen` a été relevé une fois, sans effet visible.)
Images : `verlust-blatt`, `verlust-vorschlag`, `verlust-frage`, `verlust-vorgeschlagen`, `verlust-lohn`, `verlust-lohn-frage`, `verlust-lohn-bestaetigt`, `verlust-statistik` (clé seule : sans ligne), `verlust-statistik-kosten_voll`.

### `zwilling:ein_gedaechtnis_1224`
**Marche** : Lage de Smart, « 4 Sachen gelernt. · Ansehen » sous « Bei dir », la page s'ouvre sur place ; Wily, la porte et la réponse à « Was hast du gelernt? » ; même nombre partout ; 1440 et 390, clair et sombre. Éteinte : ni porte ni page, Wily répond comme avant. Sur la Lage la ligne n'arrive qu'après la lecture (absente après 6 s, là ensuite).
**Défauts** :
1. **Ville, sur zug34 : aucune ligne** dans la maison Gedächtnis. La page de la ville de cette branche ne contient pas `gelerntEins` (elle est dans `ff81f91e206`, branches `c4/stadt-zug33-1224` et `c4/stadt-kontrolle-pm-1224`).
2. Avec la page de `ff81f91e206` posée dans une copie du build : la ligne **manque à la première ouverture** de la ville (vu à chaque passage de la dernière série), et apparaît le plus souvent à la 2e ou 3e ; à 1440 clair elle a manqué trois fois de suite dans un passage. Cause lue dans le code, non prouvée par un essai : `Host.jsx` lit le nombre sans attendre (`gelerntFuerStadt(...).then`), la page est déjà servie. Quand elle est là, « Ansehen » ouvre Wily avec la question écrite dans le champ.
Images : `gedaechtnis-lage`, `-lage-offen`, `-wily`, `gedaechtnis-stadt-haus` (zug34, sans ligne), `gedaechtnis-stadt-haus-zug33`, `-stadt-zeile-zug33`, `-stadt-wily-zug33` (les autres `gedaechtnis-stadt-*` sont des essais intermédiaires de la même vue). La ville est sombre par elle-même.

### `ma:plan_geoeffnet_1224` (migration 20261224009600)
**Marche**, 390 clair et sombre : sous la semaine (onglet « Plan ») « Das Büro sieht, wann du deinen Plan geöffnet hast. » ; une ligne écrite dans `ma_plan_geoeffnet`. Éteinte : pas de phrase, 0 ligne, 0 appel. Aucun défaut vu. La fiche de la personne dans la ville n'a pas été jouée.
Images : `plan_geoeffnet-woche`.
