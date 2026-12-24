# concept:v2_audit11_1219

**Profil** : kein Bildschirm — reiner Motor für die Büro-Profile (Geschäftsführung, Teamleiter, Einsatzleitung und alle 15 Profile der Tabelle §11); sichtbar nur über die V2-Bildschirme, die ihn rufen.

**Empfehlung: an** (nach der Pose durch die COORDINATION 1).

**Clé** : `read_from["concept:v2_audit11_1219"]` = "an" (AUS par défaut), client seulement.
**Rückweg** : clé absente ou ≠ "an" → les 5 entrées de `src/modules/v2/szenario/arbeit11Tor.js` rendent `null` ; aucun
fichier de l'app n'importe ce module (banc `arbeit11.test.js`), l'app est identique à l'octet. `profile.js` n'est pas
modifié. Aucune donnée écrite, aucun stockage, aucune migration, aucune permission créée (`rechteZusaetzlich` = []).

**Ce que fait la clé** : corrige les écarts du chapitre 11 relevés par l'audit (`docs/plan-1217/audit/AUDIT-11.md`) :
- §11 : le tableau des 15 profils rapproché des droits réellement configurés (matrice `src/lib/roles.js`, injectée) ;
- §11.1 : la vue du pilote avec les dépendances (engagements) et les délais du catalogue ;
- §11.2 : une personne à plusieurs comptes les perd tous en cas d'absence, les autres titulaires restent ;
- §11.2 : la capacité déduite des plages de travail, plafonnée à la limite autorisée ;
- §11.2 : la première échéance à risque inclut la capacité insuffisante ou inconnue (même règle que `resilienz/buero.js`).

**Valeurs par défaut (eingestellt)** :
- Limite autorisée : 600 min (10 Std.) par plage de travail d'un jour — source : Arbeitszeitgesetz §3 (Höchstarbeitszeit).
- Les 15 profils : tableau du concept §11, ids de `DROLE_LABEL` (`src/lib/roles.js`).
- Délais : `frist_werktage` / `frist_std` du catalogue des Abläufe ; sans délai → « keine Frist im Katalog ».
- Plages non lues → « nicht gemessen » (null), jamais 0 ; droits non lus → « nicht gelesen ».
- Aucun signal créé : aucune entrée à ajouter dans `signalPlan.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun pas du bereich « lohn » n'est lu (exclu par `schrittFinden`).
Jamais de montant, de motif d'absence, de ville ni de nom : seuls des profils, des ids d'engagement et des nombres sortent.

**Bancs** : `src/modules/v2/szenario/__tests__/arbeit11.test.js` (concept 11, 11.1, 11.2).

## 24.12.2026 (JUMEAU-3) — « Erste Frist in Gefahr » à l'écran « Büro »

La porte `arbeit11Tor.js` n'était appelée par aucun écran. `v2/ansicht/zwilling/echt.js` (`bueroBild`) appelle maintenant `risikoFrist` : la première échéance en danger compte « ohne Empfänger » ET « Kapazität offen » (la Vertretung est là, mais sa capacité n'est pas mesurée). Quand la plus proche vient de « Kapazität offen », `BueroEcht.jsx` écrit sous « Erste Frist ohne Empfänger » : « Erste Frist in Gefahr: … · die Vertretung ist da, ihre Kapazität ist nicht gemessen ». Clé éteinte : le résultat d'hier, sans le champ `risiko`. Rien n'est écrit, aucun droit touché. Essai : `v2/ansicht/zwilling/__tests__/risiko-frist-1224.test.jsx`.

## 24.12.2026 (JUMEAU-3) — §11.2 « une personne à plusieurs comptes » sur l'écran Büro et l'écran Organisation

- Serveur : migration `20261224012900_buero_konten_person_1224.sql` — `zwilling_buero_offen_lesen` rend pour chaque compte « person » (clé interne de la personne, `profiles.mitarbeiter_id`, ou l'id du compte quand il n'est relié à personne). Aucun nom de plus, aucune paie, aucune absence lue. Inverse : `supabase/rollback/20261224012900_buero_konten_person_1224_inverse.sql`.
- Écran « Wer fehlt im Büro? » (`echt.js` `bueroWeg`, `BueroEcht.jsx` `BueroMit1224`) : choisir un compte fait manquer tous les comptes de la même personne (`kontenAbwesend`) ; une phrase le dit sous le choix. Clé éteinte ou serveur d'avant : le choix tel quel.
- Écran « Organisation » (`organisationKonten1220.js`) : avec « person », « Personen » et « mit mehreren Funktionen » sont comptés au lieu de « nicht gelesen ».
- Restent sans source dans l'app : les plages de travail du bureau (`kapazitaet` → « nicht gemessen ») et les dossiers avec attestation (`pilot`).
- Bancs : `ansicht/zwilling/__tests__/buero-person-1224.test.jsx`, `buero-person-1224-pglite.test.js`.
