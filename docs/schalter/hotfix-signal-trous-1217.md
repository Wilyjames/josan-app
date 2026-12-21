# hotfix:signal_trous_1217 — les trous de K6 dans le plan des signaux (C8 K7, 17.12.2026)

**Clé** : `read_from["hotfix:signal_trous_1217"] = "an"` — AUS par défaut (absente).
Lu dans la carte déjà lue, en plus de `concept:signale_v2_1216` : `src/modules/signale1216/signalPlan.js`
(`TROUS_SCHALTER`, `signalAktiv`) ; appelant : `src/lib/zwilling/katalogTor.js` (`planspielPlan(karte)`).
Aucune migration (201800 non écrite, raison plus bas).

**Profil** : Kein Bildschirm: Signalplan ordnet weitergegebene Josan-Fragen dem zuständigen Profil zu (laut Katalog Teamleitung); kein Versand mehr oder weniger. Rechte unverändert.

**Rückweg** : clé absente ou ≠ "an" → `kanalFuer`, `signaleFuerProfil`, `empfaengerFuerRegel` et `planspielPlan` rendent
exactement ce qu'ils rendaient avant K7 (le signal `assistent_relais` n'existe pas pour eux). Rien n'est écrit, rien à défaire.

## Ce que fait la clé
1. **d4_smart_relais_antwort** (« Weitergegebene Frage beantworten ») : la question relayée par Josan
   (`src/lib/assistent/staffelstab.js` `relaisVorschlagen`, typ `assistent_relais`, `dispo:<profil compétent>`, prioritaet
   « wichtig ») était déjà une cloche ; K6 l'avait classée « trou » à tort. Clé AN : le signal `assistent_relais`
   (canal sofort, destinataire : le profil à qui la question est relayée — le Teamleiter dans le catalogue) est rattaché au
   pas `d4_smart_relais_antwort#1`. Aucun envoi de plus, aucun envoi de moins.
   Pas de ligne au serveur (`signale_v2_plan`) : une ligne sans profil ferait tomber, sous signale_v2, les questions relayées
   à `dispo:master` (règle « Admin seulement pour ses décisions » de `signale_v2_vor_einfuegen`).
2. **d1_app_arbzg_ausnahme** (prévenir la Chefin quand l'Einsatzleitung est bloquée par l'ArbZG) : NON câblé. Toute voie vers
   la porte ArbZG importe `src/lib/woche.js` (paie, intouchable et non lue) ; la porte serveur lève une exception (une cloche
   serait annulée avec la transaction) ; et `planung:arbzg_streng` est verrouillée par la propriétaire (20261213110700) :
   personne n'est bloqué aujourd'hui. Classé « gesperrt » dans `scripts/signale-1216/abdeckung-1217.json` (décision de la
   coordination, 17.12) : pas de signal, pas de migration 201800, tant que la clé reste verrouillée.

Paie : rien lu, rien écrit. Aucune clé allumée par la session.
