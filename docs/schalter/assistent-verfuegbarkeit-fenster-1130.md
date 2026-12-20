# Interrupteur `read_from["assistent:verfuegbarkeit_fenster_1130"]` — L1 (nuit du 30.11.2026, C25-VERF)

Code : `src/lib/assistent/faktenraum.js` (`frageGeste`, `VERFUEGBARKEIT_FENSTER_TAGE`, `VERFUEGBARKEIT_FENSTER_SCHALTER`).
Banc : `src/__tests__/l1-plan-1130/verfuegbarkeit-fenster.test.js`.
Aucune migration. Côté client seulement : hors `ETAT-CIBLE.json` (T12 n'y admet que les gardes lues par une migration).

## Ce que c'est
La geste « {name} fragen » de l'assistant pose la cloche `verfuegbarkeit_anfrage` (→ `ma:<id>`, cible Profil).
Le Mitarbeiter répond dans « MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN » (App.jsx), qui ne montre que les 21 jours à
partir d'aujourd'hui. Une question sur un jour passé ou plus lointain lui demandait un geste que son écran n'offre pas.

## AUS (défaut)
La geste d'hier : la cloche part quel que soit le jour.

## AN
Hors des 21 jours (jour de Berlin, `welt.jetzt` ou maintenant) : la geste se refuse avec le code
`ausserhalb_fenster` (« Die Verfügbarkeit lässt sich nur für heute und die nächsten drei Wochen eintragen. »),
aucune cloche. Dans la fenêtre : comme hier.

## Basculer
`update public.app_config set value = value || '{"assistent:verfuegbarkeit_fenster_1130":"an"}'::jsonb where key = 'read_from';`
retour : `value - 'assistent:verfuegbarkeit_fenster_1130'`.
