# zwilling:cockpit_fuenf_offen_1214 — les 5 réglages du Netz, ouverts, dans le Cockpit (HF-TEXTE cockpit5, 14.12.2026)

Préparé pour la décision de la propriétaire (via DOK) : « les 5 cartes reviennent au Cockpit » — variante « visibles sans clic ».
Clé client seule (pas dans ETAT-CIBLE, pas de migration, pas de RPC neuve). Branche `z1/hf-texte-cockpit5-1214`, base prod dfa3a8d662.

- **AN** (« an » dans `read_from`) : en bas du Netz-Cockpit (onglet Abläufe), une section **« Einstellungen des Netzes »**, ouverte,
  avec les cinq cartes, chacune montée ouverte (`startOffen`) : Pause, Steuerung des Netzes, Verbindungen (Stufe),
  Kanal und Ruhezeiten, Funktion einstellen (Höchstlast).
  - Mêmes composants, mêmes dépôts que le Cockpit d'hier et que Regler > Erweitert : mêmes RPC, mêmes arguments, même effet.
  - Mêmes droits : `erweitertKarten(drole)` (Leitung, puis la clé propre de chaque carte), la règle déjà prouvée par le banc ⑧ de
    `zwilling:eine_seite_rueckbau_1213`.
  - Pas de doublon : une carte montrée dans la section n'est plus montée à son ancienne place (Cockpit l. 496, 503, 514 ;
    Expertenansicht/NetzVorschlaege l. 146, 147). Une carte que la section ne montre pas reste à sa place : personne ne perd une carte.
  - La phrase « … stehen jetzt im Regler … » se tait quand la section montre au moins une carte.
  - Indépendante de `zwilling:eine_seite_rueckbau_1213` : marche qu'elle soit allumée ou non. Regler > Erweitert n'est pas touché.
- **AUS** (absente, « aus », autre valeur, carte illisible) : l'écran d'aujourd'hui, au caractère près (les gardes d'hier sont
  enveloppées dans `{… ? null : <>…</>}`, un fragment ne rend rien de plus).
- Deux cartes reçoivent un prop `startOffen` (défaut `false`, l'écran d'hier) : `FunktionReglerKarte.jsx` l. 63/66,
  `SignalKanalKarte.jsx` l. 43/45. Aucune ligne ajoutée aux fichiers existants.
- **Bancs** : `src/modules/zwillingRegler/cockpitFuenf/__tests__/cockpit-fuenf-1214.test.jsx` (UTC et Europe/Berlin),
  captures `travail/HF-TEXTE/cockpit5/` (390 et 1440, clair et sombre).
- **Retour** : `read_from["zwilling:cockpit_fuenf_offen_1214"]` ≠ « an ».
