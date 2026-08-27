# DOSSIER INSTRUIT · KONSTAT K-0023 — compile le 2026-08-27 14:44

L'entree du registre, verbatim :

    {"id":"K-0023","am":"2026-08-27T14:22:05.220Z","art":"konstat","defekt":"n371","schluessel":"n371|la-grille-urlaub-est-decochee-sur-tous-les-contrats-non-vollzeit","revier":"R01","was":"LA CASE URLAUB EST DECOCHEE SUR LES SIX CONTRATS NON-VOLLZEIT, PARTOUT, DANS LA GRILLE DE PRODUCTION. TEST 45 (UP, Krank, Urlaub, Feiertag) jouait le cas 'Urlaub paye pour tous, meme hors Vollzeit' (standard ecrit au Wortlaut 64 et repete au n104 : 'Urlaub, Feiertag, UP et Buero payes pour tous'). Semis pose : un Urlaub genehmigt sur P-R01-TEILZEIT80 (2026-08-17 au 2026-08-18). Lu a l'ecran (Nachweis, panneau Lohnkosten) : la ligne Urlaub existe (16h documentees) mais satz et summe valent tous deux '-' -- NON PAYE. Remonte a la source : le panneau ABSENZEN & LOHN -- WANN WIRD BEZAHLT? (JE VERTRAGSART) (Lohn automatisch > Konditionen) montre les SIX lignes non-Vollzeit (Geringfuegig 36h, Geringfuegig 40h, Teilzeit 80h, Teilzeit 80h ohne Zuschlaege, Teilzeit 100h, Teilzeit 100h ohne Zuschlaege, Werkstudent 80h) marquees ABWEICHEND avec EXACTEMENT le meme motif [UP=true, Krank=false, Urlaub=FALSE, Feiertag=true, Buero=true] -- seule la ligne Vollzeit 168h reste au standard (tout paye sauf rien a devier). La colonne Krank=false est le standard documente (n64) ; la colonne Urlaub=false est une DEVIATION du standard sur TOUS les contrats non-Vollzeit a la fois, jamais mentionnee dans aucun Wortlaut ni aucun registre anterieur.","beweis":"MESURE EN PRODUCTION, session administrateur/Lohnbuchhaltung, 27.08.2026. (1) Nachweis de P-R01-TEILZEIT80, mois 2026-08 : ligne 'Urlaub' -> {existe:true, stunden:'16', satz:'-', summe:'-'} -- capture v10-r01-test45-absenzen-kategorien.jpeg. (2) Lecture directe du panneau ABSENZEN & LOHN (Konditionen) : les 6 lignes non-Vollzeit portent le badge ABWEICHEND et les cases [UP,Krank,Urlaub,Feiertag,Buero] = [true,false,false,true,true] ; seule Vollzeit 168h est au standard -- capture v10-r01-t45-grille.jpeg. Rejouable : sonde SCHIRM lohn-absenzen-kategorien.schirm.mjs (scripts/v10/schirm/proben/), assertion 'P-R01-TEILZEIT80 : Urlaub PAYE malgre le contrat non-Vollzeit' -- rougit deux fois de suite en PRODUKTION (27.08, deux rejeux consecutifs, meme resultat).","portee":"Cette grille (sd.absenzRegeln) est GLOBALE -- elle gouverne la paie de TOUS les Mitarbeiter du contrat concerne, pas seulement les comptes P-R01-* de test. Si cette deviation n'est pas une decision deliberee de Wilfrid, chaque salarie reel sous un contrat non-Vollzeit (Geringfuegig, Teilzeit, Werkstudent) ne recoit AUCUN argent pour ses jours d'Urlaub aujourd'hui, alors que le Wortlaut 64 et 104 promettent 'Urlaub paye pour tous'. Le jour reste documente (lignes, damier, AZK-Ist -- n104 : 'Unbezahlt bleibt trotzdem dokumentiert') mais l'argent ne suit pas. Aucune ecriture n'a ete faite par ce tick sur cette grille : la modifier serait toucher l'argent et une regle de fond, les deux interdits definitifs du contrat moteur.","nicht_gespielt":"L'ORIGINE DE LA DEVIATION N'EST PAS ETABLIE. Le git log ne porte aucune trace (c'est une donnee, pas du code) ; aucun registre anterieur (BAUJOURNAL, KONSTATE, SZENARIEN) ne mentionne un reglage volontaire de la grille Urlaub. L'uniformite parfaite des six lignes (le meme motif exact sur six contrats differents) suggere une ecriture SYSTEMATIQUE plutot que six decisions manuelles independantes, mais ce tick ne tranche pas si c'est intentionnel (une politique RH que le worker ignore) ou accidentel (une exploration anterieure qui a mute l'etat reel au lieu d'un compte de test). La correction, si elle est due, est un geste d'UN SEUL CLIC par ligne dans l'ecran Konditionen -- mais c'est une decision sur l'argent de salaries reels, hors du mandat d'un tick de mesure. Question posee a Wilfrid : cette deviation est-elle voulue, et si non, qui la corrige et depuis quand court-elle ?"}

Les clauses citees, verbatim :

