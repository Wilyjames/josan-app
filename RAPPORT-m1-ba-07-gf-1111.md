# RAPPORT m1/ba-07-gf-1111 — audit métier Geschäftsführung (M1.ba-07, 11.11.2026)

Domaine : Statistik, Cockpit, coûts (audit-kosten), Smart, Assistent, Todo.
Base : `origin/coord/train-ecrans-5` @c15b37dde7 (express 32i, en prod).
Méthode : Wortlaut (`docs/ANFORDERUNGEN-WORTLAUT.md`) + audits déjà faits (GESAMT-K4,
branches `a/mod-*`, `a/rev-*` de mes modules) + banc local (build, monde PGlite
`scripts/r33/boot-bank/welt.mjs`, réseau coupé hors 127.0.0.1), 10 profils × 390/820/1440 px,
puis gestes métier pilotés (Playwright). Aucun geste prod/staging.

## 1. Ce qui n'est PAS refait (déjà corrigé ou sur une branche vivante)
| Sujet | Où | État |
|---|---|---|
| G14 Lohnkosten-Ablage, G15 Lohn inconnu = 0 € dans les exports, G16 Quartal | `a/mod-statistik-1111` (32 lots, fondu) | fait : `logic.js:62` PERIODEN avec `quartal`, `StatistikBereich.jsx:995/1012` exports « ohne Lohn » |
| G27 rappels de Frist jamais envoyés | `a/mod-todo-1111` (fondu) | fait : `ErinnerungenSenden` monté dans `AufgabeSchirm.jsx:32` |
| Lenteurs Cockpit, double tap Kostenmodell, pouce au bureau (C-STAT-08 chez A) | `a/rev-statistik-1111` (15 commits devant, VERDICT attendu) | vivante : je n'ai touché AUCUN de ses fichiers (StatistikBereich, Wirtschaft, WirtschaftCockpit, LohnkostenAblage, firmenkosten, hooks, logic, lohnkosten, useFirmenErgebnisse, wirtschaft, befundRueckwege) |
| `a/rev-todo-1111` | 2 commits devant, RAPPORT seul | aucun fichier source en conflit |
| Eslint de mes modules | — | 0 erreur (1 avertissement exhaustive-deps, `StatistikBereich.jsx:337`, branche vivante) |

