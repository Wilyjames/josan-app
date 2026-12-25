# josan:motor_namen_1225 — Wily kennt die neun Motoren beim Namen (ZWILLING-SMART-4, 25.12.2026)

**Clé** : `read_from["josan:motor_namen_1225"] = "an"` — **livrée AUS** (absente). Seul « an » exact allume. COORD l'allume.
Module : `src/modules/planspielFassung/josan/motorNamen1225.js`. Demande `josan:zwilling_eins_1223` allumée. Conseil : an, avec la page qui porte les nouveaux noms et qui connaît le but `{ motor }`.

**Retour / Rückweg** : « aus » ou absente → la phrase est lue comme hier. SQL : `update public.app_config set value = value - 'josan:motor_namen_1225' where key = 'read_from';`

## Ce que la clé AN change

- « Öffne die Fristenvorschau » ouvre la vue dans la ville et dit en une phrase ce qu'elle montre. « Was heißt Ausfallsicherheit? » : la phrase, avec un bouton qui ouvre la vue. Même réponse dans l'assistant et dans la fenêtre de Wily dans la ville.
- Noms : Wochenziel, Machbarkeit, Auswirkungen, Planempfehlung, Ausfallsicherheit, Fristenvorschau, Mehrkosten, Erfahrungswerte, Autopilot-Freigaben ; les anciens sont compris aussi. Un ancien nom qui est un mot de tous les jours (Ziel, Kosten, Folgen, Belastung, Gelernt) seulement avec « Motor », « Ansicht », « im Zwilling » ou « in der Stadt ».

## Ce que la clé ne change pas

Une question d'argent (« Mehrkosten von Projekt … », « Wie hoch sind die Mehrkosten? ») garde son lecteur. Les droits : un profil sans la ville reçoit la phrase, sans bouton. L'app du Mitarbeiter. Rien n'est écrit.
Essai : `src/modules/planspielFassung/josan/__tests__/motor-namen-1225.test.js`.
