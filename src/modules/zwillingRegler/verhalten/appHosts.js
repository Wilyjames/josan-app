// Z1 · F5b (13.12.2026) — les panneaux du chapitre 6 dont l'écran hôte vit dans src/legacy/App.jsx. UN import
// (couche F5B, docs/tagesbericht/F5B-APP-PATCH.md) : `import * as ZwVh` ; chaque panneau rend null clé éteinte
// (zwilling:modul_verhalten_1213), sans rien lire.
export { default as WaErinnerung } from "./WaErinnerung.jsx";
export { default as PeriodeZwilling } from "./PeriodeZwilling.jsx";
