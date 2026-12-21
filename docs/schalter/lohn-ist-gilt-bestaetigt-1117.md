# Interrupteur `lohn:ist_gilt_bestaetigt_1117` — décision du propriétaire du 17.11.2026 (question 1 = A)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:ist_gilt_bestaetigt_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `istGiltAn()` (src/modules/lohn/istGilt.js), qui passe par `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration, **sans aucune écriture**.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

Décision (ses mots) : « si le Lohnbuchhaltung met le Istzeit ça doit faire automatiquement toutes les étapes intermédiaires non faites, c.-à-d. bestätigen le Schicht, accepter le Durchführung usw. »

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Sous « nur bestätigt » (`state:lohnkonfig`), une Schicht non confirmée n'est pas payée, même quand son Istzeit est libérée. Mesuré en octobre 2026 : la plus grande partie des Schichten avec Istzeit reste hors paie pour cette seule raison. | La carte des confirmations (`statusMap`) porte « bestaetigt » (`durchIst`) pour chaque case dont l'Istzeit est libérée (marque « ok », von et bis — la condition de `istEinsatz`). La Schicht compte : Lohn-Monat, Nachweis, AZK, Dokumentation, Statistik, photo Büro, LN-Abgleich ; le Prüfassistent ne réclame plus sa Bestätigung. La Durchführung : une Istzeit libérée lève déjà la porte D2 (`konstatOffen`). | calcul de paie | `src/__tests__/lohn-1117/ist-gilt-bestaetigt.test.js` |

**Le refus d'un humain gagne** (décision M6, 17.11, 15:13Z) : seul l'état « offen » — ou l'absence d'état — est levé. Une Schicht « abgelehnt » (ou « geaendert ») avec une Istzeit libérée reste telle quelle et **hors paie** ; le Prüfassistent la signale (« Schicht abgelehnt, aber Istzeit freigegeben », gravité moyenne, responsables Lohn et Einsatzleitung) pour que le Lohn tranche dans l'app (correction de la Bestätigung par l'Einsatzleitung, ou retrait de l'Istzeit). Une Schicht storniert reste hors paie. Une Schicht « geaendert » (confirmée, puis plan modifié) avec Istzeit libérée n'est pas levée non plus ; elle est signalée de la même façon (« Schicht geändert, aber Istzeit freigegeben — bitte bestätigen »). Le signal n'apparaît pas dans la vue par personne (`lib/smart/verbunden.js`, qui filtre sur un nom).
Ne change pas : une Istzeit seulement annoncée (non libérée), une Schicht sans Istzeit, une Schicht déjà bestätigt, la paie sans « nur bestätigt ».
Rien n'est écrit : `state:conf` / `state:conf2` et le constat de Durchführung restent tels quels ; les écrans Bestätigung et Durchführung montrent donc encore « offen » pour ces cases. L'écriture automatique de ces étapes au moment de la saisie serait un lot d'écriture à part.
Limite : l'Istzeit est cherchée sous la clé de la case du plan ; un décompte du Lohn-Manager sans Istzeit dans la case, ou une Istzeit qui a suivi la personne vers une autre case, ne confirme pas.
Effet attendu à l'allumage en production : le Lohn-Monat d'octobre monte fortement (les Schichten avec Istzeit libérée entrent toutes). À regarder mois par mois avant d'allumer ; un mois clos garde ses valeurs.
Retour en arrière : supprimer l'entrée. L'effet est immédiat, sans aucune donnée à reprendre.
