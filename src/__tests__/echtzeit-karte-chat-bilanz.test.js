// ============================================================
//  Carte echtzeit (M3 qthd, 29.11, option b) — chat:bilanz ne regagne pas le lecteur ["fin"].
//   dateien/logic.js (lu par ["fin"] au travers de BaustellenPostfach.jsx) importe data/backendFlag.js pour readFromKarte
//   seulement (e26a6f9d68) ; backendFlag.js nomme chat:bilanz pour son propre usage. La sur-approximation du relevé
//   prêtait donc chat:bilanz à ["fin"] : NICHT_GELESEN.fin l'écarte, avec sa raison.
//   ① la carte écrite et la carte recalculée : chat:bilanz sans ["fin"] ; ses autres lecteurs restent ;
//   ② le lot n'a fait qu'AJOUTER deux noms : ln:papier_haken_ln_1128 (lecteurs du relevé), lohn:urlaub_mois_clos_fige_1128
//      (passée de OHNE_LESER à la carte) ; ③ la raison est écrite à côté de l'exclusion.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { ECHTZEIT_KARTE, ECHTZEIT_OHNE_LESER } from "../lib/echtzeitKarte.js";
import { karteBerechnen } from "../../scripts/echtzeit-karte.mjs";

// la carte écrite : [["racine"], …] ; la carte recalculée (karteBerechnen().ziele) : ["racine", …]
const hat = (liste, wurzel) => (liste || []).some((k) => k === wurzel || (Array.isArray(k) && k.length === 1 && k[0] === wurzel));

describe("Carte echtzeit · chat:bilanz sans [fin]", () => {
  it("① la carte écrite et recalculée : chat:bilanz n'a pas [fin], garde ses autres lecteurs", () => {
    expect(hat(ECHTZEIT_KARTE["chat:bilanz"], "chat")).toBe(true);
    expect(hat(ECHTZEIT_KARTE["chat:bilanz"], "fin")).toBe(false);
    const neu = karteBerechnen().ziele["chat:bilanz"];
    expect(hat(neu, "chat")).toBe(true);
    expect(hat(neu, "fin")).toBe(false);
  });

  it("② deux noms seulement : ln:papier_haken_ln_1128 et lohn:urlaub_mois_clos_fige_1128 dans la carte", () => {
    expect(Array.isArray(ECHTZEIT_KARTE["ln:papier_haken_ln_1128"])).toBe(true);
    // rot-g 10.12 (PIN, carte régénérée) : ["durchfuehrung"] n'était qu'un écho de la fenêtre de 400 caractères après
    // `queryFn` dans PraesenzKontrolle.jsx (la queryFn y est `durchfuehrungRepository.list()`, abschlussRepository traînait
    // dans la fenêtre). M3 audit-fix 08.12 (13) (3aab8f456e) a allongé les lignes : la fenêtre ne l'attrape plus. Le lecteur
    // réel de la clé, ["abschluss"], reste ; la clé reste hors d'OHNE_LESER.
    expect(ECHTZEIT_KARTE["lohn:urlaub_mois_clos_fige_1128"]).toEqual([["abschluss"]]);
    expect(ECHTZEIT_OHNE_LESER).not.toContain("lohn:urlaub_mois_clos_fige_1128");
  });

  it("③ l'exclusion porte sa raison", () => {
    const src = readFileSync(new URL("../../scripts/echtzeit-karte.mjs", import.meta.url), "utf8");
    expect(src).toMatch(/fin: \["state:dokumente",[\s\S]{0,600}readFromKarte[\s\S]{0,300}"chat:bilanz"\],/);
  });
});
