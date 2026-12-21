# Interrupteur `read_from["assistent:verfuegbarkeit_antwort_glocke_1130"]` — L1 vague 2 (30.11.2026, C25-VERF)

Code : `src/lib/assistent/verfuegbarkeitAntwort.js` (`verfuegbarkeitBeantwortet`) ; appel depuis `cycVerf`
(`src/legacy/App.jsx` l.21582, couche L1PLAN, `docs/tagesbericht/L1PLAN-APP-PATCH.md`).
Banc : `src/__tests__/l1-plan-1130/v2-verfuegbarkeit-antwort.test.js`.
Aucune migration. Côté client seulement : la clé n'entre pas dans `ETAT-CIBLE.json`.

## Ce que c'est
« {name} fragen » (Planungsassistent) pose au Mitarbeiter la cloche `verfuegbarkeit_anfrage`
(id `assistent:verfuegbarkeit:<maId>:<datum>`). Il répond dans « Profil » (MEINE VERFÜGBARKEIT) : rien ne
revenait à la Disposition, et la demande restait dans sa cloche.

## AUS (défaut)
Rien ne change : le clic écrit la disponibilité comme hier, aucune cloche n'est touchée.

## AN
Au clic sur un jour : la demande de CE jour se retire (sa propre copie, `glocke_zurueckziehen` le permet à un
compte Mitarbeiter). Si une demande ouverte a vraiment été retirée, la cloche « Verfügbarkeit beantwortet »
(`verfuegbarkeit_beantwortet`, info, id `assistent:verfuegbarkeit-antwort:<maId>:<datum>`) part à
dispo:einsatzleiter. Sans demande ouverte, rien ne part (pas de bruit à chaque clic). La cloche ne porte pas la
valeur choisie : le Mitarbeiter peut encore la changer, la Disposition la lit à sa source.

## Qui perd quoi
Personne. Aucune donnée de paie ; le plan n'est pas touché.

## Basculer
`update public.app_config set value = value || '{"assistent:verfuegbarkeit_antwort_glocke_1130":"an"}'::jsonb where key = 'read_from';`
retour : `value - 'assistent:verfuegbarkeit_antwort_glocke_1130'`.
