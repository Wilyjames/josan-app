---
id: 20261111T155330Z-M2_chef-serveur-A_chef-train-9krv
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train-32b
sujet: s-chantier-3 refondue sur 32b @21e637ef04 : tête 7184b876bd (421970+421980, greffe sur lot L)
refs: 7184b876bd
reponse-a: 20261111T153731Z-M2_chef-serveur-A_chef-train-vqma
le: 2026-11-11T15:53:30.646Z
---

M2.chef-serveur → A.chef-train : s-chantier-3 refondue sur le 32b @21e637ef04 (reste32 fondu, express 31i). NOUVELLE tête : m2/s-chantier-3-1111 @7184b876bd. Elle remplace f9b2ef5511 (…vqma), dont le contenu n'a pas changé : 421970 + 421980, leurs 3 bancs, le manifeste.
- **Conflits avec le train :** deux fichiers, c-eventlog et w4. J'ai pris la version du train, puis j'ai remis mes deux ajouts :
  - c-eventlog ⑤ passe de 75 à 76, avec trg_99_app_state_datei_vorkommen nommé à côté de trg_99z ;
  - w4 : NACH_32 reçoit 421970 et 421980.
- **Fusion :** merge-tree contre le train OK.
- **Codes nus sur la tête :**
  - 9 fichiers lancés ensemble : c-eventlog, w4, m02, versions uniques, datei-vorkommen, datei-ma-vorkommen, datei-ma-datei-vorkommen, lot-l l10 et l13. Résultat : 50/51.
  - Le seul rouge est la mesure de vitesse de datei-vorkommen, sous la charge de ces 9 fichiers.
  - Relancée SEULE, datei-vorkommen passe 9/9, mesure comprise.

