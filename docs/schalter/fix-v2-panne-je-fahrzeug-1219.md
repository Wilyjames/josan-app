# `fix:v2_panne_je_fahrzeug_1219` — R22 : une panne de véhicule = un dossier, un signal (I160e, compte 2, 19.12.2026)

**Clé** : `read_from["fix:v2_panne_je_fahrzeug_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/propagation/panneFahrzeug1219.js` (`panneJeFahrzeugAn`).
Seul « an » allume ; carte absente, illisible ou toute autre valeur = AUS.
**Empfehlung: an** — rien n'est écrit ni envoyé de plus : la clé change seulement le regroupement des signaux V2 (moins de doublons).
Utile seulement avec `fix:v2_signal_domaenen_1219` AN (sans elle, aucune panne de véhicule ne fait de signal).

**Profil** : Fuhrpark (handelt), Einsatzleitung und Fahrgemeinschaft (im Blick) — dieselben Empfänger wie heute, nur einmal statt einmal je Schicht.
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — la paie n'est pas lue.

**Pourquoi** (banc `szenario/__tests__/echt-r33-i160d-1219.test.js`, R 22) : `propagation/ereignisse.js:156` rangeait une panne sous
`fahrzeug|<Schicht>` ; F1 en panne lundi et mardi faisait 2 dossiers et 2 signaux au même libellé pour le profil Fuhrpark.

| AUS (standard) | AN |
|---|---|
| clé d'objet `fahrzeug|<engagementId>`, à l'octet d'hier (empreinte du banc) | clé d'objet `fahrzeug|kz:<Kennzeichen>` (lu dans le motif FZ_PANNE) : 1 dossier, N meldungen, 1 signal par profil |

Sans Kennzeichen lisible : la Schicht, comme hier. Deux véhicules en panne pour une même équipe : un événement par véhicule.

**Standardwerte** : AUS. **Rückweg** : clé absente ou ≠ "an" → l'objektRef d'hier, aucun autre changement.
**Fichiers** : `propagation/panneFahrzeug1219.js` (neuf, pur), `propagation/ereignisse.js` (2 lignes complétées, aucune ajoutée).
