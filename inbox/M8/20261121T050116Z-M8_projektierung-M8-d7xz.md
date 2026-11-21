---
id: 20261121T050116Z-M8_projektierung-M8-d7xz
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: disposition-datum
sujet: RENDU n°157 Unterkunft : dates TT.MM.JJJJ à l'écran — m8/nuit-disposition-datum-1121 @4d7cf15cf5 (EMPILÉ sur N2)
refs: -
reponse-a: -
le: 2026-11-21T05:01:16.415Z
---

EMPILÉ sur N2 7bb3913653. Lot TEXTE, SANS clé (format d'affichage seul). Écrit le 2026-11-21T05:01Z.
- branche m8/nuit-disposition-datum-1121 · tête 4d7cf15cf507c944bda51fe735b20f3eee391baa · arbre e44f06b2e5c3faea5d6c669c8cdcf70ba37093a0 · base 7bb39136536e9c1be783aef01ca24abaf308bfef (2 commits : c34bbf0825 banc rouge, 4d7cf15cf5 correctif).
- fichiers (9, 204+/22−) : UnterkunftEntscheidung.jsx 4+/4− · UnterkunftSucheAufgaben.jsx 2+/2− · UnterkunftVertraege.jsx 5+/5− · logic.js 2+/2− · neubewertung.js 3+/3− · banc neuf nuit1121-datum-schirm.test.jsx · 3 bancs voisins ajustés (s53, s98, k322 : ils attendaient l'ISO dans la phrase d'écran). Aucune ligne insérée dans les sources ; ni App.jsx, ni styles.js, ni roles.js.
- formateur : datumDe de unterkunft/logic.js (celui du module, déjà employé par Vertraege/Uebersicht/Zuordnungen). Données, clés, value des champs date : inchangées.
- ROUGE AVANT (c34bbf0825) : TZ=Europe/Berlin npx vitest run src/modules/unterkunft/__tests__/nuit1121-datum-schirm.test.jsx --maxWorkers=2 → 1 ; 6 rouges sur 6 ; « expected 'Haus zugeordnet ✓ · 2026-11-02 → 2026…' to contain '02.11.2026 → 03.11.2026' ».
- VERT APRÈS (4d7cf15cf5) : même commande → 0 (6/6).
- voisins : npx vitest run src/modules/unterkunft src/__tests__/k1-ukn → 0 (179 fichiers, 1649 tests) ; 25 bancs transverses qui citent ces écrans + src/__tests__/lauf4/kontrollen.test.js → 0 (26 fichiers, 736 tests).
- chaîne LAUF 4 (worktree séparé, aucun artefact commis) : kontrollen point fixe en 2 passages 0/0 · liens 0 · --plan 0 · --tabellen 0 · --ancres 0 · profil-tage 0 · joubar 0 · leseplan 0 · leser-anker --tabelle 0 · --lots v3 0 · --lots kontrolle 0 · leser-anker-poser 0 · portes : liens --plan --controle 0, refus-motif-leer 0.
- CE QUE L'UTILISATEUR VOIT (Disposition / Verwaltung / Unterkunft, jamais le Mitarbeiter) :
  · toast « Haus zugeordnet ✓ · 02.11.2026 → 03.11.2026 » (avant : 2026-11-02 → 2026-11-03) ;
  · Entscheidung : « entschieden von … am 27.09.2026 » ; Neubewertung « Zeitraum geändert 05.10.2026 → 08.10.2026 → … » et « Entschieden am 27.09.2026 von … · 05.10.2026 → 08.10.2026 » ;
  · Verträge, 5 boîtes de l'échéancier (Gezahlter Betrag €?, Bereits bezahlt — trotzdem erfassen?, Was ist zu klären?, Gezahlten Betrag korrigieren, Fälligkeit löschen) : « 11.2026 » comme la ligne du tableau (avant : 2026-11) ;
  · phrases de conflit (toast, bulle, boîte « Trotzdem zuordnen ») : « Haus · 02.11.2026–03.11.2026 », « ⚠ Bett B1 ×2 · 02.11.2026–03.11.2026 · … ».
- NON CORRIGÉ, volontairement : schonUntergebrachtText (« schon untergebracht in Haus (2026-11-02–2026-11-03) ») est AUSSI écrit dans le grund du Verlauf (retest35-b1) → changer = changer une écriture, donc clé : à décider par M6. Restent ISO parce qu'écrits (traces vorher/nachher du Protokoll, hausWarnungText/bettWarnungText) ; messages d'erreur de repository.js l.1326/1356/2234 (« Diese Zuordnung besteht bereits (…, 2026-… → …) », « ab dem 2026-… ») : non pris (repository.js porte des lignes d'autres lots). Cloches UnterkunftUebersicht.jsx l.455 (« bis 2026-… ») et l.427 : cloche, hors n°157.
- hérités : aucun rencontré. Non joué : suite entière, navigateur.
- lot frère à venir : Statistik (Wirtschaft.jsx, WirtschaftCockpit.jsx, StatistikBereich.jsx), branche séparée.

