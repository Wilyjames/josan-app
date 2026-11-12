# PROFIL LOHN / BÜRO — axe F (fonction + CSS) — M2.p-lohn-f

Candidate du train 30 : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. Branche `m2/p-lohn-f-1111`.
Joué EN LOCAL seulement : build de prod local (vite, Supabase factice `bank.supabase.co`), monde de banc
`scripts/r33/boot-bank/welt.mjs` (PGlite, toutes les migrations), `TZ=UTC`, Chromium/Playwright, réseau bloqué hors
127.0.0.1 (requêtes étrangères mesurées : **0**). Compte `p-rolle-lohn@bank.test` (drole `lohn`, « Lohnbuchhaltung »),
plus `p-rolle-einsatzleiter@bank.test` pour confirmer deux Schichten (geste que la paie n'a pas le droit de faire).
Dans ce document, les salariés fictifs du banc sont nommés MA1…MA5 ; seuls des montants de banc y figurent.

Outils (neufs, réutilisent la sonde du parcours 068) :
- `scripts/profils-1111/lohn-f-sonde.mjs` — build + monde + navigateur ; mode `--wache <dossier>` (sessions par rôle × taille gardées ouvertes).
- `scripts/profils-1111/lohn-f-pruefer.mjs` — contrôleur CSS joué dans la page (débordement, champs < 16 px, cibles < 44 px, contraste, textes coupés, tableaux).
- `scripts/profils-1111/lohn-f-tour.mjs` — tour de toutes les vues du profil + les 8 onglets de Lohn (automatisch), dans une taille.
- `scripts/profils-1111/lohn-f-verboten.mjs` — liens profonds vers 34 vues hors de la liste du profil.

## 1. Ce que le Büro voit, et ce qu'il ne doit PAS voir
Menu mesuré (23 vues) = exactement `DISPO_ALLOW.lohn` (roles.js:354) : Lage, Assistent, Controlling (monat), Disposition,
Wochen-Übersicht, Wochenbilanz, Postfach, Datencenter, Kraftstoff, Kommunikation, Bestätigungen, Durchführung, Anträge,
Abwesenheiten, Meine Aufgaben, Personal (urlaubverw), Lohn & Gehalt (lohnauto, lohn, lohnmonat, loehne), QM, Protokoll, Mein Konto.
**34 liens profonds interdits** (stamm, kosten, finanzen, rentab, gfcockpit, cockpit, koord, speicher, verlauf, diagnose,
medizinisch, dokumente, schulungen, bestaetigungen, psakleidung, material, matverfolgung, ln, wa, statzuord, statkosten, defizit,
fzliste, fzkosten, unterkunft, fahrgemeinschaft, projekte, notation, entscheidungen, auditmappe, qmcockpit, ziele, ueberwachung,
todosall) : **les 34 retombent sur /lage, 0 montant affiché** (`mesures/lohn-f-verboten.json`). Rien ne fuit.
Krankmeldung d'autrui : visible sans bouton de décision ni détail de santé (Wortlaut n°96 : la Krank reste à l'Einsatzleitung).
Bestätigungen : « 💬 Rückmeldung erfassen » grisé avec le motif « diesem Profil fehlt das Schreibrecht » — juste.

