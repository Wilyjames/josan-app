# INNEN-BRANCHEMENT 1220 — relevé des sources et des liens des intérieurs (ordre n°102, mission 1)

**En tête (3e envoi, ordre n°107 — CARTE DE LA PROD) : 26 sources « nicht gelesen » (22 dans les intérieurs + 4 dans l'écran Organisation) + 11 sources branchées mais non prouvées au banc · 2 liens « ne marche pas » (`kasten:<n>` dans Wochenplan et Berichte ; corrigé par L1 sous clé AUS) + 2 intérieurs sans « Ablauf öffnen » (Mitarbeiter, Zwilling) · Zurück : marche (non reproduit, nur Bild AN compris).**

**4e envoi (ordre n°112, prod `cce401ff34`)** : `cce401ff34` (`reprise/c2-hotfix-h9-1220`) fusionnée dans cette branche (merge simple ; générés `--pruefen` = 0). Carte = `CLES-PROD-1330.tsv` + les 40 clés allumées depuis 13:30Z (n°109, n°110, n°111, n°112), mises « an » : liste et provenance dans `docs/plan-1217/compte3/CLES-AJOUTEES-CCE401-1220.txt` (2076 clés, 1545 « an »). **Écart déclaré** : n°110 ne liste pas les 30 clés du train 7 ; je les ai reconstituées (fiches `docs/schalter` ajoutées entre `81f759f832` et `cce401ff34`). **Résultat : le relevé est identique à l'octet** à celui du 3e envoi (sur `d427e8be69`), avec la carte de 13:30 comme avec la carte complétée. Écran Organisation : identique aussi. Aucune de ces 40 clés ne touche une source ou un lien des intérieurs. `concept:v2_zwilling_echt_1218` reste absente (`CLES-ETEINTES-APRES-T7-1320.tsv`). Les en-têtes et tableaux ci-dessous valent donc pour `cce401ff34`.

**Base et clés de ce relevé (n°107)** : code de la prod `d427e8be69` (TRAIN 7, `reprise/c2-hotfix-sd-1220`), fusionné dans cette branche (merge simple). Carte = `docs/plan-1217/controle/CLES-PROD-1330.tsv` (mesure de COORD2, `read_from` lu à 13:30Z ; trouvé sur `reprise/plan-1217` @ b9fd56b98a), prise TELLE QUELLE : 2036 clés (1505 « an », 384 « ein », 22 « aus »…). Toutes les `planspiel:innen_*`, `fix:planspiel_innen_*`, `concept:planspiel_innen_univers_1220` et `fix:planspiel_innen_nur_bild_1220` sont « an » ; `planspiel:innen_projekte_1218` est absente (AUS). Banc : `RELEVE_KARTE=<tsv> scripts/c3-innen-releve-1220/releve.test.jsx`.
**Résultat avec la carte prod** : les sources lues / « nicht gelesen » sont EXACTEMENT celles du tableau ci-dessous (même liste, intérieur par intérieur). Ce qui change : chaque intérieur s'ouvre dans l'univers (`UniversAnsicht`, mode nur Bild : le dessin d'abord, la fiche d'un objet par un clic ; les liens et « Ablauf öffnen » sont dans la fiche). Liens par le pont : mêmes résultats (seuls `kasten:<n>` sont morts). Zurück, VRAIE ville de la scène du dépôt sur d427e8be69, univers + nur Bild AN : Mitarbeiter, Berichte (maison → fiche → lien → niveau 1), Fuhrpark, Material, QM : `1->0`, `0->ville`, 0 erreur de page.
**Écran Organisation en prod** : `concept:v2_profile15_ecran_1220` est AN (l'écran est visible) ; `concept:v2_zwilling_echt_1218` est ABSENTE → la RPC `zwilling_buero_offen_lesen` refuse côté serveur (55000) : même avec le lot Organisation AN, « Konten » resterait « nicht gelesen » tant que cette clé n'est pas AN.

**En tête (mise à jour 20.12., 2e envoi) : 26 sources « nicht gelesen » (22 dans les intérieurs + 4 dans l'écran Organisation) + 11 sources branchées mais non prouvées au banc · 2 liens « ne marche pas » (`kasten:<n>` dans Wochenplan et Berichte ; corrigé par L1 sous clé AUS) + 2 intérieurs sans « Ablauf öffnen » · Zurück : marche partout (non reproduit, univers AN et nur Bild AN compris).**

**Correction du 1er envoi** : j'avais compté 4 liens morts (`kasten:<n>` et `baustelle`, dans Wochenplan et Berichte). Mesure refaite avec la vue réelle : le lien d'un objet `innen: "baustelle"` est rendu `innen:baustelle` (pas `baustelle`) et il ouvre l'aperçu des Baustellen de la KW → **marche**. Mon premier banc ouvrait la valeur brute `baustelle`. Restent 2 liens morts : `kasten:<n>`.

20.12.2026, compte 3, fenêtre P-INNEN-RELEVE. Base : prod `af681c95c5` (branche `reprise/c2-hotfix-bau-1220`, `git rev-parse` = af681c95c5b3ff0e41ea492363c504d054e6db3a). Aucune correction. Aucun accès à la prod, à staging ni à Supabase.

## Écarts déclarés
1. **État des clés en prod : non lisible dans ce commit.** `schalterManifest.json` liste les clés que le code lit, pas leur valeur ; les extraits de carte prod présents (`clesAnProd.txt`, `karte-prod-r0-1219.json`, `prod-an-extrait-n.json`, tous du 19.12) ne portent AUCUNE clé `planspiel:innen_*`. Décision : le relevé prend **toutes les clés `planspiel:*` et `fix:planspiel_*` du code AN** (77 littéraux relevés dans `src/modules/planspiel1215`, `src/lib`, `src/modules/v2`), **sauf** `planspiel:innen_projekte_1218` (reste AUS) et `concept:*` (dont `concept:planspiel_innen_univers_1220`, AUS). Variante calculée aussi : les `fix:*_1220` AUS (colonne « sans 1220 »).
2. **Pas de jsdom dans ce dépôt** (`npm ls jsdom` : absent ; l'environnement vitest du projet n'a pas de DOM). Le banc passe par le vrai pont (`innenMotorBauen#lesen`, ce que `onZiel` ouvre) et rend la vraie vue par `renderToStaticMarkup` ; les clics sont prouvés par la cible ouverte, pas par un clic DOM.
3. **Scène inventée, stockage local vide** : les lectures par `sGet` rendent vide ou null, les RPC ne partent pas. Une source branchée qui passe par le serveur sort donc « nicht gelesen » au banc : elle est classée « branchée, non prouvée » (pas comptée dans les 22).

Banc : `scripts/c3-innen-releve-1220/releve.test.jsx` (vitest, projet `baenke`, `RELEVE_KEYS`, `RELEVE_OUT`, `RELEVE_OHNE_1220`). Profil chefin, heute 16.12.2026, scène KW 51 du banc des domaines (`wocheKw51`). Sorties filtrées (montants, heures).

## Tableau des sources (17 intérieurs + Projekte)
Légende : **lue** = l'hôte la lit et le lecteur l'accepte au banc ; **branchée, non prouvée** = une lecture existe sous clé AN, rien au banc faute de serveur ; **nicht gelesen** = aucune lecture dans l'hôte.

| intérieur | source | statut (clés prod) | sans `fix:*_1220` | d'où vient la donnée / pourquoi pas lue |
|---|---|---|---|---|
| Anträge | antraege | branchée, non prouvée | idem | `innenAntraegeLesen1220.js` : `state:sonstige_antraege` (sGet) |
| Anträge | mitarbeiter | lue | lue | Stammdaten (`innen.js#innenQuellen`) |
| Anträge | signale | **nicht gelesen** | idem | aucune lecture (`innenQuellenJe.js#NICHT_HIER.signale`) |
| Baustelle | baustellen, mitarbeiter, schichten, dossiers | lue | lue | Stammdaten, Wochenplan (`_schichten.js`), `host/quellen.js` |
| Baustelle | fahrzeuge | lue | nicht gelesen | `innenQuellen1220.js` (fzliste) |
| Baustelle | unterkunft | lue | nicht gelesen | `innenListenBaustelle1220.js` (unterkunftRepository) |
| Baustelle | tagesberichte, ln | branchée, non prouvée | nicht gelesen | `innenBauLesen1220.js` (RPC / sGet) |
| Baustelle | material, lager | **nicht gelesen** | idem | aucune lecture : n'existent que dans le Wochenplan (`days.mat`, exclus par la liste blanche de `_schichten.js`) |
| Baustelle | signale | **nicht gelesen** | idem | aucune lecture (section Signale : « nicht gelesen ») |
| Berichte | weeks, baustellen | lue | lue | Wochenplan, Stammdaten |
| Berichte | tbStand | branchée, non prouvée | idem | `innenQuellen1220.js` : RPC `tagesbericht_stand` |
| Berichte | signale | **nicht gelesen** | idem | aucune lecture |
| Fahrgemeinschaft | fahrgemeinschaften, vorschlaege, probleme | lue | lue | `JE_DOMAENE` (fahrgemeinschaft/repository) |
| Fahrgemeinschaft | baustellen, mitarbeiter | lue | lue | Stammdaten |
| Fahrgemeinschaft | signale | **nicht gelesen** | idem | aucune lecture |
| Finanzen | rechnreg | branchée, non prouvée | idem | `innenFinanzenLesen1220.js` (sGet) |
| Finanzen | baustellen | lue | lue | Stammdaten |
| Finanzen | signale | **nicht gelesen** | idem | aucune lecture |
| Fuhrpark | uebersicht, mitarbeiter | lue | lue | `JE_DOMAENE` (fuhrparkRepository.uebersicht), Stammdaten |
| Fuhrpark | fahrten | lue | nicht gelesen | `innenQuellen1220.js` (fuhrpark/logic) |
| Fuhrpark | signale | **nicht gelesen** | idem | aucune lecture |
| Kommunikation | nachrichten, faeden | branchée, non prouvée | idem | `kommunikationQuelle.js` (sGet / supabase) |
| Kommunikation | signale | **nicht gelesen** | idem | aucune lecture |
| Kraftstoff | leitstand, fahrzeuge | lue | lue | `JE_DOMAENE` + `innenQuellen1220.js` (kraftstoffRepository) |
| Kraftstoff | baustellen, mitarbeiter | lue | lue | Stammdaten |
| Kraftstoff | signale | **nicht gelesen** | idem | aucune lecture |
| Material | uebersicht, baustellen, mitarbeiter | lue | lue | `JE_DOMAENE`, Stammdaten |
| Material | verwaltung | lue | nicht gelesen | `verwaltungLesen1220.js` |
| Material | signale | **nicht gelesen** | idem | aucune lecture |
| Mitarbeiter | mitarbeiter, schichten, dossiers | lue | lue | Stammdaten, Wochenplan, `host/quellen.js` |
| Mitarbeiter | tankanfragen | lue | nicht gelesen | `innenQuellen1220.js` (Leitstand, vue fuel) |
| Mitarbeiter | unterkunft, fahrgemeinschaft | lue | nicht gelesen | `innenListen1220.js` |
| Mitarbeiter | antraege, tagesberichte, nachrichten | branchée, non prouvée | nicht gelesen | `innenQuellen1220.js` (sGet / RPC) |
| Mitarbeiter | ln | **nicht gelesen** | idem | aucune lecture : le LN ne porte pas l'id de fiche du Mitarbeiter (lien compte ↔ fiche absent) |
| Mitarbeiter | (section Signale) | **nicht gelesen** | idem | le lecteur n'a pas de source Signale |
| Profil (chefin) | dossiers | lue | lue | `host/quellen.js` |
| Profil | schirme | **nicht gelesen** | idem | forme dérivée, aucune lecture (`NICHT_HIER.schirme`) |
| Projekte (OFF) | projekte, nachtraege, weeks, baustellen, signale | intérieur AUS (relevé seul) | — | `JE_DOMAENE.projekte` existe ; clé `planspiel:innen_projekte_1218` AUS → « Dieses Innere ist ausgeschaltet. » |
| QM | nichtkonformitaeten | lue | lue | `JE_DOMAENE` + `innenQuellen1220.js` (nkStatus) |
| QM | auditmappen, schulungen | lue | nicht gelesen | `qmLesen1220.js` |
| QM | unfaelle | branchée, non prouvée | nicht gelesen | `qmLesen1220.js` (arbeitsunfall/repository) |
| QM | einweisungen | **nicht gelesen** | idem | aucune lecture : la seule source est la paie (interdite à l'intérieur) |
| QM | baustellen, mitarbeiter | lue | lue | Stammdaten |
| QM | signale | **nicht gelesen** | idem | aucune lecture |
| Signale | karte, mitarbeiter | lue | lue | carte `read_from`, Stammdaten |
| Signale | meldungen | **nicht gelesen** | idem | `notificationsRepository.list(who)` demande l'identité de l'appareil, hors de l'hôte |
| Unterkunft | unterkuenfte, baustellen, mitarbeiter | lue | lue | `JE_DOMAENE`, Stammdaten |
| Unterkunft | signale | **nicht gelesen** | idem | aucune lecture |
| Verwaltung | verwaltung, mitarbeiter | lue | verwaltung : nicht gelesen | `verwaltungLesen1220.js`, Stammdaten |
| Verwaltung | signale | **nicht gelesen** | idem | aucune lecture |
| Wochenplan | weeks, baustellen, mitarbeiter | lue | lue | Wochenplan du Leitstand, Stammdaten |
| Wochenplan | sperren | **nicht gelesen** | idem | `innen.js#innenQuellen` passe `sperren: null` : aucune lecture complète des Sperren |
| Wochenplan | signale | **nicht gelesen** | idem | aucune lecture |
| Zwilling | profilNamen | lue | lue | `host/quellen.js` / DROLE_LABEL |
| Zwilling | familie, live | **nicht gelesen** | idem | aucune lecture (`NICHT_HIER.live`) ; section Gesten : « nicht gelesen » |

« Keine Einträge » : aucune ligne au banc (la scène est vide ; les sources lues y rendent 0, ce qui prouve la lecture, pas le contenu de la prod).

## Tableau des liens
| intérieur | maison → intérieur | fiche → intérieur suivant | Zurück | Ablauf öffnen |
|---|---|---|---|---|
| Anträge | marche (15/15) | aucun lien objet dans la scène | marche | marche (11, ouvre l'Ablauf) |
| Baustelle | marche (14/14) | liens = adresses d'écran (Wochenplan), pas d'intérieur | marche | marche |
| Berichte | marche (47/47) | **ne marche pas** : `kasten:<n>` (pastille grise « Kein eigenes Inneres » : ni la vue ni le pont ne connaissent la sorte « kasten ») ; `innen:baustelle` → aperçu des Baustellen de la KW : marche ; `baustelle:<id>` : marche | marche | marche |
| Fahrgemeinschaft | marche (9/9) | aucun lien dans la scène | marche | marche |
| Finanzen | marche (45/45) | aucun lien dans la scène | marche | marche |
| Fuhrpark | marche (37/37) | aucun lien dans la scène | marche | marche |
| Kommunikation | marche (11/11) | aucun lien dans la scène | marche | marche |
| Kraftstoff | marche (23/23) | aucun lien dans la scène | marche | marche |
| Material | marche (27/27) | aucun lien dans la scène | marche | marche |
| Mitarbeiter | marche (4/4) | lien = adresse d'écran (Wochenplan) | marche | **ne marche pas** : le modèle n'a aucun Ablauf (pas de bouton) |
| Profil | marche (185/185) | liens = adresses d'écran | marche | non prouvé (1 texte, aucun Ablauf au modèle) |
| Projekte (OFF) | 0/44 : AUS (voulu) | — | « Zurück » du cadre seul | — |
| QM | marche (46/46) | aucun lien dans la scène | marche | marche |
| Signale | marche (202/202) | marche (12/12 testés : ablauf:*, profil:*) | marche | marche |
| Unterkunft | marche (17/17) | aucun lien dans la scène | marche | marche |
| Verwaltung | marche (34/34) | aucun lien dans la scène | marche | marche |
| Wochenplan | marche (93/93) | **ne marche pas** : `kasten:<n>` (Schicht → son Kasten : pastille grise) ; `innen:baustelle` et `baustelle:<id>` : marche | marche | marche |
| Zwilling | marche (400/400 testés sur 474) | aucun lien | marche | **ne marche pas** : 0 Ablauf au modèle |

**Zurück « figé »** : **non reproduit.** Preuves :
- banc de rendu (17 vues, univers AUS) : le bouton est actif, avec ou sans `onZurueck` ;
- scène locale `scripts/c3-zurueck-szene/szene.html` + `run.mjs` (vrai `innenMotorBauen` + `InnenSchicht` + vues réelles, Chromium 390, vite local, données inventées), variantes univers AUS, `concept:planspiel_innen_univers_1220` AN, et `fix:planspiel_innen_nur_bild_1220` AN, 10 intérieurs : niveau 1 → Zurück → niveau 0 → Zurück → la ville, à chaque fois ; en Bild, maison → fiche → lien → niveau 1 → Zurück → niveau 0 ;
- VRAIE ville de la scène du dépôt (`host/__tests__/browser/planspiel.html`, `scripts/c3-zurueck-szene/stadt.mjs`, clé univers ajoutée à la volée dans le navigateur, aucun fichier changé ; vue univers bien montée : `data-univers` présent) : Wochenplan, Mitarbeiter, Berichte, Fuhrpark, univers AUS / AN / nur Bild AN : `1->0`, puis `0->ville`, aucune erreur de page.
- Non mesuré : les montages Quartiere / Zentrale (le bouton « Quartiere » n'apparaît pas dans la scène avec `?montage=1`). C'est le seul chemin où Zurück efface d'abord une `auswahl` (`host/innenSchicht.jsx:140`) : à relever sur une capture du Chef. **L7 n'est donc pas codé.**

## Écran Organisation (V2 Digitaler Zwilling, mode « Organisation »)
Monté par `src/modules/v2/ansicht/zwilling/V2Zwilling.jsx:399` sous `concept:v2_profile15_ecran_1220`, SANS `daten` → `organisationBild({ tabelle: rechteTabelle(), konten: null, abwesend: null, plagen: null })` (`src/modules/v2/arbeit/organisation.js:76`), et `alleProfile({})` sans `fakten`. Banc : `scripts/c3-innen-releve-1220/organisation.test.jsx` (profil chefin, table des droits inventée ou absente).

| chiffre (15 profils) | statut | d'où / pourquoi |
|---|---|---|
| Profil (Rechte) | lue | `lib/rechteSpeicher.js#rechteTabelle` (table lue par l'app) ; table absente → « Rechte nicht gelesen » (15/15) |
| Konten | **nicht gelesen** (15/15) | `konten` jamais passé : aucune lecture des comptes par profil |
| Personen (+ « mit mehreren Funktionen », « Funktion besetzt ») | **nicht gelesen** (15/15) | même source `konten` ; `abwesend` jamais passé (« Abwesend » seulement, jamais le motif) |
| Kapazität aus Arbeitszeiten | **nicht gemessen** (15/15) | `plagen` (plages de travail) jamais passé |
| Ergebnisse (34 valeurs) | **nicht gelesen** (34/34) | `alleProfile({})` : aucun `fakten` par profil n'est lu |

## Lots
- **L1** `fix:planspiel_innen_liens_kasten_1220` (AUS) : branche `c3/p-innen-liens-kasten-1220` @ e94a45ba11 (contient af681c95c5 ; fichiers générés refaits). Fiche `docs/schalter/fix-planspiel-innen-liens-kasten-1220.md`.
- **Organisation** `fix:planspiel_innen_organisation_1220` (AUS) : branche `c3/p-innen-organisation-1220` @ 89fe857c5b (contient af681c95c5). AN : Konten par profil lus (`zwilling_buero_offen_lesen`, la lecture de l'écran Büro) ; restent « nicht gelesen » / « nicht gemessen », déclarés : lohn (exclu par le serveur), Personen et Abwesend (aucun lien compte → personne, aucune absence hors paie), Kapazität (aucune plage de travail du bureau dans l'app), Ergebnisse (aucun fait hors paie). Fiche `docs/schalter/fix-planspiel-innen-organisation-1220.md`.
- **L7** (Zurück) : non codé, BESOIN (chemin exact du Chef).
