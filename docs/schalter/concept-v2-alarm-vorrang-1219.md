# concept:v2_alarm_vorrang_1219 — V2 · Propagation: schwere Meldung vom Einsatzort bleibt im Vorrangweg von Josan, die Geschäftsführung bekommt sie sofort (compte 2, C2-CORRIGE-DELTA-N, lot I70)

**Clé** : `read_from["concept:v2_alarm_vorrang_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.

**Décision** : COORDINATION 1, `docs/plan-1217/compte2/REPONSES.md` l. 133 (REPONSES 01:26, commit b5bbd76b96) : « À trancher
(audit12 retire la GF des destinataires immédiats de l'alerte grave arbeitsunfall) : DÉCISION COORD 1 = NON. Un Arbeitsunfall
reste immédiat pour la Geschäftsführung. Corrigez audit12 sous sa clé. » D'où **Empfehlung: an**, à allumer avec
`concept:v2_audit_12_1219` (cette clé n'agit que sous elle).

Lue par `src/modules/v2/propagation/audit12.js` (`alarmVorrangAn(readFrom)`), seulement quand `concept:v2_audit_12_1219` est AN.
Aucune migration, aucune écriture, aucun envoi.

**Profil** : Geschäftsführung (chefin) und alle Profile im Vorrangweg einer schweren Meldung vom Einsatzort (Fuhrpark, Verwaltung,
Einsatzleitung, QM). Die Einsatzleitung handelt zuerst; die Geschäftsführung bekommt die Meldung sofort, nicht erst bei Fristablauf.
Ein Mitarbeiter-Konto bekommt nichts Neues. Kein Inhalt der Meldung: nur „Schicht ohne Besetzung“.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne lit la paie ni n'automatise un projet : aucune migration, aucune écriture, aucun envoi.

**Concept** : ch. 12.1 (`docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` l. 901) « Alerte grave du terrain | Circuit prioritaire
prévu par Josan, destinataires habilités et suivi | Accusé et traitement dans la voie métier prévue » ; ch. 12.3 (l. 918) « Les voies
d'alerte prioritaires déjà définies par Josan restent distinctes du classement économique ». Le circuit de Josan pour `arbeitsunfall`
est la liste serveur `zwilling_ereignis_profile('arbeitsunfall')` = chefin, fuhrpark, verwaltung, einsatzleiter, qm
(`supabase/migrations/20261213110500_zwilling_ausfall.sql:45`), que le serveur ne réduit jamais (exclue de l'extension par catalogue).

**Écart corrigé** (relecture `docs/plan-1217/audit/RELECTURE-DELTA-N.md`, point à trancher) : sous `concept:v2_audit_12_1219`,
`empfaengerFuer` retirait la direction de TOUS les dossiers, alerte grave comprise ; la GF ne recevait l'alerte grave qu'à
l'échéance. **AN** : pour un dossier d'alerte grave (une cause au catalogue avec `prioritaet: true`, aujourd'hui `terrain_alarm`),
`empfaengerVorrang` = les destinataires d'`empfaengerFuer` (voie métier en tête : Einsatzleitung agit, « du »), puis la direction
du circuit serveur, remise parmi les destinataires immédiats. Même ensemble de profils que le serveur : ni ajout, ni retrait.
Les autres dossiers ne changent pas.

**Valeurs par défaut posées (sources)** : aucune nouvelle valeur. Destinataires = liste serveur (`20261213110500:45`) ; « alerte
grave » = `prioritaet: true` du catalogue (`propagation/ereignisse.js:105`) ; porteur = `ma_notfall` → einsatzleiter (signalPlan.js:168).

**Rückweg** : clé absente ou ≠ "an" → `signaleNachAudit12` rend exactement la sortie d'avant (banc ①) ; clé `concept:v2_audit_12_1219`
AUS → `signaleBilden` du moteur, quelle que soit cette clé (banc ③). Retrait complet : retirer le bloc « C2-CORRIGE-DELTA-N » de
`audit12.js` (une ligne dans `signaleNachAudit12`) et le banc. Rien n'est écrit (aucune donnée, aucune migration).

**Banc** : `src/modules/v2/propagation/__tests__/alarm-vorrang-1219.test.js` (UTC + Europe/Berlin).
