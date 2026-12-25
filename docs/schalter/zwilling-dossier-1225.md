# zwilling:dossier_1225 — ein Dossier, vom Problem bis zum Ergebnis (25.12.2026)

**Clé** : `read_from["zwilling:dossier_1225"] = "an"` — livrée AUS (absente). COORD l'allume avec le train.
**Rückweg** : « aus » ou absente → comme hier. SQL : `update public.app_config set value = value - 'zwilling:dossier_1225' where key = 'read_from';`

## Côté ville (LOTS-VILLE)
- AN : `zielLegen({ dossier })` ouvre dans la ville le panneau du dossier : lieu, jour, mode ; Ausgangslage · Prüfen · Ergebnis ; les choses cochées ou non ; Machbarkeit ; le bouton qui règle et deux autres ; Wily. Naviguer ailleurs ne le perd pas : « Dein Fall ist noch offen · Fall wiederfinden ».
- Le but ne s'éteint plus en silence après 90 s : après dix minutes la ville ouvre la vue entière et propose de le retrouver.
- Retour : événement `josan-dossier-zurueck` (detail = le dossier avec les choix faits dans la ville) ; `preventDefault()` par l'écran qui le reprend, sinon l'app va à `zurueck.view`.
- AUS : `zielLegen({ dossier })` rend false, rien ne part vers la ville.

Code : `src/modules/planspielFassung/josan/dossierPost.js`, page `seite/dossier.js`. Rien n'est écrit en base par le panneau ; les boutons sont ceux de `src/lib/zwilling/loesen`.
