# Interrupteur · `lohn:klaerung_monat_real` — un cas sans « monat » n'échappe plus au mois clos (T42, mois clos)

M1.a2-ma, T42 (ordre M4 lp05 via M5). Client seul, **aucune migration**, aucune correction de données. **Standard AUS.**

## Clé
`app_config.read_from["lohn:klaerung_monat_real"]` — `"an"` = EIN ; absente ou toute autre valeur = AUS.
Lue par `src/modules/lohn/klaerungMonatSchalter.js` → `klaerungMonatRealAn()` (carte illisible = AUS).

## AUS (défaut) = la prod d'aujourd'hui, mot pour mot
`lohnKlaerungRepository.anlegen` (L08) refuse un cas neuf dans un mois clos **seulement si le cas porte un « monat »**.
Un cas ouvert sans « monat » (depuis la liste des candidats, ou un appel sans mois) s'ouvre toujours, même quand le
mois réel du cas — le mois courant, celui qui sert à son numéro K-… (`nm`) — est clos.

## EIN
Le verrou lit le mois réel du cas : « monat » s'il est donné, sinon le mois courant (`nm`, le même calcul que le numéro).
- Mois réel clos : refus « Der Monat … ist geschlossen. Monat wieder öffnen », rien n'est écrit.
- Mois réel ouvert : le cas s'ouvre comme avant ; son champ « monat » reste vide (rien n'est réécrit dans le cas).
- Un « monat » donné garde la règle d'aujourd'hui : seul ce mois compte.

## Qui perd / gagne quoi
Personne ne perd un droit. EIN évite un cas neuf rattaché à un mois déjà payé, que `fallVerwerfen` refuserait ensuite d'écarter.

## Banc
`src/modules/lohn/__tests__/t42-klaerung-monat-real.test.js` (AUS + EIN ; le cas EIN « sans monat, mois clos » est rouge sans le code).
Témoin d'aujourd'hui : `ba03-l05-l07-l08-buero-klaerung.test.js` (L08).

## Écran à vérifier (local, clé EIN)
Lohn → Klärung : clore le mois courant, puis « Fall anlegen » depuis un candidat sans mois : refus « Monat … geschlossen ».
