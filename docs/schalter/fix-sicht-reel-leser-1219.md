# fix:sicht_reel_leser_1219 — V2 · Digitaler Zwilling · Karte : der Zustand jeder Schicht durch den Leser-Filter (I160b, sicht-1218 ④)

**Clé** : `read_from["fix:sicht_reel_leser_1219"] = "an"` — AUS par défaut (absente), client seulement. **Empfehlung: an**
(correctif de confidentialité, concept 16.5 : une seule porte entre le calcul et l'écran).
Lue par `src/modules/v2/ansicht/zwilling/reel.js` (`sichtReelLeserAn`). Aucune migration, aucune écriture, aucun réseau.

**Profil** : alle Profile mit Zugriff auf den Digitalen Zwilling · Karte (concept 10.3 ; nur Profile mit Recht „plan“ sehen die
Karte überhaupt) — jedes Profil sieht den Zustand einer Schicht nur, wenn der Leser-Filter (`anschluss/sicht.js`,
`verdiktFuerLeser`) ihm dieses Verdikt zeigt; sonst „zu bestätigen“. Ein Mitarbeiter sieht die Karte nicht.

**Écart corrigé** : `karteEcht` (COMPTE2 ffbf90b2dc) lisait l'état de chaque Schicht par `anzeigeEcht(…).zustand` SANS le
filtre de lecteur, alors que `unternehmenEcht`, dans le même fichier, passe chaque verdict par `verdiktFuerLeser`. Le banc
`anschluss/__tests__/sicht-1218.test.js` ④ (« une seule porte ») le relève : reel.js lit echt.js hors LAUF_LESER.

**AN** : l'état = celui du verdict filtré pour ce lecteur ; refusé par le filtre → « zu_bestaetigen ». Aucun autre champ ne change.

**Valeurs par défaut posées (Standardwerte)** : aucune valeur à régler ; le filtre est celui des droits existants (table
`role_permissions`, liste VERLAUF_RECHT de sicht.js). Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne lit ni
paie ni projet, aucun montant.

**Rückweg** : clé absente ou ≠ "an" → l'expression d'avant (`anzeigeEcht(v, l.a, null, l).zustand`), gardée à l'octet dans
la même ligne : la Karte est identique (banc ①, 5 valeurs AUS × 4 lecteurs). Rien n'est écrit : rien à défaire.

**Banc** : `src/__tests__/c2-sicht-1218-1219/reel-karte-filtre.test.js` (① AUS à l'octet, ② AN verdict par lecteur,
③ contre-épreuve). Besoin C1 lié : nommer `../ansicht/zwilling/reel.js` dans LAUF_LESER (`docs/plan-1217/compte2/besoins/I160/`).
