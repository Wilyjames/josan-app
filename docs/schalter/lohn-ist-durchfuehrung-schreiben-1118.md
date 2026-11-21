# Interrupteur `lohn:ist_durchfuehrung_schreiben_1118` — l'Istzeit du Lohn ne rattrape QUE la Durchführung (18.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:ist_durchfuehrung_schreiben_1118"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `istDurchfuehrungAn()` (src/modules/zeitbefund/istDurchfuehrung.js), via `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration, sans SQL.
**Seul M6 allume.** Ordre : staging d'abord (essai R9 paie), puis prod.

## Pourquoi
Ticket M6 (18.11.2026). La preuve ROLLBACK de `lohn:ist_schritte_schreiben_1117` montre que l'étape ① (Bestätigung en procuration) est REFUSÉE au rôle lohn (42501, droit « Bestätigungen (stellvertretend) »). Donner ce droit serait un changement de droits : M6 ne le fait pas. Décision M6 : la clé ne fait QUE l'étape ② (Durchführung) ; la Bestätigung reste au Disponent ; si elle manque, l'écran le dit clairement et rien n'est tenté.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Comportement de `lohn:ist_schritte_schreiben_1117` (AUS en prod : l'Istzeit est écrite, rien d'autre). | Istzeit **libérée** (marque « ok », von, bis) par le canal « lohn », rôle de SESSION « lohn » : la Bestätigung n'est JAMAIS écrite. **STRICT (décision M6, 18.11)** : la Durchführung « durchgeführt » n'est rattrapée QUE si la Schicht est « bestaetigt » (`durchfuehrungRepository.setzen`, motif « durch Lohnbuchhaltung (Istzeit) », un statut posé par un humain n'est jamais écrasé). Schicht « offen », « abgelehnt » ou « pendeln » : RIEN n'est tenté ; `schritte` porte `fehlt: Bestätigung durch den Disponenten`, `nicht bestätigt: abgelehnt` ou `nicht bestätigt: pendeln`, et l'écran Zeiterfassung (« freigeben ») avertit : « Ist-Zeit freigegeben. Schicht offen — die Bestätigung macht der Disponent. Keine Durchführung gesetzt. » / « … Schicht abgelehnt — keine Durchführung gesetzt. » / « … Schicht nicht bestätigt (pendeln) — keine Durchführung gesetzt. » La procuration du rôle lohn (`istSchrittBestaetigung`) est fermée sous cette clé, même si l'ancienne clé est AN. L'assistant et PraesenzKontrolle rendent le même rapport sans texte (accepté M6). | écriture (Durchführung seulement) | `src/__tests__/lohn-1117/ist-durchfuehrung-schreiben.test.js` |

Garde de rôle et canal : inchangées (voir `lohn-ist-schritte-schreiben-1117.md`). Aucun droit changé, aucune migration.
Si les deux clés sont AN, celle-ci l'emporte (pas de Bestätigung). L'ancienne clé peut rester AUS.

## Basculer
```sql
update public.app_config set value = value || '{"lohn:ist_durchfuehrung_schreiben_1118": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging, compte Lohn) : une Schicht confirmée par le Disponent, Istzeit libérée → Durchführung « durchgeführt » ; une Schicht « offen », refusée ou « pendeln » → l'avertissement s'affiche, ni Bestätigung ni Durchführung n'est écrite.
Retour en arrière : supprimer l'entrée. Les Durchführungen déjà posées restent (constat remis à « offen » par le geste habituel).

## Le « fehler: » muet — corrigé (19.11.2026, condition M3 n° 3, M3.paie sdii)
Sous AN, deux pannes affichaient le message vert « Ist-Zeit freigegeben — … » :
- la lecture de la Bestätigung tombe, ou la Schicht est introuvable (`schritte.bestaetigung = "fehler: …"`) ;
- la Schicht est confirmée mais la Durchführung ne s'écrit pas (`schritte.durchfuehrung = "fehler: …"`).
Dans les deux cas rien n'était faux en base, mais l'écran se taisait. Maintenant `istDurchfuehrungHinweis` rend un avertissement (`warn`) :
- `IST_BESTAETIGUNG_UNLESBAR_TEXT` : « Ist-Zeit freigegeben. Die Bestätigung konnte nicht gelesen werden — keine Durchführung gesetzt. Bitte neu laden und erneut prüfen. »
- `IST_DURCHFUEHRUNG_FEHLER_TEXT` : « Ist-Zeit freigegeben. Die Durchführung konnte nicht gesetzt werden — bitte erneut versuchen. »
`fehler: kein_lohn` (la garde de rôle : aucune étape tentée) reste comme aujourd'hui. AUS : identique à aujourd'hui. Aucune écriture ne change.
Banc : `src/__tests__/lohn-1117/ist-durchfuehrung-schreiben.test.js`, vraies pannes (lecture et écriture) simulées sur le vrai chemin `istSetzen`, Berlin et UTC.

## Essai R9 (staging) — trois défauts corrigés (19.11.2026, HF ist-durch R9)
Sous AN seulement. AUS (clé absente ou autre valeur) : identique. Aucune écriture nouvelle, aucun montant ni calcul touché.
- **Lecture de la semaine tombée** (`planungRepository.readWeek`, ou un module qui ne se charge pas) : l'erreur était avalée par `zeitbefund/repository.js` (`schritte = null`) et l'écran disait vert. Maintenant `schritte` porte `fehler: …` et l'écran affiche `IST_BESTAETIGUNG_UNLESBAR_TEXT` (texte ci-dessus). Rien n'est écrit.
- **Écriture de la Durchführung mise en file** (erreur 500, coupure) : `sSet` se résout et la file renvoie seule. Avant, le rapport disait `gesetzt` et l'écran vert. Maintenant (instantané de la file avant/après, `lib/nichtGesendet.js`) `schritte.durchfuehrung = "wartet: noch nicht gesendet"` et l'écran affiche « Ist-Zeit freigegeben. Die Durchführung ist noch nicht gesendet — sie wartet auf diesem Gerät und wird automatisch nachgesendet. » L'envoi automatique reste. Le refus 403 garde son message (`IST_DURCHFUEHRUNG_FEHLER_TEXT`).
- **Durchführung « nicht durchgeführt » posée à la main** : elle n'est pas écrasée (inchangé), mais `wochenStatus` saute cette Schicht, et l'écran disait « Schicht offen ». Maintenant `schritte = "schon: Durchführung von Hand gesetzt"` et l'écran affiche « Ist-Zeit freigegeben. Die Durchführung wurde schon von Hand gesetzt und bleibt, wie sie ist. »
Banc : `src/__tests__/hf-istdurch-r9-1119/` (rouge sur f406d4fdea, vert après).
