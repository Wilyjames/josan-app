# Interrupteur `ln:rechnung_rueckweg` (train 41, P3 P40 part ln, 14.11.2026)

Reprise de m2/fix-plan-1111 d438e14fbe (F-PLAN-08, audit plan 11.11).

- Où : `app_config.read_from["ln:rechnung_rueckweg"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code : `src/modules/ln/rechnungRepository.js` (`zuruecksetzen` @rueckweg, `lnRechnungRueckwegAn`), `src/modules/ln/rechnungInsPlan.js` (1 ligne).

## AUS (défaut) : comme aujourd'hui (le retour arrière ré-`bestaetigen`, sans le Zeitraum d'avant).

## AN
- Quand le plan refuse l'écriture d'une Zuordnung de Rechnung, l'état d'AVANT revient tel quel (Zeitraum, auteur, horodatage), sans seconde cloche.
- Journal : `rechnung_zuordnung_zurueckgesetzt` (mois clos notés : « erlaubt, aber verfolgt »).
- Aucun droit changé.

## Banc
`src/__tests__/t41-ln-a-1114/p40-rechnung-zuordnung-rueckweg.test.js` ; `src/__tests__/lauf4/befunde-05-monatssperre-nur-der-anfang.test.js` ① (5e porte déclarée).

## Écran
LN-Management › Rechnung zuordnen, quand le plan refuse (semaine absente, mois clos).

## Retour arrière
Retirer la valeur. Allumage par M4 seul, staging d'abord.

## Correctif du 14.11.2026 — le motif est obligatoire (Gate Sweep ⑤)
Le registre du train 41 a rougi `rechnungRepository.zuruecksetzen` sur ⑤ « MISSING REASON ».
La porte écrivait sans réclamer de motif, alors que ses deux sœurs du même magasin,
`ablehnen` et `aufheben`, le réclament depuis toujours (`Grund ist Pflicht`). Le Verlauf
recevait donc `grund: ""` : un retour arrière muet, illisible six mois plus tard.

Corrigé : `if (!clean(grund)) throw new Error("Grund ist Pflicht");`, en tête de la porte.
**Rien ne se ferme qui était ouvert** — le seul appelant vivant donne déjà un motif
(`rechnungInsPlan.js` : « Plan nicht gespeichert: … »). Un appel direct sans motif, qui
passait en silence, est désormais refusé avant toute écriture.

Banc : `src/__tests__/t41-ln-a-1114/p40-rechnung-zuordnung-rueckweg.test.js`, cas ④ et ⑤
(④ rouge avant le correctif : la porte acceptait et écrivait).