## 2. Sommes vérifiées à la main (`mesures/lohn-f-summen.json`)
| état | écran | à la main | verdict |
|---|---|---|---|
| départ (rien confirmé) | Brutto 290,00 € | MA5 Ausfall bezahlt 7:30 × 20,00 (325 BÜP fest) = 150,00 ; MA2 Urlaub 8 h × 17,50 = 140,00 | juste |
| MA1 confirmé (EL, 2 Schichten) | MA1 213,53 + ÜZ 13,28 + VMA 8,00 → Brutto 226,81, Auszahlung 234,81 ; Summe 516,81 | 07:05–19:02 − 60 min Pause = 10:57 h ; 657/60 × 19,50 = 213,525 → **213,53** ; ÜZ (10,95 − 8) × 18,00 (Grundlohn ab 01.11.) × 25 % = 13,275 → 13,28 ; VMA 8 € (≥ 8 h) | juste — **sauf la ligne de détail : 213,52 € → PR-lohn-f-01** |
| MA5 « ✗ Nicht durchgeführt » (par la paie) | Summe 366,81 | 226,81 + 140,00 | juste (le constat commande la paie de l'Ausfall payé : décision documentée, durchfuehrung/logic.js:221-234) |
| Exports CSV / PDF / XLSX / DATEV avant Freigabe | 0 ligne, 0,00 €, « teilweise — 0 von 2 freigegeben » | — | voulu : Décision 27 (LohnBereich.jsx:968-975) — pas une faute |
Mardi 10.11 de MA1 (confirmé, sans Ist) : « ⏳ 1 Schicht wartet auf Konstat — nicht bezahlt bis geklärt » : juste.
Urlaub, Feiertag, Büro payés pour tous ; Krank et UP seulement en Vollzeit (Konditionen, grille n°104 / n°64 / n°153) : textes conformes.
Abzüge : Übersicht des Vorschüsse avec la règle du 15 (n°114/115) présente ; mais voir P095-Q1 ci-dessous.

## 3. Fautes
| n° | gravité | écran et geste | obtenu → attendu | fichier:ligne | banc | routée à |
|---|---|---|---|---|---|---|
| PR-lohn-f-01 | MAJEUR (paie affichée) | Lohn-Monat › ligne d'un Mitarbeiter ▾ (détail des Einsätze) | Grundlohn 213,52 € (ligne du MA : 213,53 €) ; Gesamt 226,81 € alors que la ligne montre 213,52 + 13,28 = 226,80 → 213,53 € (rund2, demi vers le haut ; n°230 « un total est la somme de ce que sa ligne affiche ») | `src/modules/lohn/components/LohnBereich.jsx:140` `const eur = (x) => euro(Math.round((+x \|\| 0) * 100) / 100);` | `src/__tests__/profils-1111/lohn-f-01-detailzeile-cent.rouge.test.js` (3 rouges, 1 témoin vert) | M1.c-lohn1 |
| PR-lohn-f-02 | mineur (à confirmer MAJEUR avec une Fahrgemeinschaft dont il conduit) | Durchführung › « ✗ Nicht durchgeführt » posé par la Lohnbuchhaltung | le constat s'écrit, la conséquence Fahrgemeinschaft (« Fahrer fehlt ») est refusée (403 de droit) et rien ne le dit → l'écran prévient « Fahrgemeinschaft nicht angepasst — bitte Fahrgemeinschaft / Einsatzleitung informieren » | `src/modules/fahrgemeinschaft/kaskadeRefus.js:24` (ne parle que pour `monatUnlesbar`) ; appel `src/modules/durchfuehrung/repository.js:99-104` ; droits roles.js:1106 / 1311 | `src/__tests__/profils-1111/lohn-f-02-fg-kaskade-recht.rouge.test.js` (1 rouge, 2 verts) | M1.c-flotte |
| PR-lohn-f-03 | mineur (CSS) | Lohn (automatisch) › barre des onglets, 390 et 820 | « Büro » 32–33 × 44 px (largeur < 44) → min-width 44 px | `src/styles.js:8132` `.lohn-bar .seg2 button{min-height:var(--tap);…}` (pas de min-width) | sonde `lohn-f-tour.mjs` ; `mesures/lohn-f-css-3-tailles.json` | A.u-styles |

Déjà connues, vues encore sur la candidate (pas de nouveau n°) :
- = **P058-3 / P098-6** « ⚠ 1 schwere Punkte offen » ; même panneau : « ⏳ 1 Schichten ohne Durchführungs-Konstat », « 1 Bestätigungen unter Namen » (PruefassistentPanel.jsx:181, fait voisin, même propriétaire).
- = **P058-4 / P098-5** pastille 🗑 sur « Lohn für … freigeben? », « DATEV-Export », « Schicht als nicht durchgeführt festhalten? ».
- = **P058-1** « 31 offen » (Monatsabschluss) contre « 25 Schichten nicht bestätigt » (Prüfassistent) sur le même écran.
- = **P055-F6** texte « Krankmeldungen gelten sofort (auch Einsatzleitung) » sous ☎ (la Krank de la paie attend).
- = **P095-Q1** ancien Vorschuss `state:antraege` (demo4, genehmigt, 300 €) : montré « Nur zur Ansicht » dans Anträge (corrigé ainsi) ; **fait encore là côté paie** : absent de Lohn › Abzüge, donc jamais « am 15. abgezogen » (n°115). Noté, non routé une 2ᵉ fois (question du domaine antraege).
- = **PR-tl-f-01** champs < 16 px : au téléphone 390 il en reste (Konditionen 38/54, Stundenlöhne 22/24 en `.inp.cell` 14 px) ; à 820 (tablette, iOS zoome aussi) **tous** les champs du Lohn sont à 13,5 px (Konditionen 54/54, Stundenlöhne 25/25, AZK 10/10, Büro 12/12) : la règle `@media(max-width:640px)` (styles.js:4388) ne couvre pas la tablette. Fait neuf envoyé en réponse à PR-tl-f-01.
- = **PR-tl-f-02** `.datum-anzeige` vide en slate2 2,64:1 (Büro, Klärung, Konditionen, Postfach, Datencenter, Konto).
- = **PR-gf-f-02** boutons de période bruts de Lohn-Monat (21 × 44, « Tag » 27 × 44, « Jahr » 32 × 44).
- = **P052-4** Nachweis (écran) d'un Mitarbeiter à taux fixe de Funktion (325 BÜP 20,00 €, Grundlohn 17,00 €) : « Grundlohn 7,5 · 17,00 € · 150,00 € », ligne 325 BÜP vide — 7,5 × 17 = 127,50 ; le total 150,00 € reste juste (= Lohn-Monat). Encore là.
- = **PR-gf-c-09** Klärung : « 📨 Senden » sans garde (texte vide accepté au clic). Double clic sur « Fall anlegen » : UN seul cas (K-2026-11-001), le candidat quitte la liste — juste.
- Console de l'Einsatzleitung : 400 `kv_tabellen_lesen_versioniert` « malformed array literal » = P039 / P053 / P063 / P093 (connu).

## 4. CSS — 3 tailles (`mesures/lohn-f-css-3-tailles.json`, 31 écrans × 3)
- Débordement horizontal du document : **0** écran sur 93. Tableaux de paie larges : dans un conteneur défilant
  (Lohn-Monat 2/2, Verlauf 2/2, Konditionen 2/5, Stundenlöhne 2–3/3–4) ; aucun ne sort de l'écran sans défilement.
- Cellule d'en-tête coupée à 390 : Stundenlöhne `th` jusqu'à 405 px (15 px hors écran, page sans défilement) ; Personal `th.r` 392 px (2 px). Mineur, noté.
- Cibles < 44 px à 390 : 1–2 par écran (« Nach Nutzung ordnen » 272 × 36 du menu, onglet « Büro ») ; Konditionen 7 (Vorjahr/Folgejahr 29 × 44, ✕ 35 × 44).
- Contraste : Kommunikation/Team (showroom) jusqu'à 1,10:1 (`span.km-kopfzahl` blanc sur crème) — Team est tenu par M2.hotfix-team-css (message envoyé). Lohn › Büro à 390 : un `span` blanc sur blanc (1,00:1) non identifié, à reprendre.
- Safe-area : `viewport-fit=cover` posé ; `.mobbar` porte `padding-bottom:var(--sicher-unten)` (styles.js:9830-9834) — juste.
- Impression : « Drucken » de Lohn-Monat = `window.print()` ; règles `@media print` présentes (16 dans styles.js) ; le PDF exporté (Josan-PDF-Baukasten) sort sur une page, en-tête et pied conformes.

## 5. Gestes joués sans faute
Navigation par le menu et par la bande de centrale (« Lohn & Gehalt » ouvre le maillon au compteur : Lohn-Monat — voulu,
`zentraleZiel`) ; 8 onglets de Lohn (automatisch) ; Lohn freigeben (boîte avec le montant 234,81 €, puis écrit) ; DATEV
(boîte qui dit l'amputation) ; CSV/XLSX/PDF téléchargés ; Durchführung « Nicht durchgeführt » : motif obligatoire, boîte, écrit avec l'auteur ;
Anträge : Urlaub genehmigen/ablehnen offerts, Krank sans bouton ; recherche du Lohn « Mitarbeiter suchen … ».

## 6. Joué au 2ᵉ tour (après redémarrage de la session, monde de banc neuf)
Klärung (Fall anlegen ×2 dont un double clic, Frage-Formular), Nachweis d'un Mitarbeiter (Stundenzettel, Lohnkosten, AZK-Journal, AZK-Korrektur visible) — rien de neuf : P052-4, PR-gf-c-09, P068-F2 déjà routés.
Non rejoués ici car couverts en profondeur par les parcours du Lohn (cités, pas refaits) : Lohnabrechnungen (056, 098), Abzüge et Vorschuss déposé (053, 055), Monatsabschluss (058), Stundenlöhne (059, 098), AZK-Korrektur (068).
