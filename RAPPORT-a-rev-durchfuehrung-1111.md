# RAPPORT a/rev-durchfuehrung-1111 — reprise M1.c-durch (11.11.2026)

## Fait
- Revue 14 (compte A) : décisions D1–D4, ⑤, H3 dans docs/revue-1111/durchfuehrung-tranche.md ; F04 corrigée (36eff07cf9, 0e8f54c015).
- Reprise M1.c-durch 04:45Z : a/mod-durchfuehrung-1111 @ff9e77aabb déjà contenue ; train ac82d59cc9 déjà contenu (derrière 0).
- Bancs rejoués sur la tête 9fab73b364.

## Bancs (codes nus)
- npx vitest run src/modules/durchfuehrung → 0 (47 fichiers, 508 tests)
- npx eslint src/modules/durchfuehrung → 0

## Migrations
- aucune

## Reste / en cours
- FAUTE P021-F6 (PraesenzKontrolle.jsx : (b) anwesend pour une Schicht future, (c) badge du mauvais rôle, message de refus) — reçue de M1.r15a, à instruire.
- Revue en profondeur (serveur, lenteur, collisions, CSS 390/820/1440) : à faire sur ce qui n'a pas été couvert par la revue 14.

## POINT D'ARRÊT
- Wagon rendu à A (tête de ce commit). Suite : P021-F6, puis revue en profondeur.

---
# SAUVEGARDE §8 (ordre de M1.chef-modules de relève, 11.11 ~09:00Z) — arrêt

## Rendu depuis la reprise
- RENDU à A (bus 20261111T035558Z-M1_c-durch-A-0z6g) : wagon @ff9b1d5d3d, 508 verts, eslint 0, aucune migration.

## FAUTE P021-F6 (reçue de M1.r15a, bus …-ycpp, ack « pris ») — INSTRUITE EN LECTURE, RIEN D'ÉCRIT, AUCUN BANC
- (b) « anwesend » pour une Schicht future : components/PraesenzKontrolle.jsx:683-687 — les boutons 🟢/🔴 ne dépendent que de `gesteSpalte` (:428 : darf && !zu && setAnwesen) ; `anwesenSetzen` (:529-622) ne regarde jamais l'heure. logic.js:201 `istFaellig` ne juge que la FIN de Schicht ; il n'existe pas de « a commencé ». L'appel du matin (S05, 06:02) se fait AU DÉBUT : la garde à écrire est « Schicht commencée » (jour + von), pas « finie ».
  Refuser le geste RÉDUIT ce qu'un profil peut faire → à livrer derrière un interrupteur AUS (PROTOCOLE §5), avec un mot clair au refus. Même règle que P022-1 (M1.c-zeit) : s'aligner sur son libellé.
- (c) badge : kontrolle.js:54-56 — `gemeldet` = une personne a `anwesend` ou `real` → « vom SAKRA gemeldet » quel que soit l'auteur. L'auteur est écrit dans state:anwesen[pk].name (PraesenzKontrolle.jsx:602 `name: akteur || drole`). Correction à faire : nommer le rôle de celui qui a saisi (libellé neuf dans STATUS_FARBE :45-49 et la liste kontrolle.js:32-37), banc rouge d'abord.
- (a) refus muet : l'échec de `anwesenSchreiben` EST dit (:604-606, `schreibFehlerText`). L'upsert `state:zeitbefunde` refusé ne part pas de ce fichier (seul import zeitbefund : `istMarkeNachKorrektur`, :36) — source à chercher côté hôte (App.jsx `mutiereAnwesen`) ou module zeitbefund ; part serveur déjà routée à M2.s-droits.
- Banc demandé (non écrit) : praesenz-einsatzleiter.rouge (monde scripts/r33/boot-bank ; harnais a/parcours-021-1111 @9dbd1a85ac, src/__tests__/parcours-021-1111/_bank021.mjs).

## Consignes reçues du chef (03:54Z, lues 09:02Z)
- Aucun commit avec ligne Co-Authored-By / nom de modèle : mes commits de reprise n'en portent pas.
- Gel lot C = seulement le banc que C a écrit dans ketten ; lots J/C : geler par fichier seulement si un commit « Lot J/C » le touche (git log <merge-base>..origin/<lot> -- <fichier>).

## POINT D'ARRÊT
- P021-F6 : écrire le banc rouge, puis (c), puis (b) derrière interrupteur AUS. Ensuite revue en profondeur (serveur, lenteur, collisions, CSS 390/820/1440) : PAS COMMENCÉE, pour les cinq modules.

## Reprise M2 (11.11, 13:00–13:25Z) — boîte M1.c-durch
- P052-2 (= P021-F6) : Präsenz-Kontrolle refuse de constater une Schicht à venir (kontrolle.setzen + boutons masqués). Banc parcours-052 tel quel 3/3.
- F22b eslint : import mort du banc lauf4/train4-durchfuehrung-rejeu-ohne-schrift ; `_altSt` n'existe plus sur la branche.
- PR-tl-c-01 : champs Ist qui suivent le serveur hors focus ; Tab sans frappe n'écrit rien. PR-tl-c-02 : présence relue après la boîte. Bancs de profil (m2/p-tl-c-1111) verts, NON committés (harnais scripts/profils-1111 pas à moi) ; PR-tl-c-03 (Zeiterfassung) reste rouge : module zeitbefund.
- P051-F2 (« bestätigt » sans nommer l'Einsatzleiter), F3 (setzen rend `krankmeldung`), F4 (`gesehen` : refus « Inzwischen festgestellt »), F6 (libellé lisible : style en ligne). Bancs parcours-051 F2/F3/F4 tels quels ; le banc F6 mesure styles.js (compte A), il ne peut pas verdir depuis le module : non committé.
- P055-F3 (part texte) : `objekt` dans korrekturPruefen/korrekturKontext ; la phrase « Schicht » reste (épinglée par 7 bancs). Banc neuf rouge→vert. La part écran (App.jsx) est chez A.u-app2 : elle doit passer `objekt: "Antrag"`.
- Bancs : src/modules/durchfuehrung + zeitbefund + voisins : 72 fichiers / 1282 verts ; eslint 0.
- À router : F3 côté écran (toast « Krankmeldung nicht angelegt ») = Zeiterfassung (zeitbefund) ; F4 côté écran (passer `gesehen`) = zeitbefund aussi.

## POINT D'ARRÊT (M2, 11.11 ~13:25Z)
Tête poussée = ce commit. Rien en cours. Boîte M1.c-durch : tout traité sauf P068-D4 (abschluss, voir ce rapport-là).
