// MOBIL-B (30.11.2026) — la liste FERMÉE des icônes dont le `title` s'ouvre au tap
// (HinweisTippHost.jsx). Seules les informations utiles au travail du plan : pas un
// remplacement des 1 792 `title` de l'app. Banc : src/__tests__/mobil-b/hinweis-tipp.test.js.
export const TIPP_HINWEIS_WAHL = [
  ".wm-warn[title]", ".wm-conf[title]",   // ⚠ qui et quel Nachweis ; « 2/3 » : qui n'a pas dit oui
  ".wm-car.wm-sperre[title]", // ⛔ le motif de la porte (BÜP-Schein abgelaufen …)
  ".wm-car[title]",           // 🚗 « mit Fahrzeug »
  ".wm-uk[title]",            // l'Unterkunft (.wm-uk.warn : à prévoir)
  ".wm-fn[title]",            // la fonction entière (« 100 SI »)
  ".conf-pill[title]",        // la règle du compte « bestätigt »
].join(", ");
