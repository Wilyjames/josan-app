# Interrupteur `lohn:audit_fix_1208` — audit Lohn, correctifs visibles (M3, 08.12.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:audit_fix_1208"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `auditFix1208An()` (src/modules/lohn/auditFix1208.js) via `schalterAn`. Interrupteur client seulement, sans migration.
Ordre : staging d'abord, puis prod. Retour en arrière : supprimer l'entrée, effet immédiat.

**Aucun calcul de paie ne passe par cette clé** (`src/lib/lohn.js` et `src/modules/lohn/logic.js` intacts). Elle choisit un mois, ajoute un refus, répare un texte, ou retrouve par `maId` la ligne de paie qui plafonne une coupe (n°18).

| N° | AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|---|
| 16 | `vorschussAbziehen` coupe dans le mois d'échéance même si la paie de cet homme y est déjà « freigegeben ». | Le mois passe par `lohnabzugZielMonat` (règle du 10.11, comme Kraftstoff et Fuhrpark) : premier mois non libéré. Montant inchangé. (Le mois choisi par l'issue « Auf <Folgemonat> buchen? » y passe déjà sous AUS : n°2, hors clé.) | antraege `m3-lohn-audit-fix-1208` |
| 18 | Plafond d'une coupe : ligne de paie trouvée par le nom seul ; sinon `null` (aucun plafond). | Repli sur `maId`. | lohn `m3-lohn-audit-fix-1208` |
| 22 | Un Vorschuss déjà coupé peut partir à la corbeille (la paie ne voit plus la coupe). | Refus : « zuerst den Abzug im Lohn zurücknehmen ». | antraege |
| 27 | Avec `lohn:sperre_failclosed` AN, un verrou illisible se lit « abgeschlossen » ; l'écran propose alors de reporter la retenue au mois suivant. | Refus distinct « Sperrstand nicht lesbar » (Vorschuss, Fuhrpark), sans proposition de report. N'agit que si `lohn:sperre_failclosed` est aussi AN. | les deux |
| 29 | Mois en clé brute (« 2026-11 ») dans les toasts/puces Fuhrpark et le toast de report Kraftstoff. | Nom du mois (`monthLabel`). | lohn |
| 30 | Confirmation Kraftstoff : « vom nächsten Lohn abgezogen ». | « mit dem Lohn <mois de la retenue> … (sinon le prochain mois ouvert) ». | lohn |
| 32 | Cloche `ist_nach_abrechnung` (zeitbefund) sans `ziel` : le clic ne mène nulle part. | `ziel: { view: "lohnauto", tab: "monat", monat }`. | lohn |
| 33 | Onglet Abzüge (sans mois) : toutes les décisions Fuhrpark depuis T07, sans ordre. | Décisions des Lohn-Monate en cours et à venir, plus récentes d'abord. | lohn |

Hors clé (vrais bugs, passent sans interrupteur) : n°1, 2, 4, 5, 10, 11, 12, 13 — voir le rapport de la branche `m3/lohn-audit-fix-1208`.
- n°2 : l'issue « Auf <Folgemonat> buchen? » du Vorschuss (mois clos) passe le mois proposé par `lohnabzugZielMonat` (`ausweg: true`), comme Kraftstoff et Fuhrpark. Chemin neuf, strict : sans maId, Freigaben illisibles, ou mois d'arrivée encore « freigegeben » → refus ; il n'écrit jamais dans un mois libéré.
- n°5 : la correction d'Ist après clôture (MaPlan) part en cloche `dispo:lohn` (jour + mois, `ziel: { view: "lohnauto", tab: "monat", monat }`) et laisse une ligne au Verlauf (`ist_korrektur_nach_abschluss`).

**Retirés après revue (08.12)** — le comportement d'avant reste, avec ou sans clé :
- n°3 (refus d'une retenue carburant sur mois clos) : le refus garde son verrou `monatsTor` (Gate Sweep ④, cellule LAUF4 « CLOSED MONTH »).
- n°21 (`lohnabzuege(mois)` sur une date complète, `monatKey` de Berlin) : changement d'entrée du calcul de paie — retiré de la branche et de la clé ; `kraftstoff/repository.js` est identique à la base.
- n°28 (course de 800 ms de MaPlan) : la course reste ; sans elle, hors ligne, la page attendrait environ 7 s.
