# Interrupteur `lohn:audit_fix_1208` — audit Lohn, correctifs visibles (M3, 08.12.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:audit_fix_1208"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `auditFix1208An()` (src/modules/lohn/auditFix1208.js) via `schalterAn`. Interrupteur client seulement, sans migration.
Ordre : staging d'abord, puis prod. Retour en arrière : supprimer l'entrée, effet immédiat.

**Aucun calcul de paie ne passe par cette clé** (`src/lib/lohn.js` et `src/modules/lohn/logic.js` intacts). Elle choisit un mois, ajoute ou lève un refus, ou répare un texte.

| N° | AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|---|
| 16 | `vorschussAbziehen` coupe dans le mois d'échéance même si la paie de cet homme y est déjà « freigegeben ». | Le mois passe par `lohnabzugZielMonat` (règle du 10.11, comme Kraftstoff et Fuhrpark) : premier mois non libéré. Montant inchangé. | antraege `m3-lohn-audit-fix-1208` |
| 18 | Plafond d'une coupe : ligne de paie trouvée par le nom seul ; sinon `null` (aucun plafond). | Repli sur `maId`. | lohn `m3-lohn-audit-fix-1208` |
| 21 | `lohnabzuege(mois)` : clé exacte ; `monatKey()` = mois de l'horloge de l'appareil. | Aussi une ligne datée « AAAA-MM-JJ » du mois ; mois de Berlin. **Effet** : une telle ligne confirmée, invisible jusqu'ici à l'écran, entre dans la liste que la paie lit (logic.js la compte déjà par `slice(0,7)`). | idem |
| 22 | Un Vorschuss déjà coupé peut partir à la corbeille (la paie ne voit plus la coupe). | Refus : « zuerst den Abzug im Lohn zurücknehmen ». | antraege |
| 27 | Avec `lohn:sperre_failclosed` AN, un verrou illisible se lit « abgeschlossen » ; l'écran propose alors de reporter la retenue au mois suivant. | Refus distinct « Sperrstand nicht lesbar » (Vorschuss, Fuhrpark), sans proposition de report. N'agit que si `lohn:sperre_failclosed` est aussi AN. | les deux |
| 28 | MaPlan : la lecture du verrou est coupée à 800 ms → un mois clos lu lentement passe pour ouvert. | Plus de course : on attend la lecture. | lohn |
| 29 | Mois en clé brute (« 2026-11 ») dans les toasts/puces Fuhrpark et le toast de report Kraftstoff. | Nom du mois (`monthLabel`). | lohn |
| 30 | Confirmation Kraftstoff : « vom nächsten Lohn abgezogen ». | « mit dem Lohn <mois de la retenue> … (sinon le prochain mois ouvert) ». | lohn |
| 32 | Cloche `ist_nach_abrechnung` sans `ziel` : le clic ne mène nulle part. | `ziel: { view: "lohnauto", tab: "monat", monat }`. | lohn |
| 33 | Onglet Abzüge (sans mois) : toutes les décisions Fuhrpark depuis T07, sans ordre. | Décisions des Lohn-Monate en cours et à venir, plus récentes d'abord. | lohn |

Hors clé (vrais bugs, passent sans interrupteur) : n°1, 2, 3, 4, 5, 10, 11, 12, 13 — voir le rapport de la branche `m3/lohn-audit-fix-1208`.
