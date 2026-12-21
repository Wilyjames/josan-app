# Interrupteur `read_from["notation:objektiv_mit_punkten"] = "an"` (M1.a2-gestes, AUDIT2-1113 A2-gestes-08)

13.11.2026. Décision du propriétaire (04:40Z, « selon la proposition de M1 », choix a). Aucune migration.
Code : `src/modules/notation/logic.js` (`objektivAnzeige`), appelé par `StellungnahmeBereich.jsx` (pastille « objektiv »).
Banc : `src/__tests__/audit2-1113/a2-gestes/a2-gestes-07-08-notation-entscheide.test.js`.
État : **AUS partout**. AUS = la prod d'aujourd'hui, au bit près : `objektivLive != null ? objektivLive : n.objektiv`.

## Fait vérifié, avant et après
- AVANT (n°201) : dès qu'un taux de réponse existe pour la semaine, la pastille montre CE TAUX SEUL ; les points « LN verspätet », « Tankbeleg fehlt », « Dokument spät » ne la font pas bouger.
- APRÈS (EIN) : pastille = taux de la semaine + somme des points des sources `ln_verspaetung`, `tankbeleg_fehlt`, `dokument_verspaetung`, bornée 0–100. Sans taux : `n.objektiv`, comme aujourd'hui.
- Raison : l'aide affichée (« Objektive Note = Bestätigungs-Quote + LN-Termintreue + Tankbelege + Dokumente ») et le geste juste en dessous.

## Ce qui change de visible
Une note visible (la pastille, écran Dispo/Leitung seulement, jamais le MA) : c'est pourquoi la règle est sous AUS.
La note « gesamt » et les événements stockés ne changent pas.

## Allumer / retour
```sql
update public.app_config set value = value || '{"notation:objektiv_mit_punkten": "an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'notation:objektiv_mit_punkten' where key = 'read_from';   -- retour
```

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „notation“ (Standard: Administrator, Geschäftsführung, Teamleiter, Einsatzleitung, Qualitätsmanagement; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6130` (`view==="notation"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
