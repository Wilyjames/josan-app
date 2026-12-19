# Interrupteur `read_from["ma.psa_unterschrift_streng"]` — FAUTE-A2-partiels-34 (M2.a2-durch, 13.11.2026)

Code : `src/modules/ma/meineUnterschriften.js` (`meineUnterschriften`, option `psaStreng` ; `PSA_STRENG_SCHALTER` en fin de fichier) ; `MeineUnterschriften.jsx` (lit l'interrupteur).
Banc : `src/__tests__/m2-a2-durch-1113/mineure-34-psa-streng.test.js`.
Aucune migration. Côté client seulement.

## Ce que c'est
Dans « Meine Unterschriften », les confirmations PSA (`state:psaq`, magasin global) étaient rapprochées par le nom seul. Une entrée sans `name` s'affichait chez tout le monde ; un homonyme se rangeait chez l'autre. L'en-tête du fichier (l.13-15) veut le `maId` d'abord, comme pour les autres signatures (`istMeineUnterschrift`).

## AUS (défaut)
La liste d'avant, mot pour mot.

## EIN
Une PSA ne s'affiche que si `istMeineUnterschrift` la reconnaît : même `maId` ; sans `maId`, même nom (jamais une signature « auf dem Gerät »). Une entrée sans nom ni `maId` n'apparaît plus.

## Qui perd quoi
Un Mitarbeiter ne voit plus, dans sa liste, les PSA d'un homonyme ni les PSA sans nom. À vérifier avant l'allumage (lecture seule, coordinateur) : combien d'entrées de `state:psaq` n'ont ni `name` ni `maId` ? Les écrivains actuels posent toujours `name`.

## Basculer
`… value || '{"ma.psa_unterschrift_streng":"an"}'::jsonb …` ; retour : `value - 'ma.psa_unterschrift_streng'`.
Aucun texte neuf.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20045` (`MeineUnterschriften`).