## 2. Audit EXIGENCE → écran
| # | Exigence (Wortlaut) | Écran / fichier:ligne | Profils | Verdict |
|---|---|---|---|---|
| 1 | l.62 « les chiffres remontent chez le statistiker qui peut également erfassen d'autres kosten. il doit être flexible » | Controlling › Kosten-Zuordnung, saisie `Kostenart` `StatistikBereich.jsx:1606` ; Kosten-Inventar `KostenInventar.jsx` | statistiker, chefin, master | OK (Status vide corrigé : F4) |
| 2 | l.173 « le leistungszeitraum … doit rester un vorschlag, le statistiker doit pouvoir l'accepter ou le modifier » | « RECHNUNGEN — LEISTUNGSZEITRAUM (VORSCHLAG) » `StatistikBereich.jsx:852`, übernehmen/zurücksetzen `:905` | statistiker, chefin | OK |
| 3 | l.64 carburant hors chantier pauschalisé, tank d'un chantier en direct | Kostenmodell, `logic.js:241` KOSTENMODELL_STANDARD, `verteileKostenPositionen` `logic.js:1111` | statistiker | OK |
| 4 | l.1109 / l.1265 (97) Schulung, Unterkunft… « que tous les kosten remontent, ce qui doit être pauschalisé l'est » | collecteur `sammler.js:19` (Ausbildung), `:36` (Unterkunft) ; Inventaire 9 catégories | statistiker | OK |
| 5 | l.12 « aperçu pro Tag, pro Woche, pro Monat » ; exports premium | Rentabilität : Tag/Woche/Monat/Quartal/Jahr ; PDF/Excel/CSV téléchargés au banc (30 Ko / 8 Ko / CSV `;` UTF-8 BOM) `StatistikBereich.jsx:995` ; DATEV `:1259` refuse avec motif lisible si les réglages manquent | chefin, statistiker, teamleiter | OK |
| 6 | Scénario 13 (l.3119) « Kostenart · Quelle · Zuordnung · Betrag », « somme des répartitions = coût original » | Kosten-Zuordnung (Quelle `:1426`), bancs `statistik/__tests__` (960 verts) | statistiker | OK |
| 7 | Scénario 14 (l.3162) « recette manquante / Zuordnung manquante, pas déficitaire » | `firmenkosten.js:312` état `ohneErloes` ; Wirtschafts-Alarme « Erlöse noch nicht gesichert » vu au banc | chefin, statistiker | OK |
| 8 | Defizit-Analyse « pourquoi ce chantier perd » | `logic.js:1817` defizitAnalyse ; Wirtschaft « Defizit bestätigt … Datenvollständigkeit 83 % » | chefin, statistiker | OK |
| 9 | l.80 « le système doit recenser les choses à faire et les proposer au profil » | TodoEcke Vorschläge « ＋ Übernehmen » `TodoEcke.jsx:888` (idempotent, clientRequestId) | tous profils Dispo | OK |
| 10 | l.82 GF / Teamleiter « assignent des tâches à tous les profils… le profil répond par une organisation avec deadline… überwacht… messages tout au long » | GF : Alle Aufgaben › « ＋ Aufgabe zuweisen » `koordination/GfCockpit.jsx:400` ; porteur : TodoEcke « Organisation vorschlagen » `TodoEcke.jsx:632`, fil `:418` | chefin → lohn (geste joué) | OK : 1 clic double = 1 tâche ; le Lohn la voit ; double « Senden » = 1 message |
| 11 | l.84 « ils peuvent également ajouter leur propre tâche » | « ✍️ Eigene Aufgabe » `TodoEcke.jsx:695` | tous | OK |
| 12 | Meine Aufgaben, une tâche / un état / une histoire (clause 219) | `AufgabePanel.jsx` | tous, 390/820 | FAUX → corrigé F1 |
| 13 | (268)/(290) app « smart », mitdenken ; (321–325) Josan-Assistent v4 | Lage `smart/components/Lage.jsx`, tiroir Josan, Josan-Assistent `AssistentFrage.jsx` | tous | OK, 2 fautes : F2 (corrigée), F3 (styles.js → A) |
| 14 | Assistent « la réponse vient des données de l'app », langue de la maison | réponses « Handbücher » | chefin, statistiker | INCOMPLET : titres de manuels cités en FRANÇAIS → F5 (src/lib → A) |
| 15 | Entscheidungen « Unvollständig gezählt » | `koordination/components/Entscheidungsfeld.jsx:714` | chefin, master, qm | FAUX (mineur) : clé brute « dokumente » → F6 (propriétaire koordination) |

