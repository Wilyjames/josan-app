# concept:v2_ressourcen_1219 — V2 · Ressourcen, ajouts 7.8 et 7.9 (compte 2, fenêtre C2-RESSOURCES)

**Profil** : jedes Profil, das die Zwilling-Steuerung › Krise sieht (Recht = Ansicht „plan“ des Profils); bestimmt für die Disposition (Teamleiter, Einsatzleiter); kein eigenes Recht.

**Livrée : AUS. Empfehlung: an** (après la pose, par la COORDINATION 1). Clé `read_from["concept:v2_ressourcen_1219"] = "an"`.
Lue par `src/modules/v2/ressourcen/kalenderTor.js` (`v2Ressourcen1219An`). AUS, absente, illisible ou autre valeur : chaque
entrée de la porte rend `null`, rien n'est calculé ; l'écran (ci-dessous) n'est ni rendu ni chargé → app identique à l'octet.
La clé `concept:v2_ressourcen_1216` (R-C, aktiviert) n'est pas touchée : ses moteurs gardent la même sortie (banc, empreinte
`2e4b99b914e05a9c` relevée sur `reprise/pose-1217-l` @ c1199a796e).

## Ce que la clé couvre (concept 7.8, 7.9)

- `src/modules/v2/ressourcen/kalender.js`
  - `mitfahrtPruefen` — mobilité : conducteur admissible, sièges (conducteur compris), passagers restés à bord, trajet (départ,
    arrivée, prise de poste, retour). Une place libre sans trajet possible reste inutilisable.
  - `zusammensetzungStand` / `zusammensetzungGueltig` — une modification de l'équipe invalide la composition et impose une
    nouvelle vérification (dit ce qui a changé : Fahrzeug, Fahrer, Team, Zeitfenster).
  - `verbrauchAbgleichen` — éviter le double retrait : le provisoire de la variante précédente est remplacé ; une réservation
    réelle rapprochée devient la preuve de sa ligne (pas de deuxième retrait) ; identité ambiguë → « Abgleich nötig »
    (zu_bestaetigen, compté prudemment) ; une réservation transmise deux fois compte une fois.
  - `korrekturAnwenden` — erreur de saisie confirmée : corrigée sur la copie, justification et confirmant gardés au protocole.
- `src/modules/v2/ressourcen/nachweisDokument.js` — le Machbarkeitsnachweis (données de `szenario/nachweis.js`, non
  recalculées) mis en document lisible, en allemand, heures Europe/Berlin, « Std. », « nicht gelesen » / « nicht gemessen ».

## Écran (concept 7.9)

`src/modules/v2/ansicht/ressourcen/V2Nachweis.jsx`, monté sous l'écran Krise (même copie du ch. 09) par `nachweisHost.jsx` (`nachweisDazu`) :
ligne du retour de `V2Krise.jsx` complétée, aucune ligne ajoutée, aucun fichier épinglé touché. Clé AUS : l'élément de
l'hôte tel quel (même objet), l'écran n'est pas chargé (import à la demande). AN : une carte par engagement (résultat icône +
mot, personnes affectables, ressources et preuves, réserve, Std., première échéance à risque), le conflit dans un volet
(bouton, `aria-expanded`), « Gültig » / « Neu prüfen » en tête. Données : copie fictive du ch. 09 (bandeau « alle Daten
erfunden ») ; avec `concept:v2_echte_daten_1217` AN : « Nachweis aus echten Daten: nicht gelesen » (lecture réelle à
brancher par le compte 1, zone v2/anschluss).

## Valeurs par défaut posées (sourcées)

| Paramètre | Valeur | Source |
|---|---|---|
| `PUFFER_MIN` (marge arrivée → prise de poste) | 0 Min. | Concept 7.8 « Mobilité » : l'arrivée doit précéder la prise de poste, aucune marge chiffrée n'est donnée. |
| `NACHLAUF_MIN` (retour + contrôle + transfert) | 60 Min. | `src/modules/v2/resilienz/modell.js` (`nachlaufMin: 60`, R08), même valeur pour tout V2. |
| Statut d'une composition sans trajet | 0 place utilisable, « nicht möglich » | Concept 7.8 : « Une place libre sans trajet possible demeure inutilisable. » |
| Ambiguïté de rapprochement | « zu_bestaetigen », comptage prudent | Concept 7.8 : « En cas d'identité ambiguë, demander le rapprochement. » |
| Destinataires du justificatif | Teamleiter, Einsatzleiter (Disposition) | Concept 7.9 « remis à la Disposition ». |

Aucun champ laissé vide, aucun « à régler par l'utilisateur ».

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit ni n'automatise la paie, les projets, Aufträge, Nachträge ou
Angebote. Aucun montant, aucun motif d'absence, aucune ville.

## Rückweg

**Rückweg** : Clé absente ou ≠ « an » → la porte rend `null`. Aucune donnée écrite, rien à défaire. Retrait complet : supprimer
`kalender.js`, `nachweisDokument.js`, `kalenderTor.js`, `src/modules/v2/ansicht/ressourcen/` et le banc, puis rendre à la ligne du retour de `V2Krise.jsx` sa forme d'avant (`return datenWahl(…).daten;`) et retirer l'import ajouté en fin de la ligne 13.
L'écran n'est ni rendu ni chargé : app identique à l'octet. En base : aucune migration, rien ne reste. L'app est identique à l'octet ; rien n'est écrit, aucune migration, rien ne reste en base.

## Preuves

`src/modules/v2/ressourcen/__tests__/c2-ressourcen-1219.test.js` (23 tests, « concept 7.8 » et « concept 7.9 », clé AUS = même
sortie), `src/modules/v2/ansicht/ressourcen/__tests__/nachweis-ecran-1219.test.jsx` (9 tests, écran) et `r-c-reinheit.test.js` (pureté du lot, nouveaux fichiers compris), verts en UTC et Europe/Berlin.

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**À allumer avec** : `concept:v2_echte_daten_1217`.
