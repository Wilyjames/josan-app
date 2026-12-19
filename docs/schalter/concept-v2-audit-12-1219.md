# concept:v2_audit_12_1219 — V2 · Propagation: Träger des Signals, Änderung auf Deutsch, Wiederholung ohne Doppelzählung, Abschluss je Dossier (compte 2, C2-AUDIT-12, lot I16)

**Clé** : `read_from["concept:v2_audit_12_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/v2/propagation/audit12.js` (`audit12An(readFrom)`). Aucune migration, aucune écriture, aucun envoi.

**Profil** : Jedes Büro-Profil, das V2-Signale in „Mein Zwilling“ bekommt; der Träger eines Signals ist das Profil des gleichen V2-Signaltyps (z. B. Einsatzleitung bei „Schicht ohne Besetzung“), die Geschäftsführung bekommt erst bei Fristablauf die Eskalation. Ein Mitarbeiter-Konto bekommt nichts Neues. Ausnahme (DÉCISION COORD 1, lot I94): bei Arbeitsunfall und jedem Gesundheitsfall (Schicht ohne Besetzung) bekommt die Geschäftsführung die Meldung sofort, zusätzlich zur Einsatzleitung.

**Concept** : ch. 12.1, 12.2, 12.3 — écarts du rapport `docs/plan-1217/audit/AUDIT-12.md`. Ajoute au moteur propagation
(aktiviert) sans le modifier : `index.js`, `ereignisse.js`, `dossier.js`, `benachrichtigung.js` inchangés.

**AN** (fonctions pures, prêtes à être montées par `anschluss/signale.js`, compte 1) :
- 12.3 `signaleNachAudit12` : porteur = `an` du type de signal V2 du même fait (`signale1216/signalPlan.js`) ; la direction
  (chefin, master) n'est plus destinataire au départ, elle reçoit l'escalade à l'échéance ; `was` = titre allemand + « geändert: … ».
  **Sauf Arbeitsunfall et santé** (`gfSofort` : `art: "arbeitsunfall"` ou `gesundheit: true` du catalogue, ou dossier
  `gesundheit`) : la direction de `reagieren` reste destinataire IMMÉDIATE, après la voie métier (DÉCISION COORD 1, REPONSES 01:42,
  lot I94 C2-AUDIT12-GF). Banc `audit12-gf-1219.test.js` (mutation : garde retirée → rouge).
- 12.2 `ereignisseRejeu` : un envoi identique rejoué ne fait plus « 2 Meldungen » ; l'id suit l'art du serveur (`serverId`).
- 12.2 `dossierAkte` : version de chaque objet atteint (sinon « nicht gelesen ») et actions déjà faites.
- 12.1 `abschlussStand` : « offen » jusqu'au résultat vérifié du porteur, avec le critère de fin du catalogue.

**Valeurs par défaut posées (sources)** :
- Porteur : `ma_absage` → einsatzleiter (signalPlan.js:132), `fz_panne` → fuhrpark (:96), `ma_notfall` → einsatzleiter (:168),
  `fahrt_nach_planaenderung` / `fahrgemeinschaft_problem` → fahrgemeinschaft (:156/:158), `material_nicht_bereit` → material,
  `unterkunft_problem` → unterkunft (:114), `nachweis_blockiert_einsatz` → verwaltung (:242), `ln_fehlt` / `ln_klaerung` → lnb (:189/:193).
  Sans type : premier profil serveur hors direction (`zwilling_ereignis_profile`).
- Escalade : `chefin` à l'échéance (benachrichtigung.js `ESKALATION_AN`) ; délai = `frist` du fait (défauts : `c2-einstellen-b-1219`
  `propagation/voreinstellung.js`).
- Signaux : aucun nouveau type ; les types cités existent déjà dans `signalPlan.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** anfrage, auftrag_geaendert, lv_knapp, rechnung, baustellenende : aucune
escalade automatique. Aucun montant n'entre ni ne sort ; aucun motif d'absence (santé → « Schicht ohne Besetzung »), aucune ville.

**Rückweg** : clé absente ou ≠ "an" → `signaleNachAudit12` rend exactement `signaleBilden` (app identique) ; aucun fichier de l'app n'importe
`audit12.js` (prouvé par le banc). Retrait complet : supprimer `src/modules/v2/propagation/audit12.js` et son banc. Rien n'est écrit (aucune donnée, aucune migration).

**Banc** : `src/modules/v2/propagation/__tests__/audit12-1219.test.js` et `audit12-gf-1219.test.js` (UTC + Europe/Berlin).
