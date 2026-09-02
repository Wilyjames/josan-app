# V10 · DIGEST (machine : généré le 2026-09-02 23:15 · main : relu et complété le 2026-09-03 par le tick doc-DIGEST)

L'état du chantier en une page. Le corps est CALCULÉ par
`scripts/v10/greffier/greffier.mjs` ; les blocs marqués « ✍ MAIN » ne le
sont PAS encore et le Greffier les EFFACERA à sa prochaine passe.

> ✍ MAIN · 03.09, tick doc-DIGEST. Fait mesuré ce matin : le Greffier ne
> sait rien de la nuit des agents (32 mesureurs, 245 défauts, K-1452..K-1542)
> ni de l'état de la suite ; il ne calcule que 4 organes, les dossiers et
> l'arbre. Tant que `greffier.mjs` (hors de ma propriété) n'apprend pas à
> les compter, ces blocs sont tenus à la main et se re-perdent à chaque
> `node scripts/v10/greffier/greffier.mjs`. C'est nommé, pas caché.

ÉTAT DES ORGANES — chaque verdict porte SON heure, jamais celle de la page
(un VERT de 15h56 ne dit rien de la nuit qui a suivi) :

| organe | verdict | mesuré le | ce que le verdict dit vraiment |
|---|---|---|---|
| complétude (G1/G4/G6/G7) | ROUGE | 2026-09-03 (rejoué par ce tick) | `node scripts/v10/gardes/vollstaendigkeit.mjs` sort 1 |
| Porte | ROUGE | 2026-09-02 22:45 (CONTROLE) | P1 eslint n'a PAS jugé le code : 207 fichiers touchés, « Die Befehlszeile ist zu lang » — un ROUGE d'OUTIL, pas de code |
| Œil | VERT | 2026-09-02 18:08 | pixels IDENTIQUES, base `localhost:4173` — AVANT la nuit des agents |
| SCHIRM | VERT (PRODUKTION) | 2026-09-02 15:56 | UNE seule sonde jouée (`lohn-a1-freigabe-gesperrt`) — un VERT d'une sonde n'est pas un VERT d'écran |

DOSSIERS : 26/26 rédigés.

> ✍ MAIN · 03.09, tick doc-DIGEST. Né du fait que la page annonçait
> « Porte ROUGE » sans dire POURQUOI : le rapport
> `PORTE-LETZTER-LAUF.json` porte `etapes[0].queue = "Die Befehlszeile ist
> zu lang"`. Un lecteur pressé lisait « le code est cassé » là où l'outil
> n'avait rien pu lire. Même cécité pour Œil et SCHIRM, dont l'heure
> n'apparaissait pas : c'est corrigé au tableau ci-dessus.

LA NUIT DES AGENTS (02→03.09) — ✍ MAIN, non calculé par le Greffier.
Source : `docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md`.

  · 32 territoires, 144 agents (chasseurs + réfutateurs), 245 défauts
    rapportés — 112 graves, dont **73 CONFIRMÉS** par un réfutateur et
    39 réfutés ; 133 moyens/bas ; 362 mesures « sain » ; 85 fichiers de
    test écrits ; 59 questions de RÈGLE.
  · Registre : `K-1452..K-1524` portent les défauts (75 entrées de clef
    `agenten|…` mesurées dans KONSTATE.jsonl, de K-1452 à K-1542) ; le
    dossier des RÈGLES `K-1525..K-1542` est CLOS — Wilfrid a retenu
    TOUTES les recommandations.
  · Puis 45 agents de réparation ont réparé la quasi-totalité. Ordres :
    `INSTRUIT/AGENTEN/FIX-ARBEITSLISTE.json` (183) et `-2.json` (40)
    — 223 ordres au total, comptés ce matin.
  · Le registre a continué de courir après le bilan : dernier id mesuré
    **K-1576** (1581 lignes, 186 clôtures). Le bilan de la nuit n'est
    donc PAS la fin de l'histoire — relire le registre, pas la page.

