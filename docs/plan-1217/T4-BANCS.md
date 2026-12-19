# T4 — bancs de la Lage V2 (QUELLEN, 19.12.2026)

Lot `reprise/quellen-t4-lage-1219`. La Lage V2 (`V2LageKopf.jsx`, `lage/V2LageVoll.jsx`) reçoit le RÉSULTAT de la semaine par la prop `lage`. Ce résultat est calculé par l'hôte `Leitstand.jsx` (`leitstandPremium/lageErgebnis.js`). La Lage n'importe plus `leitstandPremium/modell.js` (tuyau T4 → `woche.js` coupé).

**Aucun banc d'un autre lot n'est modifié. L'aide `_lageMit.js` prévue au plan n'a pas été nécessaire.**
- Sans hôte, la Lage rend exactement ce qu'elle rendait avec `daten: null` (empreintes HTML identiques, UTC et Berlin).
- Aucun des 42 bancs qui montent la Lage ne dépendait des chiffres calculés.
- Les 42 ont été rejoués sur la branche, UTC + Berlin.
- Sept étaient déjà rouges sur l'essai `d3a0217aac` ; ils échouent sur les MÊMES tests (titres comparés) : c2-zugang-1219-chromium, liste-karte-1219, sprache-1219, lage-null-1219, c2-maquette-tafel, montages-c2-1219, warum-1218.

**Pour les propriétaires** : un NOUVEAU banc qui monte la Lage avec de vraies données et vérifie des chiffres doit passer la prop `lage`. Il la calcule avec `lageErgebnis(daten, faelle, heute)` de `leitstandPremium/lageErgebnis.js`, sous la clé `concept:v2_ecran_lage_1217` AN.
- Le banc doit rester hors de `src/modules/v2` s'il importe ce fichier ; sinon, il passe un résultat préparé.
- Sans `lage`, la Lage affiche « nicht gemessen », comme avec `daten: null`.

Fichiers touchés par T4 (lignes complétées seulement) :
- `Leitstand.jsx` l. 343 et 347 : entrées « T4 » de `LEITSTAND_ERGAENZUNGEN` ;
- `V2LageKopf.jsx` l. 12, 18, 20 ; `V2LageVoll.jsx` l. 12, 144, 145 ;
- les gardes keine-paie, keine-paie-jsx et zeit, qui ne font que rétrécir ;
- le banc `src/__tests__/quellen-t4/lage-ergebnis-t4-1219.test.jsx`.
