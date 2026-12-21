# concept:v2_lage_kopf_details_1218 — V2 · Lage: Woche, Folgeglieder und „Quellen prüfen“ im Kopf (concept 10.2 ; audit QUELLEN, lot L1)

**Clé** : `read_from["concept:v2_lage_kopf_details_1218"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/v2/ansicht/lagekopf/schalter.js`. Aucune migration, aucune écriture, aucun réseau, aucun signal.
Effet seulement avec la Lage complète (`concept:v2_ecran_lage_voll_1218`), qui monte les trois compléments.

**Profil** : wer die Lage sieht (Rechte der Lage, unverändert); keine Namen, kein Lohn, kein Abwesenheitsgrund.

**Ce que ça fait (AN)** — les trois éléments de la maquette 10.2 qui manquaient (audit `docs/plan-1217/audit/AUDIT-10-1-10-2-16-5.md`, n° 3, 5, 7) :
- « S51 · lundi 14 clos » → « **KW 51 · So 13.12. abgeschlossen** » : la semaine du moment de référence de la Lage et le
  dernier jour terminé (la veille, heure de Berlin) ;
- « Exécution estimée · Preuves non mesurées · Validation non mesurée » → « **Ausführung geschätzt 96 Std. · Nachweise
  nicht gemessen · Freigabe nicht gelesen** » : les maillons 4-6 tels que `lage/modell.js` `kette7` les rend déjà ;
- « Sources à vérifier » → « **Quellen prüfen · N** » dans les Einsätze : au toucher, le premier Einsatz dont une source
  n'est pas lue est choisi (le volet de décision le montre).

**Valeurs par défaut posées** : aucune (tout vient de la Lage). Sans moment de référence → « Woche nicht gelesen » ; un
maillon non mesuré → « nicht gemessen », jamais 0. Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" → rien rendu, la Lage est identique à l'octet.

**Banc** : `src/modules/v2/ansicht/lagekopf/__tests__/lage-kopf-details-1218.test.jsx`.
