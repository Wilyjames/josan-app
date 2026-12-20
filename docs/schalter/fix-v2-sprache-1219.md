# fix:v2_sprache_1219 — V2 · Texte der Ausführung auf Deutsch: Schnittstelle, Schritt (AUDIT-14-15 E-L1 bis E-L4, 19.12)

**Clé** : `read_from["fix:v2_sprache_1219"] = "an"` — AUS par défaut (absente), client seulement. **Empfehlung: an** (correction de langue, aucun autre effet).
Lue dans la carte des clés que l'appelant passe déjà aux moteurs (`lage.karte`) : `src/modules/v2/ausfuehrung/ausfuehren.js`,
`src/modules/v2/ausfuehrung/tore.js`, `src/modules/v2/autonomie/zulaessigkeit.js`. Aucun import ajouté (moteurs purs), aucune migration.

**Profil** : wer die Ausführung eines Entscheidungsdossiers oder die Prüfung eines Autopilot-Schritts sieht (Geschäftsführung, Disposition, Einsatzleitung). Kein Lohn, keine Projekte.

**Ce que fait la clé** (textes seulement ; modus, domaine, niveau, protocole identiques) :

| Écart | Avant (AUS) | Après (AN) |
|---|---|---|
| E-L1 `ausfuehren.js:72` | « Keine Tür des Moduls angeschlossen. » | « Keine Schnittstelle des Moduls angeschlossen. » |
| E-L2 `tore.js:104` | « Kein bestehender Autopilot-Geste „…“: … » | « Kein bestehender Autopilot-Schritt „…“: … » |
| E-L3 `tore.js:129` | « Stufe n: Josan führt den bestehenden Geste aus. » | « Stufe n: Josan führt den bestehenden Schritt aus. » |
| E-L4 `zulaessigkeit.js` (punkte, point 1) | « Geste und eigene Schutzregel » | « Schritt und eigene Schutzregel » |

**Valeurs par défaut posées** : aucune valeur à régler ; les mots sont ceux de la colonne « proposition » de la source
`docs/plan-1217/audit/AUDIT-14-15.md` (l. 152-155, E-L1 à E-L4).

**Rückweg** : clé absente ou ≠ "an" (« aus », « AN », « true », vide) → les textes d'avant, à l'octet ; les moteurs `concept:v2_ausfuehrung_1216`
(« an » en prod) rendent exactement la même sortie qu'avant. En base : rien n'est écrit — après l'arrêt de la clé, rien ne reste.

**Banc** : `src/modules/v2/ausfuehrung/__tests__/sprache-1219.test.js` (UTC + Europe/Berlin).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Un geste de paie reste « Lohn bleibt beim Menschen » (texte inchangé).
