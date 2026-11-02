# RE-MESURE 24.10.2026 · Ligne S5B · compte `p-rolle-fahrgemeinschaft`

Chapitre 13 (S064 Vorschläge, S065 Fahrten à la main, Probleme « conducteur
indisponible », S067 fin/correction de trajet + Statistik), les 5 contrôles
`DEP-fahrgemeinschaft-M0x`, la part de X16 (375 px + langues), X12
(persistance) et X18 (périodes/DST) sur les écrans du compte, et la part de
chapitre 29 sur ce même compte.

Mesure jouée au niveau `BROWSER_STAGING` (Playwright, harnais
`scripts/sim5/`), staging en ligne, build servi relu sur chaque capture.
Aucun autre compte touché. Aucune purge ni bascule globale. Écriture
seulement sur des objets d'exercice neufs (TRIP-B, TRIP-C, un favori) —
TRIP-A (déjà semé par une autre ligne/session) n'a pas été modifié.

Scripts et données brutes : `scripts/sim5/mesure-s5b-*.mjs`,
`REMESURE-24-10/S5B/mesure-*.json`, captures sous
`REMESURE-24-10/S5B/evidence/`.

## ÉCARTS (preuve d'écran)

| # | Instance | Écart | Preuve |
|---|---|---|---|
| E1 | DEP-fahrgemeinschaft-M01 (candidat, non corrigé) | TRIP-A (02.11.2026, « Musterstadt A - déroulement nominal », conducteur Alice Muster/M01, SIM5-VA, 07:00) existe sur l'écran mais **sans le passager M02 (Benoit Muster)** que `paket/03-FIXTURE-5-MA.json#trips[0]` prévoit (`passengers:["M02"]`). La carte affiche « 🧑‍🤝‍🧑 noch niemand » et « 0 PLATZ/PLÄTZE FREI ». Objet volontairement **non modifié** ici (prudence inter-lignes, CONSIGNES §0 quater — TRIP-A semblait déjà semé par une autre session) : signalé à la coordination pour arbitrage, pas corrigé par S5B. | `mesure-kw45.json` → `jours["2026-11-02"].texte_fahrten` ; `evidence/KW45/fahrten-2026-11-02.png` |
| E2 | S067 / Statistik — chiffres hors scénario | Le volet Statistik calcule et affiche des totaux (BESTÄTIGT 35, FAHRZEUGE VERMIEDEN 39, Auslastung 21 %, Ersparnis geschätzt 46,98 €, 9 Probleme, 2 beendet) **entièrement issus d'une campagne antérieure (VT2609)** : aucune Fahrgemeinschaft SIM5 n'est encore « Bestätigt », donc ces chiffres ne peuvent pas (encore) être confrontés au Soll SIM5. Le calcul lui-même ne casse pas (pas de NaN/undefined) — ce n'est pas un défaut de calcul, c'est un jeu de données étranger resté visible sur l'écran de mesure. À noter pour la coordination : le staging porte encore des objets `VT2609-*` (9 Probleme ouverts, 1 Papierkorb à 10 entrées) qui se mélangent visuellement aux objets SIM5 fraîchement créés sur le même écran. | `mesure-brute.json` → `onglets.statistik.texte_1440`, `onglets.probleme.texte_1440` ; `evidence/S5B-statistik/desktop-1440.png` |

Aucun autre écart prouvé à l'écran sur le périmètre S5B à cette date. Les
autres candidats possibles (ex. temps de réponse, formulation) n'ont pas été
observés : pas de troisième ligne faute de preuve.

## BLANCS (cause nommée)

