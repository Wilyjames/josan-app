# RAPPORT · m1/hotfix-kraft-ordnen-1111 (M1.c-kraft) — HOTFIX bureau Kraftstoff

Ordre de le propriétaire 11.11 13:45Z (« c'est un hotfix », « sinon on perd vite le Überblick »), relayé par A (bus …9370) et M2 (14:02Z).
Base : express 31f @391e5d4592 ; express 31g @90577fdbdc (prod) fondu par merge (conflit KraftstoffLeitstand.jsx résolu : vue du hotfix + Bericht étendu du 31g).
Fichiers : `src/modules/kraftstoff` seulement. **Ni App.jsx ni styles.js** (aucune ligne touchée). Pas de migration. Aucun nom de personne.
Le composant commun `src/modules/gemeinsam/AusgabeRueckgabe.jsx` (Material s'en sert aussi) n'est PAS touché : Kraftstoff monte ses propres vues.

## Une seule règle : `zeitOrdnung.js` (pure)
`nachZeit` (Tag / KW / Monat, en-tête « Mi 11.11.2026 » / « KW 46 · 09.11.–15.11.2026 » / « November 2026 », compte par groupe, « Ohne Datum » en dernier), `anfragenNachZeit` ①, `maEingangNachZeit` ②, `arPeriode` + `periodeVerschieben` ③. KW et dates : `gemeinsam/modulNavigation.js` (kwVon, kwLabel), jour de Berlin. Choix Tag/KW/Monat gardé par poste (`ordnungMerken.js`, localStorage sous try/catch).

## ① « Anfragen — Freigabe » (LeitstandAnfragen.jsx)
Sélecteur Tag / KW / Monat (`kraftstoff.anfragen-ordnung`), en-têtes de groupe avec compte. Le jour = celui de la SCHICHT (`anfrageZeitpunkt`). Offenes d'abord, plus ancienne d'abord (la règle écrite reste), puis décidées, plus récente d'abord. Vorschlag / Freigegeben inchangés. Banc `hotfix-bureau-1-anfragen-ordnen` ROUGE (la grille mêlait les jours : `{sortiert.map(… <AnfrageKarte` à la base) → VERT.

## ② « Neu von Mitarbeitern » (KraftstoffMaEingang.jsx, à la place de gemeinsam/MaAnfragen dans le Leitstand)
Liste à hauteur bornée `min(55vh, 560px)`, `overflow-y: auto`, en-tête de groupe collant ; Tag / KW / Monat ; la Baustelle sur chaque ligne (plus de KW répétée par Baustelle). Banc `hotfix-bureau-2-ma-eingang` ROUGE → VERT.

## ③ « Ausgabe / Rückgabe » (KraftstoffAusgabeRueckgabe.jsx + ausgabeRueckgabe.js + repository.js)
- PREUVE (cas de la capture KW 44) : le Beleg est daté de son arrivée (`beleg.createdAt`, posé à l'eingereicht) — une Ausgabe de KW 44 dont le Beleg est arrivé en KW 45 disait « Beleg zurück » pendant que Rückgabe (KW 44) était vide : c'était juste, mais muet. FAUTE RÉELLE trouvée à côté : l'ARGENT RENDU se rangeait au jour de l'ANFRAGE (pas de date de remboursement sur la carte).
- Corrigé : le magasin porte `rueckzahlungAm` (erledigtAm de la réclamation soldée) ; la Rückgabe se range au jour d'arrivée du Beleg ou du remboursement, jamais au jour de l'Anfrage ; sans jour d'arrivée : « ohne Eingangsdatum », compté à part ; la marque de l'Ausgabe dit « Beleg zurück am 03.11.2026 (KW 45) ».
- Vue : période Tag / Woche / Monat (◀ ▶, Heute) ; dedans Baustelle / Tag / KW avec compte ; filtres Baustelle et Stand ; les mots vides suivent le filtre (ROT #43).
- Banc `hotfix-bureau-3-rueckgabe-eingang` ROUGE (5, dont la date de l'argent rendu) → VERT. Bancs anciens ajustés à la nouvelle forme (intention gardée, dit ici) : `k1-kraftstoff-ausgabe-rueckgabe-kw` ⑤ (nom des composants montés) et fixture avec `rueckzahlungAm` ; `k1-kraftstoff-ar-stand` ③ (marque datée, comparée au début) et ④ (`worteVon={kraftstoffArWorte}`).

## Chiffres
- `TZ=Europe/Berlin npx vitest run src/modules/kraftstoff src/__tests__/audit-entscheid/q13c-belegpflicht-je-auszahlung.test.js src/__tests__/design.klassen-existieren.test.js src/__tests__/nur-deutsch-keine-maschinenuebersetzung.test.js` → 0 (151 fichiers / 1453 tests, après le merge 31g).
- `vite build` → 0. `ERZEUGEN=1 … gate-sweep` → 0 ; `kontrollen.mjs` → 0 au point fixe (3759 gestes, 0 faute, second tour 0 réécrit). Portes : `liens.mjs --plan --controle` → 0 ; `refus-motif-leer.mjs` → 0. Artefacts fabriqués non commités.
- Banc lauf4 du train : `kontrollen.test.js` ⑦ rouge AUSSI sur la prod 31g seule (motif `lohn/repository.js:602`, pas à moi) ; `leser-anker-poser` ⑬ et `liens` ⑦ = artefacts en retard que la chaîne refait (relancer liens.mjs + leser-anker-poser.mjs → 0 ; mesuré puis reverté).
- eslint du module : 5 erreurs ANCIENNES (LeitstandBelege:239, VerbrauchWoche:125 — corrigées sur m1/c-kraft-1111, wagon 32), aucune neuve.

- Train 32a (coord/train-ecrans-5 @3ec56f5625) : déjà contenu dans le 31g, donc dans cette branche (`git merge-base --is-ancestor` → vrai). Rien à fondre de plus.

- Sur la TÊTE mergée (31g fondu) : `vite build` → 0 ; gate-sweep → 0 ; kontrollen → 0 puis 0 (point fixe) ; PORTE1 → 0 ; PORTE2 → 0. Artefacts remis (`git checkout -- docs src/diagnose/gate-sweep.json`).

## Mesure Playwright LOCALE (vite 127.0.0.1, monde démo `?dev=dispo`, profil Geschäftsführung, réseau coupé hors 127.0.0.1)
Identique à 1366×768 et à 1920×1080 :
- ① 7 onglets Kraftstoff ; sélecteur présent. Tag : `offen` Mo 09.11 (1), Di 10.11 (2), puis `entschieden` Di 10.11 (2), Mo 09.11 (5), Fr 06.11 (1). KW : KW 46 (3) / KW 46 entschieden (7) / KW 45 entschieden (1). Monat : November 2026 (3) / entschieden (8).
- ② `overflow-y: auto` ; max-height 422,4 px (55vh) à 1366×768 et 560 px à 1920×1080. Démo : 5 lignes sur 3 jours, 0 ligne hors d'atteinte. Liste gonflée à 65 lignes dans le DOM : scrollHeight 4468 pour une hauteur de 422 / 560, **0 ligne sur 65 hors d'atteinte** (scrollIntoView puis elementFromPoint).
- ③ Tag « Mi 11.11.2026 » : Ausgabe 0 / Rückgabe 1. Woche « KW 46 » : 6 / 6, groupes par jour. Monat « November 2026 » : 7 / 6, groupes par KW. Pas de défilement horizontal. La marque lit « Beleg zurück am 11.11.2026 (KW 46) ».
- Captures et script dans le scratchpad, non commités : les captures portent des noms de la démo.

## POINT D'ARRÊT
Points ①②③ codés, verts, mesurés en local à 1366×768 et à 1920×1080, poussés. Prochain : RENDU URGENT à A, copie à M2.