CE QUE L'INSTRUMENT DOIT SAVOIR AVANT DE LIRE UN VERT OU UN ROUGE
— ✍ MAIN, né des 245 défauts de la nuit : plusieurs sondes et plusieurs
lectures de bilan mentaient sans le savoir.

  · **`it.fails` n'est pas un rouge.** Les bancs des agents
    (`src/**/__tests__/agenten-<territoire>-*.test.js`, **97 fichiers**)
    prouvent un défaut par `it.fails(...)` : le test PASSE tant que le
    défaut existe et se RETOURNE en `it(...)` le jour de la réparation.
    La suite compte **123 « expected fail »** ce matin — qui ne sont
    PAS des échecs. Toute lecture d'un bilan vitest qui les compte comme
    rouges MENT.
  · **Taille de la suite** : 769 fichiers de test, ~10 700 tests,
    **6 à 10 minutes**. Un timeout de 2 minutes sur cette suite est taré,
    pas prudent.
  · **Le mois se lit à l'horloge, jamais en dur.** La barre des mois porte
    TOUJOURS le mois courant (K-1417) ; une sonde CHOISIT son mois avant
    de lire, par l'outil partagé `scripts/v10/schirm/lohn-monat-suchen.mjs`
    (`monatMitZeileSuchen`, `monatSuchenNachLabel`), qui recule dans les
    mois. Aucune sonde ne compare le mois courant à une date figée : c'est
    gardé par le banc `v10.keine-sonde-friert-ein-datum-ein`.
  · **Écrans, tels qu'ils sont cette nuit** : Q25 — « + Mitarbeiter » ne
    pré-choisit plus 100 SI, la carte affiche « (offen) ». Q27 — les
    `<select>` de Kfz-Kosten / Versicherung / Ereignisse portent
    « — ⚠ TÜV abgelaufen ». Q22 — la loi du pouce se mesure sur le LABEL
    qui active, pas sur la case. Q06/Q41 — un profil inconnu ouvre
    « konto » avec `KEIN_PROFIL_TEXT`, JAMAIS le menu master. L'écran de
    connexion passe toutes ses chaînes par `tt` (six langues).
  · **Garde n158 élargie** : « aucune écriture sans Verlauf » ne couvre
    plus deux modules mais TOUS les repositories, par une liste `BEKANNT`
    (`src/__tests__/n158-kein-akt-ohne-spur.test.js`).
  · **Migrations : 53**, garde à 53 — vérifié ce matin
    (`ls supabase/migrations | wc -l` = 53). Deux posées le 02.09 :
    `20260902180000` (droit d'écrire `state:verwaltung`) et
    `20260902190000` (l'Einsatzleitung lit la paie).
    `scripts/v10/balayage/migration-anwenden.mjs` applique UNE migration
    nommée.
  · **Profil Chrome : chemin ABSOLU, toujours**, sous
    `~/JosanV10/couloirs`. Les chemins relatifs ont fabriqué `R08/` et
    `UserswilfrJosanV10profil/` à la racine du dépôt (K-0997).
  · **Un fichier de `proben/` ne contient qu'UNE sonde `*.schirm.mjs`**
    (K-0087). Une écriture rend TOUJOURS le sol dans un `finally`.

PRÉ-PHASE CORRECTIONS : 21 lignes ouvertes héritées de la v6
(détail : VORPHASE.md — les 21 lignes OPEN de `docs/TEST-ULTIME/RETEST-QUEUE.md`
re-comptées ce matin : 21, la page dit vrai), plus l'ADOPTION du worker 88 :
211 fichiers modifiés non commités dans l'arbre :

> ✍ MAIN · 03.09, tick doc-DIGEST. Cette liste date de la génération du
> 02.09 23:15 et se calcule par `git status --short` : ce tick a l'interdit
> git, il ne l'a donc PAS re-mesurée. Elle a très probablement bougé (les
> 45 agents de réparation ont écrit après elle). À traiter comme une photo
> datée, pas comme l'arbre de maintenant.
  docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-II.md
  docs/AUTOPILOT/V10/BALAYAGE-FAMILIE-III.md
  docs/AUTOPILOT/V10/DIGEST.md
  docs/AUTOPILOT/V10/MIGRATIONS-WACHE-LETZTER-LAUF.json
  docs/AUTOPILOT/V10/PORTE-LETZTER-LAUF.json
  docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl
  docs/AUTOPILOT/V10/SCHIRM-RONDE-A.json
  docs/AUTOPILOT/V10/VORPHASE.md
  docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md
  index.html
  public/manifest.webmanifest
  public/sw.js
  scripts/v10/moteur/ausgang.mjs
  scripts/v10/moteur/schleuse.mjs
  scripts/v10/porte/baumbewegung.mjs
  scripts/v10/porte/porte.mjs
  src/AuthGate.jsx
  src/__tests__/agenten-r01-datev-buchungsstapel.test.js
  src/__tests__/agenten-r06-die-rolle-die-nur-im-prototyp-existiert.test.js
  src/__tests__/agenten-r06-unbekanntes-profil-erbt-den-master.test.js
  src/__tests__/agenten-r08-adresse-und-repli.test.js
  src/__tests__/agenten-r13-faelle-blind-fuer-andere-baustelle.test.js
  src/__tests__/agenten-r22-stammdaten-spur-und-waisen.test.js
  src/__tests__/agenten-r23-anmeldeschirm-sechs-sprachen.test.js
  src/__tests__/agenten-r23-sitzung-passwort-und-profil.test.js
  src/__tests__/agenten-r24-die-schale-die-offline-luegt.test.js
  src/__tests__/agenten-r26-werksreset-und-ueberleben.test.js
  src/__tests__/agenten-rollen-geerbte-rolle.test.js
  src/__tests__/agenten-rollen-konto-ohne-profil.test.js
  src/__tests__/agenten-speicher-kollision-und-wiederherstellung.test.js
  src/__tests__/agenten-spur-stille-schreibungen.test.js
  src/__tests__/agenten-spur-verlauf-kern.test.js
  src/__tests__/i18n.coverage.test.js
  src/__tests__/n158-kein-akt-ohne-spur.test.js
  src/__tests__/n422-der-name-im-plan-hinterlaesst-eine-spur.test.js
  src/legacy/App.jsx
  src/lib/__tests__/agenten-zeit-anzeige-der-zeit.test.js
  src/lib/__tests__/agenten-zeit-monatsgrenze-und-mitternacht.test.js
  src/lib/__tests__/n404-die-tote-sitzung-schickt-nichts-nach.test.js
  src/lib/__tests__/roles.test.js
  src/lib/backup.js
  src/lib/baustellen-adresse.js
  src/lib/export/datev.js
  src/lib/format.js
  src/lib/geld.js
  src/lib/lohnsaetze.js
  src/lib/roles.js
  src/lib/storage.js
  src/lib/verlauf.js
  src/lib/woche.js
  src/modules/abschluss/__tests__/agenten-r05-verrous.test.js
  src/modules/abschluss/__tests__/agenten-r06-monatsabschluss-uebergeht-die-uebersteuerung.test.js
  src/modules/abschluss/__tests__/n240-die-fotografie-vergass-die-auszahlung.test.js
  src/modules/abschluss/components/MonatsAbschluss.jsx
  src/modules/abschluss/logic.js
  src/modules/abschluss/repository.js
  src/modules/abwesenheit/__tests__/agenten-r04-uebersicht-und-mahnung.test.js
  src/modules/abwesenheit/components/AbwesenheitWaechter.jsx
  src/modules/abwesenheit/components/AbwesenheitenView.jsx
  src/modules/abwesenheit/logic.js
  src/modules/anschlaege/__tests__/agenten-r16-aushang-identitaet.test.js
  src/modules/anschlaege/hooks.js
  src/modules/anschlaege/logic.js
  src/modules/anschlaege/repository.js
  src/modules/antraege/__tests__/agenten-r03-faelligkeit-am-fuenfzehnten.test.js
  src/modules/antraege/__tests__/agenten-r18-antrag-magasin.test.js
  src/modules/antraege/__tests__/agenten-r18-checkin-und-orphelins.test.js
  src/modules/antraege/__tests__/logic.test.js
  src/modules/antraege/logic.js
  src/modules/antraege/repository.js
  src/modules/antraege/timeline.js
  src/modules/bestaetigung/__tests__/agenten-r09-bilanz-zaehlt-doppelt.test.js
  src/modules/bestaetigung/__tests__/agenten-r09-nachtraegliche-woche.test.js
  src/modules/bestaetigung/__tests__/agenten-r09-relance-doppelt.test.js
  src/modules/bestaetigung/__tests__/rueck.test.js
  src/modules/bestaetigung/befehle.js
  src/modules/bestaetigung/components/UnbestaetigtBoard.jsx
  src/modules/bestaetigung/logic.js
  src/modules/bestaetigung/repository.js
  src/modules/bestaetigung/rueck.js
  src/modules/bestaetigung/versionierung.js
  src/modules/chat/__tests__/agenten-r16-chat-backends.test.js
  src/modules/chat/components/MaChatSchichten.jsx
  src/modules/chat/hooks.js
  src/modules/chat/logic.js
  src/modules/chat/repository.js
  src/modules/dateien/__tests__/agenten-r21-dokumentenqualitaet.test.js
  src/modules/dateien/__tests__/agenten-r21-postfach-und-fotos.test.js
  src/modules/dateien/components/BaustellenPostfach.jsx
  src/modules/dateien/logic.js
  src/modules/dateien/qualitaet.js
  src/modules/dateien/repository.js
  src/modules/datencenter/__tests__/agenten-r22-nachweise-des-entfernten.test.js
  src/modules/datencenter/__tests__/agenten-r22-zuordnung-korb-und-rolle.test.js
  src/modules/datencenter/hooks.js
  src/modules/datencenter/logic.js
  src/modules/datencenter/repository.js
  src/modules/demo/__tests__/agenten-r25-dichtigkeit.test.js
  src/modules/durchfuehrung/__tests__/agenten-r10-grund-und-glocke.test.js
  src/modules/durchfuehrung/__tests__/agenten-r10-ist-zeiten-ampel.test.js
  src/modules/durchfuehrung/__tests__/agenten-r10-massenkonstat.test.js
  src/modules/durchfuehrung/abschluss.js
  src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx
  src/modules/durchfuehrung/repository.js
  src/modules/einsatzsteuerung/__tests__/agenten-plan-abgerechnet-und-homonyme.test.js
  src/modules/einsatzsteuerung/__tests__/agenten-plan-tag-loeschen-kaskade.test.js
  src/modules/einsatzsteuerung/__tests__/agenten-r08-wochenkopie-und-kasten.test.js
  src/modules/einsatzsteuerung/components/SaatPanel.jsx
  src/modules/einsatzsteuerung/logic.js
  src/modules/fahrgemeinschaft/__tests__/agenten-r14-fahrerwechsel.test.js
  src/modules/fahrgemeinschaft/__tests__/agenten-r14-spur-und-wiederholung.test.js
  src/modules/fahrgemeinschaft/__tests__/agenten-r14-zeit-und-geld.test.js
  src/modules/fahrgemeinschaft/__tests__/konzept-logik.test.js
  src/modules/fahrgemeinschaft/__tests__/n347-der-fehlende-schein-verweigert-wie-der-abgelaufene.test.js
  src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx
  src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx
  src/modules/fahrgemeinschaft/logic.js
  src/modules/fahrgemeinschaft/repository.js
  src/modules/fuhrpark/__tests__/agenten-r12-periode-spur.test.js
  src/modules/fuhrpark/__tests__/agenten-r12-protokoll-kilometer.test.js
  src/modules/fuhrpark/__tests__/agenten-r12-tuev-stufen.test.js
  src/modules/fuhrpark/__tests__/agenten-r12-zuordnung-konkurrenz.test.js
  src/modules/fuhrpark/__tests__/agenten-spur-fahrzeug-loeschung.test.js
  src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx
  src/modules/fuhrpark/components/FuhrparkBereich.jsx
  src/modules/fuhrpark/components/FuhrparkWaechter.jsx
  src/modules/fuhrpark/logic.js
  src/modules/fuhrpark/repository.js
  src/modules/koordination/__tests__/agenten-r20-aufgaben-schreibtor.test.js
  src/modules/koordination/__tests__/agenten-r20-organisation-spur.test.js
  src/modules/koordination/__tests__/agenten-r20-zaehler-und-posten.test.js
  src/modules/koordination/logic.js
  src/modules/koordination/repository.js
  src/modules/kraftstoff/__tests__/agenten-r15-adresse-genau.test.js
  src/modules/kraftstoff/__tests__/agenten-r15-monatsschnitt.test.js
  src/modules/kraftstoff/__tests__/agenten-r15-nullfreigabe.test.js
  src/modules/kraftstoff/__tests__/agenten-r15-ocr-grossbeleg.test.js
  src/modules/kraftstoff/__tests__/n267-der-monat-schrumpfte-wenn-die-belege-kamen.test.js
  src/modules/kraftstoff/logic.js
  src/modules/kraftstoff/plausibilitaet.js
  src/modules/lohn/__tests__/agenten-lohnkern-name-im-verlauf.test.js
  src/modules/lohn/__tests__/agenten-lohnkern-regel-vor-der-tat.test.js
  src/modules/lohn/__tests__/agenten-lohnkern-rundung-auszahlung.test.js
  src/modules/lohn/__tests__/agenten-r01-exportfelder-und-dateiname.test.js
  src/modules/lohn/__tests__/agenten-r01-rundung-euro-bricht-die-tuer.test.js
  src/modules/lohn/__tests__/agenten-r02-schirm-panne-und-tastenschlag.test.js
  src/modules/lohn/__tests__/agenten-r03-abzug-negativ-und-namenlos.test.js
  src/modules/lohn/__tests__/agenten-r03-pruefassistent-offene-abzuege.test.js
  src/modules/lohn/__tests__/agenten-r05-bueroabschluss.test.js
  src/modules/lohn/__tests__/n113-abzuege-lohn-monat.test.js
  src/modules/lohn/__tests__/n231-die-exporttuer-liest-den-abschluss.test.js
  src/modules/lohn/__tests__/n238-die-fuenfte-tuer-schwieg-ueber-den-monat.test.js
  src/modules/lohn/buero.js
  src/modules/lohn/components/BueroTab.jsx
  src/modules/lohn/components/LohnBereich.jsx
  src/modules/lohn/logic.js
  src/modules/lohn/pruefassistent.js
  src/modules/lohn/repository.js
  src/modules/material/__tests__/agenten-r11-lagerwert-und-schnellfeld.test.js
  src/modules/material/__tests__/agenten-r11-qr-einheit-obergrenze.test.js
  src/modules/material/__tests__/n289-ein-knopf-versprach-eine-etikette.test.js
  src/modules/material/components/MaterialAktionSheet.jsx
  src/modules/material/components/MaterialMaBereich.jsx
  src/modules/material/logic.js
  src/modules/material/repository.js
  src/modules/notation/__tests__/schuldfrage.test.js
  src/modules/notation/repository.js
  src/modules/notifications/__tests__/agenten-r17-aufraeumen-und-tisch.test.js
  src/modules/notifications/__tests__/agenten-r17-glocke-und-panel.test.js
  src/modules/notifications/__tests__/agenten-r17-schlummern-und-quittung.test.js
  src/modules/notifications/__tests__/n344-das-wort-hoch-trug-keine-pflicht.test.js
  src/modules/notifications/aufraeumen.js
  src/modules/notifications/components/NotificationCenter.jsx
  src/modules/notifications/logic.js
  src/modules/notifications/repository.js
  src/modules/statistik/__tests__/agenten-r19-aufteilen-modell.test.js
  src/modules/statistik/__tests__/agenten-r19-bords-argent.test.js
  src/modules/statistik/__tests__/agenten-r19-zuordnung-verlauf.test.js
  src/modules/statistik/logic.js
  src/modules/statistik/repository.js
  src/modules/todo/__tests__/agenten-r20-kalender-und-vorschlaege.test.js
  src/modules/todo/components/TodoEcke.jsx
  src/modules/todo/logic.js
  src/modules/unterkunft/__tests__/agenten-r13-je-kopf-ohne-nenner.test.js
  src/modules/unterkunft/__tests__/agenten-r13-manuelle-aufteilung-normalisiert.test.js
  src/modules/unterkunft/__tests__/agenten-r13-teilzahlung-repropose-das-ganze-soll.test.js
  src/modules/unterkunft/components/UnterkunftHaeuser.jsx
  src/modules/unterkunft/components/UnterkunftVertraege.jsx
  src/modules/unterkunft/logic.js
  src/modules/unterkunft/repository.js
  src/modules/verwaltung/__tests__/agenten-r04-konto-spur-und-uebertrag.test.js
  src/modules/verwaltung/__tests__/agenten-r07-die-halb-rueckgaengige-lieferung.test.js
  src/modules/verwaltung/__tests__/agenten-r07-die-schulung-mit-zwei-enden.test.js
  src/modules/verwaltung/__tests__/agenten-r07-die-unbefristete-erneuerung.test.js
  src/modules/verwaltung/__tests__/n430-der-entfernte-hat-keine-waisen.test.js
  src/modules/verwaltung/components/VerwaltungBereich.jsx
  src/modules/verwaltung/hooks.js
  src/modules/verwaltung/logic.js
  src/modules/verwaltung/repository.js
  v10-n382-chrome-material-handy.jpeg
  v10-r01-a1-freigabe-01-document-bloque.jpeg
  v10-r01-a1-freigabe-03-refus-abgerechnet.jpeg
  v10-r01-a1-freigabe-04-debloque-case-cliquable.jpeg
  v10-r01-a10-zuschlagregel-avant-suppression.jpeg
  v10-r01-a12-bord-mois-annee.jpeg
  v10-r01-a13-trace.jpeg
  v10-r01-a5-taux-point.jpeg
  v10-r01-a5-taux-virgule.jpeg
  v10-r01-test50-buerolohn-doppelzugehoerigkeit.jpeg
  v10-r01-test51-klaerung.jpeg
  v10-r01-vorschuss-uebersicht.jpeg

FICHIERS DE WILFRID, jamais touchés par le chantier : .claude/launch.json,
package.json, package-lock.json, capacitor.config.json, la Stellungnahme.

L'ORDRE DU CHANTIER : ① le Greffier (cette page) · ② la pré-phase
corrections, adoption du worker 88 en premier, chaque clôture par la
Porte · ③ la Campagne Zéro s'ouvre par R1 quand la pré-phase est vide.

> ✍ MAIN · 03.09, tick doc-DIGEST. Cet ordre raconte un état DISPARU et se
> met à jour sans s'effacer : la Campagne Zéro a commencé, elle ne
> « s'ouvre » plus. `docs/AUTOPILOT/V10/KAMPAGNE-STAND.json` porte
> `revier = "R08"` ce matin. Le ③ se lit donc : la Campagne COURT au R08,
> la pré-phase et elle avancent côte à côte.

LES DÉCISIONS DE RÈGLE (Q…) : le dossier des 59 questions de règle posées
par les agents de la nuit est CLOS (registre `K-1525..K-1542`) — Wilfrid a
retenu TOUTES les recommandations. Q18..Q31 sont écrites une par une dans
`docs/AUTOPILOT/V10/FRAGEN/`. Celles que l'instrument doit connaître pour
ne pas mesurer un écran périmé sont listées plus haut (Q22, Q25, Q27,
Q06/Q41).

LES CINQ DÉCISIONS DE DOCTRINE de Wilfrid (concept, ch. 15) restent
ouvertes, sans urgence : liste blanche de l'Exécuteur, fréquences de la
Beweisrunde, horizon de la Morgenlage, environnement d'essai jetable,
approbation du référentiel de l'Œil (posée le 28.08, à confirmer).
(✍ MAIN · 03.09 : ces cinq-là ne sont PAS les Q… de la nuit — elles n'ont
pas été touchées par la clôture K-1542, et restent ouvertes.)
