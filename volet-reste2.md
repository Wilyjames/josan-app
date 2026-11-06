# Audit paie, volet « reste2 » (trois points)

Code audité : prod a1f95e4a4, worktree /home/user/audit-t22, TZ=Europe/Berlin. Aucun fichier source n'a été modifié. Les bancs sont dans `/home/user/audit-t22/src/modules/lohn/__tests__/audit/` (préfixe `audit-lohn-reste2-`) : **4 cas rouges, 10 verts** (dont 1 fichier témoin PGlite). Toutes les données sont inventées.

**ALERTE** : deux montants faux, mesurés.
- **S1** : la Statistik et le GF-Cockpit chiffrent mal le coût des absences Büro, dans trois cas.
- **P1** : le Nachweis (PDF et écran) imprime sous « AZK Ab » une évaluation en € alors que le compteur affiche 0 h.

Aucun droit faux sur la table miroir.

| id | gravité | fichier:ligne | scénario concret (qui, quoi, résultat faux) | banc |
|---|---|---|---|---|
| S1a | **Majeur** (coût faux) | `src/modules/statistik/firmenkosten.js:85` (`kategorienAusDaten` sans `stundenProTag`, donc 8 h) contre `src/modules/lohn/buero.js:1219` (paie : `bueroStundenJeAbwesenheitstag`, Soll/Tag F1 b) | P-Ina travaille au Büro en Teilzeit 20 h par semaine, à 20 €/h. Elle a 2 jours validés de 4 h et 2 jours d'Urlaub en 10/2026. La paie Büro verse **320 €**. Statistik et GF-Cockpit (seaux « kategorien » + « buero ») comptent **480 €**, car l'Urlaub y est compté 2 × 8 h. C'est la même faute que R3 (NachweisTab.jsx:72), cette fois sur le coût. | `audit-lohn-reste2-statistik-buero-abwesenheit.test.js` cas 1 **rouge** (480 ≠ 320) |
| S1b | **Majeur** (coût compté deux fois) | `firmenkosten.js:77-88` (tout nom de `sd.mitarbeiter`, Büro Fixgehalt compris) + `:113` (`bueroLohnMonat` porte déjà le fixe) contre `buero.js:1216` et `:1237` (« das Fixgehalt deckt die Abwesenheit ») | P-Fix est au Büro en Fixgehalt de 2 500 € et prend 3 jours d'Urlaub en 10/2026. La paie verse **2 500 €**. La Statistik compte **2 980 €** : le fixe, plus 3 × 8 h × 20 € d'Urlaub. Chaque absence payée d'un Büro au fixe est donc comptée deux fois dans le coût de l'entreprise. | même banc, cas 2 **rouge** (2 980 ≠ 2 500) |
| S1c | **Majeur** (coût manquant ; à lire avec B2) | `firmenkosten.js:86` (`kategorienLohn` avec la grille brute) contre `buero.js:1240` (paie Büro : Krank forcé payé, R355 Nachtrag) | P-Tina est au Büro en Teilzeit_80. Dans la grille, `krank=false`. Elle a 2 jours de Krank. La paie Büro verse **160 €**, la Statistik compte **0 €**. Les deux moteurs ne suivent pas la même règle. Si B2 est corrigé (Krank non payé pour Teilzeit), c'est la paie qui rejoindra la Statistik. Si la décision A (« Krank Büro payé ») tient, c'est la Statistik qu'il faut corriger. | même banc, cas 3 **rouge** (0 ≠ 160) |
| T-S | témoin | idem | L'Urlaub non payé par la grille (`teilzeit_80.urlaub=false`) donne 0 € des deux côtés : ce qui n'est pas payé n'est pas compté en coût. Pour un Vollzeit Büro à 40 h par semaine (Soll/Tag 8 h), Statistik et paie concordent. | même banc, cas 4 et 5 **verts** |
| P1 | **Majeur** (chiffre faux sur le document remis) | `src/modules/lohn/nachweis.js:671` (`azk.abbauEuro = abbau × Grundlohn` calculé **avant** `azkFolgemonat`, qui ramène `abbau` au solde ; pas recalculé hors `entschieden`) → `nachweisVorlage.js:178` (bewertung) → PDF ; écran `NachweisTab.jsx:500` | P-Pia est Vollzeit 168 h à 18 €/h et a 72 h payées en 10/2026 (après le Stichtag `azkFolgemonatAb` 01.09). Son Vormonat est à 0. Le compteur imprime « AZK Ab **0** · 18,00 · **(1.728,00)** » : 96 h d'Unterdeckung × 18 €, alors que 0 h sont abattues. L'écran affiche aussi « AZK Abbau (+) 0 / 1.728,00 € ». Le Gesamt reste juste (l'évaluation est hors total). Tout Vollzeit sous son Soll sans Vormonat reçoit donc un Stundenzettel qui dit en € un Abbau qui n'a pas eu lieu. | `audit-lohn-reste2-nachweis-pdf-gleich-lohn.test.js` cas 6 **rouge** |
| T-P | témoin (conforme) | `nachweisPdf.js#zeichneSeite`, `nachweisVorlage.js#nachweisVorlageDaten`, `logic.js#berechneLohnMonat` | Même MA, même mois : 6 Schichten (Feiertag 03.10, ÜZ, Nacht, Sonntag), 2 j d'Urlaub et 1 j de Krank. Le PDF est rendu en node (jsPDF), puis relu par `pdftotext -layout`. Toutes les cases du gabarit sont présentes. Le détail des chiffres est donné sous le tableau. | même banc, cas 1 à 5 **verts** |
| T-K | témoin (conforme, droit) | `supabase/migrations/20261031098000_ext_f2_lohn_buero_form.sql` (policy `lohn_kv_eintraege_lesen` = `app_state_lesbar(quelle)`) × `20261031138200` (lesematrix `state:bueroabschluss` / `state:buerokonfig` → `lohn.betraege_lesen`, armée) | Le miroir est allumé (`kv_spiegel.bueroabschluss` et `.buerokonfig` = "an") et le backfill est fait : la table porte la photo entière (betrag, brutto, ausgleich 345,67) et le Fixgehalt. **Aucun** des 12 profils sans `lohn.betraege_lesen` n'en lit une ligne, ni l'EL (qui a pourtant `lohn.select`), ni le MA : la ligne de lesematrix fait tomber `app_state_lesbar` à false avant la projection. master, chefin et lohn la lisent. Donc pas de fuite R1 par la table : la table est **plus** fermée que la clé KV, où l'EL lit sa projection. | `temoin-audit-lohn-reste2-kv-spiegel-bueroabschluss-pglite.test.js` **vert** 3/3 |

Compte : **0 Bloquant, 4 Majeurs** (S1a, S1b, S1c, P1), **0 mineur**, 3 témoins.

Détail des chiffres du témoin T-P :

| case | PDF | paie (logic.js) |
|---|---|---|
| Grundlohn | 72 h × 18,00 = 1 296,00 | (48 h Einsatz + 24 h Kat.) × 18 = netMin/60 × 18 + katBetrag |
| Zusatz 100 SI | 31,5 h × 1,50 = 47,25 | |
| Zusatz 250 | 16,5 h × 2,00 = 33,00 | |
| Zusatz total | 47,25 + 33,00 | grund − Einsatz × 18 |
| ÜZ - 25% | 2,5 h · 11,25 | Lohnart 8106 |
| NZ - 25% | 6,5 h · 29,25 | Lohnart 8100 |
| SZ - 50% | 8 h · 72,00 | Lohnart 8101 |
| FZ - 100% | 6 h · 108,00 | Lohnart 8102 |
| Std. + Zulagen | 1 596,75 | Brutto |
| VMA | 32,00 | vma (4 j) |
| Gesamt | 1 628,75 | Brutto + VMA |

Contrôles du gabarit, tous tenus : ligne Gesamt du journalier = 4 / 72 / 2,5 / 6,5 / 8 / 6 / VMA 32. Le damier (100 = 31,5, 250 = 16,5, Krank = 8, Urlaub = 16) totalise 72. Ges. Lohn = Grundlohn = 72 h, et Zus. Lohnk. = 48 h, hors total.

## S1 : la Statistik n'utilise pas la porte Büro de la paie
`firmenSeaue` passe **chaque** nom (Büro compris) par `kategorienAusDaten({…})`, sans `stundenProTag` ni `buero`, puis par `kategorienLohn(sd, ma, kats)`. Elle ajoute ensuite `bueroLohnMonat(imTag, sd, monat, fixe)` sans `kategorienJeMa`. La paie Büro, elle, passe par `bueroKategorienJeMa` (Soll/Tag, Fixgehalt exclu) puis par `bueroAbwesenheitDazu` (Krank forcé). Le commentaire `buero.js:1195-1196` annonce cet écart (« Die Statistik zählt die Abwesenheiten schon über kategorienAusDaten … unverändert ») sans voir qu'il change le montant. L'en-tête de `firmenkosten.js` promet « la MÊME porte que la paie, aucun second moteur ». Le défaut touche la Statistik (StatistikBereich) et le GF-Cockpit (`GfCockpit.jsx:206`, `firmenErgebnis`), qui passent par `mitFirmenSeaue`.

Correctif proposé :
1. Dans la boucle « kategorien », sauter les fiches `istBuero(ma)`.
2. Appeler `bueroLohnMonat(imTag, sd, monat, fixe, bueroKategorienJeMa({ sd, monat, eintraege: buero, antraege, schulungen, konfig: bueroKonfig }))`, filtré à la période.

C'est exactement le chemin de BueroTab.jsx:360. Attention au Teilzeit qui travaille à la fois au chantier et au Büro (`nachweisAufteilung`).

## P1 : l'évaluation « AZK Ab » ignore le plafond au solde
`nachweis.js:671` fixe `azk.abbauEuro = geldLinie(azk.abbau * grundsatz)` sur l'abbau **brut** (Soll − Ist). Ensuite, `Object.assign(azk, azkFolgemonat(azk, …))` ramène `abbau` à `min(roh, saldoVor)`, ici 0. `abbauEuro` n'est recalculé que si `azkEnt.info.entschieden` (monatsentscheid saisi). `nachweisVorlage.js:178` imprime `bewertung: n.azk.abbauEuro` dès que `azkAus.abbauStunden` vaut 0, et `NachweisTab.jsx:500` l'affiche aussi. Rien ne part dans la paie : `azkFolgemonatGeld` relit `abbauBezahlt`, le Gesamt est juste et le DATEV n'est pas touché. Mais le Stundenzettel signé montre 1 728 € à côté de 0 h. Correctif : recalculer `abbauEuro` (et `aufbauEuro` sur `einbehalten` s'il est plafonné) après `azkFolgemonat`, sans condition.

## Vérifié sans constat
- **Structure PDF contre gabarit.** Les 55 libellés du gabarit sont dans le PDF : en-tête, damier, 13 codes, catégories, bloc AZK, journalier, panneau, % des Zuschläge, Gesamt. Écarts voulus, déjà documentés :
  - le sélecteur Januar…Dezember est remplacé par « Monat: Oktober 2026 » ;
  - les sigles « 200 - HELFER », « 250 - BAE » et « 400 - ATWS BED » remplacent ARB, BE et ATWS B (décision dans `src/lib/funktionen.js:66`, Wortlaut 224) ;
  - les cases « Büro » et « (offen) » sont ajoutées (n°71, Q10).
- **Taux imprimés** : ÜZ 25, NZ 25, SZ 50, FZ 100. Ce sont ceux de la paie et du Wortlaut l.480. Le `ZUSCHLAG_DEF.proz` de 125 (lib/lohn.js:148) ne s'applique pas après le Stichtag, et le PDF dit 100 %.
- **Note « Istzeit fehlt »** : elle est bien imprimée quand la paie compte sur le plan.

## Non lu ou non joué
- Le PDF Nachweis **Büro** (`bureich: "buero"`, `bueroNachweisPdf.js`) n'a pas été rendu. Il hérite de R3 (8 h) par `nachweisMonat`.
- Le Sammel-PDF (`nachweisSammelPdf.js`) et le Verlauf-PDF (plusieurs pages) n'ont pas été rendus. Ils sortent de la même `zeichneSeite`, donc P1 s'y retrouve par construction, mais ce n'est pas mesuré.
- Mois à deux versions d'un Zuschlag (décision 39) et mois avec AZK Abbau réellement payé (B-13 actif) : non joués dans le PDF.
- Les autres clés du miroir `lohn_kv_eintraege` (lohnfreigabe, nachweis, lohnexporte…) n'ont pas été sondées. Seules bueroabschluss et buerokonfig l'ont été. Selon le QCM C3, elles ne portent pas d'€ par personne.
- Prod : je n'ai pas vérifié si `app_config.kv_spiegel.bueroabschluss` y est réellement à "an" (pas d'accès). Le banc l'allume localement.
