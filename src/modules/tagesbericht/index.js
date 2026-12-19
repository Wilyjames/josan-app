// ============================================================
//  TAGESBERICHT — LA PORTE DU MODULE (lot A10, 24.11.2026, SUIVI 1065n).
//  Ce que la coque (legacy/App.jsx) et les autres modules prennent du Tagesbericht :
//    · MeinTagesbericht (A5)   — « Mein Tagesbericht », le rapport de la personne (profil principal) ;
//    · TagesberichteTeam (A7)  — « Tagesberichte », les onglets de la Geschäftsführung (sonder.vollzugriff) ;
//    · MeinZwilling (05.12)    — « Mein digitaler Zwilling », la part du jumeau de la personne (clé zwilling:mein_zwilling_1205) ;
//    · tout ce que schalter.js (A3) exporte : l'interrupteur `tagesbericht:modul`, le menu, la nav.
//  La coque charge ce fichier À LA DEMANDE (un seul morceau pour les deux écrans) ; elle importe
//  schalter.js en dur, comme projektierung/schalter.js. Clé absente = AUS : aucun écran ne se monte.
//  Les composants sont repris qu'ils soient exportés par défaut ou par leur nom.
// ============================================================
import * as meinModul from "./components/MeinTagesbericht.jsx";
import * as teamModul from "./components/TagesberichteTeam.jsx";
import * as schalterModul from "./schalter.js";
import MeinZwillingSchirm from "./components/MeinZwilling.jsx"; import { mitGemeinsamerListe, gemeinsamOffen } from "../zwillingRegler/conceptReste/EinZustand.jsx"; import { mitPlanspiel } from "../planspiel1215/host/PlanspielTor.jsx"; import { mitV2Mz } from "../v2/ansicht/mz/host.jsx"; import { mitAudit104 } from "../v2/audit104/HeuteZuerst.jsx"; import { useV2Verdikte } from "../v2/anschluss/EchtAnsicht.jsx"; import { tagesberichtRepository } from "./repository.js"; import { zustandAn, zustandStand, zustandAbonnieren, zustandVersion } from "../zwillingZustand/zustand.js"; import { conceptResteAn } from "../zwillingRegler/conceptReste/schalter.js"; import { codeVorladenPlanen } from "../planspiel1215/host/codeVorladen1219.js"; codeVorladenPlanen();   // Z1 C-reste (13.12) R3 : zwilling:concept_reste_1213 (AUS : la vue d'hier) · Planspiel 1215 : concept:planspiel_1215 (AUS : la vue d'hier) · VITESSE 4 : perf:planspiel_vorladen_1219 (AUS : rien de planifié)

export const MeinTagesbericht = meinModul.MeinTagesbericht || meinModul.default;
export const TagesberichteTeam = teamModul.TagesberichteTeam || teamModul.default;
export const MeinZwilling = mitPlanspiel(mitGemeinsamerListe(mitAudit104(mitV2Mz(MeinZwillingSchirm, () => tagesberichtRepository.meinZwillingLesen(), { liste: () => (conceptResteAn() && zustandAn() ? gemeinsamOffen(zustandStand()) : null), abonnieren: zustandAbonnieren, version: zustandVersion }), { lesen: () => tagesberichtRepository.meinZwillingLesen(), zieleLesen: (drole) => import("../koordination/repository.js").then((m) => m.koordinationRepository.uebersicht({ drole })), gemeinsamQuelle: { liste: () => (conceptResteAn() && zustandAn() ? gemeinsamOffen(zustandStand()) : null) }, useVerdikte: useV2Verdikte })));   // V2-MZ : concept:v2_ecran_mz_1217 (AUS : l'écran d'hier ; MeinZwilling.jsx à l'octet) · « Heute zuerst » : concept:v2_audit_10_4_1219 (AUS : l'élément d'hier, rien n'est lu ; koordination chargée à la demande)
export * from "./schalter.js";
export const schalter = schalterModul;