## 3. Erreurs vues (banc local, 10 profils × 3 largeurs, ~400 ouvertures d'écran)
- Requêtes en échec : **0** sur les écrans du domaine (seule : `POST functions/v1/assistent-ki` 404 au banc, attendu — fonction edge absente du double ; l'assistant répond « Diese Frage kenne ich nicht » proprement).
- Erreurs JS / pageerror : **0**. Console : seulement `ERR_FAILED` des requêtes hors banc coupées (voulu).
- Écrans blancs : 0. Débordement horizontal de page : 0 (les dépassements relevés sont des bandes d'onglets et des tableaux dans leurs conteneurs défilants).
- Ouverture d'écran : 1,84–1,99 s mesurés (dont 1,8 s d'attente fixe du banc) — pas de lenteur propre.
- Double envoi : Zuweisen ×2 → 1 tâche ; Senden ×2 → 1 message ; Kostenmodell (c-stat 05, branche vivante).

## 4. Fautes
| N° | Fichier:ligne | Faute | Sort | Banc |
|---|---|---|---|---|
| F1 | `src/modules/todo/components/AufgabePanel.jsx:612` | sous la liste vide, seconde boîte « Keine Aufgabe gewählt — **Links** eine Zeile wählen » ; sous 1020 px le détail est SOUS la liste | corrigé (pas de boîte si liste vide ; « Eine Zeile der Liste wählen — sie öffnet sich hier. ») | `todo/__tests__/ba07-01-leeres-detail-ohne-links.test.jsx` 2 rouges → 2 verts |
| F2 | `src/modules/assistent/components/AssistentFrage.jsx:612` | exemple du champ « Was fehlt für meine Schicht? » pour le Statistiker (et tout profil de bureau) | corrigé : `assistent/platzhalter.js` `platzhalterFrageId` | `assistent/__tests__/ba07-02-platzhalter-je-profil.test.js` 3 rouges → 3 verts |
| F3 | `src/styles.js:17961` (`.jd-knopf`) × `:16629` (`.ja-gross .ja-eingabe`) | la bulle Josan couvre la moitié droite de « Fragen » (mesuré 820×1180, 1440×900, 1920×1080 ; un clic tombe sur la bulle) | **FAUTE → A** (styles.js). Patch : `@media (min-width:431px){ .ja-gross .ja-eingabe{padding-right:calc(56px + var(--sp-4))} }` | `assistent/__tests__/ba07-03-josan-knopf-deckt-fragen.rouge.mjs` code 1 ; code 0 avec le patch |
| F4 | `src/modules/statistik/components/KostenInventar.jsx:179` | cellule « Status » vide (étiquette sans valeur en cartes) pour une catégorie au standard | corrigé : « ✓ Standard » / « angepasst » | `statistik/__tests__/ba07-04-inventar-status-nie-leer.test.js` 2 rouges → 2 verts |
| F5 | `src/lib/assistent/handbuchIndex.js` (généré depuis `docs/handbuch/*.html`, français) | le Josan-Assistent cite « analyse des déficits — pourquoi ce chantier perd », « Arbitrage d'un chantier en état rouge » à la GF (connu pour le PM : GESAMT-K4 25 #8 ; vaut aussi GF/Statistiker/Fuhrpark) | **FAUTE → A** (src/lib) : citer le titre allemand (`unterweisung-*` d'abord) ou un titre traduit | — (constat banc : question « Welche Baustelle ist rot? ») |
| F6 | `src/modules/koordination/components/Entscheidungsfeld.jsx:714` | « Unvollständig gezählt — mindestens eine Quelle schweigt: dokumente » (clé brute en minuscule) | **FAUTE → propriétaire koordination (M1.r31)** : `unvollstaendig.map((q) => tt(q.charAt(0).toUpperCase() + q.slice(1))).join(", ")` ou une table de libellés | — |

## 5. Écrans manquants
Aucun écran manquant trouvé dans le domaine : chaque exigence du tableau a son écran, joignable par le menu des profils concernés.

## 6. Bancs joués
- `npx vitest run src/modules/todo` → 17 fichiers, 244 tests, code 0
- `npx vitest run src/modules/assistent` → 12 fichiers, 118 tests, code 0 ; bancs qui montent `AssistentFrage` (20 fichiers, 261 tests) code 0
- `npx vitest run src/modules/statistik` → 117 fichiers, 960 tests, code 0
- `npx eslint src/modules/assistent src/modules/statistik/components/KostenInventar.jsx src/modules/todo/components/AufgabePanel.jsx` → code 0
- `node src/modules/assistent/__tests__/ba07-03-josan-knopf-deckt-fragen.rouge.mjs` → code 1 (rouge, FAUTE A)
- `npx vitest run src/audit-kosten` → 7 fichiers, 8 tests, code 0 ; `npx vitest run src/modules/smart` → 15 fichiers, 111 tests, code 0
- Migrations : aucune (plage 20261111418600–699 non utilisée).


