# `kraftstoff:konto_verwaist_1119` — compte carburant orphelin nommé par les Stammdaten

Reprise 19.11.2026 (audit M6, oubli m1/ba-05-material-1111, commit d'origine c82338057b, INVARIANTS l.173).

| | Leitstand › Belege, liste des soldes |
|---|---|
| **AUS** (absente, autre valeur) | comme aujourd'hui : le nom vient des Anfragen/Bewegungen/Konten, aucun marquage |
| **AN** (`"an"`) | le nom vient d'abord des Stammdaten ; un compte dont l'id n'est pas dans les Stammdaten porte la puce orange « nicht in den Stammdaten » |

Affichage seulement : aucune écriture, aucun montant changé.
Fichiers : `src/modules/kraftstoff/logic.js` (saldenListe), `components/LeitstandBelege.jsx`, `components/KraftstoffLeitstand.jsx`.
Banc : `src/modules/kraftstoff/__tests__/ba05-konto-verwaist.test.js`.
Allumage : `update public.app_config set value = value || '{"kraftstoff:konto_verwaist_1119":"an"}'::jsonb where key='read_from';` — retour : `value - 'kraftstoff:konto_verwaist_1119'`.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „fuel“ (Standard: Administrator, Geschäftsführung, Teamleiter, Kraftstoff, Lohnbuchhaltung, Qualitätsmanagement; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5734` (`view==="fuel"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
