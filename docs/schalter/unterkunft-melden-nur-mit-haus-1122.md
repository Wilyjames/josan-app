# Interrupteur `read_from["unterkunft:melden_nur_mit_haus_1122"]` — n°606 (22.11.2026, M3.smart)

Code : `src/modules/unterkunft/meldenNurMitHaus.js` (`meldenOhneHausPruefen`, `meldenZeigen`), appelé par `unterkunftProblemMelden` (`src/modules/unterkunft/repository.js`) et par `src/modules/ma-profil/ProfilMaquette.jsx` (remplacements en ligne, nombre de lignes inchangé : 2699 et 929).
Banc : `src/modules/unterkunft/__tests__/uk-melden-ohne-haus-606-1122.test.js`.
Clé lue par le client seul ; aucune migration ; pas d'entrée dans ETAT-CIBLE.json.

## Ce que c'est
Profil › Meine Unterkunft : un Mitarbeiter à qui aucun logement n'est attribué voyait le champ « Problem in der Unterkunft melden » et le bouton « Melden ». La porte acceptait une maison nulle ou inconnue : trois rôles recevaient une alerte « Unterkunft-Problem » sans maison.

## AUS (défaut : absente, "", "aus", toute autre valeur, carte illisible)
Comme aujourd'hui : le champ et le bouton sont toujours là ; l'alerte part même sans maison.

## AN (la seule valeur "an")
- La porte refuse quand la maison n'existe pas : « Dir ist aktuell keine Unterkunft zugeordnet — eine Meldung ist hier nicht möglich. Bitte wende dich an die Disposition. » Rien n'est écrit (ni journal, ni cas, ni cloche).
- L'écran ne montre ni le champ ni le bouton tant qu'aucun logement du jour n'est connu (aussi pendant le chargement et quand la lecture a échoué — la porte refuserait de toute façon).
- Avec un logement : rien ne change.
- Le texte vide reste refusé d'abord (« Beschreibung ist Pflicht. »). La vue empruntée reste refusée comme avant.

## Ce que la clé retire
Sous AN, un Mitarbeiter sans logement ne peut plus envoyer d'alerte « Unterkunft-Problem ». Éteindre la clé rend ce geste.

## Écran à contrôler (clé AN)
Profil d'un Mitarbeiter sans logement : « Aktuell ist dir keine Unterkunft zugeordnet. », pas de champ, pas de bouton. Profil d'un Mitarbeiter logé : champ et bouton présents, l'alerte porte le nom de la maison.

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20053` (`MaUnterkunftPanel`).
