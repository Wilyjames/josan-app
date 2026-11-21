# R8 · n°31 fix/k1-urlaub-jahreswechsel@b621430c68 — VERDICT : ABSORBÉ (aucune réécriture)

M8.material, 21.11 (OUI de réécriture M3 ji33). Base comparée : HN5 726322de76 (prod). Lecture seule ; aucun code poussé, aucune clé neuve.

## Mesure
Bancs AJOUTÉS par l'ancienne tête : k1-urlaub-jahreswechsel-18-h1-h4 (18 cas) et k1-urlaub-delta-rot-qcm-u1-u3 (17 cas), copiés sur HN5 (bancs seuls).
- HN5, carte telle qu'en prod (clés LU éteintes) : ROUGE 29/35.
- HN5, clés du couloir LU allumées (`luSchalterAlleSetzen(true)`, copie temporaire du banc) : 27/35 VERTS, 8 rouges.

Le comportement de la tête est donc DÉJÀ en prod, derrière la clé existante `urlaub:jahreswechsel_18h` (couloir LU, P1 P37 « 18-H1/H4 passage d'année + QCM U2 + bouton pour tous »), avec T41 VW-18 (titre du profil MA) et audit2 restes R5 (le report consommé avant le 01.04 ne meurt pas).

## Les 8 rouges restants (clés LU allumées) : forme, pas comportement
| cas du banc | ce que le banc épingle | ce que fait la prod (HN5) |
|---|---|---|
| ROT① k1676 ⑨ | la chaîne exacte `await spure({ ...jahreswechselSpur(...), aktion: "urlaub_jahreswechsel" })` ×2 | les DEUX portes (formulaire, première lecture) écrivent `aktion: "urlaub_jahreswechsel"` en littéral, sous une autre écriture (repository.js l.2128, l.2155) |
| ROT① liens ④ | le bouton appelle `vw.urlaubJahrUebernehmen(...)` | le bouton appelle la MÊME porte, `verwaltungRepository.urlaubJahrUebernehmen(...)` (UrlaubJahreswechselKnopf l.61) ; aucune porte neuve (`urlaubJahreswechselAlle` absent) |
| ROT② Lesefehler | la ligne `faktenSperre([a, b, c]).then(...)` dans le Reiter | le Reiter compte les trois lectures (Anträge, Bürotage, Stammdaten) ; un échec pose `faktenDa=false`, `faktenFehler=true` ; la fiche n'écrit aucun passage sans les faits (VerwaltungBereich l.1752–1756, l.1860) ; le bouton est désarmé et dit pourquoi (Knopf l.71) |
| U2 Schirm | une ligne exacte de propagation du Hinweis dans le formulaire | champ `data-testid="verwaltung-urlaub-hinweis"`, état `verwaltung-urlaub-hinweis-stand`, le Hinweis ne part que s'il a changé (VerwaltungBereich l.1880, 1887, 1898, 2124) — les cas U2 de calcul sont VERTS |
| U3 2026 | l'export `uebertragVerbraucht` (helper pur) | la même règle vit dans `uebertragWirksam` (logic.js, appelée par `urlaubRest`) ; l'assertion de comportement du même cas (24 + 2 − 2 = 24) est VERTE, seul l'appel du helper lève « is not a function » |
| 18-H4 « ohne Tasche » | `urlaubKontoAnzeige(k, now)` SANS options replie l'année | en prod, le repli complet se demande en passant `{ standard, belegtDurch }` sous la clé (logic.js `urlaubKontoAnzeige`) ; tous les écrans qui l'utilisent les passent (urlaubRestAnzeige, Liste l.2046, profil MA) |
| 18-H1/H4 MA-Profil | `const yr=konto.jahr||now.getFullYear();` dans App.jsx | `urlaubMaKonto(kontoRoh,now,{standard:std,belegt:belegtU})` : sous la clé, le compte montré est celui que le passage écrira et le titre porte SON année (App.jsx, T41 VW-18) |
| 18-H1/H4 Urlaub-Verwaltung | regex `urlaubKontoAnzeige(kRoh, now, { standard: std, belegtDurch: belegt })` | `urlaubKontoAnzeige(..., now, kontoOpts(m.id))` sous la clé (VerwaltungBereich l.2046) : la liste et la fiche donnent contrat et faits |

## Décision
- ABSORBÉ : rien ne manque qui soit du comportement. Réécrire pour faire passer ces 8 repères voudrait recopier la forme de l'ancienne tête (interdit : « ne pas réimporter la tête ancienne ») ou poser un second interrupteur sur les mêmes réglages (interdit).
- Ce qui reste à décider n'est pas un lot : l'ALLUMAGE de `urlaub:jahreswechsel_18h` (G3, M3), aujourd'hui AUS en prod. Avec elle éteinte, les 29 rouges sont l'app d'hier, voulue.
- `lohn:urlaub_regel` (P54 d1/d2) : non touchée par ces bancs ; rien à y faire pour R8.
