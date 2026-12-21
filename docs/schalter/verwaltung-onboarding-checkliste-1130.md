# `verwaltung:onboarding_checkliste_1130` — Checklist d'onboarding dans les Stammdaten

**Lot** vague 3 F4 (30.11.2026, C50) · branche `m3/v3-f4` · `src/modules/stammdaten/onboardingCheckliste.js`, `OnboardingCheckliste.jsx`, rendue dans `StammdatenSchirm.jsx` (vue `stamm`) à côté de FicheLueckenHinweis · client seul, aucune migration, App.jsx inchangé
**État livré** ÉTEINT (clé absente).

| | AUS | AN |
|---|---|---|
| Stammdaten › Mitarbeiter | l'écran d'hier (rien n'est rendu) | un bloc repliable « Onboarding : N neue Mitarbeiter mit offenen Schritten » : pour chaque fiche active entrée depuis 90 jours (ou à venir) et pas finie, les sept étapes (six, puis « Nachweise », vague 4 G2) ✓ / ✗ / ? et « Als Nächstes » |

Étapes (lecture seule, d'après ce que l'écran a déjà lu) :
1. **Fiche** : nom, Eintritt, E-Mail ;
2. **Konto** : un compte existe (invité, actif ou gesperrt) ;
3. **Profil** : premier accès fait (compte confirmé) ;
4. **Rechte** : compte de rôle Mitarbeiter, non gesperrt ;
5. **Qualifikationen** : au moins une Funktion confirmée (Zuordnung de la Verwaltung) ;
6. **Konditionen** : Vertragsart posée et DATEV-PNr. présente (aucun taux, aucun montant lu).
7. **Nachweise** (vague 4 G2, 30.11) : d'après C40, en lecture seule — ✓ toutes les pièces de la personne au dossier (`state:verwaltung.maDokumente`) contrôlées et aucun dépôt (`state:qualis`) en attente de reprise ; ✗ un dépôt non repris, une pièce non contrôlée, unklar ou ungültig, ou aucune pièce ; ? registre non lu. Ni le nom ni le type d'une pièce ne s'affichent. Banc : `src/__tests__/v4-g2/g2-c50-nachweise.test.jsx`.

« ? » = non lu : la liste des comptes n'est lue que pour les profils qui invitent (`isAdmin || darfEinladen`), ou n'a pas pu l'être.
Aucune écriture, aucun droit donné ni ôté.

**Allumer** : `update public.app_config set value = value || '{"verwaltung:onboarding_checkliste_1130":"an"}'::jsonb where key = 'read_from';`
**Banc** : `src/__tests__/v3-f4/c50-onboarding-checkliste.test.jsx` ; équivalence `src/__tests__/t36/e1-stammdaten-gleicher-text.test.js`, `e2-stammdaten-gleiches-dom.test.jsx` (couche `_design-stamm-5.js`).
