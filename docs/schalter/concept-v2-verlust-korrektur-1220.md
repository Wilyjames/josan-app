# concept:v2_verlust_korrektur_1220 — Tafel: „Festgestellter Verlust“ ohne „keine Eingabe“, Korrekturen sichtbar (Konzept §6.4)

**Clé** : `read_from["concept:v2_verlust_korrektur_1220"] = "an"` — AUS par défaut (absente). Client seulement
(`src/modules/v2/ansicht/tafel/tafelWelt.js` `tafelBild`, module pur `tafel/verlust1220/verlustKorrektur1220.js`). Il faut AUSSI les clés de la Tafel
(`concept:v2_ecran_tafel_1219` + `concept:v2_chiffres_1219`, déjà AN en prod) : sans elles, l'écran n'est pas monté.

**Profil** : wie die Tafel (`concept:v2_ecran_tafel_1219` : die Leitung). Keine Mitarbeiter.

**Rückweg** : clé ≠ "an" → `tafelBild` rend exactement ce qu'il rendait hier (banc : `toEqual` contre un gold tiré de af681c95c5, même avec des unités fournies).
Aucune donnée écrite : retirer la clé suffit.

## Pourquoi
Concept 6.4, « Perte établie » : « Une absence de saisie ou un retard ne suffit pas. Conserver les corrections. » La ligne existait (`verlustFestgestellt`)
mais la Tafel ne lui donnait aucune entrée : « nicht gelesen ».

## Ce que fait la clé AN
- Entrée : des unités `{ id, stunden, durchfuehrung[], ln[] }` (chaque entrée `{ am, zustand }`) que la Tafel reçoit comme `quelle.verlustEinheiten`.
- Seul l'état courant « endgültig nicht erbracht » compte comme perte. « keine Eingabe » (ou rien) et « offen » (retard) ne sont **jamais** une perte ; une absence
  de saisie ultérieure ne remplace pas un état connu. L'entrée la plus récente (Durchführung et LN confondus) fait foi.
- Chaque changement d'état est gardé et dit : « Korrektur am TT.MM.JJJJ (LN): zuvor „endgültig nicht erbracht“, jetzt „erbracht“ (5 Std.) ». L'ancienne valeur reste visible.
- La ligne dit : « n Std. endgültig verloren (k Fälle) · o offen, nicht als Verlust gezählt · e ohne Eingabe, kein Verlust · c Korrekturen erhalten ».
- Des heures (Std.) et des nombres de cas : aucun montant, aucun nom, aucun motif.

## Grenze (déclarée) — BESOIN COORD2
La Tafel ne lit aujourd'hui NI la Durchführung NI le LN (les verdicts de la Lage n'en portent pas ; le constat d'exécution est propre à la paie/au Nachweis). Ce lot livre le
moteur et le prouve par banc ; tant que `V2Tafel.jsx` (ou `lageTor.js`) ne passe pas `verlustEinheiten`, la clé AN laisse « nicht gelesen ». Le lecteur des constats
(Durchführung + LN, sans paie) reste à poser par un lot qui touche `V2Tafel.jsx`.

**Empfehlung: an** (sans effet visible avant le lecteur) — client seul, AUS = octet. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`ansicht/tafel/tafelWelt.js`, `ansicht/tafel/verlust1220/verlustKorrektur1220.js` (pur, sous-dossier : le banc tafel-1219 ⑤ compte 5 fichiers dans tafel/), ligne dans `pilot/plan.js`.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ansicht/tafel/__tests__/verlust-korrektur-1220.test.js` (+ `.gold.json`).

## Standardwerte
Aucune valeur à régler.
