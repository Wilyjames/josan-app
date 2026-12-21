# fix:knopf_grund_rest_1220 — Ein Knopf, der nicht geht, sagt warum (die 6 letzten Knöpfe ohne Grund)

**Clé** : `read_from["fix:knopf_grund_rest_1220"] = "an"` — AUS par défaut (absente), client seulement. Lue par
`src/lib/fixKnopfGrundRest1220.js` (`knopfGrundRest`), même forme que `fix:knopf_grund_1220`. **Empfehlung: an**.

**Profil** : alle Profile, die diese Knöpfe sehen (Planspiel Innenansicht ; Vergleich · Strategie / Inverse ; Zwilling) — Büro, Disposition, Geschäftsführung.

**Ce que fait la clé** : le banc `src/__tests__/audit-knopf-ohne-grund.test.js` (S38) trouvait sur la prod `ef68217194` six
boutons qui refusent sans dire pourquoi. AN : un `title` (infobulle) seulement quand le bouton est refusé :
- Planspiel · Innenansicht « Zurück » : « Schon auf der obersten Ebene » ;
- Strategie / Inverse « 7 Tage früher » : « Schon der früheste Termin » ; « eine weniger » : « Mindestens eine » ;
- Zwilling, Reiter-Knöpfe ohne Ziel : « Reiter hier nicht verfügbar ».
Chaque fichier : une ligne d'import complétée et la ligne du bouton complétée (nombre de lignes inchangé).

**Rückweg** : clé absente ou ≠ "an" → `knopfGrundRest` rend undefined, l'attribut n'est pas rendu : octet identique. Rien
n'est écrit ni lu en base.

Lohn/Projekte : manuell, auf Wunsch des Chefs — aucun lien.

## Valeurs par défaut
Aucune valeur à régler : un interrupteur.

## Preuve
`src/lib/__tests__/fix-knopf-grund-rest-1220.test.jsx` ; `src/__tests__/audit-knopf-ohne-grund.test.js` 3/3 (UTC et Europe/Berlin).
