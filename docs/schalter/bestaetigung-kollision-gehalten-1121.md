# Interrupteur `bestaetigung:kollision_gehalten_1121` — la réponse GARDÉE reste affichée (21.11.2026, lot n°72)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"bestaetigung:kollision_gehalten_1121"`. Seule la valeur `"an"` allume ; absente ou autre (`""`, `"aus"`, `"ein"`, `true`, `"AN"`, carte illisible) = AUS.
Lu par `kollisionGehaltenAn()` (`src/modules/bestaetigung/kollisionGehalten.js`). Interrupteur CLIENT, aucune migration.
**Seul M6 allume.**

## Pourquoi
Mesure n°66 (C), 21.11.2026 : un Mitarbeiter répond à deux Schichten dans un tunnel, même onglet. La 2e réponse lève « Kollision (veraltet): state:conf2 » (`lib/storage.js`, `sSet`, garde n°428). Rien n'est perdu : la saisie est gardée dans la file (grund « kollision »), `sGet` ressert les deux réponses, et au retour du réseau une écriture pose les deux au serveur. Mais l'écran annonçait un échec (toast d'erreur « Daten wurden zwischenzeitlich geändert. Bitte prüfen Sie die neue Version. ») et `useBestaetigung.antworten` remettait la Schicht « offen ».

Une réponse est « gardée » (`antwortGehalten`) quand : l'erreur est une Kollision ; la saisie de `state:conf2` est en file avec le grund « kollision », sans attendre une décision (pas garée) ; et elle porte cette réponse (la ligne de la personne, la Schicht, le statut).

## Sans clé (toujours) — le toast
Réponse gardée → `MaPlan.jsx` dit la phrase d'attente de la maison (`WARTET_TEXT`, `lib/ehrlicheRueckmeldung.js`) : « Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist. », en toast neutre. Toute autre erreur (refus 403, refus du métier, Kollision sans saisie gardée, saisie garée, erreur inconnue) garde son toast d'erreur d'avant.

## Sous clé — l'affichage

| AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|
| Après le refus de la porte, `hooks.js` remet l'affichage d'avant : la Schicht redevient « offen » (elle repasse « bestätigt » à la relecture suivante de la semaine, la file la ressert). | Réponse gardée : l'affichage optimiste RESTE (la Schicht reste répondue, la phrase d'attente est dite). Toute autre erreur : l'affichage d'avant est remis, comme sous AUS. | `src/__tests__/m8-nuit-1121/kollision-gehalten.test.js` (vrai crochet, témoin des cartes) · `kollision-gehalten-pglite.test.js` (monde PGlite : file, tunnel, retour du réseau, AUS comme « an ») |

## Réserve
- La cloche « hat bestätigt / abgelehnt » vers la Disposition et la projection v1 (`state:conf`) de la réponse gardée ne partent pas (elles viennent après l'écriture qui a levé, `bestaetigung/repository.js`) : la Disposition voit la réponse dans le plan, sans cloche. Figé au banc PGlite (« ÉCART NON CORRIGÉ »), hors de ce lot.
- Pour un refus gardé (« abgelehnt »), la ligne de chat « ✕ ABGELEHNT » de `MaPlan.jsx` n'est pas écrite (elle suit le succès de la porte) ; `antworte` rend toujours `false`.
- Non couvert : l'app rechargée entre les deux gestes (pas de Kollision, chemin d'aujourd'hui) ; une 3e réponse ; « Ganze Woche bestätigen » (`wocheOk`, inchangé).

## Basculer
```sql
update public.app_config set value = value || '{"bestaetigung:kollision_gehalten_1121": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : Mitarbeiter, deux Schichten ouvertes, mode avion, « Bestätigen » sur l'une puis sur l'autre sans recharger → deux fois la phrase d'attente, les deux cartes restent « bestätigt » ; réseau revenu → les deux réponses sont chez la Disposition.
Retour en arrière : supprimer l'entrée.

## Nachtrag n°97 (21.11.2026) — « Ganze Woche bestätigen » und die Glocke des Mitarbeiters

Derselbe Schalter, kein neuer. Unter `"an"` bleibt auch die GANZE Woche als bestätigt angezeigt, wenn alle Schichten des Klicks in der gehaltenen Eingabe stehen (`wocheGehalten`, `hooks.js`). Ohne Schalter (immer): der Hinweis « Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist. » statt der Fehlermeldung — in « Ganze Woche bestätigen » (`MaPlan.jsx`, `wocheOk`) und bei der Antwort über die Glocke des Mitarbeiters (`legacy/App.jsx`, `onEntscheidung`); dort sagt auch die Erfolgsmeldung den Wartehinweis, solange die Antwort noch in der Warteschlange liegt. Bank: `src/__tests__/m8-nuit-1121/kollision-gehalten-woche.test.js`.
