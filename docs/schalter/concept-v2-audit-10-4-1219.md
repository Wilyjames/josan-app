# concept:v2_audit_10_4_1219 — V2 · corrections de l'audit du concept §10.4 (compte 2, fenêtre C2-AUDIT-10-4, lot F35)

**Clé** : `read_from["concept:v2_audit_10_4_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/audit104/schalter.js` (`v2Audit104An`).
**Empfehlung: an** — rien n'est écrit, envoyé ni affecté : la clé n'ouvre qu'un bloc en lecture, « Heute zuerst », au-dessus du bloc V2-MZ.
Elle n'agit qu'avec `concept:v2_ecran_mz_1217` (V2-MZ) allumée, relais `mitAudit104` monté (19.12, RACCORD, voir « Montage » ci-dessous).

**Rückweg** : clé absente ou ≠ "an" (ou V2-MZ éteinte, ou écran posé dans la Lage) → `mitAudit104` rend l'élément d'hier (même type, mêmes props) : rien n'est lu ni calculé (banc `src/modules/v2/audit104/__tests__/audit-10-4.test.jsx`). Seuls l'hôte `tagesbericht/index.js` (`mitAudit104`) et V2-MZ (`schalter.js`, `erster.js`) importent `audit104/` (garde R4 du banc) : clé AUS, app identique à l'octet. En base : rien n'est écrit, aucune migration (`audit104/` n'appelle ni supabase ni rpc) — rien ne reste.

**Profil** : jedes Büro-Profil mit der Ansicht „mein_zwilling“ (wie `concept:v2_ecran_mz_1217`); jedes sieht nur seine eigene Rolle, seine Vertretungen, sein Tagesziel und seine eigenen Schritte und Aufträge — nur lesend.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** La paie n'est pas lue (aucun import, banc « gardes ») ; aucun projet, Auftrag, Nachtrag ni Angebot n'est créé ou automatisé : les Aufträge sont seulement comptés et montrés.

## Ce que la clé ouvre (écarts de l'audit `docs/plan-1217/audit/AUDIT-10-4.md`)
- **E-1** (OUBLI) l'objectif du jour : le Tagesziel du profil (`koordination`, période « tag », jour de Berlin) ; aucun → « Kein Tagesziel für dich gesetzt » ; lecture tombée → « Tagesziel: nicht gelesen ».
- **E-2** (MANQUE) au plus trois actions prioritaires sur TOUT ce qui revient au profil : actions V2 (`mzModell`) + étapes et ordres attribués (« Meine Schritte », « Meine Aufträge ») ; l'urgente garde sa place au-delà des trois.
- **E-3** (ERREUR) la ligne « Heute keine eigenen Schritte oder Aufträge offen » compte aussi les étapes et ordres ; une source non lue → « Eigene Aufgaben noch nicht vollständig geprüft ».
- **E-4** (ERREUR) « Wo werde ich gebraucht? » ne mène jamais à « Im Blick behalten ».
- **Suite I28 (19.12)**, reprise par le correctif seul `reprise/c2-seul-audit-10-4-1219` : E-3 et E-4 sont rendus par V2-MZ seul, sous cette même clé (`mz/audit104.js`, calcul `ersterSchirm` du voisin) ; « Heute zuerst » ne garde que E-1 et E-2 (pas de doublon du rôle, de la Vertretung ni de la ligne §10.2 avec son bouton) ; source non lue → « nicht gelesen », aucun compte ; verdicts avec `heuteWoche: warumAn()` (Lot C·E de V2-MZ) ; échéance `frist` → jour de Berlin (`mitFristTag`, B-A1).

## Valeurs par défaut posées (§2bis) et leur source
| Valeur | Défaut | Source |
|---|---|---|
| Nombre d'actions en tête | 3 | concept 10.4 « jusqu'à trois actions prioritaires » |
| Urgente (étape, ordre) | échéance passée ou aujourd'hui (jour de Berlin) | concept 10.4 « alerte obligatoire urgente conserve sa priorité » ; échéance = `frist` du serveur |
| Urgente (action V2) | celle de V2-MZ (`DRINGEND_MIN` = 6 Std., ou passée) | `src/modules/v2/ansicht/mz/modell.js:36` |
| Objectif du jour | Ziel « tag » du jour, visant le profil ou tout le Dispo | `src/modules/koordination/components/MeineZiele.jsx:75` (même règle) |
| Résultat attendu | étape : « Schritt erledigt gemeldet » ; ordre : « Auftrag übernommen » | les deux gestes de l'écran (`MeinZwilling.jsx`, « Erledigt melden », « Übernehmen ») |

## Signal
Aucun signal créé : le bloc lit et montre, il ne déclenche rien.

## Montage (fait le 19.12 par RACCORD, sur la pose n essai c66236039a)
Fait comme demandé ci-dessous, sans ligne ajoutée (lignes 15 et 19 complétées) ; `zieleLesen` charge `koordination/repository.js` à la demande (clé AN seulement) ; sans prop `ich` (App.jsx monte `<MeinZwilling/>`), le rôle vient de l'acteur — correctif compte 2 (19.12) : lu par `lib/akteurKarte.js` (aucun import) et la règle de `meineProfile` recopiée (`profileVon`), car `fixProfileSicht1216` → `roles` → paie rendait HeuteZuerst.jsx rouge au cliquet keine-paie. Cibles ajoutées à `V2_HOSTS` (zeit.test.js) et au `zurueck()` de mz-1218.test.jsx.

### Demande d'origine (compte 2)
`src/modules/tagesbericht/index.js` ligne 19 : compléter `mitV2Mz(MeinZwillingSchirm, …)` en `mitAudit104(mitV2Mz(MeinZwillingSchirm, …), { lesen: () => tagesberichtRepository.meinZwillingLesen(), zieleLesen: (drole) => koordinationRepository.uebersicht({ drole }), gemeinsamQuelle, useVerdikte: useV2Verdikte })` (ligne existante complétée ; le hook réel `useV2Verdikte` est injecté par l'hôte : `audit104/` n'importe ni `anschluss/` ni `koordination/logic.js`, qui tirent la paie ; sans lui, la copie), et adapter les gardes `mz-1218.test.jsx` ⑥ (zone V2-MZ) et `zeit.test.js:304`.
