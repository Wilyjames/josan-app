# Interrupteur · `ma:meine_dokumente` — le profil du Mitarbeiter (P57-B, T41)

M1.a2-ma (couloir ma-profil, câblage) sur les 4 fichiers neufs de M2.s-noms37 (P57-B). **Standard AUS.**
La clé est celle de la migration 433050 (train 40), qui garde déjà la RPC `meine_dokumente` côté serveur.
Aucune migration neuve, aucune entrée ETAT-CIBLE (clé déjà lue par 433050).

## Clé
`app_config.read_from["ma:meine_dokumente"]` — `"an"` = EIN ; absente ou toute autre valeur = AUS.
Lue côté écran par `src/modules/ma-profil/p57Schalter.js` → `meineDokumenteAn()` (carte illisible = AUS).

## AUS (défaut) = la prod d'aujourd'hui, mot pour mot
ProfilMaquette ne peint ni « Meine Dokumente » ni « Änderung melden » ; un compte sans fiche voit « Profil nicht gefunden. ».

## EIN
- **Meine Dokumente** (carte `pf-dok`, juste après MEINE LOHNABRECHNUNGEN) : ce que la Verwaltung a déposé pour lui, « ansehen » si un fichier existe. Jamais sous viewAs (la RPC se referme sur la session).
- **Compte sans fiche** : `MaOhneAkte` au lieu de l'impasse — la phrase « bitte die Disposition informieren » et le changement de mot de passe.
- **Änderung melden** (MEINE DATEN) : ouvre ce que l'App passe en `onAenderungMelden`. Absent sous nurLesen. Tant que la ligne App.jsx (travail/M4/lignes/T41/P57-B.txt) n'est pas posée, le bouton reste absent même EIN.

## Pas câblé (exprès)
`ProfilSprungmarken` cherche les classes `.sec`/`.sec-t` de l'ancien écran App.jsx : dans ProfilMaquette (`mx-card`) ses boutons ne trouveraient rien. Non posé.

## Qui perd / gagne quoi
Personne ne perd un droit. Le Mitarbeiter voit ses documents, et un compte sans fiche n'est plus bloqué.

## Banc
`src/modules/ma-profil/__tests__/p57b-meine-dokumente-profil.test.jsx` (AUS + EIN, viewAs, nurLesen ; rouge sans le câblage).

## Écran à vérifier (local, clé EIN)
MA → Profil : carte « MEINE DOKUMENTE » après les Lohnabrechnungen ; MEINE DATEN : « Änderung melden » (après la ligne App.jsx).
