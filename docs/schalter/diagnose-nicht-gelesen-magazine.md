# diagnose:nicht_gelesen_magazine — die nicht gelesenen Speicher des Werksresets bleiben am Bildschirm stehen (T44 K2, 17.11.2026)

**Clé** : `read_from["diagnose:nicht_gelesen_magazine"] = "an"` — STANDARD AUS (absente). Clé client, sans migration.
Lue par `src/modules/diagnose/nichtGelesenMagazine.js` (`NICHT_GELESEN_MAGAZINE`, `nichtGelesenMagazineAn`, « Le seul lecteur de l'interrupteur (standard AUS) ») ; affichée par `src/modules/diagnose/components/DiagnoseView.jsx` (`nichtGelesenHinweis`).
Commit d'origine : c7c0b98a84 (« t44a : cueille K2 @85b2b608e7 », 17.11.2026). Fiche écrite le 19.12.2026 par C2-FICHES-POSE-N (compte 2) : la clé était lue par le code sans fiche (C2-MANIFESTE-V2, tableau « sans fiche »).

**Profil** : nur Profile mit dem Recht `diagnose` („System-Health“, Gruppe System, `src/lib/rechteKatalog.js`) — der Bildschirm Diagnose mit dem Werksreset. Keine Namen, keine Beträge.

## Ce que la clé ouvre
Phrases du code (`nichtGelesenMagazine.js`, en-tête) : « werksReset ne réécrit pas un magasin mixte dont la relecture n'est pas sûre et le nomme dans son retour (`nichtGelesen`, demo/global.js ; H3 tour 5/6). DiagnoseView ne le disait que par un toast, qui s'efface. Sous `diagnose:nicht_gelesen_magazine` (STANDARD AUS), une ligne d'alerte reste sous le bouton, avec le texte de la maison (werksResetNichtGelesenText), jusqu'au Werksreset suivant. »
- `nichtGelesenHinweis(r)` : `{ text, magazine }` pour un retour de werksReset qui nomme des magasins non relus ; sinon `null` (et toujours `null` sous AUS).
- Banc : `src/__tests__/t44-k2/k2-diagnose-zeigt-nicht-gelesene.test.jsx`.

**Rückweg** : clé absente ou ≠ "an" → `nichtGelesenHinweis` rend `null` : « AUS : rien (le toast seul, comme au gel) », l'écran Diagnose est identique à celui d'avant. En base : rien n'est écrit par cette clé (la ligne vit dans l'état de l'écran) ; après l'arrêt, rien ne reste et rien n'est à défaire.

## Valeurs par défaut posées (sources)
- Aucune valeur à régler : le texte est celui de la maison, `werksResetNichtGelesenText` (`src/modules/demo/werksResetSicher.js`) ; la liste des magasins est celle que rend `werksReset` (`r.nichtGelesen`, `src/modules/demo/global.js`).
- Durée d'affichage : « jusqu'au Werksreset suivant » (en-tête du code).
- Aucun signal de `src/modules/signale1216/signalPlan.js` n'est créé : la ligne reste à l'écran Diagnose, rien n'est envoyé.

**Empfehlung: an** — affichage seul, sur le seul écran Diagnose : un magasin que le Werksreset n'a pas relu reste dit « nicht gelesen » à l'écran au lieu d'un toast qui s'efface (règle du dépôt : « ce qui n'est pas lu est dit nicht gelesen »). Ni écriture, ni réseau, ni réglage.
