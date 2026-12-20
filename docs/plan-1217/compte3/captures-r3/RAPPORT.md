# Captures R3 — ordre n°116 (20.12.2026)

**Code** : prod `90dcb61c36` (reprise/c2-hotfix-h11-1220), RENDU LOCAL dans Chromium (jamais le vrai site). Toute requête réseau est coupée et comptée : **0 requête**.
**Outil** : mode tout (paie seulement assemblée, jamais lue), copié puis retiré, jamais commité. Journal de la garde : 0 refus. Banc : `scripts/c3-r3-captures-1220/captures.test.jsx`, 17/17.
**Données** : inventées (mondes de banc), aucune base. Profil `chefin`, largeurs 1440 et 390, Europe/Berlin.
**Carte (1516 clés AN)** : les clés « an » de CLES-PROD-1330.tsv, plus les fiches du train 7, plus les 34 clés de l'ordre n°116 (allumées à 16:06Z et 16:09Z, chacune lue dans le titre de sa fiche ; `ressourcen` = 1216 et 1219). Restent OFF : Projekte, events_factures, fristen_fragil.
**Deux passes** :
- `<écran>-chefin-<l>.png` = **prod** : `concept:v2_echte_daten_1217` AN, comme en prod. La copie est verrouillée et les écrans disent « nicht gelesen » là où le rendu local n'a pas de lecture réelle.
- `<écran>-kopie-chefin-<l>.png` = **copie** : echte_daten AUS, avec les données inventées (même méthode que les captures du train 7).

**Contrôle avant écriture** : 0 motif d'absence, 0 requête réseau. Un montant en € vu à l'écran est relevé (ci-dessous) puis masqué « ### € » dans la page avant la capture, et le masquage est recontrôlé.

## Défauts

| Écran | Verdict |
|---|---|
| **Szenarien** (prod) | **DÉFAUT probable, mise en page** : les 2 boutons de l'accès réel (« Wer fehlt im Büro? », « Einstellen oder schulen: was bringt es? ») ont le style du navigateur (gris, carré). Cause : `V2Szenarien` en copie verrouillée monte `V2Stil` mais pas `V2Z_CSS` (`.v2z-fragen button`). Le défaut est masqué si un autre écran de la même page (V2Steuerung) a déjà posé `V2Z_CSS`. Pas d'erreur de page. |
| **Krise** (copie) | **MONTANT** : 13 lignes en € (« Beispielpreis (Testdaten) », sommes ±), données inventées de la copie, masquées sur la capture. En prod (copie verrouillée), Krise n'affiche **aucun** montant. |
| **Stadt** | **Écran vide, par conception** : `planspiel:ohne_maquette_1218` est AN en prod, donc `V2StadtSchicht` rend null (même chose en copie). Pas de casse ; la clé `ecran_stadt` n'a pas d'effet visible tant que ohne_maquette est AN. |
| Vergleich | OK (prod : « Rechte nicht gelesen » et deux cartes « nicht gelesen … » en gros caractères gras, lisibles ; copie : complète). |
| Modi | OK (prod et copie : « Echter Plan … nicht gelesen »). |
| Steuerung | OK (prod : quatre chemins + « Rechte nicht gelesen » ; copie : complète). |
| Pilot | OK (texte contrôlé : 0 « undefined »/NaN, 0 français, 0 montant, 0 erreur ; aucun débordement horizontal). |
| Organisation | OK (Modi › onglet « Organisation », copie verrouillée : 15 profils, « nicht gelesen / nicht gemessen », 0 montant ; les en-têtes « Kosten (€) » sont sans chiffre). |

Toutes les captures : 0 erreur de page, 0 « undefined », 0 « NaN », 0 texte français, 0 défilement horizontal à 390, 0 requête réseau.
« Rechte nicht gelesen » vient du rendu local (aucune lecture des droits). Ce n'est pas un défaut de la prod.
