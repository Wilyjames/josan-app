# AUDIT-12 — concept §12 « La propagation entre les modules »

Fenêtre C2-AUDIT-12 (compte 2, lot I16), 19.12.2026. Branche `reprise/c2-audit-12-1219`, partie de `origin/reprise/pose-1217-l` @ 975579de5c.
Référence : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` l. 878–922.
Code lu : `pose-1217-l` (moteur propagation **aktiviert** : `ereignisse.js`, `dossier.js`, `benachrichtigung.js`, `sichtbarkeit.js` ;
appelant `anschluss/signale.js`, compte 1, lecture seule) **plus** `c2-integration-1219` @ 196fa74e02 (`zyklus.js`, `signalEintraege.js`,
`geldAuftrag.js`) et `c2-einstellen-b-1219` @ 1fe7773c69 (`propagation/voreinstellung.js`, non fusionné dans c2-integration).
Paie : aucun fichier ouvert ; `ereignisse.js:106` cite `tagesbericht/vertretungQuelle.js` (cible non ouverte).

## 0. Déjà là (non refait, non retesté)

- 12.1 catalogue des 17 événements, art serveur, profils, critère de fin : `ereignisse.js:40-109` ; banc `propagation.test.js:20-63`.
- 12.2 dossier par incident, doublons de canal, propositions par texte, heures sur l'union : `dossier.js:20-127` ; banc `propagation.test.js:66-87`.
- 12.3 signaux (profil, Mein Zwilling, échéance, 4 états, regroupement, rappels, voie prioritaire) : `benachrichtigung.js:51-111` ; banc `propagation.test.js:89-139`.
- Rejeu (reconnexion) : `recette/__tests__/rejeu-1218.test.js:116-134` (R35).
- C2-SIGNALE-CYCLE `zyklus.js` (marques déduites de l'exécution), C2-SIGNALE `signalEintraege.js` (4 entrées pour signalPlan),
  C2-EVENTS-FACTURES `geldAuftrag.js` (rechnung, auftrag_geaendert), C2-EINSTELLEN-B `voreinstellung.js` (délai par défaut de chaque
  événement, tiré de `signalPlan.js`).

## 1. Exigences ligne par ligne

### 12.1 — les chaînes (source → effets → destinataires → délai → fin)

| Événement (concept) | Chaîne dans le code | Destinataires / porteur | Délai | Verdict |
|---|---|---|---|---|
| Demande commerciale | `ereignisse.js:41` neuer_auftrag, émetteur `n3Emittenten1213.js:34` | projektmanager… | aucun (manuel) | OK (Projekte : manuel) |
| Changement de commande | `ereignisse.js:45` art `sperrpause`, sans émetteur ; c2-integration `geldAuftrag.js:89-112` lit les Nachträge genehmigt | einsatzleiter… | aucun (manuel) | **ERREUR** `geldAuftrag.js:107` : id `ereignis:auftrag_geaendert:…` ≠ règle serveur `ereignis:sperrpause:…` (`ereignisse.js:128`) → le même fait compté deux fois s'il vient des deux voies → **corrigé** `audit12.js` `serverId`/`ereignisseRejeu` |
| Indisponibilité confirmée | `anschluss/signale.js:23-33` verdict → `nicht_verfuegbar` → dossier → signal | **ERREUR** porteur = `chefin` (`ereignisse.js:29` liste serveur, `benachrichtigung.js:58` prend le 1er) ; la Einsatzleitung « observe » ; l'escalade ne part jamais (`benachrichtigung.js:75` : la GF est déjà destinataire). signalPlan `ma_absage` dit einsatzleiter | frist = début de vacation (`signale.js:30`) | **corrigé** `audit12.js` `signaleNachAudit12` (porteur einsatzleiter, GF à l'échéance) |
| Vacation déplacée | `ereignisse.js:53`, émetteur `planAenderung.js:21` | unterkunft en tête (serveur) ; signalPlan `fahrt_nach_planaenderung` → fahrgemeinschaft | aucun (défaut : einstellen-b) | ERREUR mineure (porteur) → **corrigé** (même fonction) |
| Conducteur indisponible | verdict V2 `ereignisse.js:152` | fahrgemeinschaft | einstellen-b | OK moteur ; MANQUE en prod : `anschluss/signale.js:43` force `domaene: "personal"` → aucun verdict fahrzeug/bett/material/buero n'arrive à `ereignisseAusVerdikten` |
| Panne véhicule | verdict V2 `ereignisse.js:153` ; art serveur sans émetteur | fuhrpark | einstellen-b | idem MANQUE (`signale.js:43`) |
| Matériel absent | verdict V2 `ereignisse.js:155` | material | einstellen-b | idem MANQUE |
| Hébergement annulé | verdict V2 `ereignisse.js:154` | unterkunft | einstellen-b | idem MANQUE |
| Échéance d'un titre | `ereignisse.js:73`, émetteur `n3Emittenten1213.js:64` | verwaltung | einstellen-b (1 Werktag) | OK |
| Nouvelle personne | `ereignisse.js:77`, émetteur `n3Emittenten1213.js:49` | verwaltung (profil `lohn` informé, sans montant) | aucun type de signal | OK |
| Fin de vacation | `ereignisse.js:81` stand « v2 » | lnb | — | **MANQUE** : aucun producteur (`ereignisseAusVerdikten` ne crée jamais `schicht_ende`) → la chaîne ne traverse pas |
| LN rejeté | `ereignisse.js:85`, émetteur `assistenten.js:89` | lnb | einstellen-b (2 Werktage) | OK |
| Quantité LV bientôt épuisée | `ereignisse.js:89` stand « befund » | projektmanager | manuel | **MANQUE** : aucun producteur d'événement (le constat reste dans `conceptLvWaechter1214.js`) |
| Facture absente ou corrigée | c2-integration `geldAuftrag.js:56-82` (storno, non rapprochée, absente) | profils Geld | manuel | OK ; MANQUE : l'encaissement (« encaissement ») n'est pas lu (`geldAuftrag.js:144` sans paiement) |
| Fin d'un chantier | `ereignisse.js:97`, émetteur `n3Emittenten1213.js:43` | material | manuel | OK |
| Alerte grave du terrain | `ereignisse.js:101` (Ausfallweg, jamais la porte générale) ; kanal `vorrang` `benachrichtigung.js:74`, hors regroupement `:92` | **ERREUR** porteur `chefin` (`ereignisse.js:28`) ; signalPlan `ma_notfall` → einsatzleiter | 1 Std. (einstellen-b) | **corrigé** (porteur einsatzleiter ; voie prioritaire et « sans contenu » gardés) |
| Absence d'un responsable | verdict V2 `ereignisse.js:156` (BUERO_UNGEDECKT) | teamleiter | — | idem MANQUE (`signale.js:43`) |
| (toutes) « critère de fin » | texte `abschluss` seulement ; `dossier.js:82` annonce un champ `offen` qui n'existe pas (`:108-113`) | — | — | **MANQUE** → **corrigé** `audit12.js` `abschlussStand` |

### 12.2 — un dossier par incident

| Exigence | Preuve | Verdict |
|---|---|---|
| Plusieurs faits légitimes reliés à une origine commune sans effacer leurs états | `dossier.js:85-121` (un dossier par objet source ; états par profil `benachrichtigung.js:60`) | OK |
| Identifiant d'événement source, identifiant d'incident | `dossier.js:105,109` | OK |
| **Version de chaque objet atteint et actions déjà réalisées** | `dossier.js:112` : une seule version (max des événements), aucune action | **MANQUE** → **corrigé** `audit12.js` `dossierAkte` (version par objet, sinon « nicht gelesen » ; actions du dossier) |
| Deux incidents sur la même vacation gardent deux causes ; heures sur l'union | `dossier.js:104,115-124` ; banc `propagation.test.js:74` | OK |
| Chat + formulaire : association si les ids concordent ; texte seul → à confirmer | `dossier.js:20-31` (fusion par id), `:36-45` (« zu_bestaetigen ») | OK |
| **Idempotence / rejeu** | `dossier.js:25` : chaque envoi rejoué ajoute une « Meldung » ; R35 l'accepte (`rejeu-1218.test.js:125`) et l'écran l'affiche (« · 2 Meldungen », `anschluss/signale.js:70`) | **ERREUR** (un fait rejoué n'est pas une 2e déclaration) → **corrigé** `audit12.js` `ereignisseRejeu` (envoi identique compté une fois ; deux canaux restent deux) |
| Un seul propriétaire de l'exécution par geste | `benachrichtigung.js:58` `handeln` unique | OK (porteur corrigé, voir 12.1) |
| **Absence de cycle** (propagation) | `dossier.js:60-65` objets visités, profondeur bornée | OK |

**Arête `propagation/zyklus.js → ausfuehrung/wirkung.js`** (banc `architektur-16-1-2` rouge sur c2-integration) : **pas un cycle**,
ni au sens des imports (`wirkung.js:11` « aucun import » ; `ausfuehrung` → `dossier` → `kern`, aucun retour vers `propagation`),
ni au sens du §12 (aucune propagation ne revient sur un objet visité : `zyklus.js` ne fait que lire un niveau de preuve). C'est une
violation de couche du §16.1 (règle 4 « calculer n'exécute pas » et règle 5 « direction écrite au §1b ») : à traiter par C2-ROUGES-BASE
(non corrigé ici). `audit12.js` n'importe pas `ausfuehrung/` (prouvé par son banc).

### 12.3 — règles de notification

| Règle | Preuve | Verdict |
|---|---|---|
| Annonce ce qui a changé, qui agit, avant quand ; renvoie au dossier autorisé | `benachrichtigung.js:66-72` ; accès `sichtbarkeit.js:40-45` | **LANGUE** : `was` = ids internes (« panne, fahrer_fehlt », `benachrichtigung.js:69`) et sans ce qui a changé → **corrigé** `wasText` (« Panne am Fahrzeug, Fahrer fällt aus · geändert: Datum ») ; **ERREUR** « qui agit » (porteur chefin, voir 12.1) → **corrigé** |
| Informatifs regroupés ; changement important explicite | `benachrichtigung.js:55,89-99` | OK (moteur) ; `anschluss/signale.js` n'appelle pas `buendeln` (tout en « still ») : sans effet visible, pas d'écart |
| Lu / pris en charge / exécuté / vérifié : quatre états | `benachrichtigung.js:34-40` ; c2-integration `zyklus.js:37-61` | OK ; **ERREUR** `zyklus.js:51` déduit la marque pour `reagieren[0]` (= chefin pour « Schicht ohne Besetzung ») ; et `zyklus.js:52` n'exclut que `geld`, pas `auftrag_geaendert`/`anfrage`/`lv_knapp`/`baustellenende` (Projekte : manuel, §2bis). Non corrigé ici (fichier c2-integration, hors base) : utiliser `audit12.js` `empfaengerFuer(d)[0]` et `manuell(d)` |
| Réponse utile → rappels annulés ; version dépassée → montrée, demande gardée | `benachrichtigung.js:79-80` | OK |
| Voies prioritaires distinctes du classement économique | `benachrichtigung.js:74,92` | OK |
| **Lien avec signalPlan.js** | `signalEintraege.js` (4 types, forme `T(...)`) ; `voreinstellung.js` (einstellen-b) relie 10 événements à leur type (délai) ; le moteur ne relie pas le PORTEUR | **MANQUE** (porteur) → **corrigé** `audit12.js` `HANDELN_SIGNAL` (même table que `EREIGNIS_SIGNAL` d'einstellen-b, à unifier à la fusion) |

### Paie

Aucun montant de paie propagé : `sichtbarkeit.js:21,36,81` (liste protégée, champs de montant filtrés) ; `geldAuftrag.js:13-14,121`
(montant de factures seulement en agrégat ≥ 3 pour les profils Geld — pas de la paie) ; le profil `lohn` reçoit `aufnahme` sans
montant (`ereignisse.js:25`). Banc `audit12-1219.test.js` « aucun champ de montant ni lohn ». OK.

**LANGUE** : textes UI relus dans `ereignisse.js` (titres, abschluss), `benachrichtigung.js`, `geldAuftrag.js`, `signalEintraege.js` :
allemand, « Std. », aucun `<select>`, aucun px. 1 écart (`was`, ci-dessus).

## 2. Bilan

| Catégorie | Nombre | Corrigés ici |
|---|---:|---:|
| OUBLI | 0 | 0 |
| ERREUR | 5 (porteur chefin ausfall/alarme ; porteur Planänderung ; rejeu « 2 Meldungen » ; id auftrag_geaendert ; zyklus porteur + Projekte) | 4 (zyklus : fonctions fournies, branchement au propriétaire) |
| MANQUE | 7 (prod : seul le domaine personal arrive ; schicht_ende ; lv_knapp ; encaissement ; version par objet ; critère de fin ; porteur signalPlan) | 3 |
| LANGUE | 1 (`was` en ids) | 1 |

## 3. Correctifs livrés (clé `concept:v2_audit_12_1219`, AUS, Empfehlung: an)

- `src/modules/v2/propagation/audit12.js` : `signaleNachAudit12`, `handelnFuer`, `empfaengerFuer`, `wasText`, `ereignisseRejeu`,
  `serverId`, `dossierAkte`, `abschlussStand`, `manuell`. Pur ; importé par aucun fichier ; `index.js` inchangé.
- Clé AUS → `signaleNachAudit12` = `signaleBilden` à l'identique (banc « même sortie »).
- Fiche `docs/schalter/concept-v2-audit-12-1219.md` ; banc `src/modules/v2/propagation/__tests__/audit12-1219.test.js` (15 tests).
- `fichenIndex.json` régénéré par `scripts/zwilling-fichen-index.mjs`. Aucune migration.

## 4. BESOIN COMPTE 1

1. `anschluss/signale.js:43-47` : passer les verdicts par domaine réel (pas tout en `personal`), appeler `ereignisseRejeu` avant
   `dossiersBilden` et `signaleNachAudit12` au lieu de `signaleBilden` (clé `concept:v2_audit_12_1219`) ; afficher `was`.
2. Producteurs manquants : `schicht_ende` (depuis `durchfuehrung/differenz.js`) et `lv_knapp` (depuis `conceptLvWaechter1214.js`).
3. Fusionner `c2-einstellen-b-1219` (`voreinstellung.js`) et unifier `HANDELN_SIGNAL` avec `EREIGNIS_SIGNAL`.
4. `zyklus.js:51-52` (c2-integration) : porteur = `empfaengerFuer(d)[0]`, exclusion `manuell(d)`. Arête vers `ausfuehrung/` : C2-ROUGES-BASE.
5. `geldAuftrag.js` : lire l'encaissement (Zahlungseingang) pour clore « facture » ; ids par `serverId`.
