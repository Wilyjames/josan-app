// Z1 · F5b (13.12.2026) — les panneaux du chapitre 6 dont l'écran hôte vit dans src/legacy/App.jsx. UN import
// (couche F5B, docs/tagesbericht/F5B-APP-PATCH.md) : `import * as ZwVh`. Ce relais vit HORS de verhalten/ : la garde ①
// de modul-verhalten-1213 interdit toute mention de ce dossier dans App.jsx. Chaque panneau rend null clé éteinte
// (zwilling:modul_verhalten_1213), sans rien lire.
// Relais des panneaux de src/modules/zwillingRegler/verhalten/ vers App.jsx (c'est ce fichier que le registre nomme comme montage des écrans d'App.jsx).
// HF3 annexe 5 (13.12) : WaErinnerung (« Wann erinnern? », identique à z1/hotfix-regler-1213) ; Ersatz nach Wirkung
// (ErsatzNachWirkung.jsx, identique) monté par PlanZwilling et CockpitKette.
export { default as ZwillingWaErinnerung } from "./verhalten/WaErinnerung.jsx";
export { default as PeriodeZwilling } from "./verhalten/PeriodeZwilling.jsx";
// M11 (13.12) — le groupe « app » : plan, antr, finanzen, bilanz, cockpit (AppZwilling.jsx ; règles appZwilling.js,
// geldZwilling.js, leitungZwilling.js). La Statistik reste paresseuse : FinanzenWirtschaft.jsx se charge à la demande.
export { PlanZwilling, AntrZwilling, FinanzenZwilling, BilanzZwilling, CockpitKette } from "./verhalten/AppZwilling.jsx";
