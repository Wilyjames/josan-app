# Interrupteur `lohn:ist_durchfuehrung_schreiben_1118` — l'Istzeit du Lohn ne rattrape QUE la Durchführung (18.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:ist_durchfuehrung_schreiben_1118"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `istDurchfuehrungAn()` (src/modules/zeitbefund/istDurchfuehrung.js), via `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration, sans SQL.
**Seul M6 allume.** Ordre : staging d'abord (essai R9 paie), puis prod.

## Pourquoi
Ticket M6 (18.11.2026). La preuve ROLLBACK de `lohn:ist_schritte_schreiben_1117` montre que l'étape ① (Bestätigung en procuration) est REFUSÉE au rôle lohn (42501, droit « Bestätigungen (stellvertretend) »). Donner ce droit serait un changement de droits : M6 ne le fait pas. Décision M6 : la clé ne fait QUE l'étape ② (Durchführung) ; la Bestätigung reste au Disponent ; si elle manque, l'écran le dit clairement et rien n'est tenté.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Comportement de `lohn:ist_schritte_schreiben_1117` (AUS en prod : l'Istzeit est écrite, rien d'autre). | Istzeit **libérée** (marque « ok », von, bis) par le canal « lohn », rôle de SESSION « lohn » : ① la Bestätigung n'est JAMAIS écrite ; si la Schicht a déjà une réponse (confirmée par le Disponent…), ② la Durchführung « durchgeführt » est rattrapée (`durchfuehrungRepository.setzen`, motif « durch Lohnbuchhaltung (Istzeit) », un statut posé par un humain n'est jamais écrasé) ; si la Bestätigung est « offen », RIEN n'est tenté : `schritte = { bestaetigung: "fehlt: Bestätigung durch den Disponenten", durchfuehrung: idem }` et l'écran Zeiterfassung (« freigeben ») affiche en avertissement : « Ist-Zeit freigegeben. Die Schicht ist noch nicht bestätigt — die Bestätigung macht der Disponent. Die Durchführung wurde nicht gesetzt. » La procuration du rôle lohn (`istSchrittBestaetigung`) est fermée sous cette clé, même si l'ancienne clé est AN. | écriture (Durchführung seulement) | `src/__tests__/lohn-1117/ist-durchfuehrung-schreiben.test.js` |

Garde de rôle et canal : inchangées (voir `lohn-ist-schritte-schreiben-1117.md`). Aucun droit changé, aucune migration.
Si les deux clés sont AN, celle-ci l'emporte (pas de Bestätigung). L'ancienne clé peut rester AUS.

## Basculer
```sql
update public.app_config set value = value || '{"lohn:ist_durchfuehrung_schreiben_1118": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging, compte Lohn) : une Schicht confirmée par le Disponent, Istzeit libérée → Durchführung « durchgeführt » ; une Schicht « offen » → l'avertissement s'affiche, ni Bestätigung ni Durchführung n'est écrite.
Retour en arrière : supprimer l'entrée. Les Durchführungen déjà posées restent (constat remis à « offen » par le geste habituel).
