# fix:v2_szenarien_knopf_stil_1220 — Szenarien mit echten Daten: die zwei Fragen im Stil der App

**Clé** : `read_from["fix:v2_szenarien_knopf_stil_1220"] = "an"`. AUS par défaut (absente), côté client seulement. Clé `fix:` : aucune ligne dans plan.js.
Lue par `src/modules/v2/ansicht/zwilling/szenarienKnopfStil1220.js` (`szenarienKnopfStilAn`), branchée sur une ligne existante de `V2Zwilling.jsx` (`V2Szenarien`).

**Empfehlung: an**. Indépendante des autres clés ; n'agit qu'avec `concept:v2_ecran_szenarien_1218` AN et la copie verrouillée (`concept:v2_echte_daten_1217` AN).

**Profil** : jedes Büro-Profil, das in der Zwilling-Steuerung den Reiter „Szenarien“ öffnet.

**Pourquoi** : captures R3 (ordre n°116, `docs/plan-1217/compte3/captures-r3/`). Dans l'onglet « Szenarien » (`ReglerSeite.jsx`, ligne 198 : V2Szenarien, V2Krise, Wahl), seul `V2Steuerung` pose `V2Z_CSS`, et il n'est monté qu'à l'onglet « Ziele ». En copie verrouillée, les deux questions réelles (« Wer fehlt im Büro? », « Einstellen oder schulen: was bringt es? ») gardaient donc le bouton du navigateur, gris et carré.

**Ce que fait la clé AN** : `V2Szenarien`, en copie verrouillée, pose aussi `<style>{V2Z_CSS}</style>` (la feuille du Zwilling, inchangée). Les boutons prennent le style des autres boutons du Zwilling. Rien n'est lu ni écrit, aucun calcul.

**Rückweg** : clé absente, illisible ou ≠ "an" → rien n'est ajouté ; HTML identique à l'octet (banc ①).

Lohn/Projekte : manuell, auf Wunsch des Chefs. Aucun lien.

## Valeurs par défaut
Aucune valeur à régler : un interrupteur.

## Preuve
`src/modules/v2/ansicht/zwilling/__tests__/szenarien-knopf-stil-1220.test.jsx` (UTC et Europe/Berlin) : ① AUS = octet pour 6 valeurs ; ② AN = la feuille posée une fois, les boutons inchangés ; ③ hors copie verrouillée, rien ne change.
Captures avant/après 390 et 1440 : `docs/plan-1217/compte3/captures-r3/szenarien-knopf-{vorher,nachher}-chefin-{390,1440}.png`.
