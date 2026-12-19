# concept:v2_audit_10_4_1219 — V2 · corrections de l'audit du concept §10.4 (compte 2, fenêtre C2-AUDIT-10-4, lot F35)

**Clé** : `read_from["concept:v2_audit_10_4_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/audit104/schalter.js` (`v2Audit104An`).
**Empfehlung: an** — rien n'est écrit, envoyé ni affecté : la clé n'ouvre qu'un bloc en lecture, « Heute zuerst », au-dessus du bloc V2-MZ.
Elle n'agit qu'avec `concept:v2_ecran_mz_1217` (V2-MZ) allumée, et seulement une fois le relais `mitAudit104` monté (BESOIN COMPTE 1 ci-dessous).

**Rückweg** : clé absente ou ≠ "an" (ou V2-MZ éteinte, ou écran posé dans la Lage) → `mitAudit104` rend l'élément d'hier (même type, mêmes props) : rien n'est lu ni calculé (banc `src/modules/v2/audit104/__tests__/audit-10-4.test.jsx`). Aucun fichier de l'app n'importe `audit104/` dans ce lot ; à la pose n, seuls l'hôte prévu (`tagesbericht/index.js`, `mitAudit104`) et V2-MZ (`schalter.js`, `erster.js`) l'importent (garde du banc) ; app identique. Rien n'est écrit (aucune donnée, aucune migration).

**Profil** : jedes Büro-Profil mit der Ansicht „mein_zwilling“ (wie `concept:v2_ecran_mz_1217`); jedes sieht nur seine eigene Rolle, seine Vertretungen, sein Tagesziel und seine eigenen Schritte und Aufträge — nur lesend.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** La paie n'est pas lue (aucun import, banc « gardes ») ; aucun projet, Auftrag, Nachtrag ni Angebot n'est créé ou automatisé : les Aufträge sont seulement comptés et montrés.

## Ce que la clé ouvre (écarts de l'audit `docs/plan-1217/audit/AUDIT-10-4.md`)
- **E-1** (OUBLI) l'objectif du jour : le Tagesziel du profil (`koordination`, période « tag », jour de Berlin) ; aucun → « Kein Tagesziel für dich gesetzt » ; lecture tombée → « Tagesziel: nicht gelesen ».
- **E-2** (MANQUE) au plus trois actions prioritaires sur TOUT ce qui revient au profil : actions V2 (`mzModell`) + étapes et ordres attribués (« Meine Schritte », « Meine Aufträge ») ; l'urgente garde sa place au-delà des trois.
- **E-3** (ERREUR) la ligne « Heute keine eigenen Schritte oder Aufträge offen » compte aussi les étapes et ordres ; une source non lue → « Eigene Aufgaben noch nicht vollständig geprüft ».
- **E-4** (ERREUR) « Wo werde ich gebraucht? » ne mène jamais à « Im Blick behalten ».
- **Suite I28 (19.12)** : E-3 et E-4 sont rendus par V2-MZ seul, sous cette même clé (`mz/audit104.js`, calcul `ersterSchirm` du voisin) ; « Heute zuerst » ne garde que E-1 et E-2 (pas de doublon du rôle, de la Vertretung ni de la ligne §10.2) ; source non lue → « nicht gelesen », aucun compte ; verdicts avec `heuteWoche` (Lot C·E de V2-MZ).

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

## BESOIN COMPTE 1 (montage)
`src/modules/tagesbericht/index.js` : compléter, SANS ligne ajoutée, la ligne d'import l.15 (`import { mitAudit104 } from "../v2/audit104/HeuteZuerst.jsx"; import { useV2Verdikte } from "../v2/anschluss/EchtAnsicht.jsx"; import { warumAn } from "../v2/ansicht/warum/schalter.js";`, AVANT le commentaire de fin de ligne) et la ligne l.19 : `mitV2Mz(MeinZwillingSchirm, …)` → `mitAudit104(mitV2Mz(MeinZwillingSchirm, …), { lesen: () => tagesberichtRepository.meinZwillingLesen(), zieleLesen: (drole) => koordinationRepository.uebersicht({ drole }), useVerdikte: (f, o) => useV2Verdikte(f, { ...o, heuteWoche: warumAn() }) })` (Lot C·E : jamais la semaine du Wochenplan sous « heute » ; le bloc passe aussi lui-même `heuteWoche: warumAn()`, les deux disent la même chose). Plus de `gemeinsamQuelle` : la liste commune est affichée par V2-MZ seul. Ajouter `"v2/audit104/HeuteZuerst.jsx"` aux cibles de `tagesbericht/index.js` dans `V2_HOSTS` (`src/modules/v2/zeit/__tests__/zeit.test.js:304`) et le `zurueck()` de la garde `mz-1218.test.jsx:274-278` (zone V2-MZ). Essai à blanc fait (ma branche + tête V2-MZ `6d32d6b8d7` + ce montage) : `audit-10-4` 25/25 et `mz-audit104-1218` 20/20, UTC + Berlin.