| # | Instance / contrôle | Blanc | Cause exacte |
|---|---|---|---|
| B1 | S064 (toutes assertions P01-P05, N01-N02) | `VORSCHLÄGE (0)` / « Keine offenen Vorschläge » / « — an diesem Tag niemand zu zweit — » sur T0 (24.10.2026) **et** les 5 jours de KW45 (02-06.11.2026) | L'Einsatzplanung/Wochenplan de Baustelle A/B/C pour KW45 n'assigne encore personne (M01-M05) sur ces jours ; l'algorithme d'analyse n'a personne à grouper. Chapitre 5-6 (S027-S031), hors périmètre du compte fahrgemeinschaft, porté par S1 (semeur du monde). |
| B2 | S065.P02 « le même objet s'ouvre chez conducteur et passagers » | Non joué | Nécessite les comptes `p-sim5-m01..m05`, exclusifs à S1 (règle des comptes, PERIMETRES-SIM5.md). S5B ne détient qu'un seul compte, `p-rolle-fahrgemeinschaft`. |
| B3 | S065.P03 « chaque participant répond par les gestes proposés » | Non joué | Même cause que B2 — réponse passager/conducteur se fait depuis leur propre compte Mitarbeiter. |
| B4 | Probleme — « conducteur indisponible » (fahrer_ausgefallen, chapitre 13/S066 dans le découpage du brief) | Aucun cas de ce type dans les 9 Probleme ouverts | Les 9 cas ouverts sont tous `PASSAGIER OHNE LÖSUNG`, datés 2026-09-24 au 2026-10-07, référençant des objets `VT2609-B0x` et des personnes hors fixture (Burak Şahin, Kamil Nowak, Ioana Dumitru ; M15/M07/M12, pas M01-M05) — reliquats de la campagne VT2609, pas des données SIM5. Le mécanisme `data-anker="einsatzleiter-fg-fahrer-fehlt"` existe dans le code (`FgProbleme.jsx`, type `fahrer_ausgefallen`) mais se déclenche depuis un autre domaine (Fuhrpark/Einsatzplanung — un conducteur qui quitte l'entreprise, ou un véhicule indisponible) hors du compte fahrgemeinschaft et hors périmètre S5B. Aucune préconditon SIM5 ne l'a encore produit. |
| B5 | S067.P01-P04 (durchgeführt, reprise motivée, fin/réactivation, Statistik confronté aux états) | `ENTSCHIEDEN AN DIESEM TAG` vide sur T0 et toute KW45 | Dépend de S064 (aucune proposition confirmée, voir B1) : rien n'est encore `Bestätigt`, donc rien à marquer `durchgeführt` ni `beenden`. |
| B6 | DEP-fahrgemeinschaft-M02 | Aucun objet | Passager M02 absent de TRIP-A (voir ÉCART E1) — même cause, candidat non arbitré. |
| B7 | X16 — langues des 5 salariés sur l'écran Fahrgemeinschaft (volet Mitarbeiter) | Non joué | Comptes `p-sim5-m0*` exclusifs à S1 (même règle que B2/B3) ; S5B ne mesure que le volet bureau. |
| B8 | X18 — majoration horaire/repos sensibles au changement d'heure | Sans objet sur cet écran | Le module Fahrgemeinschaft ne calcule aucune durée de travail ni Zuschlag nocturne (c'est `src/lib/arbzg.js`/`lohn.js`, périmètre O2) ; la part calendaire (le champ Tag traverse correctement Sa 24.10 → So 25.10 → Lu 26.10 sans décalage) a été vérifiée et est conforme — voir PASS ci-dessous. `BLANC-O2-X18-ZUSCHLAG-01` est de toute façon déjà fermé par la coordination le 21.10 pour la part horaire. |
| B9 | S141.N02 « un lien partagé n'ouvre pas un objet interdit au destinataire » | Non joué | Nécessite un second compte receveur (p. ex. un compte hors périmètre fahrgemeinschaft) pour vérifier le refus ; hors règle des comptes de cette ligne. |

## Pour mémoire — ce qui est confirmé PASS à l'écran (hors des deux colonnes contractuelles, utile à la coordination)

- **S065.P01** (le trajet conserve ses champs) et **S065.P04** (le
  responsable relit qui est réellement prévu) : PASS. TRIP-B (Musterstadt B,
  03.11.2026, Cem Muster/M03, SIM5-VB, 07:00→07:45 après correction,
  Betriebshof, passagère Daria Muster/M04 ajoutée) et TRIP-C (Musterstadt C,
  04.11.2026, Elena Beispiel/M05, SIM5-VC, 07:00, Betriebshof, aucun passager
  — conforme à la fixture) créés par geste d'exercice, relus identiques après
  rechargement complet de page. Preuves : `mesure-s065.json`,
  `mesure-tripc.json`, `evidence/S065/`, `evidence/TRIP-C/`.
- **Correction d'un trajet** (« ✎ Fahrt bearbeiten ») : PASS, testé isolément
  sur TRIP-B (Abfahrt 07:00 → 07:45), requête `PATCH .../app_state` à 200,
  valeur relue identique après rechargement. Preuve : `mesure-correction.json`,
  `evidence/S065-correction/`.
- **DEP-fahrgemeinschaft-M03, -M04, -M05** : PASS — conducteur/passagère
  retrouvés avec identité, véhicule et période justes (voir ci-dessus).
- **X16 — 375 px** : PASS. Écran lisible à 375 px (onglets repliés sur deux
  lignes, libellés au-dessus des champs, formulaire « Neue Fahrt » entièrement
  utilisable). Le bouton flottant « Lage » (`jd-knopf`) et le champ « Ziel
  (Baustelle) » ne se chevauchent **pas** en réalité (mesure directe des
  rectangles DOM : knopf y 688-744 px, champ y 768-812 px) — l'apparence de
  recouvrement vue sur une première capture plein-page était un artefact de
  la capture « page entière » de Playwright (un élément `position:fixed`
  s'y rend à sa coordonnée de viewport, pas répété à l'écran réel), pas un
  défaut d'écran. Vérifié avant d'écrire un écart (CONSIGNES §0 : la preuve
  d'écran prime sur un premier indice). Preuves :
  `evidence/X16-375PX/fahrten-375px.png` (capture plein-page, trompeuse) +
  contrôle de rectangle en viewport réel (voir journal de mesure).
- **X16 — langues du bureau** : PASS. Le sélecteur de langue du compte
  fahrgemeinschaft propose Deutsch, Français, English, Türkçe, Polski, Română
  (l'anglais du bureau est bien configuré). Preuve : capture
  `langue-ouverte` (journal de mesure, non committée — capture d'écran
  ponctuelle de contrôle, reproductible par `scripts/sim5/comptes.mjs`).
- **X12 — persistance** : PASS. Les « Regeln » de Statistik et un favori
  ajouté sur l'écran Fahrgemeinschaft sont relus identiques après
  rechargement complet de page. Preuves : `mesure-brute.json` →
  `x12_persistance`, `mesure-ch29-favoris.json`.
- **Chapitre 29, part S5B** : recherche globale (🔎), favoris, et « Mein
  Konto » → section `🔔 BENACHRICHTIGUNGEN` tous accessibles et fonctionnels
  sur le compte fahrgemeinschaft. Preuves : `mesure-brute.json` →
  `chapitre29`.