## 7. RECENTRAGE TERRAIN (ordre de Wilfrid, 11.11 ~21:40Z) — gestes joués de bout en bout, banc local
| Geste | Profils / largeurs | Verdict | Étapes, attendu / obtenu |
|---|---|---|---|
| Saisir un plein côté terrain → la GF voit le coût de la Baustelle | MA 390 → Kraftstoff 1440 → chefin 1440 | MARCHE | MA confirme sa Schicht du 16.11, Tank › Neue Anfrage (Schicht, Start, Ziel, Fahrzeug, Senden ; double clic = 1 Anfrage) → Kraftstoff : Freigegeben 25,00 € + Begründung (écart au Vorschlag 4,13 €) → « Ja, freigeben » (double clic = 1 Transaktion) → chefin Rentabilität Karlsruhe Gbf : Kraftstoff **25,00 €** en Monat et Jahr, Kosten 2.415,60 + 25,00 = 2.440,60 €, Gewinn 3.598,53 €, Marge 59,6 % ; CSV : `Karlsruhe Gbf;InfraGo;6039,13;2415,60;25,00;…;2440,60;3598,53;59,60`. Chiffres exacts. |
| Voir les heures d'une Baustelle | chefin 1440 ; MA 390 | PARTIEL | « Monat & Statistik » (App.jsx MonatView) dit « Stunden aus dem Plan » : 15:30 h pour Dorian en novembre ; le MA lit 18:57 h (Ist 10:57 le 09.11). Écart annoncé à l'écran (plan ≠ Ist), pas une faute. |
| Voir les coûts d'une Baustelle (Lohn) | chefin 1440 ; lohn 1440 | **BLOQUÉ — chiffre faux (F7)** | Karlsruhe Gbf, novembre : Lohn **0,00 €**, Marge **100 %**, « Grün », aucune alarme ; la paie tient 17 Schichten (Dorian 7× 54:00, Fabian 5×, Milan 5×) pour « nicht bestätigt — Lohn vorläufig ». Une Schicht confirmée par le MA → +146,25 €. Cause : deux juges de « bestätigt » (porte de la paie `lohnPforte.js`/`zaehltMit` vs `e.unbestaetigt` de `src/lib/woche.js:899` lu par `wirtschaft.js:1475`). Fichiers sur la branche vivante a/rev-statistik-1111 → URGENT « BLOQUANT TERRAIN » à M1.c-stat, copie A, M1, M1.ba-03 (bus 20261111T232249Z…). Banc : `statistik/__tests__/ba07-05-lohn-vorlaeufig-ohne-warnung.rouge.mjs` → code 1. |
| Statistique de la semaine | chefin 1440 | MARCHE (sous réserve F7) | Rentabilität › Woche KW 46 : lignes BÜ Wiesloch / Karlsruhe Gbf, exports ; même réserve Lohn que F7. |
| Todo du jour | chefin → lohn 390/1440 | MARCHE | GF assigne (double clic = 1 tâche) → le Lohn la voit dans Meine Aufgaben, « Mein Arbeitstag » ; message (double Senden = 1). |

Relu aussi (demande A.chef-lib) : hotfix marge m2/hotfix-marge-2-1111 @4d683aa4f9 côté modules — OK, 2104 tests verts, AUS = identique (bus 20261111T232510Z…).
Notes vues en passant (pas de ma propriété, non bloquantes) : la demande de carburant renvoie « Zur Bestätigung — Meine Schichten » vers la KW 44 (passée) au lieu de la semaine à confirmer ; le Ziel prérempli « Güterbahnhof Karlsruhe » est refusé (« muss genau sein ») — le message dit quoi faire.

## POINT D'ARRÊT
Fait : audit, banc local, F1 F2 F4 corrigés, F3 F5 F6 routés, WAGON à A ; recentrage terrain : 5 gestes joués, F7 BLOQUANT TERRAIN routé (URGENT). Commits suivants sans ligne de signature (règle M1 21:33Z).
Reste possible : audit-kosten (`src/audit-kosten`, 7 bancs de scénarios, aucun écran — rien vu) ;
Smart Bilanz / Dossier / Wörterbuch au détail ; à chaque « TRAIN n en prod », merger la tête.
