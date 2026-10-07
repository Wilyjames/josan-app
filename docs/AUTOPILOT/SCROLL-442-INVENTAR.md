# Inventaire du défilement, Wortlaut 442 et 443 (07.10.2026)

« meme a josan denkt mit...il doit avoir partout un system pour scroller...de tell en sorte que tout aie une taille standart et ne devient pas indefiniment long... » (442) ; « mais tout doit etre premium ultra beau et raffiné » (443). Puis, le 08.10.2026 : « Rien dans l app ne doit etre long a caise des donnés .il doit avoir un systeme de taille fixe et un systeme de scroll pour eviter les taille indefinie » (457, l'écran Material au téléphone) et « Mm öes protokol..on doit scrollen partt pour que ca ne soit pas trop long » (462). Cadre : la charte 453 (08.10.2026).

Chaque bloc dont la hauteur dépend des données reçoit, dans le bloc « WORTLAUT 442 et 443 » à la fin de src/styles.js, une hauteur maximale en hauteur d'écran plafonnée en px, un défilement intérieur (overflow-y:auto, overscroll-behavior:contain, scrollbar-gutter:stable), une barre fine aux jetons (scrollbar-width:thin, scrollbar-color var(--linie-stark) transparent) et le voile de fin de liste `--voile-fin` (masque en dégradé sur les 24 derniers px, rattrapé par un rembourrage de var(--sp-5) pour qu'aucune ligne ne reste voilée au bout). Le banc src/__tests__/wortlaut-442-scroll-ueberall.test.js garde chaque ligne de ce tableau.

## Les corps bornés

| Bloc | Composant | Corps | En-tête, hors du corps | Bureau (min-width 621 px) | Téléphone (max-width 620 px) |
|---|---|---|---|---|---|
| Josan denkt mit | src/modules/smart/components/JosanBand.jsx | `.jd-band .jd-liste` | `.jd-kopf` | min(34vh, 300px) | min(36vh, 300px) ; mesurée à 374 px avec 46vh, la bande prenait la moitié du téléphone avant la page : resserrée |
| Lage, horizons (Heute, Woche, ...) | src/modules/smart/components/Lage.jsx | `.lage-liste` | `.lage-tabs` | min(52vh, 520px) | min(64vh, 560px) |
| Kompass (Lage et ailleurs) | src/components/Kompass.jsx | `.kp>.kp-liste` (pas la liste des reportés, imbriquée) | `.kp-h`, `.kp-luecken` | min(52vh, 520px) | min(64vh, 560px) |
| Entscheidungen | src/modules/koordination/components/Entscheidungsfeld.jsx | `.ef-liste` | `.ef-kopf` (titre et filtres) | min(68vh, 720px) | min(74vh, 680px) |
| Notifications (cloche) | src/modules/notifications/components/NotificationCenter.jsx | `.nc-body` (déjà borné, recette ajoutée) | `.nc-head` | min(58vh, 480px) | min(64vh, 560px) |
| Verlauf | src/modules/verlauf/components/VerlaufView.jsx | `.vlf-koerper` (nouveau, enveloppe les jours et « Mehr anzeigen ») | filtres et `.vlf-zahl` | min(70vh, 760px) | min(74vh, 680px) |
| Aufträge (Lage et Assistent) | src/modules/assistent/components/AuftraegeListe.jsx | `.jaa-liste` | `.jaa-kopf` | min(40vh, 420px) | min(56vh, 480px) |
| Assistent, blocs de faits | src/modules/assistent/components/AssistentFrage.jsx | `.ja-karten`, `.ja-namen` | `.ja-block-t` | min(44vh, 420px) | min(56vh, 480px) |
| Assistent, favoris et historique | même fichier | `.ja-liste` | `.ja-reiter` | min(56vh, 560px) | min(64vh, 560px) |
| Katalog | src/modules/smart/components/KatalogSchirm.jsx | `.kat-liste` (par domaine) | `.kat-gruppe-titel`, recherche `.kat-leiste` | min(44vh, 420px) | min(56vh, 480px) |
| Wörterbuch | src/modules/smart/components/WoerterbuchSchirm.jsx | `.wb-liste` | `.wb-h` (et la recherche) | min(44vh, 420px) | min(56vh, 480px) |
| Paie et statistiques, tableaux | LohnBereich.jsx, StatistikBereich.jsx | `.tbl-wrap` (déjà borné au bureau, en-tête de colonnes collant) | `thead th` collant | min(64vh, 600px), barre fine ajoutée | `.tbl-wrap.ts-karten` : min(78vh, 720px), les cartes ne défilent plus en page |
| Zu tun, Planungsassistent | PlanungsPanel.jsx | `.pa2-koerper` (WORTLAUT 437, non touché) | `.pa2-kopf` | min(56vh, 560px) | tiroir 86vh, inchangé |

