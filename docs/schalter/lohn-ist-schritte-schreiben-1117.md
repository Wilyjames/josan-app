# Interrupteur `lohn:ist_schritte_schreiben_1117` — décision du propriétaire du 17.11.2026 (lot d'ÉCRITURE)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:ist_schritte_schreiben_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `istSchritteAn()` (src/modules/zeitbefund/istSchritte.js), qui passe par `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration, sans SQL.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

Décision (ses mots) : « si le Lohnbuchhaltung met le Istzeit ça doit faire automatiquement toutes les étapes intermédiaires non faites, c.-à-d. bestätigen le Schicht, accepter le Durchführung usw. »

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| `zeitbefundRepository.istSetzen` écrit l'Istzeit et rien d'autre : la Schicht reste « offen » à la Bestätigung et à la Durchführung. | Quand l'Istzeit est posée **par le canal « lohn »** et **libérée** (marque « ok », von et bis), la porte rattrape ce qui est encore « offen » : ① la Bestätigung de la Schicht, en procuration (`istzeitBestaetigungRepository.antwortDurchIstzeit`, `src/modules/bestaetigung/istzeitTor.js` → `antwort`, `stellvertretend`, `erfasst_von` = la personne du Lohn) ; ② la Durchführung « durchgeführt » (`durchfuehrungRepository.setzen`). Motif écrit dans l'entrée et au Verlauf : « durch Lohnbuchhaltung (Istzeit) ». Le retour de `istSetzen` porte `schritte: { bestaetigung, durchfuehrung }` (« gesetzt » / « schon » / « fehler: … »). | écriture | `src/__tests__/lohn-1117/ist-schritte-schreiben.test.js` |

Règles tenues : un statut déjà posé par un humain n'est jamais écrasé (seul « offen » est rattrapé — un refus, une Schicht déjà confirmée, un « nicht durchgeführt » restent) ; la même Istzeit reposée n'écrit rien une seconde fois ; une étape qui échoue (mois clos, cadenas, réseau) n'annule pas l'Istzeit, elle est rendue dans `schritte`.
Droit : le rôle « lohn » n'a pas le droit d'écriture « Bestätigungen (stellvertretend) ». Sous la clé, et pour ce seul geste, la garde de `antwortDurchIstzeit` juge au droit « Durchführung » (que le rôle lohn a déjà). AUS : la porte refuse. Depuis hf/1128 la porte vit dans son propre repository (`istzeitTor.js`, une seule clé : `state:conf2`) : aucun couple neuf dans la matrice d'écriture du serveur, aucune migration.
Ne concerne que la saisie FUTURE. Aucun rattrapage d'octobre par écriture : c'est la lecture (`lohn:ist_gilt_bestaetigt_1117`) qui couvre les Istzeiten déjà saisies.
Retour en arrière : supprimer l'entrée. Les Bestätigungen et constats déjà posés restent (ils se reprennent par les gestes habituels : « zurücknehmen », constat remis à « offen »).

**Garde de rôle (17.11.2026, mesure CTRL)** : le `kanal` « lohn » vient du client et ne prouve rien. `istSchritteNachholen` ne pose une étape — Bestätigung ET Durchführung — que si le rôle de la SESSION (`verlaufAkteur().drole`, la même source que la porte de la Bestätigung) est « lohn », et que le rôle de l'appel ne le contredit pas. Sinon : aucune écriture, le rapport dit `fehler: kein_lohn` pour les deux étapes ; l'Istzeit elle-même s'écrit comme avant. Banc par rôle : `src/__tests__/lohn-1117/ist-schritte-rolle.test.js`.

**18.11.2026 (ticket M6)** : remplacée, pour l'allumage, par `lohn:ist_durchfuehrung_schreiben_1118` (Durchführung seulement, la Bestätigung reste au Disponent). Sous cette nouvelle clé, la procuration du rôle lohn est fermée même si celle-ci est AN.
