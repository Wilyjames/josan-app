# M8.projektierung — circuits (nuit 20→21.11) — mis à jour 2026-11-21T05:10:27Z — PÉRIMÈTRE CLOS (relève 3, n°157)

Niveaux de lecture : « lu » = code lu ligne à ligne ; « lu en structure » = en-têtes, sources des chiffres, cloches, droits, formes de date, sans chaque ligne ; « joué » = banc.

| module | circuit | état |
|---|---|---|
| unterkunft | Belegung (belegen / ✎ / Auszug / retour / entfernen / tagSetzen) → cloche `uk-belegt` du Mitarbeiter | défaut (dates ISO) → lot `m8/nuit-uk-glocke-datum-1121` @b7d5f36118 |
| unterkunft | Freigabe au plan → « Unterkunft suchen » (manager) + « Unterkunft freigegeben » (Mitarbeiter) | défaut (dates ISO) → même lot |
| unterkunft | clic du Mitarbeiter sur « Unterkunft zugewiesen / geändert / freigegeben » | défaut (ouvrait « Heute », pas le Profil) → lot `m8/nuit-uk-glocke-ziel-ma-1121` @357429b272, clé `notifications:ma_ziel_unterkunft_1121` AUS |
| unterkunft | ce que lit le Mitarbeiter (MEINE UNTERKUNFT au Profil = ProfilMaquette `pf-unterk`, carte de Schicht dans MaPlan, « kommend ») : droits | vérifié sain (lu) — projection serveur : ses maisons et SES séjours, aucun colocataire, aucun montant |
| unterkunft | « Problem melden » du Mitarbeiter → Disposition → in Bearbeitung / erledigt → cloche du Mitarbeiter (`tab: profil`) | vérifié sain (lu) |
| unterkunft | Bedarf / Leerstand / Prüfung / Freigabe au veilleur (`UnterkunftWaechter`, glocken.js) | vérifié sain (lu) — rien n'est émis ni retiré avant la lecture des sources ; le client mène les familles (waechter_uhr inactive) |
| unterkunft | Belegung-Woche (kwBelegung, UnterkunftWoche), Bedarf (ukBedarf) | vérifié sain (lu) — jour et semaine de Berlin, une seule règle `maHausStatus` |
| unterkunft | Buchhaltung, Entscheidung, tankgeld | vérifié sain (lu en structure) — lecture et analyse seules, coût par `sollKostenMonat`, aucun montant de paie ; restes ISO à l'écran : voir « non corrigés » |
| unterkunft | Austritt avec un mois clos (uk11) | BANC seul (horloge non figée ; l'app est juste) → lot `m8/nuit-banc-uk11-1121` @90f75688be |
| unterkunft | cloches Disposition : restes ISO (9 avis) | défaut → lot `m8/nuit-uk-glocken-datum-dispo-1121` @02499d69f9 (sans clé) |
| unterkunft | panneau legacy + cloche « ohne Mitarbeiter-Konto » | défaut → lot `m8/nuit-uk-datum-reste-1121` @6ac87f8270 |
| projektierung | Abgleich der Besetzung → cloche Einsatzleitung, Kasten SiPla, « Plan senden » | vérifié sain (lu, session 1) |
| projektierung | Übernahme in den Wochenplan, Schichten-Serie, Besetzung-Vorschlag | vérifié sain (lu, session 1) |
| projektierung | neue Fassung, Heute zu tun, dossier (zur Prüfung → geprüft), PDF, FA Abschnitt 1 | vérifié sain (lu en structure) — interne au bureau, aucun bout chez le travailleur ; « heute » = `berlinTag` dans les 12 composants ; 96 bancs verts au 01.12 00:30 Berlin |
| projekte | Nachtrag (cloches GF / Statistiker / Projektmanager / LN) | défaut → lot `m8/nuit-nachtrag-glocken-1121` @5185425134, clé `projekte:nachtrag_glocken_1121` AUS (complément de cette relève) |
| projekte | pastille Projekt/Los du Wochenplan ; Machbarkeit | vérifié sain (lu, session 1) |
| projekte | LV/Lose et Tracker : alarmes (`LvWaechter`) | vérifié sain (lu) — sources lues avant tout retrait, lot + raeumeAuf sous préfixe |
| projekte | Kontrolle (Erfassung, brouillon, Mängel → Nichtkonformitäten), QM-Freigabe | vérifié sain (lu) — idempotent, droits par domaine ; remarque : `freigabeErteilen` ATTEND la pose de ses cloches (voir « non corrigés ») |
| projekte | Akte, Tracker (écrans), export | vérifié sain (lu en structure) — interne au bureau, aucune cloche, aucun bout chez le travailleur |
| statistik | cloches « Wirtschaftlichkeit » (`stat-alarm:*`) | défaut (jamais éteintes) → lot `m8/nuit-stat-alarm-glocken-1121` @904ee4fb21, clé `statistik:alarm_glocken_raeumen_1121` AUS ; `lohn_vorlaeufig` non couvert (M3) |
| statistik | Befund → porteur (cloche, Aufgabe, Abschluss) | vérifié sain (lu) ; Frist ISO → lot datum-dispo ; remarque « defizit » : voir « non corrigés » |
| statistik | chiffres ← circuits | vérifié sain (lu en structure) — sammler.js dérive Material, Kraftstoff, Schulungen, Fuhrpark, Unterkunft, Miete par les fonctions des modules ; Lohn par la porte de la paie (`lohnPforte` = `zaehltMit`), lecture manquante = ancien calcul, jamais 0 € ; aucun changement (M3) |
| demo | seed, sortie d'usine | vérifié sain (lu en structure) — aucun circuit Disposition ↔ travailleur |
| cockpitMetier / kennzahlenSchirm | tuiles, « Lebendiges Unternehmen » | vérifié sain (lu, session 1) |
| vues GF | GfCockpit (lecture) | vérifié sain (lu en structure) — mêmes sources que la Statistik (`useStatistik`, `useLohnPforte`, `useFirmenQuellen`, `rentabilitaetGesamt`) ; aucune clé GF de profil lue ni nommée |

## Balayages à horloge décalée (base 3858760959, `Date` figé par un setup non suivi)
- 01.12.2026 10:00 Berlin, src/modules/unterkunft : 171 / 172 fichiers verts ; seul rouge = uk11 (rendu).
- 01.12.2026 00:30 Berlin (jour UTC = la veille) : projekte + projektierung + statistik + cockpitMetier + kennzahlenSchirm + demo → 360 fichiers, 3812 tests, EXIT=0 ; unterkunft → seul rouge = uk11. Aucun défaut UTC / Berlin dans ces modules.

## Défauts NON corrigés (décrits, pas de lot)
1. Restes ISO À L'ÉCRAN — n°157, relève 3 : CORRIGÉS en deux lots sans clé, EMPILÉS sur N2 7bb3913653. Unterkunft → `m8/nuit-disposition-datum-1121` @4d7cf15cf5 (toast « Haus zugeordnet », Entscheidung : « entschieden … am », Neubewertung « Zeitraum geändert » + historique, 5 boîtes de l'échéancier des Verträge, phrases de conflit maison/lit). Statistik → `m8/nuit-disposition-datum-stat-1121` @a00f292d97 (Frist du Befund, Frist de l'Entscheidung au Cockpit, Herkunft de la Rentabilität). RESTENT ISO, décrits : `schonUntergebrachtText` (aussi écrit dans le grund du Verlauf → clé, à décider par M6) ; messages d'erreur de unterkunft/repository.js l.1326/1356/2234 ; cloches UnterkunftUebersicht.jsx l.427/455 ; statistik/wirtschaft.js l.140 ; les traces écrites (Protokoll vorher/nachher, hausWarnungText/bettWarnungText, statistik/repository.js l.479/555) restent ISO par règle.
2. Befund (Statistik) : la cloche du porteur vise `view: "defizit"`, ouverte seulement à master / chefin / statistiker ; le porteur par défaut du formulaire est « verwaltung » : son clic retombe sur son accueil (`sicheresZiel`, pas de clic mort) et il ne voit le Befund que par la tâche liée. À trancher par le propriétaire (droit ou cible).
3. Règle n°1 dans l'existant : `qmFreigabe.freigabeErteilen / freigabeZurueckziehen`, les portes de `unterkunft/repository.js` et de `statistik/befunde.js` font `await melde(…)` (erreurs avalées, mais le geste ATTEND la pose). Hors ligne, le geste déjà écrit ne rend la main qu'à l'échec du réseau. Motif répandu : non pris cette nuit.
4. « Unterkunft freigegeben » sans identifiant de Mitarbeiter : le nom se résout par la liste des salariés ; si le veilleur tournait avec une liste vide, la cloche serait retirée puis reposée. Non atteint aujourd'hui (le veilleur monte avec `data` chargé) ; noté.
5. Austritt avec Stichtag antérieur quand le mois COURANT est clos : tous les séjours ouverts sont gardés (voulu par la doctrine du 23.10 ; décrit dans le RENDU uk11).
6. Lot uk-glocke-ziel-ma : le Mitarbeiter arrive sur le Profil, sans défilement jusqu'à « MEINE UNTERKUNFT ».

## Lots de la nuit (M8.projektierung)
b7d5f36118 uk-glocke-datum · 5185425134 nachtrag-glocken (+ clé) · 6ac87f8270 uk-datum-reste · 90f75688be banc-uk11 · 02499d69f9 uk-glocken-datum-dispo · 357429b272 uk-glocke-ziel-ma (clé) · 904ee4fb21 stat-alarm-glocken (clé). · relève 3 : 4d7cf15cf5 disposition-datum (Unterkunft) · a00f292d97 disposition-datum-stat (Statistik).
