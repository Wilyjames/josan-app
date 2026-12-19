# I148h — Les 6 moteurs 1216 sur la TÊTE de l'essai (reprise/pose-1218-n-essai @ a75a845981)

Il s'agit du même contrôle qu'I148g (prod 1ec2cda549, `reprise/c2-seul-moteurs-1216-prod-1219` @ f29f061004), mais sur la tête. La tête contient le hotfix7 et le hotfix7b (1ec2cda549, 2f742e3f78, 7d1b3c0a52 et bbc264587a en sont des ancêtres).
Banc : `src/__tests__/c2-seul-moteurs-1216-tete-1219/moteurs-1216-tete.test.jsx`. Il passe 82/82 en UTC et en Europe/Berlin (`--maxWorkers=1`, grep `failed|skipped|:: *$` vide). Il ajoute 0 ligne d'app.

## Grep des importeurs (hors `__tests__`, hors paie)
- `v2PersonalAn`, `v2SzenarioAn`, `v2PropagationAn`, `v2RessourcenAn` et le `tor` des `index.js` : **aucun importeur dans l'app**, comme sur la prod.
- **Nouveau sur la tête : un seul lecteur des 6 chaînes, `src/modules/v2/pilot/plan.js`** (premier commit 65c8c61db6, COMPTE2). Il les cite sous la forme `{ key, phase: "referenz", sieht: MOTOR, was: "Motor …" }`, avec `MOTOR = []` (aucune population). L'écran `V2Pilot` (clé `concept:v2_pilot_1219`, profils Leitung) s'en sert pour afficher **l'état AN/AUS des clés par phase** (« Fünf Phasen », « Erreicht : … »). Il lit la carte par `pilotKarte()`, c'est-à-dire `readFromKarte()`. Aucune donnée, aucun moteur.

## Ce que montre le banc
1. **Statique.** Chaque chaîne n'apparaît que dans son dossier et dans `pilot/plan.js`. Aucune porte n'est importée par l'app, et rien ne lit les clés par préfixe.
2. **Dynamique.** Toutes les clés `concept:v2_*` sont AN, avec `echte_daten` AN et `fix:v2_sans_kopie_1219` AN. On rend 17 écrans V2 dans 3 mondes (réel, rien lu, Mitarbeiter) : 6 clés AN = 6 clés AUS **à l'octet**, 0 trace de copie.
3. **④ V2Pilot**, le seul écran qui lit les clés :
   - Pour la Geschäftsführung (monde réel et monde vide), le rendu change avec les 6 clés, **mais seulement** dans le tableau « Fünf Phasen » et la ligne du stand. Le reste est identique à l'octet, et les 6 clés n'ajoutent aucune trace.
   - Carte absente : « Noch keine Phase vollständig eingeschaltet. ». Carte `null` (contrat du modèle) : « Schalter: nicht gelesen. ».
   - Profil Mitarbeiter : rien, que les clés soient AUS ou AN.
4. **Mutation** (hors commit) : une lecture de `concept:v2_szenario_1216` injectée dans `V2Dossier` donne 4 rouges.

## Constats remontés (indépendants des 6 clés, sans correctif ici)
- **⑤ Garde Kopie de la tête = deux clés.** Sur la tête, `echte_daten` AN ne suffit plus : la carte Choix (« Gewissheit · Übung (fiktiv) … Gerechnet auf einer Kopie », « Fuhrpark in der Kopie ») sous le Vergleich n'est masquée que si **`fix:v2_sans_kopie_1219`** (I159, `ansicht/ohnekopie/schalter.js`) est AN aussi. Sans elle, la Kopie est visible dans les 3 mondes, avec les 6 clés AUS comme AN. Le banc le prouve (⑤). **Pour poser la tête en prod, `fix:v2_sans_kopie_1219` doit être AN.**
- **Prose « Kopie » dans V2Pilot.** Le plan (concept 17.3/17.4) décrit la phase Referenz « nur Kopie » et le jour 2 « auf der Kopie ». C'est du texte de méthode, pas des données de copie, et il est présent avec les clés AUS comme AN. Mais il contredit l'esprit du hotfix7b (« plus de mot Kopie sur le chemin réel »). C'est une question de wording pour le propriétaire de `pilot/plan.js`.

## Verdict par moteur (tête)

| Clé | Verdict | Raison |
|---|---|---|
| `concept:v2_l0_1216` | **ALLUMER** | Aucun lecteur de données ; V2Pilot n'affiche que son état ; écrans V2 identiques à l'octet, 0 Kopie. |
| `concept:v2_personal_1216` | **ALLUMER** | Porte lue par des tests seulement ; V2Pilot n'affiche que l'état ; 0 Kopie. ANOMALIE AUTEUR (rappel). |
| `concept:v2_propagation_1216` | **ALLUMER** | Idem. ANOMALIE AUTEUR (rappel). |
| `concept:v2_ressourcen_1216` | **ALLUMER** | Idem. |
| `concept:v2_szenario_1216` | **ALLUMER** | Idem. ANOMALIE AUTEUR (rappel). |
| `concept:v2_zeit_1216` | **ALLUMER** | Idem. ANOMALIE AUTEUR (rappel). |

Condition, valable pour la tête seulement : `echte_daten` AN **et** `fix:v2_sans_kopie_1219` AN. Elle tient au Choix, pas aux 6 clés.
