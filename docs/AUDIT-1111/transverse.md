# AUDIT 1111 — TRANSVERSE (M2.audit-transverse)

Prod auditée : `origin/coord/train-ecrans-5` @c15b37dde7 (32i). Branche : `m2/audit-transverse-1111`.
Lecture seule du code. Seuls ajouts : ce rapport et 14 bancs rouges dans
`src/__tests__/audit-transverse-1111/` (chacun échoue sur 32i, ses témoins passent).
Commande : `npx vitest run src/__tests__/audit-transverse-1111` → 14 fichiers rouges, 17 cas rouges, 5 témoins verts.

Périmètre : coque (`src/legacy/App.jsx` en lecture, `src/main.jsx`, `AuthGate.jsx`, navigation, boot,
neuLaden, service worker), `src/components/*`, `src/lib` données et formats (storage, dates, format,
i18n, `src/data/backendFlag.js`, files…), `src/lib/dokument`, assistent, smart, audit, diagnose.

## 1. Le compte

| | |
|---|---|
| Fichiers lus (code neuf) | 62 components + 7 éléments de coque + 15 libs données/formats + 199 fichiers dokument/assistent/smart/audit/diagnose = **283 / 283 visés** (src/lib compte 510 fichiers .js : les libs métier sont aux 8 audits de domaine) |
| Bancs anciens rejoués | bugs947 l01/l02/l04/l05/l14/l16 : **488 fichiers, 1237/1237 verts** ; + ~130 fichiers cités par les anciens audits, tous verts (hors rouges connus de l'inventaire 32d) |
| BUGS-947 dans 32i | `af8cff2f5` et `c2d14e203` (clôture) sont ancêtres de 32i ; aucune correction défaite trouvée (`git log -S` sur les extraits) |
| Fautes (banc rouge) | **14** : 0 BLOQUANTE, **7 MAJEURES**, **7 MINEURES** — dont 8 anciennes encore présentes et 6 neuves |
| BLOQUANT TERRAIN | aucun (aucune faute n'empêche un geste ; T-09 interrompt une session, la reconnexion marche) |

## 2. Les fautes (chacune a son banc rouge)

| banc | gravité | fichier:ligne (32i) | cause | origine | porteur |
|---|---|---|---|---|---|
| T-02 passwort-plancher-dix-partout | MAJEURE | `src/legacy/App.jsx:3602` et `:21651` ; `src/modules/ma-profil/ProfilMaquette.jsx:228` | plancher 10 seulement dans AuthGate.jsx:974 ; trois autres chemins vers `auth.updateUser` acceptent 6 caractères | ancien SICHERHEITSAUDIT §3.5 | A.chef-uniques (App.jsx) + M1.ba-01 (ma-profil). Note : M1.ba-08 @da4e6fa023 pose `MINDESTLAENGE=10` pour AuthGate seulement |
| T-03 backendflag-relecture-tombee | MAJEURE | `src/data/backendFlag.js:69` | une relecture `app_config` qui RENVOIE une erreur (réseau, 5xx) fait `konfigSetzen(null)` : read_from effacé, tout repasse en « kv » 5 min (lecture et écriture) ; seul le Verlauf est protégé | neuve | A.chef-lib |
| T-06 lesehilfe-heure-avant-date | MAJEURE | `src/lib/assistent/lesehilfe.js:138` (`datumAus`) | seule la 1re forme « n.n » est jugée : « von 7.10 bis 16.00 am 6.10. » → 7.10 ; « 7.30 » → date perdue ; le « Plane » propose le mauvais jour | neuve (suite S037-8) | A.chef-lib |
| T-08 ma-sitzung-nur-name | MAJEURE | `src/legacy/App.jsx:1073,1075,1240,1246,1263,1288` + `:19580` ; `src/lib/lohn.js:1099` | session MA = nom seul ; la vue relit par `maByName` = 1er homonyme : le compte du second ouvre la fiche/les documents du premier | ancien L16 A.2/LL954 (NON FAIT de L01) | A.chef-uniques |
| T-09 sitzungswache-zwei-tabs | MAJEURE | `src/components/SitzungsWache.jsx:128-133` | le battement ne relit jamais le tampon partagé ; un onglet inactif déconnecte à 25 min et `signOut` local ferme l'onglet où l'on travaille | neuve | M1 (M1.ba-10, src/components) |
| T-10 offlineleiste-nur-im-speicher | MAJEURE | `src/components/OfflineLeiste.jsx:405` | promet « nichts geht verloren » même quand la file est en mémoire seule (`nurImSpeicher`, storage.js:1431, quota plein) | ancien AUDIT-BUSINESS 35 #6 | M1 (M1.ba-10) |
| T-13 diagnose-readfrom-coche-kv | MAJEURE | `src/modules/diagnose/components/DiagnoseView.jsx:1296,1304` | « ✓ KV » coché pour une valeur absente alors que planung lit « tables » par défaut ; « sofortiger Rollback » faux si `<d>:kv=aus` | ancien AUDIT-BUSINESS G29 | M2 (diagnose) |
| T-01 kwsegment-jahr-ortszeit | MINEURE | `src/lib/navigation/adresse.js:47-51` | `isoJahr` privé en heure locale ; à l'ouest de UTC le lundi 29.12.2025 → « kw1-2025 » | ancien RAPPORT-L04 « A ROUTER » n°15 | A.chef-lib |
| T-04 kifluss-heute-utc | MINEURE | `src/modules/assistent/kiFluss.js:107` | « heute » envoyé à l'IA = jour UTC ; entre 0 h et 1-2 h à Berlin « morgen » tombe un jour trop tôt | neuve | M2 (assistent) |
| T-05 dauerauftrag-verpasst-arrondi | MINEURE | `src/lib/assistent/dauerauftraege.js:259-260` | `Math.round` : « verpasst 1 » dès la moitié de la période (HeuteReiter.jsx:97) | neuve (suite S034-2) | A.chef-lib |
| T-07 fachfragen-kw53-inexistante | MINEURE | `src/lib/assistent/fachfragen.js:107-113` | « KW 53 2025 » acceptée (2025 n'a que 52 semaines) : compare en fait la KW 1/2026 ; `kwGibtEs` non appelé | neuve | A.chef-lib |
| T-11 faulerbildschirm-message-brut | MINEURE | `src/components/FaulerBildschirm.jsx:150` | message JS brut anglais à l'écran ; `fehlerKlartext` existe | ancien AUDIT-BUSINESS 37 #5 | M1 (M1.ba-10) |
| T-12 handbuch-titres-francais | MINEURE | `src/lib/assistent/handbuchIndex.js` (généré) / `handbuch.js:245` | 17 manuels « Notice … » cités en français dans une app allemande seule | ancien AUDIT-BUSINESS 25 #8 / 34 #9 | A.chef-lib |
| T-14 auditmappe-promesse-remise | MINEURE | `src/modules/audit/components/AuditMappe.jsx:520-523` | promet de transmettre Umfang et Lücken au Nachweis-Paket ; le bouton ne transmet rien | ancien AUDIT-BUSINESS G21 | M2 (audit) |

## 3. Encore présent, sans FAUTE de ma part (décision ou déjà connu)

| réf | état | pourquoi |
|---|---|---|
| AUDIT-BUSINESS 31 #6 (AuthGate « E-Mail oder Passwort falsch » sur Neues Passwort) | CONNUE | pris par M1.ba-08, `m1/ba-08-admin-1111` @da4e6fa023 |
| AUDIT-BUSINESS G13 (Globale Demo écrit les vraies tables du plan, `planung.js:95`) | DÉCISION OUVERTE | GESAMT-K4 §6 n°7 (a/b/c) ; le banc dépend de l'option |
| AUDIT-BUSINESS 30 #7 (Werksreset sans verrou prod) | DÉCISION OUVERTE | GESAMT-K4 §6 n°8 |
| L01/L16 X17 (Finanzen : `agg()` en Ist, `proMonat/proWoche/totNet` en Plan, App.jsx:17166-17195) | DÉCISION / DOMAINE lohn | noté NON FAIT dans RAPPORT-L01 ; transmis à M2 |
| SIM5 « recherche dans la coque MA » | DÉCISION | la source dit l'exigence ambiguë |
| fuhrpark H1, fuhrpark H3, assistent H1/F19, PREUVES S-INDEX-06/-19/-20 | CONNUES | REVUE-1111, PREUVES-1111 |
| inventaire 32d : audit-knopf-ohne-grund, agenten-datumfeld, wortlaut-477 ⑦, wortlaut-459, n340, heritage, sceaux, seuils PGlite | CONNUES (rouges de domaine ou d'outillage) | `docs/inventaire-zero/32d-banc-entier.md` ; audit-knopf pris par M1.ba-05 |
| AUDIT-FINDINGS AR-05 (App.jsx 22 520 lignes) | RISQUE, pas une faute | maintenance, non testable |
| TEST-SIM C3 (`lib/audit/db-anforderungen.js`, `zustaendigkeit.js` montés nulle part) | RISQUE (code mort) | aucun écran ne les lit |

Routé à M2 pour les audits de domaine : LOHN `LohnabzuegeTab.jsx:242` (`isError` non lu → « (0) Keine Vorschuss-Anträge » sur panne) ;
FLOTTE `aktionLabel("bewegung_storniert")` = « Materialbewegung storniert » pour une annulation de carburant (aktionen.js:1202, kraftstoff/repository.js:2232),
App.jsx:15296 renvoie à « Stammdaten → ZUGRIFF » inexistant ; VERWALTUNG « × » d'un Nachweis supprime sans question ni journal (App.jsx:21762, 17664) ;
KOMM App.jsx:4333 rôle inconnu → sujet lohn dans le compteur (proche du connu 4349) ; DATENCENTER `src/main.jsx:175`
lance la Nachführung du registre avec `weeksLesen: () => []` (Zeiger LN sans Schichten possibles — non prouvé).

## 4. NON COUVERT (sans banc) — risques

- `src/data/backendFlag.js` : chemin « relecture tombée » (T-03), `casJeEintrag`, fonctions System-Health.
- `src/lib/storage.js` : `zeileStandLesen`, `zeileGeste` ; `sChatBilanz` seulement par mocks.
- `src/components` : PassendesFeld, PdfSeiten, padEscape ; MonatFeld (seul le vidage est éprouvé). Risque faible.
- ZahlFeld : après frappe illisible puis sortie du champ, `onGueltig(false)` n'est pas remis à vrai (bouton gris jusqu'à la frappe suivante) — à mesurer au navigateur.
- Versionswache : la marque `josan-versionswache` n'est pas dans `NEULADEN_MARKEN` (deux rechargements de suite possibles) — à mesurer.
- dokument/assistent/smart/audit/diagnose : 16 fichiers sans banc direct (liste en annexe G), dont `kontrolleErfassenTuer.js`, `maKatalogSeit.js` ; `nachfassRegarde.js` (lecture en panne → `{}`, marque « déjà relancé » perdue — non prouvé) ; `bilanzRepository`, `woerterbuchRepository` gardés côté client par le rôle passé en paramètre (le serveur doit garder).
- Format : `euro("12,50")` → « 0,00 € », `prozent("")` → « 0 % », `stunden("7,5")` → « NaN h » — aucun appelant prouvé avec ces entrées.
- Doc : `zahlAusDe` dit « 1.15 » → null, le code rend 1,15.
- Anciens « CORRIGÉE-SANS-BANC » : 99 constats (liste dans les annexes) — corrigés à la lecture et souvent à l'exécution `node`, sans banc qui cite leur id.
- S187-8, S093-3, S139-2 : bancs verts mais qui ne lisent que du HTML rendu ou la source (pas de jsdom).

## 5. Anciens audits — compte par état (périmètre transverse)

| source | CORRIGÉE-PROUVÉE | CORRIGÉE-SANS-BANC | ENCORE PRÉSENTE | REJETÉE/VOULUE | NON VÉRIFIABLE | DOMAINE (classés) |
|---|---|---|---|---|---|---|
| BUGS-947 L01 non faits (8) + L16 vivants (66) | 18 | 2 | 3 lignes / 2 défauts : LL954 → T-08 ; X17 → décision/lohn | 3 | 0 | 46 |
| BUGS-947 L02 + L04 (117) | 47 | 22 | 1 : isoJahr → T-01 | 13 | 0 | 33 |
| BUGS-947 L05 + L14 (179 + 9 en plus) | 95 | 52 | 0 | 4 | 1 | 33 (+2) |
| AUDIT-FINDINGS, AUDIT-STATE, ARCHITEKTUR, BLOC27B, TRACEABILITY, SICHERHEIT (74) | 16 | 4 | 3 : S-06 → T-02 ; AF-15 → lohn ; AR-05 → risque | 8 | 7 | 36 |
| TEST-ULTIME, TEST-FINAL, SIM5, VT2609, ABDECKUNG-455, AUDIT-CHATGPT | 47 | 14 | 4 : 2 domaine (flotte, verwaltung), 1 risque, 1 décision | 16 | 17 | ≈ 900 (dont 528 recettes hors app) |
| AUDIT-BUSINESS K4, E3…E9, REVUE-1111, revue-1111, PREUVES-1111, inventaire 32d | 29 | 5 | 7 non connues → T-10..T-14 + 31 #6 CONNUE (ba-08) + G13 décision ; 1 décision (30 #7) ; 6 CONNUES | 3 | 5 | 41 |
| **total** | **252** | **99** | **8 → bancs rouges** ; 7 CONNUES ; 4 décisions ; 2 risques ; 4 domaine | **47** | **30** | ≈ 1090 |

Les 4 constats « sans objet » i18n (S010-5, S010-6, L16 #46, cédille roumaine) et la plupart des REJETÉES de TEST-SIM
tombent par la décision du 26.10 : l'app ne parle plus qu'allemand (`src/i18n.js` l.1-8).
Trois rejets anciens de L04 sont depuis corrigés : `euro(1750)` → « 1.750,00 € » (S064-4, S065-3), `rund2(1.005)` → 1.01 (S065-2).

Le détail ligne à ligne (réf → état 32i → preuve) est dans les annexes A à F ci-dessous.

---

# Annexe A — BUGS-947 L01 non faits et L16 vivants

## Anciens constats L01 (non faits) et L16 (vivants) — état sur 32i (c15b37dde7)

Lecture seule. Bancs joués sur 32i (tous verts) :
- `src/__tests__/bugs947/l16/l16-vivants.test.js` — 38/38 (parties I, II, IV gardent des réparations ; partie III garde le seul défaut encore vivant, A#5-①)
- `src/__tests__/bugs947/l01/l16-*.test.js` (6 fichiers) — 79/79
- `src/__tests__/bugs947/l02/L16-37-46-X9.test.js` — 30/30
- `src/__tests__/bugs947/l01/defaut-47-seed-ohne-geheimnisse.test.js` — 19/19
- `src/__tests__/n107-fiche-und-matrix.test.js` — 6/6

Remarque : `ROUTAGE-DEPUIS-L11.md` ne route aucun constat L16. Le routage des 65 est dans `RAPPORT-L16.md` §D.1.
Les 7 « non faits » de L01 (RAPPORT-CLOTURE §1) sont dans la table « NON FAIT — et pourquoi » de RAPPORT-L01. Cette table a 8 lignes : les 7 venus du routage L16, plus `App.jsx:4349` (ROLE_TOPICS), signalé hors partie A. Les 8 sont traités ici.

## (a) L01 — non faits

| réf | source (doc) | résumé 1 ligne | état 32i | preuve |
|---|---|---|---|---|
| X5 / A#5 | RAPPORT-L01 « NON FAIT (8) » | clé des Hinweise `${wi}_${bi}` (position de la semaine) | DOMAINE plan (encore présente, connue) | banc `l16-vivants` III « A#5-① » vert parce que le défaut est là ; RAPPORT-L16 E.11 |
| X17 / A.2 L~3420 | idem | Finanzen : `agg()` compte les heures Ist, `proMonat`/`proWoche`/`totNet` comptent les heures du plan | ENCORE PRÉSENTE — CONNUE (RAPPORT-L01 NON FAIT : « une décision ») | `src/legacy/App.jsx:17179` contre `:17166`, `:17188-17195` — voir candidates |
| T5 / X8 | idem | section ZUGRIFF absente, PIN master figé à « 2026 » | CORRIGÉE-PROUVÉE (la connexion par PIN est supprimée, R3.2 27.10) | `l01/defaut-47-seed-ohne-geheimnisse.test.js` « la porte master par PIN est éteinte ». Reste un texte : `App.jsx:15296` (écran Kraftstoff) dit « Stammdaten → ZUGRIFF », alors que `chefTel` est dans la section PARAMETER (`:18971`) → DOMAINE flotte, MINEURE |
| A.2 LL954 | idem | la session ne garde que le nom : deux homonymes partagent une fiche | ENCORE PRÉSENTE — CONNUE (RAPPORT-L01 NON FAIT ; absente du bus 1111 et de PREUVES/REVUE/inventaire) | `App.jsx:1288` + `:19580` — voir candidates |
| A.2 LL480/L4186 | idem | l'id d'un Einsatz est positionnel ; `ist[e.id]` est lu sans vérifier le nom | DOMAINE plan / lohn | `lib/woche.js` (id), `lib/lohn.js` (`istEinsatz`) |
| A.2 L192-193 (site partagé `lohn.js`) | idem | `||15` / `||25` mangent un 0 voulu dans `normSd` | DOMAINE lohn (corrigée) | banc `l16-vivants` I « A.2/L192-193 » vert (`normSd` respecte 0) |
| 44 (site partagé `revDate`) | idem | `revDate("AAAA-MM-JJ")` rend minuit UTC | REJETÉE / VOULUE | contrat `l16-vivants` IV « A#44 » ; décision de la fenêtre de bureau du 16.10 de garder l'étalon `wortlaut-541-k12` (RAPPORT-L16 E.4 et E.7 ③) ; remède posé aux sites d'appel (`berlinTag`…) |
| App.jsx:4349 (ROLE_TOPICS) | RAPPORT-L01 NON FAIT, dernière ligne | un `drole` inconnu reçoit les 6 sujets, `lohn` compris | DOMAINE komm (encore présente, connue) | `App.jsx:4333` `ROLE_TOPICS[drole]?themenVon(drole):Object.keys(TOPICS)` ; le commentaire en place (l.4319-4332) le documente. Effet limité au badge non-lu, et un `drole` hors profil retombe sur `KEIN_PROFIL` dans `dispoSitzung` dès qu'une liste de rôles fraîche existe |

## (b) L16 — les 65 vivants (66 lignes : T3 « voulu » est compté à part dans le rapport)

| réf | source (doc) | résumé 1 ligne | état 32i | preuve |
|---|---|---|---|---|
| A#2 | RAPPORT-L16 §A | un admin désactivé reste admin (admin-accounts) | DOMAINE serveur | (banc `l16-vivants` II A#2 vert) |
| A#3 | §A | en démo, le changement de mot de passe touche le vrai compte | CORRIGÉE-PROUVÉE | `l01/l16-routes-3-30-34-x18.test.js` n°3 ; `App.jsx:6215` `demo={props.demoOn}` |
| A#5 | §A | Hinweise déplacées sur un autre chantier | DOMAINE plan | volet ① encore vivant (`l16-vivants` III), volets ②③ corrigés |
| A#9 | §A | formation ou congé sans solde décomptés des congés payés | DOMAINE verwaltung/anträge | — |
| A#29 | §A | ArbZG : repos < 11 h non vu | DOMAINE plan | (`l16-vivants` I A#29 vert) |
| A#30 | §A | tri « équitable » faux sur les semaines à cheval sur deux mois | DOMAINE plan | (`l16-vivants` II A#30 + `l01/l16-routes-3-30-34-x18` verts) |
| A#33 | §A | rapport hebdo comparé à des chiffres mensuels (FinanzenView) | CORRIGÉE-PROUVÉE | `l16-vivants` II A#33 ; `l01/l16-routes-21-33.test.js` n°33 |
| A#34 | §A | « Vorwoche » = semaine précédente de la liste | DOMAINE flotte/kraftstoff | (bancs verts) |
| A#35 | §A | historique LN trié comme du texte | DOMAINE plan/einsatz (LN) | (`l16-vivants` II A#35 vert) |
| A#47 | §A | le seed « app » emporte salaires et PIN | CORRIGÉE-PROUVÉE | `exportSeedApp` supprimé ; `l16-vivants` II A#47 + `l01/defaut-47-seed-ohne-geheimnisse.test.js` |
| A#50 | §A | « storniert » en minuscules payé | DOMAINE lohn | (`l16-vivants` I A#50 vert) |
| A#51 | §A | `parseRegister` : facture payée importée à 0 | CORRIGÉE-PROUVÉE | `l16-vivants` I A#51 |
| A#53 | §A | bandeau Geld : facture entière dans chaque semaine | CORRIGÉE-PROUVÉE | `l16-vivants` II A#53 ; `l01/l16-a2-demo-et-wocheneinnahmen.test.js` « LE DEFAUT n°53 » |
| A#54 | §A | Stundenkonto trop négatif | DOMAINE lohn | (`l16-vivants` II A#54 vert) |
| A#16 | §A | Ist 00:00 refusée | DOMAINE plan/einsatz | (`l16-vivants` I A#16 vert) |
| A#17 | §A | heure Ist remplacée par une valeur périmée | DOMAINE plan/einsatz | (`l01/l16-17-ist-zeit-frappe` vert) |
| A#21 | §A | course au changement de semaine dans le calcul des km | DOMAINE flotte | (bancs verts) |
| A#22 | §A | liste des comptes limitée à 200 | DOMAINE serveur | (banc A#22 vert) |
| A#23 | §A | suppression de compte toujours « ok » | DOMAINE serveur | (banc A#23 vert) |
| A#24 | §A | `setRole` promeut un Mitarbeiter | DOMAINE serveur | (banc A#24 vert) |
| A#37 | §A | profil de l'utilisateur précédent pendant un changement de session | CORRIGÉE-PROUVÉE | `l16-vivants` I A#37 ; `l02/L16-37-46-X9.test.js` #37 |
| A#39 | §A | un admin peut se désactiver ou se supprimer lui-même | DOMAINE serveur | (banc A#39 vert) |
| A#40 | §A | demande avec bis < von acceptée | DOMAINE verwaltung/anträge | — |
| A#41 | §A | Verbrauch/Preis impossibles à vider | DOMAINE flotte | (`l16-vivants` II A#41 vert) |
| A#42 | §A | libellé « Dez–Jan 2026 » sans les deux années | CORRIGÉE-PROUVÉE | `l16-vivants` I A#42 |
| A#43 | §A | retour de `addWeek` décidé dans l'updater React | DOMAINE plan | (`l16-vivants` II A#43 vert) |
| A#44 | §A | dates décalées d'un jour à l'ouest de l'UTC (`revDate`) | REJETÉE / VOULUE | contrat `l16-vivants` IV A#44 ; RAPPORT-L16 E.4 / E.7 ③ (étalon wortlaut-541) |
| A#56 | §A | corrections km attachées à la mauvaise ligne | DOMAINE flotte | (`l16-vivants` II A#56 vert) |
| A#45 | §A | bouton Reset réactivé (`m.email` au lieu de `a.email`) | DOMAINE verwaltung/stammdaten | (`l16-vivants` II A#45 vert) |
| A#46 | §A | `tt` avec deux groupes de parenthèses | CORRIGÉE-PROUVÉE | `l02/L16-37-46-X9.test.js` #46 |
| T2 | §B.1 | données sensibles lisibles par tout compte (RLS par clé) | DOMAINE serveur | — |
| T3 | §B.1 | master = chefin | REJETÉE / VOULUE | passe 2 « Rejetées » (L16-ancienne-main-verification.md) ; RAPPORT-L16 §B.1 T3 |
| T4 | §B.1 | `statistiker` annonce un « Gewinn-Cockpit » qu'il n'a pas | CORRIGÉE-SANS-BANC | `lib/roles.js:83` dit maintenant « Rentabilität je Baustelle · Kosten-Zuordnung … ». `n107-fiche-und-matrix` ③ ne teste pas le motif « cockpit » |
| T5 | §B.1 | ZUGRIFF absente, PIN master 2026 | CORRIGÉE-PROUVÉE | voir (a) T5/X8 |
| T11 | §B.1 | clés fragiles (index, position, nom) | DOMAINE plan / stammdaten | renvoie à X5, X4 (corrigé), X11 |
| X5 | §B.2 | Hinweise indexées par la position de la semaine | DOMAINE plan | voir (a) |
| X6 | §B.2 | `invite` accepte un compte sans `drole` (le côté écran est corrigé, T1) | DOMAINE serveur | — |
| X7 | §B.2 | ① données chez chaque MA ; ② PIN par défaut 0000 | ② CORRIGÉE-PROUVÉE / ① DOMAINE serveur | ② : `defaut-47` « la connexion d'un salarie par PIN est eteinte » (plus de `m.pin||"0000"`) |
| X8 | §B.2 | = T5 | CORRIGÉE-PROUVÉE | idem T5 |
| X9 | §B.2 | le drapeau démo survit à la déconnexion | CORRIGÉE-PROUVÉE | `l16-vivants` II X9 ; `l02/L16-37-46-X9.test.js` |
| X11 | §B.2 | renommer un employé casse ses liens | DOMAINE stammdaten | (`l01/l16-x11-umbenennen` vert) |
| X17 | §B.2 | Finanzen : heures du plan contre heures Ist | ENCORE PRÉSENTE — CONNUE (RAPPORT-L01 NON FAIT) | `App.jsx:17179` / `:17188-17195` / `:17166` |
| X18 | §B.2 | compteurs du Cockpit non filtrés par rôle | CORRIGÉE-PROUVÉE | `l01/l16-routes-3-30-34-x18.test.js` X18 |
| S1 | §B.3 | une Ist refusée repasse en ok | DOMAINE plan/einsatz | = LL4183 (banc vert) |
| S3 | §B.3 | invitation sans profil | DOMAINE serveur | — |
| S4 | §B.3 | `accOf` rattache un compte Dispo | DOMAINE verwaltung | = L~3990 (banc vert) |
| S6 | §B.3 | Ist liée à la position du créneau | DOMAINE plan / lohn | = LL480 |
| A.2 L249 | §C | `normTel("+49 (0)151…")` garde le 0 | CORRIGÉE-PROUVÉE | `l16-vivants` I A.2/L249 |
| A.2 L536-540 | §C | `parseRegister` : nombre allemand en texte, `seen` global aux feuilles | CORRIGÉE-PROUVÉE | `l16-vivants` I A.2/L536-540 ① et ② |
| A.2 LL4183-4186 | §C | « Zeiten erfassen » écrase une décision | DOMAINE plan/einsatz | (`l01/l16-a2-droits-et-decisions` vert) |
| A.2 LL480/L4186 | §C | id d'Einsatz positionnel | DOMAINE plan / lohn | — |
| A.2 LL954 | §C | session par nom, homonymes | ENCORE PRÉSENTE — CONNUE (RAPPORT-L01 NON FAIT) | `App.jsx:1288`, `:19580` |
| A.2 L~3800-3810 | §C | une chefin peut inviter un master | DOMAINE verwaltung / serveur | menu corrigé (`l01/l16-a2-droits-et-decisions` vert) ; côté serveur, décision ouverte (RAPPORT-CLOTURE §5.1) |
| A.2 L~3990 | §C | `accOf` apparie par e-mail seul | DOMAINE verwaltung | (banc vert) |
| A.2 L192-193 | §C | les replis `||` mangent un 0 | DOMAINE lohn | (banc A.2/L192-193 vert) |
| A.2 L1998 | §C | note « ohne Zuschläge » contre un montant avec majorations | DOMAINE flotte | texte disparu (RAPPORT-L01 « DISPARU ») ; `grep "ohne Zuschl"` ne le trouve plus à cet endroit |
| A.2 LL1132-1141 | §C | « Demo laden » écrase le plan sans confirmation | CORRIGÉE-PROUVÉE | `l01/l16-a2-demo-et-wocheneinnahmen.test.js` (LL1132) |
| A.2 LL149/L168 | §C | = T4 | CORRIGÉE-SANS-BANC | `lib/roles.js:83` |
| A.2 LL1811 | §C | le bandeau Geld ignore `rechnreg` | CORRIGÉE-PROUVÉE | `l01/l16-a2-demo-et-wocheneinnahmen.test.js` (LL1811) |
| A.2 LL3063 | §C | filtre « nur OK » sur le statut brut | DOMAINE lohn | (banc vert) |
| A.2 LL635-643 | §C | chevauchements ignorés par `ruheVerstoesse` | DOMAINE plan | (banc vert) |
| A.2 LL657-659 | §C | `nextShifts` produit des Schichten en 1970 | DOMAINE plan | (banc vert) |
| A.2 L~3420 | §C | = X17 | ENCORE PRÉSENTE — CONNUE | idem X17 |
| A.2 L~3924 | §C | « marquer lu » ne dépend que de `[view]` | DOMAINE komm | (banc vert) |
| A.2 L~4080 | §C | = A#45 | DOMAINE verwaltung | (banc vert) |
| A.2 admin-accounts LL74-90 | §C | `invite` laisse un compte Auth sans profil | DOMAINE serveur | (banc vert) |

## Le compte

(a) L01 non faits (8 lignes) : CORRIGÉE-PROUVÉE 1 (T5/X8) · ENCORE PRÉSENTE — CONNUE 2 (X17, LL954) · REJETÉE/VOULUE 1 (44) · DOMAINE 4 (X5 plan, LL480 plan/lohn, L192-193 lohn — corrigée, 4349 komm — encore présente).

(b) L16 (66 lignes, dont T3) :
- CORRIGÉE-PROUVÉE : 17 lignes (A#3, 33, 37, 42, 46, 47, 51, 53 ; T5, X7②, X8, X9, X18 ; L249, L536-540, LL1132, LL1811)
- CORRIGÉE-SANS-BANC : 2 (T4, LL149/L168, même défaut)
- ENCORE PRÉSENTE — CONNUE : 3 lignes pour 2 défauts (X17 = L~3420 ; LL954)
- REJETÉE / VOULUE : 2 (A#44, T3)
- NON VÉRIFIABLE ICI : 0
- DOMAINE : 42 lignes (serveur 10 : A#2, 22, 23, 24, 39, T2, X6, S3, invite, plus X7① dans la ligne X7 ; plan/einsatz/lohn/flotte/verwaltung/komm/stammdaten : le reste)

Dans le périmètre transverse, aucune réparation déclarée par L16 n'a été défaite : tous les bancs de garde sont verts sur 32i.

## CANDIDATES FAUTES

Aucune faute nouvelle et inconnue. Les deux défauts transverses encore présents sont documentés comme NON FAIT dans RAPPORT-L01. Ils ne sont repris ni au bus 1111, ni dans PREUVES-1111, REVUE-1111 ou inventaire-zero. Je les détaille pour qu'on puisse décider de les reprendre.

### 1. LL954 — la session ne porte que le nom : un homonyme ouvre la fiche de l'autre
- Où : `src/legacy/App.jsx:1288` `setSession({role:"ma",name:ziel.name})` (même forme aux lignes 1073, 1075, 1240, 1246, 1263), puis `src/legacy/App.jsx:19580` `const me=maByName(data.stammdaten,name);` (`MA` reçoit `name={session.name}`, l.3292). `maByName` (`src/lib/lohn.js:1099`) rend le PREMIER porteur du nom.
- Cause : `maStartZiel` (`src/lib/profil-laden.js:197`) trouve bien la fiche par `mitarbeiter_id`, mais il ne rend que `name`. L'id est perdu, et la vue MA revient à la fiche par le nom.
- Scénario (exécuté avec `node`, script `ll954.mjs` dans le scratchpad) : `mitarbeiter=[{id:"a",name:"Testa Muster"},{id:"b",name:"Testa Muster"}]`, `maStartZiel({role:"mitarbeiter",mitarbeiterId:"b",mitarbeiter})` → `{ziel:"ma",name:"Testa Muster"}`, puis `maByName({mitarbeiter},"Testa Muster").id` → `"a"`. Attendu : `"b"`.
- Test vitest minimal : attendre que `maStartZiel(...)` rende aussi `id:"b"`, et lire la source pour vérifier que `MA` est résolu par cet id (`setSession({role:"ma",id:…,name:…})`).
- Gravité proposée : MAJEURE. La personne voit le profil, le Lohn et les documents d'une autre. Le cas est rare (deux salariés du même nom), mais le serveur connaît déjà une fuite liée aux homonymes : bus « F-L2-2 … rend à un homonyme les demandes ».

### 2. X17 / A.2 L~3420 — Finanzen : deux sources d'heures dans le même écran
- Où : `src/legacy/App.jsx:17179` dans `agg()` : `o.h+=(G.netBy[e.id]||e.net)/60` (Ist d'abord). En face, `:17188-17191` `proMonat` : `o.h+=e.net/60`, `:17192-17195` `proWoche` : `h:E.reduce((s,e)=>s+e.net,0)/60`, et `:17166` `totNet=pe.reduce((s,e)=>s+e.net,0)` : ces trois-là comptent le plan.
- Cause : aucune autorité unique ; l'écran ne dit pas laquelle des deux il montre.
- Scénario : un Einsatz planifié 8 h (`e.net=480`) avec une Ist de 6 h (`G.netBy[e.id]=360`) → le tableau de la période affiche 6 h, la série du mois et la série de la semaine affichent 8 h. Ces calculs vivent dans le composant et ne sont pas exportés, donc le test minimal est une lecture de la source : attendre la même expression d'heures dans `agg` et dans `proMonat`. On peut aussi extraire une fonction pure `heuresEinsatz(G,e)` et la tester.
- Gravité proposée : MINEURE. RAPPORT-L01 la classe comme DÉCISION à prendre : choisir Ist ou plan, puis afficher lequel.

### Note (hors périmètre, pour mémoire)
- `App.jsx:15296` (Kraftstoff, DOMAINE flotte) : le texte renvoie à « Stammdaten → ZUGRIFF », section qui n'existe pas ; le champ `chefTel` est dans PARAMETER (`:18971`). MINEURE.
- `App.jsx:4333` (DOMAINE komm) : un `drole` inconnu reçoit les six sujets dans le compteur non-lu ; c'est connu et commenté en place.

---

# Annexe B — BUGS-947 L02 et L04

## Anciens constats BUGS-947 — lots L02 (coque et composants) et L04 (lib données et formats) — état sur 32i

Base vérifiée : `c15b37dde7` (branche m2/audit-transverse-1111), en lecture seule.
Sources : docs/AUTOPILOT/BUGS-947/L02-coque-et-composants.md, RAPPORT-L02.md, L04-lib-donnees-et-formats.md, RAPPORT-L04.md, TOUS-LES-BUGS.md, TRAIN-3-DETTES.md.

Méthode :
- Résultat de la suite (scratchpad `bugs947-transverse.json`) : **1237 essais, 0 rouge**. Tous les fichiers `src/__tests__/bugs947/l02/*` (16) et `l04/*` (43) sont **verts** sur 32i.
- Pour chaque constat sans banc nommé : correction retrouvée dans le code actuel par son commentaire `Sxxx-y` + lecture, et pour les fonctions pures, exécution réelle (`node`, scripts dans `scratchpad/chk/`), sous `TZ=UTC` quand le défaut est un défaut de fuseau.
- TOUS-LES-BUGS.md ne contient pas d'autres lignes L02/L04 que celles des fichiers de lot (mêmes ids). TRAIN-3-DETTES.md : rien de propre à L02/L04 (seule mention : la dette n°4 « fenêtres figées », JOUÉE le 17.10, qui a dérivé aussi les fenêtres des bancs l02-l15 — pas un défaut de code).
- **Fait majeur trouvé en route** : depuis le 26.10.2026 (commit `bbff0284e4` « WP4 · i18n.js auf Deutsch reduziert », décision du propriétaire écrite en tête de `src/i18n.js` ; docs/AUTOPILOT/AUDIT-CHATGPT-2026-10-26/STAND-30-10.md ligne P19 « nur Deutsch »), l'app ne parle plus qu'allemand : `tt`/`ttFor` sont des identités, `i18n.auto.js`, `nachtraege()`, le pli `ausWoerterbuch` n'existent plus. Tous les constats de traduction de L02 (et le n°21 routé de L04) sont donc **SANS OBJET (VOULUE)**.

## 1. Table

### Lot L02 — coque et composants (17 + 3 routés L16 + 1 routé coordination + 1 trouvé par le lot)

| réf | source (doc) | résumé 1 ligne | état 32i | preuve |
|---|---|---|---|---|
| JOSAN-V2-F22 | L02 C-SUR / RAPPORT-L02 | FrageHost retire la question par position : double OK perd la suivante | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l02/JOSAN-V2-F22.test.js (12 verts) |
| JOSAN-V2-F23 | L02 C-SUR | DokumentLeser : idx jamais borné quand `seiten` raccourcit (écran blanc) | CORRIGÉE-PROUVÉE | l02/JOSAN-V2-F23.test.js (14 verts) |
| S007-2 | L02 MEDIUM | setNewPassword : signOut global échoué, message « succès » quand même | CORRIGÉE-PROUVÉE | l02/S007-1-S007-2.test.js (12 verts). Les « 5 lignes i18n.auto » routées (§1 RAPPORT-L02) sont sans objet (allemand seul, WP4) |
| S007-3 | L02 MEDIUM | `<Bestaetigen>` sans `key` : freitext repris par la question suivante | CORRIGÉE-PROUVÉE | l02/JOSAN-V2-F22.test.js ⑤ |
| S008-4 | L02 MEDIUM | même cause : wortEingabe survit, bouton rouge actif d'entrée | CORRIGÉE-PROUVÉE | l02/JOSAN-V2-F22.test.js ⑤ |
| S010-1 | L02 MEDIUM | SitzungsWache : focus au retour d'un onglet gelé relance une session expirée | CORRIGÉE-PROUVÉE | l02/S010-1.test.js (13 verts) ; aussi src/__tests__/lauf4/ecran-uhr.test.js |
| S010-5 | L02 MEDIUM | i18n : un import raté de i18n.auto.js n'est jamais redemandé | REJETÉE / VOULUE (sans objet) | Plus aucun import de traductions : décision « nur Deutsch » WP4 26.10.2026, en-tête src/i18n.js, commit bbff0284e4. Banc l02/S010-5.test.js réécrit, vert |
| S010-6 | L02 LOW | ttFor ne fait pas le pli des chaînes composées | REJETÉE / VOULUE (sans objet) | idem : `ttFor(lang,str)` rend `str` (src/i18n.js). Banc l02/S010-6.test.js vert |
| S007-1 | L02 LOW | forgot() : vieux message de succès à côté de l'erreur | CORRIGÉE-PROUVÉE | l02/S007-1-S007-2.test.js |
| S007-5 | L02 LOW | DatumFeld.ausIso : « 0026-09-04 » affiché 1926 | CORRIGÉE-PROUVÉE | l02/S007-5-S007-6.test.jsx (12 verts) |
| S007-6 | L02 LOW | doublon de S007-5 (année < 1000 refusée) | CORRIGÉE-PROUVÉE | l02/S007-5-S007-6.test.jsx |
| S008-2 | L02 LOW | DokumentLeser : PageUp/PageDown ne remettent pas le zoom AUTO | CORRIGÉE-PROUVÉE | l02/S008-2-S009-1-S010-4.test.js (21 verts) |
| S009-1 | L02 LOW | KundenModus.anfrage : try/finally sans catch | CORRIGÉE-PROUVÉE | l02/S008-2-S009-1-S010-4.test.js ; aussi src/__tests__/rev-components-1111/kundenmodus-ausgang-panne.test.jsx |
| S009-5 | L02 LOW | SignaturPad : taille du canvas figée au montage (largeur 0 si caché) | CORRIGÉE-PROUVÉE | l02/S009-5.test.js (16 verts) ; aussi src/__tests__/b04-signatur-zug-skaliert.test.js |
| S010-4 | L02 LOW | UnterwegsLeiste : verwerfen/wiederherstellen sans catch, `r.refus` sans garde | CORRIGÉE-PROUVÉE | l02/S008-2-S009-1-S010-4.test.js |
| S187-2 | L02 LOW | schale/gruppen : JSON corrompu → repli des groupes jamais sauvé | CORRIGÉE-PROUVÉE | l02/S187-2.test.js (20 verts) |
| S187-3 | L02 LOW | schale/mobbar : « Mehr » compte des vues hors menu et en double | CORRIGÉE-PROUVÉE | l02/S187-3.test.js (16 verts) |
| L16 #37 | RAPPORT-L02 « routés par L16 » | AuthGate : profil du compte précédent visible au changement de session | CORRIGÉE-PROUVÉE | l02/L16-37-46-X9.test.js (30 verts) |
| L16 #46 | RAPPORT-L02 « routés par L16 » | i18n : regex paresseuse du pli des parenthèses | REJETÉE / VOULUE (sans objet) | Le pli n'existe plus (allemand seul, WP4 26.10.2026, src/i18n.js) |
| L16 X9 | RAPPORT-L02 « routés par L16 » | signOut n'efface pas `josan_demo` / `josan_tutorial` | CORRIGÉE-PROUVÉE | l02/L16-37-46-X9.test.js |
| S032-1 | RAPPORT-L02 « routé par la coordination » | leserGeometrie.leserGrenzen : plafond ignore l'échelle HOEHE (le pincement rétrécit) | CORRIGÉE-PROUVÉE | l02/S032-1.test.js (13 verts) |
| (sans id) roumain à cédille | RAPPORT-L02 « trouvé par le lot » | 21 valeurs roumaines en ş/ţ turcs | REJETÉE / VOULUE (sans objet) | Plus de roumain (WP4). Banc l02/rapport-valeurs-routees.test.js vert ; ro-cedille-curee.test.js n'existe plus |

### Lot L04 — lib données et formats (81 du lot + routés)

| réf | source (doc) | résumé 1 ligne | état 32i | preuve |
|---|---|---|---|---|
| JOSAN-V2-F07 | L04 C-SUR | eingabeUrteil : nombre allemand mal lu (« 1.500 » → 1,5) | CORRIGÉE-PROUVÉE | l04/JOSAN-V2-F07.test.js (7 verts) |
| JOSAN-V2-L02 | L04 C-SUR | geld.buildGeld : bornes du registre en UTC + tolérance d'un jour | DOMAINE lohn/geld | (pour info : l04/JOSAN-V2-L02.test.js vert) |
| JOSAN-V2-L03 | L04 C-SUR | woche.buildAbsences : absence perd son dernier jour au passage à l'heure d'hiver | DOMAINE plan | (l04/JOSAN-V2-L03.test.js vert) |
| JOSAN-V2-R11 | L04 C-SUR | backup.adminProtokolleLoeschen : journal vidé avant la garde | CORRIGÉE-PROUVÉE | l04/JOSAN-V2-R11.test.js (5 verts) |
| JOSAN-V2-R12 | L04 C-SUR | dispoImport.zusatzFusionieren perd `lnw` | DOMAINE plan | (l04/JOSAN-V2-R12.test.js vert) |
| JOSAN-V2-R18 | L04 C-SUR | ui-schrift.lokaleAnzeigeLoeschen écrase les autres champs de josan:anzeige | CORRIGÉE-PROUVÉE | l04/JOSAN-V2-R18.test.js (6 verts) |
| S041-8 | L04 MEDIUM | backup : pièces écrites avant l'index (filet mélangé) | CORRIGÉE-PROUVÉE | l04/S041-8.test.js ; src/lib/__tests__/agenten-szenario-94-wiederherstellung-glocke-und-abbruch.test.js |
| S042-6 | L04 MEDIUM | baustelleCascade.remapPipeKey : `key` pas réindexé | DOMAINE projekte | (l04/S042-6.test.js vert) |
| S042-7 | L04 MEDIUM | garde `/^.+\/\d+$/` rejetterait « KW12/3/2 » | REJETÉE | RAPPORT-L04 §MEDIUM (mécanisme faux), banc l04/S042-7.test.js |
| S043-3 | L04 MEDIUM | cascade : `b${indexMap.get(oldBi)}` → « bundefined » | DOMAINE projekte | (l04/S043-3.test.js vert) |
| S043-7 | L04 MEDIUM | cascade : branche chat déclarée finie avant l'écriture du chatindex | DOMAINE projekte | (l04/S043-7.test.js vert) |
| S044-1 | L04 MEDIUM | bedarfsprognose : clé/tri par KW seule à travers l'an | DOMAINE plan | (l04/S044-1-et-S044-6.test.js vert) |
| S044-6 | L04 MEDIUM | doublon de S044-1 | DOMAINE plan | idem |
| S048-1 | L04 MEDIUM | diagnose : `Math.round(summeCt/100)` perd les centimes | CORRIGÉE-PROUVÉE | l04/S048-1.test.js |
| S048-2 | L04 MEDIUM | diagnose : ensemble de cibles vide → « alle Empfänger » | REJETÉE | RAPPORT-L04 §MEDIUM (cas impossible, sammler.js ; contredit banc n°448 ④) ; banc l04/S048-2-et-S087-4.test.js |
| S048-5 | L04 MEDIUM | diagnose.ueberschneidet ignore les postes de nuit | CORRIGÉE-PROUVÉE | l04/S048-5-et-S048-7.test.js |
| S048-6 | L04 MEDIUM | doublon de S048-1 (40 ct → 0,00 €) | CORRIGÉE-PROUVÉE | l04/S048-6.test.js |
| S048-7 | L04 MEDIUM | doublon de S048-5 | CORRIGÉE-PROUVÉE | l04/S048-5-et-S048-7.test.js |
| S060-2 | L04 MEDIUM | echtzeitAbgleich : curseur poussé par une horloge en avance | CORRIGÉE-PROUVÉE | l04/S060-2-et-S081-3.test.js ; src/__tests__/lenteur-0611/l3-premier-tic-cible.test.js |
| S062-2 | L04 MEDIUM | excel : argent « 1.234,56 » texte → 0 silencieux | DOMAINE verwaltung (import Excel) | (l04/S062-excel.test.js vert) |
| S062-3 | L04 MEDIUM | excel : import coupé à la ligne 220 | DOMAINE verwaltung | idem |
| S062-6 | L04 MEDIUM | doublon de S062-3 | DOMAINE verwaltung | idem |
| S062-8 | L04 MEDIUM | excel : PIN par défaut « 0000 » / 4 derniers chiffres du tél. | DOMAINE verwaltung | (l04/S062-excel.test.js vert ; `neuePin()` excel.js:70 ; plus aucun « 0000 » dans legacy/App.jsx ni AuthGate.jsx → le volet « A ROUTER n°4 » est aussi refermé) |
| S064-7 | L04 MEDIUM | format.normTel garde le 0 de transit (« +49 (0)170 » → 490170…) | CORRIGÉE-PROUVÉE | l04/S064-7.test.js ; node : normTel('+49 (0)170 1234567') = "491701234567" |
| S065-4 | L04 MEDIUM | format.fmtH(-30) = « -1:-30 » | CORRIGÉE-PROUVÉE | l04/S065-4.test.js ; node : fmtH(-30) = "-0:30" |
| S065-5 | L04 MEDIUM | geduldigesFeld : valeur acceptée réécrite à la sortie du champ | CORRIGÉE-PROUVÉE | l04/S065-5-et-S086-1.test.js |
| S068-4 | L04 MEDIUM | kontakt.telHref : « +» perdu avec un blanc devant | CORRIGÉE-PROUVÉE | l04/S068-4.test.js ; node : telHref(' +49 171 123') = "tel:+49171123" |
| S068-5 | L04 MEDIUM | doublon de S068-4 | CORRIGÉE-PROUVÉE | l04/S068-5.test.js |
| S079-7 | L04 MEDIUM | sakra-mappe : LN de grappe caché pour les autres Kästen | DOMAINE einsatz/LN | (l04/S079-7.test.js vert) |
| S081-3 | L04 MEDIUM | sessionMeldungen : `st===0` gagne sur le motif (« pas de connexion » faux) | CORRIGÉE-PROUVÉE | l04/S060-2-et-S081-3.test.js |
| S085-3 | L04 MEDIUM | stammdatenZeilen : taux de paie retirés jamais effacés | DOMAINE verwaltung/lohn | (l04/S085-3.test.js vert ; l'effacement réel était routé « A ROUTER n°5 ») |
| S085-4 | L04 MEDIUM | storage : rejeu de file retire une entrée plus récente | CORRIGÉE-PROUVÉE | l04/S085-4-et-S085-5.test.js |
| S086-1 | L04 MEDIUM | tagDuplizieren : écrasement « matériel seul » efface le statut du jour | DOMAINE plan | (l04/S065-5-et-S086-1.test.js vert) |
| S087-4 | L04 MEDIUM | verlauf : rotation sans contrôle de version entre onglets | REJETÉE | RAPPORT-L04 §MEDIUM (contrôle de version existe : sSet + mitWiederholung) ; banc l04/S048-2-et-S087-4.test.js ⑤ |
| S032-2 | L04 LOW | aktionen : jour UTC au lieu de Berlin (00–02 h) | CORRIGÉE-SANS-BANC | src/lib/aktionen.js:174-180 ; node TZ=UTC, heute=2026-11-10T23:30Z, faelligAm 2026-11-11 → « heute fällig » (juste) |
| S039-2 | L04 LOW | atws.boxenZahl('  ') = 0, '1.000' = 1 | DOMAINE material | (code atws.js:68 ; node : null et 1000) |
| S041-2 | L04 LOW | backup : échec du photographe des tables non dit | CORRIGÉE-SANS-BANC | src/lib/backup.js:1073, :1153 (`tabellenFehler`) |
| S041-4 | L04 LOW | backup : restauration sans `wer` | CORRIGÉE-SANS-BANC | src/lib/backup.js:1301 `backupWiederherstellen(backup, { wer, rolle })` |
| S041-5 | L04 LOW | backup : filet avant restauration sans les tables | CORRIGÉE-SANS-BANC | src/lib/backup.js:1675 (commentaire + code S041-5) |
| S041-7 | L04 LOW | backup : foto:m1 né après la photo survit | CORRIGÉE-PROUVÉE | l04/S041-7.test.js |
| S042-4 | L04 LOW | cascade : orphelins non dédoublonnés | DOMAINE projekte | (l04/S042-4.test.js vert) |
| S042-5 | L04 LOW | cascade : writeWeek sauté si les sidecars lèvent | DOMAINE projekte | (l04/S042-5.test.js vert) |
| S043-6 | L04 LOW | cascade : `{error}` du RPC loeschlauf_schliessen ignoré | DOMAINE projekte | (code baustelleCascade.js, commentaire S043-6) |
| S043-8 | L04 LOW | cascade : `vollstaendig` ignore l'échec des tables | DOMAINE projekte | (code présent) |
| S044-4 | L04 LOW | bedarfsprognose : fenêtre de 7n+1 jours | DOMAINE plan | (code bedarfsprognose.js:296) |
| S044-5 | L04 LOW | doublon de S044-4 | DOMAINE plan | idem |
| S044-7 | L04 LOW | bedarfsprognose : `belegt` par nom (homonymes) | DOMAINE plan | (code bedarfsprognose.js:209, :357) |
| S047-3 | L04 LOW (= L16 n°42) | dates.quartalLabel : « Dez–Jan 2027 » | CORRIGÉE-SANS-BANC | src/lib/dates.js:524-528 ; node : weeks 2026-12-28 + 2027-01-04 → « Dez 2026–Jan 2027 » |
| S047-4 | L04 LOW | dates.zukunftsWochen remet à minuit l'ancre de l'appelant | CORRIGÉE-SANS-BANC | src/lib/dates.js:588-594 ; node : ancre 15:30 reste 15 h après l'appel |
| S047-5 | L04 LOW | demoWeltRest annonce « zahlungen » sans paiement | CORRIGÉE-SANS-BANC | src/lib/demoWeltRest.js:153-158 |
| S047-6 | L04 LOW | demoWeltRest : une seule semaine → semaine courante « durchgeführt » | CORRIGÉE-SANS-BANC | src/lib/demoWeltRest.js:167-172 (`if (!l.w0 \|\| l.w0 === l.w1) return "keine"`) |
| S048-3 | L04 LOW | diagnose : vert « alle Schlüssel… / Rollen stimmig » sans données | CORRIGÉE-SANS-BANC | src/lib/diagnose.js:217-223 et :243-249 (« nicht geprüft ») |
| S050-2 | L04 LOW | dispoImport : bornes UTC relues en local | DOMAINE plan | (code dispoImport.js:1650) |
| S060-4 | L04 LOW | eingabePorten : `tiefe: 0` devient 2 | CORRIGÉE-SANS-BANC | src/lib/eingabePorten.js:258-261 (`opt.tiefe != null ? … : 2`) |
| S060-6 | L04 LOW | eingabePorten.kommentareTilgen : apostrophe JSX avale le reste | CORRIGÉE-SANS-BANC | node : `"<p>l'Urlaub</p>\n// secret\nx"` → le commentaire est effacé |
| S061-2 | L04 LOW | eingabeUrteil : « 1.500 » → 1,5 (= F07) | CORRIGÉE-PROUVÉE | l04/S061-2.test.js |
| S062-4 | L04 LOW | excel : « 8,5 » → NaN, Verbrauch ignoré | DOMAINE verwaltung | (l04/S062-excel.test.js vert) |
| S064-3 | L04 LOW | format.schluesselKarteNormalisieren compare des « [object Object] » | CORRIGÉE-SANS-BANC | src/lib/format.js:141 (comparaison par valeur) |
| S064-4 | L04 LOW | euro(1750) = « 1750,00 € » contre le commentaire | CORRIGÉE-PROUVÉE (après rejet) | Rejeté par L04, puis `euro` changé depuis : format.js:158 ajoute le point des milliers ; node euro(1750) = « 1.750,00 € » ; banc l04/S064-4-S064-5-S065-2-S065-3.test.js l.69 l'exige |
| S064-5 | L04 LOW | parseHM('25:99') = 1599 au lieu de null | REJETÉE | RAPPORT-L04 §LOW (bizarrerie fixée par src/lib/__tests__/format.test.js, parseHM porte de toutes les heures) ; toujours 1599 sur 32i |
| S064-6 | L04 LOW | fmtH négatif (= S065-4) | CORRIGÉE-PROUVÉE | l04/S065-4.test.js |
| S064-8 | L04 LOW | formatTel devine l'indicatif à la longueur (US « +12 125… ») | CORRIGÉE-SANS-BANC | format.js:266 `landesVorwahl` ; node formatTel('+1 212 555 0100') = « +1 212 555 0100 » |
| S065-2 | L04 LOW | rund2(1.005) = 1 | CORRIGÉE-PROUVÉE (après rejet) | Rejeté par L04 ; sur 32i node rund2(1.005) = 1.01 ; banc l04/S064-4-S064-5-S065-2-S065-3.test.js vert |
| S065-3 | L04 LOW | euro sans séparateur de milliers (= S064-4) | CORRIGÉE-PROUVÉE (après rejet) | voir S064-4 |
| S066-4 | L04 LOW | kaskade-journal.beschneiden garde les 20 par position | CORRIGÉE-SANS-BANC | src/lib/kaskade-journal.js:165-180 (tri par `beendetAm`) |
| S067-1 | L04 LOW | kollisionsText : state:personalakte sans nom humain | CORRIGÉE-SANS-BANC | node : schluesselText('state:personalakte').text = « Personalakte » |
| S075-2 | L04 LOW | menue.gruppenOrdnen : rang = dernière occurrence | CORRIGÉE-SANS-BANC | src/lib/menue.js:352-357 (première place) |
| S078-6 | L04 LOW | roles.schreibRollen ne réajoute que master | REJETÉE | RAPPORT-L04 §LOW (commit bb017ec2c, src/lib/__tests__/schreibrechte.test.js l.32-36) ; banc l04/S078-6-et-S078-7.test.js |
| S078-7 | L04 LOW | roles : SCHREIB_BEREICHE['constructor'] lève | CORRIGÉE-PROUVÉE | l04/S078-6-et-S078-7.test.js |
| S080-1 | L04 LOW | schichtSpeicher : clé intérieure « weg » gardée | DOMAINE plan | (code schichtSpeicher.js:119-126) |
| S080-2 | L04 LOW | doublon de S080-1 | DOMAINE plan | idem |
| S081-1 | L04 LOW | sentinelle : jour UTC pour la clé de dédoublonnage | CORRIGÉE-SANS-BANC | src/lib/sentinelle.js:208-213 (`toLocaleDateString("sv-SE",{timeZone:"Europe/Berlin"})`) |
| S081-2 | L04 LOW | sentinelle : marque gardée si l'écriture échoue | CORRIGÉE-SANS-BANC | src/lib/sentinelle.js:100-106 (`dejaKonstatiert.delete(marque)`) |
| S085-2 | L04 LOW | stammdatenZeilen.maSchluessel(null) lève | DOMAINE verwaltung | (node : rend "" sans lever) |
| S085-5 | L04 LOW | storage : repli hors ligne rend MEM[key] par référence | CORRIGÉE-PROUVÉE | l04/S085-4-et-S085-5.test.js |
| S087-5 | L04 LOW | verlauf.zugriffVerweigert : marque gardée si logEreignis lève | CORRIGÉE-SANS-BANC | src/lib/verlauf.js:839-863 (`ZUGRIFF_GESEHEN.delete` dans le catch) |
| S088-2 | L04 LOW | vorschauAblauf : horizon passé par l'appelant sans plafond 365 | CORRIGÉE-SANS-BANC | src/lib/vorschauAblauf.js:515-524 (`Math.min(VORSCHAU_HORIZONT_MAX, …)`) |
| 008 | L04 annexe B | auteur du journal = texte libre (verlauf.js) | REJETÉE | RAPPORT-L04 §Annexe B (garde n°159 déjà là ; décision agenten-nachspiel-lohn-konfig-akteur ②) ; banc l04/008-akteur-journal.test.js |
| 014 | L04 annexe B | backup.wiederherstellungAbbruchQuittieren hors sweep, sans contrôle | CORRIGÉE-PROUVÉE | l04/014-abbruch-quittieren.test.js |
| R1-13 | L04 annexe B | cascade laisse material.verbrauch/nichtErhalten | DOMAINE projekte | (l04/R1-13.test.js vert) |
| R1-15 | L04 annexe B | LESE_KEYS sans steuerfaelle/distanzmatrix | DOMAINE projekte | (l04/R1-15.test.js vert) |
| L16 n°5 | RAPPORT-L04 « routés L16 » | notes de chantier (state:hinweise) pas suivies par la cascade | DOMAINE projekte | (l04/L16-defaut-5-hinweise.test.js vert) |
| L16 n°44 | RAPPORT-L04 « routés L16 » | revDate rend minuit UTC | REJETÉE | RAPPORT-L04 §« routés L16 » + en-tête de `berlinTag` (src/lib/dates.js, 12.10.2026) |
| L16 n°51 | RAPPORT-L04 « routés L16 » | facture payée, encaissé 0 | DOMAINE lohn/geld | — |
| L16 T4 / A.2 statistiker | RAPPORT-L04 « routés L16 » | DROLE_DESC.statistiker promettait un « Gewinn-Cockpit » absent | CORRIGÉE-SANS-BANC | src/lib/roles.js:83 (plus de « Gewinn-Cockpit »). Le volet traduction (A ROUTER n°3/n°21) est SANS OBJET (allemand seul) |
| L16 A.2 parseRegister « clé seen par feuille » | RAPPORT-L04 « routés L16 » | dédoublonnage global des factures | REJETÉE (puis repris) | RAPPORT-L04 §« routés L16 » ; la variante `sn+"\u0000"+nr` (A.2/L536-540-②) est en place, excel.js:372 — DOMAINE verwaltung |
| L16 A.2 ruheVerstoesse / nextShifts / X5 | RAPPORT-L04 « routés L16 » | repos négatif invisible ; lundi illisible → 1970 ; addWeek sans remap | DOMAINE plan | — |
| isoDay (L06) | RAPPORT-L04 « routés d'autres lots » | isoDay(revDate(...)) à l'ouest de l'UTC | REJETÉE | RAPPORT-L04 §« Routes par d'autres lots » (correction refusée par agenten-zeit-datumsautoritaet) |
| S128-6 (L10) | RAPPORT-L04 « routés d'autres lots » | geo : 429 confondu avec « adresse introuvable » | CORRIGÉE-PROUVÉE | l04/S128-6.test.js (8 verts) ; l10/S128-6.test.js |
| isoWeek (L05) | RAPPORT-L04 « routés d'autres lots » | isoWeek lit les champs locaux | CORRIGÉE-PROUVÉE | l04/isoWeek.test.js (sous-processus par fuseau) |
| berlinInstant (L05) | RAPPORT-L04 « routés d'autres lots » | fondation heure murale manquante | CORRIGÉE-PROUVÉE | l04/berlinInstant.test.js ; adoption : l04/adoption-dokument-leser, -suche, -dossier-aufschub |
| A ROUTER n°14 | RAPPORT-L04 « A ROUTER » | DossierSchirm.tagAlsIso en heure locale | CORRIGÉE-PROUVÉE | src/lib/smart/dossierBestand.js:108 `dossierAufschubBis` ; l05/S188-3.test.js |
| A ROUTER n°15 (navigation) | RAPPORT-L04 « A ROUTER » | copies privées de `isoJahr` sur champs locaux | ENCORE PRÉSENTE — CONNUE (RAPPORT-L04 « A ROUTER » n°15) | src/lib/navigation/adresse.js:47-51 — détail en §3 (les copies lnw.js, bedarfsprognose.js, ln/postfach.js : DOMAINE) |
| A ROUTER n°2 | RAPPORT-L04 « A ROUTER » | commentaire format.js promet « 1.750,00 € » | CORRIGÉE (sans objet) | euro rend désormais « 1.750,00 € » ; commentaire et code d'accord (format.js:158, :220) |

## 2. Compte par état

| état | nombre |
|---|---|
| CORRIGÉE-PROUVÉE | 47 (dont 3 « après rejet » : S064-4, S065-2, S065-3) |
| CORRIGÉE-SANS-BANC | 22 (dont A ROUTER n°2, compté ici) |
| REJETÉE / VOULUE | 13 (9 rejets L04 avec réf + 4 « sans objet » i18n de L02 : S010-5, S010-6, #46, roumain) |
| ENCORE PRÉSENTE — CONNUE | 1 (isoJahr de navigation/adresse.js) |
| ENCORE PRÉSENTE (non connue) | **0** |
| NON VÉRIFIABLE ICI | 0 |
| DOMAINE (plan, projekte, verwaltung, lohn/geld, einsatz, material) | 33 |

(Les doublons du rapport — S007-6, S008-4, S044-5/6, S048-6/7, S062-6, S064-6, S068-5, S080-2, S061-2 — sont comptés chacun sur sa ligne.)

Note : le statut « SANS-BANC » veut dire « pas de banc qui cite l'id » ; les fonctions pures (dates, format, kontakt, eingabePorten, kollisionsText, aktionen) ont été exécutées avec `node` sur le code de 32i et rendent la bonne valeur (scripts : `chk/a.mjs`).

## 3. CANDIDATES FAUTES

**Aucune faute nouvelle (non connue).** Toutes les corrections L02/L04 sont présentes dans le code de 32i ; aucune n'a été annulée par un commit postérieur ; tous les bancs l02/l04 sont verts.

Une seule faute ancienne reste, déjà nommée par RAPPORT-L04 (« A ROUTER » n°15), non suivie ailleurs (rien dans docs/PREUVES-1111, docs/inventaire-zero, docs/REVUE-1111, ni dans les sujets de origin/coord/bus-1111). Je la détaille pour qu'on puisse en faire un banc :

- **Fichier:ligne** : `src/lib/navigation/adresse.js:47-51` (utilisée par `kwSegment`, l.54-58)
- **Extrait** :
  ```js
  function isoJahr(montag) {
    const d = new Date(montag.getTime());
    d.setDate(d.getDate() + 3);
    return d.getFullYear();
  }
  ```
- **Cause** : copie privée qui lit les champs LOCAUX, alors que `isoWeek` (dates.js) compte maintenant à Berlin. `revDate("2025-12-29")` vaut minuit UTC ; à l'ouest de l'UTC c'est encore le 28.12 local, donc l'année ISO lue est 2025 alors que la semaine est KW 1 de 2026. `dates.js` exporte déjà un `isoJahr` juste.
- **Scénario de test** (mesuré) : `TZ=America/Los_Angeles`, `kwSegment("2025-12-29")` → `"kw1-2025"` ; attendu `"kw1-2026"` (sous `TZ=Europe/Berlin` : `"kw1-2026"`). Banc minimal : lancer en sous-processus avec `TZ=America/Los_Angeles` (comme l04/isoWeek.test.js) et `expect(kwSegment("2025-12-29")).toBe("kw1-2026")`.
- **Gravité proposée** : MINEURE (adresse/lien de semaine faux seulement sur un appareil hors fuseau Europe, à la semaine qui chevauche le Nouvel An ; en Allemagne, aucun effet).

---

# Annexe C — BUGS-947 L05 et L14

## Anciens constats L05 + L14 (BUGS-947) — état sur 32i (c15b37dde7)

Sources : docs/AUTOPILOT/BUGS-947/L05-lib-dokument-et-assistent.md (102), RAPPORT-L05.md, L14-audit-diagnose-et-reste.md (77), RAPPORT-L14.md, et les lignes correspondantes de TOUS-LES-BUGS.md (mêmes ids, même texte d'origine). TRAIN-3-DETTES.md : aucune de ses dettes ne touche L05/L14 (zeiterfassung, citations d'adresse, fenêtres figées, rappels train 2) — rien à classer.

Méthode :
- les 24 commits de correction de L05 et L14 (37353f065 … dc7bbce23) sont tous ancêtres de HEAD (`git merge-base --is-ancestor`) ;
- bancs : `bugs947-transverse.json` (run vitest des dossiers bugs947 l01/l02/l04/l05/l14/l16 sur 32i) : 0 échec ; les 59 fichiers l05 et 11 fichiers l14 sont verts ;
- bancs hors de ces dossiers qui citent un id : rejoués ici (`TZ=Europe/Berlin npx vitest run <23 fichiers>`) → 23 fichiers / 261 tests verts ; plus wortlaut-263 et f4-dokument-ansicht (couple i18n de RAPPORT-L05 §2.1) → 2 fichiers / 99 tests verts ;
- constats sans banc : code relu sur 32i à l'endroit du commentaire `BUGS-947/<id>` (les fichiers ont reçu beaucoup de commits ensuite : chaque correction a été relue, pas supposée), plus quelques sondes `node` sur fonctions exportées (S056-6, S034-5, S037-3, S037-2, S084-1/S083-6).
- Rien n'a été trouvé ENCORE PRÉSENT. Aucun fichier du dépôt modifié.

## 1. Table

| réf | source (doc) | résumé 1 ligne | état 32i | preuve (banc / fichier:ligne / réf décision) |
|---|---|---|---|---|
| JOSAN-V2-F03 | L05 (C-SUR) | Weekday detection uses substring n.includes on short roots, so names and ordinary words are read as weekdays. 'marti' (r… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/JOSAN-V2-F03.test.js |
| JOSAN-V2-F04 | L05 (C-SUR) | The header grid's height assumes every cell is one line tall. Each value is wrapped into several lines (zeilen), but the… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/JOSAN-V2-F04.test.js |
| JOSAN-V2-F05 | L05 (C-SUR) | The KW year is checked against the calendar year (getFullYear), not the ISO week-year | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/JOSAN-V2-F05.test.js |
| JOSAN-V2-F06 | L05 (C-SUR) | The comment says the later of the two decisions wins (accept vs. correction). The code checks for open correction reques… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/JOSAN-V2-F06.test.js |
| JOSAN-V2-L14 | L05 (C-SUR) | `regelVersion` ignore gilt/autoritaet/kategorie/quelle : un changement de règle n'est pas historisé | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/JOSAN-V2-L14.test.js |
| JOSAN-V2-R07 | L05 (C-SUR) | The mutator re-checks the row and quietly returns without writing if the row is no longer free. The function still logs … | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/JOSAN-V2-R07.test.js |
| JOSAN-V2-R08 | L05 (C-SUR) | Same problem: the mutator quietly returns if the cell changed after preparation. The function still logs schicht_entfern… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/JOSAN-V2-R08.test.js |
| JOSAN-V2-R13 | L05 (C-SUR) | The KW search checks the ISO week number against the calendar year, not the ISO week-year (demonstrated) | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/JOSAN-V2-R13.test.js |
| S037-6 | L05 (HIGH) | Test: relativesDatum('Guten Morgen, wer arbeitet heute?') and relativesDatum('heute morgen') both return 2026-05-11 inst… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S037-6.test.js |
| S037-8 | L05 (MEDIUM) | Test: 'Schicht um 6.10 Uhr' gives {tag:6, monat:10}, so a time becomes 6 October. A bare '8.12' as a date is legitimate. | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S037-8.test.js |
| S038-1 | L05 (MEDIUM) | Only a Date is accepted for jetzt, but callers pass welt.jetzt, which is usually an ISO string, so the device clock is u… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S038-1.test.js |
| S051-2 | L05 (MEDIUM) | In korrigieren, the istVerteilt branch calls neueVersion(dok) directly. Neither function checks whether dok already has … | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S051-2.test.js |
| S051-7 | L05 (MEDIUM) | new Date('2026-10-05') is 00:00 UTC, so a Zeiger set at 2026-10-05T08:00Z is later than the cutoff and the entry is drop… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S051-7.test.js |
| S053-1 | L05 (MEDIUM) | feldSetzen takes the field out of zuErgaenzen whatever the value, even null or ''. offenePflicht only reads zuErgaenzen,… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S053-1.test.js |
| S054-8 | L05 (MEDIUM) | When a row, field or hinweis has h > untenY - topY, neueSeite runs once and the block is still placed. It runs past the … | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S054-8.test.js |
| S055-8 | L05 (MEDIUM) | normRegisterDokument (line 284) fills in aktuelleVersionId whenever there are versions, so `a.aktuelleVersionId // n.akt… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S055-8.test.js, src/__tests__/bugs947/l05/S056-1.test.js |
| S056-1 | L05 (MEDIUM) |  | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S055-8.test.js, src/__tests__/bugs947/l05/S056-1.test.js |
| S056-2 | L05 (MEDIUM) | zeigerDamals keeps closed Zeiger, but postfach.deckung then skips them via zeigerOffen. A link that was closed after bek… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S056-2.test.js |
| S056-3 | L05 (MEDIUM) | With gedeckt===0 and more than one kind of result (e.g. pruefung + teilweise), lines 182-184 return FEHLT, which hides t… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S056-3.test.js |
| S056-7 | L05 (MEDIUM) | 'R-12' is stripped to '12', and 'RE20260112'.endsWith('12') is true, so unrelated documents come back as belegNr hits. | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S056-7.test.js, src/__tests__/bugs947/l04/adoption-dokument-suche.test.js |
| S057-1 | L05 (MEDIUM) | RE.betrag allows only \d{1,6} with an optional [.,]\d{1,2}. '1.234,50' does not match, so the amount becomes a text toke… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S057-1.test.js |
| S057-2 | L05 (MEDIUM) | Neither dokumentEmpfaenger, sakrasDesTeams nor the PhaseCSchirme caller filters out status 'Storniert'. A cancelled Sakr… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S057-2.test.js |
| S058-2 | L05 (MEDIUM) | freigabePapierPruefen only checks that plan.seiten>=1 and that each duty has a label. It never looks up where the plan p… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S058-3.test.js, src/__tests__/bugs947/l05/S058-2.test.js |
| S058-3 | L05 (MEDIUM) | Same bug as S058-2: the code checks the label and the page count, never where the plan places the obligation. | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S058-3.test.js, src/__tests__/bugs947/l05/S058-2.test.js |
| S058-8 | L05 (MEDIUM) | Both paths report a download as 'app_gesendet': the umlauf.heruntergeladen branch, and the verteilt branch whenever weg … | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S059-1.test.js, src/__tests__/bugs947/l05/S058-8.test.js |
| S059-1 | L05 (MEDIUM) | Line 974 maps a plain heruntergeladen entry to state app_gesendet, so the label reads 'In der App versendet'. The weg fi… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S059-1.test.js, src/__tests__/bugs947/l05/S058-8.test.js |
| S059-2 | L05 (MEDIUM) | quelle.includes(anr) is a plain substring test, so 'A12' matches inside 'A123'. That gives a false klausel19 hint whenev… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S059-2.test.js |
| S059-5 | L05 (MEDIUM) | tageDerPiece returns only [von, bis] and skips the days in between, so a Kasten that falls inside the range gets no klau… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S059-5.test.js |
| S081-5 | L05 (MEDIUM) | null ('not read') is treated as [], so setItem replaces all stored entries with [eintrag] and still reports success. Nee… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S081-5.test.js |
| S081-8 | L05 (MEDIUM) | The filter matches only nk(a.name), even though Anträge carry mitarbeiterId. Two employees with the same name see each o… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S081-8.test.js |
| S082-1 | L05 (MEDIUM) | With no zeitraum, heute is the UTC date. Between 00:00 and 02:00 Berlin time it is still yesterday in UTC, so a report w… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S082-1.test.js |
| S082-2 | L05 (MEDIUM) | bilanzZeitraeume (lines 126-132) takes von/bis/heute by slicing the ISO zeit string, which gives the UTC date. montagVon… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S082-2.test.js |
| S082-3 | L05 (MEDIUM) | refTrifft('ln_fehlt:31','ln_fehlt:3') returns true, so another fact's journal entries appear in this dossier's Verlauf. | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S082-3.test.js |
| S084-2 | L05 (MEDIUM) | When !planGelesen, each horizon gets nachweise {gelesen: meine!==null, liste: []}, so the vorschau dimension reports gem… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S084-2.test.js |
| S084-4 | L05 (MEDIUM) | The art 'monat' branch (now ~line 1219) checks the monat value but never passes it on. personenDesMonats and anomalienDe… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S084-4.test.js |
| S084-6 | L05 (MEDIUM) | ruhezeitDerSchicht pushes every short rest gap in the worker's whole week (from arbzgMessung), not only the gaps next to… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S084-6.test.js |
| S187-7 | L05 (MEDIUM) | morgenTag and tagAlsIso both use the device's local time, so on a device outside Berlin the stored bis instant shifts by… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S187-7.test.js |
| S187-8 | L05 (MEDIUM) | Gesten is rendered without a key (App.jsx:5688 → DossierSchirm:317), so offen, text and quittung survive a switch to ano… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S187-8.test.js |
| S188-3 | L05 (MEDIUM) | tagAlsIso builds the date in the device's local time. Copied the function and ran it under different TZ settings: '2026-… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S188-3.test.js |
| S033-1 | L05 (LOW) | bleibt takes every OFFEN order (abend.js:61), and ohneZeit (70) also lists open orders with no readable time. The label … | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S033-1 + code corrigé dans src/lib/assistent/abend.js |
| S033-2 | L05 (LOW) | anomalien.js:70-71: a point with gemessen===true and a value zahl() cannot read fails the gelesen filter, and the ungele… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S033-2 + code corrigé dans src/lib/assistent/anomalien.js |
| S033-3 | L05 (LOW) | The find step at auftragKatalog.js:235 already requires every braucht field, so the fehlt loop at 239 can never add one.… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S033-3 + code corrigé dans src/lib/assistent/auftragKatalog.js |
| S033-5 | L05 (LOW) | A ZEIGEN order is stored as ERLEDIGT when created. If a step then fails, the guard at line 156 skips the status update, … | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S033-5 + code corrigé dans src/lib/assistent/auftragLauf.js |
| S033-6 | L05 (LOW) | beschneiden (dauerauftraege.js:126-134) only removes 'beendet' entries, so 21 or more active or paused orders stay past … | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S033-6 + code corrigé dans src/modules/assistent/components/AssistentFrage.jsx |
| S033-7 | L05 (LOW) | Same issue as S033-6: only 'beendet' entries are removed, so the cap is not enforced for active or paused orders. | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S033-7 + code corrigé dans src/modules/assistent/components/AssistentFrage.jsx |
| S034-2 | L05 (LOW) | The count uses a fixed 24h step. Across the spring DST switch two days are 47h, and floor(47/24)=1, so verpasst is 1 ins… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S034-2 + code corrigé dans src/lib/assistent/dauerauftraege.js |
| S034-4 | L05 (LOW) | ABWEICHUNGEN is tested before TAGESLAGE, and fr 'mesure\w*' matches 'qui travaille demain sur mesure', so that question … | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S034-4 + code corrigé dans src/lib/assistent/faktenraum.js |
| S034-5 | L05 (LOW) | kwAus accepts 1-53 without checking the year. kwSpanne(53, 2026) gives 2027-01-04..10 (KW1 2027), because 2026 has only … | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S034-5 + code corrigé dans src/lib/assistent/faktenraum.js ; sonde node : kwGibtEs(53,2027)=false |
| S035-1 | L05 (LOW) | Line 654 compares isoWeek numbers only, with no year, so von and bis in the same week number of different years give ueb… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S035-1 + code corrigé dans src/lib/assistent/faktenraum.js |
| S035-2 | L05 (LOW) | Same flaw as S035-1 for a span of exactly 52 weeks. The NaN part is wrong: NaN!==NaN gives true, not false. | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S035-2 + code corrigé dans src/lib/assistent/faktenraum.js |
| S035-5 | L05 (LOW) | erfasstAm is written with new Date().toISOString() (notation/repository.js:156), so slice(0,10) gives the UTC date. Entr… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S035-5 + code corrigé dans src/lib/assistent/faktenraum.js |
| S035-6 | L05 (LOW) | tl_kopf_eins_frei hard-codes 'sind frei', so 1 planned and 1 free reads 'und 1 sind frei'. Grammar only. | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S035-6 + code corrigé dans src/lib/assistent/formulierung.js |
| S036-5 | L05 (LOW) | lesen('Wer arbeitet in Groß morgen', baustellen ['Groß']) gives text 'gross' and sicher=false. 'Hanau-' behaves the same… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S036-5.test.js |
| S036-6 | L05 (LOW) | 'Was werden wir Montag machen' gives verb='wer' (text 'werden') with sicher=true, so a verb the user never used is recor… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S036-6.test.js |
| S036-7 | L05 (LOW) | zuFrage(null) throws 'Cannot read properties of undefined (reading includes)'. lesen always sets bedingungen, so only a … | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S036-7.test.js |
| S037-2 | L05 (LOW) | stand is ISO ('2026-08-09') and is put into the German sentence unformatted ('Dieses Handbuch ist vom 2026-08-09'). Cosm… | CORRIGÉE-PROUVÉE | src/lib/assistent/__tests__/lot-l-handbuch-wie-mache-ich.test.js |
| S037-3 | L05 (LOW) | Number(null) and Number('') are 0, so the result is 'Montag'. rhythmusLesen (dauerauftraege.js:69) has the same flaw, so… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S037-3 + code corrigé dans src/lib/assistent/dauerauftraege.js ; sonde node : rhythmusWorte({wochentag:null})=null |
| S037-5 | L05 (LOW) | Only the combined `${code} ${kuerzel}` is replaced. A lone 'SA' stays as the abbreviation, unlike what the comment says.… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S037-5.test.js |
| S037-7 | L05 (LOW) | Test: datumAus gives '5 augen' → 5 Aug, '3 maine' → 3 May, '2 mardi' → 2 Mar. These inputs are unusual. | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S037-7.test.js |
| S038-5 | L05 (LOW) | Without a year, the order [j0, j0+1, j0-1] picks this year's week even when the date has already passed and next year's … | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S038-5 + code corrigé dans src/lib/assistent/planTuer.js |
| S038-6 | L05 (LOW) | rueckmeldungSchluessel is just the lowercased question. rueckmeldungMerken removes every entry with that key, whatever i… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S038-6 + code corrigé dans src/modules/assistent/components/AssistentFrage.jsx |
| S038-8 | L05 (LOW) | If gemessen is true and zahl is present but posten is null, zahlOder0 turns it into 0 and the result says 'nothing to co… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S038-8 + code corrigé dans src/lib/assistent/simulieren.js |
| S039-1 | L05 (LOW) | Node test: wortNormal('Straße')='strae' but 'Strasse'→'strasse'. woerterVon('über können müssen') gives ['uber','konnen'… | CORRIGÉE-PROUVÉE | src/lib/assistent/__tests__/lot-l-handbuch-wie-mache-ich.test.js |
| S050-5 | L05 (LOW) | entscheidungEintrag returns null when von is empty, but zuordnen still writes baustelle/zeitraum with no D_ZUORDNUNG ent… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S050-5.test.js |
| S050-6 | L05 (LOW) | exportieren has no zustand guard. It replaces ausgabe, and praesentierteEmpreinte falls back to ausgabe.empreinte when t… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S050-6.test.js |
| S050-8 | L05 (LOW) | The catch reports every failure in the return path (PDF or notification) as 'ohne_unterschrift_kein_rueckweg', even thou… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S050-8.test.js |
| S051-6 | L05 (LOW) | When every client zone is signed, the refusal always names zonen[0] and its signer. With several client zones this is on… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S051-6 + code corrigé dans src/lib/dokument/kundenmodus.js |
| S051-8 | L05 (LOW) | tageZwischen(null,'2026-10-01') returns [] because it only falls back to [a] when von is set, so the entry goes to ohneD… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S051-8.test.js, src/__tests__/bugs947/l04/adoption-dokument-leser.test.js |
| S052-1 | L05 (LOW) | [1,100] gives medianBytes 100: it takes the upper middle value. This is only an informational size figure; nothing is de… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S052-1 + code corrigé dans src/lib/dokument/messung.js |
| S052-4 | L05 (LOW) | new Date('2026-10-07') prints hour 02 under TZ=Europe/Berlin and 06.10 20:00 under New_York. The real callers store full… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S052-4 + code corrigé dans src/lib/dokument/nachweisPaketDokument.js |
| S052-7 | L05 (LOW) | Partly true. zeile:null and zeile:'' become 0 (row 0). A missing zeile (undefined) gives NaN, so it correctly becomes nu… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S052-7.test.js |
| S053-4 | L05 (LOW) | A second FA/PSA item is not moved to a free Weiteres line: it only falls back to WEITERES when its sorte has no printed … | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S053-4 + code corrigé dans src/lib/dokument/original/checkliste.js |
| S053-5 | L05 (LOW) | positionen slices to POS[tabelle].length, so extra rows are dropped with no rest or annex. The sections have fixed print… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S053-5 + code corrigé dans src/lib/dokument/original/checkliste.js |
| S053-7 | L05 (LOW) | The findIndex guards with d&&, but at line 196 d.bezug runs on a null entry and throws. The data comes from internal gen… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S053-7 + code corrigé dans src/lib/dokument/original/checkliste.js |
| S054-7 | L05 (LOW) | platz(titelH+ZEILE+6) reserves room for the title plus one line. A first field or row taller than that then calls platz(… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S054-7.test.js |
| S055-3 | L05 (LOW) | dokumentPdfDrucken returns true even when window.open is missing or blocked (window.open returns null), and it never rev… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S055-3.test.js |
| S055-5 | L05 (LOW) | kopf.auftraggeber uses the raw plan name (kundeName), not kp.kunde.name, so the LN header can differ from the Stammdaten… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S055-5 + code corrigé dans src/modules/ln/components/LnwTab.jsx |
| S055-7 | L05 (LOW) | geaendert is set only for versions, quelleIds and bearbeitung. Turning geloescht from true to false, or filling in kateg… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S055-7.test.js |
| S056-4 | L05 (LOW) | The `!z.gesetztAm` check lets a Zeiger with no set date count as known at the Stichtag. Dossiers with an unknown receipt… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S056-4.test.js |
| S056-6 | L05 (LOW) | The name match is a plain `frei.toUpperCase().includes(t.wert)`, so 'A-1' also matches a name containing 'A-104'. | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S056-6 + anrGrenze dans src/lib/dokument/suche.js:153 ; sonde node : « A-1 » ne trouve plus « Bericht A-104 » (S059-2.test.js ne le cite que par analogie) |
| S056-8 | L05 (LOW) | The betrag regex only accepts up to 6 digits without separators, so '1.234,56 €' is not read as an amount and is searche… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S057-1.test.js (même correctif) |
| S057-3 | L05 (LOW) | The dedupe key is the lower-cased name, but the record lookup uses the fuzzy gleicherName. Two spellings that resolve to… | REJETÉE / VOULUE | RAPPORT-L05.md §6 (motif aussi en commentaire teilen.js:154) ; banc src/__tests__/bugs947/l05/S057-3.test.js vert |
| S057-5 | L05 (LOW) | When the last imApp zone is signed, the document moves to UNTERSCHRIEBEN. darfZoneUnterschreiben then refuses every zone… | CORRIGÉE-PROUVÉE | src/__tests__/l-revue-b-1111/unterwegs-zeile-nach-unterschrieben.test.js + src/lib/dokument/__tests__/l-revue-b-eine-zeile-nach-dem-gel-friert-nicht-zweimal.test.js |
| S057-7 | L05 (LOW) | Line 128 guards only against null; line 144 uses Array.isArray. A zeiger that is not an array (malformed data) throws a … | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S057-7 + code corrigé dans src/lib/dokument/veille.js |
| S057-8 | L05 (LOW) | naechsteAktion has no branch for kontrolle.lage 'abgelehnt'. A rejected draft falls through to FREIGEBEN, or to SENDEN i… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S057-8.test.js |
| S058-6 | L05 (LOW) | When the new entry has a maId, the match uses only x.maId===e.maId. An older entry recorded by name only (maId null) nev… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S058-6.test.js |
| S058-7 | L05 (LOW) | The filter a.version===null // a.version===d.version keeps a request without a version on every version. A request made … | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S058-7.test.js |
| S059-4 | L05 (LOW) | In step ④, a confirmed open zeiger with ziel null goes to merke, and zielSchluessel(null) throws a TypeError that ends t… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S059-4.test.js |
| S082-4 | L05 (LOW) | The id is verlauf.length+1, and verlauf is capped at DOSSIER_VERLAUF_MAX=60, so once full every new row gets the id ':61… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S082-4 + code corrigé dans src/lib/smart/dossierBestand.js |
| S082-7 | L05 (LOW) | When gelesen is true but the horizon has no number, the result is wert null with grund null and no reason given. This on… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S082-7 + code corrigé dans src/lib/smart/herkunft.js |
| S083-4 | L05 (LOW) | lage.js:141 takes the KETTE count from q.ketten. vonLageDimension still names the source 'Gemeinsame Warteschlange' with… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S083-4 + code corrigé dans src/lib/smart/herkunft.js |
| S083-5 | L05 (LOW) | Number.isFinite(+v) treats '', true, false and [] as counts 0 or 1. The host passes lists or null, so this only happens … | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S083-5 + code corrigé dans src/lib/smart/lage.js |
| S083-6 | L05 (LOW) | (a.tag // a.frist): a non-empty tag that tagVon cannot read hides a valid frist, so the task lands in OHNE. Queue tags a… | CORRIGÉE-PROUVÉE | src/lib/smart/__tests__/smart-b-die-lage.test.js |
| S083-7 | L05 (LOW) | lage.js uses woche d<=7 and monat d<=31, so the windows end at today+7 and today+31. lageMitarbeiter ends them at heute+… | CORRIGÉE-PROUVÉE | src/lib/smart/__tests__/smart-b-die-lage.test.js |
| S083-8 | L05 (LOW) | Same root cause as S083-7: MONAT goes to d<=31 instead of the 30-day window (heute..heute+29) used by lageMitarbeiter an… | CORRIGÉE-PROUVÉE | src/lib/smart/__tests__/smart-b-die-lage.test.js |
| S084-1 | L05 (LOW) | horizontVon returns HORIZONT.OHNE (labelled 'Ohne Datum') when d>31, so a dated task far in the future is shown as havin… | CORRIGÉE-PROUVÉE | src/lib/smart/__tests__/smart-b-die-lage.test.js |
| S084-3 | L05 (LOW) | g <= bis is a plain string comparison, so a non-ISO gueltigBis gives a result that depends on its format, against the co… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S084-3 + code corrigé dans src/lib/smart/lageMitarbeiter.js |
| S084-5 | L05 (LOW) | Counts are keyed by weekTag/tag, but namen only carries the weekTag, so each day of a week gives an identical row with n… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S084-5 + code corrigé dans src/lib/smart/verbunden.js |
| S092-7 | L05 (LOW) | onerror ignores event.error. On cancel() Chrome fires 'interrupted'/'canceled' on the old utterance, so a false 'abgebro… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S092-9.test.js ; src/__tests__/bugs947/l05/S092-9.test.js |
| S092-8 | L05 (LOW) | There is no onend handler, and lesen only clears spricht on stop or error, so the stop button stays shown after the read… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S092-9.test.js ; src/__tests__/bugs947/l05/S092-9.test.js |
| S188-1 | L05 (LOW) | ursprung.zeit, vertagt.bis and v.ts are shown as raw strings, while every other date on the page goes through berlinZeit… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S188-1 + code corrigé dans src/modules/smart/components/DossierSchirm.jsx |
| S188-2 | L05 (LOW) | useState(!leer) runs only on the first render, so the fold state never follows later changes to leer. The user can still… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S188-2 + code corrigé dans src/modules/smart/components/DossierSchirm.jsx |
| JOSAN-V2-F08 | L14 (C-SUR) | Erzeugt-am header field built from datevDatum (DDMMYYYY) + '000000'; EXTF expects YYYYMMDDHHMMSSFFF. Q51 fixed the other… | DOMAINE lohn/paie (export DATEV) | banc vert src/__tests__/bugs947/l14/JOSAN-V2-F08.test.js |
| JOSAN-V2-F10 | L14 (C-SUR) | The 'refusal' when the journal slices are truncated only happens after the reset has already deleted data. The comment p… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/JOSAN-V2-F10.test.js |
| JOSAN-V2-L01 | L14 (C-SUR) | Un coût mensuel ou trimestriel qui commence le 29, 30 ou 31 déborde : février n'a rien, mars est compté deux fois, avril… | DOMAINE unterkunft/projekte (statistik, L13) | rendu par L14 à son lot ; banc src/__tests__/bugs947/l13/C-SUR-routes.test.js (non creusé) |
| JOSAN-V2-L04 | L14 (C-SUR) | `sGet` n'est pas attendu : le seed de démo écrase les Aushänge existants à chaque appel | DOMAINE komm (anschläge, L11) | rendu par L14 à son lot ; banc src/__tests__/bugs947/l11/JOSAN-V2-L04.test.js (non creusé) |
| JOSAN-V2-L05 | L14 (C-SUR) | Même erreur : les messages du canal Sakra sont effacés à chaque seed | DOMAINE lohn/paie (LN, L09) | rendu par L14 à son lot ; banc src/__tests__/bugs947/l09/partie-C-L05-L06-L11-L13.test.js (non creusé) |
| JOSAN-V2-L06 | L14 (C-SUR) | Pour une semaine à cheval sur deux années (29.12–04.01), contrôle 2027-12 au lieu de 2026-12 : on peut écrire dans un mo… | DOMAINE lohn/paie (LN, L09) | rendu par L14 à son lot ; banc src/__tests__/bugs947/l09/partie-C-L05-L06-L11-L13.test.js (non creusé) |
| JOSAN-V2-L07 | L14 (C-SUR) | Aucun contrôle du mois clôturé : les économies d'un mois déjà payé changent | DOMAINE flotte (fahrgemeinschaft, L07) | rendu par L14 à son lot ; pas de banc nommé (non creusé) |
| JOSAN-V2-L08 | L14 (C-SUR) | Seule l'ancienne date est contrôlée : une Fahrt peut être déplacée dans un mois clôturé | DOMAINE flotte (fahrgemeinschaft, L07) | rendu par L14 à son lot ; pas de banc nommé (non creusé) |
| JOSAN-V2-L09 | L14 (C-SUR) | On peut sortir le CA d'un mois clôturé (seule la nouvelle période est contrôlée) | DOMAINE unterkunft/projekte (statistik, L13) | rendu par L14 à son lot ; banc src/__tests__/bugs947/l13/JOSAN-V2-L09.test.js, src/__tests__/bugs947/l13/C-SUR-routes.test.js (non creusé) |
| JOSAN-V2-L10 | L14 (C-SUR) | Retirer le premier jour d'un séjour ouvert supprime tout le séjour | DOMAINE unterkunft/projekte (L13) | rendu par L14 à son lot ; banc src/modules/unterkunft/__tests__/sim5-monatssperre-etendues-un-mois-du-milieu-se-vide-aussi.test.js, src/__tests__/bugs947/l13/C-SUR-routes.test.js (non creusé) |
| JOSAN-V2-L11 | L14 (C-SUR) | Coche LN posée dans le plan avant l'écriture protégée et sans catch : elle reste affichée après un refus | DOMAINE lohn/paie (LN, L09) | rendu par L14 à son lot ; banc src/__tests__/bugs947/l09/partie-C-L05-L06-L11-L13.test.js (non creusé) |
| JOSAN-V2-L12 | L14 (C-SUR) | Le double clic lève « Kollision » au lieu de renvoyer la confirmation existante | DOMAINE flotte (fahrgemeinschaft, L07) | rendu par L14 à son lot ; pas de banc nommé (non creusé) |
| JOSAN-V2-L13 | L14 (C-SUR) | Une facture sans montant compte pour 0 € au lieu de « Betrag unbekannt » | DOMAINE lohn/paie (LN, L09) | rendu par L14 à son lot ; banc src/__tests__/bugs947/l09/partie-C-L05-L06-L11-L13.test.js (non creusé) |
| JOSAN-V2-L15 | L14 (C-SUR) | Le toast affiche le montant total de l'avance au lieu du montant partiel réellement retenu | DOMAINE lohn/paie (L12) | rendu par L14 à son lot ; banc src/__tests__/bugs947/l12/JOSAN-V2-L15.test.js (non creusé) |
| JOSAN-V2-L16 | L14 (C-SUR) | Les Nachträge au statut « pruefung » ne sont pas comptés comme ouverts | DOMAINE unterkunft/projekte (L13) | rendu par L14 à son lot ; banc src/__tests__/bugs947/l13/C-SUR-routes.test.js (non creusé) |
| JOSAN-V2-L17 | L14 (C-SUR) | Navigation ‹/› par mois : saute février ou ne fait rien quand le jour d'ancrage est le 29, 30 ou 31 | DOMAINE unterkunft/projekte (statistik, L13) | rendu par L14 à son lot ; banc src/__tests__/bugs947/l13/C-SUR-routes.test.js (non creusé) |
| JOSAN-V2-R09 | L14 (C-SUR) | Reopening only clears abschluss; wirksamkeit{wirksam:true} stays. The reopened dossier can be closed again right away wi… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/JOSAN-V2-R09-R10-audit.test.js |
| JOSAN-V2-R10 | L14 (C-SUR) | A failed efficacy check (wirksam:false) is never cleared when a new measure is added and reported. nkStatus stays 'wirks… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/JOSAN-V2-R09-R10-audit.test.js |
| JOSAN-V2-R15 | L14 (C-SUR) | Every refusal from schrittAusfuehrbar sets the step to stand 'blockiert', even 'schon_erledigt' and 'kette_abgebrochen'.… | DOMAINE plan/einsatz/dispo | banc vert src/__tests__/bugs947/l14/JOSAN-V2-R15-S066-8-ketten.test.js |
| S039-8 | L14 (MEDIUM) | erfassen reads the list, builds the id from alt.length+1, then calls sSet([...alt,n]) without a CAS. seriellesRepository… | REJETÉE / VOULUE | RAPPORT-L14.md §« Les 77 défauts » MEDIUM : `erfassen` hors nurLesen (nichtkonformitaeten.js:1129) → sSeriell/mitWiederholung (storage.js:1719) — prémisse toujours vraie |
| S040-1 | L14 (MEDIUM) | wirksamkeitPruefen, korrekturMelden and massnahmeZurueckziehen never check n.abschluss, and aendern doesn't either. So a… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/JOSAN-V2-R09-R10-audit.test.js |
| S040-5 | L14 (MEDIUM) | Ran it on a copy: with refs ['A-9001'], the entries with ref 'A-900' and ref '1' were both returned. Unrelated entries m… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/MEDIUM-lib.test.js |
| S049-5 | L14 (MEDIUM) | Line 170 keys the report by the raw name, so 'Max Muster' and 'max  muster' become two 'unbekannt' entries. alleNamenAuf… | DOMAINE plan/einsatz/dispo | banc vert src/__tests__/bugs947/l14/MEDIUM-lib.test.js |
| S061-5 | L14 (MEDIUM) | lehreSchreiben, lehreSchliessen and lehreWiederoeffnen take nurListe(sGet(LEHREN_KEY,null)) without checking frischGeles… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/MEDIUM-lib.test.js |
| S064-2 | L14 (MEDIUM) | nennt does `s.includes(name)` on the notification's JSON. Removing 'Ali' also drops notifications about 'Alina Becker' w… | DOMAINE verwaltung/stammdaten | banc vert src/__tests__/bugs947/l14/MEDIUM-lib.test.js |
| S066-5 | L14 (MEDIUM) | BEDINGUNG.fahrt_geprueft is defined but no step uses it. Step 5 waits only for unterkunft_geprueft, so the carpool co-ow… | REJETÉE / VOULUE | RAPPORT-L14.md MEDIUM (motif écrit dans lib/ketten/abwesenheit.js) — DOMAINE plan |
| S066-8 | L14 (MEDIUM) | schrittUmkehrbar and schrittZurueckziehen never check k.abgebrochen, so an aborted chain's plan still gets rewritten. Th… | DOMAINE plan/einsatz/dispo | banc vert src/__tests__/bugs947/l14/JOSAN-V2-R15-S066-8-ketten.test.js |
| S076-1 | L14 (MEDIUM) | deckung.js:648 takes heute from toISOString(), which is the UTC date. Between 00:00 and 02:00 Berlin time it is still ye… | DOMAINE verwaltung/stammdaten | banc vert src/__tests__/bugs947/l14/MEDIUM-lib.test.js |
| S076-4 | L14 (MEDIUM) | registre.js:492 calls unterweisungStand(ablaufAm, jetzt). The document and qualification families judge at zeitraum.von,… | DOMAINE verwaltung/stammdaten | banc vert src/__tests__/bugs947/l14/MEDIUM-lib.test.js |
| S077-7 | L14 (MEDIUM) | The candidate check compares lower-cased names, but hinten.has(s.name) compares the raw cell name against the Stammdaten… | DOMAINE plan/einsatz/dispo | banc vert src/__tests__/bugs947/l14/S077-planung-wochenLots.test.js |
| S093-1 | L14 (MEDIUM) | The key is `${aNummer}:${mappe.version}`, and befundSetzen bumps mappe.version. So any other save remounts GleisFormular… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/MEDIUM-schirme.test.jsx |
| S093-3 | L14 (MEDIUM) | There is try/finally with no catch. If erfassen throws, there is no toast and an unhandled rejection, and the employee i… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/S093-3-S139-2-schirme.test.js |
| S093-7 | L14 (MEDIUM) | The button needs !n.wirksamkeit, and no gate ever clears wirksamkeit. Once a check fails (wirksam=false), it can never b… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/MEDIUM-schirme.test.jsx |
| S094-1 | L14 (MEDIUM) | The option value is m.name//m.id, and find() matches on that name. If two employees share a name, the request always goe… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/MEDIUM-schirme.test.jsx |
| S106-4 | L14 (MEDIUM) | The two abgeschnitten refusals throw only after demoRaumLeeren, the blob deletion and the KOMPLETT_LEEREN wipe have run.… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/JOSAN-V2-F10.test.js |
| S107-4 | L14 (MEDIUM) | Lines 651/668 throw 'refusée' after line 639 has already emptied the demo space, the chat and file blobs and every KOMPL… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/JOSAN-V2-F10.test.js |
| S139-2 | L14 (MEDIUM) | The open effect only calls setKette when holen finds a chain. If the new kontext has no chain, the old kette and dossier… | DOMAINE plan/einsatz/dispo | banc vert src/__tests__/bugs947/l14/S093-3-S139-2-schirme.test.js |
| S182-3 | L14 (MEDIUM) | The chip at lines 165-170 only checks score.blockierend.anzahl and score.unbekannt. Non-blocking FEHLT/ABGELAUFEN rows s… | DOMAINE verwaltung/stammdaten | banc vert src/__tests__/bugs947/l14/MEDIUM-schirme.test.jsx |
| S032-1 | L14 (LOW) | leserGrenzen sets max = max(6, BREITE scale) and leaves out the HOEHE scale. When leserModus picks HOEHE and h/H > 6, th… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l02/S032-1.test.js |
| S039-3 | L14 (LOW) | With TZ=Europe/Berlin, tageZwischen('2026-10-01','2026-10-01T23:00') returns 1: a date-only value mixed with a timestamp… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/LOW-lib.test.js |
| S039-4 | L14 (LOW) | sortiert[Math.floor((n-1)/2)] gives the lower middle value: for [1,10] the median is 1, not 5.5. | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/LOW-lib.test.js |
| S039-7 | L14 (LOW) | GfCockpit and TeamleiterBereich pass new Date().toISOString(), and nkOffeneSchritte takes heute from its UTC slice. Betw… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/JOSAN-V2-R09-R10-audit.test.js |
| S040-2 | L14 (LOW) | Line 682 returns the refusal code ohne_wesentlich when wirksam is missing, so the user sees a message about the Auftragg… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/JOSAN-V2-R09-R10-audit.test.js |
| S040-3 | L14 (LOW) | The id is fixed per NK (nk-wirksam:<id>:<profil>). A second check with the same result and the same text is identical, s… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/JOSAN-V2-R09-R10-audit.test.js |
| S049-2 | L14 (LOW) | Lines 356-364: if state:zeitbefunde is present but is neither an array nor an object, no family entry is pushed. Line 42… | DOMAINE plan/einsatz/dispo | corrigé selon RAPPORT-L14, non creusé |
| S061-7 | L14 (LOW) | vl.find matches only the document id and the reason text, so two identical returns on the same version both point to the… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/LOW-module.test.js, src/__tests__/bugs947/l14/LOW-lib.test.js |
| S063-4 | L14 (LOW) | clean(r.nr // r.anr) checks only nr when nr is set, so a manual row with nr 'M-1' and anr already in the register is exp… | DOMAINE lohn/paie (export DATEV) | banc vert src/__tests__/bugs947/l14/LOW-lib.test.js |
| S063-5 | L14 (LOW) | node: (Math.round(1.005*100)/100).toFixed(2) gives '1.00'. Amounts with a half cent are rare. | DOMAINE lohn/paie (export DATEV) | banc vert src/__tests__/bugs947/l14/LOW-lib.test.js |
| S063-6 | L14 (LOW) | Line 146: a negative amount always gives H, so {-100, H} is exported as H 100,00 instead of S. The mappers only produce … | DOMAINE lohn/paie (export DATEV) | banc vert src/__tests__/bugs947/l14/LOW-lib.test.js |
| S063-7 | L14 (LOW) | Meta is drawn at BAND_H+17 with maxWidth and can wrap, but content always starts at BAND_H+34, so a second meta line ove… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S063-7 + code corrigé dans src/lib/export/pdf.js |
| S076-3 | L14 (LOW) | registre.js:325-369: if maDokumente is missing, it falls back to (dokumente//[]), so every type counts as absent and blo… | DOMAINE verwaltung/stammdaten | banc vert src/__tests__/bugs947/l14/LOW-lib.test.js |
| S077-5 | L14 (LOW) | offenePosten skips days where !tagAktiv, so freed cells on inactive days get no draft row. They are then counted in frei… | DOMAINE plan/einsatz/dispo | banc vert src/__tests__/bugs947/l14/S077-planung-wochenLots.test.js |
| S077-6 | L14 (LOW) | offenePosten sets datum to null when there is no monday, so ctxFuer receives new Date('nullT12:00:00'), an Invalid Date.… | DOMAINE plan/einsatz/dispo | banc vert src/__tests__/bugs947/l14/S077-planung-wochenLots.test.js |
| S088-6 | L14 (LOW) | The replacement count only excludes imAuftrag and the moved person. The same available person is counted for every origi… | DOMAINE plan/einsatz/dispo | banc vert src/__tests__/bugs947/l14/LOW-lib.test.js |
| S093-2 | L14 (LOW) | It shows the first 16 characters of the ISO UTC string, so the time is in UTC, not Europe/Berlin. Display only. | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S093-2 + code corrigé dans src/modules/audit/components/AuditMappe.jsx |
| S093-4 | L14 (LOW) | It passes null unless q.isSuccess, so on a query error the component renders nothing, the same as when there are no ques… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S093-4 + code corrigé dans src/modules/audit/components/MaNkErklaerungen.jsx |
| S093-6 | L14 (LOW) | The refusal case is harmless, because nothing was written, so the reused key is not found. But if a request threw after … | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S093-6 + code corrigé dans src/modules/audit/components/NkRegister.jsx |
| S093-8 | L14 (LOW) | GestenPanel has no key, so the same element at the same position keeps its useState values (eins, nachweis, ...) when th… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S093-8 + code corrigé dans src/modules/audit/components/NkRegister.jsx |
| S094-2 | L14 (LOW) | Entries with no id fall back to their name, so two unnamed-id Baustellen with the same name share one key and one value.… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S094-2 + code corrigé dans src/modules/audit/components/NkRegister.jsx |
| S094-4 | L14 (LOW) | React-query keeps the last good data when a refetch fails, so the hook returns the old list, not the null its comment pr… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S094-4 + code corrigé dans src/modules/audit/hooks.js |
| S106-2 | L14 (LOW) | logEreignis('demo_global_an') runs before sSet(GLOBAL_DEMO_KEY). If the flag write fails, the journal records a switch-o… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S106-2 + code corrigé dans src/modules/demo/global.js |
| S106-3 | L14 (LOW) | In demoRaumLeeren, n++ runs for every key it nulls, including orphan index entries and keys that never existed. werksRes… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/LOW-module.test.js |
| S107-2 | L14 (LOW) | The code resets 9 mixed stores (material, fuhrpark, verwaltung, statistik, dokumentationen, finanzen, fuelreq, unterkunf… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S107-2 + code corrigé dans src/modules/demo/global.js ; GEMISCHTE_BEREICHE=9 = 9 magasins mixtes de l'étape 3 |
| S107-3 | L14 (LOW) | Same finding as S107-2: the journal says +8 where 10 extra areas are reset. Only the count is wrong. | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S107-3 + code corrigé dans src/modules/demo/global.js ; idem S107-2 |
| S107-5 | L14 (LOW) | The result of await supabase.rpc('divergenz_setzen') is discarded. An RPC error comes back as {error} rather than a thro… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S107-5 + code corrigé dans src/modules/demo/global.js |
| S108-2 | L14 (LOW) | speicherSnapshot() builds a new object on every render, so the DateiIntegritaet effect re-reads the fileindex and redoes… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S108-2 + code corrigé dans src/modules/diagnose/components/DiagnoseView.jsx |
| S108-3 | L14 (LOW) | These four reads have no .catch at lines 335-336, while their sibling reads do. A storage failure becomes an unhandled r… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S108-3 + code corrigé dans src/modules/diagnose/components/DiagnoseView.jsx |
| S108-4 | L14 (LOW) | useMemo(getFehler,[bump]) re-reads the journal only on 'neu prüfen' or another bump. Errors captured while the screen is… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/LOW-module.test.js |
| S108-5 | L14 (LOW) | bkBusy is never set, so the button stays enabled during the backup and wipe. A second run is still possible, but it need… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S108-5 + code corrigé dans src/modules/diagnose/components/DiagnoseView.jsx |
| S108-6 | L14 (LOW) | In demoSchalten, the demoAn branch calls globalDemoDeaktivieren with no frage() dialog, while switching demo ON asks fir… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S108-6 + code corrigé dans src/modules/diagnose/components/DiagnoseView.jsx |
| S108-7 | L14 (LOW) | ladeDiagnose reads the real localStorage key diag:errors even when DEMO is on, but persist skips writing in DEMO. A demo… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/LOW-module.test.js |
| S109-2 | L14 (LOW) | With zs=['gruen','ohne'] the every-green check fails, nothing is offen or blockiert, and the last line falls through to … | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/LOW-module.test.js, src/__tests__/bugs947/l14/LOW-lib.test.js |
| S109-3 | L14 (LOW) | /sync/409/conflict/i has no word boundaries, so 'Beleg 14093 fehlt' matches and is counted as a sync error. This only in… | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l14/LOW-lib.test.js |
| S131-2 | L14 (LOW) | hooks.js passes q.data straight through and ignores q.isError, so a failed query gives undefined, which reads as 'not ye… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S131-2 + code corrigé dans src/modules/erfahrung/hooks.js |
| S139-3 | L14 (LOW) | The async handlers have no busy flag, so a double click sends two repository calls. The repository may reject or ignore … | DOMAINE plan/einsatz/dispo | corrigé selon RAPPORT-L14, non creusé |
| S196-1 | L14 (LOW) | Line 114 ignores what auftragSetzen returns. If sessionStorage cannot be written, the stored task keeps the chapter, so … | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S196-1 + code corrigé dans src/modules/tutorial/TutorialHost.jsx |
| S196-2 | L14 (LOW) | zeigen starts setTimeout/setInterval without keeping their ids, and no effect cleanup clears them. After ✕ they can stil… | CORRIGÉE-SANS-BANC | commentaire BUGS-947/S196-2 + code corrigé dans src/modules/tutorial/TutorialSpieler.jsx || S092-9 | RAPPORT-L05 §5bis (hors cahier, défaut introduit par S092-8) | l'oubli d'état de la voix éteignait aussi une lecture plus récente | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S092-9.test.js (vert) |
| L05-§2.1 | RAPPORT-L05 §2.1 (routage i18n) | traductions des phrases de S050-8/S058-8/S059-1/S033-1/S033-6 dans src/i18n.auto.js | CORRIGÉE-PROUVÉE | src/lib/__tests__/wortlaut-263-das-vertrauensdossier.test.js + src/modules/dateien/__tests__/f4-dokument-ansicht-charte-und-sprachen.test.js (99 tests verts) |
| L05-§2.2 | RAPPORT-L05 §2.2 (routé L08, « bloquant de déploiement ») | pastille `heruntergeladen` manquante dans DIM_FARBE de DokumentAnsicht.jsx | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l08/L05-pastille-heruntergeladen.test.js (vert) ; DokumentAnsicht.jsx:154-187 |
| L05-§2.5bis | RAPPORT-L05 §2.5bis (routé L03) | banc S084-6 tombait à la fusion avec L03 (cellules en double dans arbzgMessung) | CORRIGÉE-PROUVÉE | src/__tests__/bugs947/l05/S084-6.test.js et src/__tests__/bugs947/l03/L05-doppelte-schicht-kein-ueberlapp.test.js verts |
| L05-§2.4 | RAPPORT-L05 §2.4 (suggestion, routé L03/L04) | `isoWeek` lit le jour local ; proposer un `berlinInstant` commun | NON VÉRIFIABLE ICI | suggestion d'architecture, pas un défaut avec scénario faux (le site L05 est contourné par midi) — relève de l'audit dates.js |
| L14-NEUF-1 | RAPPORT-L14 « constat neuf ① » | `datevDatum("2026-01-01")` rendait la veille sous un fuseau à l'ouest | DOMAINE lohn/paie (export DATEV) | sonde node : `TZ=America/New_York` → datevDatum "01012026", datevDatum8 "20260101" : corrigé depuis |
| L14-NEUF-2 | RAPPORT-L14 « constat neuf ② » | une étape défaite de chaîne ne se rejoue plus (`basis` non reposé) | DOMAINE plan/einsatz/dispo | décision de concept laissée ouverte par L14 ; non creusé |
| L14-route-1 | RAPPORT-L14 « autres choses à router » | src/lib/unterweisung-stand.js au fuseau machine | DOMAINE verwaltung/stammdaten | non creusé |
| L14-route-2 | RAPPORT-L14 « autres choses à router » | PlanungsVergleich.jsx n'affiche pas `ruhenderTag` | DOMAINE plan/einsatz/dispo | non creusé |
| L14-route-3 | RAPPORT-L14 « autres choses à router » | deux libellés de refus plus précis (ohne_wirksam, speicher_stumm) | REJETÉE / VOULUE | RAPPORT-L14 : « Rien n'est bloqué », libellés existants traduits réutilisés — amélioration, pas une faute |

## 2. Compte par état

Sur les 179 constats des deux fichiers de lot (102 L05 + 77 L14) :

| état | nombre |
|---|---|
| CORRIGÉE-PROUVÉE | 91 |
| CORRIGÉE-SANS-BANC | 52 |
| REJETÉE / VOULUE | 3 (S057-3, S039-8, S066-5 — ce dernier est aussi DOMAINE plan) |
| ENCORE PRÉSENTE | 0 |
| NON VÉRIFIABLE ICI | 0 |
| DOMAINE lohn/paie | 9 (F08, S063-4/5/6 export DATEV ; L05, L06, L11, L13 LN ; L15 Lohnabzüge) |
| DOMAINE plan/einsatz/dispo | 10 (R15, S066-8, S139-2, S139-3 ketten ; S049-2, S049-5 dispo ; S077-5/6/7 planung ; S088-6 zwilling) |
| DOMAINE verwaltung/stammdaten | 5 (S064-2 fitElba ; S076-1/3/4, S182-3 pflichten) |
| DOMAINE unterkunft/projekte | 5 (L01, L09, L17 statistik ; L10 unterkunft ; L16 projekte) |
| DOMAINE flotte | 3 (L07, L08, L12 fahrgemeinschaft) |
| DOMAINE komm | 1 (L04 anschläge) |
| **total** | **179** |

Lignes en plus (rapports) : S092-9 et trois routages L05 (§2.1, §2.2, §2.5bis) CORRIGÉE-PROUVÉE ; §2.4 NON VÉRIFIABLE (suggestion) ; deux constats neufs L14 et deux routages L14 en DOMAINE ; un routage L14 REJETÉ (amélioration).

Remarques :
- Les 15 « rendus à leur lot » par L14 sont tous en DOMAINE ; leurs bancs (l09 partie-C, l11 JOSAN-V2-L04, l12 JOSAN-V2-L15, l13 C-SUR-routes et JOSAN-V2-L09) ont été rejoués : verts. L07/L08/L12 (fahrgemeinschaft) n'ont pas de banc qui cite leur id.
- Tous les bancs DOMAINE de L14 (export DATEV, ketten, dispo, planung, zwilling, pflichten, fitElba) sont verts dans le run sur 32i.
- S032-1 (src/components/leserGeometrie.js, rendu par L14 à L02) est dans MON périmètre : CORRIGÉE-PROUVÉE par src/__tests__/bugs947/l14/S032-1.test.js.
- Erfahrung (S061-5, S061-7, S131-2) et la démo / sortie d'usine (F10, S106-x, S107-x) sont gardés en transverse (boucle qualité de l'audit ; coque / diagnose).
- S187-8 et S093-3 / S139-2 : bancs verts, mais ils lisent le balisage ou la source (pas de jsdom dans le dépôt, cf. RAPPORT-L05 §5.1 et RAPPORT-L14 « Ce que je n'ai pas pu vérifier ») : la fuite d'état au rendu vivant n'est pas prouvée par exécution.
- S092-7 / S092-8 : prouvés par le banc de S092-9 (moteur de parole simulé).

## 3. CANDIDATES FAUTES

Aucune. Aucun constat ancien de L05 ou L14 dans le périmètre transverse n'est encore présent dans le code de 32i.
Les 52 CORRIGÉE-SANS-BANC sont des corrections relues et présentes ; si l'on veut les protéger, les plus simples à mettre sous banc (fonctions pures exportées) sont : S034-5 (`kwGibtEs(53, 2027) === false`), S037-3 (`rhythmusWorte({wochentag: null}) === null`), S056-6 (`dokumenteSuchen([{name:"Bericht A-104"}], "A-1")` → aucun résultat), S052-1 (médiane paire dans messung.js), S083-5 (un compte `""`/`true` n'est pas un nombre dans lage.js), S084-3 (gueltigBis non ISO reste « à vérifier » dans lageMitarbeiter.js).

---

# Annexe D — AUDIT-*.md et SICHERHEITSAUDIT

## Anciens audits (6 documents) — état sur 32i (c15b37dde7)

Lot : docs/AUDIT-FINDINGS.md (AF), AUDIT-STATE.md (AS), ARCHITEKTUR-AUDIT.md (AR),
BLOC27B-AUDIT.md (B), AUDIT-TRACEABILITY.md (T), SICHERHEITSAUDIT-2026-09-12.md (S).
Lecture seule. Bancs lancés un par un avec `npx vitest run <fichier>` : tous verts
(liste à la fin).

## 1. Table

| réf | source | résumé 1 ligne | état 32i | preuve |
|---|---|---|---|---|
| AF-01 | AUDIT-FINDINGS P0-002 | Lohn/Abzüge appelait `liste()` inexistant → aucun Vorschuss vu | DOMAINE lohn | (appel = `uebersicht()` LohnabzuegeTab.jsx:242 ; bancs interaktion.repository-surface / -methodes verts) |
| AF-02a | AF P1-004 | racine `["sonstige","lohn"]` jamais invalidée | DOMAINE lohn | LohnabzuegeTab.jsx:242 racine `sonstige_antraege` |
| AF-02b | AF P1-004 | `setAntraege` (coque) n'invalidait pas `["antraege"]` | CORRIGÉE-PROUVÉE | App.jsx:1949-1951 `queryClient.invalidateQueries({queryKey:["antraege"]})` ; banc src/__tests__/interaktion.invalidation-clefs.test.js |
| AF-02c | AF P1-004 | Gros Warnung MA sous racine `ma-warnung` jamais invalidée | CORRIGÉE-PROUVÉE | App.jsx:19516 `queryKey:["kraftstoff","ma-warnung"]` ; banc interaktion.invalidation-clefs.test.js (balaye tout src) |
| AF-03 | AF P1-001 | pastilles de statut inventées, Storniert « Offen » | DOMAINE plan | banc interaktion.status-pastille.test.js vert |
| AF-04 | AF P1-002 | écrasement silencieux entre navigateurs (upsert sans version) | CORRIGÉE-PROUVÉE | supabase.js:81-94,225-233 (CAS par version) ; banc src/__tests__/interaktion.kollision-cas.test.js (7 tests) |
| AF-04b | AF P1-002 | migration CAS à appliquer | DOMAINE serveur | supabase/migrations/20260806000000_app_state_version_cas.sql |
| AF-05 | AF P1-003 | solde de congés négatif (droit du contrat ignoré) | DOMAINE verwaltung | banc interaktion.urlaub-anspruch.test.js |
| AF-06 | AF P0-001 | autorisation `app_state` (RLS) | DOMAINE serveur | NON VÉRIFIABLE ici (base) |
| AF-06b | AF P0-001 | droits de table anon encore à `true` (revoke) | DOMAINE serveur | migration 20260807000000_app_state_rls.sql |
| AF-07 | AF P1-008 | Ausgabe matériel sans destinataire | DOMAINE material | banc interaktion.material-empfaenger.test.js |
| AF-08 | AF P1-009 | sauvegarde du Werksreset sans 7 magasins (portée reset = portée backup) | CORRIGÉE-PROUVÉE | lib/backup.js:202 `ZUSATZ_BACKUP_KEYS`, :358 `BACKUP_KEYS` ; banc src/__tests__/interaktion.backup-portee.test.js |
| AF-09 | AF P1-010 | Fahrgemeinschaft avec voiture TÜV expiré / garage | DOMAINE flotte | banc interaktion.fahrgemeinschaft-fahrzeug.test.js |
| AF-10 | AF P0-003 | `vorschussAbziehen` non exposé (bouton coupe du 15 lève) | DOMAINE lohn | banc interaktion.repository-surface.test.js vert |
| AF-11 | AF P0-004 | Zusatz individuel : Nachweis ≠ paie | DOMAINE lohn | banc interaktion.nachweis-zusatz.test.js |
| AF-12 | AF P1-012 | Fahrgemeinschaft lisait `maId/ende` au lieu de `mitarbeiterId/bis` | DOMAINE flotte | — |
| AF-13 | AF « 37 eslint-disable » | 37 disables exhaustive-deps sans commentaire | REJETÉE / VOULUE | AUDIT-FINDINGS § « Audit des 37 eslint-disable … VÉRIFIÉ SANS DÉFAUT » |
| AF-14 | AF idem, risque résiduel | Verfall Übertrag dépend de `[vw.urlaubKonto]` seul | DOMAINE verwaltung | — |
| AF-15 | AF « Sujet transversal ouvert » | motif `(q.data \|\| {})` : une lecture en échec s'affiche « liste vide » | ENCORE PRÉSENTE | LohnabzuegeTab.jsx:242-243 + 461/473 (voir C2) ; >20 lectures `xQ.data\|\|[]/{}` sans `isError` dans App.jsx (ex. 4304, 7244-7277, 15015, 19518) |
| AS-01 | AUDIT-STATE n°52 | lien profond (`?mat=`, `?fz=`, cloche) ne doit pas poser un rôle sur une vue interdite | CORRIGÉE-PROUVÉE | App.jsx:3786-3799 `dispoSitzung` (ansicht hors menu → start), :4037-4039 ; bancs agenten-r06-das-entzogene-recht-wartet-auf-morgen.test.js, agenten-r06-unbekanntes-profil-erbt-den-master.test.js, audit.menues.test.js |
| AS-02 | AS n°52 | `todo` sans garde d'écriture | DOMAINE komm | (déclaré voulu) |
| AS-03 | AS périmètre | écart notifications 90 émissions vs 69 « à instruire » | DOMAINE komm | — |
| AS-04 | AS constats ouverts | P1-004 listé OUVERT (état périmé) | CORRIGÉE-PROUVÉE | = AF-02 |
| AS-05 | AS | P0-001 bloqué externe | DOMAINE serveur | = AF-06 |
| AR-01 | ARCHITEKTUR §16 | vues doublées dans App.jsx (LohnMonatView, LohnSaetzeView, MaterialView) | REJETÉE / VOULUE | toujours là, routes vivantes : App.jsx:14246, 15411, 16213 ; rendues 5735, 5878, 5880 — ARCHITEKTUR §16 (« routes vivantes ») |
| AR-02 | AR §16 | deux caches géo (mémoire + KV) | REJETÉE / VOULUE | ARCHITEKTUR §16 « cohérents » |
| AR-03 | AR §16 | eventlog universel + audits par domaine | REJETÉE / VOULUE | ARCHITEKTUR §16 « complémentaires » |
| AR-04 | AR Risque 1 / §8 | KV sans RLS par requête | DOMAINE serveur | — |
| AR-05 | AR Risque 2 | App.jsx ~5 500 lignes, édition délicate | ENCORE PRÉSENTE (risque, aggravé) | App.jsx = 22 520 lignes (wc -l) ; voir C3 (pas une faute testable) |
| AR-06 | AR Risque 3 | quota localStorage du miroir offline | REJETÉE / VOULUE | lib/storage.js:101-110 (file:/foto:/backups exclus), :163 catch « quota plein → tant pis » — ARCHITEKTUR Risque 3 « déjà géré » |
| AR-07 | AR Risque 4 | Nominatim/Photon/OSRM sans SLA | NON VÉRIFIABLE ICI | décision/contrat (= S-4.6) |
| AR-08 | AR Risque 5 | double canal de déploiement | CORRIGÉE-PROUVÉE | netlify.toml absent ; scripts/deploy-guard.mjs ; banc src/lib/__tests__/umgebung-ein-build-zwei-welten.test.js |
| AR-09a | AR Risque 6 | rétention eventlog 500 | CORRIGÉE-PROUVÉE | lib/verlauf.js:33-70 archive `state:eventlog_archiv` par tranches de jour ; bancs src/lib/__tests__/clause-480-schreiblast.test.js, w2-p16-das-archiv-liest-gezielt.test.js |
| AR-09b | AR Risque 6 | rétention Sakra-Kanal 300 | DOMAINE komm | — |
| AR-10 | AR §15 | OCR : date/station/quantité… pas encore extraits | DOMAINE flotte (kraftstoff) | — |
| AR-11 | AR §14 | PDF Nachweis au gabarit (Bloc 29) | DOMAINE lohn | — |
| B-01 | BLOC27B P12 | l'audit des resets écrasait l'historique | CORRIGÉE-PROUVÉE | lib/backup.js:1159, :1424 (append relu dans `sSeriell`) ; bancs src/lib/__tests__/l-f12-1111/reset-audit-zwei-master.test.js, src/__tests__/agenten-r26-werksreset-und-ueberleben.test.js |
| B-02 | B P14 | lost update LN (managementRepository sous state:ln) | DOMAINE plan (LN) | — |
| B-03 | B P14 | rueckRepository → CONF2_KEY | DOMAINE plan (Bestätigung) | — |
| B-04 | B n°95 sonde 1 | chaque vue au menu est rendue et inversement | CORRIGÉE-PROUVÉE | banc src/__tests__/audit.menues.test.js |
| B-05 | B sonde 2 | chaque `dispo:<rôle>` vise un profil existant | DOMAINE komm | bancs interaktion.notif-cibles / notif-ziele-existent verts |
| B-06 | B sonde 3 | pas de `catch` muet sur action utilisateur | NON VÉRIFIABLE ICI | sonde globale sans liste ni banc ; non rejouée |
| B-07 | B sonde 4 | temps réel : balayage global + filet 15 s | REJETÉE / VOULUE | filet assumé (AUDIT-FINDINGS P1-004 « Nuance ») |
| B-08 | B sonde 5 | pas de bouton mort | CORRIGÉE-PROUVÉE | banc src/__tests__/n191-ein-toter-knopf-sagt-nichts.test.js |
| B-09 | B sonde 6 | replis sGet cohérents par clé | NON VÉRIFIABLE ICI | sonde non rejouée, aucun banc dédié trouvé |
| B-10 | B design n°93 | anti-zoom iOS 16 px, cibles 44 px, `.btn` partout | CORRIGÉE-PROUVÉE (16 px) | banc src/__tests__/u-styles-1111/tl-f-01-champs-16px-chromium.test.js ; 44 px présent (styles/*.js) sans banc dédié |
| B-11 | B optimisations | code-split (écrans en lazy, xlsx à la demande) | CORRIGÉE-SANS-BANC | 68 `import("../modules…")` dans App.jsx |
| B-12 | B revue finale | 5 manques n°102-105 (Abwesenheiten, ☎, Absenz×Lohn, Steuerklasse, démarrage sans Excel) | DOMAINE verwaltung / lohn / stammdaten | — |
| B-13 | B P15 | 4 verdicts alignés (siècle 19yy, validieren no-op…) | DOMAINE (divers) | — |
| T-01 | TRACEABILITY Famille A | 24 clauses de méthode, sans trace de code | REJETÉE / VOULUE | TRACEABILITY § Famille A |
| T-02 | T Famille B | n°14,17,19,20,21,22,36,18 (LN / Postfach) | DOMAINE plan / projekte | — |
| T-03 | T Famille B | n°23,24,25,29,5,6,9 (Kraftstoff/Fuhrpark) | DOMAINE flotte | — |
| T-04 | T Famille B | n°28,30,40,106 (Schicht, assistant, cascade) | DOMAINE plan | — |
| T-05 | T Famille B | n°32 note interne, n°37 Grundlohn, n°45 colonne Unterkunft | DOMAINE verwaltung / lohn / unterkunft | — |
| T-06 | T Famille B | n°42 / n°101 démo globale réservée au master | CORRIGÉE-PROUVÉE | bancs src/modules/demo/__tests__/qcm-f9-demo-nur-alter-speicher.test.js, audit.menues.test.js (« Diagnose exclusif Administrator ») |
| T-07 | T Famille C | n°52 permissions | CORRIGÉE-PROUVÉE | = AS-01 |
| T-08 | T Famille C | n°33 déclencheur mort (`x.date`) | DOMAINE verwaltung | — |
| T-09 | T marqueurs | n°64, n°75, n°114-116, n°39, n°96, n°110, n°55, n°35, n°46, n°107, n°108 | DOMAINE (lohn/plan/verwaltung/projekte) ; n°39 coque = AF-02b/c | — |
| T-10 | T Cahier | §3,§5,§6,§8,§9,§12,§13 | DOMAINE (plan/komm/lohn/material/unterkunft/flotte/komm) | — |
| T-11 | T « reste ouvert » | §3 fonction réelle en lecture seule (PraesenzKontrolle) — décision attendue | DOMAINE plan | — |
| S-01 | SICHERHEIT §2.1-2.3, 2.5 | RLS 73/76, search_path figé, anon verrouillé, Edge Functions | DOMAINE serveur | — |
| S-02 | S §2.4 | aucune clé secrète dans le bundle | CORRIGÉE-SANS-BANC | grep `service_role\|sb_secret` dans src : commentaires seulement ; .env* non suivi (.gitignore:16-17) |
| S-03 | S §3.1 / §3.2 | deux tables sans RLS ; privilèges par défaut `authenticated` | DOMAINE serveur | migration 20260912070000_… |
| S-04 | S §3.3 | aucun en-tête de sécurité | CORRIGÉE-SANS-BANC (partiel) | public/_headers : CSP, HSTS, XFO DENY, nosniff, Referrer, Permissions, COOP ; seul banc : src/components/__tests__/n441-vorschau-ohne-netz.test.js (présence CSP/connect-src). Note : la CSP autorise un `sha256-…` pour un script inline qui n'existe plus dans index.html (inoffensif) |
| S-05 | S §3.4 | police Inter chargée chez Google | CORRIGÉE-PROUVÉE | index.html:31-32 `/fonts/…` ; banc src/__tests__/design.schrift-einheitlich.test.js (`not.toContain("fonts.googleapis.com")`) |
| S-06 | S §3.5 | plancher mot de passe 6 → 10 | ENCORE PRÉSENTE (partielle) | 10 seulement dans AuthGate.jsx:974 ; 6 dans App.jsx:3602, App.jsx:21651, modules/ma-profil/ProfilMaquette.jsx:228 — voir C1 |
| S-07 | S §4.1 | staging public + copie prod + mots de passe triviaux | NON VÉRIFIABLE ICI | infra / Cloudflare / données réelles |
| S-08 | S §4.2 | OCR chargeait du code depuis jsdelivr / tessdata | CORRIGÉE-PROUVÉE | CSP sans jsdelivr ; banc src/modules/kraftstoff/__tests__/ocr-moteur-local.test.js (module DOMAINE kraftstoff) |
| S-09 | S §4.3 | `xlsx` 0.18.5 vulnérable (XLSX.read sur fichier utilisateur) | CORRIGÉE-SANS-BANC | package.json:43 → 0.20.3 ; node_modules/xlsx = 0.20.3 ; lib/excel.js:18 |
| S-10 | S §4.4 | jsPDF critique sur le papier | REJETÉE / VOULUE | SICHERHEIT §4.4 ; re-grep : aucun `addJS/AcroForm/.html(/FreeText/createOption` dans src |
| S-11 | S §4.5 | 5 vulnérabilités majeures restantes | NON VÉRIFIABLE ICI | `npm audit` exige le réseau |
| S-12 | S §4.6 | services publics géo sans contrat art. 28 | NON VÉRIFIABLE ICI | décision / contrat |
| S-13 | S §4.7 | pas de second facteur | NON VÉRIFIABLE ICI | décision + réglage Supabase (aucun code MFA dans src) |
| S-14 | S §5 / §6 | `profiles` RLS ; 6 gestes au tableau de bord | DOMAINE serveur | — |

## 2. Compte par état (74 lignes)

| état | nombre | lignes |
|---|---:|---|
| CORRIGÉE-PROUVÉE | 16 | AF-02b, AF-02c, AF-04, AF-08, AS-01, AS-04, AR-08, AR-09a, B-01, B-04, B-08, B-10, T-06, T-07, S-05, S-08 |
| CORRIGÉE-SANS-BANC | 4 | B-11, S-02, S-04, S-09 |
| ENCORE PRÉSENTE | 3 | AF-15, AR-05 (risque), S-06 — aucune déjà CONNUE (bus coord/bus-1111, PREUVES-1111, REVUE-1111, revue-1111, inventaire-zero vérifiés) |
| REJETÉE / VOULUE | 8 | AF-13, AR-01, AR-02, AR-03, AR-06, B-07, T-01, S-10 |
| NON VÉRIFIABLE ICI | 7 | AR-07, B-06, B-09, S-07, S-11, S-12, S-13 |
| DOMAINE <x> | 36 | serveur 8 · lohn 6 · plan 7 · flotte 5 · verwaltung 4 · komm 4 · material 1 · divers 1 |

## 3. CANDIDATES FAUTES

### C1 — Plancher de mot de passe à 10 : seul l'écran « récupération » l'applique (S-06, SICHERHEIT §3.5) — MAJEURE

- Fichiers / lignes actuels :
  - `src/AuthGate.jsx:974` : `if (np.length < 10) { setErr(tt("Passwort: mindestens 10 Zeichen.")); return; }` (corrigé, chemin « mot de passe oublié » seulement)
  - `src/legacy/App.jsx:3602` (PasswordModal, monté App.jsx:6215 et :18127, « Passwort ändern » des profils Dispo) :
    `const save=async()=>{if(p1.length<6){setErr(tt("Passwort: mindestens 6 Zeichen"));return;}` puis `supabase.auth.updateUser({password:p1})`
  - `src/legacy/App.jsx:21651` (profil Mitarbeiter) : `if(p1.length<6)return toast(tt("Passwort: mindestens 6 Zeichen"),"warn");` puis `updateUser`
  - `src/modules/ma-profil/ProfilMaquette.jsx:228` : `if (p1.length < 6) { markBad("pw1"); … }`
- Cause : le correctif du 12.09 n'a touché qu'un des quatre chemins qui posent un mot de passe. Le document le déclare « En production côté écran » (§7) ; c'est faux pour 3 chemins sur 4, dont le changement ordinaire depuis le profil.
- Scénario : profil MA ou Dispo → « Passwort ändern » → saisir `abc123` deux fois → attendu refus « mindestens 10 Zeichen », obtenu `updateUser({password:"abc123"})` appelé (et accepté si le serveur est resté à 6, ce que §3.5 suppose).
- Test vitest minimal (structurel, sans rendu) : lire les trois sources et exiger qu'aucune garde de mot de passe ne compare à 6 :
  `expect(src("legacy/App.jsx")).not.toMatch(/p1\.length<6/)` ; même chose pour `ma-profil/ProfilMaquette.jsx` (`/p1\.length < 6/`) ; mieux : une constante exportée `PASSWORT_MIN = 10` lue par les 4 chemins, et `expect(PASSWORT_MIN).toBe(10)`.
- Gravité : MAJEURE (règle de sécurité déclarée fermée, contournée par l'écran courant ; le vrai plancher reste serveur, NON VÉRIFIABLE ici).
- Note : ProfilMaquette.jsx est dans `modules/ma-profil` (écrans MA) ; App.jsx:3602 est coque.

### C2 — Le motif `|| {}` change toujours une lecture en échec en « liste vide » (AF-15, sujet transversal ouvert) — MAJEURE

- `src/modules/lohn/components/LohnabzuegeTab.jsx:242-243` :
  `const vq = useQuery({ queryKey: ["sonstige_antraege","lohn"], queryFn: () => sonstigeAntraegeRepository.uebersicht() });`
  `const vorschuesse = useMemo(() => (((vq.data || {}).antraege) || []) …`
  puis :461 « VORSCHÜSSE … (0) » et :473 « Keine Vorschuss-Anträge. ». `vq.isError` n'est lu nulle part dans le fichier (grep `vq` : 3 lignes).
- Cause : le défaut de P0-002 a été corrigé à la source (`liste()` → `uebersicht()`), pas le mécanisme qui l'a caché ; le commentaire :238-240 le décrit lui-même. Toute panne future de `uebersicht()` (erreur réseau après les 2 reprises, renommage) réaffichera « 0 Vorschuss » et la coupe du 15 ne sera pas faite.
- Même forme dans la coque, non instruite une à une : App.jsx:4304, 7244-7277, 7502-7530, 15015, 15066, 19518 (`(fq.data&&fq.data.anfragen)||[]` : le gros Warnung n°110 disparaît si la lecture tombe).
- Scénario vitest (jsdom + QueryClientProvider, `retry:false`) : mocker `sonstigeAntraegeRepository.uebersicht` pour rejeter `new Error("x")`, rendre `<LohnabzuegeTab bearbeiter={…} toast={()=>{}}/>` → attendu un texte d'erreur (« konnte nicht gelesen werden ») ; obtenu « Keine Vorschuss-Anträge. ».
- Gravité : MAJEURE (argent : avance non retenue sans signal). Le fichier est DOMAINE lohn : à transmettre à l'audit paie ; le motif est transverse.

### C3 — App.jsx : le risque n°2 de l'architecture s'est aggravé (AR-05) — MINEURE (non testable)

- `src/legacy/App.jsx` : 22 520 lignes (l'audit du 04.08 en comptait ~5 500), lignes très longues (ex. :3050 > 2 000 caractères).
- Pas une faute de comportement : aucun test vitest pertinent. À garder comme risque de maintenance nommé.

## Bancs lancés (tous verts sur 32i)

interaktion.invalidation-clefs, interaktion.kollision-cas, interaktion.backup-portee,
interaktion.repository-surface, interaktion.repository-methodes, interaktion.status-pastille
(6 fichiers, 35 tests) ; audit.menues, interaktion.notif-cibles, interaktion.notif-ziele-existent,
agenten-r06-das-entzogene-recht-wartet-auf-morgen, agenten-r06-unbekanntes-profil-erbt-den-master,
agenten-r26-werksreset-und-ueberleben, design.schrift-einheitlich, components/n441-vorschau-ohne-netz,
kraftstoff/ocr-moteur-local, n191-ein-toter-knopf-sagt-nichts (10 fichiers, 138 tests) ;
lib/l-f12-1111/reset-audit-zwei-master (3) ; lib/umgebung-ein-build-zwei-welten,
u-styles-1111/tl-f-01-champs-16px-chromium, demo/qcm-f9-demo-nur-alter-speicher (3 fichiers, 33) ;
lib/w2-p16-das-archiv-liest-gezielt (13) ; lib/clause-480-schreiblast (8).

---

# Annexe E — TEST-ULTIME, TEST-FINAL, SIM5, VT2609, ABDECKUNG-455, AUDIT-CHATGPT

## Anciens constats TEST-ULTIME / TEST-FINAL / SIM5 / VT2609 / ABDECKUNG-455 / AUDIT-CHATGPT — état sur 32i

Branche lue : m2/audit-transverse-1111 (c15b37dde7). Lecture seule. Tous les bancs cités ci-dessous ont été
rejoués fichier par fichier avec `npx vitest run <fichier>` : **72 fichiers, 0 rouge** (157 + 178 + 61 + 39 + 22 + 10 + 7 tests).

Fait qui tranche beaucoup de lignes : **depuis le 26.10.2026, l'app ne parle plus qu'allemand** (décision du
propriétaire, `src/i18n.js` l.1-8, commit `bbff0284e4` « WP4 · i18n.js auf Deutsch reduziert »). Tout constat de
traduction (fr/tr/pl/ro, `<html lang>`, chaînes composées non traduites) est donc REJETÉ / VOULU (réf. « i18n-DE »).

## 1. Table

### 1a. TEST-ULTIME/REGISTRE-DEFAUTS.md (192 lignes n50…n488) — périmètre transverse détaillé

| réf | source | résumé | état 32i | preuve |
|---|---|---|---|---|
| n90 | REGISTRE | % hors format allemand | CORRIGÉE-PROUVÉE | src/lib/__tests__/n90-prozent-format.test.js |
| n98 | REGISTRE + RESULTATS n°98 | magasin d'équipe figé trop tôt → tout partait en localStorage | CORRIGÉE-PROUVÉE | src/lib/__tests__/n98-team-speicher-nicht-eingefroren.test.js (`istTeamModus()` storage.js:41) |
| n117 | REGISTRE | deux bandeaux hors ligne contradictoires | CORRIGÉE-PROUVÉE | src/components/__tests__/n117-offline-ein-band.test.js |
| n120 | REGISTRE + RESULTATS « Unbekannte Rolle » | listes de rôles écrites à la main | CORRIGÉE-PROUVÉE | src/modules/durchfuehrung/__tests__/n120-rollen-die-es-gibt.test.js |
| n124 | REGISTRE | fenêtres système (alert/confirm) revenues | CORRIGÉE-PROUVÉE | src/components/__tests__/n124-keine-systemfenster.test.js |
| n128 | REGISTRE | audit / journal tient debout | CORRIGÉE-PROUVÉE | src/modules/verlauf/__tests__/n128-audit-tient-debout.test.js |
| n129/n130 | REGISTRE | une suppression nomme son objet au journal | CORRIGÉE-PROUVÉE | src/modules/verlauf/__tests__/n129-n130-loeschung-nennt-ihr-objekt.test.js |
| n131 | REGISTRE | semaine/année sur deux chiffres | CORRIGÉE-PROUVÉE | src/__tests__/n131-woche-jahr-zwei-ziffern.test.js |
| n155 | REGISTRE | paramètre d'URL donnait `master` sans session | CORRIGÉE-PROUVÉE | src/lib/__tests__/n155-keine-rolle-ohne-sitzung.test.js |
| n156 | REGISTRE | écran d'accueil d'un autre métier | CORRIGÉE-PROUVÉE | src/__tests__/n156-eigener-startbildschirm.test.js |
| n158 | REGISTRE | 10 actes, 5 traces | CORRIGÉE-PROUVÉE | src/__tests__/n158-kein-akt-ohne-spur.test.js |
| n162 | REGISTRE | groupes de menu en 6 langues | CORRIGÉE-PROUVÉE (sans objet depuis i18n-DE) | src/__tests__/n162-…-sechs-sprachen.test.js |
| n163 | REGISTRE | cloche dans la langue du lecteur | CORRIGÉE-PROUVÉE (sans objet depuis i18n-DE) | src/__tests__/n163-…-sprache-des-lesers.test.js |
| n164 | REGISTRE | l'année collait au jour | CORRIGÉE-PROUVÉE | src/__tests__/n164-das-jahr-klebte-am-tag.test.js |
| n166 | REGISTRE | file hors ligne jamais rouverte au démarrage | CORRIGÉE-PROUVÉE | src/__tests__/n166-…-niemand-wieder-oeffnet.test.js |
| n167 | REGISTRE | numéro WhatsApp brut | CORRIGÉE-PROUVÉE | src/__tests__/n167-die-nummer-war-roh.test.js |
| n169 | REGISTRE | accorder un accès sans trace | CORRIGÉE-PROUVÉE | src/__tests__/n169-kein-zugang-ohne-spur.test.js |
| n252 | REGISTRE | « aujourd'hui » demandé en UTC (~30 sites) | CORRIGÉE-PROUVÉE | src/lib/__tests__/n252-welcher-tag-ist-heute.test.js |
| n285 | REGISTRE + FLAKY | pool de tests sans plafond | CORRIGÉE-PROUVÉE | src/__tests__/n285-der-pool-den-niemand-begrenzte.test.js (vite.config.js maxWorkers 4, testTimeout 20000) |
| n468 | REGISTRE | « Ganzes Haus » levait le voile sur AU/Lohn | CORRIGÉE-PROUVÉE | src/__tests__/n468-ganzes-haus-hob-den-schleier.test.js |
| n471 | REGISTRE | contrôle de document signé d'un rôle | CORRIGÉE-PROUVÉE | src/__tests__/n471-…-trug-keinen-namen.test.js |
| n474 | REGISTRE | « Erzeugt am » ne montrait que l'heure | CORRIGÉE-PROUVÉE | src/__tests__/n474-das-erzeugt-am-zeigte-nur-die-uhrzeit.test.js |
| n482 | REGISTRE | 5 copies de l'arrondi à 2 décimales | CORRIGÉE-PROUVÉE | src/__tests__/n482-fuenf-kopien-eines-arrondis.test.js |
| n484 | REGISTRE | `state:eventlog` réécrit en entier à chaque acte | CORRIGÉE-PROUVÉE | src/lib/__tests__/n484-die-schreiblast-des-lebenden-fensters.test.js |
| n486 | REGISTRE | crochet pre-commit armé seulement au déploiement | CORRIGÉE-PROUVÉE | src/__tests__/n486-der-waechter-…-scharf-war.test.js |
| n487 (registre) | REGISTRE | banc rouge sous charge (w2-zwei-planer) | CORRIGÉE-PROUVÉE | src/data/repositories/__tests__/w2-zwei-planer-eine-woche.test.js |
| n488 (registre) | REGISTRE | témoin dépendant de la milliseconde | CORRIGÉE-PROUVÉE | src/modules/notifications/__tests__/agenten-nachspiel-sain-schlummern.test.js |
| autres | REGISTRE | 166 lignes métier | DOMAINE | plan 34 · verwaltung 31 · lohn 28 · unterkunft/projekte 24 · flotte 19 · komm 11 · lohn/statistik 10 · material 8 (n208 « sans banc » = lohn) |

### 1b. TEST-ULTIME/RETEST-QUEUE.md (≈200 lignes) — transverse détaillé

| réf | source | résumé | état 32i | preuve |
|---|---|---|---|---|
| RQ l.8 | RETEST | Anmeldung mobile : 5 cibles < 44 px + un 404 au chargement | CORRIGÉE-SANS-BANC (cibles) / NON VÉRIFIABLE (404) | AuthGate.jsx:210,212,272 (`min-height:44px`), :1204-1206 (`eyeBtn` 44×44), sélecteur de langue retiré ; aucun banc ne mesure les 44 px ; le 404 demande un navigateur |
| RQ l.148 | RETEST | la loupe ne trouvait pas une facture saisie à la main | CORRIGÉE-PROUVÉE | src/lib/__tests__/n281-die-lupe-las-nur-eine-tuer.test.js (lib/globalSuche.js:235-259) |
| RQ l.175 + INVARIANTS n299 | RETEST/INVARIANTS | la loupe refusait le code d'unité imprimé | CORRIGÉE-PROUVÉE | src/modules/material/__tests__/n300-die-lupe-verweigerte-den-eigenen-druck.test.js |
| RQ l.177 | RETEST | `×` de modale inclicable, Échap ne ferme pas | CORRIGÉE-PROUVÉE | src/__tests__/n301-das-kreuz-lag-unter-der-kopfzeile.test.js |
| RQ l.173 + Q7 | RETEST / FRAGEN Q7 | la vue empruntée écrivait la langue du salarié | REJETÉE/VOULUE | sélecteur de langue supprimé (i18n-DE) ; Q7 tranchée « lecture seule » → src/lib/__tests__/n303-…-im-namen-des-mitarbeiters.test.js vert |
| RQ l.245 | RETEST | gardien i18n.coverage aveugle aux `tt(variable)` | REJETÉE/VOULUE | i18n-DE (tt = identité) |
| RQ l.248 | RETEST | `<html lang>` restait `de` sous turc | REJETÉE/VOULUE | i18n-DE ; i18n.js:29-33 pose `de-DE` |
| RQ l.249, 252, 253, 255, 260, 261 | RETEST | traductions fausses / absentes / composées non traduites | REJETÉE/VOULUE | i18n-DE |
| RQ l.254 | RETEST | après déploiement, page ouverte charge des chunks disparus | CORRIGÉE-PROUVÉE | src/lib/__tests__/n361-die-seite-ueberlebt-den-deploy.test.js, chunkFehler.test.js, r34-u6-chunk-nach-deploy.test.js, hotfix-neu-laden-1111.test.js (lib/chunkFehler.js:33-40 reconnaît « expected a javascript-or-wasm module script ») |
| RQ l.256-259 | RETEST | session morte sans geste / jeton mort / canal temps réel sans état | CORRIGÉE-PROUVÉE | src/lib/__tests__/n338-…, n339-…, n342-der-abgewiesene-kanal.test.js |
| RQ l.13 (Q15) | RETEST / FRAGEN Q15=(a) | `gleicherName` insensible à la casse, autorité unique | CORRIGÉE-PROUVÉE | lib/format.js:104-105 ; src/lib/__tests__/n345-die-schreibung-trennte-keinen-mann-mehr.test.js |
| RQ l.7, l.9 | RETEST | triage des balayages (380 exports sans lecteur, 145 promesses) | NON VÉRIFIABLE ICI | réserve de méthode, pas un constat unitaire |
| RQ l.18 | RETEST | doubles numéros Q10/Q12 | REJETÉE/VOULUE (doc) | FRAGEN-WILFRID.md l.25-27, renumérotés Q16/Q17 |
| RQ l.10, 11, 16, 17 (Q13, Q10, Q12, Q14) | RETEST | cloche, priorités `hoch`, couleur du groupe replié | DOMAINE komm | n344-das-wort-hoch-trug-keine-pflicht, n358-der-score-hoert-das-deklarierte existent |
| RQ l.246 | RETEST | boîte de suppression de document sans cible | DOMAINE verwaltung | — |
| autres | RETEST | ≈180 lignes | DOMAINE | material ≈55 · lohn ≈30 · unterkunft/projekte ≈25 · plan ≈25 · flotte ≈15 · komm ≈10 · serveur ≈5 · statistik ≈10 (presque toutes CLOSED ; RESERVE restantes : métier/données réelles) |

### 1c. TEST-ULTIME/FLAKY.md, INVARIANTS.md, FRAGEN-WILFRID.md

| réf | source | résumé | état 32i | preuve |
|---|---|---|---|---|
| FLAKY (≈30 entrées, une seule famille) | FLAKY | suite rouge sous contention (timeouts 5 s, `vi.waitFor` SYNC_LOG_KEY) | CORRIGÉE-PROUVÉE | n285 (pool 4, timeout 20 s) + w2-zwei-planer (n487 registre) |
| INVARIANTS (131 sections) | INVARIANTS | journal des invariants touchés par les défauts déjà listés ; aucun défaut propre | — | transverse : n299/n300 (loupe), n303 (vue empruntée), session l.245 (n338/n339) → tous verts ci-dessus ; le reste DOMAINE (MONEY/MATERIAL/IDENTITY : material ≈50, lohn ≈40, unterkunft ≈15, plan ≈15) |
| FRAGEN Q1-Q17 | FRAGEN-WILFRID | décisions du propriétaire | décisions = référence | Q7 (vue empruntée lecture seule) et Q15 (casse) transverses, appliquées ; Q1-Q6, Q8-Q14, Q16, Q17 DOMAINE (lohn 4, material 5, komm 4, flotte 1, plan 1) |

### 1d. TEST-FINAL/RESULTATS.md (123 titres « DÉFAUT », n°1 … n°127) et 02-AUDIT-CODE.md

| réf | source | résumé | état 32i | preuve |
|---|---|---|---|---|
| RES n°49 | RESULTATS | titres de groupe du menu à 3,9:1 en sombre | CORRIGÉE-SANS-BANC | styles.js:1266 `.side-grp-l … color:#C29A4B` |
| RES n°57 | RESULTATS | panne réseau annoncée « compte non activé » | CORRIGÉE-PROUVÉE | src/__tests__/authgate.profil-laden.test.js (lib/profil-laden.js:80 `profilLadeErgebnis`) |
| RES n°41, n°51 | RESULTATS | escalade en roumain / traductions qui n'arrivaient pas | REJETÉE/VOULUE | i18n-DE |
| RES n°90, 91, 98, 117, 118, 120, 124 | RESULTATS | mêmes numéros que le registre | voir 1a | — |
| RES autres (≈113) | RESULTATS | chaînes S-001…S-150 | DOMAINE | plan ≈30 · lohn ≈25 · flotte ≈15 · statistik ≈12 · material ≈8 · unterkunft/projekte ≈10 · komm ≈8 · verwaltung ≈5 (n°6 date UTC dans `lohnZeilenAus` = lohn, n°75 `revDate` = statistik, bancs n75 présents) |
| 02-AUDIT-CODE TF-063…TF-098 | 02-AUDIT-CODE | plan de scénarios, pas des constats | NON VÉRIFIABLE ICI | aucun verdict dans ce fichier ; leurs résultats sont dans RESULTATS |

### 1e. SIM5-2026-10-21 (BUG-REPORT, REJECTIONS, DECISIONS, ECRANS-MANQUANTS)

| réf | source | résumé | état 32i | preuve |
|---|---|---|---|---|
| BUG-REPORT, REJECTIONS | SIM5 | gabarits vides (« Rien à ce stade ») | — | 0 constat |
| DECISIONS/LIGNE-3 | SIM5 | Schicht confirmée non réalisée : 3 cas | DOMAINE lohn (décision) | — |
| A13 | ECRANS-MANQUANTS | pas de recherche côté salarié | ENCORE PRÉSENTE (manque, Soll ambigu) | voir candidate C4 |
| clause 458 | ECRANS-MANQUANTS | voix du Josan-Assistent | NON VÉRIFIABLE ICI | la clause dit « à départager sur un vrai téléphone » |
| A19 | ECRANS-MANQUANTS | push qui n'arrive pas, enregistrement d'appareil | NON VÉRIFIABLE ICI | serveur + appareil réel (Edge, cron, VAPID) |
| A1-A12, A14-A18, table B (21 clauses) | ECRANS-MANQUANTS | écrans manquants métier | DOMAINE | flotte 5 · verwaltung/datencenter 9 · plan 5 · lohn 4 · material 3 · unterkunft 2 · komm 2 · statistik 3 (clause 519 diagnose/verwaltung = verwaltung) |

### 1f. VT2609/BE-BEFUNDE (app-tous.json = 150 constats d'app ; revue-1/revue-2-3 = 528 constats sur les RECETTES ; offene-anker 25 ancres)

| réf | source | résumé | état 32i | preuve |
|---|---|---|---|---|
| BE #1 | app-tous | `.mc-ln` porté par deux blocs de la carte MA | CORRIGÉE-SANS-BANC | App.jsx:21044 `data-testid="mc-ln-nachweis"`, :21092 `mc-ln-ist` |
| BE #6 | app-tous | deux `.antr-list` indistinctes | CORRIGÉE-SANS-BANC | App.jsx:21531 `antr-ln-anfragen`, :21543 `antr-meine` |
| BE #3 | app-tous | toast du Dispo-Chat hors `tt()` | REJETÉE/VOULUE | i18n-DE |
| BE #12 | app-tous | « × » d'un Nachweis (Sehtest, Tauglichkeit…) supprime sans question ni trace | ENCORE PRÉSENTE | voir candidate C2 |
| BE #46 | app-tous | domaine « entscheidung » du teamleiter sans écran | CORRIGÉE-SANS-BANC | DISPO_ALLOW.teamleiter contient `rentab`/`finanzen` ; WirtschaftCockpit monté par StatistikBereich.jsx:2123 |
| BE #64 | app-tous | journal propre de la Verwaltung n'inclut pas `stammdaten` (« Mitarbeiter entfernt ») | DOMAINE verwaltung (droit de lecture à trancher) | App.jsx:3825-3827 inchangé ; App.jsx:18681 écrit en `stammdaten` |
| BE #66 | app-tous | deux champs `.frage-voll` indistincts dans Bestaetigen | CORRIGÉE-SANS-BANC | components/Bestaetigen.jsx:112,116,128 `aria-label` distincts |
| BE #98 | app-tous | le journal nomme « Materialbewegung storniert » une contre-écriture de CARBURANT | ENCORE PRÉSENTE | voir candidate C1 |
| BE #143 | app-tous | deux points de restauration au même pictogramme (diagnose) | CORRIGÉE-SANS-BANC | DiagnoseView.jsx:1383,1391 libellés distincts + `data-anker` |
| BE #144, #145 | app-tous | KontoView : `resetPw` sans rechargement / refus inatteignable | DOMAINE verwaltung (comptes) | — |
| BE #2, #10, #55 | app-tous | défauts d'instrument (scripts, CSP) | NON VÉRIFIABLE ICI | pas l'app |
| BE #13, 14, 20, 103, 140, 146 | app-tous | document ABBILDUNG périmé | NON VÉRIFIABLE ICI | pas l'app |
| BE autres (≈128) | app-tous | constats métier | DOMAINE | flotte 25 · verwaltung 23 · komm 18 · lohn 15 · plan 15 (dont LN 10) · material 15 · unterkunft/projekte 12 · statistik 7 |
| revue-1 (77), revue-2-3 (451), offene-anker (25), schluss-*.jsonl | BE | défauts des RECETTES (faux-vert, fragile, destructif) | NON VÉRIFIABLE ICI | outil de test, pas l'app ; un exemple vérifié au passage : « toast d'échec d'export en `data-typ=ok` » → corrigé (plus aucun `toast(tt("Export fehlgeschlagen"))` sans type) |

### 1g. ABDECKUNG-455 (INVENTAR, LOT-H-TRIAGE, LOTS, SCHIRME-LIVE.json)

| réf | source | résumé | état 32i | preuve |
|---|---|---|---|---|
| 455 §4.1-1/2 | INVENTAR | Zuständigkeitsmatrix et matrice DB jamais montées | ENCORE PRÉSENTE | voir candidate C3 |
| 455 §4.1-3 | INVENTAR | BilanzSchirm (« Was hat Josan verhindert ? ») sans hôte | CORRIGÉE-SANS-BANC | App.jsx:265 et :5688 montent `BilanzWoche` → `BilanzSchirm` |
| 455 §4.1-4/5/6 | INVENTAR | assistent : Daueraufträge, Morgen/Abend, Prozeduren… lus par leurs bancs seuls | CORRIGÉE-SANS-BANC | importés par modules/assistent/components/HeuteReiter.jsx, AssistentFrage.jsx, lib/assistent/heute.js, faktenraum.js |
| 455 §4.1-7/8 | INVENTAR | Datencenter : confirmation des Zeiger, recherche texte/OCR sans écran | CORRIGÉE-SANS-BANC | DatencenterSituationen.jsx (vorschlagBestaetigen), DatencenterView.jsx (textIndex/textExtraktion) |
| 455 §4.3 lot B | INVENTAR/LOTS | navigation : récents, favoris, raccourcis | CORRIGÉE-PROUVÉE | GlobalSearch.jsx:33,118 ; src/lib/navigation/__tests__/n4-merkliste.test.js |
| 455 §4.4-1 | INVENTAR | `db-anforderungen` recopiait `a.titel` | CORRIGÉE-PROUVÉE | src/lib/audit/__tests__/g1-db-anforderungen.test.js |
| 455 §4.4-2 / §3 | INVENTAR | jour de 25 h : le 25.10 sortait deux fois dans « Meine Verfügbarkeit » | CORRIGÉE-SANS-BANC | App.jsx:21839-21844 jours de calendrier + `isoDay` |
| 455 §4.1-9, §4.2, §4.3 lots E/F/G | INVENTAR | métier | DOMAINE | plan 3 · flotte/unterkunft 2 |
| LOT-H 129 FAIL | LOT-H-TRIAGE | recettes sans monde / sonde / serveur | NON VÉRIFIABLE ICI | 128 « MONDE/SONDE/SERVEUR » ; 1 « APP (décision) » Ist-Zeit Einsatzleitung = DOMAINE plan ; 1 « APP à vérifier » lnb-tankbeleg = DOMAINE flotte |
| SCHIRME-LIVE | SCHIRME-LIVE.json | 442 écrans contenu, 0 vide | — | aucun constat |

### 1h. AUDIT-CHATGPT-2026-10-26 (39 constats, STAND-30-10 + EXT-32/33, GPT-RETEST, S03-RUNBOOK, D01)

| réf | source | résumé | état 32i | preuve |
|---|---|---|---|---|
| A04 | STAND-30-10 | QueryClient non séparé par identité | CORRIGÉE-PROUVÉE | src/__tests__/ext33-a04-backend-wechsel.test.js |
| O02 | STAND-30-10 | getSession sans délai | CORRIGÉE-SANS-BANC (banc dédié non trouvé) | lib/sitzung-erstlesung.js, AuthGate.jsx `sitzungsLeser` |
| O01 | STAND-30-10 | SW : aucun banc « assets ≤ MAX_ASSETS » | CORRIGÉE-PROUVÉE | src/__tests__/k4-chunk-plan.test.js ④, src/__tests__/audit2-serveur/sw-borne-schont-gebrauchte.test.js (public/sw.js:38 MAX_ASSETS 140) |
| P04 | STAND-30-10 | clé temps réel inconnue → invalidation globale | CORRIGÉE-PROUVÉE | src/__tests__/r355/ext31-p04-unbekannt-nur-domaene.test.js |
| P06 | STAND-30-10 | outbox en localStorage | NON VÉRIFIABLE ICI | code + banc r355/ext31-p06-outbox-idb vert ; reste la valeur du réglage `v2:outbox_idb` en prod |
| P07, P08 | STAND-30-10 | files.js : re-dépôt / blob entier pour un nom | CORRIGÉE-PROUVÉE | src/lib/__tests__/ext32-p08-namen-ohne-blob.test.js ; w2-dokumente-p05-p09 |
| P09 | STAND-30-10 | binaires `file:` dans le KV | NON VÉRIFIABLE ICI | migration de données + réglage `read_from.dateien` (serveur) |
| P15, P16 | STAND-30-10 | journal relu/réécrit à chaque acte ; archive sans période | CORRIGÉE-PROUVÉE (code) / NON VÉRIFIABLE (mode prod) | ext32-p15a-eventlog-stand-server, w2-p16-das-archiv-liest-gezielt, n484 |
| P17, P18, P20 | STAND-30-10 | boot lourd, CSS 1,49 Mo, `registerNachfuehrung` lancé au boot | NON VÉRIFIABLE ICI | dette de performance, mesure de boot requise ; main.jsx:175 toujours tel quel, styles.js 1 493 393 o |
| P19 | STAND-30-10 | dictionnaire 5,6 Mo | CORRIGÉE (VOULUE) | i18n-DE |
| P21 | STAND-30-10 | PlanEdit/loupe recalculent tout | CORRIGÉE-PROUVÉE | src/lib/__tests__/w2-p17-p21-boot-und-loupe.test.js |
| S01, S02, S03 | STAND-30-10 | matrice des sources ; lire écrit ; quittance d'écriture | CORRIGÉE-PROUVÉE (S02, S03 code) / NON VÉRIFIABLE (réglage S03 en prod) | ext33-s02-lesen-schreibt-nie, ext33-s03-schreib-quittung |
| P03 | STAND-30-10 | rattrapage sans curseur | NON VÉRIFIABLE ICI | concept non construit, perf |
| A01-A03, M01-M04, D01-D03, E01 | STAND-30-10, D01-FK-INDEX | SQL / RLS / migrations / Edge | NON VÉRIFIABLE ICI | serveur (DOMAINE serveur) |
| P01, P02, P05, P10-P14 | STAND-30-10 | plan, carburant, badge dokumente, chat, notifications | DOMAINE | plan 1 · flotte 1 · verwaltung 1 · komm 4 · statistik/lohn 1 |

## 2. Compte par état (lignes du périmètre transverse détaillées ci-dessus)

| état | nombre |
|---|---|
| CORRIGÉE-PROUVÉE | 47 |
| CORRIGÉE-SANS-BANC | 14 |
| ENCORE PRÉSENTE | 4 (dont 0 déjà connue) |
| REJETÉE / VOULUE | 16 (presque toutes par la décision « allemand seul » du 26.10) |
| NON VÉRIFIABLE ICI | 17 |
| DOMAINE (lignes comptées sans détail) | ≈ 900 sur les 8 documents (registre 166 · retest ≈180 · résultats ≈113 · invariants ≈120 · SIM5 ≈37 · VT2609 ≈128 app + 528 recettes hors app · 455 ≈7 · GPT ≈21) |

Rejeu des bancs : 72 fichiers cités, **tous verts** sur 32i.

## 3. CANDIDATES FAUTES (ENCORE PRÉSENTE, non connues : rien dans `origin/coord/bus-1111`, docs/PREUVES-1111, docs/inventaire-zero, docs/REVUE-1111, docs/revue-1111)

### C1 — Le journal nomme « Materialbewegung storniert » l'annulation d'une écriture de CARBURANT
- Où : `src/modules/verlauf/aktionen.js:1202` → `bewegung_storniert: "Materialbewegung storniert",`
- Seul producteur de ce code : `src/modules/kraftstoff/repository.js:2232` → `await logEreignis({ domaene: "kraftstoff", aktion: "bewegung_storniert", … })` (geste « ↩ Buchung zurücknehmen » du Leitstand Kraftstoff). Aucun module Material n'émet ce code (grep sur tout `src`).
- Cause : libellé générique hérité, jamais revu ; le Verlauf (audit) montre un acte matériel qui n'a pas eu lieu, sur une écriture d'argent.
- Vérifié à l'exécution : `node -e 'import("./src/modules/verlauf/aktionen.js").then(m=>console.log(m.aktionLabel("bewegung_storniert")))'` → `Materialbewegung storniert`.
- Test vitest minimal : `import { aktionLabel } from "../modules/verlauf/aktionen.js"; expect(aktionLabel("bewegung_storniert")).not.toMatch(/Material/); expect(aktionLabel("bewegung_storniert")).toMatch(/Kraftstoff|Buchung/);` (aujourd'hui rouge).
- Déjà signalé en septembre (VT2609 app-tous #98, « déjà nommé dans l'Abbildung »), jamais corrigé.
- Gravité proposée : MINEURE (lecture du journal fausse, argent intact).

### C2 — Un Nachweis (Sehtest, Tauglichkeit…) se supprime d'un seul toucher, sans question ni trace au journal
- Où : `src/legacy/App.jsx:21762` (MaProfil, section « MEINE NACHWEISE ») :
  `{!q.ausDokument&&<button className="edp-del" {...gesperrt} onClick={()=>{if(nurLesen)return sperrHinweis();setQualis(qualisOhne(qualis,q.id));}}>{tt("×")}</button>}`
  et le même geste côté Dispo, `src/legacy/App.jsx:17664` (ZertPflege) : `onClick={()=>setQualis(qualisOhne(qualis,q.id))}`.
- Cause : `setQualis` (App.jsx:1984-1986) n'écrit que `state:qualis` via `spiegelSchreiben` ; ni `frage`/`Bestaetigen`, ni `logEreignis`. Le fichier lié (`q.fileId`) reste orphelin. Le reste de la maison exige question + trace pour un retrait (n°158 « kein Akt ohne Spur »).
- Scénario : salarié, profil, Nachweis « Sehtest » saisi par lui (pas `ausDokument`) → un toucher sur « × » → la ligne disparaît, `verlaufListe()` ne contient aucune entrée, aucune boîte n'a été ouverte.
- Test minimal : la fonction n'est pas exportée hors du composant ; banc possible en lecture de source (comme n124) : dans `App.jsx`, toute ligne contenant `setQualis(qualisOhne(` doit être précédée d'un appel `frage(`/`bestaetigen(` et suivie d'un `logEreignis(` — aujourd'hui 2 sites rouges ; ou un test RTL de `ZertPflege` (rendu avec un `q` sans `ausDokument`, clic « × », attendre une boîte de confirmation).
- Frontière : pièce du dossier personnel, pourrait revenir au lot verwaltung ; le code vit dans la coque App.jsx.
- Gravité proposée : MINEURE (seulement les pièces saisies hors document ; mais une Tauglichkeit peut garder la planification).

### C3 — La matrice DB et la Zuständigkeitsmatrix n'ont toujours aucun écran
- Où : `src/lib/audit/db-anforderungen.js` n'est importé par AUCUN fichier hors tests (grep `db-anforderungen` sur `src` : 0) ; `src/lib/zustaendigkeit.js` n'est importé que par `db-anforderungen.js`. Constat ABDECKUNG-455 §4.1-1/2 (« Lot A, échéance le 13.10 ») toujours vrai sur 32i.
- Cause : moteur écrit et testé (g1-db-anforderungen.test.js vert), jamais monté dans `modules/audit`.
- Test minimal (lecture de source) : `expect(fichiersHorsTestsQuiImportent("lib/audit/db-anforderungen.js").length).toBeGreaterThan(0)` → aujourd'hui 0.
- Gravité proposée : MINEURE (écran promis absent ; aucun chiffre faux affiché).

### C4 — Aucune recherche dans la coque du salarié (SIM5 A13)
- Où : la loupe `GlobalSearch` n'est montée que dans `Dispo` (App.jsx:3998 `sucheOpen`, :5582, :5602) ; la fonction `MA` (App.jsx:19530) n'a ni bouton ni raccourci de recherche.
- Soll cité : « Tous les profils → menu, recherche, favoris et liens » (SIM5 02-SOLL-144 S141). La source SIM5 elle-même dit le Soll « ambigu ».
- Test minimal : rendu de la coque MA → `queryByRole("button",{name:/Such/})` attendu non nul (aujourd'hui nul).
- Gravité proposée : MINEURE, à trancher par le propriétaire avant toute construction.

## 4. Notes

- `AUDIT-CHATGPT P20` : `src/main.jsx:175` lance toujours `registerNachfuehrerStarten({ weeksLesen: () => [] …})` au démarrage. Dette de perf, non chiffrable sans mesure de boot. À noter en passant : le registre se resème avec une liste de semaines VIDE à chaque fois ; je n'ai pas vérifié si c'est voulu (DOMAINE verwaltung/datencenter).
- Aucun nom de personne réelle n'est recopié ici.

---

# Annexe F — AUDIT-BUSINESS, E3…E9, REVUE-1111, PREUVES-1111, inventaire 32d

## Anciens constats — lot BUSINESS / REVUE / PREUVES / inventaire 32d → état sur 32i

Base lue : branche m2/audit-transverse-1111 @ c15b37dde7 (prod 32i). Lecture seule, aucun SQL joué.
Bancs joués (seuls, `npx vitest run <fichiers>`) : tous verts sauf les rouges connus de l'inventaire 32d, signalés en §4.

Sources du lot :
- `docs/AUDIT-BUSINESS-2026-10-30/GESAMT-K4.md` (G1–G45, puis §4 « Querschnitt », §6a)
- `docs/BUSINESS-AUDIT-20261104-E3` … `E9` (surtout SQL et serveur)
- `docs/REVUE-1111/*`, `docs/revue-1111/*`
- `docs/PREUVES-1111/*` (REQUETES-1111, MATRICE-RLS-1111)
- `docs/inventaire-zero/32d-banc-entier.md`

## 1. Table

### 1a. GESAMT-K4, constats bloquants et hauts (G1–G45)

| réf | source | résumé 1 ligne | état 32i | preuve |
|---|---|---|---|---|
| G1 | GESAMT-K4 §3 | aucun Erlös en prod, donc aucune marge | NON VÉRIFIABLE ICI | données prod (processus) ; DOMAINE statistik/lohn |
| G2 | GESAMT-K4 §3 | `state:dokumente` relu en entier (egress), LN-Management/Zeiterfassung hors listenLeser | NON VÉRIFIABLE ICI (bascule) / DOMAINE ln | dépend de `read_from["kvs:dokumente"]` en prod ; part ln = domaine |
| G3 | GESAMT-K4 §3 | les têtes du menu sont relues en entier après chaque écriture | CORRIGÉE-PROUVÉE | delta LOT B2 `dokumente_koepfe_stand_seit` (src/lib/dokument/kopfStand.js:32-41) ; banc src/__tests__/lot-b2/lotb2-koepfe-delta-pglite.test.js (vert) |
| G4 | GESAMT-K4 §3 | état prod de `read_from` et egress inconnus | NON VÉRIFIABLE ICI | lecture prod |
| G5 | GESAMT-K4 §3 | le Datencenter charge 16 sources pour tous, staleTime 30 s | DOMAINE verwaltung (datencenter) | vu en passant : sans catégorie, les 16 sources sont encore lues (datencenter/hooks.js:139-144) ; staleTime 30 s (data/queryClient.js:13) |
| G6 | GESAMT-K4 §3 | une lecture tombée s'affiche comme « aucune entrée » | CORRIGÉE-PROUVÉE | storage.js:491 `leseFehlerMelden` ; banc src/__tests__/k4/g6-lesefehler-ist-keine-leere-liste.test.jsx |
| G7 | GESAMT-K4 §3 | les messages d'erreur bruts passent tels quels | CORRIGÉE-PROUVÉE | src/lib/fehlerKlartext.js ; banc src/__tests__/k4/g7-fehler-klartext.test.js (reste : voir 31#6) |
| G8 | GESAMT-K4 §3 | `glocke_senden` : n'importe quel compte peut sonner n'importe qui | DOMAINE serveur | — |
| G9 | GESAMT-K4 §3 | `trg_70` pose des cloches serveur en double | DOMAINE serveur | — |
| G10 | GESAMT-K4 §3 | la maske Euro du Verlauf est seulement côté client | DOMAINE lohn/paie + serveur | vu : partie client corrigée (verlauf/lohnMaske.js:33-43 ; drole vide = masqué ; `lohn_kondition_*` derrière l'interrupteur AUS n°26) ; banc src/__tests__/k4-qcm-luecken-euro-ohne-rolle.test.js vert |
| G11 | GESAMT-K4 §3 | le menu lit jusqu'à 5000 lignes de Verlauf à chaque ouverture | CORRIGÉE-PROUVÉE (partie menu) | App.jsx:4213 `verlaufNutzungLesen` (RPC verlauf_nutzung) ; banc src/__tests__/r3638/tempo-verlauf-nutzung-pglite.test.js ; « Weiter laden » de l'archive non vérifié |
| G12 | GESAMT-K4 §3 | en mode dual, « wer » = nom écrit par le client | NON VÉRIFIABLE ICI | dépend du mode verlauf en prod (dual/tables) |
| G13 | GESAMT-K4 §3 | la Globale Demo écrit encore dans les vraies tables du plan | ENCORE PRÉSENTE (décision n°7 ouverte) | src/data/repositories/planung.js:95 ; voir §3 C1 |
| G14 | GESAMT-K4 §3 | les Lohnkosten n'existent que si master ou chefin ouvre la période | DOMAINE statistik/lohn | — |
| G15 | GESAMT-K4 §3 | un Lohn inconnu compte 0 € dans les exports | DOMAINE statistik/lohn | — |
| G16 | GESAMT-K4 §3 | il n'y a pas de période Quartal | DOMAINE statistik | — |
| G17 | GESAMT-K4 §3 | archiver la dernière version ramène la précédente comme courante | CORRIGÉE-PROUVÉE (dialogue) ; décision n°9 pour le fond | banc src/modules/dateien/__tests__/g17-archivieren-dialog-ehrlich.test.js |
| G18 | GESAMT-K4 §3 | un document `abgelehnt` est une impasse | CORRIGÉE-PROUVÉE | banc src/modules/dateien/__tests__/luecke-g18-abgelehnt-hat-einen-weg.test.jsx |
| G19 | GESAMT-K4 §3 | l'Audit-Mappe ignore les LN numériques | CORRIGÉE-PROUVÉE | banc src/modules/audit/__tests__/luecke-g19-digitale-ln-in-der-mappe.test.js |
| G20 | GESAMT-K4 §3 | la 2e NK-Meldung est refusée par le serveur | CORRIGÉE-PROUVÉE | banc src/__tests__/w4/luecke-g20-zweite-meldung-pglite.test.js |
| G21 | GESAMT-K4 §3 | la Mappe promet de transmettre Umfang et Lücken au Nachweis-Paket, mais ne transmet rien ; l'export n'est qu'en JSON | **ENCORE PRÉSENTE** | src/modules/audit/components/AuditMappe.jsx:520, :523 ; DatencenterNachweisPaket.jsx:52 — voir §3 C2 |
| G22–G26 | GESAMT-K4 §3 | marge, Ist, Nachtrag, suppression et rendu des projets | DOMAINE unterkunft/projekte | — |
| G27 | GESAMT-K4 §3 | les Fristerinnerungen des todos ne partent jamais | DOMAINE komm | — |
| G28 | GESAMT-K4 §3 | le trigger crée des todos morts | DOMAINE serveur | banc k4/g28-planbar-ohne-tote-todos.test.js existe |
| G29 | GESAMT-K4 §3 | Diagnose : « Zurück auf KV = sofortiger Rollback » est faux, et « ✓ KV » s'affiche pour une valeur absente ou `dual` | **ENCORE PRÉSENTE** | src/modules/diagnose/components/DiagnoseView.jsx:1296, :1304, :660-676 — voir §3 C3 |
| G30 | GESAMT-K4 §3 + E5 | l'auto-déconnexion désabonne le téléphone du push | CORRIGÉE-PROUVÉE | lib/abmeldeGrund.js, AuthGate.jsx:849-850 ; banc src/modules/notifications/__tests__/e5-push-sammeln-und-sw.test.js |
| G31 | GESAMT-K4 §3 | la règle des 25 min ne survit pas à un rechargement | CORRIGÉE-PROUVÉE | banc src/lib/__tests__/g31-sitzung-nach-neuladen.test.js |
| G32 | GESAMT-K4 §3 | le `spiegel:*` reste après un départ subi | CORRIGÉE-PROUVÉE | banc src/__tests__/audit-business-0911/g32-spiegel-beim-erlittenen-abgang.test.js |
| G33 | GESAMT-K4 §3 | `rechte.js` tire `geteilt` devant le formulaire de connexion | CORRIGÉE-PROUVÉE (découpage) | vite.config.js:79-83 (start = $initial + rechte.js) ; banc src/__tests__/k4-chunk-plan.test.js ; les temps ne sont pas mesurables ici |
| G34 | GESAMT-K4 §3 | coque statique de 1,4 Mo gz, `geteilt` mélangé | CORRIGÉE-PROUVÉE (découpage) | 6 groupes (geteilt-spaet, vendor-start, stil) ; même banc k4-chunk-plan ; temps de 390 px non mesurés |
| G35, G36 | GESAMT-K4 §3 | plan hors ligne et rejeu du plan | DOMAINE plan | — |
| G37 | GESAMT-K4 §3 | la taille de police téléphone n'a aucun effet | CORRIGÉE-PROUVÉE | banc src/lib/__tests__/k4-mobile-schrift-telefonstufe.test.js |
| G38, G39, G41–G44 | GESAMT-K4 §3 | invite, Lesematrix MA, Schreibmatrix, DQ, identité, funktionen | DOMAINE serveur | — |
| G40 | GESAMT-K4 §3 | l'Einsatzleitung lit le Lohn en entier | REJETÉE / VOULUE | décision du propriétaire Q23 (02.09), GESAMT-K4 §6 n°17 |
| G45 | GESAMT-K4 §3 | la vague de chargement du MA est trop longue | CORRIGÉE-PROUVÉE (part eigen) | supabase.js:290 `eigenVieleLesen` + eigenVorab ; banc src/__tests__/aud-d20-g5-003-eigen-vorab.test.js ; temps non mesurables ici |

### 1b. GESAMT-K4 §4 et §6a, constats moyens et petits qui touchent le transverse

| réf | source | résumé 1 ligne | état 32i | preuve |
|---|---|---|---|---|
| 31 #4 | GESAMT §4.5 | `verlaufNachholen` n'est jamais appelé | CORRIGÉE-PROUVÉE | lib/verlauf.js:1336-1349 (online + après écriture) ; banc src/__tests__/l-revue-d-1111/verlauf-file-rejeu.test.js |
| 31 #6 | GESAMT §4.4 | l'écran « Neues Passwort » répond « E-Mail oder Passwort falsch. » | **ENCORE PRÉSENTE** (même famille que P100-11, ce site n'y est pas nommé) | src/AuthGate.jsx:977 → lib/sessionMeldungen.js:87 — voir §3 C4 |
| 31 #7 | GESAMT §4.4 | aucun message pour un lien d'invitation expiré | CORRIGÉE-SANS-BANC (vu) | AuthGate.jsx:319-320 (`otp_expired` → « Dieser Link ist abgelaufen … ») |
| 31 #10 | GESAMT §4.4 | message faux pour un compte désactivé | NON VÉRIFIABLE ICI | dépend de la réponse Auth (profiles.aktiv / ban) ; un `user_banned` donne aujourd'hui « E-Mail oder Passwort falsch. » (sessionMeldungen.js), à voir côté serveur |
| 35 #6 | GESAMT §4.5 | disque plein : la file ne vit qu'en mémoire, mais le bandeau dit « nichts geht verloren » | **ENCORE PRÉSENTE** | src/components/OfflineLeiste.jsx:405 ignore `nurImSpeicher` (storage.js:1431) — voir §3 C5 |
| 35 #8 | GESAMT §4.5 | les chunks paresseux ne sont pas préchargés dans le SW | CORRIGÉE-SANS-BANC (partiel) | public/sw.js:39 BUILD_ASSETS (ma-vorrat), AUD-D20-G5-004 ; pas éprouvé ici |
| 37 #5 | GESAMT §4.4 | la seule limite d'erreur affiche le texte JS brut | **ENCORE PRÉSENTE** (texte brut) ; la partie « remplace toute l'app » est corrigée (limite par écran) | src/components/FaulerBildschirm.jsx:150 — voir §3 C6 |
| 25 #8 / 34 #9 | GESAMT §4.4 | l'assistant cite des manuels en français | **ENCORE PRÉSENTE** | lib/assistent/handbuchIndex.js:15-16 (17 « Notice d'utilisation » en FR) ; mesuré : « Wie finde ich eine Rechnung? » → « Abschnitt „E. Du justificatif de prestation à la facture“ » — voir §3 C7 |
| 30 #7 | GESAMT §4.6 / §6 n°8 | Werksreset en haut de la Diagnose, sans verrou d'environnement, texte « Test-Eingaben » | ENCORE PRÉSENTE (décision n°8 ouverte) | DiagnoseView.jsx:1129-1131 ; aucun verrou prod — décision du propriétaire, pas une faute à corriger seul |
| 30 #9 | GESAMT §4.2 | chunk Diagnose de 4,2 Mo avec le JSON du Prüfstand | CORRIGÉE-SANS-BANC | modules/diagnose/registerLaden.js:33-34 (import à la demande) |
| 32 #7 | GESAMT §4.2 | `app:demoglobal` lu à part au démarrage | CORRIGÉE-SANS-BANC | lib/ladeplan.js:276 ; versionsTout.js:34 |
| 33 #6 | GESAMT §4.1 / §6 n°25 | rechargement après un déploiement | REJETÉE / VOULUE | décisions 06.09 / 14.10 (rappelées dans E5 CIRCUIT.md §4 « Nouvelle version ») |
| 38 #10 (§6a) | GESAMT §6a | KI-Assistent : `ansicht.assistent` à vérifier aussi côté serveur | CORRIGÉE (serveur) / DOMAINE serveur | supabase/functions/assistent-ki/index.ts vérifie `ansicht.assistent` |
| 40 #3 | GESAMT §4.6 | le Saat-Panel `?saat=1` écrit des données P- en prod | DOMAINE plan | einsatzsteuerung/components/SaatPanel.jsx |
| 37 #4, 29 #*, 26 F*, 21 F*, 22 #*, 23–25, 27, 39 | GESAMT §4 | cloches, todos, documents, statistiques, projets, qualité des données | DOMAINE komm / statistik / projekte / serveur | — |

### 1c. BUSINESS-AUDIT-20261104-E3 … E9

| réf | source | résumé 1 ligne | état 32i | preuve |
|---|---|---|---|---|
| AUD-BACK-G6-013/006, AUD-D10-306, AUD-D12-006 | E3 README | CHECK, véhicules, cloches Unterkunft, scripts staging | DOMAINE serveur | SQL non exécuté |
| AUD-BACK-G6-020/019/036/022, NEU-SRV-01 | E4 README | index, `am` borné, triggers, liste blanche app_config, realtime | DOMAINE serveur | — |
| E5 4a | E5 CIRCUIT §3 | la cloche lue 72 fois au démarrage | DOMAINE komm (notifications) | banc e5-glocke-start-hoechstens-zwei-lesungen (non joué) |
| E5 4b | E5 §3 | LN manquants : Heute ≠ Anträge | DOMAINE ln | — |
| E5 G30 | E5 §3 | push désabonné après inactivité | CORRIGÉE-PROUVÉE | voir G30 |
| E5 réabonnement / spam / son / lien profond | E5 §3 | push.js, push-dispatch, sw.js, maZiel | CORRIGÉE-PROUVÉE | bancs push-kette-karte-und-spiegel.test.js, e5-ma-aenderung-und-tieflink.test.js (verts) |
| E5 iPhone / manifest / mise à jour / pull-to-refresh / flash | E5 §3-4 | partie pwa (transverse) | CORRIGÉE-PROUVÉE | banc src/modules/pwa/__tests__/e5-app-komplett.test.js (vert) |
| E5 §5.1-2 | E5 §5 | cloches MA : Dokument, Unterweisung, LN zur Unterschrift | DOMAINE serveur (repris par E6) | E6 1-ma-fristen-glocken-trocken.sql |
| E5 §5.5 | E5 §5 | UnterkunftWaechter : clic mort | DOMAINE unterkunft | vu corrigé : UnterkunftWaechter.jsx:201 `ziel:{view:"unterkunft"}` |
| E5 §5.6 | E5 §5 | rouges w2-datenschicht et design.klassen-existieren | CORRIGÉE-PROUVÉE | les deux bancs sont verts sur 32i |
| E6 | E6 dokument-ma-setzen-analyse | le chemin MA réécrit tout `state:dokumente` (≈1 s, 2 Mo WAL) | DOMAINE serveur | analyse seule |
| E7, E8, E9 | status-schreiber / README | colonnes status sans CHECK ; correctifs d'écriture kraftstoff/notation/fahrgemeinschaft | DOMAINE serveur (+ flotte, komm) | — |

### 1d. REVUE-1111 et revue-1111

| réf | source | résumé 1 ligne | état 32i | preuve |
|---|---|---|---|---|
| R1, R2, R3, R5 | REVUE-1111/suche.md (a) | recherche : poursuite fantôme, aria-controls, Échap, défilement | CORRIGÉE-PROUVÉE | src/modules/suche/__tests__/rev-suche-1111.test.jsx, src/modules/ma-suche/__tests__/rev-suche-1111.test.jsx (verts) |
| P010-5 | suche.md (c) | titre « urlaub » dans MaSearch | CORRIGÉE (rev-components f5293b0f01) | cité par la revue |
| P082-3 | suche.md (c) | la recherche montre les Anträge des autres à tous les profils | CORRIGÉE-PROUVÉE derrière un interrupteur AUS | lib/globalSuche.js:31-38, :143-144 ; banc src/__tests__/parcours-082-1111/suche-zeigt-fremde-antraege.test.js (vert) ; la bascule est au propriétaire |
| P062-1 … P092-3, D1–D9, P002-4, n°15 | REVUE-1111/22-ln.md | corrections ln | DOMAINE ln | — |
| P032-1…5 | 22-ln.md (passation) | LN accepté qui reste « Prüfen », double tap, etc. | DOMAINE ln | — |
| 22-ln (c)1 = P062-4 | 22-ln.md (c) | hors ligne, chaque GET est rejoué 3 fois (supabase.js) | CORRIGÉE-PROUVÉE | supabase.js:60 `ohneReprisesHorsLigne` (046-7) ; banc src/__tests__/l-supakv-1111/p062-4-hors-ligne-lecture-sans-reprise.test.js (vert) |
| 22-ln (c)2 | 22-ln.md (c) | bouton « digital erfasst » à garder derrière `lnMaDigitalErlaubt` (Plan.jsx, App.jsx:21081) | DOMAINE plan / ln | — |
| H1 = F30 | bestaetigung-hors-perimetre | le renommage oublie `state:warueck` | DOMAINE serveur | migration 20261111310000 |
| H2 | bestaetigung | `lib/schichtSpeicher.js` ignore les magasins en tableau | DOMAINE plan | — |
| H3 | bestaetigung | App.jsx:20705 `antworte` avale l'échec | DOMAINE plan (écran bestaetigung dans App.jsx) | — |
| H4 | bestaetigung | rouge buecher.test.js (Wirtschaftsbuch) | DOMAINE projekte/dokumentation | oracle tranché dans rev-statistik (175 885,22 €) |
| H5 w2-datenschicht | bestaetigung | carte echtzeitKarte.js périmée | CORRIGÉE-PROUVÉE | src/__tests__/w2-datenschicht.test.js vert sur 32i |
| H5 s1-waechter, hotfix-0611 | bestaetigung | cloches serveur, garde de confirmation | DOMAINE serveur / plan | — |
| P018-1, n°14-16, 088-1 | dokumentation-hors-perimetre / RAPPORT | Chronik, « 1 Tagen », point décimal, ZIP, hors ligne | DOMAINE lohn/paie (dokumentation) | — |
| fuhrpark H1 | REVUE-1111/fuhrpark.md | App.jsx:6310 « läuft in 1 Tagen ab » | ENCORE PRÉSENTE — CONNUE (REVUE-1111/fuhrpark.md H1) | App.jsx:6310, texte inchangé ; domaine flotte, ligne dans la coque |
| fuhrpark H2 | fuhrpark.md | todo/logic.js:367 « in 1 Tagen » | DOMAINE komm | — |
| fuhrpark H3 | fuhrpark.md | `lib/rechteKatalog.js:105` : la valeur par défaut n'inclut pas chefin | ENCORE PRÉSENTE — CONNUE (fuhrpark.md H3) | rechteKatalog.js:105 `["master","fuhrpark"]` ; à poser APRÈS la migration 20261111308000 (pose non vérifiable ici) |
| H1–H4 | REVUE-1111/ma-einreichen.md | Antrag, Thema, plafond du Vorschuss | DOMAINE verwaltung/anträge | — |
| P007-*, F24, R1-R3, X3, N1 | REVUE-1111/rev-mateam.md | Team MA | DOMAINE komm | (c)4 App.jsx:21419 « sieht es sofort » : DOMAINE komm / lot C |
| P018-D1, C1 | REVUE-1111/rev-statistik.md | MonatView ne montre pas les Schichten non konstatiert ; Erlös négatif | DOMAINE statistik ; C1 REJETÉE/VOULUE | rev-statistik « Décisions tranchées » n°2 |
| H1 | revue-1111/assistent-hors-perimetre.md | un Auftrag resté « Offen » propose encore « Ja, ausführen » | ENCORE PRÉSENTE — CONNUE (assistent-hors-perimetre H1 ; bus « F19 part écran » vers M1.c-divers1) | modules/assistent/components/AuftraegeListe.jsx:77 inchangé ; `verwaisteLaeufeSchliessen` (lib/assistent/auftragLauf.js:124) n'a aucun appelant dans l'app |
| D1, D2, Revue 1, Revue 2 | revue-1111/assistent-tranche.md | micro, dates de-DE, reformulation IA | REJETÉE / VOULUE | assistent-tranche.md (tranché) |
| D1–D4, ⑤, H3 | revue-1111/durchfuehrung-tranche.md | décisions sur la Durchführung | DOMAINE plan ; décisions REJETÉE/VOULUE (D1, D3, ⑤) | durchfuehrung-tranche.md |

### 1e. PREUVES-1111

| réf | source | résumé 1 ligne | état 32i | preuve |
|---|---|---|---|---|
| S-INDEX-01/03/04/26, R-1, R-2, S-PAIE-03 | REQUETES-1111 §5-6 | index et policies | DOMAINE serveur | — |
| S-INDEX-06 | REQUETES §4 | lib/backup.js `sammleBackup` : lectures N+1 en série | ENCORE PRÉSENTE — CONNUE (PREUVES S-INDEX-06) | aucune marque de correction dans le code |
| S-INDEX-07, -11 | REQUETES §4 | App.jsx : 1 RPC par semaine d'archive, 1 retrait par avis | CORRIGÉE-PROUVÉE | App.jsx:9007, :9056 `zurueckziehenAlle` ; banc src/__tests__/u-app2-1111/s-index-07-11-lectures-groupees.test.js |
| S-INDEX-08 | REQUETES §4 | filet de 120 s : 1 RPC par semaine | CORRIGÉE-PROUVÉE | banc src/__tests__/u-app2-3-1111/s-index-08-filet-wochenlesen-werfen.test.js |
| S-INDEX-13 | REQUETES §4 | supabase.js lit toute la valeur pour connaître la version | CORRIGÉE-PROUVÉE | banc src/__tests__/l-supakv-1111/s-index-13-version-ohne-wert.test.js |
| S-INDEX-14 | REQUETES §4 | fileindex.js lit tous les binaires | CORRIGÉE-PROUVÉE | banc src/__tests__/l-revue-b-1111/fileindex-kaskade-lesung-gefallen.test.js |
| S-INDEX-16 | REQUETES §4 | backup.js lit toutes les valeurs des morceaux de photo | CORRIGÉE-PROUVÉE | bancs src/__tests__/l-supakv-1111/s-index-16-*.test.js |
| S-INDEX-18 | REQUETES §4 | Diagnose lit toute la table `divergenz_marken` | CORRIGÉE-SANS-BANC | DiagnoseView.jsx:429-431 (ouvertes seulement, limit 200) |
| S-INDEX-19 | REQUETES §4 | lib/verlauf.js lit toutes les tranches de l'archive pour une somme | ENCORE PRÉSENTE — CONNUE (PREUVES S-INDEX-19) | aucune marque de correction dans le code |
| S-INDEX-20 | REQUETES §4 | repli `like` de supabase.js:339, :721 lent sous la RLS | ENCORE PRÉSENTE — CONNUE (PREUVES S-INDEX-20) | toujours présent (repli seulement) |
| S-INDEX-05, -09, -10, -12, -15, -17, -21–25 | REQUETES §4 | notifications, dokumentation, kraftstoff, statistik, rechte, chat, ln | DOMAINE komm / projekte / flotte / statistik / verwaltung | — |
| MATRICE-RLS-1111 | PREUVES | matrice des droits mesurée | DOMAINE serveur | — |

## 2. Compte par état (lignes des tables ; une ligne peut regrouper plusieurs réfs, et certaines lignes portent deux états)

| état | nombre |
|---|---|
| CORRIGÉE-PROUVÉE | 29 lignes (dont 2 « partielles » : G11 partie menu, G17 dialogue ; décisions de fond à part) |
| CORRIGÉE-SANS-BANC | 5 (+ 38#10 compté côté serveur) |
| ENCORE PRÉSENTE, non connue (candidates §3) | 7 : G13 (décision n°7 ouverte), G21, G29, 31#6, 35#6, 37#5, 25#8/34#9 |
| ENCORE PRÉSENTE, décision ouverte (sans candidate) | 1 : 30#7 Werksreset (décision n°8) |
| ENCORE PRÉSENTE — CONNUE | 6 : fuhrpark H1, fuhrpark H3, assistent H1/F19, S-INDEX-06, -19, -20 |
| REJETÉE / VOULUE | 3 lignes en propre (G40, 33#6, assistent-tranche), + décisions dans rev-statistik C1 et durchfuehrung D1/D3/⑤ |
| NON VÉRIFIABLE ICI | 5 : G1, G2, G4, G12, 31#10 |
| DOMAINE <x> | 41 lignes (serveur, ln, plan, komm, statistik, projekte, verwaltung, flotte, lohn) |

## 3. CANDIDATES FAUTES (encore présentes, non connues)

### C1 — G13 : la Globale Demo écrit dans les vraies tables du plan · MAJEURE (décision n°7 de GESAMT-K4 §6 ouverte)
- Fichier : `src/data/repositories/planung.js:94-106`
  ```js
  export function planungBackend() {
    if (DEMO) return "kv"; // démo : toujours l'implémentation mémoire actuelle
    ...
    if (BACKENDS.includes(appConfigFlag)) return appConfigFlag;
    return TEAM_STANDARD;   // "tables"
  ```
  `istGlobalDemo()` (storage.js:229) n'est pas lu. Le bouton de la Diagnose promet pourtant : « Alle Benutzer arbeiten dann in einer Kopie — nichts zählt im echten Betrieb. » (DiagnoseView.jsx:1011).
- Cause : la démo globale ne sépare que les clés KV (`demo:`). Le plan, en mode équipe, reste sur `tables`, donc il écrit et lit `plan_woche_schreiben` / `plan_wochen_lesen` dans les vraies tables.
- Scénario (vitest, jsdom) : poser `window.storage` (mode équipe), puis `setGlobalDemo(true)` et `localStorage` vide → `planungBackend()` rend `"tables"`. Attendu : `"kv"`.
- Note : le propriétaire doit d'abord choisir l'option (a, b ou c). Le test ne vaut que pour l'option a.

### C2 — G21 : l'Audit-Mappe promet de transmettre Umfang et Lücken au Nachweis-Paket · MAJEURE (texte faux) / MINEURE si l'on corrige seulement la phrase
- Fichier : `src/modules/audit/components/AuditMappe.jsx:520-523`
  ```jsx
  <p className="amp-satz">{tt("Das Nachweis-Paket entsteht im Datencenter. Die Mappe übergibt ihren Umfang und ihre Lücken, ohne einen Teil davon zu verschweigen.")}</p>
  ... onClick={() => onGehZu("datencenter")}>{tt("Zum Datencenter")}</button>
  ```
  `DatencenterNachweisPaket.jsx:28` ne prend que `{weeks, drole, akteur, einstellungen}`. Il repart de zéro (Kasten et période choisis à la main) et télécharge seulement du JSON (`nachweisPaketHerunterladen`, :52). `nachweisPaketPdfHerunterladen` existe dans lib/dokument/geraet.js:298, mais seul `projekte/AkteAnsicht.jsx` l'appelle.
- Cause : la remise promise par l'écran n'existe pas, et la Mappe ne peut être ni exportée ni imprimée.
- Scénario : afficher `<AuditMappe onGehZu={spy}/>` avec une Mappe chargée et cliquer sur « Zum Datencenter ». Aujourd'hui `spy` reçoit `("datencenter")` et rien d'autre. Attendu : un second argument qui porte `umfang` et `luecken`, ou bien la phrase « übergibt ihren Umfang » n'apparaît plus. Variante pure : `expect(src AuditMappe).not.toMatch(/übergibt ihren Umfang/)` tant qu'aucun argument n'est transmis.

### C3 — G29 : le sélecteur de lecture de la Diagnose ment sur l'état et sur le retour en arrière · MAJEURE
- Fichier : `src/modules/diagnose/components/DiagnoseView.jsx:1296` et `:1304`
  ```jsx
  onClick={() => rfSetzen(d, "kv")}>{(rfMap[d] || "kv") !== "tables" ? "✓ " : ""}{tt("KV")}</button>
  ...
  {tt("Gilt für das GANZE Team beim nächsten Laden (max. 5 Min). Zurück auf KV = sofortiger Rollback.")}
  ```
  `rfSetzen` (:660-676) bloque seulement « tables » quand la donnée est périmée. Il ne bloque jamais « kv » quand `<domaine>:kv = "aus"`, alors que `kvAus()` (data/backendFlag.js:156-158) arrête la copie KV.
- Cause : (1) Pour `planung`, une valeur absente veut dire `tables` (planung.js:92 `TEAM_STANDARD = "tables"`, :105). L'écran affiche pourtant « ✓ KV ». Même chose pour `dual`. (2) Si `notifications:kv = aus`, revenir sur KV fait lire une copie figée, pas un retour en arrière immédiat.
- Scénario : avec `rfMap = { }` (planung absent), le bouton KV de la ligne `planung` affiche « ✓ KV » alors que `planungBackend()` rend `"tables"` en mode équipe. Attendu : afficher l'état réel (« ✓ Tables (Standard) »). Second cas : `rfMap = { notifications: "tables", "notifications:kv": "aus" }`, puis `rfSetzen("notifications","kv")` appelle `setzeReadFrom`. Attendu : un refus, ou un avertissement « KV-Kopie ist aus ». Pour un test minimal, extraire `rfWirksam(d, map)` en fonction pure.

### C4 — 31 #6 : l'écran « Neues Passwort » (invitation ou réinitialisation) dit « E-Mail oder Passwort falsch. » · MAJEURE
- Fichier : `src/AuthGate.jsx:976-977`
  ```js
  const { error } = await supabase.auth.updateUser({ password: np });
  if (error) { setBusy(false); setErr(anmeldeFehlerText(error)); return; }
  ```
  `anmeldeFehlerText` (lib/sessionMeldungen.js:47-87) sert à la connexion. Son repli final est « E-Mail oder Passwort falsch. ».
- Mesuré avec `node` : `anmeldeFehlerText({status:422, code:"same_password", …})`, `{code:"weak_password"}` et `{status:401, code:"session_not_found"}` donnent tous « E-Mail oder Passwort falsch. ».
- Cause : la bonne fonction existe déjà, `passwortFehlerText` (lib/kontenFehler.js:162, banc l-revue-b-1111/p100-11). Elle n'est branchée que pour App.jsx:3606 (P100-11). Le jumeau d'AuthGate, utilisé par toute personne invitée, n'est pas nommé dans P100-11.
- Scénario : test sur la source, ou `setNewPassword` simulé. `passwortFehlerText({code:"weak_password"})` doit rendre « Das Passwort ist zu schwach. », et AuthGate.jsx doit l'appeler dans `setNewPassword`. Aujourd'hui la personne invitée lit « E-Mail oder Passwort falsch. » alors qu'elle n'a saisi aucune adresse.

### C5 — 35 #6 : disque plein, le bandeau promet « nichts geht verloren » · MAJEURE
- Fichier : `src/components/OfflineLeiste.jsx:405`
  ```jsx
  ? `${autoOffen} ${...} — ${tt("nichts geht verloren, sie werden automatisch gesendet.")}`
  ```
  `ausstehendeSchreibungen()` (lib/storage.js:1420-1432) renvoie pourtant `nurImSpeicher: true` quand la file n'a pas pu aller sur le disque (quota). Seule la Diagnose le lit (SystemLupe.jsx:228, :260). OfflineLeiste ne lit jamais ce champ.
- Cause : quand la file n'existe qu'en mémoire, un rechargement l'efface, mais le bandeau du Mitarbeiter promet le contraire.
- Scénario (vitest, mock de `../lib/storage.js`) : `ausstehendeSchreibungen` renvoie `[{key:"state:x", grund:"netz", nurImSpeicher:true}]`, `navigator.onLine=false`, puis on affiche `<OfflineLeiste/>`. Aujourd'hui le texte contient « nichts geht verloren ». Attendu : il ne le contient pas et il avertit (« … nur im Speicher — nicht neu laden »).

### C6 — 37 #5 : la limite d'erreur affiche le texte JS brut · MINEURE
- Fichier : `src/components/FaulerBildschirm.jsx:148-150`
  ```jsx
  {veraltet ? tt(...) : String((fehler && fehler.message) || fehler)}
  ```
- Cause : pour une erreur qui n'est pas un chunk, la personne lit par exemple « Cannot read properties of undefined (reading 'map') ». `fehlerKlartext` existe : mesuré, il rend « Ein interner Fehler ist aufgetreten — bitte die Seite neu laden. … ».
- Scénario : afficher `<FaulerBildschirm>` (ou `faul(...)`) autour d'un enfant qui lance `new TypeError("Cannot read properties of undefined (reading 'map')")`. Aujourd'hui ce texte anglais s'affiche. Attendu : `fehlerKlartext(e)` s'affiche, et l'original part en console.

### C7 — 25 #8 / 34 #9 : l'assistant cite des sections de manuels en français dans une interface 100 % allemande · MINEURE
- Fichier : `src/lib/assistent/handbuchIndex.js:15-16`. Le fichier est produit par scripts/assistent/handbuch-index-bauen.mjs. Il contient 17 manuels « Notice d'utilisation », ou « Notice générale » pour guide-general, avec des titres de sections en français. `handbuch.js:245` (`handbuchSaetze`) les cite tels quels.
- Mesuré avec `node` : `handbuchSaetze(handbuchSuche("Wie finde ich eine Rechnung?"), …)` rend « Allgemeine Einfuehrung, Abschnitt „E. Du justificatif de prestation à la facture“ (Stand 09.08.2026). » Pour « Fahrzeug Rechnung », on obtient « Fuhrpark, Abschnitt „Affectation d'un véhicule“ ».
- Cause : la décision du 26.10 (src/i18n.js : « LA MAISON NE PARLE PLUS QU'ALLEMAND ») n'a pas touché l'index. Il existe des manuels allemands équivalents (« Unterweisung … »).
- Scénario : `handbuchSuche("Wie finde ich eine Rechnung?")` → pour chaque résultat, `titel` ne doit contenir aucun mot français (`/\b(du|de|la|le|des|à|d')\b/`). Autre option : écarter de `HANDBUECHER` les manuels dont `titel` commence par « Notice ». Aujourd'hui le test est rouge.

## 4. Inventaire 32d : rouges et fautes connues qui touchent le transverse (À NE PAS REFAIRE)

Réf : `docs/inventaire-zero/32d-banc-entier.md`. État relu sur 32i en jouant les fichiers.

| réf (inventaire 32d) | fichier banc | ce qui touche le transverse | état sur 32i |
|---|---|---|---|
| tranche 2 · praefixliste | src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js | **diagnose** : clés `kf-ordnung`, `team:entwurf` hors ERLAUBTE_PREFIXE | VERT sur 32i (corrigé depuis 32d) |
| tranche 3 · audit-knopf-ohne-grund (S38) | src/__tests__/audit-knopf-ohne-grund.test.js | règle UI transverse (bouton qui refuse sans dire pourquoi) ; les fautes sont dans des domaines | ROUGE (CONNUE) : 3 boutons, KraftstoffBuchhaltung.jsx:52, Wochenprognose.jsx:97, MaterialMiete.jsx:204 |
| tranche 2 · agenten-datumfeld | src/__tests__/agenten-datumfeld.test.jsx | règle `components/DatumFeld.jsx` (aucun `<input type="date">` nu) ; faute dans KraftstoffBuchhaltung.jsx:50-51 | ROUGE (CONNUE, inventaire 32d), domaine flotte |
| tranche 4 · wortlaut-477-notifikationen ⑦ | src/lib/__tests__/wortlaut-477-notifikationen.test.js | lecteurs et compteur de cloches (lib) chez l'Administrator | ROUGE (CONNUE) : « expected length 4 but got 2 » ; domaine komm/notifications |
| tranche 1 · wortlaut-459 select natif | src/__tests__/wortlaut-459-keine-nativen-listen.test.js | règle UI (aucun select natif) ; faute dans UnterkunftBuchhaltung.jsx | ROUGE (CONNUE), domaine unterkunft |
| tranche 2 · n340 collisions, tranche 3 · lauf4/heritage, tranche 1 · sceaux-morts | outillage LAUF 4 / porte de commit | outillage, pas de code de l'app | ROUGES (CONNUS), hors app |
| tranche 3 · v10.loi ③c | src/__tests__/v10.loi.test.js | artefact WORTLAUT-ABDECKUNG | vert (refabriqué au 32d, et encore en 32i) |
| tranche 4 · lot-c eigen-lesen-schnell, lot-f eigen-viele | PGlite, seuils de temps | lectures « eigen » (serveur) | ROUGES de seuil (CONNUS), serveur |
| tranche 4 · sim5-t6u cascade | src/modules/verwaltung/__tests__/… | aucun | ROUGE (CONNU), domaine verwaltung |

Autres connues du lot, transverses, à ne pas refaire : fuhrpark H1 (App.jsx:6310 « in 1 Tagen »), fuhrpark H3 (rechteKatalog.js:105, à poser après la migration 20261111308000), assistent H1 / F19 part écran (AuftraegeListe.jsx:77), PREUVES S-INDEX-06 (backup.js), S-INDEX-19 (verlauf.js), S-INDEX-20 (supabase.js `like`).

---

# Annexe G — Inventaire neuf — dokument, assistent, smart, audit, diagnose

## Audit NEUF — dokument / assistent / smart / audit / diagnose (32i, c15b37dde7)

Lecture seule. Rien n'a été modifié dans le dépôt. Les preuves ont été exécutées avec node et vitest (TZ=UTC et TZ=Europe/Berlin). Le banc de preuve se trouve dans le scratchpad, sous `neuf/t/a.test.js` : il donne **4 rouges sur 4** dans les deux fuseaux.
Périmètre : 199 fichiers sources (hors `__tests__`) et 6 809 fichiers de test indexés pour la couverture.

## 1. Écritures du lot : qui écrit, qui garde, cas d'erreur

| fichier | écriture | garde client | le serveur doit-il garder ? | erreurs gérées | bancs |
|---|---|---|---|---|---|
| lib/dokument/ablage.js | `sSet("state:dokumente")` via `seriellesRepository` | `torWache("dateien")` + droits par geste (VERSAND_BEREICH « dokument-senden ») | oui : clé app_state partagée → DOMAINE serveur (RLS app_state / portes RPC) | collision CAS (storage.sSet), file hors ligne (`ausstehendeSchreibungen`), double clic : `dokument.ablage-wache-doublon`, `b1b-ablage-sechs-defekte` | 102 |
| lib/dokument/kontrolleErfassenTuer.js | via `schreibe` (state:dokumente) | `kontrolleErfassenWache` : « dateien » OU « qm_freigabe ». **Sans profil = passe** (même règle que torWache, documentée) | oui | figé / unterwegs / signé → refus | **NON COUVERT direct** (seulement par `l-revue-b-kontrolle-erfassen-nach-dem-versand` via ablage) |
| lib/dokument/einDokument.js | RPC `dokument_lesen`, `dokument_kette_lesen` (lecture) | — | la RPC juge (`quelle: "verweigert"` → repli par `kettenDerIdsLesen`) | `error` → throw ; 42501 → passe par « verweigert » | 3 |
| lib/dokument/versionenArchiv.js | RPC `dokument_version_archivieren` (écriture serveur), `dokumente_versionen_lesen` | aucune côté client (« la porte juge elle-même ») | **oui, entièrement** | throw → `{ok:false, grund:"porte"}` + trace `archivFehlerSpur` (cas 42501 de Staging, r3638) ; lecture en panne → `gelesen:false` | 6 |
| lib/dokument/maKatalogSeit.js | RPC `dokumente_*_koepfe_*`, `dokumente_ketten_*` (lecture) | — | oui | 404/PGRST202/42883 → retombe sur la lecture complète ; changement de compte → mémoire jetée | **NON COUVERT direct** |
| lib/dokument/planFolger.js, zeitraumKette.js, unterschriftNachpruefen.js | localStorage (ce que l'appareil retient) | — | non (appareil) | try/catch partout | 30 / 4 / 2 |
| lib/audit/nichtkonformitaeten.js | `sSet("state:nichtkonformitaeten")` | `torWache("nichtkonformitaet")` + `NK_BEREICH` | oui | double clic : un « jumeau » = refus `schon_erfasst` ou complément idempotent ; collision CAS (storage) | 32 |
| modules/audit/nachfassenRepository.js | `sSet("state:nachfassen")` | `torWache("nachfassen")` | oui | double clic : `aud-gate-sweep-nachfassen-doppelklick` | 6 |
| modules/smart/dossierRepository.js | `sSet("state:dossiers")` | `torWache("dossier")` + `istProfil(rolle)` ; `abgleichen` saute sans trace | oui | deux onglets : `d1-aufschieben-zwei-tabs…` | 4 |
| modules/smart/bilanzRepository.js | `sSet("state:smart-bilanz")` | **seulement** `rechtOderStandard("sonder.josan_bilanz", rolle)`, où `rolle` est un PARAMÈTRE donné par l'appelant (pas de torWache) | **oui**, le client ne prouve rien | `schon_da` (idempotent par semaine) | 2 |
| modules/smart/woerterbuchRepository.js | `sSet("state:woerterbuch")` | `istAdmin(rolle)`, `rolle` passé en paramètre (pas de torWache) | **oui** | — | 2 |
| lib/assistent/planTuer.js, planZurueck.js | `h.updateWeek` (plan, App) | `darf` (porte de qualification) obligatoire + garde de mois clos `ersterGesperrterMonat` + « Verstanden als… / ja » | DOMAINE plan / serveur | `ohne_tuer`, `nicht_gelesen`, `monat_geschlossen` | 8 / 6 |
| lib/assistent/auftraege.js, dauerauftraege.js, rueckmeldung.js, veille.js, gedaechtnis.js ; lib/smart/aufschub.js ; modules/assistent/stimme.js | localStorage de l'appareil | — | non | une lecture impossible n'est PAS une liste vide (`null` → pas d'écriture) | 8/2/1/2/**0**/3/8 |
| modules/diagnose/DiagnoseView.jsx | RPC `app_speicher_statistik`, select `divergenz_marken` (lecture) | vue réservée à l'administrateur ; QM en lecture seule (App.jsx `darfZugaengeLesen`) | oui (RLS) | `error` → « fehler » / `null` = « non mesuré » | 9 |
| modules/diagnose/errorLog.js, sammler.js | localStorage | — | non | try/catch | 10 / 18 |

Hors ligne : tout ce qui passe par `sSet` hérite de la file et du CAS de `lib/storage.js` (DOMAINE transverse storage, pas rejugé ici).

## 2. Calculs : dates, nombres, vide/null — ce qui a été vérifié

- Dates « jour de Berlin » : `bilanz.js`, `bilanzWoche.js` (montagVon/wocheVon par `berlinTag`/`berlinTagPlus`), `kennzahlen.tageZwischen` (`berlinTageDiff`), `audit/quellen.js`, `nichtkonformitaeten.js:441`, `fachfragen.nkTag`, `zeitraumKette.tagVon` et `lesehilfe.relativesDatum` sont **corrects** dans les deux fuseaux.
- Accesseurs locaux (`isoDay`, `setDate`, midi local) : `abend.js`, `startTag.js`, `lageMitarbeiter.js`, `dauerauftraege.naechsterTermin`, `tagesvers.js`, `smart/lage.js`. C'est la règle de la maison (l'appareil est à Berlin) et ces fichiers ancrent à midi : ce n'est pas une faute.
- `suche.spanne`, `vorschlaege.tageVonBis`, `impakt.tageZwischen` : ancrés à 12:00Z ou 12:00 local, arrondi au plus proche. Pas de saut au changement d'heure.
- **Écart** : `kiFluss.js:107` envoie le jour UTC (F1).
- **Écart** : `dauerauftraege.faellig` compte `verpasst` en arrondissant au plus proche. Cette correction de S034-2 a créé une surestimation (F2).
- Texte et nombres : `zahlen.zahl` (null et vide donnent `null`, pas 0). `kennzahlen.mass` : pour 0 cas, moyenne et médiane valent `null`. Les tests à blanc (null, `{}`, `""`) n'ont fait sortir que des déstructurations d'objets d'options à `null`. Les appelants passent toujours un objet, donc ce ne sont pas des fautes.
- KW : `faktenraum.kwSpanne` rend la KW 1 de l'année suivante pour une KW 53 qui n'existe pas, mais l'appelant passe d'abord par `kwGibtEs`. `fachfragen.seiteAus`, lui, ne vérifie pas (F4).
- Lecture de date dans une phrase : `lesehilfe.datumAus` prend la PREMIÈRE forme « n.n » de la phrase, et cette forme peut être une heure (F3).

## 3. Chemins sans banc direct (NON COUVERT) et risque

| fichier | risque |
|---|---|
| lib/dokument/kontrolleErfassenTuer.js | Écrit un document (la saisie de contrôle reprend la validation). Le refus de droit et les refus « figé / signé » ne sont testés qu'indirectement. Risque MOYEN. |
| lib/dokument/maKatalogSeit.js | Cache de têtes par compte. Un changement de compte et un `unveraendert` sans mémoire forcent une relecture. Risque MOYEN : une liste périmée resterait affichée. |
| lib/dokument/unterschriftUebernommen.js | Dit « signature non reprise ». Une lecture en échec rend `null` (silence voulu, « L6 sagt den Rest »). Risque FAIBLE à MOYEN. |
| lib/dokument/original/kontrolle.js | Remplissage de l'original. Couvert seulement par les bancs d'ensemble « wortlaut-451 » (indirect). FAIBLE. |
| lib/assistent/gedaechtnis.js | Historique et favoris de l'appareil. FAIBLE. |
| lib/assistent/fachsaetze.js, weltLeser.js | Mise en phrases et lecture du monde, indirectes. FAIBLE. |
| modules/audit/nachfassRegarde.js | `catch → setRegarde({})` : une lecture en panne s'affiche comme « personne n'a relancé ». La marque « déjà relancé » disparaît, et une seconde relance devient possible. Risque FAIBLE à MOYEN, **non prouvé** (il faut un rendu React avec un dépôt en panne). |
| modules/smart/speicher.js, RueckmeldungLeiste.jsx, StartIcon.jsx, index.js ×4, audit/hooks.js | Câblage. FAIBLE. |

Rôles gardés seulement par un paramètre (`bilanzRepository`, `woerterbuchRepository`) : il n'y a pas de banc qui appelle avec un rôle faux depuis une session réelle. La garde serveur des clés `state:smart-bilanz` et `state:woerterbuch` est classée DOMAINE serveur.

## 4. FAUTES PROUVÉES (4)

Vérifié pour chacune : pas de mention dans `git log origin/coord/bus-1111`, ni dans `docs/PREUVES-1111`, `docs/inventaire-zero` ou `docs/REVUE-1111`. Ce ne sont donc pas des fautes connues. F2 et F3 sont des **suites** de corrections BUGS-947 (S034-2 et S037-8).

### F1 — L'IA reçoit le jour UTC comme « heute » (MAJEURE)
- `src/modules/assistent/kiFluss.js:107`
  ```js
  .then(() => ki(q, { woerter: woerterDerWelt(w0), sprache, heute: (jetzt || new Date()).toISOString().slice(0, 10) }))
  ```
- Cause : `toISOString` donne la date UTC. Le serveur (`supabase/functions/assistent-ki/index.ts:182-189`) écrit « Heute ist <heute>. » et autorise le modèle à « résoudre heute/morgen avec la date donnée » (l.131).
- Entrée : `jetzt = 2026-11-11T23:30:00Z` (00:30 le 12.11 à Berlin), question « Plane X morgen ». **Obtenu** : `heute = "2026-11-11"`. **Attendu** : `"2026-11-12"`. C'est faux chaque nuit entre 00:00 et 01:00 (heure d'hiver) ou 02:00 (heure d'été), et « morgen » est alors réécrit sur le mauvais jour. Le « Verstanden als » montre la date, ce qui atténue le risque.
- Correction suggérée : `berlinTag(jetzt || new Date())` (lib/dates.js).

### F2 — `verpasst` compte une échéance qui n'est pas encore passée (MAJEURE)
- `src/lib/assistent/dauerauftraege.js:259-260`
  ```js
  const schritt = a.rhythmus && a.rhythmus.taeglich ? 86400000 : 7 * 86400000;
  const verpasst = Math.max(0, Math.round((nun.getTime() - faelligAb) / schritt));
  ```
- Cause : S034-2 a remplacé `floor` par `round` pour absorber les nuits de 23 h et 25 h. Mais `round` compte une période dès qu'on en a dépassé la moitié.
- Entrée : un ordre hebdomadaire dû le ven. 09.10.2026 à 15:00 (`naechster = 2026-10-09T13:00:00Z`), lu le mar. 13.10 à 15:30. **Obtenu** : `verpasst = 1`. **Attendu** : 0, puisque la prochaine échéance est le 16.10. Ordre quotidien dû le 09.10 à 15:00, lu le 10.10 à 03:00 : **obtenu** 1, attendu 0. `HeuteReiter.jsx:97` affiche « verpasst 1 ».
- Correction suggérée : `Math.floor((nun - faelligAb + 2*3600000) / schritt)` (une marge d'une à deux heures pour les bascules), ou bien avancer échéance par échéance avec `naechsterTermin`.

### F3 — Une heure placée avant la date devient la date (MAJEURE)
- `src/lib/assistent/lesehilfe.js` (`datumAus`, deuxième motif)
  ```js
  m = /\b(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?\b(?!\s*(?:uhr|h)\b)/.exec(n);
  if (m && gueltigerTag(...)) return {...};
  ```
- Cause : un seul `exec`, donc seule la PREMIÈRE forme « n.n » est jugée. S037-8 n'a écarté que le cas « … Uhr ».
- Entrée 1 : « Plane Testperson Eins von 7.10 bis 16.00 am 6.10. in Hamm als SA. » → **obtenu** `{tag:7, monat:10}` et `uhrzeit:null` par `grammatik.lesen`. C'est le mauvais jour, et l'horaire est perdu. **Attendu** : `{tag:6, monat:10}`.
- Entrée 2 : « … von 7.30 bis 16.00 am 6.10. … » → **obtenu** `null` (la date est perdue, l'assistant la redemande). **Attendu** : 6.10.
- Gravité : l'ordre « Plane » passe par « Verstanden als… » puis « ja ». Le mauvais jour est affiché, mais il est écrit au plan si la personne confirme. MAJEURE.

### F4 — « KW 53 » d'une année à 52 semaines est acceptée et compare la KW 1 suivante (MINEURE)
- `src/lib/assistent/fachfragen.js:107-113` (`seiteAus`)
  ```js
  if (nr < 1 || nr > 53) return null;
  const jan4 = new Date(jahr, 0, 4, 12); ... return { art: "kw", titel: `KW ${nr}/${jahr}`, von: isoDay(mo), bis: isoDay(so) };
  ```
- Cause : le même défaut que celui corrigé dans `faktenraum.kwSpanne` et `kwGibtEs` (S035), mais sans `kwGibtEs` ici.
- Entrée : `fachFrageStellen("Vergleiche die Stunden KW 53 2025 mit KW 1 2026", {drole:"chefin"}, {jetzt:"2026-11-11T10:00:00Z"})` → **obtenu** `parameter.a = "KW 53/2025"`, sur la plage 29.12.2025–04.01.2026, c'est-à-dire la KW 1/2026. L'assistant compare donc une semaine avec elle-même sous deux noms. **Attendu** : un refus ou une précision demandée (`fehlend: ["seiten"]`).

### Banc minimal (à placer dans `src/__tests__/audit-transverse-1111/neuf-dokument-smart.test.js`) — 4 rouges sur 32i
```js
import { describe, it, expect } from "vitest";
import { kiNachdenken } from "../../modules/assistent/kiFluss.js";
import { faellig, DAUER_STAND } from "../../lib/assistent/dauerauftraege.js";
import { datumAus } from "../../lib/assistent/lesehilfe.js";
import "../../lib/assistent/faktenraum.js";   // ordre d'import : cycle faktenraum ↔ fachfragen
import { fachFrageStellen } from "../../lib/assistent/fachfragen.js";

describe("audit neuf 11.11 — assistant", () => {
  it("F1 kiFluss : « heute » = jour de Berlin", async () => {
    let opt = null;
    await kiNachdenken({ ki: async (_q, o) => { opt = o; return null; }, q: "Plane X morgen", w0: {}, sprache: "de",
      jetzt: new Date("2026-11-11T23:30:00Z"), gross: false, zaehler: { current: 0 },
      setFaden() {}, setText() {}, setErgebnis() {}, setReiter() {}, stellen() {}, handbuchStatt: () => null });
    expect(opt.heute).toBe("2026-11-12");
  });
  it("F2 faellig : pas d'échéance manquée avant la suivante", () => {
    const a = (rhythmus) => ({ id: "d1", stand: DAUER_STAND.AKTIV, rhythmus, naechster: "2026-10-09T13:00:00.000Z", satz: "x" });
    expect(faellig([a({ wochentag: 4, uhrzeit: "15:00" })], new Date("2026-10-13T13:30:00Z"))[0].verpasst).toBe(0);
    expect(faellig([a({ taeglich: true, uhrzeit: "15:00" })], new Date("2026-10-10T01:00:00Z"))[0].verpasst).toBe(0);
  });
  it("F3 datumAus : l'heure avant la date n'est pas la date", () => {
    expect(datumAus("Plane Testperson Eins von 7.10 bis 16.00 am 6.10. in Hamm als SA.")).toMatchObject({ tag: 6, monat: 10 });
    expect(datumAus("Plane Testperson Eins von 7.30 bis 16.00 am 6.10. in Hamm als SA.")).toMatchObject({ tag: 6, monat: 10 });
  });
  it("F4 fachfragen : la KW 53 d'une année à 52 semaines n'est pas comparée", () => {
    const r = fachFrageStellen("Vergleiche die Stunden KW 53 2025 mit KW 1 2026", { drole: "chefin" }, { jetzt: "2026-11-11T10:00:00Z" });
    expect(r.parameter && r.parameter.a).not.toBe("KW 53/2025");
  });
});
```
Résultat mesuré sur 32i (copie avec chemins absolus, `neuf/t/a.test.js`), TZ=UTC et TZ=Europe/Berlin : **4 failed (4)**.
- F1 : `expected '2026-11-11' to be '2026-11-12'`
- F2 : `expected 1 to be +0`
- F3 : `expected { tag: 7, monat: 10 … } to match { tag: 6, monat: 10 }`
- F4 : `expected 'KW 53/2025' not to be 'KW 53/2025'`

## 5. Compte
- Fichiers inventoriés : 199. Avec au moins un banc direct : 183. NON COUVERT direct : 16 (section 3).
- Écritures persistantes : 7 clés app_state (dokumente, nichtkonformitaeten, nachfassen, dossiers, smart-bilanz, woerterbuch, plan via updateWeek) et 2 RPC d'écriture ou de lecture-jugée (dokument_version_archivieren ; dokument_lesen et dokument_kette_lesen). Environ 12 clés localStorage d'appareil.
- Fautes prouvées : 4 (3 MAJEURES, 1 MINEURE), toutes nouvelles. Risques non prouvés : 3 (nachfassRegarde lecture en panne → `{}` ; bilanz et woerterbuch gardés par un paramètre ; kontrolleErfassenTuer sans banc direct).

## Annexe — inventaire fichier par fichier
Colonnes : fichier | lignes | exports (5 premiers) | écritures détectées | bancs qui l'importent ou le lisent (nombre et exemple). L'écran est donné par le module (`modules/<x>/components`).

| fichier | lignes | exports | écritures | bancs |
|---|---|---|---|---|
| `lib/assistent/abend.js` | 126 | abendBericht, abendSaetze | — | 1 · ex. `lot-e-abend.test.js` |
| `lib/assistent/anomalien.js` | 160 | GRUND, MINDEST_PUNKTE, SCHWELLE, reiheMessen, anomalien (+1) | — | 1 · ex. `k-anomalien-une-serie-courte-ne-juge-pas.test.js` |
| `lib/assistent/assistCtx.js` | 188 | monatsMinutenVon, verfAmTagVon, zuverlaessigkeitImKontext, assistentCtx, assistentCtxFuer | — | 6 · ex. `v1-note-in-der-funktion.test.js` |
| `lib/assistent/auftraege.js` | 209 | AUFTRAEGE_KEY, AUFTRAEGE_MAX, STUFE, STUFEN, brauchtJa (+11) | setItem(AUFTRAEGE_KEY | 8 · ex. `f19-auftrag-offen-fuer-immer.test.js` |
| `lib/assistent/auftragAusSatz.js` | 64 | FEHLT_WORT, fehltWort, tuerNamen, auftragAusSatz | — | 2 · ex. `w455-c-heute-und-auftrag.test.js` |
| `lib/assistent/auftragKatalog.js` | 281 | TUER, TUEREN_VORHANDEN, zuAuftrag, AUFTRAG_IDS, auftragTitel | — | 8 · ex. `s-assistent-glocken.test.js` |
| `lib/assistent/auftragLauf.js` | 343 | LAUF_REFUS, istGlockenAdresse, tuerAntwortRefus, SCHRITT_STAND, LAUF_ABGEBROCHEN_TEXT (+7) | — | 10 · ex. `s-assistent-glocken.test.js` |
| `lib/assistent/dauerauftraege.js` | 273 | DAUER_KEY, DAUER_MAX, DAUER_STAND, DAUER_STAENDE, DAUER_REFUS (+10) | setItem(DAUER_KEY | 2 · ex. `smart-d-lauf-und-dauer.test.js` |
| `lib/assistent/fachfragen.js` | 402 | FACH, fachFrageErkennen, prozedurFaktenLesen, prozedurDarf, fachDarfPlan (+1) | — | 1 · ex. `fn-assistent-tour3.test.js` |
| `lib/assistent/fachsaetze.js` | 146 | FACH_FRAGEN, fachSaetze | — | **NON COUVERT (direct)** |
| `lib/assistent/faktenraum.js` | 1334 | SPRACHEN, FRAGE, MOTIVE, OFFEN_WORT, WER_WORT (+24) | — | 18 · ex. `p083-5-josan-zaehlt-ausfallschicht-pglite.test.js` |
| `lib/assistent/formulierung.js` | 486 | QUELLE_LABEL, STAND_WORT, SATZ, marken, datumText (+1) | — | 9 · ex. `fn-assistent-die-vier-module-am-schirm.test.js` |
| `lib/assistent/gedaechtnis.js` | 84 | VERLAUF_KEY, FAVORITEN_KEY, VERLAUF_MAX, FAVORITEN_MAX, verlaufLesen (+6) | setItem(key | **NON COUVERT (direct)** |
| `lib/assistent/geste.js` | 95 | GESTE_REFUS, ASSISTENT_AKTION, akteurName, gesteAusfuehren | — | 2 · ex. `s8-kette-assistent.test.js` |
| `lib/assistent/grammatik.js` | 612 | SPRACHEN, VERBEN, OBJEKTE, OBJEKT_RANG, fastGleich (+5) | — | 11 · ex. `JOSAN-V2-F03.test.js` |
| `lib/assistent/handbuch.js` | 308 | handbuchName, tagDeutsch, handbuchStand, SPRACHBRUECKE, frageWoerter (+3) | — | 2 · ex. `lot-l-handbuch-wie-mache-ich.test.js` |
| `lib/assistent/handbuchIndex.js` | 16 | HANDBUECHER, ABSCHNITTE | — | 1 · ex. `lot-l-handbuch-wie-mache-ich.test.js` |
| `lib/assistent/heute.js` | 71 | abendTagAusKompass, heuteLage, WOCHENTAGE, rhythmusWorte | — | 2 · ex. `w455-c-heute-und-auftrag.test.js` |
| `lib/assistent/lesart.js` | 217 | BLOCK_TITEL, BLOCK_SICHTBAR, gliedern, WEITERE, fuersOhr (+6) | — | 6 · ex. `g1-kompass-lage.test.jsx` |
| `lib/assistent/lesehilfe.js` | 187 | normalisieren, RELATIV, relativesDatum, MONATS_STAMM, monatVon (+4) | — | 6 · ex. `S037-5.test.js` |
| `lib/assistent/morgen.js` | 187 | MORGEN_JE_PROFIL, MORGEN_PROFILE, morgenOhneQuelle, morgenLage | — | 3 · ex. `lot-g-morgen.test.js` |
| `lib/assistent/planTuer.js` | 306 | PLAN_REFUS, PLAN_AKTION, PLAN_AKTEUR, planSchichtVorbereiten, planSchreibenTuer | updateWeek | 8 · ex. `s-assistent-glocken.test.js` |
| `lib/assistent/planZurueck.js` | 146 | PLAN_ZURUECK_REFUS, planRueckgabeVorbereiten, planZuruecknehmenTuer | updateWeek | 6 · ex. `JOSAN-V2-R08.test.js` |
| `lib/assistent/prozeduren.js` | 274 | SCHRITT_STAND, PROZEDUREN, prozedurVon, prozedurenFuer, prozedurStand (+2) | — | 1 · ex. `lot-j-prozeduren-schritt-fuer-schritt.test.js` |
| `lib/assistent/rueckmeldung.js` | 192 | RUECKMELDUNG_KEY, RUECKMELDUNG_MAX, URTEIL, URTEILE, RUECKMELDUNG_REFUS (+6) | setItem(RUECKMELDUNG_KEY | 1 · ex. `lot-m-rueckmeldung.test.js` |
| `lib/assistent/simulieren.js` | 333 | ART, GRUND, nichtBerechnet, ohnePersonLesen, variantenLesen (+2) | — | 1 · ex. `k-simulieren-un-champ-non-calcule-nest-pas-zero.test.js` |
| `lib/assistent/staffelstab.js` | 235 | RELAIS_TYP, RELAIS_PRAEFIX, RELAIS_ANTWORT_PRAEFIX, relaisId, istRelaisFrage (+10) | — | 4 · ex. `s-assistent-glocken.test.js` |
| `lib/assistent/veille.js` | 364 | WACHE_STAND, WACHE_STAENDE, WACHEN_KEY, WACHEN_MAX, RELANCE_STUFEN (+15) | setItem(WACHEN_KEY | 2 · ex. `s-assistent-glocken.test.js` |
| `lib/assistent/vergleichen.js` | 236 | MASS, SEITE_ART, GRUND, seiteLesen, vergleichen (+1) | — | 1 · ex. `k-vergleichen-eine-haelfte-ungelesen.test.js` |
| `lib/assistent/weltLeser.js` | 56 | zeitbefundeLesen, abschluesseLesen, leserLeeren | — | **NON COUVERT (direct)** |
| `lib/assistent/worte.js` | 90 | LEERE_WOERTER, wortNormal, woerterVon | — | 1 · ex. `lot-l-handbuch-wie-mache-ich.test.js` |
| `lib/assistent/zahlen.js` | 61 | zahl, txt, zahlOder0 | — | 1 · ex. `k-zahl-de-null-nest-pas-zero.test.js` |
| `lib/audit/auditMappe.js` | 312 | MAILLON_STAND, MAILLONS, umfangWaehlen, ketteFuer, luecken (+4) | — | 10 · ex. `aud-d15-009-mappe-quellen.test.js` |
| `lib/audit/db-anforderungen.js` | 406 | DB_STAND, DB_STAND_TEXT, DB_PHASE, DB_OHNE_TRAEGER, DB_QUELLEN (+11) | — | 1 · ex. `g1-db-anforderungen.test.js` |
| `lib/audit/kennzahlen.js` | 297 | tageZwischen, KENNZAHLEN_ART, KENNZAHLEN_MODELL_VERSION, auditKennzahlen | — | 2 · ex. `LOW-lib.test.js` |
| `lib/audit/nichtkonformitaeten.js` | 1232 | NK_KEY, NK_QK, NK_HERKUNFT, NK_SCHWERE, NK_MASSNAHME_ART (+24) | sSet(NK_KEY | 32 · ex. `aud-d14-010-d15-008-ein-glockenlot.test.js` |
| `lib/audit/nkLage.js` | 35 | nkSichtbareQuellen, useNkQuellen | — | 1 · ex. `audit-1011-m5-qm-pastille-wie-register.test.js` |
| `lib/audit/probe.js` | 423 | PROBE_PUNKTE, PROBE_UNBEWERTET, PROBE_ART, PROBE_MODELL_VERSION, auditProbe (+1) | — | 5 · ex. `s5-das-nichtkonformitaetenregister.test.js` |
| `lib/audit/quellen.js` | 267 | nachweiseAusQualis, qualifikationenFuerProbe, feststellungenFuerProbe, EINWEISUNG_MIT_NACHWEIS, einweisungenFuerProbe (+1) | — | 8 · ex. `MEDIUM-lib.test.js` |
| `lib/diagnose.js` | 375 | BEFUND_SCHWERE, REPARATUR_ART, diagnose, reparaturPlan | — | 17 · ex. `g1-texte.test.jsx` |
| `lib/dokument/abgeleitet.js` | 60 | istLnwDokument, abgeleiteteLnIndex, abgeleiteterLn | — | 2 · ex. `p032-4-ohne-ln-eine-zahl.test.js` |
| `lib/dokument/ablage.js` | 2547 | LN_ANSICHT, DOKUMENTE_KEY, DOKUMENTE_QK, DOKUMENTE_BEREICH, VERSAND_BEREICH (+10) | sSet(DOKUMENTE_KEY | 102 · ex. `S050-5.test.js` |
| `lib/dokument/aktionsplan.js` | 123 | TOR, ERLAUBTE_TORE, planFuerVorschlag, planFuerFehlendeDeckung, planFuerAuffaelligkeit (+2) | — | 5 · ex. `p026-3-plan-neuberechnen-umkehrbar.test.jsx` |
| `lib/dokument/bauueberwacher.js` | 91 | bauueberwacherZone, bauueberwacherStand, BAUUEBERWACHER_TEXT, ansprechpartnerVorschlag | — | 1 · ex. `wortlaut-513-bauueberwacher-einfach.test.jsx` |
| `lib/dokument/deckung.js` | 568 | DECKUNG, DECKUNG_ALLE, DECKUNG_SATZ, REGIME, normAnforderung (+7) | — | 15 · ex. `S056-2.test.js` |
| `lib/dokument/dokumentKetten.js` | 75 | KETTEN_WIEDER_MS, kettenDerIdsLesen, dokumentMaSetzen, _kettenRpcSetzen | — | 2 · ex. `dokumente-ma-lesen.test.jsx` |
| `lib/dokument/dokumenteFrisch.js` | 51 | dokumenteServerGelesen, dokumenteFrisch, _dokumenteFrischVergessen | — | 2 · ex. `dokumente-frisch.test.jsx` |
| `lib/dokument/eigeneGeste.js` | 27 | eigeneGesteKennung | — | 1 · ex. `k3-ln-mittel-eigene-unterschrift-kennung.test.js` |
| `lib/dokument/einDokument.js` | 144 | D2_DOMAENE, gleich, einDokumentAnbinden, einDokument | .rpc("dokument_kette_lesen"; .rpc("dokument_lesen" | 3 · ex. `dt-listen-koepfe.test.jsx` |
| `lib/dokument/einmalJeTab.js` | 21 | einmalJeTab, _einmalJeTabVergessen | — | 9 · ex. `planfolger-tiefe-nur-geburt.test.js` |
| `lib/dokument/empreinte.js` | 96 | EMPREINTE_ALGO, datenUrlBytes, sha256Hex, sha256VonDatenUrl, EMPREINTE_STAENDE (+1) | — | 6 · ex. `banc-jourjeu.test.js` |
| `lib/dokument/fassungInhalt.js` | 87 | fassungKandidatGleich, fassungInhaltlichVeraltet | — | 2 · ex. `k3-dok-schlank-gleicher-inhalt.test.js` |
| `lib/dokument/fassungStand.js` | 122 | gruppeDesDokuments, planStaendeDesDokuments, fassungUeberholt | — | 5 · ex. `wortlaut-510-unterschrift-sichtbar.test.jsx` |
| `lib/dokument/gabarite.js` | 130 | gabaritFuerDokument, GABARIT_VORLAGEN | — | 20 · ex. `d2-ansichten.test.jsx` |
| `lib/dokument/geraet.js` | 320 | alsDatei, kannDateiTeilen, pdfTeilen, pdfHerunterladen, pdfOctets (+9) | — | 5 · ex. `wortlaut-475-leser-vor-unterschrift.test.jsx` |
| `lib/dokument/impakt.js` | 95 | IMPAKT_HORIZONTE, PRIORITAET, horizontVon, impaktHorizonte | — | 1 · ex. `k3-veillieren-und-vorausschauen.test.js` |
| `lib/dokument/katalog.js` | 314 | KATALOG_MODELL_VERSION, KATALOG_FAMILIE, KATALOG_GRUND, fingerabdruck, katalogAusHaus (+4) | — | 3 · ex. `JOSAN-V2-L14.test.js` |
| `lib/dokument/koepfe.js` | 114 | DOKUMENTE_KOEPFE_QK, dokumentKopf, KOPF_BILD, TEILEN_MS, KOEPFE_AUSGEFALLEN (+3) | — | 21 · ex. `dt-listen-koepfe.test.jsx` |
| `lib/dokument/kontrolleErfassenTuer.js` | 98 | KONTROLLE_ERFASSEN_BEREICHE, kontrolleErfassenWache, kontrolleErfassenTuer | — | **NON COUVERT (direct)** |
| `lib/dokument/kopfStand.js` | 233 | KOPF_STAND_RPC, KOPF_FICHE_RPC, KOPF_SEIT_RPC, kopfStandStoerung, istNetzStoerung (+3) | — | 2 · ex. `k4-welle-kopf-stand-fiche-pglite.test.js` |
| `lib/dokument/kopfWache.js` | 26 | KOPF_FELDER, kopfStattDokument | — | 1 · ex. `d2-kopf-wache.test.js` |
| `lib/dokument/korrektur.js` | 258 | KORREKTUR_SCHICHT, LN_MANAGER_HERKUNFT, KORREKTUR_ART, korrekturPruefen, darfSpalteAendern (+7) | — | 3 · ex. `deckung-rot-pforten.test.js` |
| `lib/dokument/kundenmodus.js` | 296 | KUNDENMODUS_GESTE, KUNDE_ENTSCHEIDUNG, KUNDENMODUS_AUSGANG, KUNDENMODUS_AUSGANG_REFUS, ausgangRefus (+9) | — | 8 · ex. `signatur-bau-pglite.test.js` |
| `lib/dokument/leser.js` | 700 | LESER_VERSION, dokumentEintraege, leseDatencenter, stand, liste (+5) | — | 17 · ex. `adoption-dokument-leser.test.js` |
| `lib/dokument/listenLeser.js` | 93 | KOEPFE_NOTAUS, koepfeAktiv, dokumenteListeAbfrage, volleLaden, vollesDokument (+1) | — | 5 · ex. `dt-listen-koepfe.test.jsx` |
| `lib/dokument/lnAktualisierung.js` | 102 | LN_WIRD_AKTUALISIERT, LN_AKTUALISIEREN_TYP, lnAktualisierungQuelleId, lnAktualisierungMeldung, lnAktualisierungRefus (+4) | — | 2 · ex. `r35-ma-ln-nie-sackgasse.test.js` |
| `lib/dokument/loeschGeste.js` | 73 | ersetzenMitLoeschGeste, LOESCH_IDS, mitLoeschGeste, loeschGesteSchreiben | — | 3 · ex. `dokumente-client-schrumpf-pglite.test.js` |
| `lib/dokument/maKatalog.js` | 124 | WAHLKOPF_FELDER, dokumentWahlkopf, maRelevanteWurzeln, kopfVorlesen, maDokumenteLesen (+2) | — | 6 · ex. `ma-katalog-seit.test.js` |
| `lib/dokument/maKatalogSeit.js` | 78 | koepfeHolen, kettenHolen, _seitVergessen | — | **NON COUVERT (direct)** |
| `lib/dokument/maPlanSig.js` | 24 | maPlanSignatur | — | 1 · ex. `r34-ma-katalog.test.js` |
| `lib/dokument/messung.js` | 92 | nutzenMessung, PREPFILE_GRENZE, byteBedarf | — | 2 · ex. `k3-die-messung-auf-einem-benannten-korpus.test.js` |
| `lib/dokument/nachfuehrung.js` | 122 | NACHFUEHRUNG, NACHFUEHRUNG_GRUND, NACHFUEHRUNG_GRUND_OHNE_DATUM, planStaendeDesKastens, planStaendeDerGruppe (+4) | — | 4 · ex. `r3638-zukunftsstempel-schreiben.test.js` |
| `lib/dokument/nachweisPaket.js` | 404 | PAKET_ART, PAKET_MODELL_VERSION, PAKET_LUECKEN, PAKET_AUSSAGE, kanonisch (+8) | — | 5 · ex. `s5-die-audit-probe.test.js` |
| `lib/dokument/nachweisPaketDokument.js` | 280 | paketDatum, summeKurz, zielText, zeitraumText, nachweisPaketDokument (+1) | — | 3 · ex. `veille-paket-worte.test.js` |
| `lib/dokument/nurOriginal.js` | 88 | NUR_ORIGINAL_GABARITE, NUR_ORIGINAL_VORLAGEN, KEIN_ORIGINAL_TEXT, SYSTEM_ERZEUGT_LABEL, KATEGORIE_SYSTEM_ERZEUGT (+5) | — | 4 · ex. `wortlaut-475-leser-vor-unterschrift.test.jsx` |
| `lib/dokument/nurPdf.js` | 177 | PDF_MIME, PDF_ACCEPT, PDF_MAGIE, NUR_PDF_TEXT, PDF_NICHT_LESBAR_TEXT (+8) | — | 2 · ex. `wortlaut-nur-pdf-der-sakra-lud-ein-umbenanntes-foto-hoch.test.js` |
| `lib/dokument/objekt.js` | 1215 | DOKUMENT_MODELL_VERSION, ZU_ERGAENZEN_TEXT, Z_ENTWURF, Z_ZU_ERGAENZEN, Z_GESENDET (+45) | — | 110 · ex. `aud-d08-412-knoepfe-vor-dem-klick.test.jsx` |
| `lib/dokument/original/checkliste.js` | 331 | PERSONAL_ZEILEN_JE_SEITE, checklisteFuellen | — | 2 · ex. `ckl-r34-die-wiederholte-seite-traegt-ihre-nummer.test.js` |
| `lib/dokument/original/index.js` | 83 | fuelleOriginal, anhaengen, druckenBeimOeffnen | — | 2 · ex. `wortlaut-336-337-das-original-wird-gefuellt.test.js` |
| `lib/dokument/original/kontrolle.js` | 147 | kontrolleFuellen | — | **NON COUVERT (direct)** |
| `lib/dokument/original/laden.js` | 61 | vorlagenLaderSetzen, vorlageLaden | — | 1 · ex. `wortlaut-336-337-das-original-wird-gefuellt.test.js` |
| `lib/dokument/original/lnw.js` | 244 | blattNummern, FWD_ZEILEN_IM_FORMULAR, INFRAGO_ZEILEN_IM_FORMULAR, lnwFuellen | — | 1 · ex. `wortlaut-510-unterschrift-sichtbar.test.jsx` |
| `lib/dokument/original/tabelle.js` | 29 | ORIGINAL_CHECKLISTE, ORIGINAL_KONTROLLE, ORIGINAL_LNW_FWD, ORIGINAL_LNW_INFRAGO, ORIGINALE (+1) | — | 2 · ex. `l-revue-b-unterschrift-hoehe-folgt-dem-umbruch.test.js` |
| `lib/dokument/original/unterschriftFelder.js` | 131 | UNTERSCHRIFT_FELDER, lnwArt, CHECKLISTE_VORLAGE_ID, KONTROLLE_VORLAGE_ID, vorlageArt (+5) | — | 6 · ex. `hotfix4-signatur-pad-layout.test.jsx` |
| `lib/dokument/original/werkzeug.js` | 206 | TINTE, GEDAEMPFT, WEISS, sicherText, breite (+6) | — | 2 · ex. `hotfix4-signatur-pad-layout.test.jsx` |
| `lib/dokument/pdf.js` | 1033 | RAND, KOPF_H, FUSS_H, ZEILE, FS (+15) | — | 37 · ex. `aud-d08-412-knoepfe-vor-dem-klick.test.jsx` |
| `lib/dokument/planFolger.js` | 500 | PLANFOLGER_GRUND_LN, PLANFOLGER_GRUND_CKL, PLANFOLGER_VON_PLAN, planPeriode, PLANFOLGER_PAUSE_MS (+11) | setItem(schluessel | 30 · ex. `k4-chunk-plan.test.js` |
| `lib/dokument/quittung.js` | 143 | QUITTUNG_TEXT, quittungVon, quittiertePflicht, istQuittiert, pflichtQuittieren (+3) | — | 4 · ex. `quittung-auf-dem-abgelegten-stand.test.js` |
| `lib/dokument/register.js` | 694 | REGISTER_MODELL_VERSION, DATEI_ROLLEN, ZEIGER_ROLLEN, ZIEL_ARTEN, ZEIGER_HERKUNFT (+22) | — | 14 · ex. `S055-7.test.js` |
| `lib/dokument/schichtDeckung.js` | 268 | schichtDeckung | — | 4 · ex. `S056-2.test.js` |
| `lib/dokument/serverZaehler.js` | 62 | serverZaehlen, _serverZaehlerVergessen | — | 2 · ex. `lesungen-gebuendelt.test.js` |
| `lib/dokument/suche.js` | 291 | SUCH_ART, sucheVerstehen, dokumenteSuchen | — | 10 · ex. `adoption-dokument-suche.test.js` |
| `lib/dokument/teilen.js` | 307 | AUSGANG, dokumentBetreff, teilenText, whatsappLink, versandSperre (+5) | — | 6 · ex. `S057-2.test.js` |
| `lib/dokument/textIndex.js` | 102 | EXTRAKTOR_VERSION, TEXT_METHODE, TEXT_STAND, textIndexNeu, textSetzen (+4) | — | 4 · ex. `LOW-dateien-datencenter.test.js` |
| `lib/dokument/unterschrift.js` | 657 | RECHT_ART, ZEILE_ZONE_PREFIX, zeileZoneId, zeileAusZoneId, zeilenZonen (+12) | — | 21 · ex. `signatur-bau-pglite.test.js` |
| `lib/dokument/unterschriftKennung.js` | 79 | unterschriftMaId, KONTO_OHNE_AKTE_TEXT, kontoOhneAkte, unterschriftPerson | — | 2 · ex. `signatur-bau-pglite.test.js` |
| `lib/dokument/unterschriftNachpruefen.js` | 133 | NACHGESENDET_NICHT_UEBERNOMMEN_TEXT, nachpruefenVormerken, gemerkteNachpruefungen, nichtUebernommeneNachgesendet, nichtUebernommenAusblenden (+5) | setItem(name | 2 · ex. `nachpruefen-takt.test.js` |
| `lib/dokument/unterschriftSpeichern.js` | 61 | UNTERSCHRIFT_NICHT_HIER, UNTERSCHRIFT_OHNE_ANTWORT, FREIGABE_DURCH_LN, UNTERSCHRIFT_REGEL_UNTERSCHRIEBEN, istRegelUnterschrieben (+2) | — | 3 · ex. `signatur-hinweise.test.js` |
| `lib/dokument/unterschriftUebernommen.js` | 70 | UNTERSCHRIFT_NICHT_UEBERNOMMEN, UNTERSCHRIFT_NICHT_UEBERNOMMEN_TEXT, UNTERSCHRIFT_OHNE_AKTE_TEXT, mussPruefen, traegtUnterschrift (+1) | — | **NON COUVERT (direct)** |
| `lib/dokument/unterwegs-sync.js` | 436 | REEXAMEN_GRUND, REEXAMEN_AUSWEG, SYNC_GRUND, WARTET_TEXT, SYNC_OHNE_VORLAGE (+8) | — | 4 · ex. `unterwegs-zeile-nach-unterschrieben.test.js` |
| `lib/dokument/useEinDokument.js` | 67 | einDokumentLaden, einDokumentModus, useEinDokument, vomServer, _einDokumentVergessen | — | 1 · ex. `d2-ansichten.test.jsx` |
| `lib/dokument/useVersionenArchiv.js` | 101 | archivNachladen, volleKetteEffekt, useVolleVersionsKette, _versionenArchivVergessen, _versionenArchivLegen | — | 2 · ex. `kv-volle-kette-ohne-schalter.test.jsx` |
| `lib/dokument/veille.js` | 216 | AUFFAELLIGKEIT, AUFFAELLIGKEIT_TEXT, KONTROLLE_SATZ, veille, auffaelligkeitenQuelle | — | 4 · ex. `nfd-ss-vorschlaege-veille.test.js` |
| `lib/dokument/versionenArchiv.js` | 276 | ARCHIV_DOMAENE, haltegrundVon, istAuslagerbar, auslagerPlan, auslagerbareIds (+8) | .rpc("dokument_version_archivieren"; .rpc("dokumente_versionen_lesen" | 6 · ex. `kv-volle-kette-ohne-schalter.test.jsx` |
| `lib/dokument/vertrauen.js` | 1306 | BEREIT_ZUR_UNTERSCHRIFT, FREIGABE_PRUEFUNG, FREIGABE_PRUEFUNGEN, freigabePflichtPruefen, freigabePdfPruefen (+39) | — | 12 · ex. `JOSAN-V2-F06.test.js` |
| `lib/dokument/vorschlaege.js` | 271 | VORSCHLAEGE_AKTIV, INDIZ, vorschlaegeFuer | — | 8 · ex. `S059-2.test.js` |
| `lib/dokument/zeilenTuer.js` | 94 | — | — | 3 · ex. `dokumente-tuer-ohne-basis-pglite.test.js` |
| `lib/dokument/zeitraumKette.js` | 119 | ZEITRAUM_GEWAEHLT, gewaehlterZeitraum, zeitraumWaehlen, zeitraumKennung, zeitraumKetteGleich (+8) | setItem(key | 4 · ex. `r35-checkliste-baustelle-und-zeitraum.test.jsx` |
| `lib/smart/aufschub.js` | 122 | AUFSCHUB_KEY, AUFSCHUB_MAX, aufschuebeLesen, morgenFrueh, aufschubNeu (+3) | setItem(AUFSCHUB_KEY | 3 · ex. `S081-5.test.js` |
| `lib/smart/beifahrer.js` | 266 | BEIFAHRER_MAX, BEIFAHRER_GRUND, BEIFAHRER_FILE_ANSICHTEN, bandStumm, kompassAnsicht (+6) | — | 10 · ex. `p025-f2-band-sagt-nichts-zu-entscheiden.test.js` |
| `lib/smart/beifahrerMitarbeiter.js` | 206 | MA_TABS, REGEL_TAB, BEIFAHRER_TEXT, offeneAntraege, antragTypName (+2) | — | 7 · ex. `g2-logik.test.js` |
| `lib/smart/beifahrerPlan.js` | 311 | PLAN_REGEL, PLAN_TEXT, PLAN_URSACHE, PLAN_DIMENSION, kastenAnker (+2) | — | 3 · ex. `s3-plan-saetze-tag-von-hier.test.jsx` |
| `lib/smart/bilanz.js` | 170 | BILANZ_STAND, DANACH, bilanzFuer | — | 6 · ex. `S082-1.test.js` |
| `lib/smart/bilanzWoche.js` | 181 | BILANZ_WOCHEN_MAX, BILANZ_WOCHE_REFUS, montagVon, wocheVon, schnappschussAus (+5) | — | 5 · ex. `S082-2.test.js` |
| `lib/smart/dimensionen.js` | 143 | DIMENSION, DIMENSIONEN, DIMENSION_IDS, dimension, dimensionWort (+4) | — | 10 · ex. `smart-a-die-sieben-und-der-beifahrer.test.js` |
| `lib/smart/dossier.js` | 363 | DOSSIER_GRUND, dossierFuer, dossierStandLesen, abschlussLuecken | — | 5 · ex. `S082-3.test.js` |
| `lib/smart/dossierBestand.js` | 737 | dossierAufschubBis, dossierMorgen, DOSSIER_STAND, DOSSIER_STAENDE, DOSSIER_STAND_WORT (+27) | — | 10 · ex. `adoption-dossier-aufschub.test.js` |
| `lib/smart/erfahrungSaetze.js` | 141 | ERFAHRUNG_MAX, lektionKurz, ERFAHRUNG_VIEWS, erfahrungSaetze | — | 1 · ex. `smart-j-erfahrung-lage-band.test.js` |
| `lib/smart/herkunft.js` | 309 | HERKUNFT_STAND, HERKUNFT_ART, HERKUNFT_REGEL, HERKUNFT_GRUND, herkunftVon (+1) | — | 3 · ex. `s1-herkunft-der-dimension.test.jsx` |
| `lib/smart/katalog.js` | 389 | MA_PROFIL, ART, STAND, SMART_DOMAENEN, SMART_KATALOG (+4) | — | 5 · ex. `assistent-urlaub-tankbeleg.test.js` |
| `lib/smart/lage.js` | 230 | HORIZONT, HORIZONTE, HORIZONT_WORT, OHNE_ZAHL, horizontVon (+2) | — | 15 · ex. `g1-kompass-lage.test.jsx` |
| `lib/smart/lageMitarbeiter.js` | 268 | LAGE_STAND, LAGE_HORIZONTE, LAGE_DIMENSIONEN, OHNE_QUELLE, NICHT_GELESEN_TEXT (+2) | — | 17 · ex. `S084-2.test.js` |
| `lib/smart/qmQuellen.js` | 60 | einweisungFehltZahl, kontrolleOffenZahl | — | 1 · ex. `aud-d15-003-qm-quellen.test.js` |
| `lib/smart/quellenWorte.js` | 127 | QUELLE_WORT, SCHICHT_WORT, HERKUNFT_WORT, HERKUNFT_ZUSATZ, quelleWort (+2) | — | 1 · ex. `smart-f2-quellen-worte.test.js` |
| `lib/smart/rolltWache.js` | 21 | rolltWache | — | 1 · ex. `r3637-ma-plan-schirm.test.jsx` |
| `lib/smart/startTag.js` | 208 | wocheMitTag, dispoHeute, heuteEinsaetze, dispoBestaetigung, dispoErledigen (+2) | — | 15 · ex. `lage-real.test.jsx` |
| `lib/smart/startseite.js` | 180 | START_KACHELN, START_DRINGEND, startKacheln, startDringend, startTageszeit (+8) | — | 4 · ex. `hotfix-0211-empfang-kennzahlen.test.jsx` |
| `lib/smart/tiroir.js` | 46 | josanZahlHier, tiroirKontext | — | 2 · ex. `w455-c-lage-tiroir.test.js` |
| `lib/smart/verbunden.js` | 1312 | VERBUNDEN_DIMENSIONEN, VERBUNDEN_GRUND, verbundenFuer, verbundenStand | — | 9 · ex. `aud-x-002-akte-verlauf-periode.test.js` |
| `lib/smart/vorschauMitarbeiter.js` | 95 | gehoertZu, vorschauFuerPerson, vorschauQuellenFehlen | — | 2 · ex. `lot-i-vorschau-wie-die-tuer.test.js` |
| `lib/smart/woerterbuch.js` | 151 | WB_STAND, WB_STAENDE, BEDEUTUNG_ARTEN, BEDEUTUNG_ART_TEXT, WB_REFUS (+7) | — | 3 · ex. `d9-pglite.test.js` |
| `modules/assistent/anker.js` | 87 | ASSISTENT_ANKER, ASSISTENT_GESTE_ANKER | — | 1 · ex. `s8-kette-assistent.test.js` |
| `modules/assistent/components/AssistentFrage.jsx` | 835 | — | — | 11 · ex. `S092-9.test.js` |
| `modules/assistent/components/AuftraegeListe.jsx` | 114 | — | — | 2 · ex. `wortlaut-442-scroll-ueberall.test.js` |
| `modules/assistent/components/AuftragKarte.jsx` | 105 | — | — | 2 · ex. `audit-1111-faden-regeln.test.js` |
| `modules/assistent/components/HeuteReiter.jsx` | 142 | — | — | 2 · ex. `rev-1111-kleine-fehler.test.js` |
| `modules/assistent/components/RueckmeldungLeiste.jsx` | 70 | — | — | **NON COUVERT (direct)** |
| `modules/assistent/fadenRegeln.js` | 67 | lesartSatz, stelleOhneCase, korrigierteFrage, zeigtRueckmeldung, relaisErgebnis | — | 1 · ex. `audit-1111-faden-regeln.test.js` |
| `modules/assistent/index.js` | 15 | — | — | **NON COUVERT (direct)** |
| `modules/assistent/ki.js` | 56 | KI_FUNKTION, KI_ZEITLIMIT_MS, kiZuruecksetzen, kiBereit, kiUmschreiben | — | 3 · ex. `q5-e22-12-ki-ein-pglite.test.js` |
| `modules/assistent/kiFluss.js` | 114 | kiBereitFuer, kiVerstanden, handbuchAntwort, BEFEHL_NUR_ZEIGEN, handbuchNebenBefehl (+2) | — | 3 · ex. `audit-1111-faden-regeln.test.js` |
| `modules/assistent/stimme.js` | 409 | STIMME_KEY, dikatVerfuegbar, vorlesenVerfuegbar, dikatErlaubt, dikatErlauben (+10) | setItem(STIMME_KEY | 8 · ex. `S092-9.test.js` |
| `modules/audit/components/AuditMappe.jsx` | 548 | — | — | 5 · ex. `c396-der-schirm-der-audit-mappe.test.jsx` |
| `modules/audit/components/MaAbweichungMelden.jsx` | 248 | — | — | 4 · ex. `sw-ma-vorrat.test.js` |
| `modules/audit/components/MaNkErklaerungen.jsx` | 92 | — | — | 3 · ex. `sw-ma-vorrat.test.js` |
| `modules/audit/components/NachfassMarke.jsx` | 44 | — | — | 1 · ex. `t5a-qm-nachfassen-glocke-urlaub-leitstand.test.js` |
| `modules/audit/components/NkRegister.jsx` | 910 | — | — | 9 · ex. `aud-d15-001-002-qm-abschluss.test.jsx` |
| `modules/audit/components/QmUebersicht.jsx` | 526 | — | — | 5 · ex. `sim5-qm-nachfassen-der-knopf-der-erinnert-ohne-zu-entscheiden.test.js` |
| `modules/audit/hooks.js` | 37 | useAbweichungenWelt | — | **NON COUVERT (direct)** |
| `modules/audit/index.js` | 18 | — | — | **NON COUVERT (direct)** |
| `modules/audit/maMeldung.js` | 41 | baustelleDesTages, baustellenListe | — | 1 · ex. `qm4-die-tuer-des-mitarbeiters.test.jsx` |
| `modules/audit/mappeQuellen.js` | 313 | baustellenAusWochen, mappeBaustellen, mappeZusammenfuehren, wochenBefunde, mitMessHinweisen (+2) | — | 10 · ex. `aud-d15-009-mappe-quellen.test.js` |
| `modules/audit/nachfassRegarde.js` | 24 | useNachfassRegarde | — | **NON COUVERT (direct)** |
| `modules/audit/nachfassen.js` | 175 | NACHFASS_DOMAENE, nachfassEmpfaenger, ohneQm, nachfassId, nachfassMeldung (+3) | — | 2 · ex. `t5a-qm-nachfassen-glocke-urlaub-leitstand.test.js` |
| `modules/audit/nachfassenRepository.js` | 170 | NACHFASSEN_KEY, nachfassenRepository, nachfassGlockeLaeuten | sSet(NACHFASSEN_KEY | 6 · ex. `einzeiler-grenze-drei-rote-zweiter-klick.test.js` |
| `modules/audit/nkGeste.js` | 40 | nkListeNachGeste, NK_GESTE_WORT, nkGesteWort | — | 1 · ex. `r34-zwischenbericht-4.test.js` |
| `modules/audit/qmLage.js` | 289 | QM_RAEUME, qmUngeordneteRegeln, QM_PHASEN, phaseVonRegel, qmLage | — | 4 · ex. `q2-die-drei-phasen-der-baustelle.test.js` |
| `modules/audit/rechte.js` | 83 | QM_BEREICH, NK_BEREICH | — | 3 · ex. `sim5-qm-nachfassen-pointer-sans-ordonner.test.js` |
| `modules/audit/sucheQuellen.js` | 38 | qmSchluessel, qmSuchQuellen | — | 1 · ex. `suche-quellen-qm.test.js` |
| `modules/diagnose/backfill.js` | 139 | BACKFILL_PHASEN, statsVereinen, backfillInPhasen, BACKFILL_MIN_VERSION, diagBackfillTablesEntscheid (+1) | — | 3 · ex. `k3-diag-backfill-tables.test.js` |
| `modules/diagnose/components/DiagnoseView.jsx` | 1536 | — | .from("divergenz_marken"; .rpc("app_speicher_statistik" | 9 · ex. `e-notifv2-kvaus.test.js` |
| `modules/diagnose/components/GateSweepTafel.jsx` | 548 | GateSweep, SeitenAbdeckung | — | 6 · ex. `register-tafel.test.js` |
| `modules/diagnose/components/SystemLupe.jsx` | 310 | KONSTAT_WORT, KONSTAT_WAS, SentinelleKonstate, DateiIntegritaet, Warteschlange | — | 7 · ex. `g1-texte.test.jsx` |
| `modules/diagnose/components/WarteschlangeTafel.jsx` | 81 | — | — | 2 · ex. `h2bis-6-warteschlange-diagnose.test.js` |
| `modules/diagnose/errorLog.js` | 280 | DIAG_KEY, DIAG_MAX, ladeDiagnose, pushFehler, SERVER_MAX_PRO_SITZUNG (+12) | setItem(DIAG_KEY | 10 · ex. `LOW-module.test.js` |
| `modules/diagnose/index.js` | 20 | — | — | **NON COUVERT (direct)** |
| `modules/diagnose/logic.js` | 253 | STUFE, schlimmsteStufe, SPEICHER_LIMIT, speicherStatistik, supabaseSpeicherStatistik (+11) | — | 9 · ex. `journal-ueberlebt-kaputten-spiegel.test.js` |
| `modules/diagnose/registerLaden.js` | 54 | registerJetzt, registerLaden, useRegister | — | 2 · ex. `register-tafel.test.js` |
| `modules/diagnose/registerSpalten.js` | 216 | SPALTEN, SPALTEN_FUNKTION, SYMBOL, FOLGEN_REIHE, staendeFuer (+14) | — | 2 · ex. `LOW-module.test.js` |
| `modules/diagnose/sammler.js` | 512 | ERLAUBTE_PREFIXE, LEGACY_PREFIXE, diagnoseDaten, BEKANNTE_SCHLUESSEL, syncFehlerAusJournal (+9) | setItem(MERK_KEY | 18 · ex. `S048-2-et-S087-4.test.js` |
| `modules/diagnose/sicherungHilfen.js` | 54 | speicherMitWarnung, abbruchQuittieren, DATEI_UNLESBAR, dateiFehlerMelden, fotoZeit (+1) | — | 1 · ex. `r5-f05-hilfen.test.js` |
| `modules/diagnose/warteschlange.js` | 96 | QUELLEN, warteschlangeBild, warteschlangeExport, REJEU_NICHT_GESENDET, REJEU_BESTAETIGUNG (+2) | — | 5 · ex. `h2bis-6-warteschlange-diagnose.test.js` |
| `modules/diagnose/wiederherstellungRueckfrage.js` | 35 | OHNE_RUECKWEG_FRAGE, OHNE_RUECKWEG_NICHTS, istOhneRueckwegRefus, wiederherstellenMitRueckfrage | — | 1 · ex. `h3-backup-zweite-bestaetigung.test.js` |
| `modules/smart/anker.js` | 129 | SMART_ANKER, SMART_ANKER_LISTE | — | 3 · ex. `team-confort-2-josan-kopf.test.js` |
| `modules/smart/bilanzRepository.js` | 66 | BILANZ_KEY, BILANZ_QK, BILANZ_DOMAENE, BILANZ_PROFILE, BILANZ_RECHT_TEXT (+2) | sSet(BILANZ_KEY | 2 · ex. `p070-03-verlauf-bereich-namen.test.js` |
| `modules/smart/bilanzWorte.js` | 30 | BILANZ_LISTEN, DANACH_WORT, GRUND_WORT, QUELLE_WORT | — | 1 · ex. `smart-h2-bilanz-schirm.test.jsx` |
| `modules/smart/components/BilanzSchirm.jsx` | 71 | — | — | 2 · ex. `s7-daten-tt-mm-jjjj.test.jsx` |
| `modules/smart/components/BilanzWoche.jsx` | 58 | — | — | 1 · ex. `w455-c-schirme-gerendert.test.jsx` |
| `modules/smart/components/DossierListe.jsx` | 106 | — | — | 2 · ex. `s6-dossier-wartet-einzahl.test.jsx` |
| `modules/smart/components/DossierSchirm.jsx` | 542 | — | — | 4 · ex. `adoption-dossier-aufschub.test.js` |
| `modules/smart/components/Herkunft.jsx` | 109 | — | — | 2 · ex. `smart-i-herkunft.test.js` |
| `modules/smart/components/JosanBand.jsx` | 182 | JosanMarke, JosanSatz | — | 9 · ex. `s7-daten-tt-mm-jjjj.test.jsx` |
| `modules/smart/components/JosanKnopf.jsx` | 62 | — | — | 3 · ex. `r3637-ma-plan-schirm.test.jsx` |
| `modules/smart/components/JosanTiroir.jsx` | 99 | — | — | 1 · ex. `w455-c-schirme-gerendert.test.jsx` |
| `modules/smart/components/KatalogSchirm.jsx` | 140 | — | — | 2 · ex. `wortlaut-442-scroll-ueberall.test.js` |
| `modules/smart/components/Lage.jsx` | 374 | — | — | 14 · ex. `g1-kompass-lage.test.jsx` |
| `modules/smart/components/LageMitarbeiter.jsx` | 311 | — | — | 9 · ex. `lage-real.test.jsx` |
| `modules/smart/components/LageZiele.jsx` | 57 | LageZieleTafel | — | 1 · ex. `hotfix-0211-ziele-alle-abteilungen-empfang.test.jsx` |
| `modules/smart/components/StartIcon.jsx` | 34 | — | — | **NON COUVERT (direct)** |
| `modules/smart/components/VerbundenPanel.jsx` | 135 | — | — | 1 · ex. `smart-ef-schirme-gerendert.test.jsx` |
| `modules/smart/components/WoerterbuchSchirm.jsx` | 107 | — | — | 3 · ex. `s7-daten-tt-mm-jjjj.test.jsx` |
| `modules/smart/dossierRepository.js` | 299 | DOSSIER_KEY, DOSSIER_QK, DOSSIER_DOMAENE, DOSSIER_MELDUNG_TYP, DOSSIER_RECHT_TEXT (+2) | sSet(DOSSIER_KEY | 4 · ex. `qm-dossiers-oeffnen.test.js` |
| `modules/smart/hooks.js` | 95 | useWoerterbuch, useBilanzWochen, useDossiers | — | 1 · ex. `sim5-familie-fuhrpark-01-die-offene-liste-nach-der-schreibung-o7.test.jsx` |
| `modules/smart/index.js` | 17 | — | — | **NON COUVERT (direct)** |
| `modules/smart/lageZiele.js` | 10 | lageZieleVon | — | 1 · ex. `hotfix-0211-ziele-alle-abteilungen-empfang.test.jsx` |
| `modules/smart/speicher.js` | 13 | geraeteSpeicher | — | **NON COUVERT (direct)** |
| `modules/smart/tagesvers.js` | 102 | TAGESVERSE, FEIERABEND_WORTE, tagesNummer, versDesTages, feierabendWort | — | 1 · ex. `tagesvers.test.js` |
| `modules/smart/woerterbuchRepository.js` | 139 | WOERTERBUCH_KEY, WOERTERBUCH_QK, WOERTERBUCH_DOMAENE, WB_RECHT_TEXT, _woerterbuchRepositoryRoh (+1) | sSet(WOERTERBUCH_KEY | 2 · ex. `sim5-familie-fuhrpark-01-die-offene-liste-nach-der-schreibung-o7.test.jsx` |
| `modules/smart/zeilenTuer.js` | 9 | — | — | 1 · ex. `dossiers-schreib-zeile-pglite.test.js` |
---

# Annexe H — Inventaire neuf — lib données et formats

## Audit NEUF — src/lib (données et formats) sur 32i (c15b37dde7)

Lecture seule. Scripts de preuve dans `scratchpad/neulib/` (d1.mjs dates, f1.mjs format, h1.mjs feiertage, k1.mjs fehlerKlartext, vt/backendflag-relecture.test.js).
Fuseaux essayés : Europe/Berlin, UTC, America/Los_Angeles.

## 1. Inventaire

« appelants » = fichiers hors tests qui importent le module ; « bancs » = fichiers de test qui citent le module.

| fichier | exports principaux | appelants | écritures | bancs | exports sans banc (grep nom) |
|---|---|---|---|---|---|
| src/lib/storage.js (3435 l.) | sGet/sSet/sGetViele/sKopf/sSeriell/seriellesRepository, file d'attente (ausstand*), fusion (zeilenVereinigen, dreiWegeZusammenfuehren), miroir, sDateiMeta, sChatBilanz… (84 exports) | 223 | `window.storage` (table KV app_kv via supabase.js), localStorage (miroir, file, corbeille, basis), IDB outbox, Verlauf (logEreignis) | 2114 | SCHRITT_FRIST_MS, sChatBilanz (couvert seulement via mocks `chatBilanz`), zeileGeste, zeileBasisVersion, zeileStandLesen |
| src/lib/dates.js | isoWeek, isoJahr, isoDay, revDate, dayDate, weekTagFor, montagVonWeekTag, weekLabel, tageBis, tagStart/tagEnde, berlinTag/Plus/TageDiff, berlinTeile/berlinInstant, berlinDatum/berlinZeit, monthKey/monthLabel, quartalLabel, zukunftAnker, zukunftsWochen, monatsLeiste, minutenSeitBasis, anzeigeTag, isoTageLesbar, heuteIso/heuteMonat, excelDate | 381 | aucune (pur) | 200 | aucun |
| src/lib/format.js | euro, rund2, prozent, stunden, fmtH, parseHM, splitUhrzeit, uhrzeitGueltig, zahlAusDe, normTel/formatTel, landesVorwahl, waLink, slug, clean, namensSchluessel, tsLabel, fmtCountdown, initials, dateiSicher, schluesselKarteNormalisieren, anzahlText | 466 | aucune | 155 | landesVorwahl (couvert seulement via formatTel) |
| src/i18n.js (36 l.) | tt, ttFor, ttSatz, ttSatzFor, activeLocale, setActiveLang, uebersetzungenLaden, LANG, LANGS | 475 | `document.documentElement.lang` | 166 | aucun |
| src/data/backendFlag.js | backendFuer, modusFuer, kvAus, schalterAn, schreibZeile, liesZeile, dateienModus, readFromKarte, konfigWarten/Ausstehend/Zuletzt, setzeReadFrom, leseReadFrom, pruefe*, edgeFehler | 63 | lecture `app_config` (read_from, kv_spiegel, kollision_spur, schreib_quittung) ; edge `konfig` (setzen, rollen_setzen, pruefen) | 139 | edgeFehler, pruefeBereitschaft, pruefeJwtRolle, setzeRollenV2, casJeEintrag, TABLES_WEICHE_VERALTET ; **chemin « relecture du poll en échec » : aucun banc** |
| src/lib/files.js | saveFile, dateiAblegen, dateiIndexieren, dateiEntfernen, getFile/getFileStand, dateiEmpreinte, prepFile, compressImage, dateiNamen, anhangOderOhneNetz | 57 | `file:<id>` (KV), `state:fileindex` | 52 | readDataUrl, demoPreviewDataUrl, DEPOT_FRIST_MS |
| src/lib/fileindex.js | fileindexIds, fileindexAbgleich, fileindexZeilenPruefen, fileindexKoepfePruefen, verwaisteDateien | 5 | aucune (lecture) | 12 | — |
| src/lib/dateienSpeicher.js | dateienAnbinden (enveloppe get/getViele/set), dateiSchluessel, dateiFamilie, dateienModusAus, sha256Hex | 1 (dateienAnbindung.js) | bucket `kv-dateien` (upload, signed URLs), localStorage `josan:dateien:nachholen` | 5 | — |
| src/lib/data-url.js | dataUrlZuBlob | 2 | — | 2 | — |
| src/lib/dateiGrenze.js | DATEI_DATA_URL_MAX | 2 | — | 2 | — |
| src/lib/doppelklick.js | doppelklickSperre, doppelklick | 1 (App.jsx) | — | 1 | — |
| src/lib/chunkFehler.js | istVeralteterChunk, darfNeuLaden, modulGeliefert, chunkFehlerArt | 1 | — | 4 | — |
| src/lib/fehlerKlartext.js | fehlerKlartext, rechtName, letzteRohfehler | 4 | console.warn | 12 | — |
| src/lib/feiertagListe.js | feiertageJahr, feiertagHinzufuegen/Entfernen, feiertagJahrZuruecksetzen, feiertagKalenderNamen | 1 | rend un `sd` neuf (l'appelant écrit `app:stammdaten`) | 2 | feiertagListeRoh, feiertagKalender (couverts indirectement) |
| src/lib/echtzeitAbgleich.js | echtzeitSammler, relesenAuftrag/Vereinen, aenderungsAbgleich, zieleFuer, invalidierungFuer, alleDrossel, echtzeitPlaner | 2 | — | 16 | — |

Pas d'autre fichier « i18n / uebersetz / sprachen » dans src/lib : la maison ne parle plus qu'allemand (décision 26.10.2026, en-tête de src/i18n.js) ; `tt` est l'identité, aucune clé ne peut manquer, aucune langue ne peut être absente.

## 2. Cas limites essayés (résultats)

### dates.js — sain sous Berlin ; écarts hors Berlin = décisions écrites
- isoWeek/isoJahr : 28.12.2026 → KW 53/2026, 03.01.2027 → KW 53, 31.12.2020 → KW 53/2020 : juste, identique sous les 3 fuseaux.
- berlinInstant : 29.03.2026 03:00 → 01:00Z (juste) ; 02:30 (heure inexistante) → 01:30Z = 03:30 CEST ; 25.10.2026 02:30 (heure double) → 01:30Z (2e passage, CET) ; 03:00 → 02:00Z (juste). 29.02.2028 → 28.02 23:00Z (juste).
- berlinTagPlus : 28.02.2028 +1 → 29.02 ; 31.01 +"1" → 01.02.
- minutenSeitBasis : 29.03 0 j 600 min → 540 (Berlin) = temps réellement écoulé : VOULU (décision du 21.10.2026 écrite dans dates.js). Sous UTC/LA 600 : le dépôt suppose Berlin.
- weekTagFor("2026-10-19") sous LA → « 18.10-24.10.26 », excelDate/isoDay sous LA → veille : REJETÉ/VOULU (en-têtes BUGS-947 « isoDay » et « défaut 44 », dates.js l.94-125 et 171-223).
- monthKey(« 2026-03-31T23:30:00Z ») → 2026-04 sous Berlin (juste).
- berlinDatum « 29.02.2025 » → « — », « 29.02.2024 » → juste ; année à 2 chiffres → 20xx (voulu, revue 11.11 F34).
- istTagesDatum : 29.02.2025 faux, 29.02.2024 vrai.
- tageBis / berlinTageDiff à travers les deux changements d'heure : 2 jours, juste.

### format.js
- rund2/euro : 77,165 → 77,17 ; 1,005 → 1,01 ; 2,675 → 2,68 (juste). -0,005 → « 0,00 € » ; -1,005 → « -1,00 € » (le demi va vers +∞, cohérent avec Math.round — pas une faute prouvée).
- euro(« 12,50 ») → « 0,00 € » ; euro(NaN/null) → « 0,00 € » : une chaîne allemande devient zéro en silence. **Risque**, pas de faute prouvée : je n'ai pas trouvé d'appelant prouvé qui passe une chaîne (les domaines normalisent avant — à vérifier par domaine).
- prozent(« ») → « 0 % » au lieu de « — » ; prozent(« 12,5 ») → « — ». Risque mineur, pas d'appelant prouvé.
- stunden(« 7,5 ») → « NaN h ». Appelants vus : nombres. Risque mineur.
- fmtH(90.5) → « 1:30.5 ». Appelants vus : minutes entières (Gutschrift arrondie). Risque mineur.
- parseHM(« 25:99 ») → 1599 : DÉJÀ CONNU (src/lib/bugs947/zeit.js l'écrit).
- zahlAusDe : « 1.150 » → 1150, « 0.500 » → 0,5, « 1,234 » → 1,234, « 1.15 » → 1,15, « +5 » → null, « 12, » → null. Seul écart : la doc de la fonction cite « 1.15 » parmi les entrées qui rendent `null`, mais la règle ④ juste en dessous et les bancs (S189-4, S188-S192 : « 1.5 » → 1,5) veulent l'inverse. **C'est la doc qui est fausse, pas le code.**
- uhrzeitGueltig(« 24:00-06:00 ») → vrai (heure de début 24:00 acceptée). Mineur, à trancher par la paie.
- fmtCountdown(NaN) → « in NaN Min ». Mineur.

### fehlerKlartext.js — 20 messages essayés, tous corrects
« Failed to fetch » → réseau ; RLS → droit ; 23505 → doublon ; « Speichern fehlgeschlagen: JWT expired » → en-tête allemand gardé + « Sitzung abgelaufen » ; « Zimmer 409 ist belegt » et « Für Fahrzeug 401 … » restent tels quels (pas de faux code). Un objet `{message:5}` ressort « [object Object] » (mineur).

### feiertagListe.js
Liste par défaut : 2024-2026 sans Fronleichnam, 2027-2028 avec → VOULU (lohn.js l.221 : Fronleichnam à partir du Stichtag `lnAbgleichAb`, LN-ABGLEICH 04.11.2026). Pas de Reformationstag ni Weltkindertag (Thüringen) : DOMAINE lohn (choix de la liste, pas une faute de lib). 29.02.2026 refusé, 29.02.2028 accepté ; retrait du dernier jour d'une année refusé.

### files.js / fileindex.js / dateienSpeicher.js / data-url / doppelklick / chunkFehler / echtzeitAbgleich
Lus ligne à ligne, pas de faute prouvée. Points notés :
- `dateiIndexieren` regroupe les ids pendant que la file tient l'index : sûr parce que `sSeriell` passe par `.then` (jamais synchrone).
- `dateiAblegen` : même contenu (sha+nom+type) dans les 15 min → l'id du premier dépôt : voulu (perf-0311, commentaire l.24).
- `fileindexKoepfePruefen` l.103 : une méta présente avec `groesse` null n'est ni « vorhanden » ni relue → comptée « Zeile ohne Datei ». NON VÉRIFIABLE ICI (dépend de la RPC dateiMeta côté serveur).
- `doppelklickSperre` : après `frist` (20 s) la porte s'ouvre même si l'écriture tourne encore : voulu (constante nommée).
- `dataUrlZuBlob` : base64 « url-safe » (-, _) → `null`. Mineur.
- storage.js `kennung = id ?? sid ?? tag` : deux lignes sans id avec le même `tag` (ex. positions Material `{tag:0,…}`) se fondent en une dans `zeilenVereinigen/dreiWege`. Pas de chemin prouvé : les `blocks` n'ont pas d'id, donc la fusion s'arrête au niveau `blocks` (conflit entier, tracé). Risque à garder en tête si un jour une liste `{tag,…}` sans id devient une clé.

## 3. NON COUVERT (chemins sans banc) + risque

| chemin | risque |
|---|---|
| backendFlag.js `ladeKonfig` → relecture du poll (5 min) qui ÉCHOUE | **faute prouvée F1 ci-dessous** |
| backendFlag.js edgeFehler / pruefeBereitschaft / pruefeJwtRolle / setzeRollenV2 | écrans System-Health seulement ; un message d'erreur mal décodé = message illisible (faible) |
| backendFlag.js casJeEintrag | interrupteur `<d>:cas=eintrag` ; une faute changerait le mode CAS d'un domaine sans banc (moyen) |
| files.js readDataUrl / compressImage (navigateur) | FileReader/canvas pas éprouvés en node ; échec = exception remontée (faible) |
| files.js demoPreviewDataUrl | démo seulement (nul) |
| storage.js sChatBilanz (seulement via mocks), zeileStandLesen, zeileGeste/zeileBasisVersion | la porte de ligne (K1) lit ces valeurs avant tout await ; sans banc direct, une régression passerait en silence (moyen) |
| fileindex.js branche `m.groesse == null` | fichier présent déclaré manquant au diagnostic (faible, affichage) |
| format.js euro/prozent/stunden avec une chaîne allemande | montant affiché 0,00 € / NaN h si un domaine passe une chaîne brute (moyen, non prouvé) |
| feiertagListe.js feiertagListeRoh / feiertagKalender | couverts indirectement seulement (faible) |

## 4. FAUTES PROUVÉES

### F1 — Une relecture de `app_config` qui échoue efface la carte read_from : tout repasse en « kv » pendant 5 min — MAJEURE

- Fichier : `src/data/backendFlag.js:69` (dans `ladeKonfig` → `lesen`)
  ```js
  if (error || !Array.isArray(data)) { konfigSetzen(null); return tot; }
  ```
- Cause : `sitzungsPoll` relit `app_config` toutes les 5 min. supabase-js ne JETTE pas sur une coupure réseau ou un 5xx : il RENVOIE `{ data:null, error }`. La branche ci-dessus remet alors `konfig` à `null`. Ensuite, jusqu'à la relecture suivante qui réussit (5 min plus tard) :
  `backendFuer(d)` → « kv », `modusFuer(d)` → « kv », `kvAus(d)` → faux, `schreibZeile(d)` / `liesZeile(d)` → faux, `dateienModus` → « kv », `chatBilanzServer` → faux.
  Les domaines câblés (chat, ln, kraftstoff, notifications, verwaltung, lohn, lecture et écriture « par ligne ») changent de chemin de LECTURE et d'ÉCRITURE en pleine session, sur un simple raté réseau. Le `catch` d'une exception garde la carte ; seul le cas « erreur renvoyée » (le cas réel) l'efface.
- Déjà connu ? En partie. Le commentaire de `konfigAusstehend` (backendFlag.js ~l.362) nomme « une relecture tombée (`konfigSetzen(null)`) » comme cause de la double écriture du Verlauf, et ne répare que le Verlauf (verlauf.js l.499-500 lit `konfigZuletzt`). Les autres consommateurs (repositories chat/ln/kraftstoff/notifications/verwaltung, lib/schreibZeile.js, lib/liesZeile.js, lib/dokument/einDokument.js, lib/lohnsaetze.js, lib/backup.js, lib/baustelleCascade.js…) ne sont pas protégés. Rien sur le bus ni dans PREUVES-1111, inventaire-zero ou REVUE-1111.
- Scénario : 1re lecture `read_from = {chat:"tables","schreib_zeile.plan":"ein"}` → `backendFuer("chat")="tables"`, `schreibZeile("plan")=true`. 5 min plus tard le poll reçoit `{data:null,error:{message:"TypeError: Failed to fetch"},status:0}` → obtenu `backendFuer("chat")="kv"`, `schreibZeile("plan")=false` ; attendu « tables » et `true` (la décision d'équipe n'a pas changé).
- Correction suggérée (pour info, rien n'est modifié) : sur `error`, ne rien changer si une carte est déjà là (`if (!konfig) konfigSetzen(null)`), comme le fait déjà le `catch`.
- Preuve exécutée : le banc ci-dessous ÉCHOUE sur 32i : `expected 'kv' to be 'tables'`.
  Commande : `cd /home/user/josan-app && npx vitest run --root <scratchpad>/neulib/vt backendflag-relecture.test.js`.

```js
// src/data/__tests__/backendflag-relecture-tombee.test.js
import { describe, it, expect, vi, afterEach } from "vitest";

const antworten = [];
vi.mock("../../supabase.js", () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: { access_token: "x" } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    from: () => ({ select: () => ({ in: async () => antworten.shift() }) }),
  },
}));

afterEach(() => { vi.useRealTimers(); delete globalThis.window; });

describe("backendFlag · relecture tombée", () => {
  it("une relecture en échec réseau ne doit pas effacer la carte déjà lue", async () => {
    vi.useFakeTimers();
    globalThis.window = { storage: {} };
    antworten.push(
      { data: [{ key: "read_from", value: { chat: "tables", "schreib_zeile.plan": "ein" } }], error: null, status: 200 },
      { data: null, error: { message: "TypeError: Failed to fetch" }, status: 0 },
    );
    const bf = await import("../backendFlag.js");
    bf.backendFuer("chat");                                   // lance la 1re lecture
    await vi.advanceTimersByTimeAsync(10);
    expect(bf.backendFuer("chat")).toBe("tables");
    expect(bf.schreibZeile("plan")).toBe(true);
    await vi.advanceTimersByTimeAsync(5 * 60 * 1000 + 10);    // relecture du poll : réseau tombé
    expect(bf.backendFuer("chat"), "la décision d'équipe reste « tables »").toBe("tables");
    expect(bf.schreibZeile("plan"), "l'écriture par ligne reste allumée").toBe(true);
  });
});
```

### Aucune autre faute prouvée
dates.js, format.js, i18n.js, files.js, fileindex.js, dateienSpeicher.js, data-url.js, dateiGrenze.js, doppelklick.js, chunkFehler.js, fehlerKlartext.js, feiertagListe.js, echtzeitAbgleich.js : pas de faute prouvée par exécution. Les écarts trouvés sont soit des décisions écrites (isoDay/revDate hors Berlin, minutenSeitBasis, Fronleichnam), soit déjà connus (parseHM), soit des risques sans appelant prouvé (section 2/3). Écart de doc seulement : zahlAusDe (« 1.15 » cité comme `null`, le code et les bancs rendent 1,15).

---

# Annexe I — Inventaire neuf — composants et coque

## Audit neuf — src/components/* et coque (lecture seule) — prod 32i (c15b37dde7)

Lecture seule respectée : aucun fichier du dépôt modifié. Preuves dans
`neuf-composants-coque/`
(tests vitest + sondes node + config vitest dédiée).

Note technique : `npx vitest run --root /home/user/josan-app <chemin hors dépôt>` ne trouve pas le fichier
(l'include du projet est relatif à la racine). Commande qui marche :

```
cd /home/user/josan-app && npx vitest run --config neuf-composants-coque/vitest.config.mjs
```
(config : root = ce dossier, alias `react`/`react/jsx-runtime` vers node_modules du dépôt, sources du dépôt inline).
Résultat sur 32i : **3 tests rouges / 1 vert** (le vert = cas Europe/Berlin, contrôle).

---

## 1. Inventaire (fichier → exports → écran → écritures → bancs)

Écritures : « — » = aucune écriture propre (rend des callbacks au parent).
Bancs : fichiers de test qui importent ou lisent le fichier (comptés par grep des chemins d'import).

| fichier | exports | écran / appelants | écritures | bancs (nb · exemples) |
|---|---|---|---|---|
| Bestaetigen.jsx | Bestaetigen | FrageHost (toutes les `frage()`), App (suppression de Schicht) | — | 13 · die-frage-ueber-dem-schleier, b13-folge2-azk |
| bestaetigenLabel.js | labelZusatz | Bestaetigen | — | 1 · bestaetigen-label |
| FrageHost.jsx | FrageHost | racine App | — | 4 · p093-f2/p053-3/p009-06 doppeltipp |
| frageHostWarteschlange.js | warteschlangeOhne, einmalAufloesen | FrageHost | — | 1 · bugs947/l02/JOSAN-V2-F22 |
| ContactActions.jsx | ContactActions | chat, dateien, ln, material | — | 1 · anrufen-knoepfe |
| DateiVorschau.jsx | DateiVorschau | App, anschläge, anträge, chat, dateien, dispoteam | — (download local) | 9 · n441-vorschau-ohne-netz |
| dateiAnsicht.js | DATEI_FEHLT_TEXT, dateiOeffnenGeste, useDateiAnsicht | dispoteam, dokumentation, fuhrpark, kraftstoff, ln, maB3 | — (lit getFile) | 6 · datei-ansicht-schliessen-laedt |
| DatumFeld.jsx | DatumFeld | App + ~20 modules | — | 7 · agenten-datumfeld, S007-5-S007-6, c3-feld-geleert |
| MonatFeld.jsx | MonatFeld | lohn (AZK) | — | 1 · c3-feld-geleert (vidage seulement) |
| ZeitFeld.jsx | ZeitFeld | chat, dispoteam, maDesign2, zeitbefund | — | 3 · komm-zeitfeld, mq2-sakra-zeitfeld |
| ZahlFeld.jsx (+ lib/zahlEingabe.js) | ZahlFeld | App, fahrgemeinschaft, fuhrpark, kraftstoff, lohn, maB3 (93 usages) | — | 6 · aud-d10-301, audit2-restes-r1, paie-g6 |
| TarifFeld.jsx (+ lib/tarifZahl.js) | TarifFeld | App (Stundenlöhne), lohn, projekte | — | 1 · ext08-tarif-matrix |
| DokumentLeser.jsx | DokumentLeser | KundenModus, dateien | — | 9 · wortlaut-475/507/513 |
| leserGeometrie.js | LESER_ZOOM … leserSeiteSicher | DokumentLeser | — | 3 · JOSAN-V2-F23, S032-1 |
| leserFokus.js | leserFokusNehmen | DokumentLeser | — | 1 · c15-leser-fokus |
| leserVerrou.js | dleVerrouNehmen | DokumentLeser | classe `dle-offen` sur <html> | 1 · wortlaut-507 |
| FaulerBildschirm.jsx | faul, versucheNeuLaden, planeNachholen | App, AuthGate, main.jsx, dispoteam, ma, phasec | sessionStorage `diag:neuladen`, `diag:neuladen-nachgeholt` | 14 · audit2-f2, agenten-hundert-s88 |
| LadeWache.jsx | LadeWache | App, AuthGate, FaulerBildschirm | — (reload) | 2 · k4-ma-spinner-netz, audit2-f2 (lecture texte) |
| GeduldigesFeld.jsx | GeduldigesFeld | App, einsatzsteuerung, ln, lohn, material, statistik | — | 6 · wortlaut-249, w473-h2 |
| StabilesFeld.jsx | StabilesFeld | App, durchfuehrung | — | 2 · stabiles-feld-kollege-sichtbar |
| PassendesFeld.jsx | PassendesFeld | smart | — | 0 — NON COUVERT (risque nul : enveloppe d'un hook) |
| GlobalSearch.jsx (+ lib/globalSuche.js) | GlobalSearch | App (loupe) | — (lit akten/dokumente) | 6 · p054-lupe-material-gesperrt, p3.coque |
| MaSearch.jsx | MaSearch, maSuchTreffer | App, ma-suche | — | 7 · ma-c2-suche, n300 |
| Kompass.jsx | Kompass | koordination, smart | — | 4 · g1-kompass-lage |
| KpiKachel.jsx | KpiKachel | durchfuehrung, ln, material | — | 1 · r3638-matux-p2 |
| KundenModus.jsx | KundenModus, KundenModusAusgang/Sperre, KUNDEN_SPRACHE… | App, MaDokument | via callbacks (signature client) | 7 · kundenmodus-ausgang-panne, c4 |
| MaDokument.jsx | MaDokument | App (portail MA) | dokumentAblage.unterschreiben / korrekturAnfordern / anManagerZurueck / geoeffnet ; Repository.sende | 19 · wortlaut-475/510/513 |
| SakraMappe.jsx | SakraMappe | App, maStartVorladen | — | 9 · mappe-aushaenge, sw-ma-vorrat |
| UnterwegsLeiste.jsx | UnterwegsLeiste | SakraMappe, ma-design | sync.synchronisieren / gesteVerwerfenMitSpur / gesteWiederherstellenMitSpur | 5 · c6-unterwegs-leiste |
| OfflineLeiste.jsx | OfflineLeiste | App | file d'attente storage (ausstandSenden/Bestaetigen/Verwerfen, teilErneutSenden), planRejeu*, baustelleKaskadeWiederaufnehmen, dateiSichernUndBehalten, kollegenVersionBehalten | 35 · n117, p091-3, s85 |
| NetzBand.jsx | NetzBand | AuthGate | — | 2 · s85, qcm-l3 |
| PlanSpeicherWartet.jsx | PlanSpeicherWartet | App | — | 1 · sim5-plan-speicher-wartet |
| LeseFehler.jsx | LeseFehlerHinweis, LeerOderFehler | App, abschluss, datencenter, … | — | 3 · g6-lesefehler |
| LinienLogo.jsx | LinienLogo | App, AuthGate, maTabbar | — | 1 · linien-logo |
| LohnAusgleichHinweis.jsx / lohnAusgleichSaetze.js | LohnAusgleichHinweis / lohnAusgleichSaetze | App (Lohn-Monat) | — (lit abschluss/verwaltung) | 1 · lohnmonat-ausgleich-sichtbar — DOMAINE lohn |
| MaSchichtInfo.jsx | MaSchichtInfo | App | — | 3 · wortlaut-552 |
| PdfSeiten.jsx | PdfSeiten | DateiVorschau, datencenter, ln | — | 0 — NON COUVERT (risque faible : course `fuer===data` déjà gardée) |
| PostfachWahl.jsx | PostfachWahl | notifications | — | 1 · sim5-postfach-profile |
| ProfilWahlZier.jsx / profilWahlStil.js | PwIcon, PwTitel / PW_* | App (choix de profil) | — | 1-2 · profil-wahl-zier |
| QrCode.jsx | QrCode, etikettenFehler, druckeQrEtiketten | fuhrpark, material, notifications | — (fenêtre d'impression, échappement HTML ok) | 2 · n289 |
| RichtigstellungMarke.jsx | RichtigstellungMarke, markeAnzeige… | App | — | 10 · c12-marke-hat-eine-rolle |
| SichtAnker.jsx | SichtAnker | App | — | 1 · konten-erst-in-sicht |
| SichtbarBlock.jsx / SichtbarZeilen.jsx / sichtbarDruck.js / sichtbarWurzel.js | … | App, zeitbefund | — | 2-3 · r34-sichtbar-wurzel-fenster, druck-ende-fenster-wieder |
| SignaturPad.jsx / signaturPadMessen.js | SignaturPad / padMessen | VorlageUnterschrift, dateien, fuhrpark | — (dataURL au parent) | 5 · pad-abbruch, b04-signatur-zug-skaliert, S009-5 |
| padInSicht.js | padVerschiebung, sichtBand, padInSicht, padImBlick | dateien | — | 2 · v10.ladewache-echter-geste |
| padEscape.js | usePadEscape | dateien | — | 0 — NON COUVERT (risque faible : Échap ne ferme qu'en paysage) |
| VorlageUnterschrift.jsx / vorlageFeld.js | VorlageUnterschrift / feldInProzent | KundenModus, dateien | — | 1-2 · z7-auf-der-vorlage-unterschreiben |
| UnterschriftNachgesendetHinweis.jsx | idem | App | — | 2 · k1sig/signatur-hinweise (lecture texte) |
| SitzungsWache.jsx / sitzungsPraesenz.js (+ lib/sitzungsablauf, lib/sitzungsStempel) | SitzungsWache / praesenzGeste | App (pied du tiroir bureau l.3929, coque MA l.19788) | localStorage `josan_sitzung_letzte`, abmeldeGrund ; déclenche onHome → onSignOut | 4 · S010-1, sitzung-25-minuten, g31-sitzung-nach-neuladen |
| StartWache.jsx (+ lib/startWache.js) | useStartWache | AuthGate | — (bandeau DOM ; onZurAnmeldung efface la session locale) | 5 · p060-f1, startwache-retranche-am-netz |
| ZugVideo.jsx / zugVideoLoesen.js | ZugVideo, WARTE_MS / videoLoesen, zugRef | AuthGate | — | 2 · r35-zug-video, r355-zug-video-abbruch |
| zeitFeld.css, sitzungswache.css.txt | (styles) | — | — | — |
| modules/gemeinsam/JosanWahl.jsx | JosanWahl | MaterialBlattUebergabe, KontoUmhaengen, SchichtDetail, PlansperreJeFunktion… | — (onChange({target:{value}})) | wortlaut-459-jede-zeile-traegt-ihren-wert, wortlaut-459-keine-nativen-listen |

**Coque (lecture seule)**

| élément | où | écritures | bancs |
|---|---|---|---|
| navigation `go(v, ziel)` (droit : `rechtNochDa() && allow.includes(v)`, refus nommé + Verlauf) | legacy/App.jsx:4690 | setView, toast | p054, p030, n1 |
| adresses `/vue/kwNN-AAAA/objet`, popstate, `?ort=` | App.jsx:4790-4955, 19552-19568 ; lib/navigation/adresse.js | history push/replace | lib/navigation/__tests__/n1-adresse |
| enregistrement SW + message `neue-version` (un rechargement par annonce, après la saisie) | src/main.jsx:113-140 ; public/sw.js:198-250 | reload | e5-app-komplett, sw-* |
| rechargement sur chunk manquant (`vite:preloadError`, garde 60 s, deux marques) | src/lib/neuladung.js, lib/neuLadenNachDeploy.js | sessionStorage `josan-chunk-neuladung`, `diag:neuladen` | neuladung/hotfix bancs, praefixliste-… |
| Versionswache (index.html du serveur ≠ bundle courant → hartNeuLaden) | src/lib/versionsWache.js | sessionStorage `josan-versionswache` | versionswache-0411 |
| hartNeuLaden (hors ligne : rien détruit ; sinon update() puis purge `josan-cockpit-*`) | src/lib/hartNeuLaden.js ; public/boot-wache.js | Cache Storage | hart-neu-laden bancs |
| boot / StartWache / LadeWache | AuthGate.jsx:346 ; components/StartWache.jsx ; LadeWache.jsx | — | p060-f1, k4-ma-spinner-netz |

---

## 2. Logique éprouvée, cas par cas

**ZahlFeld / lib/zahlEingabe.js** (sonde `neuf-composants-coque/z.mjs`, 30 entrées) :
- virgule allemande : « 7,5 »→7.5, « 380,50 »→380.5, « 1.234,56 »→1234.56, « 1.234 »→1234 (millier), « 0.500 »→refus « Höchstens 2 Nachkommastellen » (pas de 500 inventé). OK.
- NaN / illisible : « NaN », « Infinity », « 1e5 », « 1.23.4 », « - », « 7, » → `wert:null` + motif ; « 7, » et « - » ne crient pas pendant la frappe ; au blur la valeur du magasin revient avec « Wert unverändert ». OK.
- `punktIstDezimal` : « 1.234 »→1.234, « 1.789 »(nachkomma 3)→1.789 ; aller-retour affichage→relecture exact (1234,5 ; 1234567,89 ; 0,001). OK.
- `−3,5` (signe moins unicode), « 5 € », « 12 345,6 » acceptés. OK. Jamais « -0 ».
- Remarque (pas une faute prouvée) : sans borne `max`, 23 chiffres donnent `wert = 1e+23` émis « 1e+23 », que `zahlAusWert` relit `null` (affichage vide au blur en mode non contrôlé). Irréaliste ; non retenu.
- Remarque : `onGueltig(false)` posé par une frappe illisible n'est pas remis à `true` quand le blur restaure la valeur du magasin (TankBlattBeleg le fait lui-même dans `onBlur`, KraftstoffEinstellungen/WegToleranz non). Le bouton reste gris jusqu'à la frappe suivante alors que le champ montre une valeur valide. Non prouvé à l'exécution (pas de jsdom) ; à classer « à mesurer au navigateur », gravité au plus MINEURE.

**TarifFeld / lib/tarifZahl.js** : « 19,5 »→"19.5", « 19.125 » relu 19,125 (audit G7 tenu), illisible → valeur du magasin au blur. Plus strict que ZahlFeld (« 5 € », « −3,5 » refusés) mais jamais faux. OK.

**DatumFeld** : lecture à midi local (aucun recul de jour à l'ouest d'UTC), 29.02.2024 valide, 29.02.2025 / 31.04 / 31.02 → invitation (contrôle du mois), année < 1000 et à 5 chiffres refusées (S007-5/6, S23 : bancs verts). Changement d'heure : sans effet (date seule). OK.
**MonatFeld** : « 2026-13 », « 0999-01 » → invitation ; date construite au 1er à 12 h. OK, mais banc quasi absent (seulement le vidage, c3).
**ZeitFeld** : regex 00:00–23:59 (+ secondes), « 24:00 » → invitation. OK.

**Bestaetigen / FrageHost — double clic** : via FrageHost, `einmalAufloesen` + retrait par identité → une seule réponse, la question suivante n'est pas mangée (JOSAN-V2-F22 vert). L'unique usage direct (App.jsx:12154, suppression de Schicht) ferme dans `onOk` avant d'agir ; les clics étant des événements discrets, le 2e clic arrive sur une boîte démontée. Échap en capture + preventDefault (n'atteint pas la fenêtre du dessous) ; secret (`geheimnis`) : ni Échap ni voile ne ferment. OK.

**Hors ligne** : StartWache n'efface jamais une session à jeton valide hors ligne et re-tranche au retour du réseau (p060-f1, startwache-retranche-am-netz verts) ; hartNeuLaden / boot-wache ne purgent rien hors ligne ; neuladung attend `online`. OK.

**Rechargement après déploiement — boucle ?** : SW → un `neue-version` par activation, `neuladungOffen` par page ; chunk manquant → garde 60 s (`sollNeuLaden`) sur les deux marques `diag:neuladen` + `josan-chunk-neuladung` (lues par `zuletztNeuGeladen`) ; FaulerBildschirm : un seul rattrapage (`diag:neuladen-nachgeholt`). Pas de boucle serrée possible. Reste : `josan-versionswache` est une 3e marque NON incluse dans `NEULADEN_MARKEN` → au pire deux rechargements successifs (Versionswache puis chunk) ; et si un cache servait encore l'ancien index, la Versionswache relancerait un rechargement toutes les 5 min (garde 60 s < pas de 5 min). Non prouvé comme faute (hartNeuLaden purge le cache) ; risque MINEUR, à mesurer.

**Droit refusé** : `go()` refuse et nomme la vue ; la loupe garde le résultat éteint (`view:null`, « Für dein Profil nicht freigegeben ») ; les écrans du menu sont re-filtrés par `allow` dans `sucheAlles`. OK.

**Vérification des deux corrections 32i (venues du 32e, commit cd46ef630c)** :
- PlansperreJeFunktion → JosanWahl : **CORRIGÉE-PROUVÉE**, banc `src/__tests__/wortlaut-459-keine-nativen-listen.test.js` (parcourt tout `src/modules`, vert) ; JosanWahl lui-même : `src/modules/gemeinsam/__tests__/wortlaut-459-jede-zeile-traegt-ihren-wert.test.jsx`.
- préfixe neuLadenNachDeploy : **CORRIGÉE-PROUVÉE**, banc `src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js` (importe `NEULADEN_MARKEN` et exige un préfixe admis pour chaque marque, vert).
- 14 bancs existants relancés sur 32i, tous verts (145 tests) : aud-d10-301, ext08-tarif-matrix, agenten-datumfeld, komm-zeitfeld, JOSAN-V2-F22, S010-1, sitzung-25-minuten, g31-sitzung-nach-neuladen, p060-f1, versionswache-0411, c3-feld-geleert, n1-adresse, bestaetigen-label, p093-f2.

---

## 3. Chemins sans banc

| chemin | état | risque |
|---|---|---|
| SitzungsWache avec deux onglets du même compte | NON COUVERT | **faute prouvée**, voir F-1 |
| `kwSegment` hors du fuseau de Berlin | NON COUVERT (n1-adresse utilise un lundi à minuit UTC, qui masque le défaut) | **faute prouvée**, voir F-2 |
| MonatFeld : affichage (mois invalide, année < 1000, langue) | NON COUVERT | faible : logique courte relue, correcte |
| padEscape (Échap en paysage) | NON COUVERT | faible |
| PdfSeiten (course entre deux `data`) | NON COUVERT | faible : `stand.fuer === data` garde la course |
| PassendesFeld | NON COUVERT | nul |
| ZahlFeld `onGueltig` après un blur illisible | NON COUVERT | MINEUR possible (bouton gris), à mesurer au navigateur |
| marque `josan-versionswache` hors `NEULADEN_MARKEN` | NON COUVERT | MINEUR (deux rechargements de suite possibles) |
| Composants React (événements) en général | pas de jsdom ni testing-library dans le dépôt : seules les règles extraites en .js et le rendu statique sont jouables | structurel |

---

## 4. CANDIDATES FAUTES (prouvées, non connues)

Vérifié « déjà connu » : `git log origin/coord/bus-1111` et `git log --all` (mots : sitzungswache, onglet, deux onglets, kwSegment, adresse.js, isoJahr), grep dans docs/PREUVES-1111, docs/inventaire-zero, docs/REVUE-1111, et docs/AUTOPILOT/BUGS-947/RAPPORT-L02.md (S010-1 traite l'onglet GELÉ, pas deux onglets). Rien trouvé.

### F-1 — Un onglet resté ouvert déconnecte le compte pendant qu'on travaille dans un autre onglet

- **Fichier** : `src/components/SitzungsWache.jsx:81-85` (battement) et `:57-63` (gestes) ; tampon : `src/lib/sitzungsStempel.js`.
- **Extrait** :
  ```js
  const schlagen = () => {
    const l = sitzungsLage(letzte.current, jetztMs(), { fristMs, warnungMs });
    setLage(l);
    if (l.lesbar && l.abgelaufen) abmelden();
  };
  ```
- **Cause** : depuis G31 le dernier geste est écrit dans `localStorage` (`josan_sitzung_letzte`), donc PARTAGÉ par tous les onglets du compte, mais il n'est relu qu'au MONTAGE (`startNachStempel`). Le battement ne juge que `letzte.current`, la mémoire de CET onglet. L'onglet A, ouvert sans geste, ne voit jamais que l'onglet B est actif. À 25 min, A appelle `abmelden()` : il efface le tampon de B (`stempelLoeschen`) puis `onHome` → `onSignOut` → `supabase.auth.signOut({ scope: "local" })` (AuthGate.jsx:918). Cela retire la session de `localStorage`, et B reçoit `SIGNED_OUT` par la synchronisation du stockage (mécanisme décrit et mesuré dans `src/__tests__/l-revue-c-1111/p100-08-abmelden-anderer-tab.test.js`). Celui qui travaille dans B est mis dehors en pleine saisie, et B affiche en plus « Deine Sitzung ist abgelaufen ».
- **Scénario** : compte bureau, onglet A (Plan) et onglet B (Lohn) ouverts. On travaille 30 min dans B, une action par minute. Sortie obtenue : à T0+25 min, A appelle `onAbmelden({grund:"inaktiv", fristMinuten:25})`. Sortie attendue : aucune déconnexion tant qu'un onglet du même compte a un geste de moins de 25 min.
- **Gravité proposée** : **MAJEURE** (perte de session et de saisie non enregistrée pour un usage de bureau courant, plusieurs onglets ; pas de perte de données en file d'attente, qui reste sur l'appareil).
- **Piste** (pour le propriétaire) : dans `schlagen`, prendre `max(letzte.current, stempelLesen(magazin, konto))` avant de juger ; ne pas effacer le tampon d'un autre onglet encore vivant.
- **Test vitest minimal (rouge sur 32i)** : `…/scratchpad/neuf-composants-coque/sitzungswache-zwei-tabs.test.jsx`
  ```jsx
  import { describe, it, expect, vi, afterEach } from "vitest";
  vi.mock("react", async (orig) => {
    const R = await orig();
    return { ...R, default: R,
      useRef: (v) => ({ current: v }),
      useState: (v) => [v, () => {}],
      useEffect: (fn) => { fn(); } };
  });
  import SitzungsWache from "../../components/SitzungsWache.jsx";      // chemin à adapter dans le dépôt
  import { stempelSchreiben } from "../../lib/sitzungsStempel.js";

  afterEach(() => { vi.useRealTimers(); delete globalThis.window; });

  describe("SitzungsWache · deux onglets du même compte", () => {
    it("A (sans geste) ne déconnecte pas tant que B (même compte) est actif", () => {
      vi.useFakeTimers();
      const T0 = Date.parse("2026-11-11T08:00:00Z");
      vi.setSystemTime(T0);
      let takt = null;
      globalThis.window = { addEventListener() {}, removeEventListener() {},
        setInterval: (f) => { takt = f; return 1; }, clearInterval() {} };
      const daten = new Map();
      const speicher = { getItem: (k) => daten.get(k) ?? null, setItem: (k, v) => daten.set(k, v), removeItem: (k) => daten.delete(k) };
      const onAbmelden = vi.fn();
      SitzungsWache({ onAbmelden, speicher, kontoLesen: () => "konto-1", taktMs: 5000 });
      for (let m = 1; m <= 30; m++) {
        vi.setSystemTime(T0 + m * 60000);
        stempelSchreiben(speicher, "konto-1", T0 + m * 60000);   // l'onglet B travaille
        takt();                                                   // battement de A
      }
      expect(onAbmelden).not.toHaveBeenCalled();   // 32i : 1 appel { grund: "inaktiv", fristMinuten: 25 }
    });
  });
  ```
  Sortie 32i : `expected "spy" to not be called … Number of calls: 1 — { fristMinuten: 25, grund: "inaktiv" }`.

### F-2 — L'adresse de la semaine écrit la mauvaise année ISO sur un appareil hors du fuseau de Berlin

- **Fichier** : `src/lib/navigation/adresse.js:21-26` (isoJahr privé) et `:29-33` (`kwSegment`).
- **Extrait** :
  ```js
  function isoJahr(montag) {
    const d = new Date(montag.getTime());
    d.setDate(d.getDate() + 3);
    return d.getFullYear();
  }
  export function kwSegment(montag) {
    const m = revDate(montag);
    if (!m) return "";
    return `kw${isoWeek(m)}-${isoJahr(m)}`;
  }
  ```
- **Cause** : le NUMÉRO vient de `isoWeek` (dates.js), qui lit le calendrier de Berlin ; l'ANNÉE vient d'une copie privée qui lit les champs LOCAUX de l'appareil. C'est exactement une des « copies privées » que `lib/dates.js` (commentaire BUGS-947 du 16.10, au-dessus de `isoJahr`) annonce comme fausses à l'ouest d'UTC. Les lundis sont rangés à minuit de Berlin (`toISOString()` → `2025-12-28T23:00:00.000Z`, cf. lib/ladeplan.js:137, lib/woche.js:439). En UTC ou à l'ouest, le jour local est le dimanche, +3 = 31.12 → année 2025.
- **Scénario** : `kwSegment("2025-12-28T23:00:00.000Z")` (lundi 29.12.2025 à Berlin). Obtenu avec TZ=UTC ou America/New_York : **« kw1-2025 »** (semaine qui n'existe pas à cette date : la KW 1/2025 commence le 30.12.2024). Attendu : « kw1-2026 » (= `kw${isoWeek}-${isoJahr}` de dates.js). Effet : URL et lien « Link kopieren » (`?ort=`) faux à chaque passage d'année ; un lien copié depuis un tel appareil ne retrouve pas la semaine ailleurs (`wocheAusSegment` → -1). Le banc n1-adresse ne le voit pas parce qu'il prend un lundi à minuit UTC.
- **Gravité proposée** : **MINEURE** (appareils réglés hors Europe/Berlin, semaines de fin d'année seulement ; sur un même appareil l'aller-retour reste cohérent).
- **Piste** : importer `isoJahr` de `lib/dates.js` au lieu de la copie locale.
- **Test vitest minimal (rouge sur 32i)** : `…/scratchpad/neuf-composants-coque/adresse-kw-zeitzone.test.js`
  ```js
  import { describe, it, expect, afterEach } from "vitest";
  import { kwSegment } from "../adresse.js";              // depuis src/lib/navigation/__tests__/
  import { isoWeek, isoJahr } from "../../dates.js";

  const alt = process.env.TZ;
  afterEach(() => { process.env.TZ = alt; });

  describe("adresse · kwSegment ne dépend pas du fuseau de l'appareil", () => {
    for (const tz of ["Europe/Berlin", "UTC", "America/New_York"]) {
      it(`${tz} : lundi 29.12.2025 (Berlin) → kw1-2026`, () => {
        process.env.TZ = tz;
        const montag = "2025-12-28T23:00:00.000Z";
        expect(kwSegment(montag)).toBe(`kw${isoWeek(montag)}-${isoJahr(montag)}`);
        expect(kwSegment(montag)).toBe("kw1-2026");   // 32i : « kw1-2025 » en UTC et à New York
      });
    }
  });
  ```
  Sortie 32i : Berlin vert ; UTC et New York rouges : `Expected "kw1-2026" / Received "kw1-2025"`.

---

## 5. Comptes

- Fichiers inventoriés : 62 dans src/components (dont 2 feuilles de style) + JosanWahl + 7 éléments de coque.
- Fichiers sans aucun banc : 4 (PassendesFeld, PdfSeiten, padEscape, et MonatFeld quasi sans banc : seulement le vidage).
- Corrections 32i vérifiées : 2 / 2 CORRIGÉE-PROUVÉE.
- Fautes neuves prouvées : 2 (F-1 MAJEURE, F-2 MINEURE), tests rouges sur 32i fournis.
- Observations non prouvées (à mesurer au navigateur, pas des fautes) : 2 (ZahlFeld `onGueltig` après blur illisible ; marque `josan-versionswache` hors `NEULADEN_MARKEN`).
