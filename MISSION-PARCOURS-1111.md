# MISSION « PARCOURS D'UN UTILISATEUR » — josan-app (11.11.2026)

Tu es l'une de 100 fenêtres de PARCOURS. Les dossiers du code sont déjà tenus par des fenêtres d'audit (`a/mod-<nom>-1111`) et de revue (`a/rev-<nom>-1111`). Toi, tu ne lis pas le code dossier par dossier : tu UTILISES l'app comme un vrai utilisateur, dans UN profil et UNE zone (ta ligne NN du tableau), et tu trouves ce qui ne marche pas. Exigence du propriétaire : « l'app doit être rapide, robuste et fehlerfrei » ; « le plus important est de corriger toutes les erreurs ».

## Règle qui rend 100 fenêtres possibles : TU N'ÉCRIS AUCUN FICHIER EXISTANT
- Ta branche : `a/parcours-NNN-1111` depuis `claude/coord-trains-27-28-pamhni`. Tu n'y AJOUTES que des fichiers NEUFS dans `src/__tests__/parcours-NNN-1111/` (bancs) et `docs/PARCOURS-1111/NNN.md` (ton rapport). Tu ne modifies AUCUN fichier de `src`, `supabase`, `scripts`, `public` : deux autres fenêtres tiennent déjà chaque dossier, y écrire créerait des collisions. La correction se fait par elles, à partir de ton banc rouge et de ton rapport.
- Tout le reste de REGLES-LOT-1111.md s'applique (pas de PR, pas de force-push, local seulement, aucun nom réel, aucun artefact fabriqué, captures non commitées).

## Comment
1. Mets l'app en route EN LOCAL (jamais staging ni prod) : `npm run build` ou vite, le monde de banc local, Playwright avec le réseau bloqué hors 127.0.0.1. Cherche les motifs existants avant d'inventer : `scripts/faul-hors-ligne/ma-offline.mjs`, `scripts/v10/`, `src/__tests__/vt2609/welt/`, les sondes `*.schirm.mjs`, `docs/AUTOPILOT`. Connecte-toi dans TON profil (comptes du monde de banc).
2. Joue TOUS les gestes réels de ta zone dans ce profil, au téléphone (390×844) ET au bureau (1366×768) : ouvrir, créer, modifier, annuler, valider, refuser, chercher, filtrer, revenir en arrière, recharger au milieu, double tap, saisie fausse (« 5,5 », vide, très long, emoji, date impossible), hors ligne puis retour, deux onglets en même temps sur le même objet, minuit et fin de mois (horloge simulée), données anciennes.
3. Note chaque faute : écran blanc, erreur console, bouton sans effet, saisie perdue, chiffre faux ou différent d'un écran à l'autre, texte coupé ou débordement, libellé allemand faux, lenteur visible (> 1 s sans retour), chose visible alors que le profil n'y a pas droit, chose refusée alors qu'il y a droit, message d'erreur incompréhensible.
4. Pour chaque faute : remonte jusqu'à la cause dans le code (fichier:ligne), écris un banc de COMPORTEMENT qui la reproduit dans ton dossier neuf — il sera ROUGE, c'est voulu : nomme-le `*.rouge.test.js` et marque en tête `// ROUGE VOULU : <faute> — à verdir par la correction dans <fichier>` — et propose la correction exacte (lignes à remplacer).
5. Si ta zone est saine dans ton profil : dis-le, avec la liste des gestes joués. Ne fabrique pas de faute.

## Rapport (`docs/PARCOURS-1111/NNN.md` ET ton dernier message, identiques)
Tableau : id · gravité (BLOQUANT / MAJEUR / mineur) · écran et geste · obtenu → attendu · cause fichier:ligne · correction proposée · domaine propriétaire (nom du dossier de src/modules) · banc. Puis : gestes joués sans faute ; ce que tu n'as pas pu jouer et pourquoi ; tête poussée.