| Material, manques de la semaine (Wortlaut 457) | src/legacy/App.jsx (vue Material, onglet Woche, côté Dispo ; le texte « nicht im Lagerbestand angelegt » n'existe qu'ici, la vue du Mitarbeiter ne le porte pas) | `.mat-engpass-grid`, une ligne par matériel en dépliant (`details.mat-engpass-card`, `summary.mat-engpass-zeile` : le nom, et ce qui manque en petites capitales), le détail au dépli | `.mat-engpass-h` (le titre et la phrase), la semaine et les onglets au-dessus | min(40vh, 380px) | min(52vh, 440px) |
| Document, versions (462) | src/modules/dateien/components/DokumentAnsicht.jsx | `.dka-versionen` | `h4` « Versionen (n) » | min(40vh, 400px) | min(56vh, 480px) |
| Document, Verlauf et autres listes du document (462) | même fichier | `.dka-liste` | `h4` de chaque section, « Verlauf dieses Dokuments (n) » | min(40vh, 400px) | min(56vh, 480px) |
| Diagnose, journal des erreurs (462) | src/modules/diagnose/components/DiagnoseView.jsx | `.dg-err-liste` (nouveau) | la section et `.dg-err-zahl` « n Einträge » | min(40vh, 400px) | min(56vh, 480px) |
| Zeiterfassung, Verlauf d'une cellule (462) | src/modules/zeitbefund/components/Zeiterfassung.jsx | `.ze-historie .ze-liste` | `h4.ze-h4`, « Journal (n) » | min(40vh, 400px) | min(56vh, 480px) |
| Material, journal des mouvements (462) | src/modules/material/components/MaterialVerfolgung.jsx | `.table-scroll.mv-journal-wrap` | l'en-tête de section « JOURNAL (n) » | min(64vh, 600px) | min(74vh, 680px) |
| Aufgabe, Verlauf (462) | src/modules/todo/components/AufgabePanel.jsx | `.aufg-d-verlauf>ol` | `.aufg-d-etikett` « Verlauf (n) » | min(40vh, 400px) | min(56vh, 480px) |
| Checkliste, versions (462) | src/modules/projekte/components/Checkliste.jsx | `.ckl-versionen` | `h4.ckl-h4` « Versionen dieser Checkliste (n) » | min(40vh, 400px) | min(56vh, 480px) |
| Fuhrpark, historique d'un véhicule (462) | src/modules/fuhrpark/components/FuhrparkBereich.jsx | `.fp-hist` | le bouton « Historie (n) » | min(40vh, 400px) | min(56vh, 480px) |
| Kraftstoff, mouvements d'un solde (462) | src/modules/kraftstoff/components/LeitstandBelege.jsx | `.kf-saldozeile-verlauf` | le bouton « Verlauf (n) » | min(40vh, 400px) | min(56vh, 480px) |

Le compte de ce qui est montré sur le total : le Verlauf général le disait déjà (« n Einträge · angezeigt: 150 ») ; chaque protocole ajouté porte son compte dans son en-tête, et comme tout y est rendu dans la borne, le compte montré est le total.