[→ (64) KRANK PAYÉ UNIQUEMENT EN VOLLZEIT — URLAUB 12/24 JOURS. TRÈS IMPORTANT.
   1. La catégorie Krank n'est BERÜCKSICHTIGT (payée) que pour la
      Vertragsart VOLLZEIT. Pour TOUTES les autres Vertragsarten, le
      Krankheit n'est pas payé (il reste documenté, jamais compté).
   2. Droit aux congés : TEILZEIT = 12 jours, VOLLZEIT = 24 jours
      (défaut dérivé du contrat ; la Verwaltung peut ajuster à la main).
   3. Les statuts des Schichten jouent dans le Lohn (déjà en place :
      storniert/Ausfall via statusWirkung — confirmé).]

« et je t ai donner le nouveau template de lohn qui doit completement remplacer l ancien » (04.08.2026)

[→ (64) KRANK PAYÉ UNIQUEMENT EN VOLLZEIT — URLAUB 12/24 JOURS. TRÈS IMPORTANT.
   1. La catégorie Krank n'est BERÜCKSICHTIGT (payée) que pour la
      Vertragsart VOLLZEIT. Pour TOUTES les autres Vertragsarten, le
      Krankheit n'est pas payé (il reste documenté, jamais compté).
   2. Droit aux congés : TEILZEIT = 12 jours, VOLLZEIT = 24 jours
      (défaut dérivé du contrat ; la Verwaltung peut ajuster à la main).
   3. Les statuts des Schichten jouent dans le Lohn (déjà en place :
      storniert/Ausfall via statusWirkung — confirmé).]

« et je t ai donner le nouveau template de lohn qui doit completement remplacer l ancien » (04.08.2026)

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    docs/TEST-ULTIME/TEST-DATA.md:17 — | — | grille : 7 contrats non-Vollzeit avec URLAUB décoché (ABWEICHEND) | constat pré-existant | `sd.absenzRegeln` | trouvé ainsi AVANT le tick — PAS touché (config réelle possible) | TEST 45 (constat B3) | NON — à trancher par Wilfrid si v
    docs/TEST-ULTIME/WORTLAUT-COVERAGE.md:21 — | (104) — GRILLE VERTRAGSART × CATÉGORIE, CASES « BEZAHLT » | ANFORDERUNGEN-WORTLAUT.md:1211 — « on doit pouvoir einstellen flexiblement quand le urlaub est payer , quand le krankheit est payer » | TEST 45 (B3) | — | — | `sd.absenzRegeln`, 
    docs/AUTOPILOT/V10/BAUJOURNAL.md:1459 — fait de production (n371 : la grille Urlaub × Vertragsart est décochée
    docs/TEST-ULTIME/DATA-LINEAGE.md:20 — | « quelle absence est payée pour quel contrat » | `sd.absenzRegeln` (surcharges) + standard n°64 codé dans `vertrag.js#absenzBezahlt` | UN SEUL écrivain : la grille n°104 (KonditionenTab) — depuis n226 chaque écriture passe par `logEreigni
    docs/TEST-ULTIME/INVARIANTS.md:5 — | MONEY | Conservation de l'argent | Aucun euro perdu, créé ou compté deux fois | **TEST 44** — trois mesures en production : un Zusatz sans Grundlohn n'écrit PAS d'argent (0,00 € + badge « OHNE SATZ » nommé) ; chaque état paie exactement h
    docs/TEST-ULTIME/ABDECKUNG.md:39 — | `verwaltung/logic.js` | `urlaubAnspruchAnzeige` | `n215` (UNIT), `n235` (KETTE) | — (P1) | même différentiel : `—` sans contrat, `24` avec title `aus Vertrag` en Vollzeit 168 h | `verwaltung/logic.js#urlaubAnspruchAnzeige` | le droit AFFI
    docs/TEST-ULTIME/EVENT-EFFECT.md:14 — | Geste sur un réglage de paie (grille n°104, %-Sätze, Stundensätze, Pausen, Konfig, Zuschlag-Regeln, Feiertage — module ET legacy) | `logEreignis({domaene:"lohn", aktion, ref, vorher, nachher})` (n226 ; frappe libre via `spur` focus→blur) 
    docs/TEST-ULTIME/INVARIANTS.md:9 — | STATUS | Cohérence d'état | aucun état contradictoire sans transition tracée | **TEST 46 (n226)** — une RÈGLE de paie ne change plus sans transition tracée : toute écriture des écrans de réglage (grille n°104, %-Sätze, Stundensätze, Pause
    docs/TEST-ULTIME/PASS-REGISTRY.md:26 — | TEST 46 · VERTRAGSART ET LOHNSTEUER (4 clauses) | TEST | **PASS-JOUE** | `FRESH` | commit de clôture T46 | `index-ChI6apXO.js` (mesures) + `index-Ces0J63c.js` (re-mesure n226) | Administrator | `vertrag.js#VERTRAGSARTEN/absenzBezahlt/urla
    docs/TEST-ULTIME/RETEST-QUEUE.md:41 — | P1 | **n°235 — RE-MESURE EN PRODUCTION** : le solde d'Urlaub doit dire ce qui a été RÉELLEMENT pris | le correctif est ÉCRIT, testé au banc (17 cas, deux étages), lint propre et **build vert** (`index-DaSlNqXL.js`) — mais il n'est **PAS D

Un fait deja constate ne se re-declare pas : il se CITE, et le tick
juge ce qui a CHANGE depuis. Ces lignes sont servies, jamais jugees ;
va les lire a la source avant d'ecrire qu'un fait est neuf.

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "n371|la-grille-urlaub-est-decochee-sur-tous-les-contrats-non-vollzeit".