## Tableau des parcours
| NN | Profil | Zone |
|---|---|---|
| 001 | Mitarbeiter (compte mitarbeiter, téléphone 390×844 d abord) | Plan, Einsätze, Schichten, Einsatzsteuerung |
| 002 | Mitarbeiter (compte mitarbeiter, téléphone 390×844 d abord) | Leistungsnachweise et heures (saisie, validation, refus, correction) |
| 003 | Mitarbeiter (compte mitarbeiter, téléphone 390×844 d abord) | Tank / Kraftstoff (demande, ticket, Beleg, contrôle, solde) |
| 004 | Mitarbeiter (compte mitarbeiter, téléphone 390×844 d abord) | Material et Mietmaterial (sortie, retour, inventaire, location) |
| 005 | Mitarbeiter (compte mitarbeiter, téléphone 390×844 d abord) | Anträge et Abwesenheit (Urlaub, Krank, Vorschuss, décision) |
| 006 | Mitarbeiter (compte mitarbeiter, téléphone 390×844 d abord) | Dokumente, Pflichten, Sperre (dépôt, échéance, radar, dossier) |
| 007 | Mitarbeiter (compte mitarbeiter, téléphone 390×844 d abord) | Team, Chat, Mitteilungen, cloche et notifications |
| 008 | Mitarbeiter (compte mitarbeiter, téléphone 390×844 d abord) | Lohn, Statistik, Dokumentation, Bücher (et le REFUS propre pour un profil sans droit) |
| 009 | Mitarbeiter (compte mitarbeiter, téléphone 390×844 d abord) | Fuhrpark, Unterkunft, Fahrgemeinschaft, Projekte, Stammdaten |
| 010 | Mitarbeiter (compte mitarbeiter, téléphone 390×844 d abord) | Recherche, navigation, profil, réglages, hors ligne / PWA, Papierkorb, Verlauf |
| 011 | Teamleiter | Plan, Einsätze, Schichten, Einsatzsteuerung |
| 012 | Teamleiter | Leistungsnachweise et heures (saisie, validation, refus, correction) |
| 013 | Teamleiter | Tank / Kraftstoff (demande, ticket, Beleg, contrôle, solde) |
| 014 | Teamleiter | Material et Mietmaterial (sortie, retour, inventaire, location) |
| 015 | Teamleiter | Anträge et Abwesenheit (Urlaub, Krank, Vorschuss, décision) |
| 016 | Teamleiter | Dokumente, Pflichten, Sperre (dépôt, échéance, radar, dossier) |
| 017 | Teamleiter | Team, Chat, Mitteilungen, cloche et notifications |
| 018 | Teamleiter | Lohn, Statistik, Dokumentation, Bücher (et le REFUS propre pour un profil sans droit) |
| 019 | Teamleiter | Fuhrpark, Unterkunft, Fahrgemeinschaft, Projekte, Stammdaten |
| 020 | Teamleiter | Recherche, navigation, profil, réglages, hors ligne / PWA, Papierkorb, Verlauf |
| 021 | Einsatzleiter | Plan, Einsätze, Schichten, Einsatzsteuerung |
| 022 | Einsatzleiter | Leistungsnachweise et heures (saisie, validation, refus, correction) |
| 023 | Einsatzleiter | Tank / Kraftstoff (demande, ticket, Beleg, contrôle, solde) |
| 024 | Einsatzleiter | Material et Mietmaterial (sortie, retour, inventaire, location) |
| 025 | Einsatzleiter | Anträge et Abwesenheit (Urlaub, Krank, Vorschuss, décision) |
| 026 | Einsatzleiter | Dokumente, Pflichten, Sperre (dépôt, échéance, radar, dossier) |
| 027 | Einsatzleiter | Team, Chat, Mitteilungen, cloche et notifications |
| 028 | Einsatzleiter | Lohn, Statistik, Dokumentation, Bücher (et le REFUS propre pour un profil sans droit) |
| 029 | Einsatzleiter | Fuhrpark, Unterkunft, Fahrgemeinschaft, Projekte, Stammdaten |
| 030 | Einsatzleiter | Recherche, navigation, profil, réglages, hors ligne / PWA, Papierkorb, Verlauf |
| 031 | Disposition | Plan, Einsätze, Schichten, Einsatzsteuerung |
| 032 | Disposition | Leistungsnachweise et heures (saisie, validation, refus, correction) |
| 033 | Disposition | Tank / Kraftstoff (demande, ticket, Beleg, contrôle, solde) |
| 034 | Disposition | Material et Mietmaterial (sortie, retour, inventaire, location) |
| 035 | Disposition | Anträge et Abwesenheit (Urlaub, Krank, Vorschuss, décision) |
| 036 | Disposition | Dokumente, Pflichten, Sperre (dépôt, échéance, radar, dossier) |
| 037 | Disposition | Team, Chat, Mitteilungen, cloche et notifications |
| 038 | Disposition | Lohn, Statistik, Dokumentation, Bücher (et le REFUS propre pour un profil sans droit) |
| 039 | Disposition | Fuhrpark, Unterkunft, Fahrgemeinschaft, Projekte, Stammdaten |
| 040 | Disposition | Recherche, navigation, profil, réglages, hors ligne / PWA, Papierkorb, Verlauf |
| 041 | Verwaltung | Plan, Einsätze, Schichten, Einsatzsteuerung |
| 042 | Verwaltung | Leistungsnachweise et heures (saisie, validation, refus, correction) |
| 043 | Verwaltung | Tank / Kraftstoff (demande, ticket, Beleg, contrôle, solde) |
| 044 | Verwaltung | Material et Mietmaterial (sortie, retour, inventaire, location) |
| 045 | Verwaltung | Anträge et Abwesenheit (Urlaub, Krank, Vorschuss, décision) |
| 046 | Verwaltung | Dokumente, Pflichten, Sperre (dépôt, échéance, radar, dossier) |
| 047 | Verwaltung | Team, Chat, Mitteilungen, cloche et notifications |
| 048 | Verwaltung | Lohn, Statistik, Dokumentation, Bücher (et le REFUS propre pour un profil sans droit) |
| 049 | Verwaltung | Fuhrpark, Unterkunft, Fahrgemeinschaft, Projekte, Stammdaten |
| 050 | Verwaltung | Recherche, navigation, profil, réglages, hors ligne / PWA, Papierkorb, Verlauf |
| 051 | Lohnbuchhaltung | Plan, Einsätze, Schichten, Einsatzsteuerung |
| 052 | Lohnbuchhaltung | Leistungsnachweise et heures (saisie, validation, refus, correction) |
| 053 | Lohnbuchhaltung | Tank / Kraftstoff (demande, ticket, Beleg, contrôle, solde) |
| 054 | Lohnbuchhaltung | Material et Mietmaterial (sortie, retour, inventaire, location) |
| 055 | Lohnbuchhaltung | Anträge et Abwesenheit (Urlaub, Krank, Vorschuss, décision) |
| 056 | Lohnbuchhaltung | Dokumente, Pflichten, Sperre (dépôt, échéance, radar, dossier) |
| 057 | Lohnbuchhaltung | Team, Chat, Mitteilungen, cloche et notifications |
| 058 | Lohnbuchhaltung | Lohn, Statistik, Dokumentation, Bücher (et le REFUS propre pour un profil sans droit) |
| 059 | Lohnbuchhaltung | Fuhrpark, Unterkunft, Fahrgemeinschaft, Projekte, Stammdaten |
| 060 | Lohnbuchhaltung | Recherche, navigation, profil, réglages, hors ligne / PWA, Papierkorb, Verlauf |
| 061 | Geschäftsführung | Plan, Einsätze, Schichten, Einsatzsteuerung |
| 062 | Geschäftsführung | Leistungsnachweise et heures (saisie, validation, refus, correction) |
| 063 | Geschäftsführung | Tank / Kraftstoff (demande, ticket, Beleg, contrôle, solde) |
| 064 | Geschäftsführung | Material et Mietmaterial (sortie, retour, inventaire, location) |
| 065 | Geschäftsführung | Anträge et Abwesenheit (Urlaub, Krank, Vorschuss, décision) |
| 066 | Geschäftsführung | Dokumente, Pflichten, Sperre (dépôt, échéance, radar, dossier) |
| 067 | Geschäftsführung | Team, Chat, Mitteilungen, cloche et notifications |
| 068 | Geschäftsführung | Lohn, Statistik, Dokumentation, Bücher (et le REFUS propre pour un profil sans droit) |
| 069 | Geschäftsführung | Fuhrpark, Unterkunft, Fahrgemeinschaft, Projekte, Stammdaten |
| 070 | Geschäftsführung | Recherche, navigation, profil, réglages, hors ligne / PWA, Papierkorb, Verlauf |
| 071 | QM | Plan, Einsätze, Schichten, Einsatzsteuerung |
| 072 | QM | Leistungsnachweise et heures (saisie, validation, refus, correction) |
| 073 | QM | Tank / Kraftstoff (demande, ticket, Beleg, contrôle, solde) |
| 074 | QM | Material et Mietmaterial (sortie, retour, inventaire, location) |
| 075 | QM | Anträge et Abwesenheit (Urlaub, Krank, Vorschuss, décision) |
| 076 | QM | Dokumente, Pflichten, Sperre (dépôt, échéance, radar, dossier) |
| 077 | QM | Team, Chat, Mitteilungen, cloche et notifications |
| 078 | QM | Lohn, Statistik, Dokumentation, Bücher (et le REFUS propre pour un profil sans droit) |
| 079 | QM | Fuhrpark, Unterkunft, Fahrgemeinschaft, Projekte, Stammdaten |
| 080 | QM | Recherche, navigation, profil, réglages, hors ligne / PWA, Papierkorb, Verlauf |
| 081 | Material / Lager | Plan, Einsätze, Schichten, Einsatzsteuerung |
| 082 | Material / Lager | Leistungsnachweise et heures (saisie, validation, refus, correction) |
| 083 | Material / Lager | Tank / Kraftstoff (demande, ticket, Beleg, contrôle, solde) |
| 084 | Material / Lager | Material et Mietmaterial (sortie, retour, inventaire, location) |
| 085 | Material / Lager | Anträge et Abwesenheit (Urlaub, Krank, Vorschuss, décision) |
| 086 | Material / Lager | Dokumente, Pflichten, Sperre (dépôt, échéance, radar, dossier) |
| 087 | Material / Lager | Team, Chat, Mitteilungen, cloche et notifications |
| 088 | Material / Lager | Lohn, Statistik, Dokumentation, Bücher (et le REFUS propre pour un profil sans droit) |
| 089 | Material / Lager | Fuhrpark, Unterkunft, Fahrgemeinschaft, Projekte, Stammdaten |
| 090 | Material / Lager | Recherche, navigation, profil, réglages, hors ligne / PWA, Papierkorb, Verlauf |
| 091 | Administrator (master) | Plan, Einsätze, Schichten, Einsatzsteuerung |
| 092 | Administrator (master) | Leistungsnachweise et heures (saisie, validation, refus, correction) |
| 093 | Administrator (master) | Tank / Kraftstoff (demande, ticket, Beleg, contrôle, solde) |
| 094 | Administrator (master) | Material et Mietmaterial (sortie, retour, inventaire, location) |
| 095 | Administrator (master) | Anträge et Abwesenheit (Urlaub, Krank, Vorschuss, décision) |
| 096 | Administrator (master) | Dokumente, Pflichten, Sperre (dépôt, échéance, radar, dossier) |
| 097 | Administrator (master) | Team, Chat, Mitteilungen, cloche et notifications |
| 098 | Administrator (master) | Lohn, Statistik, Dokumentation, Bücher (et le REFUS propre pour un profil sans droit) |
| 099 | Administrator (master) | Fuhrpark, Unterkunft, Fahrgemeinschaft, Projekte, Stammdaten |
| 100 | Administrator (master) | Recherche, navigation, profil, réglages, hors ligne / PWA, Papierkorb, Verlauf |