Charte 453 : le défilement glisse (scroll-behavior:smooth) seulement sous prefers-reduced-motion:no-preference, et redevient immédiat sous reduce ; la gouttière stable empêche le contenu de sauter quand la barre apparaît ; une seule couleur pour la barre (--linie-stark), aucune pour le voile (un masque ne lit que l'alpha).

À l'impression, tout se déplie (max-height:none, overflow:visible, sans voile).

## Ce qui n'est pas borné, et pourquoi

Les sept dimensions de la Lage (`.lage-dim-liste`) et les horizons de « Deine Lage » au téléphone (`.lma-horizonte`, `.lma-dimensionen`) ont un nombre fixe d'éléments ; les points d'un horizon (`.lma-punkte`) sont déjà coupés à MAX_PUNKTE avec un « +n ». Les « betroffen » d'une décision (`.ef-betroffen`) vivent dans une carte qui défile déjà dans `.ef-liste`. Le Wochenplan et la conversation de l'Assistent ne sont pas redessinés (ordre : déjà au niveau).

## Premium (443) sur ces mêmes blocs

La graisse 900 revient à --fw-stark (`.wb-t`, `.lma-t`, `.nc-head b`, `.nc-frist`) ; les titres de cartes passent à --fw-text (`.ef-e-t`, `.kp-a-text`) ; les pastilles en aplat deviennent des petites capitales espacées sans fond (`.ef-chip`, `.kat-marke`, `.kat-hinweis`), le compte `.ef-zahl` perd sa pastille sombre ; `.ef-obj` et la pastille de domaine du Verlauf perdent leur aplat et gardent un filet de 1 px aux jetons ; les liserés de gravité passent à 2 px (`.ef-e`, `.kp-a`, `.lage-dim`) avec les couleurs d'état aux jetons ; les onglets de la Lage passent de la pilule au rayon --r-s, graisse --fw-text. Le Verlauf garde l'ordre du 05.09 (pas d'interlettrage).

## Mesures

Une seule passe, le 08.10.2026 vers 1 h 20, Vite sur le port 5225 depuis le worktree w442-scroll, Chrome headless, `?dev=dispo`, profil Administrator ; script scripts/handbuch/scroll-442-messen.mjs, chiffres bruts dans docs/AUTOPILOT/SCROLL-442/mesures.json. « Avant » est mesuré dans la même page, le bloc WORTLAUT 442 et 443 retiré de la feuille ; « après », la feuille telle quelle. Hauteur rendue du corps en px, avant puis après, et scrollHeight après.

| Écran, corps | Bureau 1280 x 900, clair | Bureau, sombre | Téléphone 375 x 812, clair | Téléphone, sombre |
|---|---|---|---|---|
| Lage, Kompass `.kp>.kp-liste` | 3053 → 468 (3122) | 2811 → 468 | 7983 → 520 (8007) | 7562 → 520 |
| Lage, horizons `.lage-liste` | 273 → 297 | 216 → 240 | 460 → 484 | 448 → 472 |
| Entscheidungen `.ef-liste` | 8506 → 612 (8313) | 8506 → 612 | 13563 → 601 (13142) | 13061 → 601 |
| Verlauf `.vlf-koerper` | 6611 → 630 (6649) | 6611 → 630 | 16391 → 601 (16429) | 15211 → 601 |
| Assistent, Katalog `.kat-liste` (le plus long domaine) | 1382 → 396 (1406) | 1382 → 396 | 2240 → 455 | 2162 → 455 |
| Assistent, faits `.ja-karten` | 123 → 147 | 123 → 147 | 266 → 290 | 254 → 278 |
| Josan denkt mit `.jd-band .jd-liste` (Wochenplan) | 164 → 188 | 164 → 188 | 437 → 374 (461) | 409 → 374 |
| Material, manques `.mat-engpass-grid` | 82 → 114 | 82 → 114 | 214 → 114 | 214 → 114 |
| Diagnose, journal `.dg-err-liste` | 130 → 162 | 130 → 162 | 169 → 201 | 162 → 194 |
| Planungsassistent `.pa2-koerper` (437) | 504 → 504 (729) | 504 → 504 | tiroir fermé | tiroir fermé |

Aucun défilement horizontal de la page, sur les vingt-huit relevés. Les listes courtes gagnent 24 px : c'est le rembourrage qui reçoit le voile de fin de liste. Au téléphone, la bande Josan (374 px pour 812) prenait encore près de la moitié de l'écran : sa borne est resserrée à min(36vh, 300px) après la mesure. Le tableau du Gate Sweep de la Diagnose (`.tbl-wrap`, 576 px) défilait déjà en largeur par choix (style en ligne) : il n'est pas un débordement.

Les clichés de la passe montrent des noms de la démo (le masque des noms ne couvre pas les lignes du Kompass) : ils ne sont pas versés au dépôt. Ce qu'ils montrent : au bureau, la Lage tient son Kompass dans un cadre de 468 px dont la dernière carte s'efface dans le voile, la liste des « nicht gemessen » reste au-dessous ; au téléphone, l'écran Material montre l'en-tête (semaine, onglets), la bande Josan bornée qui s'efface au bas de sa troisième phrase, puis les onglets de l'écran.
